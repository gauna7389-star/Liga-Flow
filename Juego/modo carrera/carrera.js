/* =====================================================
   MODO CARRERA — JS PRINCIPAL
   Control del menú estilo FIFA
   ===================================================== */

// ELEMENTOS
const btnNueva = document.getElementById("btnNueva");
const btnContinuar = document.getElementById("btnContinuar");

const subMenu = document.getElementById("subMenu");
const optReal = document.getElementById("optReal");
const optCrear = document.getElementById("optCrear");

/* =====================================================
   1) MOSTRAR / OCULTAR SUBMENÚ (Opciones de nueva carrera)
   ===================================================== */

let subMenuVisible = false;

btnNueva.addEventListener("click", () => {
  subMenuVisible = !subMenuVisible;

  if (subMenuVisible) {
    subMenu.style.display = "flex";
  } else {
    subMenu.style.display = "none";
  }
});

/* =====================================================
   2) CONTINUAR CARRERA — solo si existe guardado
   ===================================================== */

btnContinuar.addEventListener("click", () => {
  const save = localStorage.getItem("career_save");

  if (!save) {
    alert("Todavía no tenés ninguna carrera guardada.");
    return;
  }

  window.location.href = "careerStart.html";
});

/* =====================================================
   3) INICIAR NUEVA CARRERA — opciones
   ===================================================== */

// Elegir freestyler real
optReal.addEventListener("click", () => {
  window.location.href = "freestyle.html?mode=real";
});

// Crear freestyler
optCrear.addEventListener("click", () => {
  window.location.href = "crear.html";
});
