import User from '../models/User.js';
import Address from '../models/Address.js';
import Restaurant from '../models/Restaurant.js';
import FoodCategory from '../models/FoodCategory.js';
import MenuItem from '../models/MenuItem.js';
import Coupon from '../models/Coupon.js';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import DeliveryAssignment from '../models/DeliveryAssignment.js';
import Review from '../models/Review.js';
import Notification from '../models/Notification.js';
import SupportTicket from '../models/SupportTicket.js';

async function upsertUser(data) {
  let user = await User.findOne({ email: data.email });
  if (!user) user = await User.create(data);
  return user;
}

const CATEGORIES = [
  { name: 'Pizza', slug: 'pizza', imageUrl: '/images/categories/pizza.jpg', description: 'Wood-fired & stone-baked pizzas', sortOrder: 1 },
  { name: 'Burgers', slug: 'burgers', imageUrl: '/images/categories/burgers.jpg', description: 'Juicy gourmet & smash burgers', sortOrder: 2 },
  { name: 'Biryani', slug: 'biryani', imageUrl: '/images/categories/biryani.jpg', description: 'Fragrant dum & handi biryanis', sortOrder: 3 },
  { name: 'Chinese', slug: 'chinese', imageUrl: '/images/categories/chinese.jpg', description: 'Wok-tossed noodles & dim sum', sortOrder: 4 },
  { name: 'North Indian', slug: 'north-indian', imageUrl: '/images/categories/north-indian.jpg', description: 'Rich curries, tandoor & breads', sortOrder: 5 },
  { name: 'South Indian', slug: 'south-indian', imageUrl: '/images/categories/south-indian.jpg', description: 'Crispy dosas, idlis & filter coffee', sortOrder: 6 },
  { name: 'Rolls', slug: 'rolls', imageUrl: '/images/categories/rolls.jpg', description: 'Stuffed kathi rolls & wraps', sortOrder: 7 },
  { name: 'Momos', slug: 'momos', imageUrl: '/images/categories/momos.jpg', description: 'Steamed & tandoori dumplings', sortOrder: 8 },
  { name: 'Desserts', slug: 'desserts', imageUrl: '/images/categories/desserts.jpg', description: 'Warm gulab jamun & pastries', sortOrder: 9 },
  { name: 'Cakes', slug: 'cakes', imageUrl: '/images/categories/cakes.jpg', description: 'Celebration & molten lava cakes', sortOrder: 10 },
  { name: 'Ice Cream', slug: 'ice-cream', imageUrl: '/images/categories/ice-cream.jpg', description: 'Artisanal scoops & sundaes', sortOrder: 11 },
  { name: 'Beverages', slug: 'beverages', imageUrl: '/images/categories/beverages.jpg', description: 'Cold coffees, smoothies & coolers', sortOrder: 12 },
  { name: 'Healthy Food', slug: 'healthy-food', imageUrl: '/images/categories/healthy.jpg', description: 'Protein bowls, salads & grains', sortOrder: 13 },
  { name: 'Street Food', slug: 'street-food', imageUrl: '/images/categories/street-food.jpg', description: 'Chaats, masala fries & snacks', sortOrder: 14 },
  { name: 'Sandwiches', slug: 'sandwiches', imageUrl: '/images/categories/sandwiches.jpg', description: 'Grilled clubs, paninis & subs', sortOrder: 15 },
  { name: 'Pasta', slug: 'pasta', imageUrl: '/images/categories/pasta.jpg', description: 'Creamy alfredo, arrabbiata & baked pastas', sortOrder: 16 },
  { name: 'Starters', slug: 'starters', imageUrl: '/images/categories/starters.jpg', description: 'Tandoori tikkas, kebabs & crispy bites', sortOrder: 17 },
  { name: 'Thali', slug: 'thali', imageUrl: '/images/categories/thali.jpg', description: 'Complete homestyle & royal Indian platters', sortOrder: 18 },
  { name: 'Combos', slug: 'combos', imageUrl: '/images/categories/combos.jpg', description: 'Value meal combos & family boxes', sortOrder: 19 }
];

export async function seedDatabase() {
  const admin = await upsertUser({
    name: 'Foodie Admin',
    email: 'admin@quickbite.dev',
    password: 'Password123!',
    role: 'admin',
    phone: '9000000001'
  });
  await upsertUser({
    name: 'Foodie Admin',
    email: 'admin@foodie.dev',
    password: 'Password123!',
    role: 'admin',
    phone: '9000000011'
  });
  const customer = await upsertUser({
    name: 'Demo Customer',
    email: 'customer@quickbite.dev',
    password: 'Password123!',
    role: 'customer',
    phone: '9000000002',
    defaultAddress: 'House 21, Model Town, Rewari, Haryana 123401'
  });
  await upsertUser({
    name: 'Aarav Sharma',
    email: 'customer@foodie.dev',
    password: 'Password123!',
    role: 'customer',
    phone: '9000000012',
    defaultAddress: 'House 21, Model Town, Rewari, Haryana 123401'
  });
  const delivery1 = await upsertUser({
    name: 'Rohan Delivery',
    email: 'delivery@quickbite.dev',
    password: 'Password123!',
    role: 'delivery',
    phone: '9000000003',
    isOnline: true
  });
  await upsertUser({
    name: 'Vikram Courier',
    email: 'delivery@foodie.dev',
    password: 'Password123!',
    role: 'delivery',
    phone: '9000000013',
    isOnline: true
  });
  const delivery2 = await upsertUser({
    name: 'Riya Delivery',
    email: 'riya.delivery@quickbite.dev',
    password: 'Password123!',
    role: 'delivery',
    phone: '9000000006',
    isOnline: true
  });
  const owner1 = await upsertUser({
    name: 'Spice Hub Owner',
    email: 'restaurant@quickbite.dev',
    password: 'Password123!',
    role: 'restaurant',
    phone: '9000000004'
  });
  await upsertUser({
    name: 'Foodie Partner',
    email: 'restaurant@foodie.dev',
    password: 'Password123!',
    role: 'restaurant',
    phone: '9000000014'
  });
  const owner2 = await upsertUser({
    name: 'Green Bowl Owner',
    email: 'green@quickbite.dev',
    password: 'Password123!',
    role: 'restaurant',
    phone: '9000000005'
  });

  for (const cat of CATEGORIES) {
    await FoodCategory.updateOne({ slug: cat.slug }, { $setOnInsert: cat }, { upsert: true });
  }

  if ((await Address.countDocuments({ user: customer._id })) === 0) {
    await Address.insertMany([
      {
        user: customer._id,
        label: 'Home',
        street: 'House 21, Model Town',
        city: 'Rewari',
        state: 'Haryana',
        pincode: '123401',
        phone: '9000000002',
        landmark: 'Near Brass Market Park',
        isDefault: true
      },
      {
        user: customer._id,
        label: 'Work',
        street: 'Floor 3, Tech Park Tower B, Sector 44',
        city: 'Gurugram',
        state: 'Haryana',
        pincode: '122003',
        phone: '9000000002',
        landmark: 'Opposite Metro Pillar 42',
        isDefault: false
      }
    ]);
  }

  if ((await Coupon.countDocuments()) === 0) {
    const nextYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
    await Coupon.insertMany([
      {
        code: 'WELCOME50',
        title: '50% OFF up to ₹120',
        description: 'Flat 50% discount on orders above ₹199. Perfect for your first QuickBite feast!',
        discountType: 'percent',
        discountValue: 50,
        maxDiscount: 120,
        minOrderValue: 199,
        usageLimit: 1000,
        expiresAt: nextYear
      },
      {
        code: 'FLAT100',
        title: 'Flat ₹100 OFF',
        description: 'Save ₹100 instantly on orders of ₹449 or more.',
        discountType: 'flat',
        discountValue: 100,
        maxDiscount: 100,
        minOrderValue: 449,
        usageLimit: 500,
        expiresAt: nextYear
      },
      {
        code: 'FREEDEL',
        title: 'Free Delivery',
        description: 'Zero delivery fee on orders above ₹149 across all restaurants.',
        discountType: 'free_delivery',
        discountValue: 0,
        maxDiscount: 60,
        minOrderValue: 149,
        usageLimit: 1000,
        expiresAt: nextYear
      },
      {
        code: 'FOOD20',
        title: '20% OFF up to ₹80',
        description: 'Enjoy 20% off on all combos, biryanis, and pizzas above ₹249.',
        discountType: 'percent',
        discountValue: 20,
        maxDiscount: 80,
        minOrderValue: 249,
        usageLimit: 800,
        expiresAt: nextYear
      }
    ]);
  }

  const restaurantData = [
    {
      name: 'Spice Hub',
      cuisine: 'North Indian, Rolls, Street Food',
      cuisines: ['North Indian', 'Rolls', 'Street Food', 'Desserts'],
      description: 'Slow-cooked North Indian curries, smoky tandoori wraps, and classic street snacks prepared fresh to order.',
      address: '14 Brass Market Road, Rewari',
      city: 'Delhi NCR',
      phone: '+91 98111 22001',
      deliveryMinutes: 28,
      deliveryFee: 29,
      priceForTwo: 500,
      minOrderAmount: 99,
      isPureVeg: false,
      offersText: '50% OFF up to ₹120 | WELCOME50',
      imageUrl: '/images/restaurants/spice-hub.jpg',
      coverImage: '/images/restaurants/spice-hub.jpg',
      logoUrl: '/images/dishes/butter-chicken.jpg',
      owner: owner1._id
    },
    {
      name: 'Green Bowl Kitchen',
      cuisine: 'Healthy Food, Bowls, Beverages',
      cuisines: ['Healthy Food', 'Rolls', 'Beverages'],
      description: 'Fresh grain bowls, grilled protein salads, and cold-pressed smoothies built for everyday nourishment.',
      address: 'Shop 8, Model Town Plaza, Rewari',
      city: 'Gurugram',
      phone: '+91 98111 22002',
      deliveryMinutes: 24,
      deliveryFee: 19,
      priceForTwo: 400,
      minOrderAmount: 99,
      isPureVeg: true,
      offersText: 'FREE DELIVERY | FREEDEL',
      imageUrl: '/images/restaurants/green-bowl.jpg',
      coverImage: '/images/restaurants/green-bowl.jpg',
      logoUrl: '/images/dishes/protein-bowl.jpg',
      owner: owner2._id
    },
    {
      name: 'Bella Pizza Co.',
      cuisine: 'Pizza, Burgers, Cakes',
      cuisines: ['Pizza', 'Burgers', 'Desserts', 'Cakes', 'Beverages'],
      description: '48-hour fermented dough baked crisp in stone ovens, smash burgers, and warm molten lava cakes.',
      address: '22 Circular Road, Near Central Park',
      city: 'Delhi NCR',
      phone: '+91 98111 22003',
      deliveryMinutes: 32,
      deliveryFee: 35,
      priceForTwo: 650,
      minOrderAmount: 149,
      isPureVeg: false,
      offersText: 'FLAT ₹100 OFF | FLAT100',
      imageUrl: '/images/restaurants/bella-pizza.jpg',
      coverImage: '/images/restaurants/bella-pizza.jpg',
      logoUrl: '/images/dishes/margherita-pizza.jpg',
      owner: owner1._id
    },
    {
      name: 'Wok & Bamboo',
      cuisine: 'Chinese, Momos',
      cuisines: ['Chinese', 'Momos', 'Beverages'],
      description: 'High-flame Asian wok bowls, hand-folded steamed dim sum, and crisp garlic noodles.',
      address: '109 Cyber Hub Lane, Sector 4',
      city: 'Gurugram',
      phone: '+91 98111 22004',
      deliveryMinutes: 30,
      deliveryFee: 25,
      priceForTwo: 550,
      minOrderAmount: 129,
      isPureVeg: false,
      offersText: '20% OFF up to ₹80 | FOOD20',
      imageUrl: '/images/restaurants/wok-bamboo.jpg',
      coverImage: '/images/restaurants/wok-bamboo.jpg',
      logoUrl: '/images/dishes/hakka-noodles.jpg',
      owner: owner2._id
    },
    {
      name: 'Royal Biryani House',
      cuisine: 'Biryani, North Indian',
      cuisines: ['Biryani', 'North Indian', 'Desserts'],
      description: 'Aromatic Hyderabadi & Lucknowi dum biryanis sealed in clay handis with saffron and aged basmati.',
      address: '45 Heritage Arcade, MG Road',
      city: 'Delhi NCR',
      phone: '+91 98111 22005',
      deliveryMinutes: 34,
      deliveryFee: 29,
      priceForTwo: 600,
      minOrderAmount: 149,
      isPureVeg: false,
      offersText: '50% OFF up to ₹120 | WELCOME50',
      imageUrl: '/images/restaurants/royal-biryani.jpg',
      coverImage: '/images/restaurants/royal-biryani.jpg',
      logoUrl: '/images/dishes/hyderabadi-biryani.jpg',
      owner: owner1._id
    },
    {
      name: 'Dosa Plaza Express',
      cuisine: 'South Indian, Ice Cream',
      cuisines: ['South Indian', 'Beverages', 'Ice Cream'],
      description: 'Crisp golden ghee roast dosas, fluffy idlis, authentic sambar, and filter coffee.',
      address: '12 Connaught Lane, Rewari',
      city: 'Rewari',
      phone: '+91 98111 22006',
      deliveryMinutes: 22,
      deliveryFee: 19,
      priceForTwo: 350,
      minOrderAmount: 79,
      isPureVeg: true,
      offersText: 'FREE DELIVERY | FREEDEL',
      imageUrl: '/images/restaurants/dosa-plaza.jpg',
      coverImage: '/images/restaurants/dosa-plaza.jpg',
      logoUrl: '/images/dishes/masala-dosa.jpg',
      owner: owner2._id
    },
    {
      name: 'Burger House',
      cuisine: 'Burgers, Street Food, Beverages',
      cuisines: ['Burgers', 'Street Food', 'Beverages'],
      description: 'Double-seared smash burgers, crispy chicken fillets, loaded masala fries, and thick shakes.',
      address: '77 Galleria Market, Sector 29',
      city: 'Gurugram',
      phone: '+91 98111 22007',
      deliveryMinutes: 25,
      deliveryFee: 25,
      priceForTwo: 450,
      minOrderAmount: 99,
      isPureVeg: false,
      offersText: '50% OFF up to ₹120 | WELCOME50',
      imageUrl: '/images/restaurants/burger-house.jpg',
      coverImage: '/images/restaurants/burger-house.jpg',
      logoUrl: '/images/dishes/smash-burger.jpg',
      owner: owner1._id
    },
    {
      name: 'Sweet Treats Bakery',
      cuisine: 'Desserts, Cakes, Ice Cream',
      cuisines: ['Desserts', 'Cakes', 'Ice Cream', 'Beverages'],
      description: 'Belgian chocolate truffle cakes, warm walnut brownies, artisanal gelato sundaes, and Indian sweets.',
      address: '19 Rose Avenue, Model Town',
      city: 'Delhi NCR',
      phone: '+91 98111 22008',
      deliveryMinutes: 20,
      deliveryFee: 15,
      priceForTwo: 350,
      minOrderAmount: 79,
      isPureVeg: true,
      offersText: '20% OFF up to ₹80 | FOOD20',
      imageUrl: '/images/restaurants/sweet-treats.jpg',
      coverImage: '/images/restaurants/sweet-treats.jpg',
      logoUrl: '/images/dishes/chocolate-cake.jpg',
      owner: owner2._id
    },
    {
      name: 'Spice Garden',
      cuisine: 'North Indian, Thali, Starters',
      cuisines: ['North Indian', 'Thali', 'Starters', 'Combos'],
      description: 'Authentic royal Indian curries, paneer delicacies, and homestyle thalis crafted with whole spices.',
      address: '108 MG Road, Sector 14',
      city: 'Gurugram',
      phone: '+91 98111 22009',
      deliveryMinutes: 27,
      deliveryFee: 25,
      priceForTwo: 520,
      minOrderAmount: 99,
      isPureVeg: true,
      offersText: '50% OFF up to ₹120 | WELCOME50',
      imageUrl: '/images/restaurants/spice-garden.jpg',
      coverImage: '/images/restaurants/spice-garden.jpg',
      logoUrl: '/images/dishes/naan-curry.jpg',
      owner: owner1._id
    },
    {
      name: 'Pizza Paradise',
      cuisine: 'Pizza, Pasta, Beverages',
      cuisines: ['Pizza', 'Pasta', 'Beverages', 'Combos'],
      description: 'Hand-stretched Neapolitan crusts, artisanal mozzarella, and oven-baked garlic knots.',
      address: '34 Galleria Boulevard, DLF Phase 4',
      city: 'Gurugram',
      phone: '+91 98111 22010',
      deliveryMinutes: 29,
      deliveryFee: 29,
      priceForTwo: 600,
      minOrderAmount: 149,
      isPureVeg: false,
      offersText: 'FLAT ₹100 OFF | FLAT100',
      imageUrl: '/images/restaurants/pizza-paradise.jpg',
      coverImage: '/images/restaurants/pizza-paradise.jpg',
      logoUrl: '/images/dishes/pepperoni-pizza.jpg',
      owner: owner1._id
    },
    {
      name: 'Burger Junction',
      cuisine: 'Burgers, Sandwiches, Beverages',
      cuisines: ['Burgers', 'Sandwiches', 'Beverages', 'Combos'],
      description: 'Crispy Nashville chicken burgers, double cheese patties, and thick Belgian shakes.',
      address: '51 High Street Market, Rewari',
      city: 'Rewari',
      phone: '+91 98111 22011',
      deliveryMinutes: 23,
      deliveryFee: 19,
      priceForTwo: 420,
      minOrderAmount: 99,
      isPureVeg: false,
      offersText: 'FREE DELIVERY | FREEDEL',
      imageUrl: '/images/restaurants/burger-junction.jpg',
      coverImage: '/images/restaurants/burger-junction.jpg',
      logoUrl: '/images/dishes/crispy-chicken-burger.jpg',
      owner: owner2._id
    },
    {
      name: 'The Chinese Wok',
      cuisine: 'Chinese, Momos, Starters',
      cuisines: ['Chinese', 'Momos', 'Starters', 'Combos'],
      description: 'Sizzling Schezwan fried rice, crispy honey chilli potato, and wok-tossed Hakka noodles.',
      address: '15 Cyber Park Arcade, Sector 29',
      city: 'Delhi NCR',
      phone: '+91 98111 22012',
      deliveryMinutes: 28,
      deliveryFee: 25,
      priceForTwo: 500,
      minOrderAmount: 129,
      isPureVeg: false,
      offersText: '20% OFF up to ₹80 | FOOD20',
      imageUrl: '/images/restaurants/chinese-wok.jpg',
      coverImage: '/images/restaurants/chinese-wok.jpg',
      logoUrl: '/images/dishes/manchurian.jpg',
      owner: owner2._id
    },
    {
      name: 'South Indian Express',
      cuisine: 'South Indian, Beverages',
      cuisines: ['South Indian', 'Beverages', 'Thali'],
      description: 'Steaming podi idlis, Mysore masala dosa, medu vada, and Madras filter coffee.',
      address: '9 Temple Street, Civil Lines',
      city: 'Rewari',
      phone: '+91 98111 22013',
      deliveryMinutes: 21,
      deliveryFee: 15,
      priceForTwo: 300,
      minOrderAmount: 79,
      isPureVeg: true,
      offersText: 'FREE DELIVERY | FREEDEL',
      imageUrl: '/images/restaurants/south-indian-express.jpg',
      coverImage: '/images/restaurants/south-indian-express.jpg',
      logoUrl: '/images/dishes/idli-sambar.jpg',
      owner: owner2._id
    },
    {
      name: 'Punjabi Tadka',
      cuisine: 'North Indian, Thali, Biryani',
      cuisines: ['North Indian', 'Thali', 'Biryani', 'Starters'],
      description: 'Desi ghee dal makhani, Amritsari kulcha, tandoori paneer tikka, and lassi.',
      address: '62 Grand Trunk Road, Model Town',
      city: 'Delhi NCR',
      phone: '+91 98111 22014',
      deliveryMinutes: 31,
      deliveryFee: 29,
      priceForTwo: 560,
      minOrderAmount: 129,
      isPureVeg: false,
      offersText: '50% OFF up to ₹120 | WELCOME50',
      imageUrl: '/images/restaurants/punjabi-tadka.jpg',
      coverImage: '/images/restaurants/punjabi-tadka.jpg',
      logoUrl: '/images/dishes/dal-makhani.jpg',
      owner: owner1._id
    },
    {
      name: 'The Dessert Studio',
      cuisine: 'Desserts, Cakes, Ice Cream',
      cuisines: ['Desserts', 'Cakes', 'Ice Cream', 'Beverages'],
      description: 'Artisanal cheesecakes, hot choco lava puddings, and handcrafted gelato tubs.',
      address: '44 Central Plaza, Sector 18',
      city: 'Noida',
      phone: '+91 98111 22015',
      deliveryMinutes: 22,
      deliveryFee: 19,
      priceForTwo: 380,
      minOrderAmount: 99,
      isPureVeg: true,
      offersText: '20% OFF up to ₹80 | FOOD20',
      imageUrl: '/images/restaurants/dessert-studio.jpg',
      coverImage: '/images/restaurants/dessert-studio.jpg',
      logoUrl: '/images/dishes/choco-lava.jpg',
      owner: owner2._id
    },
    {
      name: 'Rolls & Wraps',
      cuisine: 'Rolls, Sandwiches, Street Food',
      cuisines: ['Rolls', 'Sandwiches', 'Street Food', 'Beverages'],
      description: 'Flaky laccha paratha rolls, grilled paninis, and mint-chutney wraps on the go.',
      address: '19 Metro Walk, Sector 10',
      city: 'Delhi NCR',
      phone: '+91 98111 22016',
      deliveryMinutes: 20,
      deliveryFee: 15,
      priceForTwo: 320,
      minOrderAmount: 79,
      isPureVeg: false,
      offersText: 'FREE DELIVERY | FREEDEL',
      imageUrl: '/images/restaurants/rolls-wraps.jpg',
      coverImage: '/images/restaurants/rolls-wraps.jpg',
      logoUrl: '/images/dishes/paneer-wrap.jpg',
      owner: owner1._id
    },
    {
      name: 'The Italian Table',
      cuisine: 'Pasta, Pizza, Healthy Food',
      cuisines: ['Pasta', 'Pizza', 'Healthy Food', 'Desserts'],
      description: 'Slow-simmered arrabbiata, truffle mushroom alfredo, Caesar salads, and tiramisu.',
      address: '88 Courtyard Market, Golf Course Road',
      city: 'Gurugram',
      phone: '+91 98111 22017',
      deliveryMinutes: 33,
      deliveryFee: 35,
      priceForTwo: 700,
      minOrderAmount: 199,
      isPureVeg: false,
      offersText: 'FLAT ₹100 OFF | FLAT100',
      imageUrl: '/images/restaurants/italian-table.jpg',
      coverImage: '/images/restaurants/italian-table.jpg',
      logoUrl: '/images/dishes/penne-arrabbiata.jpg',
      owner: owner1._id
    },
    {
      name: 'Tandoori Nights',
      cuisine: 'Starters, North Indian, Biryani',
      cuisines: ['Starters', 'North Indian', 'Biryani', 'Combos'],
      description: 'Charcoal-roasted tandoori platters, seekh kebabs, and smoky butter naan.',
      address: '27 Spice Lane, Rajouri Garden',
      city: 'Delhi NCR',
      phone: '+91 98111 22018',
      deliveryMinutes: 34,
      deliveryFee: 29,
      priceForTwo: 620,
      minOrderAmount: 149,
      isPureVeg: false,
      offersText: '50% OFF up to ₹120 | WELCOME50',
      imageUrl: '/images/restaurants/tandoori-nights.jpg',
      coverImage: '/images/restaurants/tandoori-nights.jpg',
      logoUrl: '/images/dishes/tandoori-chicken.jpg',
      owner: owner1._id
    },
    {
      name: 'Momos Corner',
      cuisine: 'Momos, Chinese, Street Food',
      cuisines: ['Momos', 'Chinese', 'Street Food'],
      description: 'Juicy Himalayan steamed momos, kurkure momos, and fiery red chilli garlic chutney.',
      address: '5 College Road, Brass Market',
      city: 'Rewari',
      phone: '+91 98111 22019',
      deliveryMinutes: 19,
      deliveryFee: 15,
      priceForTwo: 280,
      minOrderAmount: 69,
      isPureVeg: false,
      offersText: 'FREE DELIVERY | FREEDEL',
      imageUrl: '/images/restaurants/momos-corner.jpg',
      coverImage: '/images/restaurants/momos-corner.jpg',
      logoUrl: '/images/dishes/dim-sum.jpg',
      owner: owner2._id
    },
    {
      name: 'Street Food Hub',
      cuisine: 'Street Food, Sandwiches, Beverages',
      cuisines: ['Street Food', 'Sandwiches', 'Beverages', 'Desserts'],
      description: 'Crispy samosa chaat, Mumbai vada pav, Bombay grilled sandwich, and masala chai.',
      address: '31 Old Town Square, Rewari',
      city: 'Rewari',
      phone: '+91 98111 22020',
      deliveryMinutes: 21,
      deliveryFee: 15,
      priceForTwo: 260,
      minOrderAmount: 69,
      isPureVeg: true,
      offersText: '20% OFF up to ₹80 | FOOD20',
      imageUrl: '/images/restaurants/street-food-hub.jpg',
      coverImage: '/images/restaurants/street-food-hub.jpg',
      logoUrl: '/images/dishes/samosa-chaat.jpg',
      owner: owner2._id
    },
    {
      name: 'Kebab Kingdom',
      cuisine: 'Biryani, Starters, North Indian',
      cuisines: ['Biryani', 'Starters', 'North Indian'],
      description: 'Melt-in-mouth galouti kebabs, royal mutton dum biryani, and rumali roti.',
      address: '94 Nawab Arcade, Connaught Place',
      city: 'Delhi NCR',
      phone: '+91 98111 22021',
      deliveryMinutes: 35,
      deliveryFee: 35,
      priceForTwo: 720,
      minOrderAmount: 199,
      isPureVeg: false,
      offersText: 'FLAT ₹100 OFF | FLAT100',
      imageUrl: '/images/restaurants/kebab-kingdom.jpg',
      coverImage: '/images/restaurants/kebab-kingdom.jpg',
      logoUrl: '/images/dishes/mutton-biryani.jpg',
      owner: owner1._id
    },
    {
      name: 'Cafe Mocha',
      cuisine: 'Beverages, Sandwiches, Cakes',
      cuisines: ['Beverages', 'Sandwiches', 'Cakes', 'Desserts'],
      description: 'Artisanal cold brew, hazelnut frappes, pesto club sandwiches, and warm brownies.',
      address: '14 Cyber Hub Promenade, Sector 24',
      city: 'Gurugram',
      phone: '+91 98111 22022',
      deliveryMinutes: 23,
      deliveryFee: 20,
      priceForTwo: 450,
      minOrderAmount: 99,
      isPureVeg: true,
      offersText: 'FREE DELIVERY | FREEDEL',
      imageUrl: '/images/restaurants/cafe-mocha.jpg',
      coverImage: '/images/restaurants/cafe-mocha.jpg',
      logoUrl: '/images/dishes/cold-coffee.jpg',
      owner: owner2._id
    }
  ];

  const restaurants = [];
  for (const data of restaurantData) {
    let restaurant = await Restaurant.findOne({ name: data.name });
    if (!restaurant) {
      restaurant = await Restaurant.create(data);
    } else if (!restaurant.coverImage) {
      Object.assign(restaurant, data);
      await restaurant.save();
    }
    restaurants.push(restaurant);
  }

  const [
    spiceHub,
    greenBowl,
    bellaPizza,
    wokBamboo,
    royalBiryani,
    dosaPlaza,
    burgerHouse,
    sweetTreats,
    spiceGarden,
    pizzaParadise,
    burgerJunction,
    chineseWok,
    southIndianExpress,
    punjabiTadka,
    dessertStudio,
    rollsWraps,
    italianTable,
    tandooriNights,
    momosCorner,
    streetFoodHub,
    kebabKingdom,
    cafeMocha
  ] = restaurants;

  const defaultCustom = {
    sizes: [
      { name: 'Regular', priceDelta: 0 },
      { name: 'Large', priceDelta: 70 }
    ],
    spiceLevels: ['Mild', 'Medium', 'Spicy'],
    addons: [
      { name: 'Extra Cheese', priceDelta: 40 },
      { name: 'Mint Dip', priceDelta: 20 }
    ]
  };

  const menuSeeds = [
    {
      restaurant: spiceHub._id,
      name: 'Paneer Tikka Wrap',
      category: 'Rolls',
      price: 189,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.7,
      description: 'Char-grilled cottage cheese, mint chutney and pickled onions rolled in flaky paratha.',
      imageUrl: '/images/dishes/paneer-wrap.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: spiceHub._id,
      name: 'Butter Chicken Bowl',
      category: 'North Indian',
      price: 269,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.8,
      description: 'Velvety tomato-fenugreek gravy with tandoori chicken served over jeera rice.',
      imageUrl: '/images/dishes/butter-chicken.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: spiceHub._id,
      name: 'Masala Fries',
      category: 'Street Food',
      price: 99,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.4,
      description: 'Crispy skin-on fries tossed in house chaat masala with garlic mayo.',
      imageUrl: '/images/dishes/masala-fries.jpg',
      customizations: { sizes: [{ name: 'Regular', priceDelta: 0 }, { name: 'Loaded', priceDelta: 50 }], spiceLevels: ['Mild', 'Tangy', 'Extra Spicy'], addons: [{ name: 'Cheese Sauce', priceDelta: 30 }] }
    },
    {
      restaurant: spiceHub._id,
      name: 'Dal Makhani Combo',
      category: 'North Indian',
      price: 239,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: '24-hour simmered black lentils with two butter garlic naans.',
      imageUrl: '/images/dishes/dal-makhani.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: spiceHub._id,
      name: 'Warm Gulab Jamun (2 Pcs)',
      category: 'Desserts',
      price: 89,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.9,
      description: 'Soft khoya dumplings soaked in cardamom and rose-water sugar syrup.',
      imageUrl: '/images/dishes/gulab-jamun.jpg',
      customizations: { sizes: [{ name: '2 Pcs', priceDelta: 0 }, { name: '4 Pcs', priceDelta: 75 }], spiceLevels: [], addons: [{ name: 'Vanilla Ice Cream Scoop', priceDelta: 45 }] }
    },
    {
      restaurant: greenBowl._id,
      name: 'Protein Power Bowl',
      category: 'Healthy Food',
      price: 229,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.8,
      description: 'Quinoa, roasted chickpeas, avocado, edamame and lemon-tahini dressing.',
      imageUrl: '/images/dishes/protein-bowl.jpg',
      customizations: { sizes: [{ name: 'Regular', priceDelta: 0 }, { name: 'High Protein XL', priceDelta: 80 }], spiceLevels: ['Mild', 'Herbed'], addons: [{ name: 'Extra Avocado', priceDelta: 55 }, { name: 'Grilled Tofu', priceDelta: 45 }] }
    },
    {
      restaurant: greenBowl._id,
      name: 'Garden Veggie Wrap',
      category: 'Rolls',
      price: 169,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.5,
      description: 'Whole-wheat wrap stuffed with hummus, grilled zucchini, peppers and greens.',
      imageUrl: '/images/dishes/garden-wrap.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: greenBowl._id,
      name: 'Mango Chia Smoothie',
      category: 'Beverages',
      price: 139,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.7,
      description: 'Alphonso mango blended with oat milk, Greek yogurt and toasted chia seeds.',
      imageUrl: '/images/dishes/mango-smoothie.jpg',
      customizations: { sizes: [{ name: '300 ml', priceDelta: 0 }, { name: '450 ml', priceDelta: 45 }], spiceLevels: [], addons: [{ name: 'Whey Protein Boost', priceDelta: 50 }] }
    },
    {
      restaurant: bellaPizza._id,
      name: 'Margherita Pizza',
      category: 'Pizza',
      price: 299,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.8,
      description: 'San Marzano tomato sauce, fresh buffalo mozzarella and sweet basil leaves.',
      imageUrl: '/images/dishes/margherita-pizza.jpg',
      customizations: { sizes: [{ name: 'Medium 10"', priceDelta: 0 }, { name: 'Large 13"', priceDelta: 120 }], spiceLevels: ['Classic', 'Chilli Flakes'], addons: [{ name: 'Cheese Burst Crust', priceDelta: 75 }, { name: 'Roasted Garlic', priceDelta: 25 }] }
    },
    {
      restaurant: bellaPizza._id,
      name: 'Farmhouse Pizza',
      category: 'Pizza',
      price: 349,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.7,
      description: 'Wood-fired crust topped with bell peppers, mushrooms, olives and sweet corn.',
      imageUrl: '/images/dishes/farmhouse-pizza.jpg',
      customizations: { sizes: [{ name: 'Medium 10"', priceDelta: 0 }, { name: 'Large 13"', priceDelta: 120 }], spiceLevels: ['Classic', 'Peri-Peri Drizzle'], addons: [{ name: 'Extra Mozzarella', priceDelta: 50 }] }
    },
    {
      restaurant: bellaPizza._id,
      name: 'Classic Smash Burger',
      category: 'Burgers',
      price: 219,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.6,
      description: 'Double seared patty, aged cheddar, caramelized onions and smoky house sauce in brioche bun.',
      imageUrl: '/images/dishes/smash-burger.jpg',
      customizations: { sizes: [{ name: 'Single', priceDelta: 0 }, { name: 'Double Patty', priceDelta: 80 }], spiceLevels: ['Classic', 'Chipotle Hot'], addons: [{ name: 'Fries & Coke Combo', priceDelta: 90 }] }
    },
    {
      restaurant: bellaPizza._id,
      name: 'Molten Choco Lava Cake',
      category: 'Cakes',
      price: 129,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.9,
      description: 'Rich Belgian dark chocolate cake with a warm flowing ganache center.',
      imageUrl: '/images/dishes/choco-lava.jpg',
      customizations: { sizes: [{ name: 'Single', priceDelta: 0 }], spiceLevels: [], addons: [{ name: 'Vanilla Ice Cream', priceDelta: 45 }] }
    },
    {
      restaurant: bellaPizza._id,
      name: 'Garlic Herb Bread',
      category: 'Street Food',
      price: 129,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.5,
      description: 'Toasted ciabatta brushed with roasted garlic butter and oregano.',
      imageUrl: '/images/dishes/garlic-bread.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: wokBamboo._id,
      name: 'Steamed Veg Dim Sum (6 Pcs)',
      category: 'Momos',
      price: 179,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.7,
      description: 'Hand-folded crystal dumplings with shiitake, bok choy and roasted chilli oil.',
      imageUrl: '/images/dishes/dim-sum.jpg',
      customizations: { sizes: [{ name: '6 Pcs', priceDelta: 0 }, { name: '10 Pcs', priceDelta: 90 }], spiceLevels: ['Mild', 'Sichuan Chilli'], addons: [{ name: 'Extra Chilli Oil', priceDelta: 20 }] }
    },
    {
      restaurant: wokBamboo._id,
      name: 'Chilli Garlic Noodles',
      category: 'Chinese',
      price: 209,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.6,
      description: 'Smoky wok-tossed noodles with crisp seasonal vegetables and burnt garlic.',
      imageUrl: '/images/dishes/hakka-noodles.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: wokBamboo._id,
      name: 'Teriyaki Chicken Rice',
      category: 'Chinese',
      price: 259,
      isVegetarian: false,
      isBestseller: false,
      rating: 4.7,
      description: 'Glazed chicken thigh, steamed jasmine rice, sesame and scallions.',
      imageUrl: '/images/dishes/teriyaki-rice.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: royalBiryani._id,
      name: 'Hyderabadi Chicken Dum Biryani',
      category: 'Biryani',
      price: 299,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.9,
      description: 'Saffron-infused basmati layered with spiced chicken, caramelized onions, served with mirchi ka salan & raita.',
      imageUrl: '/images/dishes/hyderabadi-biryani.jpg',
      customizations: { sizes: [{ name: 'Regular (Serves 1)', priceDelta: 0 }, { name: 'Handi (Serves 2)', priceDelta: 220 }], spiceLevels: ['Mild', 'Hyderabadi Spicy'], addons: [{ name: 'Extra Boiled Egg', priceDelta: 25 }, { name: 'Double Raita', priceDelta: 30 }] }
    },
    {
      restaurant: dosaPlaza._id,
      name: 'Ghee Roast Masala Dosa',
      category: 'South Indian',
      price: 149,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.8,
      description: 'Paper-thin crispy fermented crepe roasted in pure ghee with spiced potato masala, coconut chutney & sambar.',
      imageUrl: '/images/dishes/masala-dosa.jpg',
      customizations: { sizes: [{ name: 'Classic', priceDelta: 0 }, { name: 'Family Paper Roast', priceDelta: 60 }], spiceLevels: ['Classic', 'Mysore Red Chutney'], addons: [{ name: 'Extra Ghee', priceDelta: 25 }, { name: 'Medu Vada (1 Pc)', priceDelta: 40 }] }
    },
    {
      restaurant: dosaPlaza._id,
      name: 'Classic Cold Coffee',
      category: 'Beverages',
      price: 119,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.6,
      description: 'Chilled espresso blended with creamy milk, cocoa dust and ice cream.',
      imageUrl: '/images/dishes/cold-coffee.jpg',
      customizations: { sizes: [{ name: 'Regular', priceDelta: 0 }, { name: 'Tall', priceDelta: 40 }], spiceLevels: [], addons: [{ name: 'Hazelnut Syrup', priceDelta: 30 }] }
    },
    // Extra dishes across all 8 restaurants for rich discovery
    {
      restaurant: spiceHub._id,
      name: 'Smoky Tandoori Chicken (Half)',
      category: 'North Indian',
      price: 319,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.8,
      description: 'Charcoal-roasted chicken marinated in hung curd, Kashmiri chilli and garam masala.',
      imageUrl: '/images/dishes/tandoori-chicken.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: spiceHub._id,
      name: 'Shahi Paneer & Butter Naan',
      category: 'North Indian',
      price: 259,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: 'Creamy cashew-tomato paneer curry served with two flaky butter naans.',
      imageUrl: '/images/dishes/naan-curry.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: spiceHub._id,
      name: 'Crispy Samosa Chaat',
      category: 'Street Food',
      price: 119,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.7,
      description: 'Crushed Punjabi samosa topped with spiced chole, dahi, tamarind & mint chutneys.',
      imageUrl: '/images/dishes/samosa-chaat.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: greenBowl._id,
      name: 'Mediterranean Caesar Salad',
      category: 'Healthy Food',
      price: 219,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.7,
      description: 'Crisp romaine, herb croutons, cherry tomatoes, olives and parmesan dressing.',
      imageUrl: '/images/dishes/caesar-salad.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: greenBowl._id,
      name: 'Acai Berry Smoothie Bowl',
      category: 'Healthy Food',
      price: 249,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.8,
      description: 'Chilled acai & mixed berry blend topped with toasted granola, banana and chia.',
      imageUrl: '/images/dishes/berry-bowl.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: bellaPizza._id,
      name: 'Double Pepperoni Pizza',
      category: 'Pizza',
      price: 389,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.8,
      description: 'Loaded with crispy smoked pepperoni, aged mozzarella and oregano.',
      imageUrl: '/images/dishes/pepperoni-pizza.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: bellaPizza._id,
      name: 'Creamy Alfredo Penne Pasta',
      category: 'Pizza',
      price: 249,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: 'Al dente penne tossed in roasted garlic parmesan cream sauce with olives & herbs.',
      imageUrl: '/images/dishes/pasta-alfredo.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: wokBamboo._id,
      name: 'Veg Manchurian Gravy',
      category: 'Chinese',
      price: 199,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.6,
      description: 'Crispy vegetable dumplings simmered in spicy soy-garlic-ginger sauce.',
      imageUrl: '/images/dishes/manchurian.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: wokBamboo._id,
      name: 'Crispy Veg Spring Rolls (4 Pcs)',
      category: 'Rolls',
      price: 149,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.5,
      description: 'Golden fried rolls stuffed with julienned cabbage, carrots and glass noodles.',
      imageUrl: '/images/dishes/spring-rolls.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: royalBiryani._id,
      name: 'Lucknowi Mutton Dum Biryani',
      category: 'Biryani',
      price: 369,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.9,
      description: 'Melt-in-mouth slow-braised mutton cooked with saffron basmati and kewra essence.',
      imageUrl: '/images/dishes/mutton-biryani.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: royalBiryani._id,
      name: 'Subz Paneer Dum Biryani',
      category: 'Biryani',
      price: 249,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: 'Fragrant basmati rice layered with marinated paneer, mint, saffron and crispy birista.',
      imageUrl: '/images/dishes/veg-biryani.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: dosaPlaza._id,
      name: 'Steamed Idli Sambar (3 Pcs)',
      category: 'South Indian',
      price: 99,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.7,
      description: 'Pillow-soft steamed rice cakes served with piping hot drumstick sambar & 3 chutneys.',
      imageUrl: '/images/dishes/idli-sambar.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: dosaPlaza._id,
      name: 'Onion Tomato Uttapam',
      category: 'South Indian',
      price: 139,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.5,
      description: 'Thick golden fermented pancake topped with caramelized onions, tomatoes and curry leaves.',
      imageUrl: '/images/dishes/uttapam.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: burgerHouse._id,
      name: 'Double Cheddar Smash Burger',
      category: 'Burgers',
      price: 229,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.8,
      description: 'Two crispy-edged smashed patties, double American cheddar, pickles and house burger sauce.',
      imageUrl: '/images/dishes/smash-burger.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: burgerHouse._id,
      name: 'Crispy Nashville Chicken Burger',
      category: 'Burgers',
      price: 219,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.7,
      description: 'Buttermilk fried chicken thigh glazed in hot honey spice with crunchy slaw.',
      imageUrl: '/images/dishes/crispy-chicken-burger.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: burgerHouse._id,
      name: 'Herb Potato & Cheese Burger',
      category: 'Burgers',
      price: 159,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.5,
      description: 'Crispy herb-crusted veggie patty, melted cheese slice, lettuce and chipotle mayo.',
      imageUrl: '/images/dishes/veggie-burger.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: burgerHouse._id,
      name: 'Peri-Peri Loaded Fries',
      category: 'Street Food',
      price: 129,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.6,
      description: 'Crispy fries drizzled with warm cheddar cheese sauce and peri-peri dust.',
      imageUrl: '/images/dishes/masala-fries.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: sweetTreats._id,
      name: 'Belgian Chocolate Truffle Cake',
      category: 'Cakes',
      price: 499,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.9,
      description: '500g rich dark chocolate sponge layered with silky Belgian ganache.',
      imageUrl: '/images/dishes/chocolate-cake.jpg',
      customizations: { sizes: [{ name: '500g', priceDelta: 0 }, { name: '1 Kg', priceDelta: 420 }], spiceLevels: [], addons: [{ name: 'Birthday Candles & Message', priceDelta: 25 }] }
    },
    {
      restaurant: sweetTreats._id,
      name: 'Hot Fudge Brownie Sundae',
      category: 'Ice Cream',
      price: 189,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.8,
      description: 'Warm walnut chocolate brownie topped with vanilla bean gelato and hot fudge sauce.',
      imageUrl: '/images/dishes/ice-cream-sundae.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: sweetTreats._id,
      name: 'Walnut Fudge Brownie',
      category: 'Desserts',
      price: 119,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.7,
      description: 'Dense, crackly-top dark chocolate brownie studded with toasted walnuts.',
      imageUrl: '/images/dishes/brownie.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: sweetTreats._id,
      name: 'Saffron Gulab Jamun (4 Pcs)',
      category: 'Desserts',
      price: 149,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.8,
      description: 'Festive khoya gulab jamuns garnished with pistachios and saffron strands.',
      imageUrl: '/images/dishes/gulab-jamun.jpg',
      customizations: defaultCustom
    },
    // Spice Garden (5 items)
    {
      restaurant: spiceGarden._id,
      name: 'Royal Vegetarian Thali',
      category: 'Thali',
      price: 279,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.8,
      description: 'Paneer butter masala, dal makhani, jeera rice, 2 butter naans, raita and gulab jamun.',
      imageUrl: '/images/dishes/naan-curry.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: spiceGarden._id,
      name: 'Paneer Lababdar',
      category: 'North Indian',
      price: 249,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.7,
      description: 'Cottage cheese cubes simmered in rich cashew-tomato gravy with roasted kasuri methi.',
      imageUrl: '/images/dishes/dal-makhani.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: spiceGarden._id,
      name: 'Tandoori Paneer Tikka',
      category: 'Starters',
      price: 229,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: 'Smoky yogurt-marinated paneer, bell peppers and onions charred in a clay tandoor.',
      imageUrl: '/images/dishes/tandoori-chicken.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: spiceGarden._id,
      name: 'Dal Tadka & Jeera Rice Combo',
      category: 'Combos',
      price: 199,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.5,
      description: 'Comforting yellow lentils tempered with cumin and garlic served with fragrant basmati.',
      imageUrl: '/images/dishes/veg-biryani.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: spiceGarden._id,
      name: 'Kesar Badam Gulab Jamun',
      category: 'Desserts',
      price: 109,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.9,
      description: 'Warm cardamom-infused khoya dumplings topped with slivered almonds.',
      imageUrl: '/images/dishes/gulab-jamun.jpg',
      customizations: defaultCustom
    },
    // Pizza Paradise (5 items)
    {
      restaurant: pizzaParadise._id,
      name: 'Double Pepperoni Feast',
      category: 'Pizza',
      price: 399,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.8,
      description: 'Stone-baked crust loaded with smoked pepperoni, mozzarella and oregano.',
      imageUrl: '/images/dishes/pepperoni-pizza.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: pizzaParadise._id,
      name: 'Classic Margherita Supreme',
      category: 'Pizza',
      price: 279,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.7,
      description: 'San Marzano tomato sauce, buffalo mozzarella and fresh sweet basil leaves.',
      imageUrl: '/images/dishes/margherita-pizza.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: pizzaParadise._id,
      name: 'Garden Farmhouse Pizza',
      category: 'Pizza',
      price: 339,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: 'Crisp bell peppers, sweet corn, mushrooms, olives and melted cheddar-mozzarella.',
      imageUrl: '/images/dishes/farmhouse-pizza.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: pizzaParadise._id,
      name: 'Creamy Penne Alfredo',
      category: 'Pasta',
      price: 269,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.5,
      description: 'Al dente penne tossed in velvety parmesan-garlic cream sauce with herbs.',
      imageUrl: '/images/dishes/pasta-alfredo.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: pizzaParadise._id,
      name: 'Cheesy Garlic Breadsticks',
      category: 'Starters',
      price: 149,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.7,
      description: 'Oven-toasted artisan bread brushed with roasted garlic butter and mozzarella.',
      imageUrl: '/images/dishes/garlic-bread.jpg',
      customizations: defaultCustom
    },
    // Burger Junction (5 items)
    {
      restaurant: burgerJunction._id,
      name: 'Nashville Crispy Chicken Burger',
      category: 'Burgers',
      price: 219,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.8,
      description: 'Buttermilk-fried chicken breast, spicy slaw, pickles and chipotle mayo in brioche.',
      imageUrl: '/images/dishes/crispy-chicken-burger.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: burgerJunction._id,
      name: 'Double Cheddar Smash Burger',
      category: 'Burgers',
      price: 239,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.7,
      description: 'Two seared patties, caramelized onions, melted cheddar and signature house sauce.',
      imageUrl: '/images/dishes/smash-burger.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: burgerJunction._id,
      name: 'Herb & Cheese Veggie Burger',
      category: 'Burgers',
      price: 169,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.5,
      description: 'Crispy potato-herb patty with jalapeno relish, lettuce and cheese slice.',
      imageUrl: '/images/dishes/veggie-burger.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: burgerJunction._id,
      name: 'Peri Peri Masala Fries',
      category: 'Street Food',
      price: 119,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: 'Golden crinkle fries dusted with fiery peri-peri spice and served with dip.',
      imageUrl: '/images/dishes/masala-fries.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: burgerJunction._id,
      name: 'Belgian Cold Coffee Shake',
      category: 'Beverages',
      price: 149,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.7,
      description: 'Thick espresso-chocolate milkshake topped with whipped cream.',
      imageUrl: '/images/dishes/cold-coffee.jpg',
      customizations: defaultCustom
    },
    // The Chinese Wok (5 items)
    {
      restaurant: chineseWok._id,
      name: 'Veg Manchurian Gravy',
      category: 'Chinese',
      price: 199,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.6,
      description: 'Crispy vegetable dumplings tossed in tangy soy-garlic ginger sauce.',
      imageUrl: '/images/dishes/manchurian.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: chineseWok._id,
      name: 'Street Style Hakka Noodles',
      category: 'Chinese',
      price: 189,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.7,
      description: 'Smoky wok-tossed noodles with julienned cabbage, carrots, capsicum and spring onions.',
      imageUrl: '/images/dishes/hakka-noodles.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: chineseWok._id,
      name: 'Crispy Vegetable Spring Rolls',
      category: 'Starters',
      price: 159,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.5,
      description: 'Golden fried rolls stuffed with spiced glass noodles and crunchy veggies.',
      imageUrl: '/images/dishes/spring-rolls.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: chineseWok._id,
      name: 'Teriyaki Glazed Rice Bowl',
      category: 'Combos',
      price: 229,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: 'Steamed jasmine rice topped with wok-seared veggies and sweet-savory teriyaki.',
      imageUrl: '/images/dishes/teriyaki-rice.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: chineseWok._id,
      name: 'Steamed Chicken Dim Sum (6 Pcs)',
      category: 'Momos',
      price: 179,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.8,
      description: 'Delicate hand-pleated dumplings served with roasted chilli oil.',
      imageUrl: '/images/dishes/dim-sum.jpg',
      customizations: defaultCustom
    },
    // South Indian Express (5 items)
    {
      restaurant: southIndianExpress._id,
      name: 'Ghee Roast Masala Dosa',
      category: 'South Indian',
      price: 149,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.9,
      description: 'Paper-thin crisp dosa roasted in pure ghee with spiced potato masala and chutneys.',
      imageUrl: '/images/dishes/masala-dosa.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: southIndianExpress._id,
      name: 'Podi Idli & Sambar Platter',
      category: 'South Indian',
      price: 119,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.7,
      description: 'Soft steamed rice cakes tossed in gunpowder spice and served with hot drumstick sambar.',
      imageUrl: '/images/dishes/idli-sambar.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: southIndianExpress._id,
      name: 'Onion Tomato Uttapam',
      category: 'South Indian',
      price: 139,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: 'Thick fermented rice-lentil pancake topped with caramelized onions, tomatoes and coriander.',
      imageUrl: '/images/dishes/uttapam.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: southIndianExpress._id,
      name: 'South Indian Mini Tiffin',
      category: 'Thali',
      price: 189,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.7,
      description: '2 idlis, 1 mini masala dosa, 1 medu vada, sambar and 3 signature chutneys.',
      imageUrl: '/images/dishes/idli-sambar.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: southIndianExpress._id,
      name: 'Mango Lassi Cooler',
      category: 'Beverages',
      price: 99,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: 'Chilled Alphonso mango yogurt smoothie with a hint of cardamom.',
      imageUrl: '/images/dishes/mango-smoothie.jpg',
      customizations: defaultCustom
    },
    // Punjabi Tadka (5 items)
    {
      restaurant: punjabiTadka._id,
      name: 'Amritsari Dal Makhani & Naan',
      category: 'North Indian',
      price: 259,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.8,
      description: 'Slow-simmered black urad lentils finished with white butter and 2 garlic naans.',
      imageUrl: '/images/dishes/dal-makhani.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: punjabiTadka._id,
      name: 'Old Delhi Butter Chicken',
      category: 'North Indian',
      price: 319,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.9,
      description: 'Charcoal-grilled chicken tikka simmered in rich makhani tomato gravy.',
      imageUrl: '/images/dishes/butter-chicken.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: punjabiTadka._id,
      name: 'Maharaja Punjabi Thali',
      category: 'Thali',
      price: 329,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.8,
      description: 'Butter chicken, dal makhani, paneer tikka, jeera rice, 2 naans and gulab jamun.',
      imageUrl: '/images/dishes/naan-curry.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: punjabiTadka._id,
      name: 'Smoky Tandoori Half Chicken',
      category: 'Starters',
      price: 299,
      isVegetarian: false,
      isBestseller: false,
      rating: 4.7,
      description: 'Bone-in chicken marinated overnight in Kashmiri chilli and hung curd.',
      imageUrl: '/images/dishes/tandoori-chicken.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: punjabiTadka._id,
      name: 'Punjabi Chicken Dum Biryani',
      category: 'Biryani',
      price: 289,
      isVegetarian: false,
      isBestseller: false,
      rating: 4.6,
      description: 'Fragrant spiced basmati rice layered with succulent chicken and mint raita.',
      imageUrl: '/images/dishes/hyderabadi-biryani.jpg',
      customizations: defaultCustom
    },
    // The Dessert Studio (5 items)
    {
      restaurant: dessertStudio._id,
      name: 'Molten Choco Lava Cake',
      category: 'Cakes',
      price: 139,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.9,
      description: 'Warm dark chocolate cake with an oozing Belgian ganache center.',
      imageUrl: '/images/dishes/choco-lava.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: dessertStudio._id,
      name: 'Belgian Truffle Pastry',
      category: 'Cakes',
      price: 169,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.8,
      description: 'Three layers of moist chocolate sponge coated in silky dark truffle.',
      imageUrl: '/images/dishes/chocolate-cake.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: dessertStudio._id,
      name: 'Hot Fudge Brownie Sundae',
      category: 'Ice Cream',
      price: 189,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.8,
      description: 'Warm walnut brownie crowned with Madagascar vanilla gelato and hot fudge.',
      imageUrl: '/images/dishes/ice-cream-sundae.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: dessertStudio._id,
      name: 'Double Walnut Brownie',
      category: 'Desserts',
      price: 129,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.7,
      description: 'Chewy fudge brownie loaded with roasted walnuts and sea salt.',
      imageUrl: '/images/dishes/brownie.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: dessertStudio._id,
      name: 'Berry Chia Parfait Bowl',
      category: 'Healthy Food',
      price: 179,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: 'Greek yogurt layered with fresh berries, honey granola and chia seeds.',
      imageUrl: '/images/dishes/berry-bowl.jpg',
      customizations: defaultCustom
    },
    // Rolls & Wraps (5 items)
    {
      restaurant: rollsWraps._id,
      name: 'Double Paneer Tikka Kathi Roll',
      category: 'Rolls',
      price: 179,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.8,
      description: 'Charred paneer cubes, crunchy onions and mint-coriander chutney in flaky paratha.',
      imageUrl: '/images/dishes/paneer-wrap.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: rollsWraps._id,
      name: 'Mediterranean Garden Wrap',
      category: 'Rolls',
      price: 169,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: 'Hummus, roasted veggies, feta and greens wrapped in a toasted tortilla.',
      imageUrl: '/images/dishes/garden-wrap.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: rollsWraps._id,
      name: 'Grilled Pesto Club Sandwich',
      category: 'Sandwiches',
      price: 159,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.7,
      description: 'Triple-decker toasted sourdough with basil pesto, mozzarella and roasted peppers.',
      imageUrl: '/images/categories/sandwiches.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: rollsWraps._id,
      name: 'Chatpata Masala Fries',
      category: 'Street Food',
      price: 99,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.5,
      description: 'Crispy golden fries tossed in tangy street-style masala.',
      imageUrl: '/images/dishes/masala-fries.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: rollsWraps._id,
      name: 'Iced Caramel Cold Coffee',
      category: 'Beverages',
      price: 129,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: 'Chilled espresso blended with milk, ice and salted caramel.',
      imageUrl: '/images/dishes/cold-coffee.jpg',
      customizations: defaultCustom
    },
    // The Italian Table (5 items)
    {
      restaurant: italianTable._id,
      name: 'Penne Arrabbiata & Alfredo Duo',
      category: 'Pasta',
      price: 299,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.8,
      description: 'Best of both worlds: spicy garlic tomato arrabbiata and creamy parmesan alfredo.',
      imageUrl: '/images/dishes/penne-arrabbiata.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: italianTable._id,
      name: 'Truffle Mushroom Fettuccine',
      category: 'Pasta',
      price: 329,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.7,
      description: 'Silky cream sauce with sautéed cremini mushrooms, garlic and aged parmesan.',
      imageUrl: '/images/dishes/pasta-alfredo.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: italianTable._id,
      name: 'Burrata Margherita Pizza',
      category: 'Pizza',
      price: 369,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.8,
      description: 'Wood-fired Neapolitan pizza topped with fresh basil and creamy mozzarella.',
      imageUrl: '/images/dishes/margherita-pizza.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: italianTable._id,
      name: 'Classic Herb Caesar Salad',
      category: 'Healthy Food',
      price: 229,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: 'Crisp romaine, sourdough croutons, shaved parmesan and creamy Caesar dressing.',
      imageUrl: '/images/dishes/caesar-salad.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: italianTable._id,
      name: 'Roasted Garlic Herb Bread',
      category: 'Starters',
      price: 159,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.7,
      description: 'Warm ciabatta slices baked with herb-infused garlic butter and mozzarella.',
      imageUrl: '/images/dishes/garlic-bread.jpg',
      customizations: defaultCustom
    },
    // Tandoori Nights (5 items)
    {
      restaurant: tandooriNights._id,
      name: 'Charcoal Tandoori Chicken',
      category: 'Starters',
      price: 319,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.8,
      description: 'Whole-spiced marinated chicken roasted over glowing charcoal, served with mint chutney.',
      imageUrl: '/images/dishes/tandoori-chicken.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: tandooriNights._id,
      name: 'Murg Makhani Butter Chicken',
      category: 'North Indian',
      price: 329,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.9,
      description: 'Tandoori chicken tikka folded into creamy tomato-butter gravy.',
      imageUrl: '/images/dishes/butter-chicken.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: tandooriNights._id,
      name: 'Tandoori Kebab & Naan Combo',
      category: 'Combos',
      price: 349,
      isVegetarian: false,
      isBestseller: false,
      rating: 4.7,
      description: 'Assorted chicken tikkas paired with dal makhani and 2 butter garlic naans.',
      imageUrl: '/images/dishes/naan-curry.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: tandooriNights._id,
      name: 'Awadhi Chicken Biryani',
      category: 'Biryani',
      price: 299,
      isVegetarian: false,
      isBestseller: false,
      rating: 4.7,
      description: 'Slow-cooked saffron basmati rice layered with aromatic spiced chicken.',
      imageUrl: '/images/dishes/hyderabadi-biryani.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: tandooriNights._id,
      name: '24-Hour Dal Makhani',
      category: 'North Indian',
      price: 239,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: 'Rich black lentils simmered overnight with cream and butter.',
      imageUrl: '/images/dishes/dal-makhani.jpg',
      customizations: defaultCustom
    },
    // Momos Corner (5 items)
    {
      restaurant: momosCorner._id,
      name: 'Himalayan Steamed Veg Momos (8 Pcs)',
      category: 'Momos',
      price: 129,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.8,
      description: 'Thin-skinned dumplings packed with finely minced cabbage, carrots and ginger.',
      imageUrl: '/images/dishes/dim-sum.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: momosCorner._id,
      name: 'Juicy Chicken Momos (8 Pcs)',
      category: 'Momos',
      price: 149,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.9,
      description: 'Steamed chicken dumplings served with fiery roasted tomato-chilli chutney.',
      imageUrl: '/images/dishes/dim-sum.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: momosCorner._id,
      name: 'Chilli Garlic Hakka Noodles',
      category: 'Chinese',
      price: 169,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: 'Wok-seared noodles tossed with burnt garlic, chilli oil and crisp veggies.',
      imageUrl: '/images/dishes/hakka-noodles.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: momosCorner._id,
      name: 'Crispy Veg Spring Rolls (4 Pcs)',
      category: 'Street Food',
      price: 139,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.5,
      description: 'Crunchy golden rolls filled with spiced Asian vegetables.',
      imageUrl: '/images/dishes/spring-rolls.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: momosCorner._id,
      name: 'Veg Manchurian Dry',
      category: 'Starters',
      price: 169,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: 'Crispy veg balls tossed in soy, scallions and green chillies.',
      imageUrl: '/images/dishes/manchurian.jpg',
      customizations: defaultCustom
    },
    // Street Food Hub (5 items)
    {
      restaurant: streetFoodHub._id,
      name: 'Dilli Crispy Samosa Chaat',
      category: 'Street Food',
      price: 99,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.8,
      description: 'Crushed Punjabi samosas topped with chhole, sweet tamarind, mint chutney and sev.',
      imageUrl: '/images/dishes/samosa-chaat.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: streetFoodHub._id,
      name: 'Bombay Masala Grilled Sandwich',
      category: 'Sandwiches',
      price: 119,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.7,
      description: 'Three-layer toasted sandwich stuffed with spiced potato, beetroot, cucumber and cheese.',
      imageUrl: '/images/categories/sandwiches.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: streetFoodHub._id,
      name: 'Loaded Peri Peri Masala Fries',
      category: 'Street Food',
      price: 109,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: 'Crisp potato fries drizzled with jalapeno cheese sauce and chaat spice.',
      imageUrl: '/images/dishes/masala-fries.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: streetFoodHub._id,
      name: 'Aloo Tikki & Paneer Roll',
      category: 'Rolls',
      price: 129,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.5,
      description: 'Crispy spiced potato patty and paneer wrapped with tangy chutneys.',
      imageUrl: '/images/dishes/paneer-wrap.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: streetFoodHub._id,
      name: 'Warm Gulab Jamun (2 Pcs)',
      category: 'Desserts',
      price: 79,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.8,
      description: 'Melt-in-mouth syrupy gulab jamuns.',
      imageUrl: '/images/dishes/gulab-jamun.jpg',
      customizations: defaultCustom
    },
    // Kebab Kingdom (5 items)
    {
      restaurant: kebabKingdom._id,
      name: 'Royal Mutton Dum Biryani',
      category: 'Biryani',
      price: 379,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.9,
      description: 'Tender marinated mutton slow-cooked on dum with saffron basmati and caramelized onions.',
      imageUrl: '/images/dishes/mutton-biryani.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: kebabKingdom._id,
      name: 'Hyderabadi Chicken Dum Biryani',
      category: 'Biryani',
      price: 319,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.8,
      description: 'Authentic spiced chicken biryani served with mirchi ka salan and burani raita.',
      imageUrl: '/images/dishes/hyderabadi-biryani.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: kebabKingdom._id,
      name: 'Smoky Tandoori Tikka Platter',
      category: 'Starters',
      price: 359,
      isVegetarian: false,
      isBestseller: true,
      rating: 4.8,
      description: 'Assortment of charcoal-grilled chicken tikkas and seekh kebabs.',
      imageUrl: '/images/dishes/tandoori-chicken.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: kebabKingdom._id,
      name: 'Subz Nizami Veg Biryani',
      category: 'Biryani',
      price: 259,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.6,
      description: 'Seasonal vegetables and paneer cooked with rose water and saffron basmati.',
      imageUrl: '/images/dishes/veg-biryani.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: kebabKingdom._id,
      name: 'Nawab Butter Chicken & Naan',
      category: 'North Indian',
      price: 329,
      isVegetarian: false,
      isBestseller: false,
      rating: 4.7,
      description: 'Rich creamy butter chicken served with two warm butter naans.',
      imageUrl: '/images/dishes/butter-chicken.jpg',
      customizations: defaultCustom
    },
    // Cafe Mocha (5 items)
    {
      restaurant: cafeMocha._id,
      name: 'Signature Hazelnut Cold Coffee',
      category: 'Beverages',
      price: 159,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.9,
      description: 'Double-shot Arabica espresso blended with roasted hazelnut syrup and chilled cream.',
      imageUrl: '/images/dishes/cold-coffee.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: cafeMocha._id,
      name: 'Alphonso Mango Yogurt Smoothie',
      category: 'Beverages',
      price: 169,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.7,
      description: 'Refreshing tropical smoothie made with real mango pulp and Greek yogurt.',
      imageUrl: '/images/dishes/mango-smoothie.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: cafeMocha._id,
      name: 'Avocado & Pesto Club Sandwich',
      category: 'Sandwiches',
      price: 199,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.8,
      description: 'Artisanal sourdough stacked with basil pesto, cheese, tomato and crisp greens.',
      imageUrl: '/images/categories/sandwiches.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: cafeMocha._id,
      name: 'Dark Chocolate Truffle Cake',
      category: 'Cakes',
      price: 179,
      isVegetarian: true,
      isBestseller: true,
      rating: 4.8,
      description: 'Decadent single-origin dark chocolate ganache slice.',
      imageUrl: '/images/dishes/chocolate-cake.jpg',
      customizations: defaultCustom
    },
    {
      restaurant: cafeMocha._id,
      name: 'Fudge Walnut Brownie',
      category: 'Desserts',
      price: 129,
      isVegetarian: true,
      isBestseller: false,
      rating: 4.7,
      description: 'Warm chocolate brownie served with dark chocolate drizzle.',
      imageUrl: '/images/dishes/brownie.jpg',
      customizations: defaultCustom
    }
  ];

  const menuByName = new Map();
  for (const item of menuSeeds) {
    let doc = await MenuItem.findOne({ restaurant: item.restaurant, name: item.name });
    if (!doc) {
      doc = await MenuItem.create(item);
    } else if (!doc.imageUrl.startsWith('/images/')) {
      Object.assign(doc, item);
      await doc.save();
    }
    menuByName.set(item.name, doc);
  }

  if ((await Order.countDocuments()) === 0) {
    const now = Date.now();
    const wrap = menuByName.get('Paneer Tikka Wrap');
    const fries = menuByName.get('Masala Fries');
    const bowl = menuByName.get('Protein Power Bowl');
    const pizza = menuByName.get('Margherita Pizza');

    const deliveredOrder = await Order.create({
      orderNumber: 'QB-DEMO-1001',
      customer: customer._id,
      restaurant: spiceHub._id,
      items: [
        { menuItem: wrap._id, name: wrap.name, quantity: 2, unitPrice: wrap.price },
        { menuItem: fries._id, name: fries.name, quantity: 1, unitPrice: fries.price }
      ],
      deliveryAddress: 'House 21, Model Town, Rewari, Haryana 123401',
      phone: customer.phone,
      subtotal: 477,
      discount: 0,
      deliveryFee: 29,
      tax: 24,
      total: 530,
      paymentMethod: 'mock_online',
      paymentStatus: 'paid',
      status: 'delivered',
      assignedDeliveryPartner: delivery1._id,
      statusHistory: [
        { status: 'placed', note: 'Order placed by customer.', changedAt: new Date(now - 180 * 60 * 1000) },
        { status: 'confirmed', note: 'Restaurant accepted order.', changedAt: new Date(now - 168 * 60 * 1000) },
        { status: 'preparing', note: 'Kitchen is preparing your dishes.', changedAt: new Date(now - 150 * 60 * 1000) },
        { status: 'ready_for_pickup', note: 'Packed and ready for courier.', changedAt: new Date(now - 132 * 60 * 1000) },
        { status: 'picked_up', note: 'Picked up by Rohan Delivery.', changedAt: new Date(now - 120 * 60 * 1000) },
        { status: 'out_for_delivery', note: 'Courier is on the way to your doorstep.', changedAt: new Date(now - 110 * 60 * 1000) },
        { status: 'delivered', note: 'Delivered to customer doorstep.', changedAt: new Date(now - 102 * 60 * 1000) }
      ]
    });

    const activeOrder = await Order.create({
      orderNumber: 'QB-DEMO-1002',
      customer: customer._id,
      restaurant: greenBowl._id,
      items: [{ menuItem: bowl._id, name: bowl.name, quantity: 1, unitPrice: bowl.price }],
      deliveryAddress: 'House 21, Model Town, Rewari, Haryana 123401',
      phone: customer.phone,
      subtotal: 229,
      discount: 0,
      deliveryFee: 19,
      tax: 11,
      total: 259,
      paymentMethod: 'upi',
      paymentStatus: 'paid',
      status: 'ready_for_pickup',
      assignedDeliveryPartner: delivery1._id,
      statusHistory: [
        { status: 'placed', note: 'Order placed by customer.', changedAt: new Date(now - 25 * 60 * 1000) },
        { status: 'confirmed', note: 'Kitchen confirmed order.', changedAt: new Date(now - 20 * 60 * 1000) },
        { status: 'preparing', note: 'Fresh bowl being assembled.', changedAt: new Date(now - 12 * 60 * 1000) },
        { status: 'ready_for_pickup', note: 'Ready for pickup at counter.', changedAt: new Date(now - 5 * 60 * 1000) }
      ]
    });

    const placedOrder = await Order.create({
      orderNumber: 'QB-DEMO-1003',
      customer: customer._id,
      restaurant: bellaPizza._id,
      items: [{ menuItem: pizza._id, name: pizza.name, quantity: 1, unitPrice: pizza.price }],
      deliveryAddress: 'House 21, Model Town, Rewari, Haryana 123401',
      phone: customer.phone,
      subtotal: 299,
      discount: 0,
      deliveryFee: 35,
      tax: 15,
      total: 349,
      paymentMethod: 'cash',
      paymentStatus: 'pending',
      status: 'placed',
      statusHistory: [{ status: 'placed', note: 'Order placed by customer.', changedAt: new Date(now - 3 * 60 * 1000) }]
    });

    await Payment.insertMany([
      { order: deliveredOrder._id, user: customer._id, amount: deliveredOrder.total, method: 'mock_online', status: 'paid', transactionRef: 'TXN-DEMO-1001', isSimulated: true },
      { order: activeOrder._id, user: customer._id, amount: activeOrder.total, method: 'upi', status: 'paid', transactionRef: 'TXN-DEMO-1002', isSimulated: true },
      { order: placedOrder._id, user: customer._id, amount: placedOrder.total, method: 'cash', status: 'pending', transactionRef: 'TXN-DEMO-1003', isSimulated: true }
    ]);

    await DeliveryAssignment.insertMany([
      {
        order: deliveredOrder._id,
        deliveryPartner: delivery1._id,
        assignedBy: admin._id,
        status: 'delivered',
        payoutAmount: 55,
        acceptedAt: new Date(now - 130 * 60 * 1000),
        pickedUpAt: new Date(now - 120 * 60 * 1000),
        deliveredAt: new Date(now - 102 * 60 * 1000)
      },
      {
        order: activeOrder._id,
        deliveryPartner: delivery1._id,
        assignedBy: admin._id,
        status: 'assigned',
        payoutAmount: 45
      }
    ]);

    const reviewSeeds = [
      { order: deliveredOrder._id, customer: customer._id, restaurant: spiceHub._id, rating: 5, foodRating: 5, comment: 'Hot, crisp Paneer Tikka Wrap and fresh mint chutney — arrived right on time!' }
    ];
    for (const r of reviewSeeds) {
      await Review.create(r);
    }

    await Notification.insertMany([
      {
        user: customer._id,
        title: 'Order #QB-DEMO-1002 is ready for pickup',
        message: 'Green Bowl Kitchen has packed your Protein Power Bowl.',
        type: 'order',
        orderId: activeOrder._id
      },
      {
        user: customer._id,
        title: 'Use WELCOME50 for 50% OFF',
        message: 'Save up to ₹120 on orders above ₹199 across top-rated restaurants.',
        type: 'offer'
      }
    ]);

    await SupportTicket.create({
      user: customer._id,
      order: deliveredOrder._id,
      subject: 'Invoice copy request for #QB-DEMO-1001',
      message: 'Could you share a GST invoice summary for my previous Spice Hub order?',
      status: 'resolved',
      adminReply: 'Your order receipt and tax breakdown are available in My Orders → Track & Details.',
      resolvedAt: new Date(now - 60 * 60 * 1000)
    });
  }

  // Ensure rich baseline ratings across restaurants when reviews are sparse
  if ((await Review.countDocuments()) < 8) {
    const sampleComments = [
      { rest: greenBowl, rating: 5, comment: 'Super fresh quinoa bowl, crisp veggies and generous portions.' },
      { rest: bellaPizza, rating: 5, comment: 'Stone-baked crust was blistered and airy, arrived piping hot!' },
      { rest: royalBiryani, rating: 5, comment: 'Fragrant saffron basmati and tender pieces — authentic dum flavour.' },
      { rest: dosaPlaza, rating: 5, comment: 'Crispy ghee roast dosa and piping hot sambar even on delivery.' },
      { rest: burgerHouse, rating: 4, comment: 'Juicy smash burger and loaded fries, great packaging.' },
      { rest: sweetTreats, rating: 5, comment: 'Molten choco lava cake was still warm and gooey!' },
      { rest: spiceGarden, rating: 5, comment: 'Royal Vegetarian Thali was wholesome, balanced and delicious.' },
      { rest: pizzaParadise, rating: 4, comment: 'Double pepperoni and garlic breadsticks hit the spot.' },
      { rest: southIndianExpress, rating: 5, comment: 'Best podi idli and filter coffee in town.' },
      { rest: punjabiTadka, rating: 5, comment: 'Old Delhi butter chicken and dal makhani tasted authentic.' },
      { rest: italianTable, rating: 5, comment: 'Creamy truffle mushroom fettuccine was restaurant-quality.' },
      { rest: kebabKingdom, rating: 5, comment: 'Royal mutton biryani and tandoori platter were phenomenal.' },
      { rest: cafeMocha, rating: 5, comment: 'Hazelnut cold coffee and avocado pesto sandwich are my daily go-to.' }
    ];
    for (let i = 0; i < sampleComments.length; i++) {
      const entry = sampleComments[i];
      const existing = await Review.findOne({ restaurant: entry.rest._id });
      if (!existing) {
        const seedOrder = await Order.create({
          orderNumber: `FD-SEED-${2000 + i}`,
          customer: customer._id,
          restaurant: entry.rest._id,
          items: [{ menuItem: menuByName.get('Paneer Tikka Wrap')?._id || (await MenuItem.findOne({ restaurant: entry.rest._id }))._id, name: 'Signature Dish', quantity: 1, unitPrice: 249 }],
          deliveryAddress: 'House 21, Model Town, Rewari, Haryana 123401',
          phone: customer.phone,
          subtotal: 249,
          discount: 0,
          deliveryFee: entry.rest.deliveryFee,
          tax: 12,
          total: 261 + entry.rest.deliveryFee,
          paymentMethod: 'upi',
          paymentStatus: 'paid',
          status: 'delivered',
          assignedDeliveryPartner: delivery1._id,
          statusHistory: [{ status: 'delivered', note: 'Delivered on time.', changedAt: new Date(Date.now() - (i + 2) * 3600 * 1000) }]
        });
        await Review.create({
          order: seedOrder._id,
          customer: customer._id,
          restaurant: entry.rest._id,
          rating: entry.rating,
          foodRating: entry.rating,
          comment: entry.comment
        });
      }
    }
  }

  return { admin, customer, delivery1, delivery2, owner1, owner2, restaurants };
}

export async function seedIfEmpty() {
  const [userCount, catCount, restCount, menuCount] = await Promise.all([
    User.countDocuments(),
    FoodCategory.countDocuments(),
    Restaurant.countDocuments(),
    MenuItem.countDocuments()
  ]);
  if (userCount === 0 || catCount < 15 || restCount < 20 || menuCount < 100) {
    console.log('Seeding Foodie database...');
    await seedDatabase();
    console.log('Foodie seed data ready.');
  }
}
