const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'server.cjs');
let content = fs.readFileSync(file, 'utf8');

const badCode = `const Otp = mongoose.model('Otp', otpSchema);

const cookieParser = require('cookie-parser');
const multer = require('multer');
const { v2: cloudinary } = require('cloudinary');
const { CloudinaryStorage } = require('multer-storage-cloudinary');

const Otp = mongoose.model('Otp', otpSchema);

const cookieParser = require('cookie-parser');
const multer = require('multer');
const { v2: cloudinary } = require('cloudinary');
const { CloudinaryStorage } = require('multer-storage-cloudinary');`;

const goodCode = `const Otp = mongoose.model('Otp', otpSchema);

const cookieParser = require('cookie-parser');
const multer = require('multer');
const { v2: cloudinary } = require('cloudinary');
const { CloudinaryStorage } = require('multer-storage-cloudinary');`;

content = content.replace(badCode, goodCode);

fs.writeFileSync(file, content, 'utf8');
console.log('Fixed duplicated imports in server.cjs');
