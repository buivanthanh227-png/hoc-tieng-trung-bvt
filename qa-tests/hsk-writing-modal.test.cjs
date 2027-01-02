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
 assert.match(html,/id="hsk-writing-char-list"[^>]*hidden/,'the character picker starts hidden');
 const modelClass=html.match(/id="hsk-writing-model" class="([^"]+)"/)[1];
 const boardClass=html.match(/id="hsk-writing-board" class="([^"]+)"/)[1];
 assert.equal(modelClass,boardClass,'the model cell must be a copy of the practice grid');
 assert.match(html,/id="hsk-writing-restart"[^>]*>↻ Bắt đầu lại<\/button>/);
 assert.match(html,/id="hsk-writing-toggle-sample"[^>]*>Ẩn nét vẽ mẫu<\/button>/);
 assert.match(html,/\.hsk-writing-model-panel\{[^}]*margin-bottom/);
 assert.doesNotMatch(html,/hsk-writing-model-stage/,'no rule may override the shared square sizing');
 assert.match(html,/hsk-writing-model/);
 assert.match(html,/hsk-writing-board/);
});

test('top model animation loops automatically without a restart button or forced three-second wait',()=>{
 const html=read('index.html'),js=read('hsk-writing-modal.js');
 // Same writer contract as the Menu 1.1 stroke panel: the library draws the stroke order and loops
 // it; only the layout differs here.
 assert.match(js,/engine\.createWriter\(el\.model,activeChar,writerOptions\(el\.model\)\)/);
 assert.match(js,/writer\.play\(\)/);
 assert.match(js,/delayBetweenStrokes:360/);
 assert.match(js,/delayBetweenLoops:3000/);
 assert.match(js,/strokeAnimationSpeed:1\.15/);
 assert.match(js,/renderer:'canvas'/);
 assert.match(js,/writer\.updateDimensions\(\{width:options\.width,height:options\.height,padding:options\.padding\}\)/);
 assert.match(js,/engine\.loadCharacterData\(activeChar\)/);
 assert.doesNotMatch(html,/id="hsk-writing-model-restart"/);
 assert.doesNotMatch(html,/hsk-writing-char-picker/);
 assert.match(js,/activeChars=chars;/);
 // The product rule: the character picker appears only when the word has exactly two Hanzi
 // characters; one character or three or more characters keep it hidden.
 assert.match(js,/function syncCharacterPicker\(\)\{/);
 assert.match(js,/el\.charList\.hidden=activeChars\.length!==2/);
 assert.match(js,/activeChars\.map\(\(char,index\)=>\{/);
 assert.match(js,/button\.dataset\.index=String\(index\)/);
 assert.match(js,/if\(index===activeIndex\)button\.setAttribute\('aria-current','true'\)/);
 assert.match(js,/el\.charList\?\.addEventListener\('click',event=>\{const button=event\.target\.closest\('\.hsk-writing-char'\);if\(!button\)return;/);
 assert.match(js,/if\(!Number\.isInteger\(index\)\|\|index===activeIndex\|\|index>=activeChars\.length\)return;loadCharacter\(index\);/);
 assert.doesNotMatch(js,/el\.charList\.hidden=activeChars\.length<2/,'a three character word must not expose the picker');
 assert.match(js,/activeChars\.length!==2/,'exactly two Hanzi characters is the only case that shows the picker');
 assert.doesNotMatch(js,/nextChar/);
 assert.match(html,/\.hsk-writing-char\[aria-current="true"\]\{[^}]*border-color:#115e59[^}]*color:#fff/,'the active character must stand out from the idle buttons');
 // The practice panel carries no heading row of its own, and its two buttons sit in the middle.
 assert.doesNotMatch(html,/Ô ly luyện viết<\/h3>/,'the practice heading row must be gone');
 assert.doesNotMatch(html,/hsk-writing-model-heading/);
 assert.match(html,/\.hsk-writing-controls\{[^}]*justify-content:center/,'the practice buttons must be centred');
 // Both cells share one tianzige background: two diagonals plus a centred horizontal and vertical line,
 // drawn as a single SVG stroke so all four lines keep the same colour and weight on every screen.
 const boardRule=html.match(/\.hsk-writing-board\{background-color:[^}]*\}/)[0];
 const gridSvg=decodeURIComponent(boardRule.match(/data:image\/svg\+xml,([^")]*)/)[1]);
 assert.match(gridSvg,/M50 0V100/,'the grid needs the vertical centre line');
 assert.match(gridSvg,/M0 50H100/,'the grid needs the horizontal centre line');
 assert.match(gridSvg,/M0 0L100 100/,'the grid needs the first diagonal');
 assert.match(gridSvg,/M100 0L0 100/,'the grid needs the second diagonal');
 assert.equal((gridSvg.match(/stroke='/g)||[]).length,1,'all four lines must share one stroke colour');
 assert.equal((gridSvg.match(/stroke-width='/g)||[]).length,1,'all four lines must share one stroke width');
 assert.match(gridSvg,/stroke='#e7d7c2'/,'the grid keeps the soft pencil tone');
 assert.doesNotMatch(boardRule,/linear-gradient/,'the grid must not fall back to uneven gradients');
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
 for(const marker of ['hsk-stroke-engine-v1-20270101d','hsk-writing-modal-v2-20270103a']){assert.ok(html.includes(marker));assert.ok(sw.includes(marker));}
 assert.match(sw,/hoc-trung-app-shell-v43-0-tinh-gon-1-0-20270103b/);
 assert.match(html,/hsk-dictionary\.js\?v=hsk-v12-tinh-gon-1-0-20270103b/);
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
 assert.match(js,/function dialogCap\(dialog\)\{const cs=getComputedStyle\(dialog\);const cap=parseFloat\(cs\.maxHeight\)/,'the size must use the dialog height cap, which already excludes the safe areas');
 assert.match(js,/\(available-chromeHeight\(dialog,panels\)\)\/2/);
 assert.match(js,/setProperty\('--hsk-writing-square',size\+'px'\)/);
 // A late-settling phone viewport used to keep a too-large square and clip the practice grid, so the fit
 // is verified against the rendered dialog and the visual viewport and shrunk until nothing overflows.
 assert.match(js,/const excess=Math\.max\(dialog\.scrollHeight-dialog\.clientHeight,rect\.bottom-viewport, -rect\.top\)/);
 assert.match(js,/size-=Math\.ceil\(excess\/2\)\+1/);
 assert.match(js,/function scheduleFit\(\)\{/);
 assert.match(js,/new ResizeObserver\(scheduleFit\)/);
 assert.match(js,/addEventListener\('resize',scheduleFit/);
 assert.match(js,/addEventListener\('orientationchange',scheduleFit/);
 assert.match(js,/visualViewport\.addEventListener\('resize',scheduleFit/);
 assert.match(js,/setTimeout\(\(\)=>\{if\(!modal\.hidden\)fitSquares\(\);\},260\)/,'the fit must be re-run after the phone viewport settles');
 // One padding function feeds the writer and the grid: two different insets used to render the same
 // character at two different sizes (the writer clamps its padding, the grid used a fixed ratio).
 assert.match(js,/function glyphPadding\(size\)\{return Math\.max\(3,Math\.min\(8,Math\.round\(size\*\.035\)\)\);\}/);
 assert.match(js,/padding:glyphPadding\(size\)/,'the writer padding must come from the shared helper');
 assert.match(js,/const padding=glyphPadding\(size\)/,'the grid padding must come from the shared helper');
 assert.match(js,/const CHAR_TOP=-124,CHAR_BOTTOM=900,CHAR_SIZE=1024;/,'the stroke data shares Hanzi Writer\'s character box');
 // Hanzi Writer flips the data around y=900, not around 1024; flipping around 1024 pushed the practice
 // character 124 data units (about 38px) below the animated one.
 assert.match(js,/translate\('\+padding\+' '\+padding\+'\) scale\('\+scale\.toFixed\(6\)\+'\) translate\(0 '\+CHAR_BOTTOM\+'\) scale\(1 -1\)/);
 assert.equal(js.match(/translate\(0 1024\) scale\(1 -1\)/g),null,'nothing may flip around 1024');
 assert.match(js,/viewBox="0 0 '\+size\+' '\+size\+'"/,'the grid viewBox is the cell size in pixels so one number drives both cells');
 // The clip rect lives in viewBox units, so it must wrap the glyph transform; on the transformed group
 // it would be read in stroke-data units and clip the character away.
 assert.match(js,/clip-path="url\(#'\+clipId\+'\)"><g transform="translate\('/,'the clip must wrap the glyph transform');
 assert.match(js,/y:CHAR_BOTTOM-Math\.max\(CHAR_TOP,Math\.min\(CHAR_BOTTOM,\(sy-g\.padding\)\/g\.scale\)\)/,'pointer mapping must invert the glyph transform');
 assert.match(html,/\.hsk-writing-guide\{[^}]*opacity:\.62/,'only the practice glyph stays faint');
 const model=html.match(/id="hsk-writing-model" class="([^"]+)"/)[1].split(' ');
 const board=html.match(/id="hsk-writing-board" class="([^"]+)"/)[1].split(' ');
 for(const shared of ['hsk-writing-stage','hsk-writing-board']){
  assert.ok(model.includes(shared)&&board.includes(shared),'model animation and practice board must share '+shared);
 }
});
test('the dialog header names the character and how many strokes it has',()=>{
 const js=read('hsk-writing-modal.js'),html=read('index.html');
 assert.match(html,/<p id="hsk-writing-detail"><\/p>/,'the line under the title must exist');
 assert.match(js,/function showStrokeCount\(char,count\)\{/);
 assert.match(js,/span\.className='hsk-writing-detail-hanzi'/);
 assert.match(js,/' có '\+count\+' nét'/,'the wording must read "<character> có <n> nét"');
 assert.match(js,/showStrokeCount\(activeChar,data\.strokes\.length\)/,'the count must come from the loaded stroke data of the current character');
 assert.match(html,/#hsk-writing-detail\{[^}]*color:#0f766e/,'the line keeps the teal of the title');
 assert.match(html,/#hsk-writing-detail \.hsk-writing-detail-hanzi\{[^}]*color:#b42318/,'the character itself must be red');
});
