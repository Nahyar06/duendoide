export function initComic({ onEnterComic, onExitComic, onComicFinished }) {
    const comicOverlay = document.getElementById('comic-overlay');
    const closeComicBtn = document.getElementById('close-comic-btn');
    const pageSheet = document.getElementById('comic-page-sheet');
    const fullImage = document.getElementById('comic-full-image');
    const episodeBadge = document.getElementById('comic-episode-badge');
    const pageIndicator = document.getElementById('comic-page-indicator');
    const tapHint = document.getElementById('comic-tap-hint');
    const prevBtn = document.getElementById('prev-comic-btn');
    const nextBtn = document.getElementById('next-comic-btn');

    const comicPages = [
        "assets/img/books/libro1/cap07/cap7_p1.jpg",
        "assets/img/books/libro1/cap07/cap7_p2.jpg",
        "assets/img/books/libro1/cap07/cap7_p3.jpg"
    ];

    let currentPage = 0;
    let isFlipping = false;

    function renderPage(index) {
        episodeBadge.textContent = "📖 Capítulo 07 • Polo Norte";
        pageIndicator.textContent = `Página ${index + 1} de ${comicPages.length}`;
        fullImage.src = comicPages[index];

        prevBtn.disabled = index === 0;

        if (index < comicPages.length - 1) {
            tapHint.textContent = "👆 Presiona la página para pasar ➔";
            nextBtn.textContent = "Siguiente ➔";
        } else {
            tapHint.textContent = "⚔️ Presiona la página para ir al duelo";
            nextBtn.textContent = "⚔️ Ir al Duelo";
        }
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
            }, 320);
        }, 280);
    }

    function advanceComic() {
        if (currentPage < comicPages.length - 1) {
            flipToPage(currentPage + 1, 'next');
        } else {
            closeComic(false);
            if (typeof onComicFinished === 'function') onComicFinished();
        }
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

    pageSheet.addEventListener('click', advanceComic);
    nextBtn.addEventListener('click', advanceComic);

    prevBtn.addEventListener('click', () => {
        if (currentPage > 0) flipToPage(currentPage - 1, 'prev');
    });

    closeComicBtn.addEventListener('click', () => closeComic(true));

    return { openComic, closeComic };
}