import { aventuras } from '../data/aventuras.js';

export function initGallery() {
    const timeline = document.getElementById('timeline');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const modal = document.getElementById('image-modal');
    const modalImg = document.getElementById('modal-img');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');
    const modalTag = document.getElementById('modal-tag');
    const closeModal = document.querySelector('.close-modal');
    const themeToggle = document.getElementById('theme-toggle');

    function abrirModal(id) {
        const item = aventuras.find(a => a.id === id);
        if (!item) return;

        modalImg.src = item.imagen;
        modalTitle.textContent = item.titulo;
        modalDesc.textContent = item.descripcion;
        modalTag.textContent = `${item.capitulo} • ${item.ubicacion}`;
        modal.style.display = 'flex';
    }

    function observarTarjetas() {
        const cards = document.querySelectorAll('.story-card');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.15 });

        cards.forEach(card => observer.observe(card));
    }

    function renderAventuras(filtro = 'all') {
        timeline.innerHTML = '';
        const filtradas = filtro === 'all' 
            ? aventuras 
            : aventuras.filter(item => item.categoria === filtro);

        filtradas.forEach(aventura => {
            const card = document.createElement('article');
            card.className = 'story-card';
            card.innerHTML = `
                <div class="image-wrapper">
                    <img src="${aventura.imagen}" alt="${aventura.titulo}" loading="lazy">
                </div>
                <div class="story-content">
                    <span class="chapter-number">${aventura.capitulo}</span>
                    <h2>${aventura.titulo}</h2>
                    <p>${aventura.descripcion}</p>
                    <span class="location-badge">${aventura.ubicacion}</span>
                </div>
            `;
            card.querySelector('.image-wrapper').addEventListener('click', () => abrirModal(aventura.id));
            timeline.appendChild(card);
        });

        observarTarjetas();
    }

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderAventuras(btn.getAttribute('data-filter'));
        });
    });

    closeModal.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });

    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        themeToggle.textContent = isDark ? '☀️ Modo Día' : '🌙 Modo Noche';
    });

    renderAventuras();
}