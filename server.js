require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const session = require('express-session');
const cors = require('cors');
const { body, validationResult } = require('express-validator');

const app = express();


app.use(cors({
  origin: '*', 
  credentials: true
}));


app.use("/uploads", express.static("uploads"));


app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use(session({
  secret: process.env.SESSION_SECRET || 'supersecret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } 
}));

const { Schema } = mongoose;

const UserSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, default: null },
  password: { type: String, required: true },
  accountType: { type: String, enum: ['client', 'business'], required: true }
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);


async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
}

connectDB();


function requireLogin(req, res, next) {
  if (!req.session.user) return res.status(401).json({ message: 'Login required' });
  next();
}


app.get('/', (req, res) => res.send('MarketMate API running'));


const { router: storeRoutes } = require("./store");
app.use("/api", storeRoutes); 


const { router: productRoutes } = require("./product");
app.use("/api", productRoutes); 

const userRoutes = require('./user'); 
app.use('/api/users', userRoutes);


const posterRoutes = require("./posterRoutes");
app.use("/api", posterRoutes);

const cartRoutes = require('./cartRoute');
app.use('/api', cartRoutes);


app.use("/api", require("./checkoutRoute"));


const notificationsRoute = require("./notificationsRoute");
app.use("/api", notificationsRoute);

const storeInfoRoute = require("./storeInfoRoute");
app.use("/api/store-info", storeInfoRoute);


app.post('/api/signup', [
  body('name').isLength({ min: 2 }),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('accountType').isIn(['client', 'business'])
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { name, email, phone, password, accountType } = req.body;
    const existing = await User.findOne({ email: email.trim().toLowerCase() });
    if (existing) return res.status(409).json({ message: 'User with this email already exists' });

    const hashed = await bcrypt.hash(password, 10);
    const user = new User({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone ? phone.trim() : null,
      password: hashed,
      accountType
    });
    await user.save();

    req.session.user = { _id: user._id, email: user.email, accountType: user.accountType };
    res.status(201).json({ success: true, message: 'User created', userId: user._id, accountType });
  } catch (err) {
    console.error('Signup error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});


app.post('/api/login', [
  body('email').isEmail(),
  body('password').exists()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });

    req.session.user = { _id: user._id, email: user.email, accountType: user.accountType };
    res.json({ success: true, userId: user._id, accountType: user.accountType });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});


app.post('/api/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ message: 'Logout error' });
    res.clearCookie('connect.sid');
    res.json({ success: true, message: 'Logged out' });
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
