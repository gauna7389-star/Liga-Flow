/* ============================================================
   MODO CARRERA - selecMode.js
   Página: carrera.html
   By: Emi & ChatGPT
   ============================================================ */

/* ============================================
   1) OBTENER BOTONES DEL HTML
   ============================================ */

const btnReal = document.getElementById("btnReal");
const btnCreate = document.getElementById("btnCreate");

const btnContinue = document.getElementById("btnContinueCareer"); // opcional
let cooldown = false;


/* ============================================
   2) EFECTO CLICK SUAVE
   ============================================ */
function animateButton(btn) {
  btn.classList.add("clicked");
  setTimeout(() => btn.classList.remove("clicked"), 180);
}


/* ============================================
   3) REDIRIGIR SEGÚN EL MODO ELEGIDO
   ============================================ */

function goToFreestyleMode(mode) {

  // No permitir que hagan double-click
  if (cooldown) return;
  cooldown = true;
  setTimeout(() => cooldown = false, 600);

  // Guardar el modo en localStorage para usar más adelante
  localStorage.setItem("career_mode", mode);

  // Redirigir usando URL parameters
  window.location.href = `freestyle.html?mode=${mode}`;
}


/* ============================================
   4) LISTENER BOTÓN “FREESTYLERS REALES”
   ============================================ */
btnReal.addEventListener("click", () => {
  animateButton(btnReal);
  goToFreestyleMode("real");
});


/* ============================================
   5) LISTENER BOTÓN “CREAR FREESTYLER”
   ============================================ */
btnCreate.addEventListener("click", () => {
  animateButton(btnCreate);
  goToFreestyleMode("create");
});


/* ============================================
   6) CONTINUAR CARRERA (SI YA HAY UNA GUARDADA)
   ============================================ */
if (btnContinue) {
  btnContinue.addEventListener("click", () => {
    animateButton(btnContinue);

    const data = localStorage.getItem("save_freestyler");

    if (!data) {
      alert("Todavía no tenés una carrera guardada.");
      return;
    }

    window.location.href = "careerStart.html";
  });
}


/* ============================================
   7) DETECCIÓN DE MODO AL ENTRAR A freestyle.html
   Esto se ejecuta SOLO si este mismo script
   lo importás también en freestyle.html
   (opcional)
   ============================================ */

(function detectarModoActual() {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get("mode");

  if (!mode) return;

  console.log(`Modo cargado: ${mode}`);

  // Podríamos activar secciones automáticamente
  // desde este mismo archivo si lo decidimos
  localStorage.setItem("career_last_mode", mode);
})();
