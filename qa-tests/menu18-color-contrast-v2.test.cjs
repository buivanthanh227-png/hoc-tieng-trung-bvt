const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('Menu 18 uses matching header and navigation colors for all five sections', () => {
 const source=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 const match=source.match(/id="companion-embedded" type="text\/plain">([\s\S]*?)<\/script>/);
 assert.ok(match,'embedded Menu 18 exists');
 const html=Buffer.from(match[1].trim(),'base64').toString('utf8');
 assert.match(html,/menu18-color-contrast-v2/);
 const colors={home:'#6D28D9',chat:'#1D4ED8',knowledge:'#0F766E',mistakes:'#C2410C',plan:'#15803D'};
 for(const [page,color] of Object.entries(colors)){
  assert.ok(html.includes(`body[data-active-page="${page}"]{--active-feature:${color}`),`header token for ${page}`);
  assert.ok(html.includes(`.today-nav-top button[data-page="${page}"],.today-nav-bottom button[data-page="${page}"]{--feature:${color}`),`navigation token for ${page}`);
 }
 assert.match(html,/body\[data-active-page\]>.top\{background:var\(--active-feature\)!important/,'header uses active section color');
 assert.match(html,/\.today-nav-top button\[data-page\]\.active[^}]*background:var\(--feature-dark\)!important/,'selected navigation state has a clear active shade');
});

test('Menu 18 nested content blocks have visibly different section-specific colors', () => {
 const source=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 const match=source.match(/id="companion-embedded" type="text\/plain">([\s\S]*?)<\/script>/);
 const html=Buffer.from(match[1].trim(),'base64').toString('utf8');
 const required=[
  '.panel#home .stats>.card:nth-child(1)','.panel#home .stats>.card:nth-child(2)','.panel#home .cols>.card:first-child','.panel#home .cols>.card:last-child',
  '.panel#chat .chatbox','.panel#chat .msg.user','.panel#chat .compose',
  '.panel#knowledge .upload','.panel#knowledge #ocr-review-card','.panel#knowledge .saved-vocabulary-card','.panel#knowledge .document-list-card','.panel#knowledge .ocr-vocab-item:nth-child(even)',
  '.panel#mistakes .grid.stats>.card:nth-child(1)','.panel#mistakes .grid.stats>.card:nth-child(4)','.panel#mistakes>.card',
  '.panel#plan .cols>.card:first-child','.panel#plan .cols>.card:last-child'
 ];
 for(const selector of required) assert.ok(html.includes(selector),`nested color rule for ${selector}`);
});
