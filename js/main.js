import { initAuth, getUserProgress } from './modules/auth.js';
import { initGallery } from './modules/gallery.js';
import { initAmbiance } from './modules/ambiance.js';
import { initStorybook } from './modules/storybook.js';
import { initWorldMap } from './modules/worldMap.js';
import { initComic } from './modules/comic.js';
import { initDuelAndInventory } from './modules/duelAndInventory.js';
import { initGame } from './modules/game.js';

function initDropdownMenu() {
    const toggleBtn = document.getElementById('menu-toggle-btn');
    const panel = document.getElementById('nav-dropdown-panel');
    if (!toggleBtn || !panel) return;

    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        panel.classList.toggle('hidden');
    });

    document.addEventListener('click', (e) => {
        if (!panel.contains(e.target) && !toggleBtn.contains(e.target)) {
            panel.classList.add('hidden');
        }
    });

    panel.querySelectorAll('.dropdown-link, #reopen-book-btn').forEach(item => {
        item.addEventListener('click', () => {
            panel.classList.add('hidden');
        });
    });
}

function startApp() {
    initDropdownMenu();

    let authController = null;

    const storybook = initStorybook(() => {
        if (authController) authController.promptLoginIfNeeded();
    });

    const ambiance = initAmbiance(() => {
        const progress = getUserProgress();
        if (!progress.libroLeido) {
            storybook.openStorybook();
        } else if (authController) {
            authController.promptLoginIfNeeded();
        }
    });

    const duelSystem = initDuelAndInventory({
        onDuelWon: (state) => {
            ambiance.switchToChristmasMusic();
            worldMap.unlockPostBattleFeatures('polo-norte', state.coins);
            worldMap.openMap();
        },
        onDuelClosed: () => {
            ambiance.switchToChristmasMusic();
            worldMap.openMap();
        }
    });

    const comic = initComic({
        onEnterComic: () => ambiance.switchToKrampusMusic(),
        onExitComic: () => ambiance.switchToChristmasMusic(),
        onComicFinished: () => duelSystem.startDuel()
    });

    const worldMap = initWorldMap({
        onEnterDestination: () => comic.openComic(),
        onOpenInventory: () => duelSystem.openInventory('deck'),
        onOpenShop: () => duelSystem.openInventory('shop')
    });

    authController = initAuth({
        onProgressLoaded: (progress) => {
            if (progress.libroLeido) storybook.closeStorybook();
        }
    });

    initGallery(() => worldMap.openMap());
    initGame();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startApp);
} else {
    startApp();
}