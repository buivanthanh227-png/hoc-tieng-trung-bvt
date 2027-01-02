/* HSK cumulative handwriting modal: Menu 1.1 stroke-order animation above a Tianzige practice grid. */
(function(){
'use strict';
const $=id=>document.getElementById(id),modal=$('hsk-writing-modal');
if(!modal||!window.BVTHSKStrokeEngine)return;
const engine=window.BVTHSKStrokeEngine();
const el={title:$('hsk-writing-title'),charList:$('hsk-writing-char-list'),detail:$('hsk-writing-detail'),model:$('hsk-writing-model'),board:$('hsk-writing-board'),restart:$('hsk-writing-restart'),sample:$('hsk-writing-toggle-sample'),close:$('hsk-writing-close')};
let activeWord=null,activeChars=[],activeIndex=0,activeChar='',data=null,modelWriter=null,modelObserver=null,practiceStage=0,currentStroke=0,stageDrawings=[],drawing=[],pointer=null,showSample=true,transitionTimer=null,selectionToken=0,returnFocus=null,oldOverflow='';
const HANZI_RE=/[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u{20000}-\u{2FA1F}]/u;
const hanzi=value=>[...String(value||'')].filter(ch=>HANZI_RE.test(ch));
const px=value=>{const n=parseFloat(value);return Number.isFinite(n)?n:0;};
// One padding number feeds the animation writer and the practice grid, so both cells draw the
// character at the same size and position: the grid SVG uses a pixel viewBox and the very same inset.
// Hanzi Writer places its characters in a 1024x1024 box whose vertical bounds are -124..900, so the
// stroke data must be flipped around 900 (not 1024) to land on the same pixels the writer draws.
const CHAR_TOP=-124,CHAR_BOTTOM=900,CHAR_SIZE=1024;
function glyphPadding(size){return Math.max(3,Math.min(8,Math.round(size*.035)));}
function boardGeometry(){const size=Math.round(el.board.clientWidth)||Math.round(el.board.getBoundingClientRect().width)||360;const padding=glyphPadding(size);return {size,padding,scale:(size-padding*2)/CHAR_SIZE};}
function stageSize(target){const w=Math.max(80,Math.floor(Number(target&&target.clientWidth)||210)),h=Math.max(80,Math.floor(Number(target&&target.clientHeight)||w));return Math.min(w,h);}
// Same writer contract as the Menu 1.1 stroke panel: canvas renderer, matching padding, looping order.
function writerOptions(target){
 const width=Math.max(80,Math.floor(Number(target&&target.clientWidth)||210)),height=Math.max(80,Math.floor(Number(target&&target.clientHeight)||width)),size=Math.min(width,height);
 return {width,height,padding:glyphPadding(size),renderer:'canvas',showOutline:false,strokeColor:'#b91c1c',outlineColor:'#cbd5e1',delayBetweenStrokes:360,delayBetweenLoops:3000,strokeAnimationSpeed:1.15};
}
function fitModelWriter(){const writer=modelWriter&&modelWriter.writer;if(!writer||typeof writer.updateDimensions!=='function'||!el.model.clientWidth)return;const options=writerOptions(el.model);const canvas=el.model.querySelector('canvas');if(canvas&&canvas.width===options.width&&canvas.height===options.height)return;try{writer.updateDimensions({width:options.width,height:options.height,padding:options.padding});}catch(_){}}
function stopModel(){if(modelWriter){try{modelWriter.destroy();}catch(_){}modelWriter=null;}}
// The viewBox is the cell size in CSS pixels, so the glyph transform is expressed in the same pixel
// units the writer receives and the two characters cannot drift apart.
function tianzige(inner,clipId,label){const {size,padding,scale}=boardGeometry();const span=size-padding*2;// The clip rect belongs to the viewBox space, so it must sit on a group outside the glyph transform;
// put on the transformed group it would be read in stroke-data units and hide the character.
return '<svg class="hsk-writing-svg" viewBox="0 0 '+size+' '+size+'" preserveAspectRatio="xMidYMid meet" aria-label="'+label+'"><defs><clipPath id="'+clipId+'"><rect x="'+padding+'" y="'+padding+'" width="'+span+'" height="'+span+'"/></clipPath></defs><g clip-path="url(#'+clipId+')"><g transform="translate('+padding+' '+padding+') scale('+scale.toFixed(6)+') translate(0 '+CHAR_BOTTOM+') scale(1 -1)">'+inner+'</g></g></svg>';}
function boardSvg(path){const guides=showSample?data.strokes.slice(0,practiceStage+1).map(d=>'<path class="hsk-writing-guide" d="'+d+'"/>').join(''):'',median=data.medians[currentStroke]||[],start=median[0]||[512,512],dot=showSample?'<circle class="hsk-writing-start" cx="'+start[0]+'" cy="'+start[1]+'" r="22"/>':'',prior=stageDrawings.map(d=>'<path class="hsk-writing-user correct" d="'+d+'"/>').join('');return tianzige(guides+dot+prior+'<path class="hsk-writing-user" d="'+(path||'')+'"/>','hsk-writing-grid-clip','Ô ly luyện viết chữ '+activeChar);}
// Both squares are the same square. The size comes from the real dialog cap (max-height, which already
// excludes the safe-area insets), minus the measured header and control chrome; the result is then
// verified against the rendered dialog and shrunk until nothing overflows, so the lower square can
// never be clipped again on phones whose viewport settles late.
function dialogCap(dialog){const cs=getComputedStyle(dialog);const cap=parseFloat(cs.maxHeight);if(Number.isFinite(cap)&&cap>0)return cap;const viewport=window.visualViewport&&window.visualViewport.height?window.visualViewport.height:window.innerHeight;return Math.max(0,viewport-20);}
function chromeHeight(dialog,panels){const header=dialog.querySelector('.hsk-writing-header');let chrome=header?header.getBoundingClientRect().height:0;panels.forEach(panel=>{const ps=getComputedStyle(panel);chrome+=px(ps.paddingTop)+px(ps.paddingBottom)+px(ps.borderTopWidth)+px(ps.borderBottomWidth)+px(ps.marginTop)+px(ps.marginBottom);[...panel.children].forEach(child=>{if(child===el.model||child===el.board)return;const ccs=getComputedStyle(child);chrome+=child.getBoundingClientRect().height+px(ccs.marginTop)+px(ccs.marginBottom);});});return chrome;}
function fitSquares(){const dialog=modal.querySelector('.hsk-writing-dialog');if(!dialog||modal.hidden)return;const panels=[...dialog.querySelectorAll('.hsk-writing-panel')];if(panels.length<2)return;const dcs=getComputedStyle(dialog);const available=dialogCap(dialog)-px(dcs.paddingTop)-px(dcs.paddingBottom);const widthLimit=Math.min(...panels.map(panel=>panel.clientWidth-px(getComputedStyle(panel).paddingLeft)-px(getComputedStyle(panel).paddingRight)));let size=Math.floor(Math.min(widthLimit,(available-chromeHeight(dialog,panels))/2));if(!(size>0))return;const before=dialog.style.getPropertyValue('--hsk-writing-square');dialog.style.setProperty('--hsk-writing-square',size+'px');for(let guard=0;guard<4;guard++){const rect=dialog.getBoundingClientRect();const viewport=window.visualViewport&&window.visualViewport.height?window.visualViewport.height:window.innerHeight;const excess=Math.max(dialog.scrollHeight-dialog.clientHeight,rect.bottom-viewport, -rect.top);if(excess<=0)break;size-=Math.ceil(excess/2)+1;if(size<80)break;dialog.style.setProperty('--hsk-writing-square',size+'px');}fitModelWriter();if(before!==dialog.style.getPropertyValue('--hsk-writing-square')&&data&&pointer===null&&!transitionTimer)draw(pathD());}
let fitQueued=false;
function scheduleFit(){if(fitQueued||modal.hidden)return;fitQueued=true;const run=()=>{fitQueued=false;if(!modal.hidden)fitSquares();};if(typeof requestAnimationFrame==='function')requestAnimationFrame(run);else setTimeout(run,0);}
function watchViewport(){
 if(modelObserver){try{modelObserver.disconnect();}catch(_){}modelObserver=null;}
 if(typeof ResizeObserver==='undefined')return;
 const dialog=modal.querySelector('.hsk-writing-dialog');
 modelObserver=new ResizeObserver(scheduleFit);
 if(dialog)modelObserver.observe(dialog);
 if(el.model)modelObserver.observe(el.model);
}
function clearTransition(){if(transitionTimer){clearTimeout(transitionTimer);transitionTimer=null;}}
// Every character of the word gets a button, so words of three or more characters can be switched
// just like two character words; a single character word shows no picker at all.
function syncCharacterPicker(){if(!el.charList)return;el.charList.hidden=activeChars.length<2;el.charList.replaceChildren(...activeChars.map((char,index)=>{const button=document.createElement('button');button.type='button';button.className='hsk-writing-char';button.dataset.index=String(index);button.textContent=char;button.setAttribute('aria-label','Luyện viết chữ '+char);if(index===activeIndex)button.setAttribute('aria-current','true');return button;}));}
function showStrokeCount(char,count){const span=document.createElement('span');span.className='hsk-writing-detail-hanzi';span.textContent=char;el.detail.replaceChildren(span,document.createTextNode(' có '+count+' nét'));}
function pathD(){return drawing.map((p,i)=>(i?'L':'M')+p.x.toFixed(1)+' '+p.y.toFixed(1)).join(' ');}
function draw(path){el.board.innerHTML=boardSvg(path);const svg=el.board.querySelector('svg');if(!svg||practiceStage>=data.strokes.length)return;for(const name of ['pointerdown','pointermove','pointerup','pointercancel'])svg.addEventListener(name,handlers[name]);}
function point(event,svg){const r=svg.getBoundingClientRect(),g=boardGeometry(),sx=(event.clientX-r.left),sy=(event.clientY-r.top);return{x:Math.max(0,Math.min(CHAR_SIZE,(sx-g.padding)/g.scale)),y:CHAR_BOTTOM-Math.max(CHAR_TOP,Math.min(CHAR_BOTTOM,(sy-g.padding)/g.scale))};}
function resample(points,count){if(!points||points.length<2)return[];const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));const total=lengths.at(-1);if(total<1)return[];const out=[];let j=1;for(let i=0;i<count;i++){const t=total*i/(count-1);while(j<lengths.length-1&&lengths[j]<t)j++;const a=lengths[j-1],b=lengths[j],k=b===a?0:(t-a)/(b-a);out.push([points[j-1][0]+(points[j][0]-points[j-1][0])*k,points[j-1][1]+(points[j][1]-points[j-1][1])*k]);}return out;}
function matchesStroke(){const user=resample(drawing.map(p=>[p.x,p.y]),32),guide=resample(data.medians[currentStroke]||[],32);if(user.length<24||guide.length<2)return false;let sum=0,near=0;for(let i=0;i<32;i++){const d=Math.hypot(user[i][0]-guide[i][0],user[i][1]-guide[i][1]);sum+=d;if(d<190)near++;}const start=Math.hypot(user[0][0]-guide[0][0],user[0][1]-guide[0][1]),end=Math.hypot(user[31][0]-guide[31][0],user[31][1]-guide[31][1]);return sum/32<155&&near/32>=.72&&start<230&&end<230;}
function redraw(){const p=el.board.querySelector('.hsk-writing-user');if(p)p.setAttribute('d',pathD());}
function down(event){if(transitionTimer||practiceStage>=data.strokes.length||pointer!==null)return;pointer=event.pointerId;try{event.currentTarget.setPointerCapture(pointer);}catch(_){}drawing=[point(event,event.currentTarget)];redraw();event.preventDefault();}
function move(event){if(pointer!==event.pointerId)return;drawing.push(point(event,event.currentTarget));redraw();event.preventDefault();}
function drawComplete(){const paths=data.strokes.map(d=>'<path d="'+d+'" class="hsk-writing-complete"/>').join('');el.board.innerHTML=tianzige(paths,'hsk-writing-grid-clip','Ô ly luyện viết chữ '+activeChar);}
function up(event){if(pointer!==event.pointerId)return;move(event);pointer=null;if(matchesStroke()){stageDrawings.push(pathD());el.board.querySelector('.hsk-writing-user')?.classList.add('correct');clearTransition();transitionTimer=setTimeout(()=>{transitionTimer=null;if(currentStroke>=practiceStage){practiceStage++;currentStroke=0;stageDrawings=[];}else currentStroke++;drawing=[];if(practiceStage>=data.strokes.length)drawComplete();else draw('');},450);}else{clearTransition();transitionTimer=setTimeout(()=>{transitionTimer=null;drawing=[];draw('');},320);}}
function cancel(event){if(pointer!==event.pointerId)return;pointer=null;drawing=[];draw('');}
const handlers={pointerdown:down,pointermove:move,pointerup:up,pointercancel:cancel};
function resetPractice(){clearTransition();pointer=null;drawing=[];practiceStage=0;currentStroke=0;stageDrawings=[];if(data)draw('');}
async function loadCharacter(index){
 const token=++selectionToken;
 clearTransition();stopModel();
 activeIndex=index;activeChar=activeChars[index];practiceStage=0;currentStroke=0;stageDrawings=[];drawing=[];pointer=null;data=null;
 el.title.textContent='Luyện viết';el.detail.textContent='';syncCharacterPicker();
 el.model.innerHTML='<span class="hsk-writing-fallback" aria-hidden="true"></span>';
 el.board.innerHTML='<span class="hsk-writing-fallback">✍</span>';
 try{
  const loaded=await engine.loadCharacterData(activeChar);
  if(token!==selectionToken)return;
  data=loaded;
  if(!Array.isArray(data.strokes)||!Array.isArray(data.medians)||!data.strokes.length||data.strokes.length!==data.medians.length)throw new Error('Stroke data is incomplete');
  showStrokeCount(activeChar,data.strokes.length);
  fitSquares();
  const writer=await engine.createWriter(el.model,activeChar,writerOptions(el.model));
  if(token!==selectionToken){try{writer.destroy();}catch(_){}return;}
  modelWriter=writer;
  writer.play();
  watchViewport();
  draw('');
 }catch(error){
  if(token!==selectionToken)return;
  stopModel();fitSquares();
  el.model.innerHTML='<span class="hsk-writing-fallback" aria-hidden="true"></span>';
  el.board.innerHTML='<span class="hsk-writing-fallback">Không tải được dữ liệu nét</span>';
 }
}
function open(row){const word=String(row?.word||row?.[0]||'').trim(),chars=hanzi(word);if(!chars.length)return false;activeWord=row;activeChars=chars;activeIndex=0;syncCharacterPicker();returnFocus=document.activeElement;if(modal.hidden){oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';}modal.hidden=false;fitSquares();watchViewport();setTimeout(()=>{if(!modal.hidden)fitSquares();},260);setTimeout(()=>{if(!modal.hidden)fitSquares();},620);loadCharacter(0);requestAnimationFrame(()=>el.close?.focus({preventScroll:true}));return true;}
function close(){if(modal.hidden)return;modal.hidden=true;clearTransition();selectionToken++;stopModel();if(modelObserver){try{modelObserver.disconnect();}catch(_){}modelObserver=null;}data=null;pointer=null;drawing=[];document.body.style.overflow=oldOverflow;const target=returnFocus;returnFocus=null;if(target?.isConnected)target.focus({preventScroll:true});}
el.charList?.addEventListener('click',event=>{const button=event.target.closest('.hsk-writing-char');if(!button)return;const index=Number(button.dataset.index);if(!Number.isInteger(index)||index===activeIndex||index>=activeChars.length)return;loadCharacter(index);});el.restart.addEventListener('click',resetPractice);el.sample.addEventListener('click',()=>{showSample=!showSample;el.sample.textContent=showSample?'Ẩn nét vẽ mẫu':'Hiện nét vẽ mẫu';if(data&&practiceStage<data.strokes.length)draw(pathD());});el.close.addEventListener('click',close);modal.querySelectorAll('[data-hsk-writing-close]').forEach(node=>node.addEventListener('click',close));document.addEventListener('keydown',event=>{if(!modal.hidden&&event.key==='Escape'){event.preventDefault();close();}});
window.addEventListener('resize',scheduleFit,{passive:true});
window.addEventListener('orientationchange',scheduleFit,{passive:true});
if(window.visualViewport&&typeof window.visualViewport.addEventListener==='function')window.visualViewport.addEventListener('resize',scheduleFit,{passive:true});
window.BVTHSKWriting={open,close,fitSquares};
})();
