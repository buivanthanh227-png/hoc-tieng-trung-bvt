/* HSK cumulative handwriting modal: animated stroke order + progressive Tianzige practice. */
(function(){
'use strict';
const $=id=>document.getElementById(id),modal=$('hsk-writing-modal');
if(!modal||!window.BVTHSKStrokeEngine)return;
const engine=window.BVTHSKStrokeEngine();
const el={title:$('hsk-writing-title'),nextChar:$('hsk-writing-next-char'),detail:$('hsk-writing-detail'),model:$('hsk-writing-model'),board:$('hsk-writing-board'),restart:$('hsk-writing-restart'),sample:$('hsk-writing-toggle-sample'),close:$('hsk-writing-close')};
let activeWord=null,activeChars=[],activeIndex=0,activeChar='',data=null,modelTimer=null,modelRun=0,practiceStage=0,currentStroke=0,stageDrawings=[],drawing=[],pointer=null,showSample=true,transitionTimer=null,selectionToken=0,returnFocus=null,oldOverflow='';
const HANZI_RE=/[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u{20000}-\u{2FA1F}]/u;
const hanzi=value=>[...String(value||'')].filter(ch=>HANZI_RE.test(ch));
const px=value=>{const n=parseFloat(value);return Number.isFinite(n)?n:0;};
// One Tianzige renderer feeds both squares, so the animation cell and the practice cell stay clones.
function tianzige(inner,clipId,label,extraDefs){return '<svg class="hsk-writing-svg" viewBox="0 0 1024 1024" preserveAspectRatio="xMidYMid meet" aria-label="'+label+'"><defs><clipPath id="'+clipId+'"><rect x="27" y="27" width="970" height="970"/></clipPath>'+(extraDefs||'')+'</defs><g clip-path="url(#'+clipId+')" transform="translate(61 61) scale(.88) translate(0 1024) scale(1 -1)">'+inner+'</g></svg>';}
function boardSvg(path){const guides=showSample?data.strokes.slice(0,practiceStage+1).map(d=>'<path class="hsk-writing-guide" d="'+d+'"/>').join(''):'',median=data.medians[currentStroke]||[],start=median[0]||[512,512],dot=showSample?'<circle class="hsk-writing-start" cx="'+start[0]+'" cy="'+start[1]+'" r="22"/>':'',prior=stageDrawings.map(d=>'<path class="hsk-writing-user correct" d="'+d+'"/>').join('');return tianzige(guides+dot+prior+'<path class="hsk-writing-user" d="'+(path||'')+'"/>','hsk-writing-grid-clip','Ô ly luyện viết chữ '+activeChar);}
function medianPath(median){return 'M'+median.map(p=>p[0]+' '+p[1]).join(' L');}
function modelSvg(){const defs=data.medians.map((m,i)=>'<clipPath id="hsk-writing-model-clip-'+i+'"><path class="hsk-writing-model-reveal" d="'+medianPath(m||[])+'"/></clipPath>').join(''),paths=data.strokes.map((d,i)=>'<path class="hsk-writing-model-stroke" d="'+d+'" clip-path="url(#hsk-writing-model-clip-'+i+')"/>').join('');return tianzige(paths,'hsk-writing-model-grid-clip','Chữ mẫu '+activeChar,defs);}
function stopModel(){modelRun++;if(modelTimer){clearInterval(modelTimer);modelTimer=null;}}
// Replays the stroke order on a loop. Every frame recomputes the schedule from the elapsed time,
// so the reveal stays correct even when a frame is dropped; each stroke is written along its median
// and its clip is dropped once complete so the finished glyph keeps full weight.
function playModel(){
 stopModel();
 if(!data||!data.strokes.length)return;
 const run=modelRun,total=data.strokes.length;
 const strokeMs=Math.max(220,Math.min(420,Math.round(1400/total))),gapMs=70,holdMs=1500;
 const cycle=total*(strokeMs+gapMs)+holdMs;
 el.model.innerHTML=modelSvg();
 const clips=[...el.model.querySelectorAll('.hsk-writing-model-reveal')],glyphs=[...el.model.querySelectorAll('.hsk-writing-model-stroke')];
 clips.forEach(node=>{const length=typeof node.getTotalLength==='function'?node.getTotalLength():0;node.style.strokeDasharray=String(length||1);node.style.strokeDashoffset=String(length||1);node.dataset.length=String(length||1);});
 const started=performance.now();
 modelTimer=setInterval(()=>{
  if(run!==modelRun){clearInterval(modelTimer);modelTimer=null;return;}
  const elapsed=performance.now()-started;
  if(elapsed>=cycle){clearInterval(modelTimer);modelTimer=null;playModel();return;}
  clips.forEach((node,index)=>{
   const local=elapsed-index*(strokeMs+gapMs);
   const progress=local<=0?0:Math.min(1,local/strokeMs);
   node.style.strokeDashoffset=String(parseFloat(node.dataset.length)*(1-progress));
   if(progress>=1)glyphs[index].removeAttribute('clip-path');
  });
 },16);
}
// Both squares are the same square: size them from the real dialog height so the pair plus the header
// and controls always fit one screen instead of being clipped by the dialog.
function fitSquares(){const dialog=modal.querySelector('.hsk-writing-dialog');if(!dialog)return;const panels=[...dialog.querySelectorAll('.hsk-writing-panel')];if(panels.length<2)return;const dcs=getComputedStyle(dialog);const innerHeight=dialog.clientHeight-px(dcs.paddingTop)-px(dcs.paddingBottom);const header=dialog.querySelector('.hsk-writing-header');let chrome=header?header.getBoundingClientRect().height:0,widthLimit=Infinity;panels.forEach(panel=>{const ps=getComputedStyle(panel);chrome+=px(ps.paddingTop)+px(ps.paddingBottom)+px(ps.borderTopWidth)+px(ps.borderBottomWidth)+px(ps.marginTop)+px(ps.marginBottom);widthLimit=Math.min(widthLimit,panel.clientWidth-px(ps.paddingLeft)-px(ps.paddingRight));[...panel.children].forEach(child=>{if(child===el.model||child===el.board)return;const ccs=getComputedStyle(child);chrome+=child.getBoundingClientRect().height+px(ccs.marginTop)+px(ccs.marginBottom);});});const size=Math.floor(Math.min(widthLimit,(innerHeight-chrome)/2));if(!(size>0))return;dialog.style.setProperty('--hsk-writing-square',size+'px');}
function clearTransition(){if(transitionTimer){clearTimeout(transitionTimer);transitionTimer=null;}}
function syncCharacterButton(){if(!el.nextChar)return;const canSwitch=activeChars.length===2;el.nextChar.hidden=!canSwitch;if(canSwitch){const otherIndex=activeIndex===0?1:0;el.nextChar.textContent=activeChars[otherIndex];el.nextChar.setAttribute('aria-label','Chuyển sang luyện viết chữ '+activeChars[otherIndex]);}}
function pathD(){return drawing.map((p,i)=>(i?'L':'M')+p.x.toFixed(1)+' '+p.y.toFixed(1)).join(' ');}
function draw(path){el.board.innerHTML=boardSvg(path);const svg=el.board.querySelector('svg');if(!svg||practiceStage>=data.strokes.length)return;for(const name of ['pointerdown','pointermove','pointerup','pointercancel'])svg.addEventListener(name,handlers[name]);}
function point(event,svg){const r=svg.getBoundingClientRect(),sx=(event.clientX-r.left)/r.width*1024,sy=(event.clientY-r.top)/r.height*1024;return{x:Math.max(0,Math.min(1024,(sx-61)/.88)),y:1024-Math.max(0,Math.min(1024,(sy-61)/.88))};}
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
async function loadCharacter(index){const token=++selectionToken;clearTransition();stopModel();activeIndex=index;activeChar=activeChars[index];practiceStage=0;currentStroke=0;stageDrawings=[];drawing=[];pointer=null;data=null;el.title.textContent='Luyện viết';el.detail.textContent='';syncCharacterButton();el.model.innerHTML='<span class="hsk-writing-fallback" aria-hidden="true"></span>';el.board.innerHTML='<span class="hsk-writing-fallback">✍</span>';try{const loaded=await engine.loadCharacterData(activeChar);if(token!==selectionToken)return;data=loaded;if(!data||!Array.isArray(data.strokes)||!Array.isArray(data.medians)||!data.strokes.length||data.strokes.length!==data.medians.length)throw new Error('Stroke data is incomplete');fitSquares();playModel();draw('');}catch(error){if(token!==selectionToken)return;stopModel();fitSquares();el.model.innerHTML='<span class="hsk-writing-fallback" aria-hidden="true"></span>';el.board.innerHTML='<span class="hsk-writing-fallback">Không tải được dữ liệu nét</span>';}}
function open(row){const word=String(row?.word||row?.[0]||'').trim(),chars=hanzi(word);if(!chars.length)return false;activeWord=row;activeChars=chars;activeIndex=0;syncCharacterButton();returnFocus=document.activeElement;if(modal.hidden){oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';}modal.hidden=false;fitSquares();loadCharacter(0);requestAnimationFrame(()=>el.close?.focus({preventScroll:true}));return true;}
function close(){if(modal.hidden)return;modal.hidden=true;clearTransition();selectionToken++;stopModel();data=null;pointer=null;drawing=[];document.body.style.overflow=oldOverflow;const target=returnFocus;returnFocus=null;if(target?.isConnected)target.focus({preventScroll:true});}
el.nextChar?.addEventListener('click',()=>{if(activeChars.length===2)loadCharacter(activeIndex===0?1:0);});el.restart.addEventListener('click',resetPractice);el.sample.addEventListener('click',()=>{showSample=!showSample;el.sample.textContent=showSample?'Ẩn nét vẽ mẫu':'Hiện nét vẽ mẫu';if(data&&practiceStage<data.strokes.length)draw(pathD());});el.close.addEventListener('click',close);modal.querySelectorAll('[data-hsk-writing-close]').forEach(node=>node.addEventListener('click',close));document.addEventListener('keydown',event=>{if(!modal.hidden&&event.key==='Escape'){event.preventDefault();close();}});
window.addEventListener('resize',()=>{if(!modal.hidden)fitSquares();},{passive:true});
window.BVTHSKWriting={open,close,fitSquares};
})();
