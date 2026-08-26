// Multi mini-games with 3 difficulty stages: 0=קל,1=בינוני,2=קשה
const GAMES = 5;
const STAGE_LABELS = ['קל','בינוני','קשה'];
let state = {stage:0, progress:[[false,false,false,false,false],[false,false,false,false,false],[false,false,false,false,false]]};
let currentCleanup = null;

function loadState(){
  try{const s=localStorage.getItem('mini_games_state');if(s)state=JSON.parse(s);}catch(e){}
}
function saveState(){localStorage.setItem('mini_games_state',JSON.stringify(state));}

function init(){
  loadState();
  // start everything at easy stage by resetting stored progress and stage
  state.stage = 0;
  state.progress = [[false,false,false,false,false],[false,false,false,false,false],[false,false,false,false,false]];
  saveState();
  document.getElementById('stageLabel').textContent = STAGE_LABELS[state.stage];
  document.querySelectorAll('.card').forEach(c=>{
    const idx=Number(c.dataset.game);
    c.addEventListener('click',()=>openGame(idx));
  });
  document.getElementById('back').addEventListener('click',showMenu);
  document.getElementById('resetProgress').addEventListener('click',()=>{
    if(confirm('לאפס התקדמות?')){state={stage:0,progress:[[false,false,false,false,false],[false,false,false,false,false],[false,false,false,false,false]]};saveState();updateMenu();showMenu();}
  });
  updateMenu();
}

function updateMenu(){
  document.getElementById('stageLabel').textContent = STAGE_LABELS[state.stage];
  for(let i=0;i<GAMES;i++){
    const el=document.getElementById('status-'+i);
    el.textContent = state.progress[state.stage][i] ? 'הושלם' : 'לא הושלם';
  }
  const banner = document.getElementById('banner');
  const allDone = state.progress[state.stage].every(x=>x);
  // don't erase an existing banner (set by checkAdvance) — only set when empty
  if(!banner.textContent){
    if(allDone){
      const nextStage = Math.min(2, state.stage+1);
      banner.textContent = `ניצחת בחמשת המשימות . עלה לשלב ${nextStage+1} - שלב ${STAGE_LABELS[nextStage]}`;
    }
  }
}

function showMenu(){
  if(currentCleanup){currentCleanup();currentCleanup=null}
  document.getElementById('gameArea').classList.add('hidden');
  document.getElementById('menu').classList.remove('hidden');
  updateMenu();
}

function showMissionSuccess(){
  const overlay = document.createElement('div');
  overlay.style.position = 'fixed';
  overlay.style.inset = '0';
  overlay.style.display = 'flex';
  overlay.style.alignItems = 'center';
  overlay.style.justifyContent = 'center';
  overlay.style.background = 'rgba(15, 23, 42, 0.25)';
  overlay.style.zIndex = '9999';
  overlay.style.pointerEvents = 'none';
  overlay.style.backdropFilter = 'blur(2px)';

  const box = document.createElement('div');
  box.style.background = 'linear-gradient(180deg, rgba(17,24,39,0.9), rgba(30,41,59,0.85))';
  box.style.border = '2px solid rgba(255,255,255,0.25)';
  box.style.borderRadius = '18px';
  box.style.boxShadow = '0 18px 60px rgba(0,0,0,0.45)';
  box.style.padding = '26px 52px';
  box.style.textAlign = 'center';
  box.style.maxWidth = '88vw';

  const text = document.createElement('div');
  text.textContent = 'ניצחת את המשימה - עבור למשימה הבאה';
  text.style.color = '#ffffff';
  text.style.fontSize = 'clamp(22px, 3vw, 42px)';
  text.style.fontWeight = '800';
  text.style.lineHeight = '1.3';
  text.style.direction = 'rtl';

  box.appendChild(text);
  overlay.appendChild(box);
  document.body.appendChild(overlay);

  setTimeout(()=>overlay.remove(), 2000);
}

function showConfetti(){
  const layer = document.createElement('div');
  layer.style.position = 'fixed';
  layer.style.inset = '0';
  layer.style.pointerEvents = 'none';
  layer.style.zIndex = '9998';
  layer.style.overflow = 'hidden';
  document.body.appendChild(layer);

  const colors = ['#facc15','#f97316','#34d399','#60a5fa','#f472b6','#f87171','#a78bfa'];
  const pieces = [];

  for(let i=0;i<90;i++){
    const p = document.createElement('span');
    p.style.position = 'absolute';
    p.style.left = '50%';
    p.style.top = '45%';
    p.style.width = '10px';
    p.style.height = '14px';
    p.style.background = colors[i % colors.length];
    p.style.borderRadius = '2px';
    p.style.transform = 'translate3d(0,0,0) rotate(0deg)';
    p.style.opacity = '1';
    p.style.boxShadow = '0 0 8px rgba(0,0,0,0.08)';
    layer.appendChild(p);

    pieces.push({
      el: p,
      x: 0,
      y: 0,
      vx: (Math.random() - 0.5) * 12,
      vy: (Math.random() * 8) + 3,
      gravity: 0.18 + Math.random() * 0.12,
      rotation: (Math.random() - 0.5) * 20,
      rotationSpeed: (Math.random() - 0.5) * 26
    });
  }

  let started = performance.now();
  function tick(now){
    const elapsed = now - started;
    let active = false;
    for(const piece of pieces){
      piece.x += piece.vx;
      piece.y += piece.vy;
      piece.vy += piece.gravity;
      piece.rotation += piece.rotationSpeed;
      piece.el.style.transform = `translate(${piece.x}px, ${piece.y}px) rotate(${piece.rotation}deg)`;
      piece.el.style.opacity = String(Math.max(0, 1 - elapsed / 1800));
      if(piece.el.style.opacity !== '0') active = true;
    }
    if(active && elapsed < 1800){ requestAnimationFrame(tick); }
    else { layer.remove(); }
  }

  requestAnimationFrame(tick);
}

function openGame(idx){
  document.getElementById('menu').classList.add('hidden');
  document.getElementById('gameArea').classList.remove('hidden');
  const container = document.getElementById('gameContainer');
  container.innerHTML='';
  const stage = state.stage;
  if(idx===0) currentCleanup = startTicTacToe(container,stage,()=>markDone(idx));
  if(idx===1) currentCleanup = startCatchBanana(container,stage,()=>markDone(idx));
  if(idx===2) currentCleanup = startClickBot(container,stage,()=>markDone(idx));
  if(idx===3) currentCleanup = startBasket(container,stage,()=>markDone(idx));
  if(idx===4) currentCleanup = startBikeGame(container,stage,()=>markDone(idx));
}

function markDone(idx){
  state.progress[state.stage][idx]=true;saveState();updateMenu();
  showConfetti();
  showMissionSuccess();
  checkAdvance();
  showMenu();
}

function checkAdvance(){
  const all = state.progress[state.stage].every(x=>x);
  if(all){
    const banner = document.getElementById('banner');
    const nextStage = Math.min(2, state.stage+1);
    banner.textContent = `ניצחת בחמשת המשימות . עלה לשלב ${nextStage+1} - שלב ${STAGE_LABELS[nextStage]}`;
    if(state.stage<2){
      state.stage++; // advance
      saveState();
      alert('כל המטלות הושלמו! עולים לשלב הבא: '+STAGE_LABELS[state.stage]);
    } else {
      alert('כל השלבים הושלמו — כל הכבוד!');
    }
  }
}

/* ----------------- Game 0: Tic-Tac-Toe ----------------- */
function startTicTacToe(container,stage,onWin){
  // make a visible board with light background and clear grid lines
  const boardEl = document.createElement('div');
  boardEl.style.display='grid'; boardEl.style.gridTemplateColumns='repeat(3,120px)'; boardEl.style.gap='6px';
  boardEl.style.justifyContent='center'; boardEl.style.padding='12px';
  boardEl.style.background = 'linear-gradient(180deg,#f3e9d6,#efe6cf)'; boardEl.style.borderRadius='8px';
  const cells = Array(9).fill(null);
  const elems = [];
  for(let i=0;i<9;i++){
    const d=document.createElement('div');
    d.style.width='120px'; d.style.height='120px'; d.style.background='#fff6e6'; d.style.display='flex'; d.style.alignItems='center'; d.style.justifyContent='center';
    d.style.fontSize='48px'; d.style.cursor='pointer'; d.style.border='4px solid #b5824b'; d.style.boxShadow='inset 0 0 0 4px rgba(0,0,0,0.02)';
    d.dataset.i=i; boardEl.appendChild(d); elems.push(d); d.addEventListener('click',()=>player(i));
  }
  container.appendChild(boardEl);
  let turn='X';
  function player(i){if(cells[i])return;cells[i]=turn;render();if(checkWin(cells,turn)){onWin();return;}if(cells.every(x=>x)){alert('תיקו');return;}aiMove();}
  function aiMove(){const ai='O';
    if(stage===0){ // easy random
      const avail=cells.map((v,i)=>v?null:i).filter(x=>x!==null);const pick=avail[Math.floor(Math.random()*avail.length)];cells[pick]=ai;
    } else if(stage===1){ // medium: win/block
      let pick = findImmediate(ai) ?? findImmediate('X'); if(pick==null){const avail=cells.map((v,i)=>v?null:i).filter(x=>x!==null);pick=avail[Math.floor(Math.random()*avail.length)];}cells[pick]=ai;
    } else { // hard: minimax
      const pick = minimax(cells,ai).index; cells[pick]=ai;
    }
    render(); if(checkWin(cells,ai)){alert('הבוט ניצח');showMenu();}
  }
  function render(){
    for(let i=0;i<9;i++){
      elems[i].textContent = cells[i] || '';
      if(cells[i]==='X') elems[i].style.color = '#ef4444';
      else if(cells[i]==='O') elems[i].style.color = '#3b82f6';
      else elems[i].style.color = '#6b7280';
    }
  }
  function checkWin(b,p){const W=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];return W.some(line=>line.every(i=>b[i]===p));}
  function findImmediate(p){const W=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];for(const l of W){const vals=l.map(i=>cells[i]);if(vals.filter(v=>v===p).length===2 && vals.some(v=>!v)){return l[vals.indexOf(undefined)];}}return null}
  function minimax(newBoard,player){const avail=newBoard.map((v,i)=>v?null:i).filter(x=>x!==null);if(checkWin(newBoard,'X'))return{score:-10};if(checkWin(newBoard,'O'))return{score:10};if(avail.length===0)return{score:0};const moves=[];for(const i of avail){const move={index:i};newBoard[i]=player;const result = minimax(newBoard, player==='O'?'X':'O');move.score = result.score; newBoard[i]=undefined; moves.push(move);}let bestMove;if(player==='O'){let best=-Infinity;for(const m of moves) if(m.score>best){best=m.score;bestMove=m}}else{let best=Infinity;for(const m of moves) if(m.score<best){best=m.score;bestMove=m}}return bestMove;
  }
  render();
  return ()=>{};
}

/* ----------------- Game 1: Catch Banana ----------------- */
function startCatchBanana(container,stage,onWin){
  const canvas=document.createElement('canvas');
  canvas.width = window.innerWidth - 20;
  canvas.height = window.innerHeight - 80;
  container.appendChild(canvas); const ctx=canvas.getContext('2d');
  // jungle background + many falling bananas and a sack
  let sackX = canvas.width/2, score=0; const bananas = []; let running=true;
  const required = 100; // need 100 bananas
  const timeLimit = 20000; // 20 seconds
  const startTime = Date.now();
  // difficulty sets initial count, spawn interval and max on-screen
  const initialCount = stage===0 ? 55 : stage===1 ? 30 : 14;
  const spawnIntervalMs = stage===0 ? 260 : stage===1 ? 500 : 850;
  const maxBananas = stage===0 ? 55 : stage===1 ? 35 : 22;
  function spawnBanana(){ if(bananas.length >= maxBananas) return; bananas.push({x:Math.random()*(canvas.width-40)+20, y:-40 - Math.random()*200, vy:1+Math.random()*1.2 + stage*0.7, r:8+Math.random()*6}); }
  // initial burst
  for(let i=0;i<initialCount;i++) spawnBanana();
  function drawJungle(){
    const g=ctx.createLinearGradient(0,0,canvas.width,canvas.height);
    g.addColorStop(0,'#9ad7ff');
    g.addColorStop(0.7,'#dff6ff');
    g.addColorStop(1,'#e7f8d9');
    ctx.fillStyle=g; ctx.fillRect(0,0,canvas.width,canvas.height);

    // clouds
    ctx.fillStyle='rgba(255,255,255,0.9)';
    for(let i=0;i<6;i++){
      const cx = 70 + i*120 + (i%2)*30;
      const cy = 40 + (i%3)*32;
      ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI*2); ctx.arc(cx+22, cy-6, 25, 0, Math.PI*2); ctx.arc(cx+44, cy, 20, 0, Math.PI*2); ctx.fill();
    }

    // birds
    ctx.strokeStyle='#1f2937'; ctx.lineWidth=2.5;
    for(let i=0;i<6;i++){
      const bx = 90 + i*110;
      const by = 80 + (i%3)*28;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx+12, by-12, bx+24, by); ctx.moveTo(bx+24, by); ctx.quadraticCurveTo(bx+36, by-12, bx+48, by); ctx.stroke();
    }

    // trees mixed height
    for(let t=0;t<12;t++){
      const tx = 20 + t*56;
      const baseY = canvas.height - 50;
      const treeH = 50 + ((t * 29) % 70);
      ctx.fillStyle='#5a3f2a'; ctx.fillRect(tx, baseY, 12, treeH);
      ctx.fillStyle='#2e7d32';
      const crownBaseY = baseY - 8;
      ctx.beginPath(); ctx.arc(tx+6, crownBaseY - 12, 18 + (t%3)*8, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(tx-12, crownBaseY + 8, 18 + (t%2)*8, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(tx+22, crownBaseY + 8, 18 + ((t+1)%3)*8, 0, Math.PI*2); ctx.fill();
    }

    // kids playing on the grass
    ctx.strokeStyle='#1f2937'; ctx.lineWidth=3;
    for(let k=0;k<3;k++){
      const x = 120 + k*170;
      const y = canvas.height - 90;
      ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y+14); ctx.lineTo(x, y+42); ctx.moveTo(x, y+22); ctx.lineTo(x-12, y+32); ctx.moveTo(x, y+22); ctx.lineTo(x+12, y+32); ctx.moveTo(x, y+42); ctx.lineTo(x-14, y+58); ctx.moveTo(x, y+42); ctx.lineTo(x+14, y+58); ctx.stroke();
    }

    // ground
    ctx.fillStyle='#7ad67a'; ctx.fillRect(0, canvas.height-58, canvas.width, 58);
  }
  function drawSack(x){ // simple sack shape
    ctx.fillStyle='#4b3621'; ctx.beginPath(); ctx.ellipse(x, canvas.height-48, Math.max(40, canvas.width/16), Math.max(20, canvas.height/24),0,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#2b1b10'; ctx.fillRect(x-Math.max(32,canvas.width/32), canvas.height-88, Math.max(64,canvas.width/16),20);
  }
  function loop(){ if(!running) return; ctx.clearRect(0,0,canvas.width,canvas.height); drawJungle();
    // update bananas
    for(let i=bananas.length-1;i>=0;i--){ const b=bananas[i]; b.y += b.vy; b.vy += 0.02; // draw banana
      ctx.fillStyle='#fbbf24'; ctx.beginPath(); ctx.ellipse(b.x,b.y,b.r, b.r*1.6, Math.PI/6,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#7c2d12'; ctx.fillRect(b.x + b.r*0.7, b.y - 3, 3, 3);
      // caught in sack area
      if(b.y > canvas.height - 44){ if(Math.abs(b.x - sackX) < 60){ score++; bananas.splice(i,1); if(score>=required){ running=false; onWin(); return } } else if(b.y > canvas.height + 40){ bananas.splice(i,1); }
        // keep spawning
        if(Math.random()<0.9) spawnBanana(); }
    }
    // draw sack that follows mouse
    drawSack(sackX);
    // HUD - small
    ctx.fillStyle='#ffffff'; ctx.font='16px sans-serif'; ctx.fillText(`תפסת: ${score}/${required}`,10,22);
    // big counter on the right
    ctx.fillStyle='rgba(255,255,255,0.95)'; ctx.font='48px sans-serif'; ctx.fillText(String(score), canvas.width-90, 60);
    // timer
    const elapsed = Date.now() - startTime;
    const left = Math.max(0, Math.ceil((timeLimit - elapsed)/1000));
    ctx.fillStyle='#ffffff'; ctx.font='14px sans-serif'; ctx.fillText(`זמן: ${left}s`, canvas.width-120, 90);
    if(elapsed > timeLimit){ // time up
      running = false; if(score>=required){ onWin(); } else { alert('הזמן נגמר - לא הצלחת לתפוס 100 בננות'); showMenu(); } return;
    }
    requestAnimationFrame(loop);
  }
  canvas.addEventListener('mousemove',e=>{const r=canvas.getBoundingClientRect(); sackX = e.clientX - r.left;});
  // continuous spawn according to difficulty
  const spawnInterval = setInterval(()=>{ if(!running) return; spawnBanana(); }, spawnIntervalMs);
  loop();
  return ()=>{ running=false; clearInterval(spawnInterval); }
}

/* ----------------- Game 2: Click Bot ----------------- */
function startClickBot(container,stage,onWin){
  // smileys that avoid the mouse; player must catch at least 3 by clicking them
  const canvas=document.createElement('canvas');
  canvas.width = window.innerWidth - 20;
  canvas.height = window.innerHeight - 80;
  container.appendChild(canvas); const ctx=canvas.getContext('2d');
  const balls = []; let catches=0, required = 3; let alive=true; let mouse={x:-999,y:-999};
  function spawnBall(){ const r = 16 + Math.random()*8; balls.push({x:Math.random()*(canvas.width-80)+40, y:Math.random()*(canvas.height-160)+40, vx:(Math.random()-0.5)*(1+stage), vy:(Math.random()-0.5)*(1+stage), r, color: ['#f87171','#fb923c','#f59e0b','#34d399','#60a5fa'][Math.floor(Math.random()*5)]}); }
  for(let i=0;i<6+stage*2;i++) spawnBall();
  function drawSmiley(b){ ctx.fillStyle=b.color; ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#000'; ctx.beginPath(); ctx.arc(b.x-b.r/3,b.y-b.r/6,b.r/6,0,Math.PI*2); ctx.arc(b.x+b.r/3,b.y-b.r/6,b.r/6,0,Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.arc(b.x,b.y+b.r/8,b.r/3,0,Math.PI); ctx.strokeStyle='#000'; ctx.lineWidth=2; ctx.stroke(); }
  function loop(){ if(!alive) return; ctx.clearRect(0,0,canvas.width,canvas.height);
    // background
    const g = ctx.createLinearGradient(0,0,0,canvas.height); g.addColorStop(0,'#fff7ed'); g.addColorStop(1,'#f0f9ff'); ctx.fillStyle=g; ctx.fillRect(0,0,canvas.width,canvas.height);
    // side HUD with counts
    const hudX = canvas.width - 160;
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(hudX, 12, 148, 84);
    ctx.fillStyle = '#ffffff'; ctx.font='20px sans-serif'; ctx.fillText(`תפסת: ${catches}`, hudX+12, 42);
    ctx.fillText(`צריך: ${required}`, hudX+12, 72);
    // update balls, move away from mouse if close
    for(const b of balls){ const dx = b.x - mouse.x, dy = b.y - mouse.y; const dist = Math.hypot(dx,dy);
      if(dist < 80){ // flee
        b.vx += (dx/dist) * (0.6 + stage*0.6);
        b.vy += (dy/dist) * (0.6 + stage*0.6);
      }
      // friction & limit
      b.vx *= 0.98; b.vy *= 0.98; b.x += b.vx; b.y += b.vy;
      if(b.x < b.r) b.x = b.r; if(b.x > canvas.width - b.r) b.x = canvas.width - b.r;
      if(b.y < b.r) b.y = b.r; if(b.y > canvas.height - b.r) b.y = canvas.height - b.r;
      drawSmiley(b);
    }
    ctx.fillStyle='#000'; ctx.font='16px sans-serif'; ctx.fillText(`תפיסות: ${catches}/${required}`,10,20);
    if(catches>=required){ alive=false; onWin(); return }
    requestAnimationFrame(loop);
  }
  canvas.addEventListener('mousemove',e=>{ const r=canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  canvas.addEventListener('mouseleave',()=>{ mouse.x = -999; mouse.y = -999; });
  canvas.addEventListener('click',e=>{ const r=canvas.getBoundingClientRect(); const x=e.clientX-r.left; const y=e.clientY-r.top; for(let i=balls.length-1;i>=0;i--){ const b=balls[i]; if(Math.hypot(x-b.x,y-b.y) < b.r){ catches++; balls.splice(i,1); if(Math.random()<0.9) spawnBall(); break } } });
  loop();
  return ()=>{ alive=false }
}

/* ----------------- Game 3: Basketball ----------------- */
function startBasket(container,stage,onWin){
  const canvas=document.createElement('canvas');
  canvas.width = window.innerWidth - 20;
  canvas.height = window.innerHeight - 80;
  container.appendChild(canvas); const ctx=canvas.getContext('2d');
  let charging=false,power=0,ball=null,gravity=0.35;let baseHoopX=420,hoopX=420,hoopY=120;let hoopMove=true;let t0=null;let running=true;
  let sackX = 120, sackY = 250;
  function drawHoop(){
    ctx.fillStyle='#1f2937'; ctx.fillRect(hoopX, hoopY, 10, 58);
    ctx.fillStyle='#f8fafc'; ctx.fillRect(hoopX-10, hoopY+8, 30, 12);
    ctx.strokeStyle='#ffffff'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.arc(hoopX+12, hoopY+16, 24, Math.PI*0.2, Math.PI*0.8); ctx.stroke();
    ctx.fillStyle='#facc15'; ctx.fillRect(hoopX+24, hoopY+12, 8, 12);
    ctx.lineWidth=1;
  }
  canvas.addEventListener('mousedown',()=>{charging=true});canvas.addEventListener('mouseup',()=>{if(charging){charging=false;shoot();power=0}});
  let aim = null;
  canvas.addEventListener('mousemove',e=>{ const r=canvas.getBoundingClientRect(); aim = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  function shoot(){
    if(!aim) aim = {x:sackX+80, y:sackY-120};
    // compute direction from sack to aim
    const dx = aim.x - (sackX); const dy = aim.y - (sackY-8);
    const len = Math.hypot(dx,dy) || 1;
    const speed = 0.02 * power; // tuning
    const vx = (dx/len) * speed * 20; const vy = (dy/len) * speed * 20;
    ball.vx = vx; ball.vy = vy; ball.flying = true;
  }
  function drawCourt(){
    const gw = canvas.width, gh = canvas.height;
    // realistic wood court base
    ctx.fillStyle='#d7a05a'; ctx.fillRect(0,0,gw,gh);
    for(let i=0;i<gw;i+=18){
      ctx.fillStyle = (i/18)%2===0 ? 'rgba(120,72,28,0.08)' : 'rgba(255,255,255,0.04)';
      ctx.fillRect(i,0,9,gh);
    }

    // main court rectangle
    ctx.fillStyle='rgba(255,255,255,0.08)';
    ctx.fillRect(52,60,gw-104,gh-120);
    ctx.strokeStyle='#ffffff'; ctx.lineWidth=3;
    ctx.strokeRect(52,60,gw-104,gh-120);

    // center circle and key area
    ctx.beginPath(); ctx.arc(gw/2, gh/2 + 30, 54, 0, Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(gw/2, 60); ctx.lineTo(gw/2, gh-60); ctx.stroke();
    ctx.strokeRect(52, gh-190, 130, 130);
    ctx.strokeRect(gw-182, gh-190, 130, 130);

    // hoop stand / backboard base lines
    ctx.fillStyle='rgba(255,255,255,0.18)';
    ctx.fillRect(0, gh-28, gw, 28);
  }

  function drawMiddleSack(){
    const x = canvas.width/2;
    ctx.fillStyle='#7c4a2e';
    ctx.beginPath(); ctx.ellipse(x, canvas.height/2+48, 42, 22, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle='#472f1f'; ctx.fillRect(x-40, canvas.height/2+25, 80, 12);
  }

  function drawSack(x){
    ctx.fillStyle='#4b3621';
    ctx.beginPath(); ctx.ellipse(x, sackY, 36, 18, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle='#2b1b10'; ctx.fillRect(x-32, sackY-18, 64, 10);
  }
  function loop(ts){
    if(!running) return;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    drawCourt();
    ctx.fillStyle='#fff'; ctx.fillRect(60,300,40,8);
    ctx.fillStyle = '#fb923c';
    // draw sack on left that launches the ball
    drawSack(sackX);
    if(charging){ power = Math.min(140, power + 1 + stage*1.5); }
    if(!ball){ // ball sits in sack
      ball = { x: sackX, y: sackY-8, vx:0, vy:0, flying:false };
    }
    // draw ball in sack
    ctx.beginPath(); ctx.fillStyle='#fb923c'; ctx.arc(ball.x, ball.y, 12, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle='#000'; ctx.lineWidth=2; ctx.stroke();
    if(charging && aim){ // show aim line
      ctx.strokeStyle='rgba(0,0,0,0.5)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(ball.x,ball.y); ctx.lineTo(aim.x,aim.y); ctx.stroke();
    }
    if(ball && ball.flying){ ball.x += ball.vx; ball.y += ball.vy; ball.vy += gravity; ctx.beginPath(); ctx.arc(ball.x,ball.y,8,0,Math.PI*2); ctx.fill(); ctx.strokeStyle='#000'; ctx.lineWidth=2; ctx.stroke(); if(ball.y>canvas.height){ ball=null } }
    // hoop movement always active, speed scales with stage
    if(hoopMove){
      const amplitude = 40 + stage*30;
      const speedFactor = 0.004 + stage*0.01;
      hoopX = baseHoopX + Math.sin((ts||0) * speedFactor) * amplitude;
    }
    // draw middle sack on court (decor)
    drawMiddleSack();
    drawHoop();
    if(ball && ball.flying && Math.hypot(ball.x-(hoopX+12),ball.y-(hoopY+20))<22){ running=false; onWin(); return }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  return ()=>{running=false}
}

/* ----------------- Game 4: Space Escape ----------------- */
function startBikeGame(container,stage,onWin){
  const canvas=document.createElement('canvas');
  canvas.width = Math.min(window.innerWidth - 80, 1000);
  canvas.height = Math.min(window.innerHeight - 140, 600);
  container.appendChild(canvas); const ctx=canvas.getContext('2d');

  const finishX = canvas.width - 80;
  const ship = { x: 80, y: canvas.height/2, size: 20, vy: 0, targetY: canvas.height/2, alive: true };
  const stars = Array.from({length: 120}, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2 + 1,
    speed: Math.random() * 0.6 + 0.2
  }));
  const obstacles = [];
  let running = true;
  let lastSpawn = 0;
  let distance = 0;
  const requiredDistance = stage===0 ? 520 : stage===1 ? 760 : 980;
  const spawnInterval = stage===0 ? 900 : stage===1 ? 700 : 520;
  const obstacleSpeedBase = 3 + stage * 1.5;

  function spawnObstacle(){
    const typeRoll = Math.random();
    let kind = 'meteor';
    if(typeRoll < 0.32) kind = 'debris';
    else if(typeRoll < 0.64) kind = 'asteroid';

    const y = 50 + Math.random() * (canvas.height - 100);
    const size = kind === 'debris' ? 10 + Math.random()*6 : 14 + Math.random()*18;
    obstacles.push({
      x: canvas.width + 40,
      y,
      size,
      kind,
      vx: -(obstacleSpeedBase + Math.random()*2.2),
      vy: (Math.random() - 0.5) * 1.2,
      hit: false
    });
  }

  function drawBackground(){
    const sky = ctx.createLinearGradient(0,0,0,canvas.height);
    sky.addColorStop(0,'#020817');
    sky.addColorStop(1,'#111827');
    ctx.fillStyle = sky; ctx.fillRect(0,0,canvas.width,canvas.height);

    for(const star of stars){
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath(); ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2); ctx.fill();
      star.x -= star.speed;
      if(star.x < 0){ star.x = canvas.width; star.y = Math.random() * canvas.height; }
    }

    ctx.strokeStyle='rgba(96,165,250,0.8)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(30,40); ctx.lineTo(100,40); ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,0.8)'; ctx.font='14px sans-serif'; ctx.fillText('כוכבים', 110, 45);
  }

  function drawShip(){
    const x = ship.x; const y = ship.y;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle='#f8fafc';
    ctx.beginPath(); ctx.moveTo(0,-16); ctx.lineTo(16,0); ctx.lineTo(0,18); ctx.lineTo(-16,0); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#60a5fa'; ctx.fillRect(-5,-4,10,8);
    ctx.fillStyle='#fbbf24'; ctx.beginPath(); ctx.moveTo(-6,8); ctx.lineTo(0,18); ctx.lineTo(6,8); ctx.fill();
    ctx.fillStyle='#f43f5e'; ctx.beginPath(); ctx.moveTo(-12,-4); ctx.lineTo(-20,0); ctx.lineTo(-12,6); ctx.fill();
    ctx.restore();
  }

  function drawObstacle(o){
    ctx.save();
    ctx.translate(o.x, o.y);
    if(o.kind === 'debris'){
      ctx.fillStyle='#a1a1aa'; ctx.fillRect(-o.size/2,-o.size/2,o.size,o.size);
      ctx.fillStyle='#d4d4d8'; ctx.fillRect(-o.size/2-4,-o.size/2+2,3,3);
    } else if(o.kind === 'asteroid'){
      ctx.fillStyle='#9ca3af'; ctx.beginPath(); ctx.arc(0,0,o.size,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#cbd5e1'; ctx.beginPath(); ctx.arc(-o.size/3,-o.size/3,o.size/4,0,Math.PI*2); ctx.fill();
    } else {
      ctx.fillStyle='#f97316'; ctx.beginPath(); ctx.moveTo(0,-o.size); ctx.lineTo(o.size*0.9,0); ctx.lineTo(0,o.size); ctx.lineTo(-o.size*0.9,0); ctx.closePath(); ctx.fill();
      ctx.fillStyle='#fb923c'; ctx.fillRect(-2,-o.size,4,o.size*2);
    }
    ctx.restore();
  }

  function drawFinish(){
    ctx.fillStyle='rgba(59,130,246,0.35)'; ctx.fillRect(finishX, 20, 12, canvas.height - 40);
    ctx.fillStyle='#e2e8f0'; ctx.font='18px sans-serif'; ctx.fillText('קו הסיום', finishX - 10, 30);
  }

  let keys = { up:false, down:false, left:false, right:false };

  function loop(ts){
    if(!running) return;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    drawBackground();
    drawFinish();

    if(keys.up) ship.vy -= 0.35;
    if(keys.down) ship.vy += 0.35;
    if(keys.left) ship.y -= 2.8;
    if(keys.right) ship.y += 2.8;

    ship.vy *= 0.9;
    ship.x += 2.8 + stage * 0.8;
    ship.y += ship.vy;
    ship.y = Math.max(20, Math.min(canvas.height - 20, ship.y));
    drawShip();

    if(!lastSpawn || ts - lastSpawn > spawnInterval){ spawnObstacle(); lastSpawn = ts; }

    for(let i=obstacles.length-1;i>=0;i--){
      const o = obstacles[i];
      o.x += o.vx;
      o.y += o.vy;
      if(o.y < 30 || o.y > canvas.height - 30){ o.vy *= -1; }
      drawObstacle(o);

      const hit = Math.abs(o.x - ship.x) < (o.size + ship.size*0.9) && Math.abs(o.y - ship.y) < (o.size + ship.size*0.9);
      if(hit){ running=false; alert('נכשלת במטאור'); showMenu(); return; }

      if(o.x + o.size < 0){ obstacles.splice(i,1); }
    }

    distance += 2 + stage;
    ctx.fillStyle='#e2e8f0'; ctx.font='16px sans-serif'; ctx.fillText(`מרחק: ${Math.min(distance,requiredDistance)}/${requiredDistance}`, 16, 26);

    if(ship.x + ship.size > finishX){
      running=false; onWin(); return;
    }

    requestAnimationFrame(loop);
  }

  function moveShip(delta){
    ship.y += delta;
    ship.y = Math.max(20, Math.min(canvas.height - 20, ship.y));
  }

  function keyDown(e){
    if(e.key === 'ArrowUp' || e.key === 'w' || e.key === ' '){
      e.preventDefault(); keys.up = true;
    }
    if(e.key === 'ArrowDown' || e.key === 's'){
      e.preventDefault(); keys.down = true;
    }
    if(e.key === 'ArrowLeft' || e.key === 'a'){ keys.left = true; }
    if(e.key === 'ArrowRight' || e.key === 'd'){ keys.right = true; }
  }

  function keyUp(e){
    if(e.key === 'ArrowUp' || e.key === 'w' || e.key === ' '){ keys.up = false; }
    if(e.key === 'ArrowDown' || e.key === 's'){ keys.down = false; }
    if(e.key === 'ArrowLeft' || e.key === 'a'){ keys.left = false; }
    if(e.key === 'ArrowRight' || e.key === 'd'){ keys.right = false; }
  }

  canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    ship.y = mouseY;
  });
  canvas.addEventListener('click', () => ship.vy = -6.5 - stage*0.8);
  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);

  requestAnimationFrame(loop);

  return ()=>{ running=false; window.removeEventListener('keydown', keyDown); window.removeEventListener('keyup', keyUp); canvas.removeEventListener('click', ()=>{}); }
}

window.addEventListener('load',init);
