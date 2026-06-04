/**
 * server.cjs — Algomint Technologies backend (Express + MongoDB).
 *
 * Endpoints:
 *   POST /signup            — create a new user account (bcrypt password)
 *   POST /login             — authenticate and return a JWT token + email
 *   POST /enroll            — (legacy) save enrollment (requires auth token)
 *   POST /payment-confirm   — save enrollment + base64 payment screenshot
 *   GET  /enrollments       — list all enrollments (newest first)
 *   GET  /enrollments.csv   — download the CSV backup of enrollments
 *
 * All protected routes expect the JWT in the Authorization header (not Bearer).
 * Enrollments are written to both MongoDB and enrollments.csv for redundancy.
 */

require('dotenv').config();
const express = require('express');
const fs = require('fs');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);
const otpCache = new Map();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' })); // allow base64 screenshot payloads up to ~7.5 MB decoded

const FILE = path.join(__dirname, 'enrollments.csv');
const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_key";

// ======================
// ✅ MongoDB Connection
// ======================
mongoose.connect('mongodb://127.0.0.1:27017/enrollmentsDB')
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
app.post('/login', async (req, res) => {
  let { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password are required" });
  email = email.toLowerCase().trim();

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ error: "Invalid email or password" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ error: "Invalid email or password" });

  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1d" });
  res.json({ token, name: user.name, email: user.email });
});

// ======================
// ✅ SIGNUP & OTP
// ======================
app.post('/send-signup-otp', async (req, res) => {
  let { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });
  email = email.toLowerCase().trim();

  const cached = otpCache.get(email);
  if (cached && Date.now() - cached.createdAt < 30000) {
    return res.status(429).json({ error: "Please wait 30 seconds before requesting a new OTP." });
  }

  const user = await User.findOne({ email });
  if (user) return res.status(400).json({ error: "User already exists. Please sign in." });

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpCache.set(email, { otp, createdAt: Date.now(), expiresAt: Date.now() + 5 * 60 * 1000 });

  try {
    await resend.emails.send({
      from: 'Algomint <noreply@contact.algominttech.in>',
      to: email,
      subject: 'Verify your Algomint Account',
      html: `<p>Your verification OTP is: <strong>${otp}</strong></p><p>It is valid for 5 minutes.</p>`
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

  const cached = otpCache.get(email);
  if (!cached) return res.status(400).json({ error: "No OTP found or expired" });
  if (Date.now() > cached.expiresAt) {
    otpCache.delete(email);
    return res.status(400).json({ error: "OTP expired" });
  }
  if (cached.otp !== otp) return res.status(400).json({ error: "Invalid OTP" });
  otpCache.delete(email);

  const existingUser = await User.findOne({ email });
  if (existingUser) return res.status(400).json({ error: "User already exists. Please sign in." });

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await new User({ name, email, password: hashedPassword }).save();
  
  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1d" });
  res.json({ token, name: user.name, email: user.email, isNewUser: true });
});

// ======================
// ✅ PASSWORD RESET
// ======================
app.post('/send-reset-otp', async (req, res) => {
  let { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });
  email = email.toLowerCase().trim();

  const cached = otpCache.get(email);
  if (cached && Date.now() - cached.createdAt < 30000) {
    return res.status(429).json({ error: "Please wait 30 seconds before requesting a new OTP." });
  }

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ error: "User not found." });

  if (user.lastPasswordResetAt) {
    const daysSinceReset = (Date.now() - user.lastPasswordResetAt.getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceReset < 7) {
      return res.status(429).json({ error: "Password can only be reset once every 7 days." });
    }
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpCache.set(email, { otp, createdAt: Date.now(), expiresAt: Date.now() + 5 * 60 * 1000 });

  try {
    await resend.emails.send({
      from: 'Algomint <noreply@contact.algominttech.in>',
      to: email,
      subject: 'Reset Your Algomint Password',
      html: `<p>Your password reset OTP is: <strong>${otp}</strong></p><p>It is valid for 5 minutes. If you didn't request this, you can safely ignore this email.</p>`
    });
    res.json({ message: "OTP sent successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to send OTP email" });
  }
});

app.post('/reset-password', async (req, res) => {
  let { email, otp, newPassword } = req.body;
  if (!email || !otp || !newPassword) return res.status(400).json({ error: "Email, OTP, and new password are required" });
  
  email = email.toLowerCase().trim();
  otp = String(otp).trim();

  const cached = otpCache.get(email);
  if (!cached) return res.status(400).json({ error: "No OTP found or expired" });
  if (Date.now() > cached.expiresAt) {
    otpCache.delete(email);
    return res.status(400).json({ error: "OTP expired" });
  }
  if (cached.otp !== otp) return res.status(400).json({ error: "Invalid OTP" });
  otpCache.delete(email);

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ error: "User not found." });

  if (user.lastPasswordResetAt) {
    const daysSinceReset = (Date.now() - user.lastPasswordResetAt.getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceReset < 7) {
      return res.status(429).json({ error: "Password can only be reset once every 7 days." });
    }
  }

  user.password = await bcrypt.hash(newPassword, 10);
  user.lastPasswordResetAt = new Date();
  await user.save();

  res.json({ message: "Password reset successfully. Please log in with your new password." });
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
  amount: Number,
  paymentScreenshot: String,
  paymentStatus: { type: String, default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});
const Enrollment = mongoose.model('Enrollment', enrollmentSchema);

// ======================
// ✅ CSV INIT
// ======================
if (!fs.existsSync(FILE)) {
  fs.writeFileSync(
    FILE,
    'Date,Time,Name,Email,Phone,Course,Message,AbilitySupport,Acknowledged,Amount,PaymentStatus\n'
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
// ✅ PAYMENT CONFIRM
// ======================
app.post('/payment-confirm', authMiddleware, async (req, res) => {
  const { name, email, phone, course, message, abilitySupport, acknowledged, amount, paymentScreenshot } = req.body;

  if (!name || !email || !phone || !course || !Array.isArray(course) || course.length === 0) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  if (!paymentScreenshot) {
    return res.status(400).json({ error: 'Payment screenshot is required' });
  }

  if (!amount || typeof amount !== 'number') {
    return res.status(400).json({ error: 'Invalid payment amount' });
  }

  try {
    const now = new Date();
    const userId = req.user.id;

    await new Enrollment({
      name, email, phone, course, message,
      abilitySupport, acknowledged,
      amount, paymentScreenshot,
      paymentStatus: 'pending'
    }).save();

    const courseStr = Array.isArray(course) ? course.join(', ') : course;
    const newRow = `${safe(now.toLocaleDateString())},${safe(now.toLocaleTimeString())},${safe(name)},${safe(email)},${safe(phone)},${safe(courseStr)},${safe(message)},${safe(abilitySupport)},${safe(acknowledged)},${safe(amount)},pending\n`;
    fs.appendFileSync(FILE, newRow);

    // Automatically update UserProfile and seed course-specific values for the dashboard
    const user = await User.findById(userId);
    if (user) {
      const existingProfile = await UserProfile.findOne({ userId });
      let updatedCourses = course;
      if (existingProfile && existingProfile.courses) {
        updatedCourses = [...new Set([...existingProfile.courses, ...course])];
      }

      await UserProfile.findOneAndUpdate(
        { userId },
        {
          userId,
          name: user.name || name || 'Student',
          email: user.email || email,
          phone: phone || (existingProfile ? existingProfile.phone : ''),
          courses: updatedCourses,
          batch: existingProfile ? existingProfile.batch : 'Batch 2025',
        },
        { upsert: true, new: true }
      );

      // Helper inline function to seed course details safely
      for (const slug of course) {
        if (!COURSE_TITLES[slug]) continue;

        // Seed Assignments
        const courseAssignments = ASSIGNMENTS[slug] || [];
        if (courseAssignments.length > 0) {
          const existingAssignments = await UserAssignment.find({ userId, courseSlug: slug });
          const existingIds = new Set(existingAssignments.map(a => a.assignmentId));
          const toInsert = courseAssignments
            .filter(a => !existingIds.has(a.assignmentId))
            .map(a => ({ ...a, userId, courseSlug: slug, status: 'pending' }));
          if (toInsert.length > 0) {
            await UserAssignment.insertMany(toInsert);
          }
        }

        // Seed Project Tasks
        const courseTasks = PROJECT_TASKS[slug] || [];
        if (courseTasks.length > 0) {
          const existingTasks = await ProjectTask.find({ userId, courseSlug: slug });
          const existingIds = new Set(existingTasks.map(t => t.taskId));
          const toInsert = courseTasks
            .filter(t => !existingIds.has(t.taskId))
            .map(t => ({ ...t, userId, courseSlug: slug, col: 'todo' }));
          if (toInsert.length > 0) {
            await ProjectTask.insertMany(toInsert);
          }
        }

        // Seed Project Milestones
        const courseMilestones = PROJECT_MILESTONES[slug] || [];
        if (courseMilestones.length > 0) {
          const existingMilestones = await ProjectMilestone.find({ userId, courseSlug: slug });
          const existingIds = new Set(existingMilestones.map(m => m.milestoneId));
          const toInsert = courseMilestones
            .filter(m => !existingIds.has(m.milestoneId))
            .map(m => ({ ...m, userId, courseSlug: slug, done: false }));
          if (toInsert.length > 0) {
            await ProjectMilestone.insertMany(toInsert);
          }
        }

        // Seed Assessments
        const courseAssessments = ASSESSMENTS[slug] || [];
        if (courseAssessments.length > 0) {
          const existingAssessments = await UserAssessment.find({ userId, courseSlug: slug });
          const existingIds = new Set(existingAssessments.map(a => a.assessmentId));
          const toInsert = courseAssessments
            .filter(a => !existingIds.has(a.assessmentId))
            .map((a, i) => ({
              ...a, userId, courseSlug: slug,
              score: null,
              status: i < 2 ? 'available' : 'locked',
              date: ''
            }));
          if (toInsert.length > 0) {
            await UserAssessment.insertMany(toInsert);
          }
        }

        // Seed welcome notification
        const existingNotif = await UserNotification.findOne({
          userId,
          courseSlug: slug,
          title: `Welcome to ${getCourseTitle(slug)}!`
        });
        if (!existingNotif) {
          await new UserNotification({
            userId, courseSlug: slug, type: 'announcement',
            title: `Welcome to ${getCourseTitle(slug)}!`,
            body: `Your ${getCourseTitle(slug)} dashboard is ready. Start with the training modules.`,
            time: 'Just now', read: false
          }).save();
        }
      }
    }

    res.json({ message: 'Payment confirmation received' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error saving payment confirmation' });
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

// ==========================================
// ✅ DASHBOARD SCHEMAS (per-course via courseSlug)
// ==========================================
const userProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true },
  name: String,
  email: String,
  phone: { type: String, default: "" },
  courses: { type: [String], default: [] },
  batch: { type: String, default: "" },
  college: { type: String, default: "" },
  github: { type: String, default: "" },
  linkedin: { type: String, default: "" },
  bio: { type: String, default: "" },
  skills: { type: [String], default: [] },
  resumeBase64: { type: String, default: "" },
  resumeName: { type: String, default: "" },
  dob: { type: String, default: "" },
  yearOfStudy: { type: String, default: "" },
  branch: { type: String, default: "" },
  profilePhotoUrl: { type: String, default: "" },
  profileCompletedAt: { type: Date, default: null },
  profileSkippedAt: { type: Date, default: null }
});
const UserProfile = mongoose.model('UserProfile', userProfileSchema);

const attendanceRecordSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  courseSlug: { type: String, default: "" },
  date: String, login: String, logout: String, hours: String,
  status: { type: String, enum: ['present', 'absent', 'late'] }
});
attendanceRecordSchema.index({ userId: 1, courseSlug: 1, date: 1 }, { unique: true });
const AttendanceRecord = mongoose.model('AttendanceRecord', attendanceRecordSchema);

const lessonProgressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  courseSlug: { type: String, default: "" },
  lessonId: Number,
  completed: { type: Boolean, default: false }
});
lessonProgressSchema.index({ userId: 1, courseSlug: 1, lessonId: 1 }, { unique: true });
const LessonProgress = mongoose.model('LessonProgress', lessonProgressSchema);

const userAssignmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  courseSlug: { type: String, default: "" },
  assignmentId: Number, title: String, module: String, due: String,
  status: { type: String, enum: ['pending', 'submitted', 'reviewed', 'rejected'], default: 'pending' },
  description: String,
  submissionFile: { type: String, default: "" },
  submissionFileName: { type: String, default: "" },
  rejectionNote: { type: String, default: "" }
});
userAssignmentSchema.index({ userId: 1, courseSlug: 1, assignmentId: 1 }, { unique: true });
const UserAssignment = mongoose.model('UserAssignment', userAssignmentSchema);

const userNotificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  courseSlug: { type: String, default: "" },
  type: { type: String, enum: ["assignment", "assessment", "announcement", "certificate", "attendance", "message"] },
  title: String, body: String, time: String,
  read: { type: Boolean, default: false }
});
const UserNotification = mongoose.model('UserNotification', userNotificationSchema);

const projectTaskSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  courseSlug: String, taskId: Number, title: String, assignee: String,
  col: { type: String, enum: ['todo', 'inprogress', 'done'], default: 'todo' }
});
projectTaskSchema.index({ userId: 1, courseSlug: 1, taskId: 1 }, { unique: true });
const ProjectTask = mongoose.model('ProjectTask', projectTaskSchema);

const projectMilestoneSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  courseSlug: String, milestoneId: Number, label: String, date: String,
  done: { type: Boolean, default: false }
});
projectMilestoneSchema.index({ userId: 1, courseSlug: 1, milestoneId: 1 }, { unique: true });
const ProjectMilestone = mongoose.model('ProjectMilestone', projectMilestoneSchema);

const userAssessmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  courseSlug: String, assessmentId: Number, title: String,
  type: { type: String, enum: ['mcq', 'coding'] },
  module: String, duration: String, questions: Number,
  score: { type: Number, default: null },
  status: { type: String, enum: ['completed', 'available', 'locked'], default: 'locked' },
  date: { type: String, default: "" }
});
userAssessmentSchema.index({ userId: 1, courseSlug: 1, assessmentId: 1 }, { unique: true });
const UserAssessment = mongoose.model('UserAssessment', userAssessmentSchema);

// ==========================================
// ✅ COURSE CATALOG (from external file)
// ==========================================
const {
  COURSE_TITLES, COURSE_ICONS, TRAINING_MODULES,
  ASSIGNMENTS, ASSESSMENTS, PROJECT_MILESTONES, PROJECT_TASKS
} = require('./courseCatalog.cjs');

const getCourseTitle = (slug) => COURSE_TITLES[slug] || slug;

// ==========================================
// ✅ ONBOARD ENDPOINT — saves basic profile info
// ==========================================
app.post('/dashboard/onboard', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { phone, college, name } = req.body;

  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Check if already onboarded
    const existing = await UserProfile.findOne({ userId });
    if (existing && existing.phone && existing.college) {
      return res.status(400).json({ error: 'Already onboarded' });
    }
    
    if (name && name.trim() !== '') {
      user.name = name;
      await user.save();
    }

    // Create or update profile
    await UserProfile.findOneAndUpdate(
      { userId },
      {
        userId,
        name: user.name || 'Student',
        email: user.email,
        phone: phone || '',
        courses: [], // Courses are added via payment
        batch: 'Batch 2025',
        college: college || '',
        github: '',
        linkedin: '',
        bio: '',
        skills: [],
      },
      { upsert: true, new: true }
    );

    res.json({ message: 'Onboarding complete', courses: [] });
  } catch (err) {
    console.error('Onboarding error:', err);
    res.status(500).json({ error: 'Failed to complete onboarding' });
  }
});

// ==========================================
// ✅ DASHBOARD ENDPOINTS (all course-scoped)
// ==========================================

// GET STATS
app.get('/dashboard/stats', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const courseSlug = req.query.course || '';
  try {
    const modules = TRAINING_MODULES[courseSlug] || [];
    const totalLessons = modules.reduce((sum, m) => sum + m.lessons.length, 0) || 1;
    const completedLessonsCount = await LessonProgress.countDocuments({ userId, courseSlug, completed: true });
    const trainingProgress = Math.round((completedLessonsCount / totalLessons) * 100);

    // Count fully completed modules
    const completedProgress = await LessonProgress.find({ userId, courseSlug, completed: true });
    const completedIds = completedProgress.map(l => l.lessonId);
    let modulesCompleted = 0;
    for (const mod of modules) {
      if (mod.lessons.every(l => completedIds.includes(l.id))) modulesCompleted++;
    }

    const tasksPending = await UserAssignment.countDocuments({
      userId, courseSlug, status: { $in: ['pending', 'rejected'] }
    });

    const now = new Date();
    const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
    const attendanceThisMonth = await AttendanceRecord.countDocuments({
      userId, courseSlug, status: { $in: ['present', 'late'] },
      date: { $gte: monthStart }
    });

    const daysLeft = Math.max(0, 90 - await AttendanceRecord.countDocuments({ userId, courseSlug, status: { $in: ['present', 'late'] } }));

    let certificatesEarned = modulesCompleted;
    if (modulesCompleted === modules.length && modules.length > 0) certificatesEarned++;

    res.json({
      trainingProgress,
      modulesCompleted,
      totalModules: modules.length,
      tasksPending,
      attendanceThisMonth,
      internshipDaysLeft: daysLeft,
      certificatesEarned
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load stats" });
  }
});

// GET & PUT PROFILE (global, not per-course)
app.get('/dashboard/profile', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  try {
    const profile = await UserProfile.findOne({ userId });
    res.json(profile);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load profile" });
  }
});

app.put('/dashboard/profile', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { name, phone, college, github, linkedin, bio, skills, resumeBase64, resumeName } = req.body;
  try {
    const updated = await UserProfile.findOneAndUpdate(
      { userId },
      { name, phone, college, github, linkedin, bio, skills, resumeBase64, resumeName },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update profile" });
  }
});

// ==========================================
// ✅ PROFILE COMPLETION SYSTEM (TASK 1)
// ==========================================

app.get('/api/user/profile/completion-status', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  try {
    const profile = await UserProfile.findOne({ userId });
    
    // If profile doesn't exist, all required fields are missing.
    // Note: profilePhotoUrl and bio are omitted here as they are now optional.
    if (!profile) {
      return res.json({
        isComplete: false,
        missingFields: ['name', 'phone', 'college'],
        skippedAt: null
      });
    }

    // Required profile checklist fields
    const requiredFields = ['name', 'phone', 'college'];
    const missingFields = requiredFields.filter(field => {
      const val = profile[field];
      return !val || val.trim() === '';
    });

    const isComplete = missingFields.length === 0;

    // If complete, but we haven't marked it yet
    if (isComplete && !profile.profileCompletedAt) {
      profile.profileCompletedAt = new Date();
      await profile.save();
    }

    res.json({
      isComplete,
      missingFields,
      skippedAt: profile.profileSkippedAt
    });

  } catch (err) {
    console.error('Completion status error:', err);
    res.status(500).json({ error: "Failed to check completion status" });
  }
});

app.patch('/api/user/profile', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  try {
    const updateData = req.body;
    
    // Handle "Skip for now" logic if passed
    if (updateData.skip) {
      const profile = await UserProfile.findOneAndUpdate(
        { userId },
        { profileSkippedAt: new Date() },
        { new: true, upsert: true }
      );
      return res.json({ message: "Profile skipped", profile });
    }

    const updated = await UserProfile.findOneAndUpdate(
      { userId },
      { $set: updateData },
      { new: true, upsert: true }
    );
    res.json({ message: "Profile updated successfully", profile: updated });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: "Failed to save profile step" });
  }
});

// GET USER PAYMENT STATUS: Checks latest enrollment transaction details to verify portal access status
app.get('/api/user/payment-status', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const enrollment = await Enrollment.findOne({ email: user.email }).sort({ createdAt: -1 });
    if (!enrollment) {
      return res.json({ paymentStatus: "none" });
    }

    res.json({ paymentStatus: enrollment.paymentStatus || "pending" });
  } catch (err) {
    console.error("Payment status error:", err);
    res.status(500).json({ error: "Failed to fetch payment status" });
  }
});

// GET TRAINING & TOGGLE LESSONS
app.get('/dashboard/training', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const courseSlug = req.query.course || '';
  try {
    const completedProgress = await LessonProgress.find({ userId, courseSlug, completed: true });
    const completedIds = completedProgress.map(l => l.lessonId);

    const modules = TRAINING_MODULES[courseSlug] || [];
    let previousCompleted = true;
    const result = modules.map((mod) => {
      const lessonsWithStatus = mod.lessons.map(l => ({ ...l, completed: completedIds.includes(l.id) }));
      const done = lessonsWithStatus.filter(l => l.completed).length;
      let status = 'locked';
      if (previousCompleted) {
        status = (done === lessonsWithStatus.length) ? 'completed' : 'in-progress';
      }
      previousCompleted = (done === lessonsWithStatus.length);
      return { ...mod, status, lessons: lessonsWithStatus };
    });

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load training" });
  }
});

app.post('/dashboard/training/toggle-lesson', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { lessonId, courseSlug } = req.body;
  try {
    const existing = await LessonProgress.findOne({ userId, courseSlug, lessonId });
    if (existing) {
      await LessonProgress.deleteOne({ userId, courseSlug, lessonId });
      res.json({ completed: false });
    } else {
      await new LessonProgress({ userId, courseSlug, lessonId, completed: true }).save();
      res.json({ completed: true });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to toggle lesson" });
  }
});

// GET ATTENDANCE & MARK PRESENT
app.get('/dashboard/attendance', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const courseSlug = req.query.course || '';
  try {
    const list = await AttendanceRecord.find({ userId, courseSlug }).sort({ date: -1 });
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load attendance" });
  }
});

app.post('/dashboard/attendance/mark', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { courseSlug } = req.body;
  try {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];

    const existing = await AttendanceRecord.findOne({ userId, courseSlug, date: dateStr });
    if (existing) {
      return res.status(400).json({ error: "Attendance already marked for today" });
    }

    const hours = now.getHours();
    const minutes = now.getMinutes();
    const loginTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    let status = "present";
    if (hours > 9 || (hours === 9 && minutes > 15)) status = "late";

    const newRecord = new AttendanceRecord({
      userId, courseSlug, date: dateStr,
      login: loginTime, logout: "18:00", hours: "8h 0m", status
    });
    await newRecord.save();
    res.json({ message: "Attendance marked", record: newRecord });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to mark attendance" });
  }
});

// GET ASSIGNMENTS & SUBMIT
app.get('/dashboard/assignments', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const courseSlug = req.query.course || '';
  try {
    const list = await UserAssignment.find({ userId, courseSlug }).sort({ assignmentId: 1 });
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load assignments" });
  }
});

app.post('/dashboard/assignments/submit', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { assignmentId, courseSlug, submissionFile, submissionFileName } = req.body;
  try {
    const updated = await UserAssignment.findOneAndUpdate(
      { userId, courseSlug, assignmentId },
      { status: "submitted", submissionFile, submissionFileName, rejectionNote: "" },
      { new: true }
    );
    res.json({ message: "Assignment submitted", assignment: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to submit assignment" });
  }
});

// NOTIFICATIONS CRUD
app.get('/dashboard/notifications', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const courseSlug = req.query.course || '';
  try {
    const list = await UserNotification.find({ userId, courseSlug }).sort({ _id: -1 });
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load notifications" });
  }
});

app.post('/dashboard/notifications/:id/read', authMiddleware, async (req, res) => {
  try {
    await UserNotification.findOneAndUpdate({ userId: req.user.id, _id: req.params.id }, { read: true });
    res.json({ message: "Marked read" });
  } catch (err) {
    res.status(500).json({ error: "Failed" });
  }
});

app.post('/dashboard/notifications/read-all', authMiddleware, async (req, res) => {
  const courseSlug = req.query.course || req.body.courseSlug || '';
  try {
    await UserNotification.updateMany({ userId: req.user.id, courseSlug, read: false }, { read: true });
    res.json({ message: "All marked read" });
  } catch (err) {
    res.status(500).json({ error: "Failed" });
  }
});

app.delete('/dashboard/notifications/:id', authMiddleware, async (req, res) => {
  try {
    await UserNotification.findOneAndDelete({ userId: req.user.id, _id: req.params.id });
    res.json({ message: "Dismissed" });
  } catch (err) {
    res.status(500).json({ error: "Failed" });
  }
});

// ==========================================
// ✅ PROJECT ENDPOINTS (NEW)
// ==========================================
app.get('/dashboard/project', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const courseSlug = req.query.course || '';
  try {
    const tasks = await ProjectTask.find({ userId, courseSlug }).sort({ taskId: 1 });
    const milestones = await ProjectMilestone.find({ userId, courseSlug }).sort({ milestoneId: 1 });
    res.json({ tasks, milestones, courseTitle: getCourseTitle(courseSlug) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load project" });
  }
});

app.post('/dashboard/project/task/move', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { courseSlug, taskId, col } = req.body;
  try {
    await ProjectTask.findOneAndUpdate({ userId, courseSlug, taskId }, { col });
    res.json({ message: "Task moved" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to move task" });
  }
});

app.post('/dashboard/project/milestone/toggle', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { courseSlug, milestoneId } = req.body;
  try {
    const ms = await ProjectMilestone.findOne({ userId, courseSlug, milestoneId });
    if (ms) {
      ms.done = !ms.done;
      await ms.save();
    }
    res.json({ message: "Milestone toggled" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

// ==========================================
// ✅ ASSESSMENT ENDPOINTS (NEW)
// ==========================================
app.get('/dashboard/assessments', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const courseSlug = req.query.course || '';
  try {
    const list = await UserAssessment.find({ userId, courseSlug }).sort({ assessmentId: 1 });
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load assessments" });
  }
});

app.post('/dashboard/assessments/submit', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { courseSlug, assessmentId, score } = req.body;
  try {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    await UserAssessment.findOneAndUpdate(
      { userId, courseSlug, assessmentId },
      { score, status: 'completed', date: dateStr }
    );

    // Unlock next assessment sequentially
    const nextId = assessmentId + 1;
    const nextAssessment = await UserAssessment.findOne({ userId, courseSlug, assessmentId: nextId });
    if (nextAssessment && nextAssessment.status === 'locked') {
      nextAssessment.status = 'available';
      await nextAssessment.save();
    }

    res.json({ message: "Assessment submitted", score });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to submit assessment" });
  }
});

// ======================
// ✅ SERVER START
// ======================
app.listen(5000, () => {
  console.log('🚀 Server running on http://localhost:5000');
});