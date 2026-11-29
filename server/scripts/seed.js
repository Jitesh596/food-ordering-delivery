import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from '../utils/seedData.js';

async function run() {
  await connectDB();
  const { admin, customer, delivery1, delivery2 } = await seedDatabase();
  console.log('\nSeed complete. Demo accounts (password for all: Password123!):');
  console.log('Admin:       admin@quickbite.dev');
  console.log('Customer:    customer@quickbite.dev');
  console.log('Restaurant:  restaurant@quickbite.dev');
  console.log('Restaurant2: green@quickbite.dev');
  console.log('Delivery:    delivery@quickbite.dev');
  console.log('Delivery2:   riya.delivery@quickbite.dev');
  console.log(`IDs -> Admin: ${admin._id} | Customer: ${customer._id} | Delivery: ${delivery1._id}, ${delivery2._id}`);
  await disconnectDB();
}

run().catch(async error => {
  console.error(error);
  await disconnectDB();
  process.exit(1);
});
