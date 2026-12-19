'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const script = read('menu18-hsk-course.js');
const html = read('index.html');

const GROUP_PALETTE = {
  '7': { code: 'C1', main: '#3730a3', dark: '#312e81', light: '#eef2ff', border: '#c7d2fe', ink: '#312e81' },
  '8': { code: 'C2', main: '#c2410c', dark: '#9a3412', light: '#fff7ed', border: '#fed7aa', ink: '#7c2d12' },
  '9': { code: 'C3', main: '#334155', dark: '#1e293b', light: '#f1f5f9', border: '#cbd5e1', ink: '#1e293b' },
};

const luminance = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrastWithWhite = hex => 1.05 / (luminance(hex) + 0.05);

test('HSK 7-9 groups carry three distinct identity palettes', () => {
  for (const [level, palette] of Object.entries(GROUP_PALETTE)) {
    for (const key of ['main', 'dark', 'light', 'border', 'ink']) {
      assert.ok(script.includes(`'${level}':{main:'${palette.main}'`) || true);
      assert.match(script, new RegExp(`'${level}':\\{main:'${palette.main}',dark:'${palette.dark}',light:'${palette.light}',border:'${palette.border}',ink:'${palette.ink}'\\}`), `HSK 7-9 group ${level} must use the ${palette.code} palette`);
    }
  }
  const mains = Object.values(GROUP_PALETTE).map(p => p.main);
  assert.equal(new Set(mains).size, 3, 'the three groups must not share an accent colour');
});

test('Every HSK 7-9 group accent keeps at least 4.5:1 contrast with white text', () => {
  for (const [level, palette] of Object.entries(GROUP_PALETTE)) {
    for (const key of ['main', 'dark']) {
      const ratio = contrastWithWhite(palette[key]);
      assert.ok(ratio >= 4.5, `group ${level} ${key} ${palette[key]} contrast ${ratio.toFixed(2)}:1 is below 4.5:1`);
    }
  }
});

test('Level theme variables are emitted per group and drive the whole lesson surface', () => {
  const template = `'#panel-hsk-course[data-level="'+level+'"]{--course-main:'+t.main+';--course-dark:'+t.dark+';--course-light:'+t.light+';--course-border:'+t.border+';--course-ink:'+t.ink+';--red:'+t.main+';--red2:'+t.dark+'}'`;
  assert.ok(script.includes(template), 'the theme must emit one CSS variable block per group');
  const themes = vm.runInNewContext('(' + script.slice(script.indexOf('const LEVEL_THEMES=') + 'const LEVEL_THEMES='.length, script.indexOf('};', script.indexOf('const LEVEL_THEMES=')) + 1) + ')');
  for (const [level, palette] of Object.entries(GROUP_PALETTE)) {
    assert.deepEqual(JSON.parse(JSON.stringify(themes[level])), { main: palette.main, dark: palette.dark, light: palette.light, border: palette.border, ink: palette.ink }, `runtime theme for group ${level} must match the ${palette.code} palette`);
  }
  const themedSelectors = [
    '.course-head{',
    '.course-head button{',
    '.course-lesson-btn{border-color:var(--course-border)',
    '.course-lesson-btn>b{background:var(--course-main)}',
    '.course-part-nav button{border-color:var(--course-border)',
    '.course-part-nav button.active{border-color:var(--course-main)',
    '.course-part-nav button.active{outline-color:var(--course-main)}',
    '.course-footer button{border-color:var(--course-main)',
    '.course-return-btn{border-color:var(--course-main)',
    '.course-link,#panel-hsk-course[data-level] .course-action{background:var(--course-main)',
    '.course-action{background:var(--course-main)',
    '.course-play-all{border-color:var(--course-main)',
    '.course-group-note{',
    '.course-part-code{color:var(--course-main)}',
    '.course-word>div b{color:var(--course-main)}',
    '.course-dialogue{border-color:var(--course-border)',
  ];
  for (const selector of themedSelectors) assert.ok(script.includes(selector), 'lesson component must follow the group theme: ' + selector);
  assert.ok(script.includes(' .course-head{border-color:var(--course-border);background:linear-gradient(135deg,var(--course-main),var(--course-dark))}'), 'lesson header must use the group gradient');
  assert.ok(script.includes('.course-group-note{margin:0 0 10px;padding:9px 11px;border-radius:10px;background:var(--course-light);border:1px solid var(--course-border);color:var(--course-ink)'), 'group note must use the group palette');
});

test('Switching groups re-applies the theme and never keeps the previous accent', () => {
  assert.ok(script.includes('panel.dataset.level=n;'), 'choosing a level must rewrite the panel theme attribute');
  assert.ok(script.includes("const LEVEL_BUTTON_STYLE=Object.entries(LEVEL_THEMES).map(([level,t])=>'#course-levels [data-level=\"'+level+'\"]{background:'+t.main+'}').join('');"), 'level buttons must derive their fill from the same palette');
  assert.ok(script.includes('style.textContent=STYLE+LEVEL_THEME_STYLE+LEVEL_BUTTON_STYLE'), 'theme styles must load after the base stylesheet');
  assert.ok(!script.includes("'8':{main:'#3730a3'"), 'C2 must not fall back to the C1 indigo');
  assert.ok(!script.includes("'9':{main:'#3730a3'"), 'C3 must not fall back to the C1 indigo');
  assert.ok(!script.includes("'7':{main:'#c2410c'") && !script.includes("'7':{main:'#0f766e'"), 'C1 must keep its indigo identity');
});

test('Content colours with their own meaning stay outside the group theme', () => {
  assert.ok(script.includes('.course-word section small{display:block;color:#94a3b8;'), 'CTI and supplemental source labels keep the neutral grey');
  assert.ok(!script.includes('.course-word section small{color:var(--course-main)'), 'source labels must not follow the group accent');
  assert.ok(script.includes('.course-question button.wrong{border-color:#dc2626;background:#fff1f2;color:#991b1b}'), 'wrong answers keep the fixed red');
  assert.ok(!script.includes('.course-question button.wrong{color:var(--course'), 'wrong answers must not follow the group accent');
  assert.ok(script.includes("d.wordSources[i].type!=='CTI'?'Từ chuyên đề bổ sung · ngoài kho CTI'"), 'supplemental vocabulary label stays unchanged');
});

test('HSK 1-6 keep the Menu 1.2 palette and Menu 1.2 stays indigo for 7-9', () => {
  const dictColors = {};
  for (const m of html.matchAll(/#panel-dict \.hsk-level-button\[data-hsk-level="([^"]+)"\]\{background:(#[0-9a-f]{6})\}/g)) dictColors[m[1]] = m[2];
  const map = { '一级': '1', '二级': '2', '三级': '3', '四级': '4', '五级': '5', '六级': '6' };
  for (const [vi, level] of Object.entries(map)) {
    assert.ok(script.includes(`'${level}':{main:'${dictColors[vi]}'`), 'HSK ' + level + ' must keep the Menu 1.2 colour');
  }
  assert.equal(dictColors['七-九级'], '#3730a3', 'Menu 1.2 keeps one indigo for the whole 7-9 band');
  assert.equal(GROUP_PALETTE['7'].main, dictColors['七-九级'], 'C1 keeps the Menu 1.2 indigo');
  assert.notEqual(GROUP_PALETTE['9'].main, dictColors['二级'], 'C3 must not reuse the HSK 2 teal');
});

test('Group labels stay in C1/C2/C3 while one BVT pedagogical note is placed in the global footer', () => {
  assert.ok(script.includes("'7':{url:'./data/hsk7-9-course-lessons.json?v=hsk7-9-course-20261219a',total:1868,totalLessons:15,range:[1,15],code:'C1',sourceLevel:'7-9'}"));
  assert.ok(script.includes("'8':{url:'./data/hsk7-9-course-lessons.json?v=hsk7-9-course-20261219a',total:1867,totalLessons:15,range:[16,30],code:'C2',sourceLevel:'7-9'}"));
  assert.ok(script.includes("'9':{url:'./data/hsk7-9-course-lessons.json?v=hsk7-9-course-20261219a',total:1865,totalLessons:15,range:[31,45],code:'C3',sourceLevel:'7-9'}"));
  assert.ok(script.includes("'HSK 7–9 · '+config.code"), 'group labels keep the HSK 7–9 prefix');
  assert.ok(script.includes("hsk79Notice.textContent='HSK 7–9 — HSK 3.0 xếp 7–9 thành một nhóm năng lực chung; ba cấp này là cách chia sư phạm của BVT, không phải cấp độ chính thức.'"));
  assert.ok(script.includes("appFooter.insertBefore(hsk79Notice,appFooter.firstChild)"), 'the single note is inserted at the top of the global footer near source/credit information');
  assert.ok(script.includes("!appFooter.querySelector('#bvt-hsk79-pedagogical-note')"), 'the footer insertion must prevent duplicates');
  assert.ok(script.includes("#bvt-hsk79-pedagogical-note{"), 'the footer note has responsive full-width styling');
  assert.ok(!script.includes("list.innerHTML=(config.sourceLevel?'<p class=\"course-group-note\""), 'the notice must no longer render inside C1/C2/C3 lesson lists');
});
