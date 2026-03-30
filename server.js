const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files (HTML, CSS, JS) from root
app.use(express.static(__dirname));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// ─── MODELS ─────────────────────────────────────────

const MenuItemSchema = new mongoose.Schema({
  name: String,
  category: String,
  price: Number,
  emoji: String,
  available: { type: Boolean, default: true },
  discount: { type: Number, default: 0 },
});
const MenuItem = mongoose.model('MenuItem', MenuItemSchema);

const FoodBookingSchema = new mongoose.Schema({
  name: String,
  phone: String,
  address: String,
  km: Number,
  mapUrl: String,
  items: Array,
  subtotal: Number,
  discount: Number,
  delivery: Number,
  total: Number,
  date: { type: Date, default: Date.now },
});
const FoodBooking = mongoose.model('FoodBooking', FoodBookingSchema);

const HallBookingSchema = new mongoose.Schema({
  name: String,
  phone: String,
  functionType: String,
  date: String,
  time: String,
  hours: Number,
  members: Number,
  cabin: Number,
  total: Number,
  bookedAt: { type: Date, default: Date.now },
});
const HallBooking = mongoose.model('HallBooking', HallBookingSchema);

const SettingsSchema = new mongoose.Schema({
  upi: String,
  name: String,
  other: String,
  adminContact: String,
  address: String,
  kmPrices: Array,
  hallPricingMode: String,
  hallPriceAmount: Number,
  foodBookingOpen: { type: Boolean, default: true },
  hallBookingOpen: { type: Boolean, default: true },
});
const Settings = mongoose.model('Settings', SettingsSchema);

// ─── ROUTES ──────────────────────────────────────────

// Menu Items
app.get('/api/menu', async (req, res) => {
  try {
    const items = await MenuItem.find();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/menu', async (req, res) => {
  try {
    const newItem = new MenuItem(req.body);
    const saved = await newItem.save();
    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/menu/:id', async (req, res) => {
  try {
    const updated = await MenuItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/menu/:id', async (req, res) => {
  try {
    await MenuItem.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Bookings
app.get('/api/bookings/food', async (req, res) => {
  try {
    const bookings = await FoodBooking.find().sort({ date: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/bookings/food', async (req, res) => {
  try {
    const newBooking = new FoodBooking(req.body);
    const saved = await newBooking.save();
    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/bookings/hall', async (req, res) => {
  try {
    const bookings = await HallBooking.find().sort({ bookedAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/bookings/hall', async (req, res) => {
  try {
    const newBooking = new HallBooking(req.body);
    const saved = await newBooking.save();
    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── SEED DATA ─────────────────────────────────────────
async function seedData() {
  try {
    // Seed Settings if empty
    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings({
        upi: 'bhaiyarestaurant@upi',
        name: 'Bhaiya Restaurant',
        other: 'Cash accepted at delivery',
        adminContact: '+91 9876543210',
        address: 'Gouda dhepa, down Front of old, Indian gas office, Kavisuryanagar, Boirani, Odisha 761104',
        kmPrices: [
          { upTo: 2, price: 20 },
          { upTo: 5, price: 25 },
          { upTo: 8, price: 30 },
          { upTo: 10, price: 40 },
        ],
        hallPricingMode: 'hour',
        hallPriceAmount: 500,
        foodBookingOpen: true,
        hallBookingOpen: true,
      });
      await settings.save();
      console.log('✅ Default settings seeded');
    }

    // Seed Menu Items if empty
    const menuCount = await MenuItem.countDocuments();
    if (menuCount === 0) {
      const defaultMenu = [
        { name: 'Paneer Butter Masala', category: 'Veg Main Course', price: 180, emoji: '🥘', available: true, discount: 5 },
        { name: 'Chicken Biryani', category: 'Non-Veg', price: 220, emoji: '🍗', available: true, discount: 0 },
        { name: 'Butter Naan', category: 'Breads', price: 40, emoji: '🫓', available: true, discount: 0 },
        { name: 'Gulab Jamun', category: 'Desserts', price: 60, emoji: '🍡', available: true, discount: 10 },
        { name: 'Cold Coffee', category: 'Beverages', price: 90, emoji: '🥤', available: true, discount: 0 },
      ];
      await MenuItem.insertMany(defaultMenu);
      console.log('✅ Default menu items seeded');
    }
  } catch (err) {
    console.error('❌ Seeding error:', err);
  }
}

// ─── ROUTES ──────────────────────────────────────────

// Menu Items
app.get('/api/menu', async (req, res) => {
  try {
    const items = await MenuItem.find();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/menu', async (req, res) => {
  try {
    const newItem = new MenuItem(req.body);
    const saved = await newItem.save();
    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/menu/:id', async (req, res) => {
  try {
    const updated = await MenuItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/menu/:id', async (req, res) => {
  try {
    await MenuItem.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Bookings
app.get('/api/bookings/food', async (req, res) => {
  try {
    const bookings = await FoodBooking.find().sort({ date: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/bookings/food', async (req, res) => {
  try {
    const newBooking = new FoodBooking(req.body);
    const saved = await newBooking.save();
    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/bookings/hall', async (req, res) => {
  try {
    const bookings = await HallBooking.find().sort({ bookedAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/bookings/hall', async (req, res) => {
  try {
    const newBooking = new HallBooking(req.body);
    const saved = await newBooking.save();
    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Settings (Single Document)
app.get('/api/settings', async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      // This is now also covered by seedData, but keeping for safety
      settings = new Settings({
        upi: 'bhaiyarestaurant@upi',
        name: 'Bhaiya Restaurant',
        other: 'Cash accepted at delivery',
        adminContact: '+91 9876543210',
        address: 'Gouda dhepa, down Front of old, Indian gas office, Kavisuryanagar, Boirani, Odisha 761104',
        kmPrices: [
          { upTo: 2, price: 20 },
          { upTo: 5, price: 25 },
          { upTo: 8, price: 30 },
          { upTo: 10, price: 40 },
        ],
        hallPricingMode: 'hour',
        hallPriceAmount: 500,
        foodBookingOpen: true,
        hallBookingOpen: true,
      });
      await settings.save();
    }
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/settings', async (req, res) => {
  try {
    const updated = await Settings.findOneAndUpdate({}, req.body, { new: true, upsert: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Catch-all route to serve index.html for any frontend routing
// Fallback route to serve index.html for any other request (SPA routing)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start Server
app.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  // Run seed after connection is established (connection is async)
  // We'll wait for mongoose connection to be ready
  if (mongoose.connection.readyState === 1) {
    await seedData();
  } else {
    mongoose.connection.once('open', async () => {
      await seedData();
    });
  }
});
