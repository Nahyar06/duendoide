// js/modules/duelAndInventory.js
import { ALL_CARDS, INITIAL_DECK_IDS, rollPackCards } from '../data/cards.js';

const STORAGE_KEY = 'duendoide_tcg_save_v2';
const MAX_FIELD_SLOTS = 4;

let playerState = loadPlayerState();
let duelState = null;
let callbacks = { onDuelWon: null, onDuelClosed: null };

function loadPlayerState() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (saved && Array.isArray(saved.ownedIds) && Array.isArray(saved.deckIds)) {
            return saved;
        }
    } catch (_) {}

    return {
        coins: 250,
        ownedIds: [...INITIAL_DECK_IDS],
        deckIds: [...INITIAL_DECK_IDS],
        tutorialSeen: false
    };
}

function savePlayerState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(playerState));
    updateCountersUI();
}

function updateCountersUI() {
    const deckCountEl = document.getElementById('deck-count');
    const colCountEl = document.getElementById('col-count');
    const invCoinsEl = document.getElementById('inv-coins');
    const mapCoinsEl = document.getElementById('map-coins');

    const uniqueOwned = [...new Set(playerState.ownedIds)].length;
    if (deckCountEl) deckCountEl.textContent = playerState.deckIds.length;
    if (colCountEl) colCountEl.textContent = uniqueOwned;
    if (invCoinsEl) invCoinsEl.textContent = playerState.coins;
    if (mapCoinsEl) mapCoinsEl.textContent = playerState.coins;
}

export function initDuelAndInventory({ onDuelWon, onDuelClosed } = {}) {
    callbacks.onDuelWon = onDuelWon || null;
    callbacks.onDuelClosed = onDuelClosed || null;

    updateCountersUI();

    const closeInvBtn = document.getElementById('close-inventory-btn');
    const tabDeckBtn = document.getElementById('tab-deck-btn');
    const tabColBtn = document.getElementById('tab-collection-btn');
    const tabShopBtn = document.getElementById('tab-shop-btn');

    const endTurnBtn = document.getElementById('end-turn-btn');
    const surrenderBtn = document.getElementById('surrender-duel-btn');

    if (closeInvBtn) closeInvBtn.addEventListener('click', closeInventory);
    if (tabDeckBtn) tabDeckBtn.addEventListener('click', () => openInventory('deck'));
    if (tabColBtn) tabColBtn.addEventListener('click', () => openInventory('collection'));
    if (tabShopBtn) tabShopBtn.addEventListener('click', () => openInventory('shop'));

    if (endTurnBtn) endTurnBtn.addEventListener('click', executeBattleAndEnemyTurn);
    if (surrenderBtn) surrenderBtn.addEventListener('click', closeDuelModal);

    initTutorialControls();

    return {
        startDuel,
        openInventory,
        closeInventory
    };
}

function createCardHTML(card, atkBonus = 0, clickable = false) {
    const stats = card.type === 'criatura'
        ? `<span>⚔️ ${card.atk + atkBonus}</span><span>🛡️ ${card.def}</span>`
        : `<span>✨ ${card.type.toUpperCase()}</span>`;

    const artHTML = card.image
        ? `<div class="tcg-card-art has-img"><img src="${card.image}" alt="${card.name}" onerror="this.parentElement.innerHTML='${card.icon}'"></div>`
        : `<div class="tcg-card-art">${card.icon}</div>`;

    return `
        <div class="tcg-card rarity-${card.rarity} ${clickable ? 'playable' : ''}" data-card-id="${card.id}">
            <div class="tcg-card-header"><span>${card.rarity.toUpperCase()}</span></div>
            ${artHTML}
            <div class="tcg-card-title">${card.name}</div>
            <div class="tcg-card-ability">${card.ability}</div>
            <div class="tcg-card-stats">${stats}</div>
        </div>
    `;
}

/* ==================== BITÁCORA LATERAL DE COMBATE ==================== */
function resetBattleLog() {
    const logEl = document.getElementById('duel-log');
    if (logEl) logEl.innerHTML = '';
}

function addBattleLog(message, type = 'info') {
    const logEl = document.getElementById('duel-log');
    if (!logEl) return;

    const entry = document.createElement('div');
    entry.className = `log-entry log-${type}`;
    entry.textContent = message;
    logEl.prepend(entry);
}

/* ==================== VENTANA EMERGENTE DE RESULTADO (GANAR / PERDER) ==================== */
function hideDuelResultModal() {
    const modal = document.getElementById('duel-result-modal');
    if (modal) modal.classList.add('hidden');
}

function showDuelResultModal(won) {
    const overlay = document.getElementById('duel-overlay');
    if (!overlay || !duelState) return;

    let modal = document.getElementById('duel-result-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'duel-result-modal';
        modal.className = 'duel-result-modal';
        overlay.appendChild(modal);
    }

    if (won) {
        modal.innerHTML = `
            <div class="result-card result-win">
                <div class="result-icon">🏆✨</div>
                <h3>¡VICTORIA!</h3>
                <p>Derrotaste a <strong>${duelState.boss.name}</strong> y ganaste <strong>+${duelState.boss.rewardCoins} estrellas</strong>.</p>
                <div class="result-actions">
                    <button id="result-exit-btn" class="btn-primary">🚪 Salir</button>
                </div>
            </div>
        `;
        modal.classList.remove('hidden');
        document.getElementById('result-exit-btn')?.addEventListener('click', () => {
            hideDuelResultModal();
            closeDuelModal();
        });
    } else {
        modal.innerHTML = `
            <div class="result-card result-lose">
                <div class="result-icon">💀❄️</div>
                <h3>¡HAS PERDIDO!</h3>
                <p><strong>${duelState.boss.name}</strong> redujo tus puntos de vida a 0. ¿Qué deseas hacer?</p>
                <div class="result-actions">
                    <button id="result-retry-btn" class="btn-primary">🔄 Reintentar</button>
                    <button id="result-exit-btn" class="btn-secondary">🚪 Salir</button>
                </div>
            </div>
        `;
        modal.classList.remove('hidden');
        document.getElementById('result-retry-btn')?.addEventListener('click', () => {
            const currentBoss = duelState.boss;
            hideDuelResultModal();
            startDuel(currentBoss);
        });
        document.getElementById('result-exit-btn')?.addEventListener('click', () => {
            hideDuelResultModal();
            closeDuelModal();
        });
    }
}

/* ==================== TUTORIAL DE DUELO ==================== */
function initTutorialControls() {
    const modal = document.getElementById('duel-tutorial-modal');
    const titleEl = document.getElementById('tut-step-title');
    const descEl = document.getElementById('tut-step-desc');
    const nextBtn = document.getElementById('tut-next-btn');
    const skipBtn = document.getElementById('tut-skip-btn');
    if (!modal || !nextBtn || !skipBtn) return;

    const steps = [
        {
            title: '1. Límite por Turno',
            desc: 'En cada turno puedes invocar hasta 1 criatura (máximo 4 en campo) y activar 1 carta trampa.'
        },
        {
            title: '2. Hechizos y Trampas',
            desc: 'Las mágicas potencian tu ataque, curan a Yadhi o dañan directo. Las trampas protegen tu vida y debilitan al enemigo.'
        },
        {
            title: '3. Bitácora Lateral',
            desc: 'Revisa el panel izquierdo para ver cada invocación, trampa o hechizo que ocurra durante el combate.'
        }
    ];

    let stepIdx = 0;

    function finishTutorial() {
        playerState.tutorialSeen = true;
        savePlayerState();
        modal.classList.add('hidden');
    }

    nextBtn.addEventListener('click', () => {
        stepIdx++;
        if (stepIdx >= steps.length) {
            finishTutorial();
            return;
        }
        titleEl.textContent = steps[stepIdx].title;
        descEl.textContent = steps[stepIdx].desc;
        nextBtn.textContent = stepIdx === steps.length - 1 ? '¡A Duelo! ⚔️' : 'Siguiente ➔';
    });

    skipBtn.addEventListener('click', finishTutorial);
}

/* ==================== INVENTARIO, MAZO Y TIENDA ==================== */
export function openInventory(tab = 'deck') {
    const overlay = document.getElementById('inventory-overlay');
    const contentArea = document.getElementById('inv-content-area');
    if (!overlay || !contentArea) return;

    overlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    updateCountersUI();

    document.getElementById('tab-deck-btn')?.classList.toggle('active', tab === 'deck');
    document.getElementById('tab-collection-btn')?.classList.toggle('active', tab === 'collection');
    document.getElementById('tab-shop-btn')?.classList.toggle('active', tab === 'shop');

    if (tab === 'deck') {
        const deckCards = playerState.deckIds.map(id => ALL_CARDS.find(c => c.id === id)).filter(Boolean);
        contentArea.innerHTML = `
            <p class="inv-hint">Este es tu mazo activo de ${deckCards.length} cartas para los duelos contra Krampus.</p>
            <div class="inv-cards-grid">
                ${deckCards.map(c => createCardHTML(c)).join('')}
            </div>
        `;
    } else if (tab === 'collection') {
        contentArea.innerHTML = `
            <div class="inv-cards-grid">
                ${ALL_CARDS.map(card => {
                    const count = playerState.ownedIds.filter(id => id === card.id).length;
                    if (count === 0) {
                        return `
                            <div class="tcg-card locked">
                                <div class="tcg-card-header"><span>BLOQUEADA</span></div>
                                <div class="tcg-card-art">❓</div>
                                <div class="tcg-card-title">Carta #${String(card.id).padStart(2, '0')}</div>
                                <div class="tcg-card-ability">Abre sobres en la tienda para desbloquearla.</div>
                                <div class="tcg-card-stats"><span>---</span></div>
                            </div>
                        `;
                    }
                    return `<div class="card-stack-wrapper">${createCardHTML(card)}<span class="card-qty-badge">x${count}</span></div>`;
                }).join('')}
            </div>
        `;
    } else if (tab === 'shop') {
        contentArea.innerHTML = `
            <div class="shop-pack-box">
                <h3>🎁 Sobre Especial de Navidad (3 Cartas)</h3>
                <p>Incluye al menos 1 carta Especial, Rara o Legendaria garantizada.</p>
                <button id="buy-christmas-pack-btn" class="btn-primary">⭐ Abrir Sobre (100 Estrellas)</button>
                <div id="pack-pull-result" class="pack-pull-result"></div>
            </div>
        `;

        document.getElementById('buy-christmas-pack-btn')?.addEventListener('click', () => {
            const resultEl = document.getElementById('pack-pull-result');
            if (playerState.coins < 100) {
                if (resultEl) resultEl.innerHTML = `<p>⚠️ Necesitas 100 estrellas. ¡Gana duelos en el mapa para conseguir más!</p>`;
                return;
            }
            playerState.coins -= 100;
            const pulled = rollPackCards();
            pulled.forEach(c => {
                playerState.ownedIds.push(c.id);
                if (playerState.deckIds.length < 15) playerState.deckIds.push(c.id);
            });
            savePlayerState();
            if (resultEl) {
                resultEl.innerHTML = `
                    <h4>✨ ¡Nuevas Cartas Obtenidas!</h4>
                    <div class="inv-cards-grid">${pulled.map(c => createCardHTML(c)).join('')}</div>
                `;
            }
        });
    }
}

export function closeInventory() {
    document.getElementById('inventory-overlay')?.classList.add('hidden');
    document.body.style.overflow = '';
}

/* ==================== ARENA DE DUELO ==================== */
export function startDuel(bossConfig = null) {
    hideDuelResultModal();

    const boss = bossConfig || {
        name: 'Cascanueces Maldito',
        icon: '🎭',
        lp: 3000,
        rewardCoins: 200
    };

    const deckCards = playerState.deckIds
        .map(id => ALL_CARDS.find(c => c.id === id))
        .filter(Boolean)
        .sort(() => Math.random() - 0.5);

    const enemyDeck = [
        { name: 'Soldado de Hojalata', rarity: 'comun', type: 'criatura', icon: '💂', atk: 1200, def: 1000, ability: 'Centinela de Krampus.' },
        { name: 'Duende Sombrío', rarity: 'especial', type: 'criatura', icon: '👺', atk: 1450, def: 1100, ability: 'Sombra veloz.' },
        { name: 'Lobo de Escarcha', rarity: 'rara', type: 'criatura', icon: '🐺', atk: 1750, def: 1300, ability: 'Mordida helada.' },
        { name: 'Gólem de Carbón', rarity: 'especial', type: 'criatura', icon: '🗿', atk: 1600, def: 1800, ability: 'Coraza oscura.' },
        { name: 'Espectro del Trineo', rarity: 'rara', type: 'criatura', icon: '👻', atk: 1850, def: 1200, ability: 'Grito invernal.' }
    ].sort(() => Math.random() - 0.5);

    duelState = {
        boss,
        turn: 1,
        playerLP: 4000,
        maxPlayerLP: 4000,
        enemyLP: boss.lp,
        maxEnemyLP: boss.lp,
        atkBonus: 0,
        enemyAtkPenalty: 0,
        shieldBlock: 0,
        summonedThisTurn: false,
        trapUsedThisTurn: false,
        magicUsedThisTurn: false,
        enemyTrapActive: false,
        enemyTrapName: '',
        deck: deckCards.slice(4),
        hand: deckCards.slice(0, 4),
        playerField: [null, null, null, null],
        enemyField: [enemyDeck.pop(), null, null, null],
        enemyDeck,
        isOver: false,
        won: false
    };

    const overlay = document.getElementById('duel-overlay');
    if (overlay) overlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    if (!playerState.tutorialSeen) {
        document.getElementById('duel-tutorial-modal')?.classList.remove('hidden');
    }

    resetBattleLog();
    addBattleLog(`⚔️ ¡Inicia el duelo contra ${boss.name}!`, 'system');
    addBattleLog(`🎭 ${boss.name} invocó a ${duelState.enemyField[0].name} (${duelState.enemyField[0].atk} ATK).`, 'enemy');
    renderDuelBoard();
}

function closeDuelModal() {
    hideDuelResultModal();
    document.getElementById('duel-overlay')?.classList.add('hidden');
    document.body.style.overflow = '';

    if (duelState && duelState.won && typeof callbacks.onDuelWon === 'function') {
        callbacks.onDuelWon(playerState);
    } else if (typeof callbacks.onDuelClosed === 'function') {
        callbacks.onDuelClosed();
    }
}

function renderDuelBoard() {
    if (!duelState) return;

    const pLp = Math.max(0, duelState.playerLP);
    const eLp = Math.max(0, duelState.enemyLP);

    const pLpEl = document.getElementById('player-lp');
    const eLpEl = document.getElementById('enemy-lp');
    const pBar = document.getElementById('player-lp-bar');
    const eBar = document.getElementById('enemy-lp-bar');
    const eName = document.getElementById('enemy-name');
    const turnLabel = document.getElementById('duel-turn-label');
    const pSlots = document.getElementById('player-field-slots');
    const eSlots = document.getElementById('enemy-field-slots');
    const handEl = document.getElementById('player-hand');

    if (pLpEl) pLpEl.textContent = pLp;
    if (eLpEl) eLpEl.textContent = eLp;
    if (pBar) pBar.style.width = `${(pLp / duelState.maxPlayerLP) * 100}%`;
    if (eBar) eBar.style.width = `${(eLp / duelState.maxEnemyLP) * 100}%`;
    if (eName) eName.textContent = `${duelState.boss.icon} ${duelState.boss.name}`;
    if (turnLabel) turnLabel.textContent = `Turno ${duelState.turn} • Tu Turno`;

    if (pSlots) {
        pSlots.innerHTML = duelState.playerField.map((card, i) => `
            <div class="field-slot">
                ${card ? createCardHTML(card, duelState.atkBonus) : `<span class="slot-label">Ranura ${i + 1}</span>`}
            </div>
        `).join('');
    }

    if (eSlots) {
        eSlots.innerHTML = duelState.enemyField.map((card, i) => `
            <div class="field-slot">
                ${card ? createCardHTML(card, -duelState.enemyAtkPenalty) : `<span class="slot-label">Rival ${i + 1}</span>`}
            </div>
        `).join('');
    }

    if (handEl) {
        handEl.innerHTML = duelState.hand
            .map(card => createCardHTML(card, duelState.atkBonus, !duelState.isOver))
            .join('');

        handEl.querySelectorAll('.tcg-card.playable').forEach((cardEl, idx) => {
            cardEl.addEventListener('click', () => playHandCard(idx));
        });
    }
}

function playHandCard(index) {
    if (!duelState || duelState.isOver) return;
    const card = duelState.hand[index];
    if (!card) return;

    if (card.type === 'criatura') {
        if (duelState.summonedThisTurn) {
            addBattleLog(`⚠️ Solo puedes invocar 1 criatura por turno.`, 'system');
            return;
        }
        const freeSlot = duelState.playerField.findIndex(slot => slot === null);
        if (freeSlot === -1) {
            addBattleLog(`⚠️ Tu campo de 4 ranuras ya está lleno.`, 'system');
            return;
        }
        duelState.hand.splice(index, 1);
        duelState.playerField[freeSlot] = card;
        duelState.summonedThisTurn = true;
        addBattleLog(`✨ Invocaste a ${card.name} (${card.atk + duelState.atkBonus} ATK) en ranura ${freeSlot + 1}.`, 'player');
    } else if (card.type === 'magica') {
        if (duelState.magicUsedThisTurn) {
            addBattleLog(`⚠️ Solo puedes usar 1 carta mágica por turno.`, 'system');
            return;
        }
        duelState.hand.splice(index, 1);
        duelState.magicUsedThisTurn = true;

        if (card.id === 6 || card.id === 21) {
            duelState.atkBonus += 300;
            addBattleLog(`🪄 Activaste ${card.name}: tus criaturas ganan +300 ATK este turno.`, 'player');
        } else if (card.id === 7 || card.id === 14 || card.id === 26) {
            duelState.playerLP = Math.min(4000, duelState.playerLP + 700);
            addBattleLog(`💖 Activaste ${card.name}: Yadhi recupera +700 LP.`, 'player');
        } else {
            const dmgMatch = card.ability.match(/(\d+)/);
            const dmg = dmgMatch ? parseInt(dmgMatch[1], 10) : 500;
            duelState.enemyLP -= dmg;
            addBattleLog(`🔥 Activaste ${card.name}: inflige ${dmg} de daño directo a ${duelState.boss.name}.`, 'player');
        }
    } else if (card.type === 'trampa') {
        if (duelState.trapUsedThisTurn) {
            addBattleLog(`⚠️ Solo puedes activar 1 carta trampa por turno.`, 'system');
            return;
        }
        duelState.hand.splice(index, 1);
        duelState.trapUsedThisTurn = true;
        duelState.enemyAtkPenalty += 400;
        duelState.shieldBlock += 500;
        addBattleLog(`🛡️ Activaste trampa ${card.name}: -400 ATK al rival y +500 de escudo para Yadhi.`, 'player');
    }

    checkDuelEnd();
    renderDuelBoard();
}

function executeBattleAndEnemyTurn() {
    if (!duelState || duelState.isOver) return;

    /* --- FASE 1: ATAQUE DE TUS CRIATURAS --- */
    let attacked = false;
    for (let i = 0; i < MAX_FIELD_SLOTS; i++) {
        const myCard = duelState.playerField[i];
        if (!myCard) continue;

        attacked = true;
        const myAtk = myCard.atk + duelState.atkBonus;

        if (duelState.enemyTrapActive) {
            duelState.enemyTrapActive = false;
            const trapDmg = 350;
            duelState.playerLP -= trapDmg;
            addBattleLog(`⚠️ ¡Trampa rival (${duelState.enemyTrapName}) activada! ${myCard.name} frena su golpe y Yadhi recibe ${trapDmg} LP.`, 'enemy');
            checkDuelEnd();
            if (duelState.isOver) {
                renderDuelBoard();
                return;
            }
            continue;
        }

        const targetIdx = duelState.enemyField.findIndex(c => c !== null);
        if (targetIdx !== -1) {
            const enemyCard = duelState.enemyField[targetIdx];
            const rivalAtk = Math.max(0, enemyCard.atk - duelState.enemyAtkPenalty);

            if (myAtk >= rivalAtk) {
                const diff = myAtk - rivalAtk;
                duelState.enemyField[targetIdx] = null;
                duelState.enemyLP -= diff;
                addBattleLog(`⚔️ ${myCard.name} destruyó a ${enemyCard.name}${diff > 0 ? ` e infligió ${diff} LP` : ''}.`, 'player');
            } else {
                const diff = rivalAtk - myAtk;
                duelState.playerField[i] = null;
                duelState.playerLP -= diff;
                addBattleLog(`💥 ${myCard.name} cayó ante ${enemyCard.name} y Yadhi perdió ${diff} LP.`, 'enemy');
            }
        } else {
            duelState.enemyLP -= myAtk;
            addBattleLog(`⚡ ¡Ataque directo! ${myCard.name} golpea a ${duelState.boss.name} por ${myAtk} LP.`, 'player');
        }
    }

    if (!attacked) {
        addBattleLog(`⏭️ Terminaste tu turno sin criaturas atacando.`, 'system');
    }

    duelState.atkBonus = 0;
    checkDuelEnd();
    if (duelState.isOver) {
        renderDuelBoard();
        return;
    }

    /* --- FASE 2: TURNO DEL RIVAL --- */
    if (duelState.deck.length > 0 && duelState.hand.length < 5) {
        duelState.hand.push(duelState.deck.pop());
    }

    const emptyEnemySlot = duelState.enemyField.findIndex(s => s === null);
    const activeEnemyCount = duelState.enemyField.filter(Boolean).length;

    if (duelState.enemyDeck.length > 0 && emptyEnemySlot !== -1) {
        const nextEnemy = duelState.enemyDeck.pop();
        duelState.enemyField[emptyEnemySlot] = nextEnemy;
        addBattleLog(`🎭 ${duelState.boss.name} invocó a ${nextEnemy.name} (${nextEnemy.atk} ATK).`, 'enemy');
    } else if (activeEnemyCount === 0 && !duelState.enemyTrapActive) {
        duelState.enemyTrapActive = true;
        duelState.enemyTrapName = 'Cepo de Escarcha Oscura';
        addBattleLog(`🃏 ${duelState.boss.name} se quedó sin criaturas e invocó una carta trampa (${duelState.enemyTrapName}).`, 'enemy');
    }

    for (let i = 0; i < MAX_FIELD_SLOTS; i++) {
        const eCard = duelState.enemyField[i];
        if (!eCard) continue;

        const eAtk = Math.max(0, eCard.atk - duelState.enemyAtkPenalty);
        const myTargetIdx = duelState.playerField.findIndex(c => c !== null);

        if (myTargetIdx !== -1) {
            const myTarget = duelState.playerField[myTargetIdx];
            if (eAtk > myTarget.atk) {
                const dmg = Math.max(0, eAtk - myTarget.atk - duelState.shieldBlock);
                duelState.playerField[myTargetIdx] = null;
                duelState.playerLP -= dmg;
                addBattleLog(`👹 ${eCard.name} destruyó a ${myTarget.name}${dmg > 0 ? ` y causó ${dmg} LP de daño` : ''}.`, 'enemy');
            } else {
                addBattleLog(`🛡️ ${myTarget.name} bloqueó el ataque de ${eCard.name}.`, 'player');
            }
        } else {
            const dmg = Math.max(0, eAtk - duelState.shieldBlock);
            duelState.playerLP -= dmg;
            addBattleLog(`🔥 ${eCard.name} ataca directo a Yadhi por ${dmg} LP.`, 'enemy');
        }
    }

    duelState.shieldBlock = 0;
    duelState.enemyAtkPenalty = 0;
    duelState.summonedThisTurn = false;
    duelState.trapUsedThisTurn = false;
    duelState.magicUsedThisTurn = false;
    duelState.turn++;

    checkDuelEnd();
    renderDuelBoard();
}

function checkDuelEnd() {
    if (!duelState || duelState.isOver) return;

    if (duelState.enemyLP <= 0) {
        duelState.enemyLP = 0;
        duelState.isOver = true;
        duelState.won = true;
        playerState.coins += duelState.boss.rewardCoins;
        savePlayerState();
        addBattleLog(`🏆 ¡VICTORIA! Ganaste +${duelState.boss.rewardCoins} estrellas.`, 'win');
        showDuelResultModal(true);
    } else if (duelState.playerLP <= 0) {
        duelState.playerLP = 0;
        duelState.isOver = true;
        duelState.won = false;
        addBattleLog(`💀 Yadhi se quedó sin LP.`, 'enemy');
        showDuelResultModal(false);
    }
}