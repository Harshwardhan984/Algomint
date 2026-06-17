const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'server.cjs');
let content = fs.readFileSync(file, 'utf8');

// 1. Add isAdmin to userSchema
const oldSchema = `  lastPasswordResetAt: { type: Date }\n});`;
const newSchema = `  lastPasswordResetAt: { type: Date },\n  isAdmin: { type: Boolean, default: false }\n});`;
if (content.includes(oldSchema)) {
  content = content.replace(oldSchema, newSchema);
} else {
  console.log("Could not find oldSchema. Trying regex.");
  content = content.replace(/lastPasswordResetAt:\s*\{\s*type:\s*Date\s*\}/, 'lastPasswordResetAt: { type: Date },\n  isAdmin: { type: Boolean, default: false }');
}

// 2. Define adminMiddleware and update routes
const oldEnrollmentsGet = `app.get('/enrollments', async (_req, res) => {`;
const newEnrollmentsGet = `// ======================
// ✅ ADMIN MIDDLEWARE
// ======================
const adminMiddleware = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.isAdmin) {
      return res.status(403).json({ error: "Access Denied: Administrator privileges required." });
    }
    next();
  } catch (err) {
    res.status(500).json({ error: "Server error during authorization" });
  }
};

app.get('/enrollments', authMiddleware, adminMiddleware, async (_req, res) => {`;

content = content.replace(oldEnrollmentsGet, newEnrollmentsGet);

const oldCsvGet = `app.get('/enrollments.csv', (_req, res) => {`;
const newCsvGet = `app.get('/enrollments.csv', authMiddleware, adminMiddleware, (_req, res) => {`;
content = content.replace(oldCsvGet, newCsvGet);

fs.writeFileSync(file, content, 'utf8');
console.log('Successfully implemented Admin RBAC.');
