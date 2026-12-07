import { saveBookCompleted } from './auth.js';

export function initStorybook(onBookClosed) {
    const storybookOverlay = document.getElementById('storybook-overlay');
    const christmasBook = document.getElementById('christmas-book');
    const pageChapterLabel = document.getElementById('page-chapter-label');
    const pageCounter = document.getElementById('page-counter');
    const pageTextContainer = document.getElementById('page-text-container');
    const pageTitle = document.getElementById('page-title');
    const pageBody = document.getElementById('page-body');
    const pageTapHint = document.getElementById('page-tap-hint');
    const reopenBookBtn = document.getElementById('reopen-book-btn');

    const storyPages = [
        {
            label: "Página I • El Deseo de Diciembre",
            title: "La Noche en que Cayó la Primera Nieve",
            text: "Cuando diciembre llegó con su brisa helada y luces de colores, Yadhi miró por su ventana deseando que esta Navidad fuera distinta a todas las demás. No quería simples regalos envueltos en papel brillante; ella soñaba con una aventura capaz de unir todos sus mundos favoritos en una sola noche mágica."
        },
        {
            label: "Página II • El Portal Dorado",
            title: "Un Destello en Yadhira's Corporation",
            text: "A medianoche, una estrella dorada descendió suavemente hasta su escritorio, iluminando sus cuadernos de dibujo y su pantalla. Al tocarla, las paredes de su habitación se transformaron en un sendero nevado que conectaba la vida real con los reinos más fantásticos de su imaginación."
        },
        {
            label: "Página III • Amigos Inesperados",
            title: "La Caravana del Espíritu Navideño",
            text: "En el camino, Yadhi no estuvo sola. Una pequeña foca sonriente apareció deslizándose sobre la nieve para guiarla, mientras que desde los portales virtuales llegaron sus compañeros de aventuras y un gigantesco hámster vestido con luces navideñas listo para repartir alegría."
        },
        {
            label: "Página IV • El Viaje en Familia",
            title: "El Tren Expreso hacia el Polo Norte",
            text: "Incluso en las dimensiones más lejanas, la familia siempre encuentra la forma de estar unida. Junto a Panzón y su inseparable avatar viajero, abordaron un tren iluminado por auroras boreales que cruzaba montañas de cristal y bosques cubiertos de escarcha."
        },
        {
            label: "Página V • El Secreto de la Navidad",
            title: "Más Allá de los Regalos",
            text: "Al llegar al corazón del Polo Norte, Yadhi comprendió el verdadero secreto de aquellas fiestas: la magia no estaba en los trineos ni en las estrellas fugaces, sino en las risas compartidas, las locuras en familia y los recuerdos que se quedan guardados para siempre."
        },
        {
            label: "Página VI • El Álbum Desbloqueado",
            title: "¡Que Comience la Celebración!",
            text: "Con una sonrisa, Yadhi guardó cada uno de esos instantes dentro de este álbum digital para compartirlo con las personas que más quiere. Ahora los capítulos están abiertos y la nieve lista para jugar. ¡Feliz Navidad!"
        }
    ];

    let isBookOpen = false;
    let currentPage = 0;
    let isTransitioning = false;

    function renderPage(index) {
        const data = storyPages[index];
        pageChapterLabel.textContent = data.label;
        pageCounter.textContent = `Página ${index + 1} de ${storyPages.length}`;
        pageTitle.textContent = data.title;
        pageBody.textContent = data.text;

        if (index === storyPages.length - 1) {
            pageTapHint.textContent = "Toca para desbloquear los capítulos ✨";
        } else {
            pageTapHint.textContent = "Toca para pasar de página ➔";
        }
    }

    function resetBookState() {
        isBookOpen = false;
        currentPage = 0;
        isTransitioning = false;
        christmasBook.classList.remove('is-open');
    }

    function handleBookTap() {
        if (isTransitioning) return;

        if (!isBookOpen) {
            isTransitioning = true;
            isBookOpen = true;
            renderPage(0);
            christmasBook.classList.add('is-open');
            setTimeout(() => {
                isTransitioning = false;
            }, 900);
            return;
        }

        if (currentPage < storyPages.length - 1) {
            isTransitioning = true;
            pageTextContainer.classList.add('page-flip-out');

            setTimeout(() => {
                currentPage++;
                renderPage(currentPage);
                pageTextContainer.classList.remove('page-flip-out');
                pageTextContainer.classList.add('page-flip-in');

                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        pageTextContainer.classList.remove('page-flip-in');
                        setTimeout(() => {
                            isTransitioning = false;
                        }, 350);
                    });
                });
            }, 300);
        } else {
            isTransitioning = true;
            saveBookCompleted();
            storybookOverlay.classList.add('hidden');
            document.body.style.overflow = '';
            if (typeof onBookClosed === 'function') {
                onBookClosed();
            }
            setTimeout(resetBookState, 800);
        }
    }

    storybookOverlay.addEventListener('click', handleBookTap);

    function openStorybook() {
        resetBookState();
        document.body.style.overflow = 'hidden';
        storybookOverlay.classList.remove('hidden');
    }

    if (reopenBookBtn) {
        reopenBookBtn.addEventListener('click', openStorybook);
    }

    return {
        openStorybook,
        closeStorybook: () => {
            storybookOverlay.classList.add('hidden');
            document.body.style.overflow = '';
        }
    };
}