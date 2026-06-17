const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'server.cjs');
let content = fs.readFileSync(file, 'utf8');

const anchor1 = "  paymentStatus: { type: String, default: 'pending' },\\n  createdAt: { type: Date, default: Date.now }\\n});";
const anchor2 = "  const emailRegex = /^[^\\\\s@]+@[^\\\\s@]+\\\\.[^\\\\s@]+$/;";

const startIdx = content.indexOf(anchor1);
const endIdx = content.indexOf(anchor2);

if (startIdx !== -1 && endIdx !== -1) {
  const badPart = content.substring(startIdx + anchor1.length, endIdx);
  
  const restoredPart = `
const Enrollment = mongoose.model('Enrollment', enrollmentSchema);

// ======================
// ✅ CSV INIT
// ======================
if (!fs.existsSync(FILE)) {
  fs.writeFileSync(FILE, "Date,Time,Name,Email,Phone,Course,Message,AbilitySupport,Acknowledged\\\\n");
}

// ======================
// ✅ ENROLL (WITH AUTH)
// ======================
app.post('/enroll', authMiddleware, async (req, res) => {
  const { name, email, phone, course, message, abilitySupport, acknowledged } = req.body;

  if (!name || !email || !phone || !course || !Array.isArray(course) || course.length === 0) {
    return res.status(400).json({ error: 'Missing fields' });
  }

`;

  const newContent = content.substring(0, startIdx + anchor1.length) + restoredPart + content.substring(endIdx);
  fs.writeFileSync(file, newContent, 'utf8');
  console.log('Restored surgically!');
} else {
  console.log('Failed to find anchors', startIdx, endIdx);
}
