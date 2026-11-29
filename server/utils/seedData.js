import User from '../models/User.js';
import Restaurant from '../models/Restaurant.js';
import MenuItem from '../models/MenuItem.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';

async function upsertUser(data) {
  let user = await User.findOne({ email: data.email });
  if (!user) user = await User.create(data);
  return user;
}

export async function seedDatabase() {
  const admin = await upsertUser({
    name: 'QuickBite Admin',
    email: 'admin@quickbite.dev',
    password: 'Password123!',
    role: 'admin',
    phone: '9000000001'
  });
  const customer = await upsertUser({
    name: 'Demo Customer',
    email: 'customer@quickbite.dev',
    password: 'Password123!',
    role: 'customer',
    phone: '9000000002',
    defaultAddress: 'House 21, Model Town, Rewari, Haryana 123401'
  });
  const delivery1 = await upsertUser({
    name: 'Rohan Delivery',
    email: 'delivery@quickbite.dev',
    password: 'Password123!',
    role: 'delivery',
    phone: '9000000003'
  });
  const delivery2 = await upsertUser({
    name: 'Riya Delivery',
    email: 'riya.delivery@quickbite.dev',
    password: 'Password123!',
    role: 'delivery',
    phone: '9000000006'
  });
  const owner1 = await upsertUser({
    name: 'Spice Hub Owner',
    email: 'restaurant@quickbite.dev',
    password: 'Password123!',
    role: 'restaurant',
    phone: '9000000004'
  });
  const owner2 = await upsertUser({
    name: 'Green Bowl Owner',
    email: 'green@quickbite.dev',
    password: 'Password123!',
    role: 'restaurant',
    phone: '9000000005'
  });

  const restaurantData = [
    {
      name: 'Spice Hub',
      description: 'Bold Indian favourites, freshly prepared with aromatic spices and slow-simmered gravies.',
      cuisine: 'North Indian',
      address: 'Sector 14, Gurugram, Haryana',
      deliveryMinutes: 30,
      deliveryFee: 29,
      owner: owner1._id,
      imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900'
    },
    {
      name: 'Green Bowl Kitchen',
      description: 'Fresh grain bowls, crisp wraps and wholesome everyday meals crafted to order.',
      cuisine: 'Healthy',
      address: 'Civil Lines, Rewari, Haryana',
      deliveryMinutes: 25,
      deliveryFee: 19,
      owner: owner2._id,
      imageUrl: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=900'
    },
    {
      name: 'Bella Pizza Co.',
      description: 'Stone-baked sourdough pizzas, garlic knots and classic Italian comfort food.',
      cuisine: 'Italian',
      address: 'Model Town, Rewari, Haryana',
      deliveryMinutes: 40,
      deliveryFee: 35,
      owner: owner1._id,
      imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900'
    },
    {
      name: 'Wok & Bamboo',
      description: 'Hand-tossed noodles, dim sum baskets and fragrant Asian rice bowls.',
      cuisine: 'Asian',
      address: 'Brass Market, Rewari, Haryana',
      deliveryMinutes: 32,
      deliveryFee: 25,
      owner: owner2._id,
      imageUrl: 'https://images.unsplash.com/photo-1552611052-33e04de081de?w=900'
    }
  ];

  const restaurants = [];
  for (const data of restaurantData) {
    let r = await Restaurant.findOne({ name: data.name });
    if (!r) r = await Restaurant.create(data);
    restaurants.push(r);
  }

  const menuByRestaurant = [
    [
      ['Paneer Tikka Wrap', 'Smoky tandoori paneer, mint chutney and crunchy salad.', 'Wraps', 189, true, 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=700'],
      ['Dal Makhani Combo', 'Slow-cooked black lentils with jeera rice and pickled onions.', 'Combos', 249, true, 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=700'],
      ['Masala Fries', 'Crispy hand-cut fries tossed with house chaat masala.', 'Sides', 99, true, 'https://images.unsplash.com/photo-1576107232684-1279f390859f?w=700'],
      ['Butter Chicken Bowl', 'Creamy spiced tomato gravy served over fragrant basmati rice.', 'Combos', 279, false, 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=700']
    ],
    [
      ['Protein Power Bowl', 'Roasted chickpeas, baby greens, quinoa and lemon tahini.', 'Bowls', 229, true, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700'],
      ['Garden Veggie Wrap', 'Charred seasonal vegetables with herbed Greek yogurt.', 'Wraps', 169, true, 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700'],
      ['Mango Chia Smoothie', 'Alphonso mango blended with yogurt and toasted chia.', 'Drinks', 119, true, 'https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?w=700']
    ],
    [
      ['Margherita Pizza', 'San Marzano tomato sauce, fresh mozzarella and basil leaves.', 'Pizza', 299, true, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=700'],
      ['Farmhouse Pizza', 'Bell peppers, red onion, button mushrooms and black olives.', 'Pizza', 379, true, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=700'],
      ['Garlic Herb Bread', 'Toasted artisan loaf brushed with roasted garlic butter.', 'Sides', 129, true, 'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=700']
    ],
    [
      ['Chilli Garlic Noodles', 'Wok-tossed noodles with crisp greens and roasted garlic.', 'Noodles', 219, true, 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=700'],
      ['Steamed Veg Dim Sum', 'Six delicate dumplings served with house chilli oil.', 'Starters', 179, true, 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=700'],
      ['Teriyaki Chicken Rice', 'Glazed chicken strips over jasmine rice with sesame.', 'Bowls', 269, false, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=700']
    ]
  ];

  const createdItems = [];
  for (let i = 0; i < restaurants.length; i++) {
    const items = [];
    for (const [name, description, category, price, isVegetarian, imageUrl] of menuByRestaurant[i]) {
      await MenuItem.updateOne(
        { restaurant: restaurants[i]._id, name },
        {
          $setOnInsert: {
            restaurant: restaurants[i]._id,
            name,
            description,
            category,
            price,
            isVegetarian,
            imageUrl
          }
        },
        { upsert: true }
      );
      const doc = await MenuItem.findOne({ restaurant: restaurants[i]._id, name });
      items.push(doc);
    }
    createdItems.push(items);
  }

  // Seed realistic sample orders & reviews only if no orders exist yet
  const orderCount = await Order.countDocuments();
  if (orderCount === 0 && createdItems[0].length && createdItems[1].length) {
    const itemA = createdItems[0][0];
    const itemB = createdItems[0][2];
    const deliveredOrder = await Order.create({
      orderNumber: 'QB-DEMO-1001',
      customer: customer._id,
      restaurant: restaurants[0]._id,
      items: [
        { menuItem: itemA._id, name: itemA.name, quantity: 2, unitPrice: itemA.price },
        { menuItem: itemB._id, name: itemB.name, quantity: 1, unitPrice: itemB.price }
      ],
      deliveryAddress: customer.defaultAddress,
      phone: customer.phone,
      subtotal: itemA.price * 2 + itemB.price,
      deliveryFee: restaurants[0].deliveryFee,
      total: itemA.price * 2 + itemB.price + restaurants[0].deliveryFee,
      paymentMethod: 'mock_online',
      paymentStatus: 'paid',
      status: 'delivered',
      assignedDeliveryPartner: delivery1._id,
      statusHistory: [
        { status: 'placed', note: 'Order placed by customer.', changedAt: new Date(Date.now() - 3 * 60 * 60 * 1000) },
        { status: 'confirmed', note: 'Restaurant accepted order.', changedAt: new Date(Date.now() - 2.8 * 60 * 60 * 1000) },
        { status: 'preparing', note: 'Kitchen is preparing your dishes.', changedAt: new Date(Date.now() - 2.5 * 60 * 60 * 1000) },
        { status: 'ready_for_pickup', note: 'Packed and ready for courier.', changedAt: new Date(Date.now() - 2.2 * 60 * 60 * 1000) },
        { status: 'picked_up', note: 'Picked up by Rohan Delivery.', changedAt: new Date(Date.now() - 2.0 * 60 * 60 * 1000) },
        { status: 'delivered', note: 'Delivered to customer doorstep.', changedAt: new Date(Date.now() - 1.7 * 60 * 60 * 1000) }
      ]
    });

    await Review.create({
      restaurant: restaurants[0]._id,
      customer: customer._id,
      order: deliveredOrder._id,
      rating: 5,
      comment: 'Paneer Tikka Wrap arrived piping hot and packed neatly!'
    });

    const greenItem = createdItems[1][0];
    await Order.create({
      orderNumber: 'QB-DEMO-1002',
      customer: customer._id,
      restaurant: restaurants[1]._id,
      items: [{ menuItem: greenItem._id, name: greenItem.name, quantity: 1, unitPrice: greenItem.price }],
      deliveryAddress: customer.defaultAddress,
      phone: customer.phone,
      subtotal: greenItem.price,
      deliveryFee: restaurants[1].deliveryFee,
      total: greenItem.price + restaurants[1].deliveryFee,
      paymentMethod: 'cash',
      paymentStatus: 'pending',
      status: 'ready_for_pickup',
      assignedDeliveryPartner: delivery1._id,
      statusHistory: [
        { status: 'placed', note: 'Order placed by customer.', changedAt: new Date(Date.now() - 25 * 60 * 1000) },
        { status: 'confirmed', note: 'Kitchen confirmed order.', changedAt: new Date(Date.now() - 20 * 60 * 1000) },
        { status: 'preparing', note: 'Fresh bowl being assembled.', changedAt: new Date(Date.now() - 12 * 60 * 1000) },
        { status: 'ready_for_pickup', note: 'Ready for pickup at counter.', changedAt: new Date(Date.now() - 5 * 60 * 1000) }
      ]
    });

    const pizzaItem = createdItems[2][0];
    await Order.create({
      orderNumber: 'QB-DEMO-1003',
      customer: customer._id,
      restaurant: restaurants[2]._id,
      items: [{ menuItem: pizzaItem._id, name: pizzaItem.name, quantity: 1, unitPrice: pizzaItem.price }],
      deliveryAddress: customer.defaultAddress,
      phone: customer.phone,
      subtotal: pizzaItem.price,
      deliveryFee: restaurants[2].deliveryFee,
      total: pizzaItem.price + restaurants[2].deliveryFee,
      paymentMethod: 'mock_online',
      paymentStatus: 'paid',
      status: 'placed',
      statusHistory: [
        { status: 'placed', note: 'Order placed by customer.', changedAt: new Date(Date.now() - 3 * 60 * 1000) }
      ]
    });
  }

  return { admin, customer, delivery1, delivery2, owner1, owner2, restaurants };
}

export async function seedIfEmpty() {
  const count = await User.countDocuments();
  if (count === 0) {
    console.log('Database is empty — seeding initial QuickBite demo data...');
    await seedDatabase();
    console.log('Initial demo data seeded.');
  }
}
