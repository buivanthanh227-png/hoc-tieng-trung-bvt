'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data/stroke-data/v2.0.1');
const HSK_FILE = path.join(ROOT, 'data/hsk-3.0-cti-2026-12-05.json');
const META = new Set(['SHA256SUMS', 'manifest.json', 'ATTRIBUTION.txt', 'ARPHICPL.TXT']);
const loader = require('../stroke-data-loader.js');

function sha256(bytes) {
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

function hskChars() {
  const payload = JSON.parse(fs.readFileSync(HSK_FILE, 'utf8'));
  assert.equal(payload.records.length, 11000);
  const chars = new Set();
  for (const record of payload.records) {
    for (const char of String(record.word || '')) {
      if (/[\u3400-\u9fff]/.test(char)) chars.add(char);
    }
  }
  return chars;
}

test('every HSK 3.0 Hanzi has exactly one vendored stroke file', () => {
  const chars = hskChars();
  assert.equal(chars.size, 3088);
  const expected = new Set([...chars].map(char => `${char.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}.json`));
  const files = fs.readdirSync(DATA_DIR);
  const jsonFiles = new Set(files.filter(name => name.endsWith('.json') && name !== 'manifest.json'));
  assert.equal(jsonFiles.size, 3088);
  assert.deepEqual([...jsonFiles].sort(), [...expected].sort());
  for (const name of jsonFiles) {
    assert.match(name, /^[0-9A-F]{4}\.json$/);
    const char = String.fromCodePoint(parseInt(name.slice(0, -5), 16));
    assert.ok(chars.has(char), `unexpected character file ${name}`);
  }
  assert.deepEqual(new Set(files), new Set([...expected, ...META]));
});

test('all 3.088 vendored files match SHA256SUMS and have valid stroke data', () => {
  const lines = fs.readFileSync(path.join(DATA_DIR, 'SHA256SUMS'), 'utf8').trim().split('\n');
  assert.equal(lines.length, 3088);
  let totalBytes = 0;
  for (const line of lines) {
    const [digest, name] = line.split('  ');
    assert.match(digest, /^[0-9a-f]{64}$/);
    const bytes = fs.readFileSync(path.join(DATA_DIR, name));
    assert.equal(sha256(bytes), digest, `checksum mismatch for ${name}`);
    const data = JSON.parse(bytes.toString('utf8'));
    assert.equal(loader.validate(data), null, `invalid stroke data in ${name}`);
    totalBytes += bytes.length;
  }
  assert.equal(totalBytes, 8678960);
});

test('manifest pins the data version, source integrity, count and checksum digest', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'manifest.json'), 'utf8'));
  const checksums = fs.readFileSync(path.join(DATA_DIR, 'SHA256SUMS'));
  assert.equal(manifest.dataVersion, '2.0.1');
  assert.equal(manifest.characterCount, 3088);
  assert.equal(manifest.totalBytes, 8678960);
  assert.equal(manifest.checksumsFile, 'SHA256SUMS');
  assert.equal(manifest.checksumsSha256, sha256(checksums));
  assert.equal(manifest.source, 'https://registry.npmjs.org/hanzi-writer-data/-/hanzi-writer-data-2.0.1.tgz');
  assert.equal(manifest.sourceIntegrity, 'sha512-nbQwM+MaryGoq7pBMIZLCd3lFq03nXuJuwku1+6UbjL58uU+9OULVcMkoNvNuJSoIV7f1bbPRfD4D/LQa5S7qg==');
  assert.equal(manifest.hskSnapshot, 'data/hsk-3.0-cti-2026-12-05.json');
  assert.equal(loader.VERSION, manifest.dataVersion);
  assert.ok(loader.LOCAL_BASE.includes(`/v${manifest.dataVersion}/`));
});

test('Arphic and MIT license files are present and unmodified in substance', () => {
  const arphic = fs.readFileSync(path.join(DATA_DIR, 'ARPHICPL.TXT'), 'utf8');
  assert.match(arphic, /ARPHIC PUBLIC LICENSE/);
  assert.match(arphic, /Copyright \(C\) 1999 Arphic Technology Co\., Ltd\./);
  const attribution = fs.readFileSync(path.join(DATA_DIR, 'ATTRIBUTION.txt'), 'utf8');
  assert.match(attribution, /hanzi-writer-data 2\.0\.1/);
  assert.match(attribution, /sha512-nbQwM\+/);
  assert.match(attribution, /Make Me a Hanzi/);
  const mit = fs.readFileSync(path.join(ROOT, 'vendor/hanzi-writer-3.5.0.LICENSE.txt'), 'utf8');
  assert.match(mit, /The MIT License \(MIT\)/);
  assert.match(mit, /Copyright \(c\) 2014 David Chanin/);
});

test('vendored HanziWriter 3.5.0 matches the audited CDN build', () => {
  const file = path.join(ROOT, 'vendor/hanzi-writer-3.5.0.min.js');
  const bytes = fs.readFileSync(file);
  assert.equal(bytes.length, 36462);
  assert.equal(sha256(bytes), '70a64d0cce455897e7fe41ef3007d0a58ea542ae8d2ce7a27ca49d1f6b1f770c');
});
