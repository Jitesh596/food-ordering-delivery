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
  { name: 'Street Food', slug: 'street-food', imageUrl: '/images/categories/street-food.jpg', description: 'Chaats, masala fries & snacks', sortOrder: 14 }
];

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
    phone: '9000000003',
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
  const owner2 = await upsertUser({
    name: 'Green Bowl Owner',
    email: 'green@quickbite.dev',
    password: 'Password123!',
    role: 'restaurant',
    phone: '9000000005'
  });

  if ((await FoodCategory.countDocuments()) === 0) {
    await FoodCategory.insertMany(CATEGORIES);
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

  const [spiceHub, greenBowl, bellaPizza, wokBamboo, royalBiryani, dosaPlaza, burgerHouse, sweetTreats] = restaurants;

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

    await Review.create({
      order: deliveredOrder._id,
      customer: customer._id,
      restaurant: spiceHub._id,
      rating: 5,
      foodRating: 5,
      comment: 'Hot, crisp Paneer Tikka Wrap and fresh mint chutney — arrived right on time!'
    });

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

  return { admin, customer, delivery1, delivery2, owner1, owner2, restaurants };
}

export async function seedIfEmpty() {
  const userCount = await User.countDocuments();
  const catCount = await FoodCategory.countDocuments();
  if (userCount === 0 || catCount === 0) {
    console.log('Seeding QuickBite database...');
    await seedDatabase();
    console.log('QuickBite seed data ready.');
  }
}
