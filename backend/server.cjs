const express = require('express');
const fs = require('fs');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const FILE = path.join(__dirname, 'enrollments.csv');
const JWT_SECRET = "your_secret_key";

// ======================
// ✅ MongoDB Connection
// ======================
mongoose.connect('mongodb://127.0.0.1:27017/enrollmentsDB')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error(err));

// ======================
// ✅ USER AUTH SCHEMA
// ======================
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String
});
const User = mongoose.model('User', userSchema);

// ======================
// ✅ SIGNUP
// ======================
app.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    await new User({
      name,
      email,
      password: hashedPassword
    }).save();

    res.json({ message: "User registered" });
  } catch {
    res.status(400).json({ error: "User already exists" });
  }
});

// ======================
// ✅ LOGIN
// ======================
app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ error: "User not found" });

  const isMatch = bcrypt.compareSync(password, user.password);
  if (!isMatch) return res.status(400).json({ error: "Wrong password" });

  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1d" });

  res.json({ token });
});

// ======================
// ✅ AUTH MIDDLEWARE
// ======================
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) return res.status(401).json({ error: "No token" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
};

// ======================
// ✅ ENROLL SCHEMA
// ======================
const enrollmentSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  course: [String],
  message: String,
  abilitySupport: Boolean,
  acknowledged: Boolean,
  createdAt: { type: Date, default: Date.now }
});
const Enrollment = mongoose.model('Enrollment', enrollmentSchema);

// ======================
// ✅ CSV INIT
// ======================
if (!fs.existsSync(FILE)) {
  fs.writeFileSync(
    FILE,
    'Date,Time,Name,Email,Phone,Course,Message,AbilitySupport,Acknowledged\n'
  );
}

const safe = (str) => `"${String(str || '').replace(/"/g, '""')}"`;

// ======================
// ✅ PROTECTED ENROLL API
// ======================
app.post('/enroll', authMiddleware, async (req, res) => {
  const { name, email, phone, course, message, abilitySupport, acknowledged } = req.body;

  if (!name || !email || !phone || !course || !Array.isArray(course) || course.length === 0) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email address' });
  }

  const phoneRegex = /^(\+91[\-\s]?)?[6-9]\d{9}$/;
  if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
    return res.status(400).json({ error: 'Invalid phone number. Enter a 10-digit Indian mobile number.' });
  }

  if (abilitySupport && !acknowledged) {
    return res.status(400).json({
      error: 'Must acknowledge Ability Support terms'
    });
  }

  try {
    const now = new Date();

    await new Enrollment({
      name, email, phone, course, message,
      abilitySupport, acknowledged
    }).save();

    const newRow = `${safe(now.toLocaleDateString())},${safe(now.toLocaleTimeString())},${safe(name)},${safe(email)},${safe(phone)},${safe(course)},${safe(message)},${safe(abilitySupport)},${safe(acknowledged)}\n`;

    fs.appendFileSync(FILE, newRow);

    res.json({ message: 'Saved successfully' });

  } catch (err) {
    console.error(err);
    res.status(500).send('Error saving data');
  }
});

// ======================
// ✅ GET APIs
// ======================
app.get('/enrollments', async (_req, res) => {
  const data = await Enrollment.find().sort({ createdAt: -1 });
  res.json(data);
});

app.get('/enrollments.csv', (_req, res) => {
  res.sendFile(FILE);
});

// ======================
// ✅ SERVER START
// ======================
app.listen(5000, () => {
  console.log('🚀 Server running on http://localhost:5000');
});