import { ALL_CARDS, INITIAL_DECK_IDS, rollPackCards } from '../data/cards.js';

export function initDuelAndInventory({ onDuelWon, onDuelClosed }) {
    const duelOverlay = document.getElementById('duel-overlay');
    const tutModal = document.getElementById('duel-tutorial-modal');
    const tutTitle = document.getElementById('tut-step-title');
    const tutDesc = document.getElementById('tut-step-desc');
    const tutDots = document.getElementById('tut-dots');
    const tutNextBtn = document.getElementById('tut-next-btn');
    const tutSkipBtn = document.getElementById('tut-skip-btn');

    const enemyLpEl = document.getElementById('enemy-lp');
    const playerLpEl = document.getElementById('player-lp');
    const enemyLpBar = document.getElementById('enemy-lp-bar');
    const playerLpBar = document.getElementById('player-lp-bar');
    const duelLog = document.getElementById('duel-log');
    const enemySlotsEl = document.getElementById('enemy-field-slots');
    const playerSlotsEl = document.getElementById('player-field-slots');
    const handEl = document.getElementById('player-hand');
    const endTurnBtn = document.getElementById('end-turn-btn');
    const surrenderBtn = document.getElementById('surrender-duel-btn');

    const invOverlay = document.getElementById('inventory-overlay');
    const closeInvBtn = document.getElementById('close-inventory-btn');
    const invContent = document.getElementById('inv-content-area');
    const tabDeckBtn = document.getElementById('tab-deck-btn');
    const tabColBtn = document.getElementById('tab-collection-btn');
    const tabShopBtn = document.getElementById('tab-shop-btn');
    const deckCountEl = document.getElementById('deck-count');
    const colCountEl = document.getElementById('col-count');
    const invCoinsEl = document.getElementById('inv-coins');

    let state = {
        tutorialSeen: localStorage.getItem('yadhiDuelTutSeen') === 'true',
        coins: 150,
        ownedIds: [...INITIAL_DECK_IDS],
        deckIds: [...INITIAL_DECK_IDS],
        cap7Won: false
    };

    const tutorialSteps = [
        { title: "1. Puntos de Vida (LP)", desc: "Tú (Yadhi) empiezas con 4000 LP y el rival con 3000 LP. Reduce los LP del enemigo a 0 para ganar." },
        { title: "2. Invocar Cartas", desc: "Toca una carta de tu mano para invocarla al campo (1 criatura por turno) o activar cartas Mágicas de curación y ataque." },
        { title: "3. Batalla y Turnos", desc: "Pulsa 'Atacar y Terminar Turno' para que tus criaturas golpeen al rival. Al ganar, desbloquearás el Inventario y la Tienda de Sobres en el mapa." }
    ];

    let tutStep = 0;

    function showTutorialIfFirstTime() {
        if (state.tutorialSeen) return;
        tutStep = 0;
        renderTutorialStep();
        tutModal.classList.remove('hidden');
    }

    function renderTutorialStep() {
        const s = tutorialSteps[tutStep];
        tutTitle.textContent = s.title;
        tutDesc.textContent = s.desc;
        tutDots.innerHTML = tutorialSteps.map((_, idx) => `<span class="tut-dot ${idx === tutStep ? 'active' : ''}"></span>`).join('');
        tutNextBtn.textContent = tutStep === tutorialSteps.length - 1 ? "¡A Jugar! ⚔️" : "Siguiente ➔";
    }

    tutNextBtn.addEventListener('click', () => {
        if (tutStep < tutorialSteps.length - 1) {
            tutStep++;
            renderTutorialStep();
        } else {
            state.tutorialSeen = true;
            localStorage.setItem('yadhiDuelTutSeen', 'true');
            tutModal.classList.add('hidden');
        }
    });

    tutSkipBtn.addEventListener('click', () => {
        state.tutorialSeen = true;
        localStorage.setItem('yadhiDuelTutSeen', 'true');
        tutModal.classList.add('hidden');
    });

    let playerLP = 4000;
    let enemyLP = 3000;
    let playerField = [null, null, null];
    let enemyField = [null, null, null];
    let hand = [];
    let deckPool = [];
    let summonedThisTurn = false;
    let atkBonus = 0;

    function createCardHTML(card) {
        const stats = card.type === 'criatura'
            ? `<span>⚔️ ${card.atk + atkBonus}</span><span>🛡️ ${card.def}</span>`
            : `<span>✨ ${card.type.toUpperCase()}</span>`;

        const artHTML = card.image
            ? `<div class="tcg-card-art has-img"><img src="${card.image}" alt="${card.name}" onerror="this.parentElement.innerHTML='${card.icon}'"></div>`
            : `<div class="tcg-card-art">${card.icon}</div>`;

        return `
            <div class="tcg-card rarity-${card.rarity}">
                <div class="tcg-card-header"><span>${card.rarity.toUpperCase()}</span></div>
                ${artHTML}
                <div class="tcg-card-title">${card.name}</div>
                <div class="tcg-card-ability">${card.ability}</div>
                <div class="tcg-card-stats">${stats}</div>
            </div>
        `;
    }

    function renderDuelBoard() {
        playerLpEl.textContent = Math.max(0, playerLP);
        enemyLpEl.textContent = Math.max(0, enemyLP);
        playerLpBar.style.width = `${Math.max(0, (playerLP / 4000) * 100)}%`;
        enemyLpBar.style.width = `${Math.max(0, (enemyLP / 3000) * 100)}%`;

        enemySlotsEl.innerHTML = enemyField.map(c => `<div class="field-slot">${c ? createCardHTML(c) : 'Zona Rival'}</div>`).join('');
        playerSlotsEl.innerHTML = playerField.map(c => `<div class="field-slot">${c ? createCardHTML(c) : 'Tu Zona'}</div>`).join('');

        handEl.innerHTML = '';
        hand.forEach((card, idx) => {
            const div = document.createElement('div');
            div.innerHTML = createCardHTML(card);
            const cardNode = div.firstElementChild;
            cardNode.addEventListener('click', () => playCardFromHand(idx));
            handEl.appendChild(cardNode);
        });
    }

    function playCardFromHand(index) {
        const card = hand[index];
        if (!card) return;

        if (card.type === 'criatura') {
            if (summonedThisTurn) {
                duelLog.textContent = "Solo puedes invocar 1 criatura por turno. ¡Pulsa Atacar!";
                return;
            }
            const emptyIdx = playerField.findIndex(s => s === null);
            if (emptyIdx === -1) {
                duelLog.textContent = "Tu campo está lleno (máximo 3 criaturas).";
                return;
            }
            playerField[emptyIdx] = { ...card };
            summonedThisTurn = true;
            hand.splice(index, 1);
            duelLog.textContent = `¡Invocaste a ${card.name} (${card.atk} ATK)!`;
        } else {
            if (card.ability.includes('+600 LP')) playerLP = Math.min(4000, playerLP + 600);
            if (card.ability.includes('+800 LP')) playerLP = Math.min(4000, playerLP + 800);
            if (card.ability.includes('+300 ATK')) atkBonus += 300;
            if (card.ability.includes('400 de daño')) enemyLP -= 400;
            hand.splice(index, 1);
            duelLog.textContent = `¡Activaste ${card.name}: ${card.ability}!`;
        }
        renderDuelBoard();
        checkDuelWinner();
    }

    function enemyTurn() {
        const emptyEnemy = enemyField.findIndex(s => s === null);
        if (emptyEnemy !== -1) {
            const enemyMonsters = [
                { name: "Soldado de Hojalata", rarity: "comun", type: "criatura", icon: "💂", atk: 1200, def: 1000, ability: "Guardia de Krampus." },
                { name: "Duende Sombrío", rarity: "especial", type: "criatura", icon: "👺", atk: 1500, def: 1100, ability: "Sombra helada." }
            ];
            enemyField[emptyEnemy] = enemyMonsters[Math.floor(Math.random() * enemyMonsters.length)];
        }

        let enemyDamage = 0;
        enemyField.forEach(em => {
            if (!em) return;
            const targetIdx = playerField.findIndex(pm => pm !== null);
            if (targetIdx !== -1) {
                const pm = playerField[targetIdx];
                if (em.atk > pm.atk + atkBonus) {
                    enemyDamage += (em.atk - (pm.atk + atkBonus));
                    playerField[targetIdx] = null;
                }
            } else {
                enemyDamage += em.atk;
            }
        });

        playerLP -= enemyDamage;
        atkBonus = 0;
        summonedThisTurn = false;
        if (deckPool.length > 0 && hand.length < 5) {
            hand.push(deckPool.pop());
        }
        duelLog.textContent = enemyDamage > 0
            ? `El rival atacó y te quitó ${enemyDamage} LP. ¡Tu turno!`
            : `Resististe el ataque enemigo. ¡Tu turno!`;
        renderDuelBoard();
        checkDuelWinner();
    }

    function checkDuelWinner() {
        if (enemyLP <= 0) {
            state.cap7Won = true;
            state.coins += 200;
            duelOverlay.classList.add('hidden');
            document.body.style.overflow = '';
            if (typeof onDuelWon === 'function') onDuelWon(state);
            return true;
        }
        if (playerLP <= 0) {
            alert("El Cascanueces Maldito te ha derrotado. ¡Inténtalo de nuevo para rescatar a la foquita!");
            startDuel();
            return true;
        }
        return false;
    }

    endTurnBtn.addEventListener('click', () => {
        let totalDamage = 0;
        playerField.forEach(pm => {
            if (!pm) return;
            const totalAtk = pm.atk + atkBonus;
            const enemyIdx = enemyField.findIndex(em => em !== null);
            if (enemyIdx !== -1) {
                const em = enemyField[enemyIdx];
                if (totalAtk >= em.atk) {
                    totalDamage += (totalAtk - em.atk);
                    enemyField[enemyIdx] = null;
                }
            } else {
                totalDamage += totalAtk;
            }
        });

        enemyLP -= totalDamage;
        renderDuelBoard();
        if (!checkDuelWinner()) {
            setTimeout(enemyTurn, 650);
        }
    });

    surrenderBtn.addEventListener('click', () => {
        duelOverlay.classList.add('hidden');
        document.body.style.overflow = '';
        if (typeof onDuelClosed === 'function') onDuelClosed();
    });

    function startDuel() {
        playerLP = 4000;
        enemyLP = 3000;
        playerField = [null, null, null];
        enemyField = [null, null, null];
        atkBonus = 0;
        summonedThisTurn = false;

        deckPool = state.deckIds
            .map(id => ALL_CARDS.find(c => c.id === id))
            .filter(Boolean)
            .sort(() => Math.random() - 0.5);

        hand = deckPool.splice(0, 4);
        duelLog.textContent = "¡Tu turno! Toca una carta de tu mano para invocarla.";
        document.body.style.overflow = 'hidden';
        duelOverlay.classList.remove('hidden');
        renderDuelBoard();
        showTutorialIfFirstTime();
    }

    function renderInventoryTab(tab) {
        deckCountEl.textContent = state.deckIds.length;
        colCountEl.textContent = state.ownedIds.length;
        invCoinsEl.textContent = state.coins;

        [tabDeckBtn, tabColBtn, tabShopBtn].forEach(b => b.classList.remove('active'));

        if (tab === 'deck') {
            tabDeckBtn.classList.add('active');
            const deckCards = state.deckIds.map(id => ALL_CARDS.find(c => c.id === id)).filter(Boolean);
            invContent.innerHTML = `<div class="cards-grid-inv">${deckCards.map(c => createCardHTML(c)).join('')}</div>`;
        } else if (tab === 'collection') {
            tabColBtn.classList.add('active');
            invContent.innerHTML = `<div class="cards-grid-inv">${ALL_CARDS.map(c => {
                const owned = state.ownedIds.includes(c.id);
                if (owned) return createCardHTML(c);
                return `
                    <div class="tcg-card locked-card">
                        <div class="tcg-card-header"><span>${c.rarity.toUpperCase()}</span></div>
                        <div class="tcg-card-art">❓</div>
                        <div class="tcg-card-title">Carta Bloqueada</div>
                        <div class="tcg-card-ability">Abre sobres para descubrir esta carta.</div>
                    </div>
                `;
            }).join('')}</div>`;
        } else if (tab === 'shop') {
            tabShopBtn.classList.add('active');
            invContent.innerHTML = `
                <div class="shop-panel">
                    <div class="pack-box">
                        <div class="pack-icon">🎁✨</div>
                        <h3>Sobre Navideño Mágico</h3>
                        <p>Contiene 3 cartas aleatorias (Común 50%, Especial 25%, Rara 15%, Épica 7%, Legendaria 3%).</p>
                        <button id="buy-pack-btn" class="btn-primary">Abrir Sobre (⭐ 100)</button>
                    </div>
                    <div id="pack-results" class="pack-rewards-row"></div>
                </div>
            `;
            const buyBtn = document.getElementById('buy-pack-btn');
            buyBtn.addEventListener('click', () => {
                if (state.coins < 100) {
                    alert("No tienes suficientes monedas estrella. ¡Gana duelos para conseguir más!");
                    return;
                }
                state.coins -= 100;
                invCoinsEl.textContent = state.coins;
                const pulled = rollPackCards();
                pulled.forEach(c => {
                    if (!state.ownedIds.includes(c.id)) {
                        state.ownedIds.push(c.id);
                        if (state.deckIds.length < 15) state.deckIds.push(c.id);
                    }
                });
                colCountEl.textContent = state.ownedIds.length;
                document.getElementById('pack-results').innerHTML = pulled.map(c => createCardHTML(c)).join('');
            });
        }
    }

    tabDeckBtn.addEventListener('click', () => renderInventoryTab('deck'));
    tabColBtn.addEventListener('click', () => renderInventoryTab('collection'));
    tabShopBtn.addEventListener('click', () => renderInventoryTab('shop'));
    closeInvBtn.addEventListener('click', () => {
        invOverlay.classList.add('hidden');
    });

    return {
        startDuel,
        openInventory: (defaultTab = 'deck') => {
            renderInventoryTab(defaultTab);
            invOverlay.classList.remove('hidden');
        },
        getState: () => state
    };
}