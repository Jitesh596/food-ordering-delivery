import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_quickbite_suite';

const { default: app } = await import('../app.js');
const { seedDatabase } = await import('../utils/seedData.js');

let mongo;
let server;
let baseUrl;

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const res = await fetch(`${baseUrl}${path}`, { ...options, headers });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

describe('QuickBite Full-Stack API Integration Tests', () => {
  let seed;
  let customerToken;
  let restaurantToken;
  let deliveryToken;
  let adminToken;
  let createdOrderId;

  before(async () => {
    const localMongod = 'C:\\Program Files\\MongoDB\\Server\\8.2\\bin\\mongod.exe';
    mongo = await MongoMemoryServer.create(
      fs.existsSync(localMongod)
        ? { binary: { systemBinary: localMongod }, instance: { storageEngine: 'wiredTiger' } }
        : undefined
    );
    await mongoose.connect(mongo.getUri());
    seed = await seedDatabase();
    server = app.listen(0);
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}/api`;
  });

  after(async () => {
    if (server) await new Promise(resolve => server.close(resolve));
    await mongoose.disconnect();
    if (mongo) await mongo.stop();
  });

  it('GET /api/health returns healthy status', async () => {
    const res = await request('/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('POST /api/auth/register creates customer only and rejects duplicate email', async () => {
    const reg = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test Diner',
        email: 'diner@example.com',
        phone: '9876543210',
        password: 'Password123!',
        role: 'admin' // should be ignored
      })
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.body.data.user.role, 'customer');
    assert.ok(reg.body.data.token);

    const dup = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test Diner',
        email: 'diner@example.com',
        password: 'Password123!'
      })
    });
    assert.equal(dup.status, 409);
  });

  it('Logs in all four actor roles and updates customer profile', async () => {
    const login = async email => {
      const res = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password: 'Password123!' })
      });
      assert.equal(res.status, 200);
      return res.body.data.token;
    };

    customerToken = await login('customer@quickbite.dev');
    restaurantToken = await login('restaurant@quickbite.dev');
    deliveryToken = await login('delivery@quickbite.dev');
    adminToken = await login('admin@quickbite.dev');

    const profile = await request('/auth/profile', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${customerToken}` },
      body: JSON.stringify({ defaultAddress: 'Sector 15, Rewari', phone: '9999988888' })
    });
    assert.equal(profile.status, 200);
    assert.equal(profile.body.data.user.defaultAddress, 'Sector 15, Rewari');
  });

  it('Enforces authentication and role-based access control', async () => {
    const unauth = await request('/orders/my');
    assert.equal(unauth.status, 401);

    const forbiddenAdmin = await request('/admin/dashboard', {
      headers: { Authorization: `Bearer ${customerToken}` }
    });
    assert.equal(forbiddenAdmin.status, 403);
  });

  it('Executes full end-to-end order lifecycle across Customer -> Restaurant -> Admin -> Delivery -> Review', async () => {
    const listRes = await request('/restaurants');
    assert.equal(listRes.status, 200);
    assert.ok(listRes.body.data.length >= 3);

    const spiceHub = listRes.body.data.find(r => r.name === 'Spice Hub');
    assert.ok(spiceHub);

    const detailRes = await request(`/restaurants/${spiceHub._id}`);
    assert.equal(detailRes.status, 200);
    const menuItem = detailRes.body.data.menu[0];
    assert.ok(menuItem);

    // 1. Customer places order
    const orderRes = await request('/orders', {
      method: 'POST',
      headers: { Authorization: `Bearer ${customerToken}` },
      body: JSON.stringify({
        restaurantId: spiceHub._id,
        items: [{ menuItemId: menuItem._id, quantity: 2 }],
        deliveryAddress: 'Sector 15, Rewari',
        phone: '9999988888',
        paymentMethod: 'cash'
      })
    });
    assert.equal(orderRes.status, 201);
    createdOrderId = orderRes.body.data._id;
    assert.equal(orderRes.body.data.subtotal, menuItem.price * 2);
    const expectedTax = Math.round(menuItem.price * 2 * 0.05);
    assert.equal(orderRes.body.data.tax, expectedTax);
    assert.equal(orderRes.body.data.total, menuItem.price * 2 + spiceHub.deliveryFee + expectedTax);

    // 2. Restaurant manager confirms, prepares, marks ready
    for (const status of ['confirmed', 'preparing', 'ready_for_pickup']) {
      const upd = await request(`/orders/${createdOrderId}/status`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${restaurantToken}` },
        body: JSON.stringify({ status })
      });
      assert.equal(upd.status, 200);
      assert.equal(upd.body.data.status, status);
    }

    // 3. Admin assigns delivery partner
    const assign = await request(`/orders/${createdOrderId}/assign`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ deliveryPartnerId: seed.delivery1._id })
    });
    assert.equal(assign.status, 200);
    assert.equal(assign.body.data.assignedDeliveryPartner._id, seed.delivery1._id.toString());

    // 4. Delivery partner picks up and delivers
    for (const status of ['picked_up', 'delivered']) {
      const upd = await request(`/orders/${createdOrderId}/status`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${deliveryToken}` },
        body: JSON.stringify({ status })
      });
      assert.equal(upd.status, 200);
      assert.equal(upd.body.data.status, status);
    }

    // 5. Customer reviews delivered order once; second attempt returns 409
    const rev1 = await request('/reviews', {
      method: 'POST',
      headers: { Authorization: `Bearer ${customerToken}` },
      body: JSON.stringify({ orderId: createdOrderId, rating: 5, comment: 'Awesome!' })
    });
    assert.equal(rev1.status, 201);

    const rev2 = await request('/reviews', {
      method: 'POST',
      headers: { Authorization: `Bearer ${customerToken}` },
      body: JSON.stringify({ orderId: createdOrderId, rating: 4, comment: 'Duplicate' })
    });
    assert.equal(rev2.status, 409);
  });

  it('Admin can fetch dashboard stats and 30-day analytics', async () => {
    const dash = await request('/admin/dashboard', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(dash.status, 200);
    assert.ok(dash.body.data.orders >= 1);
    assert.ok(dash.body.data.revenue > 0);

    const analytics = await request('/admin/analytics/daily-orders', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(analytics.status, 200);
    assert.ok(Array.isArray(analytics.body.data));
  });

  it('Catalogue has >= 20 restaurants, >= 100 dishes, >= 15 categories and supports discovery filters & selection', async () => {
    const [restRes, catRes, menuRes] = await Promise.all([
      request('/restaurants?limit=50'),
      request('/restaurants/categories'),
      request('/menu?limit=200')
    ]);
    assert.equal(restRes.status, 200);
    assert.ok(restRes.body.data.length >= 20, `Expected >=20 restaurants, got ${restRes.body.data.length}`);
    assert.ok(catRes.body.data.length >= 15, `Expected >=15 categories, got ${catRes.body.data.length}`);
    assert.ok(menuRes.body.data.length >= 100, `Expected >=100 menu items, got ${menuRes.body.data.length}`);

    // Verify 10 distinct restaurants return their own restaurant details & menu
    for (const r of restRes.body.data.slice(0, 10)) {
      const detail = await request(`/restaurants/${r._id}`);
      assert.equal(detail.status, 200);
      assert.equal(detail.body.data.restaurant._id, r._id);
      assert.ok(detail.body.data.menu.length >= 3);
      assert.ok(detail.body.data.menu.every(m => m.restaurant === r._id));
    }

    // Verify search & filters
    const vegRes = await request('/restaurants?pureVeg=true');
    assert.equal(vegRes.status, 200);
    assert.ok(vegRes.body.data.length >= 3);
    assert.ok(vegRes.body.data.every(r => r.isPureVeg === true));

    const biryaniSearch = await request('/restaurants?search=Biryani');
    assert.equal(biryaniSearch.status, 200);
    assert.ok(biryaniSearch.body.data.length >= 2);
  });

  it('Supports forgot-password, reset-password, owner analytics, and delivery earnings', async () => {
    const forgot = await request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email: 'diner@example.com' })
    });
    assert.equal(forgot.status, 200);
    assert.ok(forgot.body.data?.resetCode);

    const reset = await request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({
        email: 'diner@example.com',
        resetCode: forgot.body.data.resetCode,
        newPassword: 'NewPassword123!'
      })
    });
    assert.equal(reset.status, 200);

    const relogin = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'diner@example.com', password: 'NewPassword123!' })
    });
    assert.equal(relogin.status, 200);

    const ownerAna = await request('/orders/restaurant/analytics', {
      headers: { Authorization: `Bearer ${restaurantToken}` }
    });
    assert.equal(ownerAna.status, 200);
    assert.ok(ownerAna.body.data.totalOrders >= 1);

    const delEarn = await request('/orders/delivery/earnings', {
      headers: { Authorization: `Bearer ${deliveryToken}` }
    });
    assert.equal(delEarn.status, 200);
    assert.ok(delEarn.body.data.completedDeliveries >= 1);
  });
});
