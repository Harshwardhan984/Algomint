const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'server.cjs');
let content = fs.readFileSync(file, 'utf8');

const badCode = `if (!fs.existsSync(FILE)) {
  fs.writeFileSync(
app.post('/enroll', authMiddleware, async (req, res) => {`;

const fixedCode = `if (!fs.existsSync(FILE)) {
  fs.writeFileSync(
    FILE,
    'Date,Time,Name,Email,Phone,Course,Message,AbilitySupport,Acknowledged,Amount,PaymentStatus\\n'
  );
}

const safe = (str) => {
  let s = String(str || '');
  // Remove line breaks to prevent multi-line injection and formatting bypasses
  s = s.replace(/[\\r\\n]/g, ' ');
  // Check for formula injection triggers (even if padded with spaces)
  if (/^[=+\\-@\\t]/.test(s.trimStart())) {
    s = "'" + s;
  }
  return \`"\${s.replace(/"/g, '""')}"\`;
};

// ======================
// ✅ PROTECTED ENROLL API
// ======================
app.post('/enroll', authMiddleware, async (req, res) => {`;

content = content.replace(badCode, fixedCode);
fs.writeFileSync(file, content, 'utf8');
console.log('Fixed CSV safe function.');
