/* ============================================================
   FREESTYLE.JS — Selección de Freestyler Real
   Profesional, estilo FIFA, compatible con Modo Carrera
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {

    // -----------------------------------------------------------
    // 1) Lista de freestylers reales (puedes editar o agregar más)
    // -----------------------------------------------------------

    const freestylers = [
        {
            nombre: "Wos",
            avatar: "img/wos.jpg",
            media: 95,
            stats: {
                flow: 97,
                punchline: 95,
                tecnica: 92,
                respuesta: 94,
                inteligencia: 96
            },
            logros: [
                "Campeón FMS Argentina",
                "Campeón Red Bull Argentina",
                "Subcampeón Red Bull Internacional"
            ]
        },
        {
            nombre: "Acru",
            avatar: "img/acru.jpeg",
            media: 88,
            stats: {
                flow: 95,
                punchline: 84,
                tecnica: 90,
                respuesta: 88,
                inteligencia: 86
            },
            logros: [
                "Multiple ganador de competencias underground",
                "Máximo referente del freestyle técnico en Argentina"
            ]
        },
        {
            nombre: "Dtoke",
            avatar: "img/dtoke.jpg",
            media: 90,
            stats: {
                flow: 88,
                punchline: 96,
                tecnica: 86,
                respuesta: 94,
                inteligencia: 89
            },
            logros: [
                "Bicampeón Red Bull Argentina",
                "Campeón Red Bull Internacional 2013"
            ]
        },
        {
            nombre: "Mecha",
            avatar: "img/mecha.jpg",
            media: 89,
            stats: {
                flow: 87,
                punchline: 91,
                tecnica: 90,
                respuesta: 92,
                inteligencia: 86
            },
            logros: [
                "Top FMS Argentina",
                "Representante internacional en FMS"
            ]
        },
        {
            nombre: "Tata",
            avatar: "img/tata.jpeg",
            media: 86,
            stats: {
                flow: 84,
                punchline: 87,
                tecnica: 88,
                respuesta: 89,
                inteligencia: 84
            },
            logros: [
                "Campeón Red Bull Argentina 2012",
                "Pionero del freestyle competitivo"
            ]
        },
        {
            nombre: "Larrix",
            avatar: "img/larrix.jpg",
            media: 92,
            stats: {
                flow: 92,
                punchline: 91,
                tecnica: 89,
                respuesta: 94,
                inteligencia: 95
            },
            logros: [
                "Top FMS Argentina",
                "Revelación del freestyle argentino"
            ]
        },
        {
            nombre: "Chuty",
            avatar: "img/chuty.jpg",
            media: 98,
            stats: {
                flow: 96,
                punchline: 99,
                tecnica: 98,
                respuesta: 98,
                inteligencia: 97
            },
            logros: [
                "Tricampeón FMS España",
                "Múltiples títulos internacionales",
                "Considerado mejor competidor de la historia"
            ]
        },
        {
            nombre: "Gazir",
            avatar: "img/gazir.jpg",
            media: 96,
            stats: {
                flow: 95,
                punchline: 100,
                tecnica: 96,
                respuesta: 94,
                inteligencia: 93
            },
            logros: [
                "Campeón Red Bull Internacional 2021",
                "Campeón FMS España",
                "Récords de puntuación histórica"
            ]
        }
    ];

    // -----------------------------------------------------------
    // 2) Generar cartas dinámicamente
    // -----------------------------------------------------------

    const container = document.getElementById("cardsContainer");

    freestylers.forEach((fs, index) => {
        const card = document.createElement("div");
        card.className = "card";
        card.setAttribute("data-index", index);

        card.innerHTML = `
            <img src="${fs.avatar}" alt="${fs.nombre}">
            <div class="name">${fs.nombre}</div>
            <div class="media">${fs.media}</div>
            <div class="stats">
                Flow: ${fs.stats.flow}<br>
                Punchline: ${fs.stats.punchline}<br>
                Técnica: ${fs.stats.tecnica}<br>
                Respuesta: ${fs.stats.respuesta}<br>
                Inteligencia: ${fs.stats.inteligencia}
            </div>
        `;

        // Al hacer clic → guardar freestyler seleccionado
        card.addEventListener("click", () => selectFreestyler(index));

        container.appendChild(card);
    });

    // -----------------------------------------------------------
    // 3) Guardar selección y redirigir
    // -----------------------------------------------------------

    function selectFreestyler(index) {
        const fs = freestylers[index];

        const data = {
            nombre: fs.nombre,
            avatar: fs.avatar,
            media: fs.media,
            stats: fs.stats,
            logros: fs.logros,
            tipo: "real"
        };

        localStorage.setItem("freestylerSeleccionado", JSON.stringify(data));

        // Redirigir al inicio del modo carrera
        window.location.href = "careerStart.html";
    }

});
