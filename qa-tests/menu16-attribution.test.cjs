const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const source = fs.readFileSync('index.html', 'utf8');
const readme = fs.readFileSync('README.md', 'utf8');
const attribution = fs.readFileSync('audio/pinyin/ATTRIBUTION.txt', 'utf8');

test('Menu 16 does not render the audio attribution paragraph', () => {
  assert.doesNotMatch(source, /p16-attribution/);
  assert.doesNotMatch(source, /Chen Wang/);
  assert.doesNotMatch(source, /pinyin\.la/);
  assert.doesNotMatch(source, /Mở bảng Pinyin\.la/);
});

test('Menu 16 audio source and controls remain intact', () => {
  assert.match(source, /id="p16-chart-head"/);
  assert.match(source, /id="p16-chart-body"/);
  assert.match(source, /data-chart-tone/);
  assert.match(source, /const AUDIO_BASE='https:\/\/cdn\.jsdelivr\.net\/gh\/hugolpz\/audio-cmn@f759a0f18f27690742957619e1248ed91e9b3f2c\/64k\/syllabs\/';/);
  assert.match(source, /function playSyllable\(/);
  assert.match(source, /function urlFor\(p,t\)/);
});

test('README retains the audio source, commit, speaker and license', () => {
  assert.match(readme, /https:\/\/github\.com\/hugolpz\/audio-cmn/);
  assert.match(readme, /f759a0f18f27690742957619e1248ed91e9b3f2c/);
  assert.match(readme, /24k-abr\/syllabs/);
  assert.match(readme, /Chen Wang/);
  assert.match(readme, /Creative Commons Attribution-ShareAlike/);
  assert.match(readme, /audio\/pinyin\/ATTRIBUTION\.txt/);
});

test('ATTRIBUTION.txt retains the audio source, commit, speaker and license', () => {
  assert.match(attribution, /https:\/\/github\.com\/hugolpz\/audio-cmn/);
  assert.match(attribution, /f759a0f18f27690742957619e1248ed91e9b3f2c/);
  assert.match(attribution, /24k-abr\/syllabs/);
  assert.match(attribution, /Chen Wang/);
  assert.match(attribution, /Creative Commons Attribution-ShareAlike/);
});
