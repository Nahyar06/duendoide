export function initComic({ onEnterComic, onExitComic, onComicFinished }) {
    const comicOverlay = document.getElementById('comic-overlay');
    const closeComicBtn = document.getElementById('close-comic-btn');
    const pageSheet = document.getElementById('comic-page-sheet');
    const grid4 = document.getElementById('comic-grid-4');
    const episodeBadge = document.getElementById('comic-episode-badge');
    const pageIndicator = document.getElementById('comic-page-indicator');
    const prevBtn = document.getElementById('prev-comic-btn');
    const nextBtn = document.getElementById('next-comic-btn');

    const comicPages = [
        [
            { img: "assets/img/cap7_p1_v1.jpg", caption: "Polo Norte, 11:58 PM...", speaker: "Yadhi:", text: "¡Qué noche tan tranquila! La foquita nunca había estado tan feliz." },
            { img: "assets/img/cap7_p1_v2.jpg", caption: "De pronto, las auroras se tiñen de púrpura.", speaker: "Hámster:", text: "¡Sniff, sniff! Algo frío y oscuro se acerca por el bosque..." },
            { img: "assets/img/cap7_p1_v3.jpg", caption: "¡CLANG! Cadenas oxidadas rompen la nieve.", speaker: "Krampus:", text: "Demasiada alegría por aquí... ¡Esta pequeña criatura vendrá conmigo!" },
            { img: "assets/img/cap7_p1_v4.jpg", caption: "La foquita queda atrapada en hielo negro.", speaker: "Foquita:", text: "¡Arf! ¡Arf! (¡Ayuda, Yadhi!)" }
        ],
        [
            { img: "assets/img/cap7_p2_v1.jpg", caption: "Yadhi corre hacia la tormenta sin dudarlo.", speaker: "Yadhi:", text: "¡Suéltala ahora mismo! ¡No dejaré que te la lleves!" },
            { img: "assets/img/cap7_p2_v2.jpg", caption: "Krampus desaparece entre sombras heladas.", speaker: "Krampus:", text: "Si la quieres de vuelta, supera a mis guardianes del invierno..." },
            { img: "assets/img/cap7_p2_v3.jpg", caption: "En la nieve queda un mazo de cartas selladas.", speaker: "Yadhi:", text: "¿Cartas mágicas? Tienen el símbolo de la brújula dorada." },
            { img: "assets/img/cap7_p2_v4.jpg", caption: "Un centinela bloquea el sendero del bosque.", speaker: "Cascanueces:", text: "¡Nadie pasará hacia la fortaleza de mi amo!" }
        ],
        [
            { img: "assets/img/cap7_p3_v1.jpg", caption: "El Hámster Gigante se pone en guardia.", speaker: "Hámster:", text: "¡No estás sola, Yadhi! ¡Lucharemos juntos!" },
            { img: "assets/img/cap7_p3_v2.jpg", caption: "Las cartas brillan en las manos de Yadhi.", speaker: "Yadhi:", text: "Siento el poder de nuestros recuerdos en cada carta." },
            { img: "assets/img/cap7_p3_v3.jpg", caption: "El Cascanueces Maldito despliega su tablero.", speaker: "Cascanueces:", text: "¡Demuestra tu valor en un duelo de invierno!" },
            { img: "assets/img/cap7_p3_v4.jpg", caption: "Comienza la primera batalla del rescate.", speaker: "Yadhi:", text: "¡Prepárate! ¡Vamos a rescatar a la foquita!" }
        ],
        [
            { img: "assets/img/cap7_p4_v1.jpg", caption: "La brújula marca la ruta tras el guardián.", speaker: "Yadhi:", text: "Si vencemos aquí, se abrirá el camino por el mundo." },
            { img: "assets/img/cap7_p4_v2.jpg", caption: "El viento helado ruge alrededor de ambos.", speaker: "Cascanueces:", text: "¡Mis tropas de escarcha no tienen piedad!" },
            { img: "assets/img/cap7_p4_v3.jpg", caption: "Yadhi toma su primera carta del mazo.", speaker: "Yadhi:", text: "¡Es hora del duelo! ¡Confío en mi equipo!" },
            { img: "assets/img/cap7_p4_v4.jpg", caption: "FIN DEL CÓMIC • ¡PREPÁRATE PARA EL DUELO!", speaker: "Sistema:", text: "Presiona 'Ir al Duelo' para comenzar el combate." }
        ]
    ];

    let currentPage = 0;
    let isFlipping = false;

    function renderPage(index) {
        const panels = comicPages[index];
        episodeBadge.textContent = "📖 Capítulo 07 • El Secuestro de la Foquita";
        pageIndicator.textContent = `Página ${index + 1} de ${comicPages.length}`;

        grid4.innerHTML = panels.map(p => `
            <div class="comic-cell">
                <img src="${p.img}" alt="Viñeta" onerror="this.src='assets/img/foto7.jpg'">
                <div class="cell-caption">${p.caption}</div>
                <div class="cell-speech"><strong>${p.speaker}</strong> ${p.text}</div>
            </div>
        `).join('');

        prevBtn.disabled = index === 0;
        nextBtn.textContent = index === comicPages.length - 1
            ? "⚔️ Ir al Duelo"
            : "Pasar Página ➔";
    }

    function flipToPage(newIndex, direction) {
        if (isFlipping) return;
        isFlipping = true;
        const flipClass = direction === 'next' ? 'flipping-next' : 'flipping-prev';
        pageSheet.classList.add(flipClass);

        setTimeout(() => {
            currentPage = newIndex;
            renderPage(currentPage);
            pageSheet.classList.remove(flipClass);
            setTimeout(() => {
                isFlipping = false;
            }, 350);
        }, 320);
    }

    function openComic() {
        currentPage = 0;
        renderPage(0);
        document.body.style.overflow = 'hidden';
        comicOverlay.classList.remove('hidden');
        if (typeof onEnterComic === 'function') onEnterComic();
    }

    function closeComic(restoreMusic = true) {
        comicOverlay.classList.add('hidden');
        document.body.style.overflow = '';
        if (restoreMusic && typeof onExitComic === 'function') onExitComic();
    }

    prevBtn.addEventListener('click', () => {
        if (currentPage > 0) flipToPage(currentPage - 1, 'prev');
    });

    nextBtn.addEventListener('click', () => {
        if (currentPage < comicPages.length - 1) {
            flipToPage(currentPage + 1, 'next');
        } else {
            closeComic(false);
            if (typeof onComicFinished === 'function') onComicFinished();
        }
    });

    closeComicBtn.addEventListener('click', () => closeComic(true));

    return { openComic, closeComic };
}