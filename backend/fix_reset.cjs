const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'server.cjs');
let content = fs.readFileSync(file, 'utf8');

const oldSendResetCheck = `  const cached = otpCache.get(email);
  if (cached && Date.now() - cached.createdAt < 30000) {`;

const newSendResetCheck = `  const cached = await Otp.findOne({ email });
  if (cached && Date.now() - cached.createdAt.getTime() < 30000) {`;
  
if (content.indexOf(oldSendResetCheck) === -1) {
  console.log('Could not find oldSendResetCheck!');
} else {
  content = content.replace(oldSendResetCheck, newSendResetCheck);
}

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
  
if (content.indexOf(oldResetCheck) === -1) {
  console.log('Could not find oldResetCheck!');
} else {
  content = content.replace(oldResetCheck, newResetCheck);
}

fs.writeFileSync(file, content, 'utf8');
console.log('Fixed OTP logic in reset password endpoints.');
