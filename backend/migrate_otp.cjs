const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'server.cjs');
let content = fs.readFileSync(file, 'utf8');

// 1. Replace Map with Schema
const mapCode = `const otpCache = new Map();`;
const schemaCode = `const otpSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  otp: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now, expires: 300 }
});
const Otp = mongoose.model('Otp', otpSchema);`;
content = content.replace(mapCode, schemaCode);

// 2. Refactor /send-signup-otp and /send-reset-otp cache checks
// There are two identical blocks:
const oldSendCheck = `  const cached = otpCache.get(email);
  if (cached && Date.now() - cached.createdAt < 30000) {`;

const newSendCheck = `  const cached = await Otp.findOne({ email });
  if (cached && Date.now() - cached.createdAt.getTime() < 30000) {`;
content = content.replace(new RegExp(oldSendCheck.replace(/[.*+?^$\{key\}\(\)|\[\]\\]/g, '\\$&'), 'g'), newSendCheck);

const oldSendSet = `otpCache.set(email, { otp, createdAt: Date.now(), expiresAt: Date.now() + 5 * 60 * 1000 });`;
const newSendSet = `await Otp.findOneAndUpdate({ email }, { otp, attempts: 0, createdAt: new Date() }, { upsert: true, new: true });`;
content = content.replace(new RegExp(oldSendSet.replace(/[.*+?^$\{key\}\(\)|\[\]\\]/g, '\\$&'), 'g'), newSendSet);

// 3. Refactor /signup and /reset-password
const oldVerifyCheck = `  const cached = otpCache.get(email);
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

const newVerifyCheck = `  const cached = await Otp.findOne({ email });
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
content = content.replace(new RegExp(oldVerifyCheck.replace(/[.*+?^$\{key\}\(\)|\[\]\\]/g, '\\$&'), 'g'), newVerifyCheck);

fs.writeFileSync(file, content, 'utf8');
console.log('OTP Migration applied successfully.');
