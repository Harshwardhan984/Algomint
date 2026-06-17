const fs = require('fs');
const path = require('path');

// 1. Update DashboardHome.tsx
const dashFile = path.join(__dirname, '..', 'algomint-ui', 'src', 'dashboard', 'DashboardHome.tsx');
let dashContent = fs.readFileSync(dashFile, 'utf8');
const quickActionRegex = /\{\s*label:\s*'Mark Attendance',\s*section:\s*'attendance',\s*icon:\s*'✅'\s*\},/;
dashContent = dashContent.replace(quickActionRegex, '');
fs.writeFileSync(dashFile, dashContent, 'utf8');
console.log('Removed Mark Attendance from DashboardHome');

// 2. Inject API into server.cjs
const serverFile = path.join(__dirname, 'server.cjs');
let serverContent = fs.readFileSync(serverFile, 'utf8');

const attendanceApi = `
// ==========================================
// ✅ ADMIN ATTENDANCE API
// ==========================================
app.post('/api/admin/attendance', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { userId, courseSlug, date, login, logout, hours, status } = req.body;
    if (!userId || !courseSlug || !date || !status) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    
    // Upsert the attendance record
    const record = await AttendanceRecord.findOneAndUpdate(
      { userId, courseSlug, date },
      { userId, courseSlug, date, login: login || "", logout: logout || "", hours: hours || "8", status },
      { upsert: true, new: true }
    );
    res.json({ message: "Attendance logged successfully", record });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to log attendance" });
  }
});
`;

const listenIndex = serverContent.indexOf('app.listen(5000,');
if (listenIndex !== -1 && !serverContent.includes('/api/admin/attendance')) {
  serverContent = serverContent.slice(0, listenIndex) + attendanceApi + serverContent.slice(listenIndex);
  fs.writeFileSync(serverFile, serverContent, 'utf8');
  console.log('Successfully injected admin attendance API into server.cjs');
} else {
  console.log('API injection skipped or already exists');
}
