const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'server.cjs');
let content = fs.readFileSync(file, 'utf8');

const missingCode = `
const app = express();
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '1mb' })); // DoS mitigation: reduced payload size to 1MB

const FILE = path.join(__dirname, 'enrollments.csv');
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error("WARNING: JWT_SECRET is not defined. Authentication will fail.");
}

// ======================
// ✅ MongoDB Connection
// ======================
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/enrollmentsDB';
mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('MongoDB Connected');
    // Drop old incorrect unique indexes that lack courseSlug to avoid E11000 duplicate key errors
    try {
      await mongoose.connection.db.collection('userassignments').dropIndex('userId_1_assignmentId_1');
      console.log('Successfully dropped stale index: userId_1_assignmentId_1');
    } catch (e) {
      // Index doesn't exist, ignore
    }
    try {
      await mongoose.connection.db.collection('projecttasks').dropIndex('userId_1_taskId_1');
      console.log('Successfully dropped stale index: userId_1_taskId_1');
    } catch (e) {
      // Ignore
    }
    try {
      await mongoose.connection.db.collection('projectmilestones').dropIndex('userId_1_milestoneId_1');
      console.log('Successfully dropped stale index: userId_1_milestoneId_1');
    } catch (e) {
      // Ignore
    }
    try {
      await mongoose.connection.db.collection('userassessments').dropIndex('userId_1_assessmentId_1');
      console.log('Successfully dropped stale index: userId_1_assessmentId_1');
    } catch (e) {
      // Ignore
    }
  })
  .catch(err => console.error(err));

// ======================
// ✅ USER AUTH SCHEMA
// ======================
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: { type: String, required: true },
  lastPasswordResetAt: { type: Date }
});
const User = mongoose.model('User', userSchema);

// ======================
// ✅ LOGIN
// ======================
app.post('/login', loginLimiter, async (req, res) => {
  let { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password are required" });
  email = email.toLowerCase().trim();

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ error: "Invalid email or password" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ error: "Invalid email or password" });

  if (!JWT_SECRET) return res.status(500).json({ error: "Server authentication is disabled." });
  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1d" });
  res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', maxAge: 24 * 60 * 60 * 1000 });
  res.json({ name: user.name, email: user.email });
});

// ======================
// ✅ SIGNUP & OTP
// ======================
app.post('/send-signup-otp', async (req, res) => {
  let { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });
  email = email.toLowerCase().trim();

  const cached = await Otp.findOne({ email });
  if (cached && Date.now() - cached.createdAt.getTime() < 30000) {
    return res.status(429).json({ error: "Please wait 30 seconds before requesting a new OTP." });
  }

  const user = await User.findOne({ email });
  if (user) return res.status(400).json({ error: "User already exists. Please sign in." });

  const otp = crypto.randomInt(100000, 1000000).toString();
  await Otp.findOneAndUpdate({ email }, { otp, attempts: 0, createdAt: new Date() }, { upsert: true, new: true });

  try {
    await resend.emails.send({
      from: 'Algomint <noreply@contact.algominttech.in>',
      to: email,
      subject: 'Verify your Algomint Account',
      html: \`<p>Your verification OTP is: <strong>\${otp}</strong></p><p>It is valid for 5 minutes.</p>\`
    });
    res.json({ message: "OTP sent successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to send OTP email" });
  }
});

app.post('/signup', async (req, res) => {
  let { name, email, password, otp } = req.body;
  if (!email || !otp || !password) return res.status(400).json({ error: "Email, password, and OTP are required" });
  
  email = email.toLowerCase().trim();
  otp = String(otp).trim();

  const cached = await Otp.findOne({ email });
  if (!cached) return res.status(400).json({ error: "No OTP found or expired" });
  if (Date.now() - cached.createdAt.getTime() > 5 * 60 * 1000) {
    await Otp.deleteOne({ email });
    return res.status(400).json({ error: "OTP expired" });
  }
  if (cached.otp !== otp) {
    cached.attempts = (cached.attempts || 0) + 1;
    if (cached.attempts >= 5) {
      await Otp.deleteOne({ email });
      return res.status(400).json({ error: "Too many failed attempts. Please request a new OTP." });
    }
    await cached.save();
    return res.status(400).json({ error: "Invalid OTP" });
  }
  await Otp.deleteOne({ email });

  const existingUser = await User.findOne({ email });
  if (existingUser) return res.status(400).json({ error: "User already exists. Please sign in." });

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await new User({ name, email, password: hashedPassword }).save();
  
  if (!JWT_SECRET) return res.status(500).json({ error: "Server authentication is disabled." });
  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1d" });
  res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', maxAge: 24 * 60 * 60 * 1000 });
  res.json({ name: user.name, email: user.email, isNewUser: true });
});

// ======================
// ✅ PASSWORD RESET
// ======================
`;

content = content.replace("app.post('/send-reset-otp', async (req, res) => {", missingCode + "app.post('/send-reset-otp', async (req, res) => {");

// Also let's fix the reset-password endpoints which STILL have otpCache in them
const oldSendResetCheck = `  const cached = otpCache.get(email);
  if (cached && Date.now() - cached.createdAt < 30000) {`;

const newSendResetCheck = `  const cached = await Otp.findOne({ email });
  if (cached && Date.now() - cached.createdAt.getTime() < 30000) {`;
content = content.replace(oldSendResetCheck, newSendResetCheck);

const oldResetCheck = `  const cached = otpCache.get(email);
  if (!cached) return res.status(400).json({ error: "No OTP found or expired" });
  if (Date.now() > cached.expiresAt) {
    otpCache.delete(email);
    return res.status(400).json({ error: "OTP expired" });
  }
  if (cached.otp !== otp) {
    cached.attempts = (cached.attempts || 0) + 1;
    if (cached.attempts >= 5) {
      otpCache.delete(email);
      return res.status(400).json({ error: "Too many failed attempts. Please request a new OTP." });
    }
    return res.status(400).json({ error: "Invalid OTP" });
  }
  otpCache.delete(email);`;

const newResetCheck = `  const cached = await Otp.findOne({ email });
  if (!cached) return res.status(400).json({ error: "No OTP found or expired" });
  if (Date.now() - cached.createdAt.getTime() > 5 * 60 * 1000) {
    await Otp.deleteOne({ email });
    return res.status(400).json({ error: "OTP expired" });
  }
  if (cached.otp !== otp) {
    cached.attempts = (cached.attempts || 0) + 1;
    if (cached.attempts >= 5) {
      await Otp.deleteOne({ email });
      return res.status(400).json({ error: "Too many failed attempts. Please request a new OTP." });
    }
    await cached.save();
    return res.status(400).json({ error: "Invalid OTP" });
  }
  await Otp.deleteOne({ email });`;
content = content.replace(oldResetCheck, newResetCheck);

fs.writeFileSync(file, content, 'utf8');
console.log('Restoration and graceful degradation applied.');
