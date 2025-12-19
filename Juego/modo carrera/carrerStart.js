/* ===============================
   MODO CARRERA - careerStart.js
   Carga de cualquier freestyler (JSON o creado)
=============================== */

// Obtenemos el freestyler seleccionado
const storedData = localStorage.getItem("freestylerSeleccionado");

if (!storedData) {
    alert("No hay freestyler seleccionado. Volviendo al menú…");
    window.location.href = "carrera.html";
}

// Intentamos parsear
let player = JSON.parse(storedData);

// ---- ELEMENTOS DOM ----
const avatarEl = document.getElementById("cAvatar");
const nameEl = document.getElementById("cName");
const countryEl = document.getElementById("cCountry");
const bioEl = document.getElementById("cBio");
const edadEl = document.getElementById("cEdad");
const crewEl = document.getElementById("cCrew");
const estiloSecEl = document.getElementById("cEstiloSec");
const potencialEl = document.getElementById("cPotencial");
const titulosEl = document.getElementById("cTitulos");

// Stats
const stFlow = document.getElementById("stFlow");
const stPunch = document.getElementById("stPunch");
const stEstru = document.getElementById("stEstru");
const stResp = document.getElementById("stResp");
const stIntel = document.getElementById("stIntel");
const stAgres = document.getElementById("stAgres");

// Media y skills
const mediaEl = document.getElementById("cMedia");
const skillsEl = document.getElementById("cSkills");

// Nivel / XP
const lvlEl = document.getElementById("cLevel");
const xpEl = document.getElementById("cXp");
const xpNextEl = document.getElementById("cXpNext");

// ---- FUNCIONES ----
function mostrarPlayer(p){
    // Básicos
    avatarEl.src = p.avatar || "img/default.png";
    nameEl.textContent = p.nombre || "Sin nombre";
    countryEl.textContent = p.pais || "—";
    bioEl.textContent = p.bio || "Este freestyler está listo para comenzar su camino en la Liga Flow.";
    edadEl.textContent = p.edad ? `Edad: ${p.edad}` : "";
    crewEl.textContent = p.crew ? `Crew: ${p.crew}` : "";
    estiloSecEl.textContent = p.estiloSecundario ? `Estilo secundario: ${p.estiloSecundario}` : "";
    potencialEl.textContent = p.potencial ? `Potencial: ${p.potencial}` : "";

    // Títulos
    if(titulosEl) {
        titulosEl.innerHTML = "";
        if(p.titulos && p.titulos.length>0){
            p.titulos.forEach(t => {
                const li = document.createElement("li");
                li.textContent = t;
                titulosEl.appendChild(li);
            });
        }
    }

    // Stats
    const stats = p.stats || {};
    stFlow.textContent = stats.flow ?? "—";
    stPunch.textContent = stats.punchline ?? "—";
    stEstru.textContent = stats.estructura ?? "—";
    stResp.textContent = stats.respuesta ?? "—";
    stIntel.textContent = stats.inteligencia ?? "—";
    stAgres.textContent = stats.agresividad ?? "—";

    // Media
    mediaEl.textContent = calcularMedia(stats);

    // Skills
    if(skillsEl){
        skillsEl.innerHTML = "";
        if(p.skills && p.skills.length>0){
            p.skills.forEach(skill=>{
                const li = document.createElement("li");
                li.textContent = skill;
                skillsEl.appendChild(li);
            });
        }
    }

    // Color de tarjeta
    if(p.color && avatarEl) avatarEl.style.borderColor = p.color;

    // Nivel / XP
    if(!p.progression) p.progression = { level: 1, xp: 0, totalBattles:0, wins:0, season:1 };
    lvlEl.textContent = p.progression.level;
    xpEl.textContent = p.progression.xp;
    xpNextEl.textContent = p.progression.level * 100;
}

function calcularMedia(stats){
    const arr = [
        stats.flow, stats.punchline, stats.estructura,
        stats.respuesta, stats.inteligencia, stats.agresividad
    ];
    let suma = 0, cont = 0;
    arr.forEach(v=>{if(!isNaN(v)){suma+=v;cont++;}});
    return cont>0?Math.round(suma/cont):0;
}

function guardarPartida(){
    localStorage.setItem("freestylerSeleccionado", JSON.stringify(player));
}

// ---- BOTONES ----
document.getElementById("btnEmpezarTemporada")?.addEventListener("click",()=>{alert("Próximamente: calendario, fechas y rivalidades 🔥");});
document.getElementById("btnEntrenar")?.addEventListener("click",()=>{alert("Próximamente: modo entrenamiento 💪");});
document.getElementById("btnPerfil")?.addEventListener("click",()=>{alert("Próximamente: perfil detallado 🏆");});
document.getElementById("btnAjustes")?.addEventListener("click",()=>{alert("Configuración disponible pronto ⚙️");});
document.getElementById("btnGuardar")?.addEventListener("click",()=>{guardarPartida(); alert("Partida guardada ✔");});
document.getElementById("btnSalir")?.addEventListener("click",()=>{if(confirm("¿Seguro que querés salir al menú?")) window.location.href="carrera.html";});

// ---- INICIALIZAR ----
document.addEventListener("DOMContentLoaded",()=>{
    mostrarPlayer(player);
});
