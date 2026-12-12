const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

const foodController = require('../controllers/foodController');
const recipeController = require('../controllers/recipeController');
const analyticsController = require('../controllers/analyticsController');
const authController = require('../controllers/authController');
const fallbackDb = require('../models/fallbackDb');
const dbStatus = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

// ── Public Auth routes (no auth required) ────────────────────────────────────
router.post('/auth/login', authController.login);
router.post('/auth/signup', authController.signup);
router.post('/auth/send-otp', authController.sendOtp);
router.post('/auth/verify-otp', authController.verifyOtp);

// ── PUBLIC SEED (one-time use, protected by x-seed-secret header) ──────────
// POST /api/seed-public  — no JWT required; uses x-seed-secret + x-user-email
// Remove or disable this route once seeding is done.
router.post('/seed-public', async (req, res) => {
  try {
    const secret = req.headers['x-seed-secret'];
    const email = req.headers['x-user-email'];
    if (secret !== 'SEED_FRESHRADAR_2026') {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    if (!email) {
      return res.status(400).json({ success: false, message: 'x-user-email header required' });
    }
    if (!dbStatus.getDbStatus()) {
      return res.status(503).json({ success: false, message: 'MongoDB not connected' });
    }

    const FoodItem = require('../models/FoodItem');

    if (req.body && req.body.clearExisting) {
      const del = await FoodItem.deleteMany({ owner: email });
      console.log(`[seed-public] Cleared ${del.deletedCount} items for ${email}`);
    }

    const now = Date.now();
    const d = (days) => new Date(now + days * 86400000);
    const a = (days) => new Date(now - days * 86400000);

    const seeds = [
      { name: 'Red Apple', category: 'fruits', status: 'Fresh', state: 'Tracked',
        addedDate: a(1), predictedSpoilageDate: d(7), originalFreshness: 95,
        imageUrl: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=200',
        isCooked: false, dietaryTags: ['vegan','vegetarian','gluten-free'],
        nutrition:{ calories:80, protein:0.4, carbs:21, fat:0.2, ingredients:'Apple', vitamins:['Vitamin C'], healthNotes:'High in fibre.' },
        storageGuidance:'Store in a cool dry place or refrigerate.', safetyAdvisory:'Safe to consume.', spiceLevel:0, owner:email },
      { name: 'Banana', category: 'fruits', status: 'Fresh', state: 'Tracked',
        addedDate: a(1), predictedSpoilageDate: d(4), originalFreshness: 88,
        imageUrl: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=200',
        isCooked: false, dietaryTags: ['vegan','vegetarian'],
        nutrition:{ calories:89, protein:1.1, carbs:23, fat:0.3, ingredients:'Banana', vitamins:['Vitamin B6','Vitamin C'], healthNotes:'Good source of potassium.' },
        storageGuidance:'Keep at room temperature.', safetyAdvisory:'Safe to consume.', spiceLevel:0, owner:email },
      { name: 'Broccoli', category: 'vegetables', status: 'Fresh', state: 'Tracked',
        addedDate: a(2), predictedSpoilageDate: d(5), originalFreshness: 90,
        imageUrl: 'https://images.unsplash.com/photo-1452967712862-0cca1839ff27?w=200',
        isCooked: false, dietaryTags: ['vegan','vegetarian','gluten-free'],
        nutrition:{ calories:34, protein:2.8, carbs:7, fat:0.4, ingredients:'Broccoli', vitamins:['Vitamin C','Vitamin K'], healthNotes:'Rich in vitamins.' },
        storageGuidance:'Refrigerate in a loosely sealed bag.', safetyAdvisory:'Safe to consume.', spiceLevel:0, owner:email },
      { name: 'Carrot', category: 'vegetables', status: 'Fresh', state: 'Tracked',
        addedDate: a(1), predictedSpoilageDate: d(10), originalFreshness: 92,
        imageUrl: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=200',
        isCooked: false, dietaryTags: ['vegan','vegetarian','gluten-free','keto'],
        nutrition:{ calories:41, protein:0.9, carbs:10, fat:0.2, ingredients:'Carrot', vitamins:['Vitamin A','Vitamin K'], healthNotes:'Excellent source of beta-carotene.' },
        storageGuidance:'Store in refrigerator.', safetyAdvisory:'Safe to consume.', spiceLevel:0, owner:email },
      { name: 'Chicken Biryani', category: 'cooked food', status: 'Fresh', state: 'Tracked',
        addedDate: a(0), predictedSpoilageDate: d(1), originalFreshness: 97,
        imageUrl: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200',
        isCooked: true, dietaryTags: ['non-vegetarian','gluten-free'],
        nutrition:{ calories:450, protein:28, carbs:55, fat:12, ingredients:'Chicken, Basmati Rice, Spices', vitamins:['Vitamin B12','Iron'], healthNotes:'High protein. Consume within the day.' },
        storageGuidance:'Consume within 6-8 hours at room temp. Refrigerate in airtight container within 1 day.',
        safetyAdvisory:'Cooked food spoils quickly. Do not leave out more than 2 hours.', spiceLevel:7, owner:email },
      { name: 'Full-Fat Milk', category: 'liquid', status: 'Fresh', state: 'Tracked',
        addedDate: a(1), predictedSpoilageDate: d(3), originalFreshness: 93,
        imageUrl: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=200',
        isCooked: false, dietaryTags: ['vegetarian'],
        nutrition:{ calories:61, protein:3.2, carbs:4.8, fat:3.3, ingredients:'Whole Milk', vitamins:['Calcium','Vitamin D'], healthNotes:'Good source of calcium.' },
        storageGuidance:'Keep refrigerated at all times.', safetyAdvisory:'Safe to consume.', spiceLevel:0, owner:email },
      { name: 'Whole Grain Bread', category: 'packaged food', status: 'Fresh', state: 'Tracked',
        addedDate: a(2), predictedSpoilageDate: d(5), originalFreshness: 85,
        imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200',
        isCooked: false, dietaryTags: ['vegan','vegetarian'],
        nutrition:{ calories:69, protein:3.6, carbs:12, fat:1, ingredients:'Whole Wheat Flour, Yeast, Salt', vitamins:['Vitamin B1','Iron'], healthNotes:'High in fibre.' },
        storageGuidance:'Store sealed in a cool dry place.', safetyAdvisory:'Check for mould before eating.', spiceLevel:0, owner:email },
      { name: 'Chicken Breast', category: 'non-veg', status: 'Fresh', state: 'Tracked',
        addedDate: a(1), predictedSpoilageDate: d(2), originalFreshness: 91,
        imageUrl: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200',
        isCooked: false, dietaryTags: ['non-vegetarian','gluten-free','keto'],
        nutrition:{ calories:165, protein:31, carbs:0, fat:3.6, ingredients:'Raw Chicken Breast', vitamins:['Vitamin B6','Niacin'], healthNotes:'Excellent lean protein.' },
        storageGuidance:'Keep refrigerated. Use within 1-2 days or freeze.',
        safetyAdvisory:'Raw meat — cook to 75°C internal temperature.', spiceLevel:0, owner:email },
      { name: 'Mango', category: 'fruits', status: 'Slightly Spoiled', state: 'Tracked',
        addedDate: a(5), predictedSpoilageDate: d(1), originalFreshness: 60,
        imageUrl: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=200',
        isCooked: false, dietaryTags: ['vegan','vegetarian'],
        nutrition:{ calories:60, protein:0.8, carbs:15, fat:0.4, ingredients:'Mango', vitamins:['Vitamin C','Vitamin A'], healthNotes:'Rich in vitamins and natural sugars.' },
        storageGuidance:'Use soon. Refrigerate to slow ripening.', safetyAdvisory:'Nearing end of freshness — consume today.', spiceLevel:0, owner:email },
      { name: 'Spinach', category: 'vegetables', status: 'Slightly Spoiled', state: 'Tracked',
        addedDate: a(4), predictedSpoilageDate: d(1), originalFreshness: 55,
        imageUrl: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=200',
        isCooked: false, dietaryTags: ['vegan','vegetarian','gluten-free'],
        nutrition:{ calories:23, protein:2.9, carbs:3.6, fat:0.4, ingredients:'Spinach leaves', vitamins:['Vitamin K','Iron'], healthNotes:'High in iron and vitamins.' },
        storageGuidance:'Refrigerate immediately. Use within 1 day.', safetyAdvisory:'Wilting — cook today.', spiceLevel:0, owner:email }
    ];

    const inserted = await FoodItem.insertMany(seeds);
    console.log(`[seed-public] Inserted ${inserted.length} items for ${email}`);
    res.json({ success: true, message: `Seeded ${inserted.length} food items for ${email}`, count: inserted.length });
  } catch (err) {
    console.error('[seed-public] Error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── Apply auth middleware to all routes below this point ─────────────────────
router.use(authMiddleware);

// ── Auth (protected) ─────────────────────────────────────────────────────────
router.get('/auth/me', authController.getCurrentUser);
router.post('/auth/logout', authController.logout);
router.put('/auth/profile', authController.updateProfile);

// Food Inventory Management
router.get('/inventory', foodController.getInventory);
router.post('/inventory', foodController.saveFoodItem);
router.post('/scan', upload.single('image'), foodController.scanFoodItem);
router.post('/manual', foodController.addManualItem);
router.put('/inventory/:id/status', foodController.updateItemState);
router.delete('/inventory/:id', foodController.deleteItem);

// Smart Recipe Generator
router.get('/recipes', recipeController.getSmartSuggestions);

// Wastage Calendar & Ratios Analytics
router.get('/analytics', analyticsController.getWastageAnalytics);

// Waste Summary: per-item weekly/monthly waste tracking + buy-less advice
router.get('/waste-summary', async (req, res) => {
  try {
    const email = req.headers['x-user-email'];

    if (dbStatus.getDbStatus()) {
      const FoodItem = require('../models/FoodItem');
      const UserPreference = require('../models/UserPreference');

      const allItems = email ? await FoodItem.find({ owner: email }) : [];
      let pref = await UserPreference.findOne({ owner: email });
      if (!pref) pref = await new UserPreference({ owner: email }).save();
      const members = pref.membersCount || 2;

      const now = Date.now();
      const sevenDaysAgo  = new Date(now - 7  * 24 * 60 * 60 * 1000);
      const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);

      const wastedItems   = allItems.filter(i => i.state === 'Wasted');
      const weeklyWasted  = wastedItems.filter(i => new Date(i.addedDate) >= sevenDaysAgo);
      const monthlyWasted = wastedItems.filter(i => new Date(i.addedDate) >= thirtyDaysAgo);

      const categoryBreakdown = {};
      monthlyWasted.forEach(item => {
        if (!categoryBreakdown[item.category]) categoryBreakdown[item.category] = { count: 0, names: [] };
        categoryBreakdown[item.category].count++;
        if (!categoryBreakdown[item.category].names.includes(item.name))
          categoryBreakdown[item.category].names.push(item.name);
      });

      const itemFrequency = {};
      monthlyWasted.forEach(item => {
        itemFrequency[item.name] = (itemFrequency[item.name] || 0) + 1;
      });

      const buyAdvice = Object.entries(itemFrequency).map(([name, count]) => ({
        name,
        timesWasted: count,
        advice: `You wasted "${name}" ${count} time(s) this month. For ${members} member(s), try buying only ${Math.max(1, Math.ceil(members * 0.5))} unit(s) at a time.`
      }));

      return res.json({
        success: true,
        weeklyWastedCount:  weeklyWasted.length,
        monthlyWastedCount: monthlyWasted.length,
        weeklyWastedItems:  weeklyWasted.map(i => ({ name: i.name, category: i.category, addedDate: i.addedDate })),
        monthlyWastedItems: monthlyWasted.map(i => ({ name: i.name, category: i.category, addedDate: i.addedDate })),
        categoryBreakdown,
        buyAdvice,
        membersCount: members
      });
    }

    const summary = fallbackDb.getWasteSummary(email);
    res.json({ success: true, ...summary });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// User Config Preferences & Badges
router.get('/settings', foodController.getSettings);
router.put('/settings', foodController.updateSettings);

// CO-OP HOUSEHOLD SHARING ROUTES
router.get('/household', async (req, res) => {
  try {
    const email = req.headers['x-user-email'];
    if (dbStatus.getDbStatus() && email) {
      const Household = require('../models/Household');
      const household = await Household.findOne({
        $or: [{ owner: email }, { 'members.email': email }]
      });
      if (household) {
        return res.json({ success: true, household });
      }
    }
    res.json({ success: true, household: fallbackDb.getHousehold() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/household/join', async (req, res) => {
  try {
    const email = req.headers['x-user-email'];
    const { code, name } = req.body;
    if (dbStatus.getDbStatus() && email) {
      const Household = require('../models/Household');
      const household = await Household.findOne({ code });
      if (!household) {
        return res.status(404).json({ success: false, message: 'Household code not found.' });
      }
      const alreadyMember = household.members.some(m => m.email === email);
      if (!alreadyMember) {
        household.members.push({ name: name || email, email, role: 'member' });
        household.logs.push({ action: 'joined', member: name || email });
        await household.save();
      }
      return res.json({ success: true, household });
    }
    const result = fallbackDb.joinHousehold(code);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/household/chores', async (req, res) => {
  try {
    const email = req.headers['x-user-email'];
    const { task, assignee } = req.body;
    if (dbStatus.getDbStatus() && email) {
      const Household = require('../models/Household');
      let household = await Household.findOne({ owner: email });
      if (!household) {
        // Create a household for this user if none exists
        household = await new Household({
          code: 'FRIDGE-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
          owner: email,
          members: [{ name: email, email, role: 'owner' }]
        }).save();
      }
      const chore = { title: task, assignedTo: assignee || email };
      household.chores.push(chore);
      await household.save();
      return res.json({ success: true, chore: household.chores[household.chores.length - 1] });
    }
    const chore = fallbackDb.addChore(task, assignee);
    res.json({ success: true, chore });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/household/chores/:id/toggle', async (req, res) => {
  try {
    const email = req.headers['x-user-email'];
    const choreId = req.params.id;
    if (dbStatus.getDbStatus() && email) {
      const Household = require('../models/Household');
      const household = await Household.findOne({ owner: email });
      if (household) {
        const chore = household.chores.id(choreId);
        if (chore) {
          chore.completed = !chore.completed;
          await household.save();
          return res.json({ success: true, chore });
        }
      }
    }
    const chore = fallbackDb.toggleChore(choreId);
    res.json({ success: true, chore });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// NEIGHBOR DONATION ROUTES
router.get('/donations', async (req, res) => {
  try {
    if (dbStatus.getDbStatus()) {
      const Donation = require('../models/Donation');
      const donations = await Donation.find().sort({ createdAt: -1 });
      return res.json({ success: true, donations });
    }
    res.json({ success: true, donations: fallbackDb.getDonations() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/donations', async (req, res) => {
  try {
    const email = req.headers['x-user-email'];
    if (dbStatus.getDbStatus()) {
      const Donation = require('../models/Donation');
      const post = await new Donation({
        owner: email,
        foodName: req.body.name,
        quantity: req.body.quantity,
        expiresIn: req.body.daysLeft,
        location: req.body.location || ''
      }).save();
      return res.json({ success: true, post });
    }
    const post = fallbackDb.addDonationPost(req.body.name, req.body.quantity, req.body.daysLeft);
    res.json({ success: true, post });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/donations/:id/request', async (req, res) => {
  try {
    const email = req.headers['x-user-email'];
    const { id } = req.params;
    if (dbStatus.getDbStatus()) {
      const Donation = require('../models/Donation');
      const post = await Donation.findByIdAndUpdate(
        id,
        { status: 'requested', requestedBy: email },
        { new: true }
      );
      return res.json({ success: true, post });
    }
    const post = fallbackDb.requestDonationItem(id);
    res.json({ success: true, post });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ECO IMPACT METRICS
router.get('/eco', async (req, res) => {
  const email = req.headers['x-user-email'];

  try {
    if (dbStatus.getDbStatus() && email) {
      const FoodItem = require('../models/FoodItem');

      const allItems = await FoodItem.find({ owner: email }).lean();
      const consumedItems = allItems.filter(i => i.state === 'Eaten' || i.state === 'Used');
      const wastedItems   = allItems.filter(i => i.state === 'Wasted');
      const totalActioned = consumedItems.length + wastedItems.length;

      const co2SavedKg  = parseFloat((consumedItems.length * 0.4).toFixed(1));
      const moneySaved  = parseFloat((consumedItems.length * 4.5).toFixed(1));

      const wastePct = totalActioned > 0
        ? Math.round((wastedItems.length / totalActioned) * 100)
        : 0;

      const foodHealthLevel =
        consumedItems.length >= 50 ? 'Level 5 eco champion' :
        consumedItems.length >= 30 ? 'Level 4 green guardian' :
        consumedItems.length >= 15 ? 'Level 3 waste warden' :
        consumedItems.length >= 5  ? 'Level 2 fresh keeper' :
                                     'Level 1 fresh starter';

      const ecoMilestones = [
        { title: 'CO2 Savior 🌿', desc: 'Saved 5kg of carbon emissions.', unlocked: co2SavedKg >= 5 },
        { title: 'Zero Waste Hero 💎', desc: 'Save ₹9 by consuming 2 food items.', unlocked: moneySaved >= 9 }
      ];

      const communityAvgKg = 15.2;
      const userSavingPct  = co2SavedKg > 0
        ? Math.min(100, Math.round((co2SavedKg / communityAvgKg) * 100))
        : 0;

      return res.json({
        success: true,
        eco: { co2SavedKg, moneySaved, foodHealthLevel, ecoMilestones, comparisonStats: { communityAvgKg, userSavingPct } }
      });
    }

    res.json({ success: true, eco: fallbackDb.getEcoMetrics(email) });
  } catch (err) {
    console.error('Eco metrics error:', err.message);
    res.json({ success: true, eco: fallbackDb.getEcoMetrics(email) });
  }
});

// IN-APP NOTIFICATION LOGS
router.get('/notifications', async (req, res) => {
  try {
    const email = req.headers['x-user-email'];
    if (dbStatus.getDbStatus() && email) {
      const Notification = require('../models/Notification');
      const notifications = await Notification.find({ owner: email }).sort({ createdAt: -1 });
      return res.json({ success: true, notifications });
    }
    res.json({ success: true, notifications: fallbackDb.getNotifications(email) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/notifications/read', async (req, res) => {
  try {
    const email = req.headers['x-user-email'];
    if (dbStatus.getDbStatus() && email) {
      const Notification = require('../models/Notification');
      await Notification.updateMany({ owner: email, read: false }, { read: true });
      const notifications = await Notification.find({ owner: email }).sort({ createdAt: -1 });
      return res.json({ success: true, notifications });
    }
    const notifications = fallbackDb.markNotificationsRead(email);
    res.json({ success: true, notifications });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// FOOD CATALOG DATABASE SEARCH
router.get('/catalog', (req, res) => {
  res.json({ success: true, catalog: fallbackDb.getFoodCatalog() });
});
router.post('/catalog', (req, res) => {
  const item = fallbackDb.addCatalogCustom(req.body);
  res.json({ success: true, item });
});

// ── SEED: Populate inventory with sample food items for the logged-in user ──
// POST /api/seed  — requires auth (same as all routes below authMiddleware)
// Body (optional): { clearExisting: true }  — wipes current inventory first
router.post('/seed', async (req, res) => {
  try {
    const email = req.headers['x-user-email'];
    if (!email) return res.status(400).json({ success: false, message: 'x-user-email header required' });

    if (!dbStatus.getDbStatus()) {
      return res.status(503).json({ success: false, message: 'MongoDB not connected — seed skipped.' });
    }

    const FoodItem = require('../models/FoodItem');

    if (req.body && req.body.clearExisting) {
      await FoodItem.deleteMany({ owner: email });
    }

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
        storageGuidance: 'Store in a cool dry place or refrigerate.', safetyAdvisory: 'Safe to consume.', spiceLevel: 0, owner: email
      },
      {
        name: 'Banana', category: 'fruits', status: 'Fresh', state: 'Tracked',
        addedDate: a(1), predictedSpoilageDate: d(4), originalFreshness: 88,
        imageUrl: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=200',
        isCooked: false, dietaryTags: ['vegan', 'vegetarian'],
        nutrition: { calories: 89, protein: 1.1, carbs: 23, fat: 0.3,
          ingredients: 'Banana', vitamins: ['Vitamin B6', 'Vitamin C'], healthNotes: 'Good source of potassium.' },
        storageGuidance: 'Keep at room temperature away from other fruits.', safetyAdvisory: 'Safe to consume.', spiceLevel: 0, owner: email
      },
      {
        name: 'Broccoli', category: 'vegetables', status: 'Fresh', state: 'Tracked',
        addedDate: a(2), predictedSpoilageDate: d(5), originalFreshness: 90,
        imageUrl: 'https://images.unsplash.com/photo-1452967712862-0cca1839ff27?w=200',
        isCooked: false, dietaryTags: ['vegan', 'vegetarian', 'gluten-free'],
        nutrition: { calories: 34, protein: 2.8, carbs: 7, fat: 0.4,
          ingredients: 'Broccoli', vitamins: ['Vitamin C', 'Vitamin K'], healthNotes: 'Rich in vitamins and minerals.' },
        storageGuidance: 'Refrigerate in a loosely sealed bag.', safetyAdvisory: 'Safe to consume.', spiceLevel: 0, owner: email
      },
      {
        name: 'Carrot', category: 'vegetables', status: 'Fresh', state: 'Tracked',
        addedDate: a(1), predictedSpoilageDate: d(10), originalFreshness: 92,
        imageUrl: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=200',
        isCooked: false, dietaryTags: ['vegan', 'vegetarian', 'gluten-free', 'keto'],
        nutrition: { calories: 41, protein: 0.9, carbs: 10, fat: 0.2,
          ingredients: 'Carrot', vitamins: ['Vitamin A', 'Vitamin K'], healthNotes: 'Excellent source of beta-carotene.' },
        storageGuidance: 'Store in refrigerator in a sealed bag.', safetyAdvisory: 'Safe to consume.', spiceLevel: 0, owner: email
      },
      {
        name: 'Chicken Biryani', category: 'cooked food', status: 'Fresh', state: 'Tracked',
        addedDate: a(0), predictedSpoilageDate: d(1), originalFreshness: 97,
        imageUrl: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200',
        isCooked: true, dietaryTags: ['non-vegetarian', 'gluten-free'],
        nutrition: { calories: 450, protein: 28, carbs: 55, fat: 12,
          ingredients: 'Chicken, Basmati Rice, Spices, Onion, Tomato', vitamins: ['Vitamin B12', 'Iron'], healthNotes: 'High protein meal. Consume within the day.' },
        storageGuidance: 'Consume within 6-8 hours at room temperature. Refrigerate in airtight container within 1 day.',
        safetyAdvisory: 'Cooked food spoils quickly. Do not leave out for more than 2 hours.', spiceLevel: 7, owner: email
      },
      {
        name: 'Full-Fat Milk', category: 'liquid', status: 'Fresh', state: 'Tracked',
        addedDate: a(1), predictedSpoilageDate: d(3), originalFreshness: 93,
        imageUrl: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=200',
        isCooked: false, dietaryTags: ['vegetarian'],
        nutrition: { calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3,
          ingredients: 'Whole Milk', vitamins: ['Calcium', 'Vitamin D', 'Vitamin B12'], healthNotes: 'Good source of calcium for bone health.' },
        storageGuidance: 'Keep refrigerated at all times. Do not leave out more than 2 hours.',
        safetyAdvisory: 'Safe to consume. Check smell before use.', spiceLevel: 0, owner: email
      },
      {
        name: 'Whole Grain Bread', category: 'packaged food', status: 'Fresh', state: 'Tracked',
        addedDate: a(2), predictedSpoilageDate: d(5), originalFreshness: 85,
        imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200',
        isCooked: false, dietaryTags: ['vegan', 'vegetarian'],
        nutrition: { calories: 69, protein: 3.6, carbs: 12, fat: 1,
          ingredients: 'Whole Wheat Flour, Water, Yeast, Salt', vitamins: ['Vitamin B1', 'Iron', 'Fibre'], healthNotes: 'High in dietary fibre.' },
        storageGuidance: 'Store in a cool dry place. Keep sealed after opening.',
        safetyAdvisory: 'Safe to consume. Check for mould before eating.', spiceLevel: 0, owner: email
      },
      {
        name: 'Chicken Breast', category: 'non-veg', status: 'Fresh', state: 'Tracked',
        addedDate: a(1), predictedSpoilageDate: d(2), originalFreshness: 91,
        imageUrl: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200',
        isCooked: false, dietaryTags: ['non-vegetarian', 'gluten-free', 'keto'],
        nutrition: { calories: 165, protein: 31, carbs: 0, fat: 3.6,
          ingredients: 'Raw Chicken Breast', vitamins: ['Vitamin B6', 'Niacin', 'Phosphorus'], healthNotes: 'Excellent lean protein source.' },
        storageGuidance: 'Keep refrigerated. Use within 1-2 days or freeze.',
        safetyAdvisory: 'Raw meat — handle safely. Cook to internal temperature of 75°C.', spiceLevel: 0, owner: email
      },
      {
        name: 'Mango', category: 'fruits', status: 'Slightly Spoiled', state: 'Tracked',
        addedDate: a(5), predictedSpoilageDate: d(1), originalFreshness: 60,
        imageUrl: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=200',
        isCooked: false, dietaryTags: ['vegan', 'vegetarian'],
        nutrition: { calories: 60, protein: 0.8, carbs: 15, fat: 0.4,
          ingredients: 'Mango', vitamins: ['Vitamin C', 'Vitamin A', 'Folate'], healthNotes: 'Rich in vitamins and natural sugars.' },
        storageGuidance: 'Use soon. Refrigerate to slow ripening.',
        safetyAdvisory: 'Nearing end of freshness — consume today.', spiceLevel: 0, owner: email
      },
      {
        name: 'Spinach', category: 'vegetables', status: 'Slightly Spoiled', state: 'Tracked',
        addedDate: a(4), predictedSpoilageDate: d(1), originalFreshness: 55,
        imageUrl: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=200',
        isCooked: false, dietaryTags: ['vegan', 'vegetarian', 'gluten-free'],
        nutrition: { calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4,
          ingredients: 'Spinach leaves', vitamins: ['Vitamin K', 'Vitamin A', 'Iron'], healthNotes: 'High in iron and vitamins.' },
        storageGuidance: 'Refrigerate immediately. Use within 1 day.',
        safetyAdvisory: 'Wilting — cook today rather than eating raw.', spiceLevel: 0, owner: email
      }
    ];

    const inserted = await FoodItem.insertMany(seeds);
    res.json({ success: true, message: `Seeded ${inserted.length} food items for ${email}`, count: inserted.length });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
