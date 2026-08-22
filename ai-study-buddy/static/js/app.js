// StudySphere AI — futuristic frontend interactions
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Boot sequence
window.addEventListener('load', () => {
  setTimeout(() => $('#bootScreen')?.classList.add('hide'), reduceMotion ? 0 : 850);
  animateCounters();
  positionHighlight($('.dock-item.is-active'));
  renderQuiz();
  renderNotes();
});

// Live clock
function updateClock(){
  const el = $('#liveClock');
  if(!el) return;
  el.textContent = new Intl.DateTimeFormat([], {hour:'2-digit', minute:'2-digit', hour12:false}).format(new Date());
}
updateClock(); setInterval(updateClock, 1000);

// Star / neural background
const spaceCanvas = $('#spaceCanvas');
const sctx = spaceCanvas.getContext('2d');
let stars = [];
function resizeSpace(){
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  spaceCanvas.width = innerWidth * dpr;
  spaceCanvas.height = innerHeight * dpr;
  spaceCanvas.style.width = innerWidth + 'px';
  spaceCanvas.style.height = innerHeight + 'px';
  sctx.setTransform(dpr,0,0,dpr,0,0);
  stars = Array.from({length: Math.min(115, Math.floor(innerWidth / 9))}, () => ({
    x:Math.random()*innerWidth, y:Math.random()*innerHeight,
    r:Math.random()*1.25+.2, a:Math.random()*.5+.08,
    vx:(Math.random()-.5)*.08, vy:Math.random()*.10+.015
  }));
}
function drawSpace(){
  sctx.clearRect(0,0,innerWidth,innerHeight);
  for(const p of stars){
    p.x += p.vx; p.y += p.vy;
    if(p.y > innerHeight+5) p.y=-5;
    if(p.x < -5) p.x=innerWidth+5;
    if(p.x > innerWidth+5) p.x=-5;
    sctx.beginPath(); sctx.globalAlpha=p.a; sctx.fillStyle='#bcecff';
    sctx.arc(p.x,p.y,p.r,0,Math.PI*2); sctx.fill();
  }
  sctx.globalAlpha=1;
  if(!reduceMotion) requestAnimationFrame(drawSpace);
}
resizeSpace(); drawSpace();

// Cursor energy particles
const cursorCanvas = $('#cursorCanvas');
const cctx = cursorCanvas.getContext('2d');
let particles=[];
function resizeCursor(){cursorCanvas.width=innerWidth;cursorCanvas.height=innerHeight}
resizeCursor();
window.addEventListener('resize',()=>{resizeSpace();resizeCursor();positionHighlight($('.dock-item.is-active'))});
let lastSpawn=0;
window.addEventListener('pointermove', e=>{
  const glow=$('#mouseGlow'); if(glow){glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px'}
  if(reduceMotion || e.pointerType==='touch') return;
  const now=performance.now(); if(now-lastSpawn<22)return; lastSpawn=now;
  particles.push({x:e.clientX,y:e.clientY,vx:(Math.random()-.5)*.6,vy:(Math.random()-.5)*.6,life:1,size:Math.random()*2.4+1.2,hue:Math.random()>.55?185:260});
});
window.addEventListener('pointerdown',e=>{
  if(reduceMotion || e.pointerType==='touch') return;
  for(let i=0;i<10;i++){const a=Math.PI*2*i/10;particles.push({x:e.clientX,y:e.clientY,vx:Math.cos(a)*(Math.random()*2+1),vy:Math.sin(a)*(Math.random()*2+1),life:1,size:Math.random()*2+1.4,hue:i%2?185:270})}
});
function drawCursor(){
  cctx.clearRect(0,0,cursorCanvas.width,cursorCanvas.height);
  particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.life-=.035;p.size*=.98;cctx.beginPath();cctx.globalAlpha=Math.max(0,p.life);cctx.fillStyle=`hsl(${p.hue} 100% 72%)`;cctx.shadowBlur=12;cctx.shadowColor=cctx.fillStyle;cctx.arc(p.x,p.y,Math.max(.1,p.size),0,Math.PI*2);cctx.fill()});
  cctx.globalAlpha=1;cctx.shadowBlur=0;particles=particles.filter(p=>p.life>0);requestAnimationFrame(drawCursor);
}
if(!reduceMotion) drawCursor();

// Navigation
const navItems=$$('.dock-item');
const views=$$('.view');
const navHighlight=$('#navHighlight');
function positionHighlight(el){
  if(!el||!navHighlight)return;
  const row=getComputedStyle($('#nav')).flexDirection==='row';
  navHighlight.style.transform=row?`translateX(${el.offsetLeft}px)`:`translateY(${el.offsetTop}px)`;
}
function switchView(name,btn){
  views.forEach(v=>v.classList.remove('is-active'));
  const next=$('#view-'+name); if(!next)return;
  next.classList.add('is-active');
  navItems.forEach(n=>n.classList.remove('is-active'));
  const active=btn||$(`.dock-item[data-view="${name}"]`); if(active){active.classList.add('is-active');positionHighlight(active)}
  scrollTo({top:0,behavior:reduceMotion?'auto':'smooth'});
}
navItems.forEach(btn=>btn.addEventListener('click',()=>switchView(btn.dataset.view,btn)));
$$('[data-go]').forEach(btn=>btn.addEventListener('click',()=>switchView(btn.dataset.go)));
$$('[data-view-link]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();switchView(a.dataset.viewLink)}));

// Focus mode
$('#focusToggle')?.addEventListener('click',e=>{document.body.classList.toggle('focus-mode');e.currentTarget.classList.toggle('active')});

// Magnetic buttons
if(!reduceMotion && matchMedia('(pointer:fine)').matches){
  $$('.magnetic').forEach(el=>{
    el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();const x=e.clientX-r.left-r.width/2;const y=e.clientY-r.top-r.height/2;el.style.transform=`translate(${x*.12}px,${y*.12}px)`});
    el.addEventListener('pointerleave',()=>el.style.transform='');
  });
}

// Card pointer glow + subtle tilt
$$('.tilt-card,.panel').forEach(card=>{
  card.addEventListener('pointermove',e=>{
    const r=card.getBoundingClientRect();const x=e.clientX-r.left;const y=e.clientY-r.top;
    card.style.setProperty('--mx',`${x}px`);card.style.setProperty('--my',`${y}px`);
    if(!reduceMotion && matchMedia('(pointer:fine)').matches && card.classList.contains('tilt-card')){
      const rx=((y/r.height)-.5)*-2.6, ry=((x/r.width)-.5)*3.2;
      card.style.transform=`perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-1px)`;
    }
  });
  card.addEventListener('pointerleave',()=>{if(card.classList.contains('tilt-card'))card.style.transform=''})
});

// Button ripple
$$('button').forEach(btn=>btn.addEventListener('click',e=>{
  if(reduceMotion)return;
  const r=btn.getBoundingClientRect();const d=Math.max(r.width,r.height);const s=document.createElement('span');s.className='ripple';s.style.width=s.style.height=d+'px';s.style.left=(e.clientX-r.left-d/2)+'px';s.style.top=(e.clientY-r.top-d/2)+'px';btn.appendChild(s);setTimeout(()=>s.remove(),650)
}));

// Counters
function animateCounters(){
  $$('[data-count]').forEach(el=>{
    const target=Number(el.dataset.count)||0;if(reduceMotion){el.textContent=target;return}
    const start=performance.now(),duration=1150;
    function tick(now){const p=Math.min(1,(now-start)/duration);const eased=1-Math.pow(1-p,3);el.textContent=Math.round(target*eased);if(p<1)requestAnimationFrame(tick)}
    requestAnimationFrame(tick);
  });
}

// Chat
const chatLog=$('#chatLog'),chatForm=$('#chatForm'),chatInput=$('#chatInput');
let chatMode='simple';
$$('.mode-btn').forEach(btn=>btn.addEventListener('click',()=>{
  $$('.mode-btn').forEach(b=>b.classList.remove('is-active'));btn.classList.add('is-active');chatMode=btn.dataset.mode;
  const text=btn.querySelector('b').textContent;$('.chat-head small').innerHTML=`<i></i> Online · ${text} mode`;
}));
function addMessage(text,from){
  const wrap=document.createElement('div');wrap.className=`msg msg-${from}`;
  if(from==='bot')wrap.innerHTML=`<div class="msg-avatar">S</div><div class="bubble"><span class="bubble-tag">STUDYSPHERE</span></div>`;
  else wrap.innerHTML='<div class="bubble"></div>';
  wrap.querySelector('.bubble').append(document.createTextNode(text));chatLog.appendChild(wrap);chatLog.scrollTop=chatLog.scrollHeight;
}
function showTyping(){const w=document.createElement('div');w.className='msg msg-bot';w.id='typingIndicator';w.innerHTML='<div class="msg-avatar">S</div><div class="bubble"><span class="bubble-tag">THINKING</span><div class="typing-dots"><span></span><span></span><span></span></div></div>';chatLog.appendChild(w);chatLog.scrollTop=chatLog.scrollHeight}
function removeTyping(){$('#typingIndicator')?.remove()}
async function getAIResponse(text){
  // Replace this demo response with fetch('/chat', ...) when backend is connected.
  return new Promise(resolve=>setTimeout(()=>{
    const modes={simple:'I’ll keep it simple and easy to revise.',exam:'I’ll format it like an exam-ready answer.',deep:'I’ll explain the concept in more depth.'};
    resolve(`${modes[chatMode]} You asked: “${text}” Connect this interface to your FastAPI chat.py route to return the real AI response.`)
  },700+Math.random()*450));
}
async function sendMessage(text){if(!text?.trim())return;addMessage(text.trim(),'user');chatInput.value='';showTyping();const reply=await getAIResponse(text.trim());removeTyping();addMessage(reply,'bot')}
chatForm?.addEventListener('submit',e=>{e.preventDefault();sendMessage(chatInput.value)});
$$('.chip').forEach(chip=>chip.addEventListener('click',()=>sendMessage(chip.dataset.prompt)));

// Quiz demo
const quizQuestions=[
  {q:'What organelle is the primary site of photosynthesis?',options:['Mitochondria','Chloroplast','Ribosome','Nucleus'],correct:1},
  {q:'Which gas do plants absorb for photosynthesis?',options:['Oxygen','Nitrogen','Carbon dioxide','Hydrogen'],correct:2},
  {q:'Which organelle is known as the powerhouse of the cell?',options:['Golgi body','Mitochondria','Vacuole','Lysosome'],correct:1},
  {q:'DNA replication mainly occurs during which phase?',options:['G1 phase','S phase','G2 phase','Telophase'],correct:1},
  {q:'Which molecule primarily stores genetic information?',options:['Protein','Lipid','Carbohydrate','DNA'],correct:3}
];
let quizIndex=0,quizScore=0;
const quizCard=$('#quizCard'),quizProgress=$('#quizProgress'),quizPos=$('#quizPos'),quizScoreEl=$('#quizScore');
function renderQuiz(){
  if(!quizCard)return;
  if(quizIndex>=quizQuestions.length){
    quizProgress.style.width='100%';quizPos.textContent='COMPLETE';quizScoreEl.textContent=`Score ${quizScore}/${quizQuestions.length}`;
    quizCard.innerHTML=`<div class="quiz-done"><div class="check">✓</div><h3>Quiz complete</h3><p>You scored ${quizScore} out of ${quizQuestions.length}. Keep the streak alive.</p><button class="primary-btn" id="retryQuiz"><span>Run again</span><b>↻</b></button></div>`;
    $('#retryQuiz').addEventListener('click',()=>{quizIndex=0;quizScore=0;renderQuiz()});return;
  }
  const item=quizQuestions[quizIndex],keys=['A','B','C','D'];
  quizProgress.style.width=`${(quizIndex/quizQuestions.length)*100}%`;quizPos.textContent=`QUESTION ${String(quizIndex+1).padStart(2,'0')} / ${String(quizQuestions.length).padStart(2,'0')}`;quizScoreEl.textContent=`Score ${quizScore}`;
  quizCard.innerHTML=`<span class="quiz-index">KNOWLEDGE CHECK ${String(quizIndex+1).padStart(2,'0')}</span><h3 class="quiz-question">${item.q}</h3><div class="quiz-options">${item.options.map((o,i)=>`<button class="quiz-option" data-i="${i}" data-key="${keys[i]}" style="animation-delay:${i*55}ms">${o}</button>`).join('')}</div>`;
  $$('.quiz-option',quizCard).forEach(btn=>btn.addEventListener('click',()=>handleAnswer(btn,item)));
}
function handleAnswer(btn,item){
  const chosen=Number(btn.dataset.i),opts=$$('.quiz-option',quizCard);opts.forEach(o=>o.disabled=true);
  if(chosen===item.correct){btn.classList.add('correct');quizScore++}else{btn.classList.add('wrong');opts[item.correct].classList.add('reveal-correct')}
  quizScoreEl.textContent=`Score ${quizScore}`;setTimeout(()=>{quizIndex++;renderQuiz()},750)
}

// Notes with localStorage
const noteForm=$('#noteForm'),notesGrid=$('#notesGrid');
let notes=[];
try{notes=JSON.parse(localStorage.getItem('studysphere-notes')||'[]')}catch{notes=[]}
if(!notes.length)notes=[
  {id:1,title:'Photosynthesis — Quick Revision',body:'Light reaction, Calvin cycle, chlorophyll, ATP and NADPH. Focus on inputs, outputs and where each stage occurs.',tag:'biology'},
  {id:2,title:'C Programming — Arrays',body:'Arrays store elements of the same data type in contiguous memory locations and are accessed using an index.',tag:'c-programming'}
];
function saveNotes(){localStorage.setItem('studysphere-notes',JSON.stringify(notes))}
function renderNotes(){
  if(!notesGrid)return;notesGrid.innerHTML='';
  notes.forEach((n,i)=>{const card=document.createElement('article');card.className='note-card';card.style.animationDelay=`${i*60}ms`;card.innerHTML=`<h3></h3><p></p><div class="note-meta"><span class="note-tag"></span><button class="delete-note" aria-label="Delete note">×</button></div>`;card.querySelector('h3').textContent=n.title;card.querySelector('p').textContent=n.body;card.querySelector('.note-tag').textContent='# '+(n.tag||'study');card.querySelector('.delete-note').addEventListener('click',()=>{notes=notes.filter(x=>x.id!==n.id);saveNotes();renderNotes();showToast('Note removed')});notesGrid.appendChild(card)});
  $('#noteCount').textContent=`${notes.length} ${notes.length===1?'ITEM':'ITEMS'}`;
}
noteForm?.addEventListener('submit',e=>{e.preventDefault();notes.unshift({id:Date.now(),title:$('#noteTitle').value.trim(),body:$('#noteBody').value.trim(),tag:$('#noteTag').value.trim()||'study'});saveNotes();renderNotes();noteForm.reset();showToast('Note saved to vault')});
function showToast(text){const t=$('#toast');if(!t)return;t.querySelector('p').textContent=text;t.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove('show'),1800)}
