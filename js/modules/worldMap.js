export function initWorldMap(onEnterDestination) {
    const mapOverlay = document.getElementById('world-map-overlay');
    const closeMapBtn = document.getElementById('close-map-btn');
    const pinsLayer = document.getElementById('map-pins-layer');
    const routesLayer = document.getElementById('map-routes-layer');

    const destCard = document.getElementById('map-destination-card');
    const destStatusTag = document.getElementById('dest-status-tag');
    const destTitle = document.getElementById('dest-title');
    const destDesc = document.getElementById('dest-desc');
    const enterDestBtn = document.getElementById('enter-destination-btn');

    const destinations = [
        {
            id: 'polo-norte',
            name: 'Polo Norte',
            icon: '🧭',
            x: 50,
            y: 10,
            unlocked: true,
            description: 'El punto de partida mágico sobre el Ártico donde Yadhi activa la brújula dorada para iniciar su viaje.'
        },
        {
            id: 'paris',
            name: 'Francia (París)',
            icon: '🗼',
            x: 49,
            y: 31,
            unlocked: false,
            description: 'Completa la historia del Polo Norte para desbloquear esta parada iluminada en Europa.'
        },
        {
            id: 'egipto',
            name: 'Egipto',
            icon: '🏜️',
            x: 55,
            y: 47,
            unlocked: false,
            description: 'Zona bloqueada. Descubre las pistas del mapa estelar en las arenas del desierto.'
        },
        {
            id: 'tokio',
            name: 'Japón (Tokio)',
            icon: '⛩️',
            x: 82,
            y: 37,
            unlocked: false,
            description: 'Zona bloqueada. Una metrópolis llena de luces de neón y tecnología espera más adelante.'
        },
        {
            id: 'peru',
            name: 'Perú',
            icon: '🦙',
            x: 29,
            y: 67,
            unlocked: false,
            description: 'Zona bloqueada. Las montañas y los misterios de los Andes aguardan en la ruta.'
        }
    ];

    let selectedDestination = null;

    function renderRoutes() {
        if (!routesLayer) return;
        routesLayer.innerHTML = '';

        for (let i = 0; i < destinations.length - 1; i++) {
            const current = destinations[i];
            const next = destinations[i + 1];
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', current.x * 10);
            line.setAttribute('y1', current.y * 5);
            line.setAttribute('x2', next.x * 10);
            line.setAttribute('y2', next.y * 5);
            line.setAttribute('class', 'map-route-line');
            routesLayer.appendChild(line);
        }
    }

    function selectDestination(dest) {
        selectedDestination = dest;

        pinsLayer.querySelectorAll('.map-pin').forEach(btn => {
            btn.classList.toggle('selected', btn.dataset.id === dest.id);
        });

        destCard.classList.remove('hidden');
        destTitle.textContent = dest.name;
        destDesc.textContent = dest.description;

        if (dest.unlocked) {
            destStatusTag.textContent = '✨ Zona Desbloqueada';
            enterDestBtn.disabled = false;
            enterDestBtn.textContent = '🚪 Entrar';
        } else {
            destStatusTag.textContent = '🔒 Zona Bloqueada';
            enterDestBtn.disabled = true;
            enterDestBtn.textContent = '🔒 Bloqueado';
        }
    }

    function renderPins() {
        if (!pinsLayer) return;
        pinsLayer.innerHTML = '';

        destinations.forEach(dest => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.dataset.id = dest.id;
            btn.className = `map-pin ${dest.unlocked ? 'unlocked' : 'locked'}`;
            btn.style.left = `${dest.x}%`;
            btn.style.top = `${dest.y}%`;

            btn.innerHTML = `
                <span class="pin-circle">${dest.unlocked ? dest.icon : '🔒'}</span>
                <span class="pin-label">${dest.name}</span>
            `;

            btn.addEventListener('click', () => selectDestination(dest));
            pinsLayer.appendChild(btn);
        });
    }

    enterDestBtn.addEventListener('click', () => {
        if (!selectedDestination || !selectedDestination.unlocked) return;
        closeMap();
        if (typeof onEnterDestination === 'function') {
            onEnterDestination(selectedDestination);
        }
    });

    function openMap() {
        renderRoutes();
        renderPins();
        destCard.classList.add('hidden');
        document.body.style.overflow = 'hidden';
        mapOverlay.classList.remove('hidden');
    }

    function closeMap() {
        mapOverlay.classList.add('hidden');
        document.body.style.overflow = '';
    }

    closeMapBtn.addEventListener('click', closeMap);

    mapOverlay.addEventListener('click', (e) => {
        if (e.target === mapOverlay) {
            closeMap();
        }
    });

    return {
        openMap,
        closeMap,
        unlockNextDestination: (completedId) => {
            const idx = destinations.findIndex(d => d.id === completedId);
            if (idx !== -1 && idx + 1 < destinations.length) {
                destinations[idx + 1].unlocked = true;
            }
        }
    };
}