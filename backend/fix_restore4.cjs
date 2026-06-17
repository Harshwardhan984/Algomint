const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'server.cjs');
let content = fs.readFileSync(file, 'utf8');

const regex = /(paymentStatus.*?createdAt.*?\}\);)\s*\}\s*const emailRegex/s;

const restoredPart = `$1
const Enrollment = mongoose.model('Enrollment', enrollmentSchema);

// ======================
// ✅ CSV INIT
// ======================
if (!fs.existsSync(FILE)) {
  fs.writeFileSync(FILE, "Date,Time,Name,Email,Phone,Course,Message,AbilitySupport,Acknowledged\\n");
}

// ======================
// ✅ ENROLL (WITH AUTH)
// ======================
app.post('/enroll', authMiddleware, async (req, res) => {
  const { name, email, phone, course, message, abilitySupport, acknowledged } = req.body;

  if (!name || !email || !phone || !course || !Array.isArray(course) || course.length === 0) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  const emailRegex`;

if (regex.test(content)) {
  content = content.replace(regex, restoredPart);
  fs.writeFileSync(file, content, 'utf8');
  console.log('Restored using Regex!');
} else {
  console.log('Failed to match Regex');
}
