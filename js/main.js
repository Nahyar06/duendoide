import { initGallery } from './modules/gallery.js';
import { initAmbiance } from './modules/ambiance.js';
import { initGame } from './modules/game.js';

document.addEventListener('DOMContentLoaded', () => {
    initGallery();
    initAmbiance();
    initGame();
});