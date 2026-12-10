const fs = require('fs');
const path = require('path');
const root = __dirname;
const htmlPath = path.join(root, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');

const match = html.match(/(<script id="companion-embedded" type="text\/plain">)([\s\S]*?)(<\/script>)/);
if (!match) {
  console.error('ERROR: companion-embedded not found');
  process.exit(1);
}

let decoded = Buffer.from(match[2].trim(), 'base64').toString('utf8');

// Inspect occurrences of \\n or similar escape issues in prompt building
console.log('Searching for \\\\n in decoded text...');
const matches = [...decoded.matchAll(/[\s\S]{0,40}\\\\n[\s\S]{0,40}/g)];
matches.forEach((m, i) => {
  console.log(`[${i}]`, JSON.stringify(m[0]));
});

// Fix double-escaped \\n in prompt strings, e.g., ".\n" or similar
// Let's replace '\\n' with '\n' where it's part of prompt generation strings
let fixed = decoded.replace(/\\\\n/g, '\n');

// Verify how many were replaced
console.log('Replaced count estimate:', matches.length);

const newBase64 = Buffer.from(fixed, 'utf8').toString('base64');
const newHtml = html.replace(match[0], match[1] + '\n' + newBase64 + '\n' + match[3]);
fs.writeFileSync(htmlPath, newHtml, 'utf8');
console.log('Successfully updated index.html with fixed base64 payload.');
