// js/modules/comic.js
export function initComic({ onEnterComic, onExitComic, onComicFinished } = {}) {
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
        'assets/img/books/libro1/cap07/cap7_p1.jpg',
        'assets/img/books/libro1/cap07/cap7_p2.jpg',
        'assets/img/books/libro1/cap07/cap7_p3.jpg'
    ];

    let currentPage = 0;
    let isFlipping = false;
    let zoomBtn = document.getElementById('comic-zoom-btn');

    // Agrega el botón de Zoom en la barra superior del cómic
    const topbar = comicOverlay?.querySelector('.comic-topbar');
    if (topbar && closeComicBtn && !zoomBtn) {
        zoomBtn = document.createElement('button');
        zoomBtn.id = 'comic-zoom-btn';
        zoomBtn.type = 'button';
        zoomBtn.className = 'comic-zoom-btn';
        zoomBtn.textContent = '🔍 Acercar';

        zoomBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleZoom();
        });

        topbar.insertBefore(zoomBtn, closeComicBtn);
    }

    function resetZoom() {
        if (pageSheet) pageSheet.classList.remove('is-zoomed');
        if (zoomBtn) zoomBtn.textContent = '🔍 Acercar';
    }

    function toggleZoom() {
        if (!pageSheet) return;
        const zoomed = pageSheet.classList.toggle('is-zoomed');
        if (zoomBtn) zoomBtn.textContent = zoomed ? '🔎 Alejar' : '🔍 Acercar';
        const viewport = comicOverlay?.querySelector('.comic-flip-viewport');
        if (viewport) viewport.scrollTop = 0;
    }

    function renderPage(index) {
        resetZoom();
        if (episodeBadge) episodeBadge.textContent = '📖 Capítulo 07 • Polo Norte';
        if (pageIndicator) pageIndicator.textContent = `Página ${index + 1} de ${comicPages.length}`;
        if (fullImage) fullImage.src = comicPages[index];

        if (prevBtn) prevBtn.disabled = index === 0;

        if (index < comicPages.length - 1) {
            if (tapHint) tapHint.textContent = '👆 Presiona la página para pasar ➔';
            if (nextBtn) nextBtn.textContent = 'Siguiente ➔';
        } else {
            if (tapHint) tapHint.textContent = '⚔️ Presiona la página para ir al duelo';
            if (nextBtn) nextBtn.textContent = '⚔️ Ir al Duelo';
        }
    }

    function flipToPage(newIndex, direction) {
        if (isFlipping || !pageSheet) return;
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
        // Si está con zoom activo, un clic vuelve al tamaño normal para no pasar página por error
        if (pageSheet?.classList.contains('is-zoomed')) {
            resetZoom();
            return;
        }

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
        if (comicOverlay) comicOverlay.classList.remove('hidden');
        if (typeof onEnterComic === 'function') onEnterComic();
    }

    function closeComic(restoreMusic = true) {
        resetZoom();
        if (comicOverlay) comicOverlay.classList.add('hidden');
        document.body.style.overflow = '';
        if (restoreMusic && typeof onExitComic === 'function') onExitComic();
    }

    if (pageSheet) pageSheet.addEventListener('click', advanceComic);
    if (nextBtn) nextBtn.addEventListener('click', advanceComic);

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentPage > 0) flipToPage(currentPage - 1, 'prev');
        });
    }

    if (closeComicBtn) {
        closeComicBtn.addEventListener('click', () => closeComic(true));
    }

    return { openComic, closeComic };
}