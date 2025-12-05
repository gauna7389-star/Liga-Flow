/* batalla.js - Versión con variabilidad realista por media:
   - Base por compás = interpolación según escala (70..100)
   - Ruido normal (std dependiente de la media): freestylers top más consistentes
   - Pequeña probabilidad de "racha" (boost/penal) para extremos
   - Bounded 0..4 y round a 0.5
*/

/* ---------- Helpers ---------- */
function $(id){ return document.getElementById(id); }
function sleep(ms){ return new Promise(r=>setTimeout(r,ms)); }
function clamp(v,min,max){ return Math.max(min, Math.min(max, v)); }
function roundHalf(x){ return Math.round(x*2)/2; }
function randomChoice(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

// Box-Muller normal (media 0, std 1)
function normalRandom(){
  let u = 0, v = 0;
  while(u === 0) u = Math.random();
  while(v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

/* ---------- Selección (desde prueba.html) ---------- */
const player = JSON.parse(localStorage.getItem('lf_player'));
const rival  = JSON.parse(localStorage.getItem('lf_rival'));
if(!player || !rival){
  alert('No se detectó selección de jugador o rival. Volviendo a la pantalla de selección.');
  window.location.href = 'prueba.html';
}

/* ---------- DOM ids (deben existir en batalla.html) ---------- */
const elmPlayerImg = $('player-img');
const elmPlayerName = $('player-name');
const elmRivalImg = $('rival-img');
const elmRivalName = $('rival-name');
const elmCompases = $('compases');
const elmBattlePhase = $('battlePhase');
const btnStartMinutos = $('startMinutosBtn');
const btnStart4x4 = $('start4x4Btn');
const btnShowResults = $('showResultsBtn');
const scoreboard = $('scoreboard');
const elmMinutoScore = $('minuto-score');
const elmCuatroScore = $('cuatro-score');
const elmWinner = $('winner');

/* ---------- UI init ---------- */
elmPlayerImg.src = `img/${player.name.toLowerCase()}.jpg`;
elmPlayerName.textContent = player.name;
elmRivalImg.src = `img/${rival.name.toLowerCase()}.jpg`;
elmRivalName.textContent = rival.name;

/* Inject CSS for left/right colored compases & score display */
(function injectStyles(){
  const css = `
    .compas-row { display:flex; gap:12px; margin:8px 0; align-items:flex-start; }
    .compas-left, .compas-right { max-width:72%; padding:12px; border-radius:10px; white-space:pre-line; position:relative; }
    .compas-left { background: rgba(255,77,77,0.12); border:1px solid rgba(255,77,77,0.22); color:#ffdddd; text-align:left; }
    .compas-right { background: rgba(77,196,255,0.12); border:1px solid rgba(77,196,255,0.22); color:#ddf7ff; text-align:left; }
    .compas-score { position:absolute; top:8px; right:10px; font-weight:700; color:#ffd24d; background: rgba(0,0,0,0.15); padding:4px 6px; border-radius:6px; font-size:0.95rem; }
    .phase-header { font-weight:800; color:#ffcc00; margin-top:12px; margin-bottom:6px; }
    .summary-line { background:#151515; padding:10px; border-radius:8px; margin-top:8px; color:#ddd; }
    #scoreboard p { margin:6px 0; color:#ddd; }
  `;
  const s = document.createElement('style');
  s.textContent = css;
  document.head.appendChild(s);
})();

/* ---------- Variables de batalla ---------- */
let playerData = null;
let rivalData  = null;
let poolPlayer = [];
let poolRival  = [];

/* Scores acumulados */
let minutosScoreByMC = { [player.name]: 0, [rival.name]: 0 };
let cuatroScoreByMC  = { [player.name]: 0, [rival.name]: 0 };
let replicaScoreByMC = { [player.name]: 0, [rival.name]: 0 };

/* Visual timing (ajustables) */
const SHOW_DELAY_MS = 600;
const SHOW_AFTER_BLOCK_MS = 800;

/* ---------- Mapeo media -> base (puntos por compás) ---------- */
const MEDIA_MAP = [
  {m:70, v:0.5},
  {m:75, v:1.0},
  {m:80, v:1.5},
  {m:85, v:2.0},
  {m:90, v:2.5},
  {m:95, v:3.0},
  {m:98, v:3.5},
  {m:100, v:4.0}
];

function getBaseFromMedia(media){
  if(media <= MEDIA_MAP[0].m) return MEDIA_MAP[0].v;
  if(media >= MEDIA_MAP[MEDIA_MAP.length-1].m) return MEDIA_MAP[MEDIA_MAP.length-1].v;
  for(let i=0;i<MEDIA_MAP.length-1;i++){
    const a = MEDIA_MAP[i], b = MEDIA_MAP[i+1];
    if(media >= a.m && media <= b.m){
      const t = (media - a.m) / (b.m - a.m);
      return a.v + t * (b.v - a.v);
    }
  }
  return 2.0;
}

/* ---------- JSON load ---------- */
async function fetchJSON(path){
  const res = await fetch(path);
  if(!res.ok) throw new Error(`HTTP ${res.status} -> ${path}`);
  return await res.json();
}

function deriveMediaFromStats(obj){
  if(typeof obj.media === 'number') return obj.media;
  const keys = ['flow','estructura','inteligencia','respuesta','punchline','agresividad'];
  let sum = 0, count = 0;
  keys.forEach(k => { if(typeof obj[k] === 'number'){ sum += obj[k]; count++; }});
  if(count === 0) return 85;
  return Math.round(sum / count);
}

async function loadBoth(){
  try{
    elmBattlePhase.textContent = 'Cargando compases...';
    const [pJson, rJson] = await Promise.all([
      fetchJSON(`rimas/${player.file}`),
      fetchJSON(`rimas/${rival.file}`)
    ]);
    playerData = pJson;
    rivalData  = rJson;
    if(!Array.isArray(playerData.compases) || !Array.isArray(rivalData.compases)){
      throw new Error('Los JSON deben incluir "compases" como array.');
    }
    const pMedia = deriveMediaFromStats(playerData);
    const rMedia = deriveMediaFromStats(rivalData);
    player.media = pMedia;
    rival.media = rMedia;
    poolPlayer = shuffle([...playerData.compases]);
    poolRival  = shuffle([...rivalData.compases]);
    elmBattlePhase.textContent = `Compases cargados. ${player.name} media=${player.media}, ${rival.name} media=${rival.media}. Presioná "Iniciar Minutos Libres".`;
    btnStartMinutos.disabled = false;
  } catch(e){
    console.error('Error cargando compases:', e);
    alert('Error cargando compases. Ejecutá desde servidor local y confirmá rimas/*.json');
    elmBattlePhase.textContent = 'Error cargando compases (ver consola).';
    btnStartMinutos.disabled = true;
  }
}

/* Fisher-Yates */
function shuffle(arr){
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
}

/* ---------- Puntuación por compás (mejor controlada) ---------- */
function scoreCompas(compObj, stats, media){
  // base from media
  const baseFromMedia = getBaseFromMedia(media);

  // content heuristics
  const joined = (compObj.lineas || []).join(' ').toLowerCase();
  let contentBonus = 0;
  if(joined.includes('punch') || joined.includes('punchline') || joined.includes('golpe') || joined.includes('gano') || joined.includes('campeon') || joined.includes('campeón') || joined.includes('mato') || joined.includes('mata') || joined.includes('puta')){
    contentBonus += 0.12;
  }
  const ln = (compObj.lineas || []).length;
  if(ln >= 5) contentBonus += 0.08;

  // std (más alto = más variable). Ajustado para que freestylers top sean más consistentes
  let std;
  if(media >= 97) std = 0.12;
  else if(media >= 95) std = 0.16;
  else if(media >= 90) std = 0.20;
  else if(media >= 85) std = 0.26;
  else if(media >= 80) std = 0.32;
  else std = 0.40;

  // sample normal noise
  const noise = normalRandom() * std;

  // rare streaks: small chance de boost o penal grande
  const STREAK_PROB = 0.06; // 6% prob de racha
  const STREAK_MAG = 0.6;   // magnitud de la racha
  let streak = 0;
  const r = Math.random();
  if(r < STREAK_PROB){
    streak = (Math.random() < 0.5) ? STREAK_MAG : -STREAK_MAG;
  }

  let raw = baseFromMedia + contentBonus + noise + streak;

  raw = clamp(raw, 0, 4);
  return roundHalf(raw);
}

/* ---------- Display helpers (muestran score por compás) ---------- */
function pushBlockHeader(text){
  const h = document.createElement('div');
  h.className = 'phase-header';
  h.textContent = text;
  elmCompases.appendChild(h);
  elmCompases.scrollTop = elmCompases.scrollHeight;
}

function pushCompasLeft(lines, score){
  const row = document.createElement('div');
  row.className = 'compas-row';
  const box = document.createElement('div');
  box.className = 'compas-left';
  const html = lines.map(l => escapeHtml(l)).join('<br>');
  box.innerHTML = `${html}<div class="compas-score">${score.toFixed(1)} pts</div>`;
  row.appendChild(box);
  const spacer = document.createElement('div'); spacer.style.flex = '1 1 auto';
  row.appendChild(spacer);
  elmCompases.appendChild(row);
  elmCompases.scrollTop = elmCompases.scrollHeight;
}

function pushCompasRight(lines, score){
  const row = document.createElement('div');
  row.className = 'compas-row';
  const spacer = document.createElement('div'); spacer.style.flex = '1 1 auto';
  const box = document.createElement('div');
  box.className = 'compas-right';
  const html = lines.map(l => escapeHtml(l)).join('<br>');
  box.innerHTML = `${html}<div class="compas-score">${score.toFixed(1)} pts</div>`;
  row.appendChild(spacer);
  row.appendChild(box);
  elmCompases.appendChild(row);
  elmCompases.scrollTop = elmCompases.scrollHeight;
}

function pushSummary(text){
  const d = document.createElement('div');
  d.className = 'summary-line';
  d.textContent = text;
  elmCompases.appendChild(d);
  elmCompases.scrollTop = elmCompases.scrollHeight;
}

function escapeHtml(str){
  if(!str) return '';
  return String(str).replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
}

/* ---------- Minutos libres (A-B-B-A) ---------- */
async function runMinutos(){
  btnStartMinutos.disabled = true;
  elmCompases.innerHTML = '';
  elmBattlePhase.textContent = 'Ejecutando Minutos Libres...';

  minutosScoreByMC[player.name] = 0;
  minutosScoreByMC[rival.name]  = 0;

  const blocksOrder = ['A','B','B','A'];

  for(let b=0;b<blocksOrder.length;b++){
    const who = blocksOrder[b];
    const whoName = (who==='A') ? player.name : rival.name;
    const whoPool = (who==='A') ? poolPlayer : poolRival;
    const whoData = (who==='A') ? playerData : rivalData;
    const whoMedia = (who==='A') ? player.media : rival.media;

    if(whoPool.length < 4) whoPool.push(...shuffle([...whoData.compases]));

    const taken = whoPool.splice(0,4);
    pushBlockHeader(`${whoName} — Minuto ${b+1}`);

    let blockTotal = 0;
    for(let i=0;i<taken.length;i++){
      const comp = taken[i];
      const pts = scoreCompas(comp, whoData, whoMedia);
      if(who==='A') pushCompasLeft(comp.lineas, pts);
      else pushCompasRight(comp.lineas, pts);
      blockTotal += pts;
      await sleep(SHOW_DELAY_MS);
    }

    const rounded = roundHalf(blockTotal);
    minutosScoreByMC[whoName] += rounded;
    pushSummary(`${whoName} — Resultado minuto: ${rounded.toFixed(1)} pts`);
    await sleep(SHOW_AFTER_BLOCK_MS);
  }

  elmBattlePhase.textContent = 'Minutos finalizados.';
  elmMinutoScore.textContent = `Minutos — ${player.name}: ${minutosScoreByMC[player.name].toFixed(1)} pts — ${rival.name}: ${minutosScoreByMC[rival.name].toFixed(1)} pts`;

  btnStart4x4.style.display = 'inline-block';
  btnStart4x4.disabled = false;
}

/* ---------- run4x4 generic ---------- */
async function run4x4(pool1, pool2, scoreObj, phaseTitle){
  pushBlockHeader(phaseTitle);
  const turns = 12;
  for(let t=0;t<turns;t++){
    const who = (t%2===0) ? 'A' : 'B';
    const whoName = (who==='A') ? player.name : rival.name;
    const whoPool = (who==='A') ? pool1 : pool2;
    const whoData = (who==='A') ? playerData : rivalData;
    const whoMedia = (who==='A') ? player.media : rival.media;

    if(whoPool.length === 0) whoPool.push(...shuffle([...whoData.compases]));
    const comp = whoPool.shift();

    const pts = scoreCompas(comp, whoData, whoMedia);
    scoreObj[whoName] += pts;

    if(who==='A') pushCompasLeft(comp.lineas, pts);
    else pushCompasRight(comp.lineas, pts);

    await sleep(SHOW_DELAY_MS);
  }
}

/* ---------- 4x4 principal y réplica (decisión por diferencia total) ---------- */
async function start4x4Main(){
  btnStart4x4.disabled = true;
  cuatroScoreByMC[player.name] = 0;
  cuatroScoreByMC[rival.name]  = 0;

  if(poolPlayer.length < 6) poolPlayer.push(...shuffle([...playerData.compases]));
  if(poolRival.length  < 6) poolRival.push(...shuffle([...rivalData.compases]));

  await run4x4(poolPlayer, poolRival, cuatroScoreByMC, '4x4 Original');

  elmCuatroScore.textContent = `4x4 — ${player.name}: ${roundHalf(cuatroScoreByMC[player.name]).toFixed(1)} pts — ${rival.name}: ${roundHalf(cuatroScoreByMC[rival.name]).toFixed(1)} pts`;

  const totalPlayerNow = roundHalf((minutosScoreByMC[player.name]||0) + (cuatroScoreByMC[player.name]||0));
  const totalRivalNow  = roundHalf((minutosScoreByMC[rival.name]||0) + (cuatroScoreByMC[rival.name]||0));
  const diffTotal = Math.abs(totalPlayerNow - totalRivalNow);

  const prevBtn = $('startReplicaBtn');
  if(prevBtn) prevBtn.remove();

  // replica permitida si diffTotal < 2.0 (estricto)
  if(diffTotal < 2.0){
    const btn = document.createElement('button');
    btn.id = 'startReplicaBtn';
    btn.textContent = '🔁 Iniciar Réplica (Diferencia < 2.0)';
    btn.style.background = '#ffd24d';
    btn.style.color = '#000';
    btn.style.marginLeft = '12px';
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      replicaScoreByMC[player.name] = 0;
      replicaScoreByMC[rival.name]  = 0;
      if(poolPlayer.length < 6) poolPlayer.push(...shuffle([...playerData.compases]));
      if(poolRival.length < 6) poolRival.push(...shuffle([...rivalData.compases]));
      await run4x4(poolPlayer, poolRival, replicaScoreByMC, '4x4 Réplica');
      btnShowResults.style.display = 'inline-block';
      btnShowResults.disabled = false;
      elmBattlePhase.textContent = 'Réplica ejecutada. Presioná "Mostrar Resultado Final".';
    });
    btnStart4x4.parentNode.appendChild(btn);
    elmBattlePhase.textContent = 'Réplica disponible: presioná "Iniciar Réplica".';
    btnShowResults.style.display = 'inline-block';
    btnShowResults.disabled = false;
  } else {
    elmBattlePhase.textContent = 'No aplica réplica. Diferencia total >= 2.0.';
    btnShowResults.style.display = 'inline-block';
    btnShowResults.disabled = false;
  }
}

/* ---------- Mostrar resultados ---------- */
function showResults(){
  scoreboard.style.display = 'block';

  const pMin = roundHalf(minutosScoreByMC[player.name] || 0);
  const rMin = roundHalf(minutosScoreByMC[rival.name] || 0);

  const p4 = roundHalf(cuatroScoreByMC[player.name] || 0);
  const r4 = roundHalf(cuatroScoreByMC[rival.name] || 0);

  const pRep = roundHalf(replicaScoreByMC[player.name] || 0);
  const rRep = roundHalf(replicaScoreByMC[rival.name] || 0);

  const totalPlayer = roundHalf(pMin + p4 + pRep);
  const totalRival  = roundHalf(rMin + r4 + rRep);

  elmMinutoScore.textContent = `Minutos — ${player.name}: ${pMin.toFixed(1)} pts — ${rival.name}: ${rMin.toFixed(1)} pts`;
  elmCuatroScore.textContent = `4x4 — ${player.name}: ${p4.toFixed(1)} pts — ${rival.name}: ${r4.toFixed(1)} pts`;

  const repEl = $('replica-score');
  if(pRep > 0 || rRep > 0){
    if(!repEl){
      const p = document.createElement('p');
      p.id = 'replica-score';
      scoreboard.appendChild(p);
    }
    $('replica-score').textContent = `Réplica — ${player.name}: ${pRep.toFixed(1)} pts — ${rival.name}: ${rRep.toFixed(1)} pts`;
  } else if(repEl){
    repEl.textContent = '';
  }

  let winnerText = '';
  if(totalPlayer > totalRival) winnerText = `${player.name} gana 🏆 (${totalPlayer.toFixed(1)} — ${totalRival.toFixed(1)})`;
  else if(totalRival > totalPlayer) winnerText = `${rival.name} gana 🏆 (${totalRival.toFixed(1)} — ${totalPlayer.toFixed(1)})`;
  else {
    const azar = randomChoice([player.name, rival.name]);
    winnerText = `Empate → ganador al azar: ${azar} 🏆`;
  }

  elmWinner.textContent = winnerText;
  elmBattlePhase.textContent = 'Batalla finalizada.';
}

/* ---------- Botones wiring ---------- */
btnStartMinutos.addEventListener('click', async ()=>{
  btnStartMinutos.disabled = true;
  elmCompases.innerHTML = '';
  await runMinutos();
});

btnStart4x4.addEventListener('click', async ()=>{
  btnStart4x4.disabled = true;
  elmCompases.innerHTML = '';
  await start4x4Main();
});

btnShowResults.addEventListener('click', showResults);

/* ---------- Init ---------- */
btnStartMinutos.disabled = true;
btnStart4x4.disabled = true;
btnShowResults.disabled = true;
btnStart4x4.style.display = 'none';
btnShowResults.style.display = 'none';
scoreboard.style.display = 'none';
elmMinutoScore.textContent = '';
elmCuatroScore.textContent = '';
elmWinner.textContent = '';

loadBoth();
