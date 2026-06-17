const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'server.cjs');
let content = fs.readFileSync(file, 'utf8');

// Replace otpCache.get with Otp.findOne
content = content.replace(/const cached = otpCache\.get\(email\);/g, 'const cached = await Otp.findOne({ email });');

// Replace cached.createdAt < 30000 with cached.createdAt.getTime() < 30000
content = content.replace(/Date\.now\(\) - cached\.createdAt < 30000/g, 'Date.now() - cached.createdAt.getTime() < 30000');

// Replace cached.expiresAt with cached.createdAt.getTime() > 5 * 60 * 1000
content = content.replace(/Date\.now\(\) > cached\.expiresAt/g, 'Date.now() - cached.createdAt.getTime() > 5 * 60 * 1000');

// Replace otpCache.delete(email) with await Otp.deleteOne({ email })
content = content.replace(/otpCache\.delete\(email\);/g, 'await Otp.deleteOne({ email });');

// Since we replaced the attempt increment, we need to save the model.
// Find: 
// if (cached.otp !== otp) {
//   cached.attempts = (cached.attempts || 0) + 1;
//   if (cached.attempts >= 5) {
//     await Otp.deleteOne({ email });
//     return res.status(400).json({ error: "Too many failed attempts. Please request a new OTP." });
//   }
//   return res.status(400).json({ error: "Invalid OTP" });
// }
// We need to add `await cached.save();` before the return Invalid OTP.
const attemptBlock = `    if (cached.attempts >= 5) {
      await Otp.deleteOne({ email });
      return res.status(400).json({ error: "Too many failed attempts. Please request a new OTP." });
    }
    return res.status(400).json({ error: "Invalid OTP" });`;

const newAttemptBlock = `    if (cached.attempts >= 5) {
      await Otp.deleteOne({ email });
      return res.status(400).json({ error: "Too many failed attempts. Please request a new OTP." });
    }
    await cached.save();
    return res.status(400).json({ error: "Invalid OTP" });`;

content = content.replace(new RegExp(attemptBlock.replace(/[.*+?^$\{key\}\(\)|\[\]\\]/g, '\\$&'), 'g'), newAttemptBlock);

fs.writeFileSync(file, content, 'utf8');
console.log('Fixed OTP logic robustly with regex.');
