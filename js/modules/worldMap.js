export function initWorldMap({ onEnterDestination, onOpenInventory, onOpenShop }) {
    const mapOverlay = document.getElementById('world-map-overlay');
    const closeMapBtn = document.getElementById('close-map-btn');
    const pinsLayer = document.getElementById('map-pins-layer');
    const routesLayer = document.getElementById('map-routes-layer');

    const destCard = document.getElementById('map-destination-card');
    const destStatusTag = document.getElementById('dest-status-tag');
    const destTitle = document.getElementById('dest-title');
    const destDesc = document.getElementById('dest-desc');
    const enterDestBtn = document.getElementById('enter-destination-btn');

    const currencyBadge = document.getElementById('map-currency-badge');
    const mapCoinsEl = document.getElementById('map-coins');
    const openInvBtn = document.getElementById('open-inventory-btn');
    const openShopBtn = document.getElementById('open-shop-btn');

    const destinations = [
        {
            id: 'polo-norte',
            name: 'Polo Norte',
            icon: '🧭',
            x: 50,
            y: 7,
            unlocked: true,
            completed: false,
            description: 'Capítulo 07: Krampus ha secuestrado a la foquita blanca. Entra para leer el cómic y enfrentar al primer guardián.'
        },
        {
            id: 'paris',
            name: 'Francia (París)',
            icon: '🗼',
            x: 48.5,
            y: 35,
            unlocked: false,
            completed: false,
            description: 'Capítulo 08: Sigue el rastro de escarcha negra hacia Europa (Próximamente).'
        },
        {
            id: 'egipto',
            name: 'Egipto',
            icon: '🏜️',
            x: 54.5,
            y: 50,
            unlocked: false,
            completed: false,
            description: 'Capítulo 09: Los misterios del desierto custodian la llave de la fortaleza.'
        },
        {
            id: 'tokio',
            name: 'Japón (Tokio)',
            icon: '⛩️',
            x: 83.5,
            y: 38,
            unlocked: false,
            completed: false,
            description: 'Zona bloqueada en el lejano oriente.'
        },
        {
            id: 'peru',
            name: 'Perú',
            icon: '🦙',
            x: 29.5,
            y: 71,
            unlocked: false,
            completed: false,
            description: 'Zona bloqueada en los Andes.'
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
            destStatusTag.textContent = dest.completed ? '✅ Capítulo Superado' : '✨ Zona Desbloqueada';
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
            const stateClass = dest.completed ? 'completed' : (dest.unlocked ? 'unlocked' : 'locked');
            btn.className = `map-pin ${stateClass}`;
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

    if (openInvBtn) {
        openInvBtn.addEventListener('click', () => {
            if (typeof onOpenInventory === 'function') onOpenInventory();
        });
    }

    if (openShopBtn) {
        openShopBtn.addEventListener('click', () => {
            if (typeof onOpenShop === 'function') onOpenShop();
        });
    }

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
        if (e.target === mapOverlay) closeMap();
    });

    return {
        openMap,
        closeMap,
        unlockPostBattleFeatures: (completedId, coins) => {
            const idx = destinations.findIndex(d => d.id === completedId);
            if (idx !== -1) {
                destinations[idx].completed = true;
                if (idx + 1 < destinations.length) {
                    destinations[idx + 1].unlocked = true;
                }
            }
            if (currencyBadge) currencyBadge.classList.remove('hidden');
            if (mapCoinsEl) mapCoinsEl.textContent = coins;
            if (openInvBtn) openInvBtn.classList.remove('hidden');
            if (openShopBtn) openShopBtn.classList.remove('hidden');
        }
    };
}