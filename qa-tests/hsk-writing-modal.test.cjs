'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');

test('HSK writing is a modal in Menu 1.2; the separate Menu 1.4 tab and page are removed',()=>{
 const html=read('index.html');
 assert.ok(html.includes('id="hsk-writing-modal"'));
 assert.ok(html.includes('id="hsk-writing-model"'));
 assert.ok(html.includes('id="hsk-writing-board"'));
 assert.doesNotMatch(html,/menu1-tab-strokes|menu1-panel-strokes|menu14-stroke-tool|menu14-stroke-ui\.js/);
 assert.doesNotMatch(html,/hsk-writing-practice-host|hsk-embedded-writing/);
});

test('modal stacks the model animation above the writing grid with separate controls',()=>{
 const html=read('index.html');
 const model=html.indexOf('id="hsk-writing-model"');
 const modelRestart=html.indexOf('id="hsk-writing-model-restart"');
 const picker=html.indexOf('id="hsk-writing-char-picker"');
 const controls=html.indexOf('class="hsk-writing-controls"');
 const board=html.indexOf('id="hsk-writing-board"');
 assert.ok(model>0&&modelRestart===-1&&picker===-1&&controls>model&&board>controls);
 assert.match(html,/id="hsk-writing-next-char"[^>]*hidden/);
 assert.match(html,/id="hsk-writing-model" class="hsk-writing-stage hsk-writing-board hsk-writing-model-stage"/);
 assert.match(html,/id="hsk-writing-restart"[^>]*>↻ Bắt đầu lại<\/button>/);
 assert.match(html,/id="hsk-writing-toggle-sample"[^>]*>Ẩn nét vẽ mẫu<\/button>/);
 assert.match(html,/\.hsk-writing-model-panel\{[^}]*margin-bottom/);
 assert.match(html,/hsk-writing-model-stage\{[^}]*aspect-ratio:1\/1/);
 assert.match(html,/\.hsk-writing-model-stage\{[^}]*height:auto;min-height:0;aspect-ratio:1\/1/);
 assert.match(html,/hsk-writing-model/);
 assert.match(html,/hsk-writing-board/);
});

test('top model animation loops automatically without a restart button or forced three-second wait',()=>{
 const html=read('index.html'),js=read('hsk-writing-modal.js');
 assert.match(js,/delayBetweenLoops:0/);
 assert.doesNotMatch(js,/modelWriter\.replay\(\)/);
 assert.match(js,/writer\.play\(\)/);
 assert.match(js,/engine\.createWriter\(el\.model,activeChar/);
 assert.doesNotMatch(html,/id="hsk-writing-model-restart"/);
 assert.doesNotMatch(html,/hsk-writing-char-picker/);
 assert.match(js,/activeChars=chars;/);
 assert.match(js,/const canSwitch=activeChars\.length===2/);
 assert.match(js,/el\.nextChar\.textContent=activeChars\[otherIndex\]/);
 assert.match(js,/function syncCharacterButton\(\)/);
 assert.match(js,/el\.nextChar\?\.addEventListener\('click',\(\)=>\{if\(activeChars\.length===2\)loadCharacter\(activeIndex===0\?1:0\);\}\)/);
});

test('right square keeps cumulative stroke practice: the fifth stage requires five strokes',()=>{
 const js=read('hsk-writing-modal.js');
 assert.match(js,/data\.strokes\.slice\(0,practiceStage\+1\)/);
 assert.match(js,/if\(currentStroke>=practiceStage\)\{practiceStage\+\+;currentStroke=0;stageDrawings=\[\];\}else currentStroke\+\+/);
 assert.match(js,/data\.medians\[currentStroke\]/);
 assert.match(js,/pointerdown/);
 assert.match(js,/matchesStroke\(\)/);
});

test('redundant instructions, progress cells and mismatch messages are absent',()=>{
 const html=read('index.html'),js=read('hsk-writing-modal.js');
 for(const copy of ['Ô 1 / 10','Ô này gồm 1 nét','Hãy viết lại từ nét 1','Chưa khớp nét mẫu','menu14-stroke-progress','menu14-step-instruction','menu14-quiz-status']) {
  assert.ok(!html.includes(copy), 'obsolete interface copy remains: '+copy);
  assert.ok(!js.includes(copy), 'obsolete UI copy remains in runtime: '+copy);
 }
});

test('HSK modal and stroke engine assets use matching versioned URLs and app shell cache',()=>{
 const html=read('index.html'),sw=read('sw.js');
 for(const marker of ['hsk-stroke-engine-v1-20270101d','hsk-writing-modal-v1-20270101k']){assert.ok(html.includes(marker));assert.ok(sw.includes(marker));}
 assert.match(sw,/hoc-trung-app-shell-v43-0-hsk-writing-modal-20270101k/);
 assert.match(html,/hsk-dictionary\.js\?v=hsk-v10-writing-modal-20270101d/);
});

test('the two squares are clones: equal size, equal position, no static Hanzi, no clipped grid',()=>{
 const html=read('index.html'),js=read('hsk-writing-modal.js'),engine=read('hsk-stroke-engine.js');
 assert.doesNotMatch(html,/<span class="hsk-writing-fallback"[^>]*>[\u3400-\u9FFF]/,'the model stage must not ship a static Hanzi placeholder');
 assert.match(engine,/function clearHost\(target\)/);
 assert.match(engine,/options\.hanziWriter\.create\(clearHost\(target\), char, writerConfig\)/);
 const square='var\\(--hsk-writing-square,min\\(100%,calc\\(\\(100vh - 250px\\)\\/2\\)\\)\\)';
 assert.match(html,new RegExp('\\.hsk-writing-dialog\\{[^}]*--hsk-writing-square:min\\(100%,calc\\(\\(100vh - 250px\\)\\/2\\)\\)'));
 assert.match(html,new RegExp('\\.hsk-writing-stage\\{width:'+square+';height:'+square+';max-width:420px;max-height:420px;aspect-ratio:1\\/1'));
 assert.match(html,/@supports\(height:100dvh\)\{\.hsk-writing-dialog\{--hsk-writing-square:min\(100%,calc\(\(100dvh - 250px\)\/2\)\)/);
 assert.doesNotMatch(html,/\.hsk-writing-stage\{width:clamp\(136px,42vw,168px\)\}/,'both squares must not fall back to the small fixed size');
 // One measured square drives both stages, so the animation and the practice grid cannot drift apart
 // and can never be taller than the dialog (which used to clip the bottom of the practice grid).
 assert.match(js,/function fitSquares\(\)\{/);
 assert.match(js,/dialog\.clientHeight-px\(dcs\.paddingTop\)-px\(dcs\.paddingBottom\)/);
 assert.match(js,/\(innerHeight-chrome\)\/2/);
 assert.match(js,/setProperty\('--hsk-writing-square',size\+'px'\)/);
 assert.match(js,/addEventListener\('resize',\(\)=>\{if\(!modal\.hidden\)fitSquares\(\);\}/);
 // The practice SVG draws at .88 scale with a 61/1024 inset, so the writer padding must use the
 // same ratio or the two characters render at different sizes.
 assert.match(js,/GLYPH_INSET_RATIO=\.06/);
 assert.match(js,/padding:Math\.round\(size\*GLYPH_INSET_RATIO\)/);
 assert.match(js,/translate\(61 61\) scale\(\.88\)/);
 assert.ok(Math.abs(61/1024-.06)<.001,'the model padding ratio must match the practice SVG inset');
 const model=html.match(/id="hsk-writing-model" class="([^"]+)"/)[1].split(' ');
 const board=html.match(/id="hsk-writing-board" class="([^"]+)"/)[1].split(' ');
 for(const shared of ['hsk-writing-stage','hsk-writing-board']){
  assert.ok(model.includes(shared)&&board.includes(shared),'model animation and practice board must share '+shared);
 }
});