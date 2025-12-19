/* ============================================================
   FREESTYLE.JS — Selección de Freestyler Real desde JSON
   Profesional, estilo FIFA, compatible con Modo Carrera
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {

    const cardsContainer = document.getElementById("cardsContainer");

    // Lista de archivos JSON de los freestylers
    const freestylerFiles = [
        "eleccion/gazir.json",
        // "eleccion/emino.json",
        // Agregá más JSON aquí
    ];

    // Función para calcular media
    function calcularMedia(stats) {
        const arr = [
            stats.flow, stats.punchline, stats.estructura,
            stats.respuesta, stats.inteligencia, stats.agresividad
        ];
        let suma = 0, cont = 0;
        arr.forEach(v => { if(!isNaN(v)) { suma += v; cont++; } });
        return cont > 0 ? Math.round(suma / cont) : 0;
    }

    // Función para crear la carta en el DOM
    function crearCarta(f) {
        const card = document.createElement("div");
        card.classList.add("card");

        card.innerHTML = `
            <img src="${f.avatar || 'img/default.png'}" alt="${f.nombre}">
            <div class="name">${f.nombre}</div>
            <div class="media">Media: ${calcularMedia(f.stats)}</div>
            <div class="stats">
                Flow: ${f.stats.flow} | Punchline: ${f.stats.punchline} | Estructura: ${f.stats.estructura} | Respuesta: ${f.stats.respuesta} | Inteligencia: ${f.stats.inteligencia} | Agresividad: ${f.stats.agresividad}
            </div>
        `;

        // Al hacer clic, guardamos el JSON completo en localStorage y redirigimos
        card.addEventListener("click", () => {
            localStorage.setItem("freestylerSeleccionado", JSON.stringify(f));
            window.location.href = "careerStart.html";
        });

        cardsContainer.appendChild(card);
    }

    // Cargar todos los JSON y crear cartas
    freestylerFiles.forEach(file => {
        fetch(file)
            .then(res => res.json())
            .then(f => crearCarta(f))
            .catch(err => console.error(`Error cargando ${file}:`, err));
    });

});

function crearCarta(f) {
    const card = document.createElement("div");
    card.classList.add("card");

    card.innerHTML = `
        <img src="${f.avatar || 'img/default.png'}" alt="${f.nombre}">
        <div class="name">${f.nombre}</div>
        <div class="media">Media: ${calcularMedia(f.stats)}</div>
        <div class="stats">
            <div class="stat-item">Flow: ${f.stats.flow}</div>
            <div class="stat-item">Punchline: ${f.stats.punchline}</div>
            <div class="stat-item">Estructura: ${f.stats.estructura}</div>
            <div class="stat-item">Respuesta: ${f.stats.respuesta}</div>
            <div class="stat-item">Inteligencia: ${f.stats.inteligencia}</div>
            <div class="stat-item">Agresividad: ${f.stats.agresividad}</div>
        </div>
    `;

    card.addEventListener("click", () => {
        localStorage.setItem("freestylerSeleccionado", JSON.stringify(f));
        window.location.href = "careerStart.html";
    });

    cardsContainer.appendChild(card);
}
