'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const radicalDataStart = html.indexOf('const RADICALS=');
assert.notEqual(radicalDataStart, -1, 'Kangxi radical table must exist');
const radicalDataEnd = html.indexOf('];', radicalDataStart) + 2;
const helperStart = html.indexOf('const variants=', radicalDataEnd);
const helperEnd = html.indexOf('window.selectRadical=selectRadical;', helperStart);
assert.ok(radicalDataEnd > radicalDataStart && helperStart > radicalDataEnd && helperEnd > helperStart,
  'Radical analysis source boundaries must be found');
const source = html.slice(radicalDataStart, radicalDataEnd)
  + '\n' + html.slice(helperStart, helperEnd)
  + '\nglobalThis.__radicalApi={RADICALS,RADICAL_DATA_VERSION,RADICAL_CACHE_SCHEMA,RADICAL_CACHE_KEY,parseIdsDecomposition,extractIdsComponents,resolveRadicalForm,buildCharacterRadicalAnalysis,isValidCharacterRadicalMap,readCharacterRadicalCache,loadCharacterRadicalMap,radicalWordForms};';

function createHarness({ fetch = async () => { throw new Error('offline'); }, storage = { value: null } } = {}) {
  const warnings = [];
  const localStorage = {
    getItem() { return storage.value; },
    setItem(_key, value) { storage.value = value; }
  };
  const context = vm.createContext({
    console: { warn: (...args) => warnings.push(args.join(' ')) },
    fetch,
    localStorage,
    Date,
    Promise
  });
  vm.runInContext(source, context, { timeout: 10000, filename: 'menu1-radical-analysis.js' });
  return { api: context.__radicalApi, context, warnings, storage };
}

function validMap(count = 9000) {
  const map = {};
  for (let i = 0; i < count; i++) {
    map[String.fromCodePoint(0x4e00 + i)] = { radical: '金', decomposition: '金' };
  }
  return map;
}

test('IDS parser builds nested trees, preserves position, and rejects malformed or incomplete sequences', () => {
  const { api } = createHarness();
  const parsed = api.parseIdsDecomposition('⿱宀⿰女子');
  assert.equal(parsed.status, 'valid');
  assert.equal(parsed.root.operator, '⿱');
  assert.deepEqual(Array.from(parsed.leaves, leaf => leaf.form), ['宀', '女', '子']);
  assert.equal(parsed.leaves[0].path[0].position, 'top');
  assert.equal(parsed.leaves[1].path[1].position, 'left');
  assert.equal(api.parseIdsDecomposition('⿰女').status, 'malformed');
  assert.equal(api.parseIdsDecomposition('⿰女口木').status, 'malformed');
  const incomplete = api.parseIdsDecomposition('⿰女？');
  assert.equal(incomplete.status, 'incomplete');
  assert.ok(incomplete.leaves.some(leaf => leaf.type === 'placeholder'));
  assert.equal(api.parseIdsDecomposition('？').status, 'incomplete');
});

test('阝 is resolved from left/right IDS position and stays unassigned without positional evidence', () => {
  const { api } = createHarness();
  const left = api.buildCharacterRadicalAnalysis('防', { radical: '阝', decomposition: '⿰阝方' });
  assert.equal(left.primary.no, 170);
  assert.equal(left.idsComponents[0].radical.no, 170);
  assert.equal(left.idsComponents[0].position, 'left');
  const right = api.buildCharacterRadicalAnalysis('郁', { radical: '邑', decomposition: '⿰有阝' });
  assert.equal(right.primary.no, 163);
  assert.equal(right.idsComponents[1].radical.no, 163);
  assert.equal(right.idsComponents[1].position, 'right');
  const ambiguous = api.buildCharacterRadicalAnalysis('阝', { radical: '阝', decomposition: '⿱一阝' });
  assert.equal(ambiguous.primary, null);
  assert.equal(ambiguous.idsComponents[1].radical, null);
  assert.equal(api.resolveRadicalForm('阝'), null);
});

test('common radical forms and aliases map to canonical Kangxi entries', () => {
  const { api } = createHarness();
  assert.equal(api.resolveRadicalForm('氵').record.no, 85);
  assert.equal(api.resolveRadicalForm('扌').record.no, 64);
  assert.equal(api.resolveRadicalForm('钅').record.no, 167);
  assert.equal(api.resolveRadicalForm('釒').record.no, 167);
  assert.equal(api.resolveRadicalForm('⻖').record.no, 170);
  assert.equal(api.resolveRadicalForm('⻏').record.no, 163);
});

test('IDS leaves outside the 214 remain visible and etymology metadata is not mistaken for IDS leaves', () => {
  const { api } = createHarness();
  const info = api.buildCharacterRadicalAnalysis('郑', {
    radical: '邑', decomposition: '⿰关阝', semantic: '火', phonetic: '木'
  });
  const guan = info.idsLeaves.find(leaf => leaf.form === '关');
  assert.ok(guan, 'unknown-to-214 IDS leaf must remain in the leaf list');
  assert.equal(guan.radical, null);
  assert.ok(info.unmappedComponents.some(leaf => leaf.form === '关'));
  assert.equal(info.primary.no, 163);
  assert.equal(info.components.some(component => component.char === '火' || component.char === '木'), false);

  const silver = api.buildCharacterRadicalAnalysis('银', {
    radical: '钅', decomposition: '⿰钅艮', semantic: '钅', phonetic: '艮'
  });
  assert.ok(silver.idsComponents[0].roles.includes('biểu nghĩa theo nguồn'));
  assert.ok(silver.idsComponents[1].roles.includes('phiên âm theo nguồn'));
  assert.equal(silver.record.no, 167);
  assert.equal(silver.idsLeaves.length, 2);
  assert.ok(silver.components.some(component => component.roles.includes('phiên âm theo nguồn')));
});

test('Menu 1 dictionary card renders a reachable analysis action and passes simplified and traditional forms', () => {
  assert.match(html, /data-radical-word="\$\{i\}"/);
  assert.match(html, /data-radical-panel="\$\{i\}"[^>]*hidden/);
  assert.match(html, /aria-expanded="false" data-radical-word="\$\{i\}"/);
  assert.match(html, /renderWordRadicals\(row\[0\],panel,row\[1\],i\)/);
  assert.match(html, /rw\.setAttribute\('aria-expanded','true'\)/);
  assert.match(html, /panel\.dataset\.radicalRequest=String\(\(Number\(panel\.dataset\.radicalRequest\)\|\|0\)\+1\)/);
  const { api } = createHarness();
  assert.deepEqual(Array.from(api.radicalWordForms('银行', '銀行'), group => [group.label, group.text]), [
    ['Giản thể', '银行'], ['Phồn thể', '銀行']
  ]);
  assert.deepEqual(Array.from(api.radicalWordForms('银行', '银行'), group => group.text), ['银行']);
});

test('radical analysis UI shows only the classified radical result', () => {
  const start = html.indexOf('function radicalAnalysisHtml(info,compact=false,returnContext=null){');
  const end = html.indexOf('\nasync function updateStrokeRadicalInfo(', start);
  assert.ok(start >= 0 && end > start, 'radical analysis renderer must exist');
  const context = vm.createContext({
    radicalComponentButtonHtml: (component, source) => `<button data-open-radical="${component.no}" data-return-word-index="${source?.wordIndex}" data-return-char="${source?.character}">#${component.no} · ${component.char}</button>`,
    radicalMeaningVi: no => Number(no) === 164 ? 'rượu' : '',
    escapeHTML: value => String(value)
  });
  vm.runInContext(html.slice(start, end) + '\nglobalThis.renderRadicalAnalysis=radicalAnalysisHtml;', context);
  const result = context.renderRadicalAnalysis({
    primary: { no: 164, char: '酉', pinyin: 'yǒu' },
    secondaryComponents: [{ no: 38, char: '女' }],
    idsLeaves: [{ form: '酉', roles: ['biểu nghĩa theo nguồn'] }],
    decomposition: '⿰酉昔', semantic: '酉', phonetic: '昔', source: 'snapshot',
    decompositionStatus: 'valid', idsComponents: [{}, {}], mappedLeafOccurrences: 2
  }, false, { wordIndex: 12, character: '酉' });
  assert.equal(result, '<div class="radical-analysis"><div class="radical-analysis-primary"><button data-open-radical="164" data-return-word-index="12" data-return-char="酉">#164 · 酉</button><span class="radical-component-pinyin">yǒu</span><span class="radical-component-meaning">rượu</span></div></div>');
  assert.ok(result.indexOf('data-open-radical') < result.indexOf('radical-component-pinyin'));
  assert.ok(result.indexOf('radical-component-pinyin') < result.indexOf('radical-component-meaning'));
  assert.equal(context.renderRadicalAnalysis({ primary: null, rawRadical: '阝' }),
    '<div class="radical-analysis"><div class="radical-analysis-primary"><span>Chưa xác định được bộ thủ.</span></div></div>');
  assert.equal(context.renderRadicalAnalysis(null), '<span>Chưa có kết quả bộ thủ.</span>');
  assert.match(html, /related-heading">Bộ thủ của từng chữ Hán<\/div>/);
  assert.doesNotMatch(html, /Bộ thủ phân loại từ điển, cấu trúc IDS và vai trò biểu nghĩa\/phiên âm/);
  assert.match(html, /radicalAnalysisHtml\(info,false,\{wordIndex,character:ch\}\)/);
  assert.match(html, /data-return-word-index="\$\{escapeHTML\(String\(returnContext\.wordIndex\)\)\}"/);
  assert.match(html, /sourceRow\?\{row:sourceRow,char:ro\.dataset\.returnChar\|\|''\}:null/);
  assert.match(html, /dictionary\[Number\(ro\.dataset\.returnWordIndex\)\]/);
  assert.match(html, /\.radical-component-pinyin\{[^}]*\}/);
  assert.match(html, /\.radical-component-meaning\{[^}]*\}/);
});

test('Vietnamese radical meaning uses the radical table, including 酉’s full gloss', () => {
  const start = html.indexOf('function radicalMeaningVi(no){');
  const end = html.indexOf('\nfunction radicalComponentButtonHtml(', start);
  assert.ok(start >= 0 && end > start, 'radical meaning lookup must exist');
  const context = vm.createContext({ RADICALS: [{ no: 38, meaning: 'nữ' }, { no: 164, meaning: 'vò rượu' }] });
  vm.runInContext(html.slice(start, end) + '\nglobalThis.radicalMeaningVi=radicalMeaningVi;', context);
  assert.equal(context.radicalMeaningVi(38), 'nữ');
  assert.equal(context.radicalMeaningVi(164), 'vò rượu');
  assert.equal(context.radicalMeaningVi(999), '');
});

test('pinned data cache checks version, schema, record count and record shape', () => {
  const map = validMap();
  const storage = { value: null };
  const { api } = createHarness({ storage });
  const envelope = { schema: api.RADICAL_CACHE_SCHEMA, version: api.RADICAL_DATA_VERSION, data: map };
  storage.value = JSON.stringify(envelope);
  assert.equal(Object.keys(api.readCharacterRadicalCache()).length, 9000);
  storage.value = JSON.stringify({ ...envelope, version: 'wrong-version' });
  assert.equal(api.readCharacterRadicalCache(), null);
  storage.value = JSON.stringify({ ...envelope, schema: 999 });
  assert.equal(api.readCharacterRadicalCache(), null);
  storage.value = JSON.stringify({ ...envelope, data: validMap(8999) });
  assert.equal(api.readCharacterRadicalCache(), null);
  const invalidMap = { ...map, '中': { radical: '', decomposition: 3 } };
  storage.value = JSON.stringify({ ...envelope, data: invalidMap });
  assert.equal(api.readCharacterRadicalCache(), null);
});

test('offline fallback exposes retry and throttles automatic retries while explicit retry bypasses the cooldown', async () => {
  let fetchCount = 0;
  const { api } = createHarness({ fetch: async () => { fetchCount++; throw new Error('offline'); } });
  const first = await api.loadCharacterRadicalMap();
  assert.equal(Object.keys(first).length, 3);
  assert.match(api.loadCharacterRadicalMap.toString(), /characterRadicalNextRetryAt/);
  assert.equal(fetchCount, 1);
  await api.loadCharacterRadicalMap();
  assert.equal(fetchCount, 1, 'automatic retries should respect the cooldown');
  await api.loadCharacterRadicalMap({ forceRefresh: true });
  assert.equal(fetchCount, 2, 'the retry button should force a fresh attempt');
  assert.match(html, /data-radical-retry-word/);
  assert.match(html, /data-radical-retry-stroke/);
  assert.match(html, /dữ liệu dự phòng chỉ có 3 chữ/);
});
