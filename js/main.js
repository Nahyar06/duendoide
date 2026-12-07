import { initAuth, getUserProgress } from './modules/auth.js';
import { initGallery } from './modules/gallery.js';
import { initAmbiance } from './modules/ambiance.js';
import { initStorybook } from './modules/storybook.js';
import { initGame } from './modules/game.js';

function startApp() {
    const storybook = initStorybook();

    initAuth({
        onProgressLoaded: (progress) => {
            if (progress.libroLeido) {
                storybook.closeStorybook();
            }
        }
    });

    initAmbiance(() => {
        const progress = getUserProgress();
        if (!progress.libroLeido) {
            storybook.openStorybook();
        }
    });

    initGallery();
    initGame();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startApp);
} else {
    startApp();
}