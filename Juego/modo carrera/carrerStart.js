/* ===========================================================
   MODO CARRERA - careerStart.js
   Carga del jugador + stats completos + nivel + navegación
   =========================================================== */

/* ===============================
   1) CARGAR FREESTYLER DEL STORAGE
   =============================== */

const data = localStorage.getItem("freestylerSeleccionado"); // Asegurate de guardar aquí desde crear.js

if (!data) {
    alert("No hay freestyler seleccionado. Volviendo al menú…");
    window.location.href = "carrera.html";
}

const player = JSON.parse(data);

/* ===============================
   2) ELEMENTOS DEL DOM
   =============================== */

// Avatar y básicos
const avatarEl = document.getElementById("cAvatar");
const nameEl = document.getElementById("cName");
const countryEl = document.getElementById("cCountry");
const bioEl = document.getElementById("cBio");
const edadEl = document.getElementById("cEdad");
const crewEl = document.getElementById("cCrew");
const estiloSecEl = document.getElementById("cEstiloSec");

// Stats individuales
const stFlow = document.getElementById("stFlow");
const stPunch = document.getElementById("stPunch");
const stEstru = document.getElementById("stEstru");
const stResp = document.getElementById("stResp");
const stIntel = document.getElementById("stIntel");
const stAgres = document.getElementById("stAgres");
const stCarisma = document.getElementById("stCarisma");

// Media general
const mediaEl = document.getElementById("cMedia");

// Skills
const skillsEl = document.getElementById("cSkills");

// Nivel / XP
const lvlEl = document.getElementById("cLevel");
const xpEl = document.getElementById("cXp");
const xpNextEl = document.getElementById("cXpNext");

/* ===============================
   3) CARGAR DATOS DEL JUGADOR
   =============================== */

avatarEl.src = player.avatar || "img/default.png";
nameEl.textContent = player.name || "Sin nombre";
countryEl.textContent = player.pais || "—";
bioEl.textContent = player.bio || "Este freestyler está listo para comenzar su camino en la Liga Flow.";
edadEl.textContent = player.edad ? `Edad: ${player.edad}` : "";
crewEl.textContent = player.crew ? `Crew: ${player.crew}` : "";
estiloSecEl.textContent = player.estiloSecundario ? `Estilo secundario: ${player.estiloSecundario}` : "";

// Stats
const stats = player.stats || {};
stFlow.textContent = stats.flow ?? "—";
stPunch.textContent = stats.punchline ?? "—";
stEstru.textContent = stats.estructura ?? "—";
stResp.textContent = stats.respuesta ?? "—";
stIntel.textContent = stats.inteligencia ?? "—";
stAgres.textContent = stats.agresividad ?? "—";
stCarisma.textContent = stats.carisma ?? "—";

// Media general
function calcularMedia() {
    const s = stats;
    const arr = [
        s.flow, s.punchline, s.estructura,
        s.respuesta, s.inteligencia, s.agresividad, s.carisma
    ];
    let suma = 0, cont = 0;
    arr.forEach(v => { if(!isNaN(v)) { suma += v; cont++; } });
    return cont > 0 ? Math.round(suma / cont) : 0;
}
mediaEl.textContent = calcularMedia();

// Skills
skillsEl.innerHTML = "";
if(player.skills && player.skills.length>0){
    player.skills.forEach(skill => {
        const li = document.createElement("li");
        li.textContent = skill;
        skillsEl.appendChild(li);
    });
}

// Color de tarjeta (opcional)
if(player.color && avatarEl){
    avatarEl.style.borderColor = player.color;
}

/* ===============================
   4) SISTEMA DE NIVEL / XP
   =============================== */

if (!player.progression) player.progression = { level: 1, xp: 0, totalBattles: 0, wins: 0, season: 1 };
lvlEl.textContent = player.progression.level;
xpEl.textContent = player.progression.xp;
xpNextEl.textContent = player.progression.level * 100;

function agregarXP(cantidad) {
    player.progression.xp += cantidad;
    const xpNecesaria = player.progression.level * 100;

    if(player.progression.xp >= xpNecesaria){
        player.progression.xp -= xpNecesaria;
        player.progression.level++;
        alert(`¡SUBISTE DE NIVEL! Ahora eres nivel ${player.progression.level}`);
    }

    lvlEl.textContent = player.progression.level;
    xpEl.textContent = player.progression.xp;
    xpNextEl.textContent = player.progression.level * 100;

    guardarPartida();
}

/* ===============================
   5) GUARDAR PARTIDA
   =============================== */
function guardarPartida() {
    localStorage.setItem("freestylerSeleccionado", JSON.stringify(player));
}

/* ===============================
   6) BOTONES DE NAVEGACIÓN
   =============================== */
document.getElementById("btnEmpezarTemporada")?.addEventListener("click", () => {
    alert("Próximamente: calendario, fechas y rivalidades 🔥");
});

document.getElementById("btnEntrenar")?.addEventListener("click", () => {
    alert("Próximamente: modo entrenamiento para subir stats 💪");
});

document.getElementById("btnPerfil")?.addEventListener("click", () => {
    alert("Próximamente: perfil detallado, historial, logros 🏆");
});

document.getElementById("btnAjustes")?.addEventListener("click", () => {
    alert("Configuración disponible pronto ⚙️");
});

document.getElementById("btnGuardar")?.addEventListener("click", () => {
    guardarPartida();
    alert("Partida guardada correctamente ✔");
});

document.getElementById("btnSalir")?.addEventListener("click", () => {
    if(confirm("¿Seguro que querés salir al menú?")){
        window.location.href = "carrera.html";
    }
});
