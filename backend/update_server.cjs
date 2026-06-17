const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'server.cjs');
let content = fs.readFileSync(file, 'utf8');

// paymentScreenshot -> paymentScreenshotUrl
content = content.replace(/paymentScreenshot: String,/g, 'paymentScreenshotUrl: String,');
content = content.replace(/amount,\s*paymentScreenshot/g, 'amount, paymentScreenshotUrl');
content = content.replace(/if \(!paymentScreenshot\)/g, 'if (!paymentScreenshotUrl)');
content = content.replace(/error: 'Payment screenshot is required'/g, "error: 'Payment screenshot URL is required'");

// resumeBase64 -> resumeUrl
content = content.replace(/resumeBase64: \{ type: String, default: "" \},/g, 'resumeUrl: { type: String, default: "" },');
content = content.replace(/skills,\s*resumeBase64,\s*resumeName/g, 'skills, resumeUrl, resumeName');

// submissionFile -> submissionUrl
content = content.replace(/submissionFile: \{ type: String, default: "" \},/g, 'submissionUrl: { type: String, default: "" },');
content = content.replace(/courseSlug,\s*submissionFile,\s*submissionFileName/g, 'courseSlug, submissionUrl, submissionFileName');
content = content.replace(/status: "submitted",\s*submissionFile,\s*submissionFileName/g, 'status: "submitted", submissionUrl, submissionFileName');

fs.writeFileSync(file, content, 'utf8');
console.log('server.cjs updated');
