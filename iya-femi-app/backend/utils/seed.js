require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Food = require('../models/Food');

const foods = [
  {
    name: 'Jollof Rice & Chicken',
    description: 'Smoky party-style jollof rice served with tender grilled chicken and plantain.',
    price: 3500,
    category: 'Rice',
    image: 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=600&q=80',
    featured: true,
    prepTime: 25,
  },
  {
    name: 'Ofada Rice & Ayamase',
    description: 'Authentic local ofada rice with spicy green pepper sauce and assorted meat.',
    price: 4000,
    category: 'Rice',
    image: 'https://images.unsplash.com/photo-1516684732162-798a0062be99?w=600&q=80',
    featured: true,
    prepTime: 30,
  },
  {
    name: 'Amala & Ewedu',
    description: 'Soft amala with ewedu soup, gbegiri, and your choice of assorted meat.',
    price: 3200,
    category: 'Swallow',
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&q=80',
    featured: true,
    prepTime: 20,
  },
  {
    name: 'Pounded Yam & Egusi',
    description: 'Smooth pounded yam with rich egusi soup loaded with stockfish and crayfish.',
    price: 3800,
    category: 'Swallow',
    image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&q=80',
    featured: false,
    prepTime: 25,
  },
  {
    name: 'Pepper Soup (Goat)',
    description: 'Spicy Nigerian goat pepper soup with yam or plantain on the side.',
    price: 4500,
    category: 'Soup',
    image: 'https://images.unsplash.com/photo-1546833990-b9f581a1996d?w=600&q=80',
    featured: true,
    prepTime: 35,
  },
  {
    name: 'Suya Platter',
    description: 'Spicy grilled beef suya with onions, tomatoes, and special yaji spice.',
    price: 3000,
    category: 'Grills',
    image: 'https://images.unsplash.com/photo-1529042410759-befb1204b916?w=600&q=80',
    featured: true,
    prepTime: 15,
  },
  {
    name: 'Grilled Fish & Chips',
    description: 'Whole grilled tilapia with spicy pepper sauce and yam chips.',
    price: 5500,
    category: 'Grills',
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=600&q=80',
    featured: false,
    prepTime: 30,
  },
  {
    name: 'Chapman',
    description: 'Classic Nigerian Chapman cocktail — refreshing and fruity.',
    price: 1500,
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1546173159-315724a31696?w=600&q=80',
    featured: false,
    prepTime: 5,
  },
  {
    name: 'Zobo Drink',
    description: 'Chilled hibiscus drink with pineapple and ginger — naturally refreshing.',
    price: 800,
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1622597467836-f3285f2131b8?w=600&q=80',
    featured: false,
    prepTime: 5,
  },
  {
    name: 'Meat Pie (2pcs)',
    description: 'Flaky pastry filled with seasoned minced meat — perfect snack.',
    price: 1200,
    category: 'Snacks',
    image: 'https://images.unsplash.com/photo-1601050690117-3f8889f8262f?w=600&q=80',
    featured: false,
    prepTime: 10,
  },
  {
    name: 'Iya-Femi Combo Special',
    description: 'Jollof rice, suya, plantain, and a drink — our signature combo deal.',
    price: 6000,
    category: 'Combo',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80',
    featured: true,
    prepTime: 30,
  },
  {
    name: 'Fried Rice & Turkey',
    description: 'Colorful Nigerian fried rice with seasoned turkey and coleslaw.',
    price: 4200,
    category: 'Rice',
    image: 'https://images.unsplash.com/photo-1603133872878-684fcbbba8f2?w=600&q=80',
    featured: false,
    prepTime: 25,
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await Food.deleteMany({});
    await Food.insertMany(foods);
    console.log('Food items seeded');

    const adminExists = await User.findOne({ email: 'admin@iyafemi.com' });
    if (!adminExists) {
      await User.create({
        name: 'Iya Femi Admin',
        email: 'admin@iyafemi.com',
        phone: '+2348012345678',
        password: 'admin123456',
        role: 'admin',
      });
      console.log('Admin user created: admin@iyafemi.com / admin123456');
    }

    console.log('Seed completed!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
