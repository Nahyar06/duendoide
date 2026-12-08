// js/modules/ambiance.js
const TRACKS = {
    normal: 'assets/audio/navidad.mp3',
    krampus: 'assets/audio/krampus.mp3',
    duelo: 'assets/audio/duelo.mp3'
};

let currentTheme = null;
let isMusicEnabled = true;
let isSnowEnabled = true;
let fadeInterval = null;
const TARGET_VOLUME = 0.45;

export function initAmbiance(onSplashFinished) {
    const audioEl = document.getElementById('bg-music');
    const splashScreen = document.getElementById('splash-screen');
    const timerEl = document.getElementById('splash-timer');
    const progressBar = document.getElementById('progress-bar');
    const autoplayHint = document.getElementById('autoplay-hint');

    const splashMusicBtn = document.getElementById('splash-music-btn');
    const navMusicBtn = document.getElementById('music-toggle');
    const splashSnowBtn = document.getElementById('splash-snow-btn');
    const navSnowBtn = document.getElementById('snow-toggle');
    const snowCanvas = document.getElementById('global-snow');

    if (audioEl) {
        audioEl.volume = TARGET_VOLUME;
    }

    initSnowCanvas(snowCanvas);

    function updateMusicButtons() {
        const label = isMusicEnabled ? '🔇 Desactivar Música' : '🔊 Activar Música';
        [splashMusicBtn, navMusicBtn].forEach(btn => {
            if (!btn) return;
            btn.textContent = label;
            btn.classList.toggle('btn-active', isMusicEnabled);
            btn.classList.toggle('active-item', isMusicEnabled);
        });
    }

    function toggleMusic() {
        isMusicEnabled = !isMusicEnabled;
        if (audioEl) {
            audioEl.muted = !isMusicEnabled;
            if (isMusicEnabled && audioEl.paused) {
                playTrack(currentTheme || 'normal', true);
            }
        }
        updateMusicButtons();
    }

    if (splashMusicBtn) splashMusicBtn.addEventListener('click', toggleMusic);
    if (navMusicBtn) navMusicBtn.addEventListener('click', toggleMusic);

    function toggleSnow() {
        isSnowEnabled = !isSnowEnabled;
        if (snowCanvas) {
            snowCanvas.classList.toggle('active', isSnowEnabled);
            snowCanvas.style.display = isSnowEnabled ? 'block' : 'none';
        }
        const label = isSnowEnabled ? '❄️ Desactivar Nieve' : '❄️ Activar Nieve';
        [splashSnowBtn, navSnowBtn].forEach(btn => {
            if (!btn) return;
            btn.textContent = label;
            btn.classList.toggle('btn-active', isSnowEnabled);
            btn.classList.toggle('active-item', isSnowEnabled);
        });
    }

    if (splashSnowBtn) splashSnowBtn.addEventListener('click', toggleSnow);
    if (navSnowBtn) navSnowBtn.addEventListener('click', toggleSnow);

    const unlockAudioOnFirstGesture = () => {
        if (isMusicEnabled && audioEl && audioEl.paused) {
            playTrack(currentTheme || 'normal', true);
        }
        if (autoplayHint) autoplayHint.textContent = '';
    };
    document.addEventListener('pointerdown', unlockAudioOnFirstGesture, { once: true });

    if (splashScreen) {
        const totalSeconds = 5;
        let remaining = totalSeconds;

        playTrack('normal');

        requestAnimationFrame(() => {
            if (progressBar) {
                progressBar.style.transition = `width ${totalSeconds}s linear`;
                progressBar.style.width = '100%';
            }
        });

        const countdown = setInterval(() => {
            remaining--;
            if (timerEl && remaining >= 0) {
                timerEl.textContent = remaining;
            }

            if (remaining <= 0) {
                clearInterval(countdown);
                splashScreen.classList.add('fade-out');
                setTimeout(() => {
                    splashScreen.classList.add('hidden');
                    if (typeof onSplashFinished === 'function') {
                        onSplashFinished();
                    }
                }, 500);
            }
        }, 1000);
    }

    return {
        switchToChristmasMusic: () => playTrack('normal'),
        switchToKrampusMusic: () => playTrack('krampus'),
        switchToDuelMusic: () => playTrack('duelo')
    };
}

function playTrack(theme = 'normal', forceReplay = false) {
    const audioEl = document.getElementById('bg-music');
    const autoplayHint = document.getElementById('autoplay-hint');
    if (!audioEl) return;
    if (!forceReplay && currentTheme === theme && !audioEl.paused) return;

    const newSrc = TRACKS[theme] || TRACKS.normal;
    currentTheme = theme;

    if (fadeInterval) {
        clearInterval(fadeInterval);
        fadeInterval = null;
    }

    if (audioEl.paused || !audioEl.getAttribute('src')) {
        audioEl.src = newSrc;
        audioEl.volume = TARGET_VOLUME;
        audioEl.muted = !isMusicEnabled;
        if (isMusicEnabled) {
            audioEl.play().catch(() => {
                if (autoplayHint) {
                    autoplayHint.textContent = '🔊 Toca en cualquier lugar para activar el sonido';
                }
            });
        }
        return;
    }

    let vol = audioEl.volume;
    fadeInterval = setInterval(() => {
        if (vol > 0.06) {
            vol = Math.max(0, vol - 0.08);
            audioEl.volume = vol;
        } else {
            clearInterval(fadeInterval);
            fadeInterval = null;
            audioEl.pause();
            audioEl.src = newSrc;
            audioEl.load();
            audioEl.muted = !isMusicEnabled;

            if (isMusicEnabled) {
                audioEl.play().then(() => {
                    let inVol = 0;
                    fadeInterval = setInterval(() => {
                        if (inVol < TARGET_VOLUME) {
                            inVol = Math.min(TARGET_VOLUME, inVol + 0.05);
                            audioEl.volume = inVol;
                        } else {
                            clearInterval(fadeInterval);
                            fadeInterval = null;
                        }
                    }, 40);
                }).catch(() => {});
            }
        }
    }, 40);
}

function initSnowCanvas(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    const flakes = Array.from({ length: 75 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.5 + Math.random() * 3.5,
        speedY: 0.7 + Math.random() * 1.6,
        drift: -0.4 + Math.random() * 0.8,
        alpha: 0.4 + Math.random() * 0.6
    }));

    function animate() {
        ctx.clearRect(0, 0, width, height);
        if (isSnowEnabled) {
            for (const f of flakes) {
                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
                ctx.fill();

                f.y += f.speedY;
                f.x += f.drift;

                if (f.y > height) {
                    f.y = -5;
                    f.x = Math.random() * width;
                }
                if (f.x > width) f.x = 0;
                if (f.x < 0) f.x = width;
            }
        }
        requestAnimationFrame(animate);
    }

    animate();
}