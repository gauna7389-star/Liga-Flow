/* ===============================================
   crear.js — Lógica completa para crear un Freestyler
=============================================== */

/* ---------------------- CONFIG ----------------------- */
const TOTAL_POINTS = 350;
const MIN_PER_STAT = 30;
const MAX_PER_STAT = 99;
const STORAGE_KEY = 'career_player';

/* ---------------------- SELECTORES -------------------- */
const createForm = document.getElementById('crearForm');
const inputNombre = document.getElementById('nombre');
const inputPais = document.getElementById('pais');
const selectEstilo = document.getElementById('estiloPrincipal');
const selectEstiloSec = document.getElementById('estiloSecundario');

const inputStatFlow = document.getElementById('stFlow');
const inputStatPunch = document.getElementById('stPunch');
const inputStatEstru = document.getElementById('stEstru');
const inputStatResp = document.getElementById('stResp');
const inputStatIntel = document.getElementById('stIntel');
const inputStatAgg = document.getElementById('stAgres');
const inputStatCarisma = document.getElementById('stCarisma');

const inputEdad = document.getElementById('edad');
const inputCrew = document.getElementById('crew');
const inputBio = document.getElementById('bio');
const inputColor = document.getElementById('colorTarjeta');

const inputAvatarFile = document.getElementById('inputFoto');
const btnQuitarFoto = document.getElementById('btnQuitarFoto');

const puntosRestantesEl = document.getElementById('puntosRestantes');

const previewName = document.getElementById('previewNombre');
const previewPais = document.getElementById('previewPais');
const previewMedia = document.getElementById('previewMedia');
const previewPhoto = document.getElementById('previewFoto');
const pFlow = document.getElementById('pFlow');
const pPunch = document.getElementById('pPunch');
const pEstru = document.getElementById('pEstru');
const pResp = document.getElementById('pResp');
const pIntel = document.getElementById('pIntel');
const pAgres = document.getElementById('pAgres');
const pCarisma = document.getElementById('pCarisma');
const previewSkillsList = document.getElementById('previewSkills');

const previewEdad = document.getElementById('previewEdad');
const previewCrew = document.getElementById('previewCrew');
const previewBio = document.getElementById('previewBio');
const previewEstiloSec = document.getElementById('previewEstiloSec');

const btnCreateConfirm = document.getElementById('btnCrear');
const btnCreateCancel = document.getElementById('btnCancelar');

const skillTiles = document.querySelectorAll(".skill-tile");

/* ---------------------- UTILS ----------------------- */
function toIntSafe(v, fallback=0){
  const n = parseInt(v);
  return Number.isNaN(n) ? fallback : n;
}
function clampStat(n){
  if (n < MIN_PER_STAT) return MIN_PER_STAT;
  if (n > MAX_PER_STAT) return MAX_PER_STAT;
  return n;
}
const statInputs = [inputStatFlow, inputStatPunch, inputStatEstru, inputStatResp, inputStatIntel, inputStatAgg, inputStatCarisma].filter(Boolean);

/* ---------------------- PUNTOS ----------------------- */
function calcularPuntosRestantes(){
  let total = 0;
  statInputs.forEach(inp => total += toIntSafe(inp.value, 0));
  const restantes = TOTAL_POINTS - total;
  return { gastado: total, restantes };
}
function actualizarIndicadorPuntos(){
  const { restantes } = calcularPuntosRestantes();
  if (puntosRestantesEl) {
    puntosRestantesEl.innerHTML = `Puntos restantes: <strong>${restantes}</strong>`;
    puntosRestantesEl.style.color = restantes < 0 ? 'red' : (restantes === 0 ? '#e6a600' : '#00b300');
  }
  if (btnCreateConfirm) btnCreateConfirm.disabled = (restantes < 0);
}

/* ---------------------- MEDIA ----------------------- */
function calcularMediaFromStats(stats){
  const vals = Object.values(stats).map(v=>toIntSafe(v, 0));
  return Math.round(vals.reduce((a,b)=>a+b,0)/vals.length);
}

/* ---------------------- AVATAR ----------------------- */
function handleAvatar(){
  if (inputAvatarFile && inputAvatarFile.files && inputAvatarFile.files[0]){
    const reader = new FileReader();
    reader.onload = e => previewPhoto.src = e.target.result;
    reader.readAsDataURL(inputAvatarFile.files[0]);
    return;
  }
  // fallback: no file selected, mantener default
}
if (btnQuitarFoto) {
  btnQuitarFoto.addEventListener('click', ()=>{
    if (previewPhoto) previewPhoto.src='img/default.png';
    if (inputAvatarFile) inputAvatarFile.value = '';
  });
}

/* ---------------------- PREVIEW COMPLETO ----------------------- */
function actualizarPreviewCompleto(){
  const nombre = inputNombre?.value.trim() || 'Nombre';
  const pais = inputPais?.value || '';
  const estilo = selectEstilo?.value || '';
  const estiloSec = selectEstiloSec?.value || '';
  const edad = inputEdad?.value || '';
  const crew = inputCrew?.value || '';
  const bio = inputBio?.value || '';

  const stats = {
    flow: clampStat(toIntSafe(inputStatFlow?.value,50)),
    punchline: clampStat(toIntSafe(inputStatPunch?.value,50)),
    estructura: clampStat(toIntSafe(inputStatEstru?.value,50)),
    respuesta: clampStat(toIntSafe(inputStatResp?.value,50)),
    inteligencia: clampStat(toIntSafe(inputStatIntel?.value,50)),
    agresividad: clampStat(toIntSafe(inputStatAgg?.value,50)),
    carisma: clampStat(toIntSafe(inputStatCarisma?.value,50))
  };

  const media = calcularMediaFromStats(stats);

  // preview general
  if (previewName) previewName.textContent = nombre;
  if (previewPais) previewPais.textContent = pais;
  if (previewMedia) previewMedia.textContent = media;

  if (pFlow) pFlow.textContent = stats.flow;
  if (pPunch) pPunch.textContent = stats.punchline;
  if (pEstru) pEstru.textContent = stats.estructura;
  if (pResp) pResp.textContent = stats.respuesta;
  if (pIntel) pIntel.textContent = stats.inteligencia;
  if (pAgres) pAgres.textContent = stats.agresividad;
  if (pCarisma) pCarisma.textContent = stats.carisma;

  // preview extras
  if (previewEdad) previewEdad.textContent = edad ? `Edad: ${edad}` : '';
  if (previewCrew) previewCrew.textContent = crew ? `Crew: ${crew}` : '';
  if (previewBio) previewBio.textContent = bio ? bio : '';
  if (previewEstiloSec) previewEstiloSec.textContent = estiloSec ? `Estilo secundario: ${estiloSec}` : '';

  // color borde
  if (inputColor && previewPhoto) previewPhoto.style.borderColor = inputColor.value;

  // skills
  if (previewSkillsList){
    previewSkillsList.innerHTML='';
    const selectedSkills = [...document.querySelectorAll(".skill-tile.selected")].map(t=>t.dataset.skill);
    if (selectedSkills.length>0){
      const li = document.createElement('li');
      li.textContent = selectedSkills[0];
      previewSkillsList.appendChild(li);
    }
  }

  handleAvatar();
}

/* ---------------------- VALIDACIÓN ----------------------- */
function validarAntesGuardar(){
  if (!inputNombre?.value || inputNombre.value.trim().length < 2){
    alert('Ingresá un nombre válido');
    inputNombre.focus();
    return false;
  }
  const { restantes } = calcularPuntosRestantes();
  if (restantes < 0){
    alert('Has excedido el límite de puntos');
    return false;
  }
  for(const inp of statInputs){
    const val = toIntSafe(inp.value,0);
    if(val<MIN_PER_STAT || val>MAX_PER_STAT){
      alert(`Cada estadística debe estar entre ${MIN_PER_STAT}-${MAX_PER_STAT}`);
      inp.focus();
      return false;
    }
  }
  return true;
}

/* ---------------------- FREESTYLER OBJECT ----------------------- */
function buildFreestylerObject(){
  const stats = {
    flow: clampStat(toIntSafe(inputStatFlow?.value,50)),
    punchline: clampStat(toIntSafe(inputStatPunch?.value,50)),
    estructura: clampStat(toIntSafe(inputStatEstru?.value,50)),
    respuesta: clampStat(toIntSafe(inputStatResp?.value,50)),
    inteligencia: clampStat(toIntSafe(inputStatIntel?.value,50)),
    agresividad: clampStat(toIntSafe(inputStatAgg?.value,50)),
    carisma: clampStat(toIntSafe(inputStatCarisma?.value,50))
  };
  const media = calcularMediaFromStats(stats);

  const selectedSkills = [...document.querySelectorAll(".skill-tile.selected")].map(t=>t.dataset.skill);
  const skills = selectedSkills.length>0 ? [selectedSkills[0]] : [];

  const freestyler = {
    name: inputNombre?.value.trim(),
    pais: inputPais?.value,
    estiloPrincipal: selectEstilo?.value,
    estiloSecundario: selectEstiloSec?.value,
    edad: inputEdad?.value,
    crew: inputCrew?.value,
    bio: inputBio?.value,
    color: inputColor?.value,
    avatar: previewPhoto?.src,
    stats,
    media,
    skills,
    createdAt: new Date().toISOString(),
    progression: { level:1, xp:0, totalBattles:0, wins:0, season:1 }
  };
  return freestyler;
}

/* ---------------------- GUARDAR ----------------------- */
function guardarFreestyler(freestyler){
  try{
    localStorage.setItem(STORAGE_KEY, JSON.stringify(freestyler));
    if(window.saveManager?.savePlayer) window.saveManager.savePlayer(freestyler);
    return true;
  }catch(e){
    console.error(e);
    return false;
  }
}

/* ---------------------- CANCELAR ----------------------- */
function cancelarCreacion(){
  createForm.reset();
  previewPhoto.src='img/default.png';
  actualizarPreviewCompleto();
  actualizarIndicadorPuntos();
  document.querySelectorAll(".skill-tile.selected").forEach(t=>t.classList.remove("selected"));
}

/* ---------------------- EVENTOS ----------------------- */
document.addEventListener('DOMContentLoaded', ()=>{
  statInputs.forEach(inp=>{if(!inp.value) inp.value='50';});
  actualizarIndicadorPuntos();
  actualizarPreviewCompleto();
});

/* inputs stats y datos */
[...statInputs, inputNombre, inputPais, selectEstilo, selectEstiloSec, inputEdad, inputCrew, inputBio, inputColor].filter(Boolean)
.forEach(inp=>{
  inp.addEventListener('input', ()=>{
    // controlar puntos maximos
    let {restantes} = calcularPuntosRestantes();
    if(restantes<0){
      const exceso = -restantes;
      let nuevo = toIntSafe(inp.value, MIN_PER_STAT) - exceso;
      inp.value = clampStat(nuevo);
    }
    actualizarIndicadorPuntos();
    actualizarPreviewCompleto();
  });
});

/* skills: máximo 1 */
skillTiles.forEach(tile=>{
  tile.addEventListener('click', ()=>{
    const selected = [...document.querySelectorAll(".skill-tile.selected")];
    if(!tile.classList.contains("selected") && selected.length>=1){
      selected.forEach(s=>s.classList.remove("selected"));
    }
    tile.classList.toggle("selected");
    actualizarPreviewCompleto();
  });
});

/* avatar file */
if(inputAvatarFile){
  inputAvatarFile.addEventListener('change', handleAvatar);
}

/* botón crear */
if(btnCreateConfirm){
  btnCreateConfirm.addEventListener('click', e=>{
    e.preventDefault();
    if(!validarAntesGuardar()) return;
    const freestyler = buildFreestylerObject();
    if(guardarFreestyler(freestyler)){
      alert('¡Freestyler creado correctamente!');
      window.location.href='careerStart.html';
    }else{
      alert('Error al guardar, revisa la consola');
    }
  });
}

/* botón cancelar */
if(btnCreateCancel){
  btnCreateCancel.addEventListener('click', e=>{
    e.preventDefault();
    if(confirm('Cancelar la creación y limpiar los campos?')){
      cancelarCreacion();
    }
  });
}
