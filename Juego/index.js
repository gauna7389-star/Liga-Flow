// ============================
// 📊 Selección de MCs
// ============================
let playerMC = null;
let rivalMC = null;

function selectCard(card) {
    // Si clickeás el mismo que ya está elegido → deselecciona
    if (playerMC === card && !rivalMC) {
        playerMC = null;
        updateCardColors();
        return;
    }
    if (rivalMC === card && !playerMC) {
        rivalMC = null;
        updateCardColors();
        return;
    }

    // Selección normal
    if (!playerMC) {
        playerMC = card;
    } else if (!rivalMC) {
        rivalMC = card;
    } else {
        return;
    }
    updateCardColors();
}

// ============================
// 🎨 Cambiar colores al seleccionar
// ============================
function updateCardColors() {
    const cards = document.querySelectorAll('.freestyle-card');
    cards.forEach(c => {
        c.classList.remove('selected-player', 'selected-rival');
        c.style.borderImage = '';
    });

    if (playerMC && rivalMC) {
        if (playerMC === rivalMC) {
            playerMC.style.borderImage = 'linear-gradient(to right, #00bfff 50%, #8a2be2 50%) 1';
        } else {
            playerMC.classList.add('selected-player');
            rivalMC.classList.add('selected-rival');
        }
    } else {
        if (playerMC) playerMC.classList.add('selected-player');
        if (rivalMC) rivalMC.classList.add('selected-rival');
    }
}

// ============================
// 🚀 Iniciar batalla y guardar datos
// ============================
function startBattle() {
    if (!playerMC || !rivalMC) {
        alert('Debes seleccionar tu MC y tu rival antes de empezar la batalla.');
        return;
    }

    // Guardar datos en localStorage
    localStorage.setItem('playerMC', JSON.stringify({
        name: playerMC.getAttribute('data-name'),
        country: playerMC.getAttribute('data-country'),
        fms: playerMC.getAttribute('data-fms'),
        media: playerMC.getAttribute('data-media')
    }));

    localStorage.setItem('rivalMC', JSON.stringify({
        name: rivalMC.getAttribute('data-name'),
        country: rivalMC.getAttribute('data-country'),
        fms: rivalMC.getAttribute('data-fms'),
        media: rivalMC.getAttribute('data-media')
    }));

    // Redirigir a la batalla
    window.location.href = 'batalla.html';
}

// ============================
// 🥊 Mostrar MCs en batalla.html
// ============================
window.addEventListener('DOMContentLoaded', () => {
    const scenarioDiv = document.querySelector('.scenario');
    if (!scenarioDiv) return;

    const player = JSON.parse(localStorage.getItem('playerMC'));
    const rival = JSON.parse(localStorage.getItem('rivalMC'));

    if (player && rival) {
        const mcImages = {
            'Chuty': 'img/mc/chuty.webp',
            'Aczino': 'img/mc/Aczino.webp',
            'Gazir': 'img/mc/Gazir.jpg',
            'Teorema': 'img/mc/teorema.webp',
            // 👇 Agregá acá el resto de los MCs
        };

        // Crear imágenes
        const playerImg = document.createElement('img');
        playerImg.src = mcImages[player.name] || 'img/mc/default.png';
        playerImg.alt = player.name;
        playerImg.classList.add('mc-player');

        const rivalImg = document.createElement('img');
        rivalImg.src = mcImages[rival.name] || 'img/mc/default.png';
        rivalImg.alt = rival.name;
        rivalImg.classList.add('mc-rival');

        // VS en el centro
        const vsText = document.createElement('div');
        vsText.classList.add('vs-text');
        vsText.textContent = 'VS';

        scenarioDiv.appendChild(vsText);
        scenarioDiv.appendChild(playerImg);
        scenarioDiv.appendChild(rivalImg);
    }
});
