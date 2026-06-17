const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

function walk(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    const dirPath = path.join(dir, f);
    const isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walk(dirPath, callback) : callback(path.join(dir, f));
  });
}

walk(srcDir, (filePath) => {
  if (!filePath.endsWith('.tsx') && !filePath.endsWith('.ts')) return;
  if (filePath.includes('api.ts')) return;

  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // Replace fetch("http://localhost:5000/...") with apiFetch("/...")
  content = content.replace(/fetch\(`?http:\/\/localhost:5000([^`'"]+)`?/g, 'apiFetch(`$1`');
  content = content.replace(/fetch\("http:\/\/localhost:5000([^"]+)"/g, 'apiFetch("$1"');
  content = content.replace(/fetch\('http:\/\/localhost:5000([^']+)'/g, "apiFetch('$1'");

  // Remove { headers: { Authorization: token } } patterns (simplified)
  content = content.replace(/,\s*\{\s*headers:\s*\{\s*Authorization:\s*token\s*\}\s*\}/g, '');
  
  if (content !== originalContent) {
    // Add import statement
    const relativePath = path.relative(path.dirname(filePath), path.join(srcDir, 'utils', 'api'));
    let importPath = relativePath.replace(/\\/g, '/');
    if (!importPath.startsWith('.')) importPath = './' + importPath;
    
    // Add extensionless import
    if (importPath.endsWith('.ts')) importPath = importPath.slice(0, -3);

    const importStmt = `import { apiFetch } from '${importPath}';\n`;
    content = importStmt + content;

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${filePath}`);
  }
});
