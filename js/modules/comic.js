export function initComic() {
    const comicOverlay = document.getElementById('comic-overlay');
    const closeComicBtn = document.getElementById('close-comic-btn');
    const comicStage = document.getElementById('comic-stage');
    const episodeBadge = document.getElementById('comic-episode-badge');
    const pageIndicator = document.getElementById('comic-page-indicator');
    const panelImg = document.getElementById('comic-panel-img');
    const comicSfx = document.getElementById('comic-sfx');
    const comicSpeaker = document.getElementById('comic-speaker');
    const comicDialogue = document.getElementById('comic-dialogue');
    const panelTitle = document.getElementById('comic-panel-title');
    const narrationText = document.getElementById('comic-narration-text');
    const prevBtn = document.getElementById('prev-comic-btn');
    const nextBtn = document.getElementById('next-comic-btn');

    const comicPanels = [
        {
            episode: "🧭 Polo Norte • Parte 1: Despegue",
            image: "assets/img/comic1.jpg",
            sfx: "¡WHOOSH!",
            speaker: "Yadhi:",
            dialogue: "¡Ajusten sus cinturones! La brújula dorada acaba de marcar nuestro primer destino fuera del mapa.",
            title: "El Boletín de Viaje Intercontinental",
            narration: "Tras cerrar el álbum navideño, Yadhi descubrió que la estrella del Polo Norte escondía un pasaporte mágico capaz de abrir portales hacia cualquier rincón de la Tierra."
        },
        {
            episode: "🧭 Polo Norte • Parte 2: La Brújula",
            image: "assets/img/comic2.jpg",
            sfx: "¡CLIC-CLAC!",
            speaker: "Yadhi:",
            dialogue: "¡Miren cómo brilla el cristal! El portal hacia Europa ya está cargando energía.",
            title: "Calibrando las Coordenadas",
            narration: "En medio de las auroras boreales del Polo Norte, la brújula apuntó directamente al sur, trazando la ruta de su próxima gran aventura."
        },
        {
            episode: "🧭 Polo Norte • Parte 3: El Salto",
            image: "assets/img/comic3.jpg",
            sfx: "¡ZUUUM!",
            speaker: "Yadhi:",
            dialogue: "¡Nos vemos en la siguiente parada del mapa! ¡Que comience la vuelta al mundo!",
            title: "Hacia Nuevos Horizontes",
            narration: "Con una sonrisa y el equipo listo, Yadhi cruzó el umbral luminoso dejando atrás la nieve ártica."
        }
    ];

    let currentPanel = 0;

    function renderPanel(index) {
        const panel = comicPanels[index];
        comicStage.classList.add('panel-animating');

        setTimeout(() => {
            episodeBadge.textContent = panel.episode;
            pageIndicator.textContent = `Viñeta ${index + 1} / ${comicPanels.length}`;
            panelImg.src = panel.image;
            comicSfx.textContent = panel.sfx;
            comicSpeaker.textContent = panel.speaker;
            comicDialogue.textContent = panel.dialogue;
            panelTitle.textContent = panel.title;
            narrationText.textContent = panel.narration;

            prevBtn.disabled = index === 0;
            nextBtn.textContent = index === comicPanels.length - 1
                ? "Finalizar Cómic ✨"
                : "Siguiente Viñeta ➔";

            comicStage.classList.remove('panel-animating');
        }, 180);
    }

    function openComic() {
        currentPanel = 0;
        renderPanel(0);
        document.body.style.overflow = 'hidden';
        comicOverlay.classList.remove('hidden');
    }

    function closeComic() {
        comicOverlay.classList.add('hidden');
        document.body.style.overflow = '';
    }

    prevBtn.addEventListener('click', () => {
        if (currentPanel > 0) {
            currentPanel--;
            renderPanel(currentPanel);
        }
    });

    nextBtn.addEventListener('click', () => {
        if (currentPanel < comicPanels.length - 1) {
            currentPanel++;
            renderPanel(currentPanel);
        } else {
            closeComic();
        }
    });

    closeComicBtn.addEventListener('click', closeComic);

    comicOverlay.addEventListener('click', (e) => {
        if (e.target === comicOverlay) {
            closeComic();
        }
    });

    return {
        openComic,
        closeComic
    };
}