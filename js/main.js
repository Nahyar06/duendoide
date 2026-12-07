import { initGallery } from './modules/gallery.js';
import { initAmbiance } from './modules/ambiance.js';
import { initStorybook } from './modules/storybook.js';
import { initGame } from './modules/game.js';

function startApp() {
    const storybook = initStorybook();
    initAmbiance(() => {
        storybook.openStorybook();
    });
    initGallery();
    initGame();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startApp);
} else {
    startApp();
}