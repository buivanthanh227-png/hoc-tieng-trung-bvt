'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data/stroke-data/v2.0.1');
const HSK_FILE = path.join(ROOT, 'data/hsk-3.0-cti-2026-12-05.json');
const CVDICT_FILE = path.join(ROOT, 'data/cvdict-vi-2024-tones-122523.json');
const SELECTION_FILE = path.join(ROOT, 'tools/animcjk_additions.json');
const META = new Set(['SHA256SUMS', 'manifest.json', 'ATTRIBUTION.txt', 'ARPHICPL.TXT', 'ANIMCJK-ADDITIONS.json']);
const HANZI_RE = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u{20000}-\u{2FA1F}]/u;
const EXPECTED = {
  hskChars: 3088,
  cvdictChars: 14398,
  supported: 9796,
  package: 9444,
  animcjk: 352,
  animcjkEligible: 323,
  totalBytes: 33094484,
  checksumsSha256: '7a1d6dac72093e302644a149a5a554ae247de3a2742f0b7a26562ed351f6dd15',
  hskChecksumsSha256: 'b2bad4a0c0f6a54342f46ef2347095102f3156c27e7bc33a4ccd6cc1098b6e72',
  animcjkCommit: '5bcfadee2ecdea8f87bea22fef6985017b116191'
};
const loader = require('../stroke-data-loader.js');

function sha256(bytes) {
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

function uniqueHanChars(rows) {
  const chars = new Set();
  for (const row of rows) {
    for (const value of [row?.[0], row?.[1]]) {
      for (const char of String(value || '')) {
        if (HANZI_RE.test(char)) chars.add(char);
      }
    }
  }
  return chars;
}

function fileFor(char) {
  return `${char.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}.json`;
}

const hskPayload = JSON.parse(fs.readFileSync(HSK_FILE, 'utf8'));
const cvdictPayload = JSON.parse(fs.readFileSync(CVDICT_FILE, 'utf8'));
const hskChars = uniqueHanChars(hskPayload.records.map(record => [record.word, record.word]));
const cvdictChars = uniqueHanChars(cvdictPayload);
const scopeChars = new Set([...hskChars, ...cvdictChars]);
const manifest = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'manifest.json'), 'utf8'));
const selection = JSON.parse(fs.readFileSync(SELECTION_FILE, 'utf8'));
const files = fs.readdirSync(DATA_DIR);
const strokeFiles = new Set(files.filter(name => name.endsWith('.json') && name !== 'manifest.json' && name !== 'ANIMCJK-ADDITIONS.json'));

test('HSK and CVDICT snapshots retain their audited unique-character counts', () => {
  assert.equal(hskPayload.records.length, 11000);
  assert.equal(hskChars.size, EXPECTED.hskChars);
  assert.equal(cvdictPayload.length, 122523);
  assert.equal(cvdictChars.size, EXPECTED.cvdictChars);
  assert.equal(scopeChars.size, EXPECTED.cvdictChars);
  assert.ok(scopeChars.has('我'));
  assert.ok(scopeChars.has('縣'));
  assert.ok(scopeChars.has('𠈌'));
});

test('every supported character has exactly one codepoint-named file and every file is in scope', () => {
  const supported = new Set(manifest.supportedCodepoints.map(cp => String.fromCodePoint(parseInt(cp, 16))));
  assert.equal(supported.size, EXPECTED.supported);
  assert.deepEqual(new Set([...supported].map(fileFor)), strokeFiles);
  for (const name of strokeFiles) {
    assert.match(name, /^[0-9A-F]{4,6}\.json$/);
    const char = String.fromCodePoint(parseInt(name.slice(0, -5), 16));
    assert.ok(scopeChars.has(char), `unexpected character file ${name}`);
    assert.ok(supported.has(char), `file ${name} is absent from manifest.supportedCodepoints`);
  }
  assert.deepEqual(new Set(files), new Set([...strokeFiles, ...META]));
});

test('all 9.796 stroke files match SHA256SUMS and have valid strokes/medians', () => {
  const lines = fs.readFileSync(path.join(DATA_DIR, 'SHA256SUMS'), 'utf8').trim().split('\n');
  assert.equal(lines.length, EXPECTED.supported);
  let totalBytes = 0;
  for (const line of lines) {
    const [digest, name] = line.split('  ');
    assert.match(digest, /^[0-9a-f]{64}$/);
    const bytes = fs.readFileSync(path.join(DATA_DIR, name));
    assert.equal(sha256(bytes), digest, `checksum mismatch for ${name}`);
    const data = JSON.parse(bytes.toString('utf8'));
    assert.equal(loader.validate(data), null, `invalid stroke data in ${name}`);
    assert.ok(data.strokes.length > 0);
    assert.equal(data.medians.length, data.strokes.length);
    totalBytes += bytes.length;
  }
  assert.equal(totalBytes, EXPECTED.totalBytes);
});

test('manifest pins package, AnimCJK, scope, checksum and HSK baseline values', () => {
  const checksums = fs.readFileSync(path.join(DATA_DIR, 'SHA256SUMS'));
  assert.equal(manifest.dataVersion, '2.0.1');
  assert.equal(manifest.characterCount, EXPECTED.supported);
  assert.equal(manifest.packageCharacterCount, EXPECTED.package);
  assert.equal(manifest.animcjkCharacterCount, EXPECTED.animcjk);
  assert.equal(manifest.packageCharacterCount + manifest.animcjkCharacterCount, EXPECTED.supported);
  assert.equal(manifest.totalBytes, EXPECTED.totalBytes);
  assert.equal(manifest.checksumsFile, 'SHA256SUMS');
  assert.equal(manifest.checksumsSha256, sha256(checksums));
  assert.equal(manifest.checksumsSha256, EXPECTED.checksumsSha256);
  assert.equal(manifest.hskChecksumsSha256, EXPECTED.hskChecksumsSha256);
  assert.equal(manifest.scopeCharacterCount, EXPECTED.cvdictChars);
  assert.equal(manifest.unsupportedCharacterCount, EXPECTED.cvdictChars - EXPECTED.supported);
  assert.equal(manifest.source, 'https://registry.npmjs.org/hanzi-writer-data/-/hanzi-writer-data-2.0.1.tgz');
  assert.equal(manifest.sourceIntegrity, 'sha512-nbQwM+MaryGoq7pBMIZLCd3lFq03nXuJuwku1+6UbjL58uU+9OULVcMkoNvNuJSoIV7f1bbPRfD4D/LQa5S7qg==');
  assert.equal(manifest.hskSnapshot, 'data/hsk-3.0-cti-2026-12-05.json');
  assert.equal(manifest.cvdictSnapshot, 'data/cvdict-vi-2024-tones-122523.json');
  assert.equal(manifest.animcjk.commit, EXPECTED.animcjkCommit);
  assert.equal(manifest.animcjk.characterCount, EXPECTED.animcjk);
  assert.equal(loader.VERSION, manifest.dataVersion);
  assert.ok(loader.LOCAL_BASE.includes(`/v${manifest.dataVersion}/`));
});

test('the original 3.088 HSK stroke files are byte-identical to the accepted baseline', () => {
  const lines = fs.readFileSync(path.join(DATA_DIR, 'SHA256SUMS'), 'utf8').trim().split('\n');
  const hashByName = new Map(lines.map(line => {
    const [digest, name] = line.split('  ');
    return [name, digest];
  }));
  const hskLines = [...hskChars]
    .sort((a, b) => a.codePointAt(0) - b.codePointAt(0))
    .map(char => {
      const name = fileFor(char);
      const digest = hashByName.get(name);
      assert.ok(digest, `missing HSK baseline file ${name}`);
      return `${digest}  ${name}`;
    });
  assert.equal(hskLines.length, EXPECTED.hskChars);
  assert.equal(sha256(`${hskLines.join('\n')}\n`), EXPECTED.hskChecksumsSha256);
});

test('AnimCJK additions are curated, exact-codepoint and stroke-count verified', () => {
  const stored = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'ANIMCJK-ADDITIONS.json'), 'utf8'));
  assert.deepEqual(stored, selection);
  assert.equal(selection.characterCount, EXPECTED.animcjk);
  assert.equal(selection.characters.length, EXPECTED.animcjk);
  assert.equal(selection.characters.filter(entry => entry.inMenu11StrokePicker).length, EXPECTED.animcjkEligible);
  const seen = new Set();
  for (const entry of selection.characters) {
    assert.ok(!seen.has(entry.char), `duplicate AnimCJK character ${entry.char}`);
    seen.add(entry.char);
    assert.ok(scopeChars.has(entry.char), `AnimCJK character outside CVDICT/HSK: ${entry.char}`);
    assert.ok(['animcjk-hans', 'animcjk-hant'].includes(entry.source));
    const name = fileFor(entry.char);
    const data = JSON.parse(fs.readFileSync(path.join(DATA_DIR, name), 'utf8'));
    assert.equal(data.strokes.length, entry.strokes, `stroke count mismatch for ${entry.char}`);
    assert.ok(entry.unihanTotalStrokes.includes(entry.strokes), `Unihan mismatch for ${entry.char}`);
    if (entry.hzbishunTotalStrokes != null) {
      assert.equal(entry.hzbishunTotalStrokes, entry.strokes, `hzbishun mismatch for ${entry.char}`);
    }
  }
  assert.ok(seen.has('𠈌'), 'the astral character U+2020C must be covered');
});

test('license and attribution files cover both upstream sources', () => {
  const arphic = fs.readFileSync(path.join(DATA_DIR, 'ARPHICPL.TXT'), 'utf8');
  assert.match(arphic, /ARPHIC PUBLIC LICENSE/);
  assert.match(arphic, /Copyright \(C\) 1999 Arphic Technology Co\., Ltd\./);
  const attribution = fs.readFileSync(path.join(DATA_DIR, 'ATTRIBUTION.txt'), 'utf8');
  assert.match(attribution, /hanzi-writer-data 2\.0\.1/);
  assert.match(attribution, /sha512-nbQwM\+/);
  assert.match(attribution, /Make Me a Hanzi/);
  assert.match(attribution, /AnimCJK/);
  assert.match(attribution, /5bcfadee2ecdea8f87bea22fef6985017b116191/);
  assert.match(attribution, /Arphic Public License/);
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
