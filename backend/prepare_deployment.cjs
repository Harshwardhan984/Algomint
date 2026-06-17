const fs = require('fs');
const path = require('path');

// 1. Update Backend server.cjs
const serverFile = path.join(__dirname, 'server.cjs');
let serverContent = fs.readFileSync(serverFile, 'utf8');

const regex = /app\.listen\(5000,\s*\(\)\s*=>\s*\{/;
const newListen = `const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {`;
if(serverContent.match(regex)) {
  serverContent = serverContent.replace(regex, newListen);
  serverContent = serverContent.replace(/console\.log\('🚀 Server running on http:\/\/localhost:5000'\);/, "console.log(`🚀 Server running on port ${PORT}`);");
  fs.writeFileSync(serverFile, serverContent, 'utf8');
  console.log('Backend server.cjs configured for deployment.');
} else {
  console.log('Could not find app.listen block in server.cjs');
}

// 2. Update Frontend api.ts
const apiFile = path.join(__dirname, '..', 'algomint-ui', 'src', 'utils', 'api.ts');
let apiContent = fs.readFileSync(apiFile, 'utf8');

const apiRegex1 = /const url = endpoint\.startsWith\('http'\) \? endpoint : \`http:\/\/localhost:5000\$\{endpoint\.startsWith\('\/'\) \? '' : '\/'\}\$\{endpoint\}\`;/;
const newApi1 = `const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';\n  const url = endpoint.startsWith('http') ? endpoint : \`\${API_BASE}\${endpoint.startsWith('/') ? '' : '/'}\${endpoint}\`;`;

const apiRegex2 = /await fetch\('http:\/\/localhost:5000\/upload', \{/;
const newApi2 = `const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';\n  const response = await fetch(\`\${API_BASE}/upload\`, {`;

if (apiContent.match(apiRegex1) && apiContent.match(apiRegex2)) {
  apiContent = apiContent.replace(apiRegex1, newApi1);
  apiContent = apiContent.replace(apiRegex2, newApi2);
  fs.writeFileSync(apiFile, apiContent, 'utf8');
  console.log('Frontend api.ts configured for deployment.');
} else {
  console.log('Could not match patterns in api.ts');
}

// 3. Create Vercel config for Frontend
const vercelFile = path.join(__dirname, '..', 'algomint-ui', 'vercel.json');
const vercelConfig = {
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
};
fs.writeFileSync(vercelFile, JSON.stringify(vercelConfig, null, 2), 'utf8');
console.log('Created vercel.json for frontend React Router support.');
