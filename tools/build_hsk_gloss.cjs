'use strict';

// Bake one Vietnamese gloss per official HSK 3.0 record so Menu 1.2 no longer
// depends on the 122k-row CVDICT dataset at runtime. Re-run after the CVDICT
// snapshot or the HSK snapshot changes:
//   node tools/build_hsk_gloss.cjs
// The selection logic is the one Menu 1.2 already uses (findExactGloss), so the
// baked text is byte-identical to what the UI shows today.

const fs = require('node:fs');
const path = require('node:path');
const hsk = require('../hsk-dictionary.js');

const ROOT = path.join(__dirname, '..');
const HSK_PATH = path.join(ROOT, 'data/hsk-3.0-cti-2026-12-05.json');
const CVDICT_PATH = path.join(ROOT, 'data/cvdict-vi-2024-tones-122523.json');
const OUT_PATH = path.join(ROOT, 'data/hsk-3.0-vi-gloss-20270101.json');

const hskData = JSON.parse(fs.readFileSync(HSK_PATH, 'utf8'));
const cvdict = JSON.parse(fs.readFileSync(CVDICT_PATH, 'utf8'));
const index = hsk.buildDictionaryIndex(cvdict);

const statusCounts = { ok: 0, needs_review: 0, missing: 0 };
const records = hskData.records.map(record => {
  const row = hsk.findExactGloss(record, index);
  const entry = {
    id: String(record.id),
    word: String(record.word || ''),
    pinyin: String(record.pinyin || ''),
    cixing: String(record.cixing || ''),
    level: String(record.levelName || ''),
    vi: row ? String(row[3] || '') : ''
  };
  if (entry.vi) {
    entry.status = 'ok';
    entry.cvdictPinyin = String(row[2] || '');
  } else if (record.glossStatus === 'needs_review') {
    entry.status = 'needs_review';
  } else {
    entry.status = 'missing';
  }
  statusCounts[entry.status] += 1;
  return entry;
});

const payload = {
  source: 'CVDICT 2024 (data/cvdict-vi-2024-tones-122523.json) resolved against the HSK 3.0 CTI snapshot',
  hskSnapshot: hskData.snapshotDate,
  standard: hskData.standard,
  builtAt: new Date().toISOString().slice(0, 10),
  total: records.length,
  statusCounts,
  records
};

fs.writeFileSync(OUT_PATH, JSON.stringify(payload), 'utf8');
console.log('wrote', path.relative(ROOT, OUT_PATH), JSON.stringify(statusCounts), 'total', records.length);
