/**
 * seed_database.js
 * -----------------
 * Run this script on the Render server (or any machine whitelisted in MongoDB Atlas)
 * to populate the database with sample food items for a given user.
 *
 * Usage (on Render shell or a whitelisted machine):
 *   node scripts/seed_database.js jasvinachowdarycheredla@gmail.com
 *
 * Or to clear existing items first:
 *   node scripts/seed_database.js jasvinachowdarycheredla@gmail.com --clear
 *
 * Alternatively, after deploying to Render, call the API endpoint from the app
 * or Postman once you are logged in:
 *   POST https://pdd-9fqv.onrender.com/api/seed
 *   Headers: Authorization: Bearer <your_jwt_token>
 *            x-user-email: jasvinachowdarycheredla@gmail.com
 *            Content-Type: application/json
 *   Body: { "clearExisting": true }
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const FoodItem = require('../models/FoodItem');

const email = process.argv[2] || 'jasvinachowdarycheredla@gmail.com';
const clear = process.argv.includes('--clear');

const now = Date.now();
const d = (days) => new Date(now + days * 86400000);
const a = (days) => new Date(now - days * 86400000);

const seeds = [
  {
    name: 'Red Apple', category: 'fruits', status: 'Fresh', state: 'Tracked',
    addedDate: a(1), predictedSpoilageDate: d(7), originalFreshness: 95,
    imageUrl: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=200',
    isCooked: false, dietaryTags: ['vegan', 'vegetarian', 'gluten-free'],
    nutrition: { calories: 80, protein: 0.4, carbs: 21, fat: 0.2,
      ingredients: 'Apple', vitamins: ['Vitamin C'], healthNotes: 'High in fibre and antioxidants.' },
    storageGuidance: 'Store in a cool dry place or refrigerate.',
    safetyAdvisory: 'Safe to consume.', spiceLevel: 0, owner: email
  },
  {
    name: 'Banana', category: 'fruits', status: 'Fresh', state: 'Tracked',
    addedDate: a(1), predictedSpoilageDate: d(4), originalFreshness: 88,
    imageUrl: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=200',
    isCooked: false, dietaryTags: ['vegan', 'vegetarian'],
    nutrition: { calories: 89, protein: 1.1, carbs: 23, fat: 0.3,
      ingredients: 'Banana', vitamins: ['Vitamin B6', 'Vitamin C'], healthNotes: 'Good source of potassium.' },
    storageGuidance: 'Keep at room temperature away from other fruits.',
    safetyAdvisory: 'Safe to consume.', spiceLevel: 0, owner: email
  },
  {
    name: 'Broccoli', category: 'vegetables', status: 'Fresh', state: 'Tracked',
    addedDate: a(2), predictedSpoilageDate: d(5), originalFreshness: 90,
    imageUrl: 'https://images.unsplash.com/photo-1452967712862-0cca1839ff27?w=200',
    isCooked: false, dietaryTags: ['vegan', 'vegetarian', 'gluten-free'],
    nutrition: { calories: 34, protein: 2.8, carbs: 7, fat: 0.4,
      ingredients: 'Broccoli', vitamins: ['Vitamin C', 'Vitamin K'], healthNotes: 'Rich in vitamins and minerals.' },
    storageGuidance: 'Refrigerate in a loosely sealed bag.',
    safetyAdvisory: 'Safe to consume.', spiceLevel: 0, owner: email
  },
  {
    name: 'Carrot', category: 'vegetables', status: 'Fresh', state: 'Tracked',
    addedDate: a(1), predictedSpoilageDate: d(10), originalFreshness: 92,
    imageUrl: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=200',
    isCooked: false, dietaryTags: ['vegan', 'vegetarian', 'gluten-free', 'keto'],
    nutrition: { calories: 41, protein: 0.9, carbs: 10, fat: 0.2,
      ingredients: 'Carrot', vitamins: ['Vitamin A', 'Vitamin K'], healthNotes: 'Excellent source of beta-carotene.' },
    storageGuidance: 'Store in refrigerator in a sealed bag.',
    safetyAdvisory: 'Safe to consume.', spiceLevel: 0, owner: email
  },
  {
    name: 'Chicken Biryani', category: 'cooked food', status: 'Fresh', state: 'Tracked',
    addedDate: a(0), predictedSpoilageDate: d(1), originalFreshness: 97,
    imageUrl: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200',
    isCooked: true, dietaryTags: ['non-vegetarian', 'gluten-free'],
    nutrition: { calories: 450, protein: 28, carbs: 55, fat: 12,
      ingredients: 'Chicken, Basmati Rice, Spices, Onion, Tomato',
      vitamins: ['Vitamin B12', 'Iron'], healthNotes: 'High protein meal. Consume within the day.' },
    storageGuidance: 'Consume within 6-8 hours at room temperature. Refrigerate within 1 day.',
    safetyAdvisory: 'Cooked food spoils quickly. Do not leave out more than 2 hours.',
    spiceLevel: 7, owner: email
  },
  {
    name: 'Full-Fat Milk', category: 'liquid', status: 'Fresh', state: 'Tracked',
    addedDate: a(1), predictedSpoilageDate: d(3), originalFreshness: 93,
    imageUrl: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=200',
    isCooked: false, dietaryTags: ['vegetarian'],
    nutrition: { calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3,
      ingredients: 'Whole Milk', vitamins: ['Calcium', 'Vitamin D', 'Vitamin B12'],
      healthNotes: 'Good source of calcium for bone health.' },
    storageGuidance: 'Keep refrigerated at all times.',
    safetyAdvisory: 'Safe to consume. Check smell before use.', spiceLevel: 0, owner: email
  },
  {
    name: 'Whole Grain Bread', category: 'packaged food', status: 'Fresh', state: 'Tracked',
    addedDate: a(2), predictedSpoilageDate: d(5), originalFreshness: 85,
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200',
    isCooked: false, dietaryTags: ['vegan', 'vegetarian'],
    nutrition: { calories: 69, protein: 3.6, carbs: 12, fat: 1,
      ingredients: 'Whole Wheat Flour, Water, Yeast, Salt',
      vitamins: ['Vitamin B1', 'Iron', 'Fibre'], healthNotes: 'High in dietary fibre.' },
    storageGuidance: 'Store in a cool dry place. Keep sealed after opening.',
    safetyAdvisory: 'Safe to consume. Check for mould before eating.', spiceLevel: 0, owner: email
  },
  {
    name: 'Chicken Breast', category: 'non-veg', status: 'Fresh', state: 'Tracked',
    addedDate: a(1), predictedSpoilageDate: d(2), originalFreshness: 91,
    imageUrl: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200',
    isCooked: false, dietaryTags: ['non-vegetarian', 'gluten-free', 'keto'],
    nutrition: { calories: 165, protein: 31, carbs: 0, fat: 3.6,
      ingredients: 'Raw Chicken Breast', vitamins: ['Vitamin B6', 'Niacin'],
      healthNotes: 'Excellent lean protein source.' },
    storageGuidance: 'Keep refrigerated. Use within 1-2 days or freeze.',
    safetyAdvisory: 'Raw meat — cook to internal temperature of 75°C.', spiceLevel: 0, owner: email
  },
  {
    name: 'Mango', category: 'fruits', status: 'Slightly Spoiled', state: 'Tracked',
    addedDate: a(5), predictedSpoilageDate: d(1), originalFreshness: 60,
    imageUrl: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=200',
    isCooked: false, dietaryTags: ['vegan', 'vegetarian'],
    nutrition: { calories: 60, protein: 0.8, carbs: 15, fat: 0.4,
      ingredients: 'Mango', vitamins: ['Vitamin C', 'Vitamin A', 'Folate'],
      healthNotes: 'Rich in vitamins and natural sugars.' },
    storageGuidance: 'Use soon. Refrigerate to slow ripening.',
    safetyAdvisory: 'Nearing end of freshness — consume today.', spiceLevel: 0, owner: email
  },
  {
    name: 'Spinach', category: 'vegetables', status: 'Slightly Spoiled', state: 'Tracked',
    addedDate: a(4), predictedSpoilageDate: d(1), originalFreshness: 55,
    imageUrl: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=200',
    isCooked: false, dietaryTags: ['vegan', 'vegetarian', 'gluten-free'],
    nutrition: { calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4,
      ingredients: 'Spinach leaves', vitamins: ['Vitamin K', 'Vitamin A', 'Iron'],
      healthNotes: 'High in iron and vitamins.' },
    storageGuidance: 'Refrigerate immediately. Use within 1 day.',
    safetyAdvisory: 'Wilting — cook today rather than eating raw.', spiceLevel: 0, owner: email
  }
];

async function run() {
  console.log(`Connecting to MongoDB...`);
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  console.log('Connected!');

  if (clear) {
    const deleted = await FoodItem.deleteMany({ owner: email });
    console.log(`Cleared ${deleted.deletedCount} existing items for ${email}`);
  }

  const existing = await FoodItem.countDocuments({ owner: email });
  console.log(`Existing items for ${email}: ${existing}`);

  const inserted = await FoodItem.insertMany(seeds);
  console.log(`✅ Inserted ${inserted.length} food items for ${email}`);

  await mongoose.disconnect();
  console.log('Done.');
}

run().catch(err => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
