/* Menu 1.4 — guided Hanzi handwriting, one stroke per Tianzige grid cell. */
(function(){
'use strict';
const $=id=>document.getElementById(id),root=$('menu14-stroke-tool');
if(!root||!window.BVTMenu14StrokeEngine)return;
const engine=window.BVTMenu14StrokeEngine();
const e={search:$('menu14-search'),level:$('menu14-level'),count:$('menu14-count'),results:$('menu14-results'),workspace:$('menu14-workspace'),word:$('menu14-selected-word'),meta:$('menu14-selected-meta'),picker:$('menu14-char-picker'),board:$('menu14-writing-board'),progress:$('menu14-stroke-progress'),prev:$('menu14-prev-page'),next:$('menu14-next-page'),page:$('menu14-page-info'),step:$('menu14-step-title'),instruction:$('menu14-step-instruction'),status:$('menu14-quiz-status'),sample:$('menu14-toggle-sample'),restart:$('menu14-restart'),statusLine:$('menu14-status')};
let words=[],activeWord=null,activeChars=[],activeCharIndex=0,data=null,currentStroke=0,practiceStage=0,stageDrawings=[],completed=false,showSample=true,pointer=null,drawing=[],searchTimer=null,selectionToken=0,initialized=false,transitionTimer=null;
const digit={'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};
function levels(v){const s=String(v||'');if(/七\s*[-–—~～至]\s*九级/.test(s))return[7,8,9];return[...s.matchAll(/([一二三四五六七八九])级/g)].map(m=>digit[m[1]]);}
function label(v){const a=levels(v);return a.length?'HSK '+a.join(' · '):String(v||'');}
function matches(row,selected){if(selected==='all')return true;const a=levels(selected),b=levels(row&&row.level);return a.length&&b.length?a.some(n=>b.includes(n)):String(row&&row.level)===String(selected);}
function chars(v){return engine.extractHanzi(v);}
function status(s,kind){e.status.textContent=s;e.status.className='smallprint'+(kind?' menu14-status-'+kind:'');}
function clearTimer(){if(transitionTimer)clearTimeout(transitionTimer);transitionTimer=null;}
function button(text,cls,fn){const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;b.addEventListener('click',fn);return b;}
let currentPage=1;
const PAGE_SIZE=20;
function renderResults(q,reset=true){
 q=String(q||'').trim();if(reset)currentPage=1;e.results.replaceChildren();
 if(!q&&e.level.value==='all'){e.count.textContent=words.length.toLocaleString('vi-VN')+' từ HSK · Chọn cấp độ HSK để duyệt danh sách, hoặc nhập chữ cần luyện.';syncPagination(0);return;}
 const pool=words.filter(r=>matches(r,e.level.value)&&(!q||r.word.includes(q)));
 const pageCount=Math.max(1,Math.ceil(pool.length/PAGE_SIZE));currentPage=Math.min(currentPage,pageCount);
 const from=(currentPage-1)*PAGE_SIZE,found=pool.slice(from,from+PAGE_SIZE);
 e.count.textContent=pool.length?(q?'Có '+pool.length.toLocaleString('vi-VN')+' kết quả':'Danh sách '+label(e.level.value)+' · '+pool.length.toLocaleString('vi-VN')+' từ'):'Không tìm thấy từ trong cấp độ đã chọn';
 found.forEach(r=>{const b=button('','menu14-result',()=>selectWord(r)),left=document.createElement('span'),w=document.createElement('b'),d=document.createElement('small'),a=document.createElement('span');w.textContent=r.word;d.textContent=label(r.level);left.append(w,d);a.className='suggestion-add';a.textContent='Luyện viết →';b.append(left,a);e.results.append(b);});
 syncPagination(pool.length,pageCount);
 if(!pool.length&&q&&chars(q).length)e.results.append(button('Luyện chữ '+q,'menu14-result',()=>selectWord({word:q,level:'Tự nhập'})));
}
function syncPagination(total,pageCount){
 const pages=pageCount||Math.max(1,Math.ceil(total/PAGE_SIZE));
 [e.prev,e.next].forEach(b=>{if(b)b.hidden=total<=PAGE_SIZE;});
 if(e.page)e.page.hidden=total<=PAGE_SIZE;
 if(e.prev)e.prev.disabled=currentPage<=1;
 if(e.next)e.next.disabled=currentPage>=pages;
 if(e.page)e.page.textContent='Trang '+(total?currentPage:0)+'/'+(total?pages:0)+' · '+total.toLocaleString('vi-VN')+' từ';
}
function renderPicker(){e.picker.replaceChildren();activeChars.forEach((c,i)=>{const b=button(c,'stroke-char-button'+(i===activeCharIndex?' active':''),()=>loadCharacter(i));b.setAttribute('aria-pressed',i===activeCharIndex?'true':'false');b.setAttribute('aria-label','Chọn chữ '+c);e.picker.append(b);});}
function poly(points,cls){const p=(points||[]).map(x=>[Number(x[0]),Number(x[1])]).filter(x=>x.every(Number.isFinite));return p.length?'<polyline class="'+cls+'" points="'+p.map(x=>x.join(',')).join(' ')+'"/>':'';}
function boardSvg(path){const guides=showSample?data.strokes.slice(0,practiceStage+1).map(d=>'<path class="menu14-guide-stroke" d="'+d+'"/>').join(''):'',med=data.medians[currentStroke]||[],start=med[0]||[512,512],dot=showSample?'<circle class="menu14-start-dot" cx="'+start[0]+'" cy="'+start[1]+'" r="22"/>':'',prior=stageDrawings.map(d=>'<path class="menu14-user-stroke correct" d="'+d+'"/>').join('');return'<svg class="menu14-grid-svg" viewBox="0 0 1024 1024" preserveAspectRatio="xMidYMid meet" aria-label="Ô ly số '+(practiceStage+1)+' với '+(practiceStage+1)+' nét"><rect x="8" y="8" width="1008" height="1008" class="menu14-grid-border"/><path d="M512 8V1016 M8 512H1016 M8 8L1016 1016 M1016 8L8 1016" class="menu14-grid-lines"/>'+guides+dot+prior+'<path class="menu14-user-stroke" d="'+(path||'')+'"/></svg>';}
function progress(){e.progress.replaceChildren();for(let i=0;i<data.strokes.length;i++){const x=document.createElement('span');x.className='menu14-progress-cell'+(i<practiceStage?' done':i===practiceStage&&!completed?' current':'');x.textContent=i<practiceStage?'✓':String(i+1);x.setAttribute('aria-label','Ô luyện '+(i+1)+' gồm '+(i+1)+' nét');e.progress.append(x);}}
function draw(path){e.board.innerHTML=boardSvg(path);const svg=e.board.querySelector('svg');if(!svg||completed)return;for(const ev of ['pointerdown','pointermove','pointerup','pointercancel'])svg.addEventListener(ev,handlers[ev]);}
function point(ev,svg){const r=svg.getBoundingClientRect();return{x:Math.max(0,Math.min(1024,(ev.clientX-r.left)/r.width*1024)),y:Math.max(0,Math.min(1024,(ev.clientY-r.top)/r.height*1024))};}
function pathD(){return drawing.map((p,i)=>(i?'L':'M')+p.x.toFixed(1)+' '+p.y.toFixed(1)).join(' ');}
function redraw(){const p=e.board.querySelector('.menu14-user-stroke');if(p)p.setAttribute('d',pathD());}
function resample(points,n){if(!points||points.length<2)return[];const lens=[0];for(let i=1;i<points.length;i++)lens.push(lens[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));const total=lens.at(-1);if(total<1)return[];const out=[];let j=1;for(let i=0;i<n;i++){const t=total*i/(n-1);while(j<lens.length-1&&lens[j]<t)j++;const a=lens[j-1],b=lens[j],k=b===a?0:(t-a)/(b-a);out.push([points[j-1][0]+(points[j][0]-points[j-1][0])*k,points[j-1][1]+(points[j][1]-points[j-1][1])*k]);}return out;}
function score(){const u=resample(drawing.map(p=>[p.x,p.y]),32),g=resample(data.medians[currentStroke]||[],32);if(u.length<24||g.length<2)return false;let sum=0,near=0;for(let i=0;i<32;i++){const d=Math.hypot(u[i][0]-g[i][0],u[i][1]-g[i][1]);sum+=d;if(d<190)near++;}const start=Math.hypot(u[0][0]-g[0][0],u[0][1]-g[0][1]),end=Math.hypot(u[31][0]-g[31][0],u[31][1]-g[31][1]);return sum/32<155&&near/32>=.72&&start<230&&end<230;}
function down(ev){if(completed||pointer!==null)return;pointer=ev.pointerId;try{ev.currentTarget.setPointerCapture(pointer);}catch(_){}drawing=[point(ev,ev.currentTarget)];redraw();ev.preventDefault();}
function move(ev){if(pointer!==ev.pointerId)return;drawing.push(point(ev,ev.currentTarget));redraw();ev.preventDefault();}
function up(ev){if(pointer!==ev.pointerId)return;move(ev);pointer=null;if(score()){status('Đúng rồi! Đã hoàn thành nét '+(currentStroke+1)+' trong ô luyện '+(practiceStage+1)+'.','success');stageDrawings.push(pathD());e.board.querySelector('.menu14-user-stroke')?.classList.add('correct');clearTimer();transitionTimer=setTimeout(()=>{transitionTimer=null;if(currentStroke>=practiceStage){practiceStage++;currentStroke=0;stageDrawings=[];}else currentStroke++;if(practiceStage>=data.strokes.length)finish();else renderStroke();},650);}else{status('Chưa khớp nét mẫu. Hãy thử lại, chú ý điểm bắt đầu và hướng viết.','error');clearTimer();transitionTimer=setTimeout(()=>{transitionTimer=null;drawing=[];draw('');},500);}}
function cancel(ev){if(pointer!==ev.pointerId)return;pointer=null;drawing=[];draw('');}
const handlers={pointerdown:down,pointermove:move,pointerup:up,pointercancel:cancel};
function renderStroke(){drawing=[];pointer=null;completed=false;e.step.textContent='Ô '+(practiceStage+1)+' / '+data.strokes.length+' · '+(practiceStage+1)+' NÉT';e.instruction.textContent='Ô này gồm '+(practiceStage+1)+' nét. Hãy viết lại từ nét 1 đến nét '+(practiceStage+1)+' theo mẫu.';status('Bắt đầu ô '+(practiceStage+1)+': viết lại đủ '+(practiceStage+1)+' nét theo đúng thứ tự.');e.sample.textContent=showSample?'Ẩn nét mẫu':'Hiện nét mẫu';e.restart.hidden=false;progress();draw('');}
function finish(){completed=true;drawing=[];pointer=null;e.step.textContent='HOÀN THÀNH · '+data.strokes.length+' Ô LUYỆN';e.instruction.textContent='Bạn đã viết xong chữ '+activeChars[activeCharIndex]+'. Mỗi ô đã được luyện lại đầy đủ các nét tích lũy.';status('Hoàn thành '+activeChars[activeCharIndex]+': đã luyện đủ '+data.strokes.length+' ô và '+(data.strokes.length*(data.strokes.length+1)/2)+' lượt nét.','success');const paths=data.strokes.map(d=>'<path d="'+d+'" class="menu14-complete-character"/>').join('');e.board.innerHTML='<svg class="menu14-grid-svg" viewBox="0 0 1024 1024"><rect x="8" y="8" width="1008" height="1008" class="menu14-grid-border"/><path d="M512 8V1016 M8 512H1016 M8 8L1016 1016 M1016 8L8 1016" class="menu14-grid-lines"/>'+paths+'</svg>';e.sample.hidden=true;e.restart.textContent='↻ Luyện lại chữ này';progress();}
async function loadCharacter(i){const token=++selectionToken;clearTimer();activeCharIndex=i;currentStroke=0;completed=false;data=null;renderPicker();e.board.innerHTML='<div class="menu14-board-loading">Đang chuẩn bị giấy ô ly…</div>';e.step.textContent='ĐANG TẢI CHỮ…';e.instruction.textContent='Đang tải dữ liệu thứ tự nét.';e.status.textContent='';e.sample.hidden=false;e.restart.hidden=false;try{const c=activeChars[i],[info,d]=await Promise.all([engine.getCharacterInfo(c),engine.loadCharacterData(c)]);if(token!==selectionToken)return;data=d;practiceStage=0;currentStroke=0;stageDrawings=[];if(!Array.isArray(d.strokes)||!Array.isArray(d.medians)||d.strokes.length!==d.medians.length)throw Error('Dữ liệu nét của chữ này chưa đầy đủ.');e.meta.textContent=(activeWord.level==='Tự nhập'?'Chữ nhập trực tiếp':label(activeWord.level))+' · '+d.strokes.length+' nét'+(info&&info.strokeCount!==d.strokes.length?' · Cần kiểm tra số nét':'');e.instruction.textContent='Mỗi ô tích lũy thêm một nét: ô 1 có 1 nét, ô 2 có 2 nét, ô 3 có 3 nét…';renderStroke();}catch(err){if(token!==selectionToken)return;e.board.innerHTML='<div class="menu14-board-loading">Không tải được dữ liệu nét.</div>';e.step.textContent='CHƯA THỂ LUYỆN CHỮ NÀY';status(err.message||'Lỗi tải dữ liệu nét.','error');}}
async function selectWord(row){const list=chars(row.word);if(!list.length){setStatusLine('Không tìm thấy chữ Hán trong từ đã chọn.');return;}activeWord=row;activeChars=list;activeCharIndex=0;e.workspace.hidden=false;e.word.textContent=row.word;e.meta.textContent=row.level==='Tự nhập'?'Chữ nhập trực tiếp':label(row.level);e.restart.textContent='↻ Bắt đầu lại';renderPicker();await loadCharacter(0);e.workspace.scrollIntoView({behavior:'smooth',block:'nearest'});}
function setStatusLine(s){e.statusLine.textContent=s;}
e.search.addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>renderResults(e.search.value),100);});
e.level.addEventListener('change',()=>renderResults(e.search.value));
e.prev?.addEventListener('click',()=>{if(currentPage>1){currentPage--;renderResults(e.search.value,false);}});
e.next?.addEventListener('click',()=>{currentPage++;renderResults(e.search.value,false);});
e.sample.addEventListener('click',()=>{showSample=!showSample;if(!completed)draw(pathD());e.sample.textContent=showSample?'Ẩn nét mẫu':'Hiện nét mẫu';});
e.restart.addEventListener('click',()=>{if(!data)return;clearTimer();currentStroke=0;practiceStage=0;stageDrawings=[];completed=false;e.sample.hidden=false;e.restart.textContent='↻ Bắt đầu lại';renderStroke();});
async function init(){if(initialized)return;initialized=true;try{const ix=await engine.loadIndex();words=ix.words||[];e.count.textContent=words.length.toLocaleString('vi-VN')+' từ · '+(ix.characters||[]).length.toLocaleString('vi-VN')+' chữ Hán';setStatusLine('Chọn từ HSK hoặc nhập chữ Hán. Bài luyện hướng dẫn từng nét trên giấy ô ly.');renderResults('');}catch(err){initialized=false;setStatusLine('Không tải được chỉ mục HSK: '+(err.message||'lỗi không xác định'));e.count.textContent='Lỗi tải dữ liệu';}}
const tab=$('menu1-tab-strokes'),panel=$('menu1-panel-strokes');if(panel&&!panel.hidden)init();else if(tab)tab.addEventListener('click',init);else init();
})();