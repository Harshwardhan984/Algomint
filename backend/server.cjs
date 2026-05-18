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

const express = require('express');
const fs = require('fs');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' })); // allow base64 screenshot payloads up to ~7.5 MB decoded

const FILE = path.join(__dirname, 'enrollments.csv');
// TODO: move JWT_SECRET to an environment variable before production deployment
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

  res.json({ token, name: user.name, email: user.email });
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

    await new Enrollment({
      name, email, phone, course, message,
      abilitySupport, acknowledged,
      amount, paymentScreenshot,
      paymentStatus: 'pending'
    }).save();

    const courseStr = Array.isArray(course) ? course.join(', ') : course;
    const newRow = `${safe(now.toLocaleDateString())},${safe(now.toLocaleTimeString())},${safe(name)},${safe(email)},${safe(phone)},${safe(courseStr)},${safe(message)},${safe(abilitySupport)},${safe(acknowledged)},${safe(amount)},pending\n`;
    fs.appendFileSync(FILE, newRow);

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
// ✅ DASHBOARD SCHEMAS
// ==========================================
const userProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true },
  name: String,
  email: String,
  phone: { type: String, default: "" },
  course: { type: String, default: "" },
  batch: { type: String, default: "" },
  college: { type: String, default: "" },
  github: { type: String, default: "" },
  linkedin: { type: String, default: "" },
  bio: { type: String, default: "" },
  skills: { type: [String], default: [] },
  resumeBase64: { type: String, default: "" },
  resumeName: { type: String, default: "" }
});
const UserProfile = mongoose.model('UserProfile', userProfileSchema);

const attendanceRecordSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date: String,
  login: String,
  logout: String,
  hours: String,
  status: { type: String, enum: ['present', 'absent', 'late'] }
});
attendanceRecordSchema.index({ userId: 1, date: 1 }, { unique: true });
const AttendanceRecord = mongoose.model('AttendanceRecord', attendanceRecordSchema);

const lessonProgressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lessonId: Number,
  completed: { type: Boolean, default: false }
});
lessonProgressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });
const LessonProgress = mongoose.model('LessonProgress', lessonProgressSchema);

const userAssignmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignmentId: Number,
  title: String,
  module: String,
  due: String,
  status: { type: String, enum: ['pending', 'submitted', 'reviewed', 'rejected'], default: 'pending' },
  description: String,
  submissionFile: { type: String, default: "" },
  submissionFileName: { type: String, default: "" },
  rejectionNote: { type: String, default: "" }
});
userAssignmentSchema.index({ userId: 1, assignmentId: 1 }, { unique: true });
const UserAssignment = mongoose.model('UserAssignment', userAssignmentSchema);

const userNotificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: { type: String, enum: ["assignment", "assessment", "announcement", "certificate", "attendance", "message"] },
  title: String,
  body: String,
  time: String,
  read: { type: Boolean, default: false }
});
const UserNotification = mongoose.model('UserNotification', userNotificationSchema);

// ==========================================
// ✅ AUTO-SEEDING FUNCTION
// ==========================================
const seedUserData = async (userId, userEmail, userName) => {
  try {
    const enrollment = await Enrollment.findOne({ email: userEmail });
    let phone = enrollment ? enrollment.phone : "";
    let courseStr = "Full Stack Java Development";
    if (enrollment && enrollment.course && enrollment.course.length > 0) {
      const slug = enrollment.course[0];
      if (slug === 'python') courseStr = "Python Programming";
      else if (slug === 'dsa-cpp') courseStr = "DSA with C++";
      else if (slug === 'full-stack') courseStr = "Full Stack Web Development";
    }

    await new UserProfile({
      userId,
      name: userName || "Student",
      email: userEmail,
      phone,
      course: courseStr,
      batch: "Batch 2025 — July",
      college: enrollment ? enrollment.message || "" : "PICT, Pune",
      github: "github.com/student",
      linkedin: "linkedin.com/in/student",
      bio: `Passionate developer working on building scalable applications and mastering key tools. Enrolled in the AlgoMint ${courseStr} course.`,
      skills: ["HTML", "CSS", "JavaScript", "Git"],
      resumeBase64: "",
      resumeName: ""
    }).save();

    const attendanceMock = [
      { date: "2025-07-14", login: "09:02", logout: "18:05", hours: "9h 3m", status: "present" },
      { date: "2025-07-13", login: "09:45", logout: "17:30", hours: "7h 45m", status: "late" },
      { date: "2025-07-12", login: "—", logout: "—", hours: "—", status: "absent" },
      { date: "2025-07-11", login: "09:00", logout: "18:00", hours: "9h 0m", status: "present" },
      { date: "2025-07-10", login: "09:05", logout: "18:10", hours: "9h 5m", status: "present" },
      { date: "2025-07-09", login: "09:01", logout: "17:58", hours: "8h 57m", status: "present" },
      { date: "2025-07-08", login: "10:15", logout: "17:00", hours: "6h 45m", status: "late" },
      { date: "2025-07-07", login: "09:00", logout: "18:00", hours: "9h 0m", status: "present" },
      { date: "2025-07-04", login: "—", logout: "—", hours: "—", status: "absent" },
      { date: "2025-07-03", login: "09:00", logout: "18:00", hours: "9h 0m", status: "present" },
    ];
    await AttendanceRecord.insertMany(attendanceMock.map(item => ({ ...item, userId })));

    const completedLessons = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    await LessonProgress.insertMany(completedLessons.map(lessonId => ({ userId, lessonId, completed: true })));

    const assignmentsMock = [
      {
        assignmentId: 1,
        title: "Build a REST API with Spring Boot",
        module: "Spring Boot",
        due: "2025-07-20",
        status: "pending",
        description: "Create a full CRUD REST API with proper error handling and Swagger documentation.",
      },
      {
        assignmentId: 2,
        title: "Java OOP Mini-Project",
        module: "Java Basics",
        due: "2025-07-10",
        status: "reviewed",
        description: "Demonstrate inheritance, polymorphism, and encapsulation through a library management system.",
      },
      {
        assignmentId: 3,
        title: "REST Client using HttpClient",
        module: "APIs & REST",
        due: "2025-07-15",
        status: "submitted",
        description: "Consume a public API and display formatted JSON results in the console.",
      },
      {
        assignmentId: 4,
        title: "Spring Security Implementation",
        module: "Spring Boot",
        due: "2025-07-25",
        status: "rejected",
        description: "Add JWT-based authentication to your existing Spring Boot project.",
        rejectionNote: "Please revisit the requirements and resubmit with improvements."
      },
      {
        assignmentId: 5,
        title: "Database Schema Design",
        module: "Databases & JPA",
        due: "2025-07-30",
        status: "pending",
        description: "Design normalized schema for an e-commerce platform with ER diagram.",
      },
    ];
    await UserAssignment.insertMany(assignmentsMock.map(item => ({ ...item, userId })));

    const notificationsMock = [
      {
        type: "announcement", read: false,
        title: "Session Tomorrow",
        body: "Tech lead session at 10:30 AM — Microservices Architecture. Mandatory attendance.",
        time: "2h ago",
      },
      {
        type: "assignment", read: false,
        title: "Assignment Due Soon",
        body: "Build a REST API with Spring Boot — due in 2 days (July 20).",
        time: "5h ago",
      },
      {
        type: "assessment", read: false,
        title: "New Test Available",
        body: "Spring Boot MCQ is now available. 25 questions · 25 minutes.",
        time: "6h ago",
      },
      {
        type: "certificate", read: true,
        title: "Certificate Earned 🎉",
        body: "You've earned the REST API Development certificate from AlgoMint.",
        time: "1d ago",
      },
      {
        type: "attendance", read: true,
        title: "Attendance Reminder",
        body: "You haven't marked today's attendance yet. Don't forget!",
        time: "1d ago",
      },
      {
        type: "message", read: true,
        title: "Mentor Replied",
        body: "Mr. Rajesh Sharma replied to your question about Spring Security.",
        time: "2d ago",
      },
      {
        type: "assignment", read: true,
        title: "Assignment Reviewed",
        body: "Your Java OOP Mini-Project has been reviewed. Score: 80%.",
        time: "3d ago",
      },
    ];
    await UserNotification.insertMany(notificationsMock.map(item => ({ ...item, userId })));
  } catch (err) {
    console.error("Auto seeding error:", err);
  }
};

const ensureProfileSeeded = async (userId) => {
  const profile = await UserProfile.findOne({ userId });
  if (!profile) {
    const user = await User.findById(userId);
    if (user) {
      await seedUserData(userId, user.email, user.name);
    }
  }
};

// ==========================================
// ✅ DASHBOARD ENDPOINTS
// ==========================================

// GET STATS
app.get('/dashboard/stats', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  try {
    await ensureProfileSeeded(userId);

    const totalLessons = 20;
    const completedLessonsCount = await LessonProgress.countDocuments({ userId, completed: true });
    const trainingProgress = Math.round((completedLessonsCount / totalLessons) * 100);

    const m1Lessons = [1, 2, 3, 4, 5];
    const m2Lessons = [6, 7, 8, 9, 10];
    const m3Lessons = [11, 12, 13, 14, 15, 16];
    const m4Lessons = [17, 18, 19, 20];

    const completedProgress = await LessonProgress.find({ userId, completed: true });
    const completedLessonIds = completedProgress.map(l => l.lessonId);

    let modulesCompleted = 0;
    if (m1Lessons.every(id => completedLessonIds.includes(id))) modulesCompleted++;
    if (m2Lessons.every(id => completedLessonIds.includes(id))) modulesCompleted++;
    if (m3Lessons.every(id => completedLessonIds.includes(id))) modulesCompleted++;
    if (m4Lessons.every(id => completedLessonIds.includes(id))) modulesCompleted++;

    const tasksPending = await UserAssignment.countDocuments({
      userId,
      status: { $in: ['pending', 'rejected'] }
    });

    const attendanceThisMonth = await AttendanceRecord.countDocuments({
      userId,
      status: { $in: ['present', 'late'] }
    });

    const daysLeft = Math.max(0, 90 - attendanceThisMonth);

    let certificatesEarned = modulesCompleted;
    if (modulesCompleted === 4 && attendanceThisMonth >= 30) {
      certificatesEarned++;
    }

    res.json({
      trainingProgress,
      modulesCompleted,
      totalModules: 4,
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

// GET & PUT PROFILE
app.get('/dashboard/profile', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  try {
    await ensureProfileSeeded(userId);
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
    await ensureProfileSeeded(userId);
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

// GET TRAINING & TOGGLE LESSONS
app.get('/dashboard/training', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  try {
    await ensureProfileSeeded(userId);

    const completedProgress = await LessonProgress.find({ userId, completed: true });
    const userCompletedLessonIds = completedProgress.map(l => l.lessonId);

    const defaultModules = [
      {
        id: 1,
        title: "Java Basics",
        lessons: [
          { id: 1, title: "Introduction to Java", type: "video", duration: "18 min" },
          { id: 2, title: "Variables & Data Types", type: "video", duration: "22 min" },
          { id: 3, title: "Java Basics Notes", type: "pdf" },
          { id: 4, title: "Hello World Practice", type: "code" },
          { id: 5, title: "Module 1 Quiz", type: "quiz" },
        ],
      },
      {
        id: 2,
        title: "APIs & REST",
        lessons: [
          { id: 6, title: "What is an API?", type: "video", duration: "15 min" },
          { id: 7, title: "REST Architecture", type: "video", duration: "28 min" },
          { id: 8, title: "REST API Cheat Sheet", type: "pdf" },
          { id: 9, title: "Build a REST Client", type: "code" },
          { id: 10, title: "API Quiz", type: "quiz" },
        ],
      },
      {
        id: 3,
        title: "Spring Boot",
        lessons: [
          { id: 11, title: "Spring Boot Introduction", type: "video", duration: "32 min" },
          { id: 12, title: "Dependency Injection", type: "video", duration: "25 min" },
          { id: 13, title: "Spring Boot Notes", type: "pdf" },
          { id: 14, title: "Build a CRUD App", type: "code" },
          { id: 15, title: "Assignment: REST API", type: "assignment" },
          { id: 16, title: "Spring Boot Quiz", type: "quiz" },
        ],
      },
      {
        id: 4,
        title: "Databases & JPA",
        lessons: [
          { id: 17, title: "SQL Foundations", type: "video", duration: "20 min" },
          { id: 18, title: "JPA & Hibernate", type: "video", duration: "35 min" },
          { id: 19, title: "Database Design Notes", type: "pdf" },
          { id: 20, title: "Module 4 Quiz", type: "quiz" },
        ],
      },
    ];

    let previousCompleted = true;
    const modulesWithStatus = defaultModules.map((mod) => {
      const lessonsWithStatus = mod.lessons.map(lesson => ({
        ...lesson,
        completed: userCompletedLessonIds.includes(lesson.id)
      }));

      const completedCount = lessonsWithStatus.filter(l => l.completed).length;
      const totalCount = lessonsWithStatus.length;

      let status = "locked";
      if (previousCompleted) {
        if (completedCount === totalCount) {
          status = "completed";
        } else {
          status = "in-progress";
        }
      }

      previousCompleted = (completedCount === totalCount);

      return {
        ...mod,
        status,
        lessons: lessonsWithStatus
      };
    });

    res.json(modulesWithStatus);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load training" });
  }
});

app.post('/dashboard/training/toggle-lesson', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { lessonId } = req.body;
  try {
    await ensureProfileSeeded(userId);

    const existing = await LessonProgress.findOne({ userId, lessonId });
    if (existing) {
      await LessonProgress.deleteOne({ userId, lessonId });
      res.json({ completed: false });
    } else {
      await new LessonProgress({ userId, lessonId, completed: true }).save();
      res.json({ completed: true });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to toggle lesson progress" });
  }
});

// GET ATTENDANCE & MARK PRESENT
app.get('/dashboard/attendance', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  try {
    await ensureProfileSeeded(userId);
    const list = await AttendanceRecord.find({ userId }).sort({ date: -1 });
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load attendance" });
  }
});

app.post('/dashboard/attendance/mark', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  try {
    await ensureProfileSeeded(userId);
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];

    const existing = await AttendanceRecord.findOne({ userId, date: dateStr });
    if (existing) {
      return res.status(400).json({ error: "Attendance already marked for today" });
    }

    const hours = now.getHours();
    const minutes = now.getMinutes();
    const loginTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

    let status = "present";
    if (hours > 9 || (hours === 9 && minutes > 15)) {
      status = "late";
    }

    const newRecord = new AttendanceRecord({
      userId,
      date: dateStr,
      login: loginTime,
      logout: "18:00",
      hours: "8h 0m",
      status
    });

    await newRecord.save();
    res.json({ message: "Attendance marked successfully", record: newRecord });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to mark attendance" });
  }
});

// GET ASSIGNMENTS & SUBMIT
app.get('/dashboard/assignments', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  try {
    await ensureProfileSeeded(userId);
    const list = await UserAssignment.find({ userId }).sort({ assignmentId: 1 });
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load assignments" });
  }
});

app.post('/dashboard/assignments/submit', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { assignmentId, submissionFile, submissionFileName } = req.body;
  try {
    await ensureProfileSeeded(userId);

    const updated = await UserAssignment.findOneAndUpdate(
      { userId, assignmentId },
      {
        status: "submitted",
        submissionFile,
        submissionFileName,
        rejectionNote: ""
      },
      { new: true }
    );

    res.json({ message: "Assignment submitted successfully", assignment: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to submit assignment" });
  }
});

// GET NOTIFICATIONS & CRUD OPERATIONS
app.get('/dashboard/notifications', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  try {
    await ensureProfileSeeded(userId);
    const list = await UserNotification.find({ userId }).sort({ _id: -1 });
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load notifications" });
  }
});

app.post('/dashboard/notifications/:id/read', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const notifId = req.params.id;
  try {
    await UserNotification.findOneAndUpdate({ userId, _id: notifId }, { read: true });
    res.json({ message: "Notification marked read" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to mark read" });
  }
});

app.post('/dashboard/notifications/read-all', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  try {
    await UserNotification.updateMany({ userId, read: false }, { read: true });
    res.json({ message: "All notifications marked read" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to mark all read" });
  }
});

app.delete('/dashboard/notifications/:id', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const notifId = req.params.id;
  try {
    await UserNotification.findOneAndDelete({ userId, _id: notifId });
    res.json({ message: "Notification dismissed" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to dismiss notification" });
  }
});

// ======================
// ✅ SERVER START
// ======================
app.listen(5000, () => {
  console.log('🚀 Server running on http://localhost:5000');
});