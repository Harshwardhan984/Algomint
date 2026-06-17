const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'server.cjs');
let content = fs.readFileSync(file, 'utf8');

const oldAllowed = `const allowedOrigins = [
  'http://localhost:5173',
  process.env.FRONTEND_URL // Configure this in your production .env
].filter(Boolean);`;

const newAllowed = `const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  process.env.FRONTEND_URL // Configure this in your production .env
].filter(Boolean);`;

if (content.includes(oldAllowed)) {
  content = content.replace(oldAllowed, newAllowed);
  fs.writeFileSync(file, content, 'utf8');
  console.log('Added multiple localhost variations to allowedOrigins.');
} else {
  console.log('Could not find the allowedOrigins array to modify.');
}
