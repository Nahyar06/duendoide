import { aventuras } from '../data/aventuras.js';

export function initGallery(onStartComic) {
    const timeline = document.getElementById('timeline');
    const modal = document.getElementById('image-modal');
    const modalImg = document.getElementById('modal-img');
    const modalTag = document.getElementById('modal-tag');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');
    const closeModal = document.querySelector('.close-modal');

    if (!timeline) return;

    timeline.innerHTML = '';

    aventuras.forEach((item) => {
        const card = document.createElement('article');
        card.className = 'story-card';
        card.dataset.category = item.categoria;

        const actionButtonHTML = item.esComic
            ? `<button type="button" class="start-comic-btn">🚀 ¡EMPEZAR!</button>`
            : '';

        card.innerHTML = `
            <div class="image-wrapper">
                <img src="${item.imagen}" alt="${item.titulo}" loading="lazy">
            </div>
            <div class="story-content">
                <span class="chapter-number">${item.capitulo}</span>
                <h2>${item.titulo}</h2>
                <p>${item.descripcion}</p>
                <span class="location-badge">📍 ${item.ubicacion}</span>
                ${actionButtonHTML}
            </div>
        `;

        const imgWrapper = card.querySelector('.image-wrapper');
        imgWrapper.addEventListener('click', () => {
            if (item.esComic && typeof onStartComic === 'function') {
                onStartComic();
                return;
            }
            modalImg.src = item.imagen;
            modalTag.textContent = item.capitulo;
            modalTitle.textContent = item.titulo;
            modalDesc.textContent = item.descripcion;
            modal.style.display = 'flex';
        });

        const startBtn = card.querySelector('.start-comic-btn');
        if (startBtn && typeof onStartComic === 'function') {
            startBtn.addEventListener('click', onStartComic);
        }

        timeline.appendChild(card);
    });

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        },
        { threshold: 0.12 }
    );

    document.querySelectorAll('.story-card').forEach((card) => observer.observe(card));

    if (closeModal && modal) {
        closeModal.addEventListener('click', () => {
            modal.style.display = 'none';
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    }
}