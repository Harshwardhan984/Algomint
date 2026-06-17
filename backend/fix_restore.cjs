const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'server.cjs');
let content = fs.readFileSync(file, 'utf8');

const brokenBlock = `  createdAt: { type: Date, default: Date.now }
});
  }

  const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;`;

const restoredBlock = `  createdAt: { type: Date, default: Date.now }
});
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

  const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;`;

if (content.includes(brokenBlock)) {
  content = content.replace(brokenBlock, restoredBlock);
  fs.writeFileSync(file, content, 'utf8');
  console.log('Restored the broken Enrollment schema and enroll endpoint!');
} else {
  console.log('Could not find the exact broken block string.');
}
