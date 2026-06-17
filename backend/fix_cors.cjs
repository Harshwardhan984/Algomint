const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'server.cjs');
let content = fs.readFileSync(file, 'utf8');

const badCORS = `app.use(cors({ origin: 'http://localhost:5173', credentials: true }));`;

const goodCORS = `const allowedOrigins = [
  'http://localhost:5173',
  process.env.FRONTEND_URL // Configure this in your production .env
].filter(Boolean);

app.use(cors({ 
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }, 
  credentials: true 
}));

// ======================
// ✅ CSRF PROTECTION
// ======================
app.use((req, res, next) => {
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
    const origin = req.headers.origin || req.headers.referer;
    if (!origin) {
      return res.status(403).json({ error: "CSRF Protection: Missing Origin header" });
    }
    
    // Check if the origin matches any of the allowed origins
    const isValidOrigin = allowedOrigins.some(allowed => origin.startsWith(allowed));
    if (!isValidOrigin) {
      return res.status(403).json({ error: "CSRF Protection: Invalid Origin" });
    }
  }
  next();
});`;

content = content.replace(badCORS, goodCORS);

fs.writeFileSync(file, content, 'utf8');
console.log('Successfully implemented dynamic CORS and CSRF Protection!');
