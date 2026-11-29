import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Restaurant from '../models/Restaurant.js';
import MenuItem from '../models/MenuItem.js';

async function upsertUser(data) {
  let user = await User.findOne({ email: data.email });
  if (!user) user = await User.create(data);
  return user;
}

async function seed() {
  await connectDB();
  const admin = await upsertUser({ name: 'QuickBite Admin', email: 'admin@quickbite.dev', password: 'Password123!', role: 'admin', phone: '9000000001' });
  const customer = await upsertUser({ name: 'Demo Customer', email: 'customer@quickbite.dev', password: 'Password123!', role: 'customer', phone: '9000000002' });
  const delivery = await upsertUser({ name: 'Delivery Partner', email: 'delivery@quickbite.dev', password: 'Password123!', role: 'delivery', phone: '9000000003' });
  const owner1 = await upsertUser({ name: 'Spice Hub Owner', email: 'restaurant@quickbite.dev', password: 'Password123!', role: 'restaurant', phone: '9000000004' });
  const owner2 = await upsertUser({ name: 'Green Bowl Owner', email: 'green@quickbite.dev', password: 'Password123!', role: 'restaurant', phone: '9000000005' });
  const restaurantData = [
    { name: 'Spice Hub', description: 'Bold Indian favourites, freshly prepared with aromatic spices.', cuisine: 'North Indian', address: 'Sector 14, Gurugram, Haryana', deliveryMinutes: 30, deliveryFee: 29, owner: owner1._id, imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900' },
    { name: 'Green Bowl Kitchen', description: 'Fresh bowls, wraps and wholesome everyday meals.', cuisine: 'Healthy', address: 'Civil Lines, Rewari, Haryana', deliveryMinutes: 25, deliveryFee: 19, owner: owner2._id, imageUrl: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=900' },
    { name: 'Bella Pizza Co.', description: 'Stone-baked pizzas and Italian comfort food.', cuisine: 'Italian', address: 'Model Town, Rewari, Haryana', deliveryMinutes: 40, deliveryFee: 35, owner: owner1._id, imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900' }
  ];
  const restaurants = [];
  for (const data of restaurantData) {
    let r = await Restaurant.findOne({ name: data.name });
    if (!r) r = await Restaurant.create(data);
    restaurants.push(r);
  }
  const menu = [
    [
      ['Paneer Tikka Wrap', 'Smoky paneer, mint chutney and crunchy salad.', 'Wraps', 189, true],
      ['Dal Makhani Combo', 'Slow-cooked black lentils with rice and salad.', 'Combos', 249, true],
      ['Masala Fries', 'Crispy fries tossed with house masala.', 'Sides', 99, true],
      ['Butter Chicken Bowl', 'Creamy tomato gravy with rice.', 'Combos', 279, false]
    ],
    [
      ['Protein Power Bowl', 'Chickpeas, greens, grains and lemon tahini.', 'Bowls', 229, true],
      ['Garden Veggie Wrap', 'Seasonal vegetables with herbed yogurt.', 'Wraps', 169, true],
      ['Mango Smoothie', 'Mango blended with yogurt.', 'Drinks', 119, true]
    ],
    [
      ['Margherita Pizza', 'Classic tomato, mozzarella and basil.', 'Pizza', 299, true],
      ['Farmhouse Pizza', 'Peppers, onion, mushrooms and olives.', 'Pizza', 379, true],
      ['Garlic Bread', 'Toasted bread with garlic butter.', 'Sides', 129, true]
    ]
  ];
  for (let i = 0; i < restaurants.length; i++) {
    for (const [name, description, category, price, isVegetarian] of menu[i]) {
      await MenuItem.updateOne({ restaurant: restaurants[i]._id, name }, { $setOnInsert: { restaurant: restaurants[i]._id, name, description, category, price, isVegetarian } }, { upsert: true });
    }
  }
  console.log('\nSeed complete. Demo accounts (password for all: Password123!):');
  console.log('Admin:      admin@quickbite.dev');
  console.log('Customer:   customer@quickbite.dev');
  console.log('Restaurant: restaurant@quickbite.dev');
  console.log('Delivery:   delivery@quickbite.dev');
  console.log('Extra restaurant owner: green@quickbite.dev');
  console.log(`Admin ID: ${admin._id}; Customer ID: ${customer._id}; Delivery ID: ${delivery._id}`);
  await mongoose.disconnect();
}

seed().catch(async error => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
