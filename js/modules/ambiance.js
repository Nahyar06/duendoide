export function initAmbiance(onSplashComplete) {
    const CHRISTMAS_VIDEO_ID = 'aAkMkVFwAoo';
    const KRAMPUS_VIDEO_ID = 'sA28025kZ68';

    const snowCanvas = document.getElementById('global-snow');
    const snowCtx = snowCanvas.getContext('2d');
    const snowToggle = document.getElementById('snow-toggle');
    const musicToggle = document.getElementById('music-toggle');

    const splashScreen = document.getElementById('splash-screen');
    const splashTimerEl = document.getElementById('splash-timer');
    const progressBar = document.getElementById('progress-bar');
    const splashMusicBtn = document.getElementById('splash-music-btn');
    const splashSnowBtn = document.getElementById('splash-snow-btn');
    const autoplayHint = document.getElementById('autoplay-hint');
    const storybookOverlay = document.getElementById('storybook-overlay');

    let snowActive = true;
    let snowAnimationId = null;
    let flakes = [];

    function resizeSnowCanvas() {
        snowCanvas.width = window.innerWidth;
        snowCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeSnowCanvas);
    resizeSnowCanvas();

    function initFlakes() {
        flakes = [];
        const count = window.innerWidth < 768 ? 45 : 85;
        for (let i = 0; i < count; i++) {
            const layer = Math.random();
            flakes.push({
                x: Math.random() * snowCanvas.width,
                y: Math.random() * snowCanvas.height,
                size: layer * 6 + 4,
                speedY: layer * 1.4 + 0.6,
                swaySpeed: Math.random() * 0.02 + 0.01,
                swayRange: layer * 1.2 + 0.4,
                angle: Math.random() * Math.PI * 2,
                rotation: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.025,
                opacity: layer * 0.45 + 0.45
            });
        }
    }

    function drawCrystalFlake(ctx, x, y, size, rotation, color) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1.2, size * 0.15);
        ctx.lineCap = 'round';

        for (let i = 0; i < 6; i++) {
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -size);

            const branchPos = -size * 0.55;
            const branchLen = size * 0.35;
            ctx.moveTo(0, branchPos);
            ctx.lineTo(-branchLen * 0.7, branchPos - branchLen * 0.7);
            ctx.moveTo(0, branchPos);
            ctx.lineTo(branchLen * 0.7, branchPos - branchLen * 0.7);

            ctx.stroke();
            ctx.rotate(Math.PI / 3);
        }
        ctx.restore();
    }

    function animateSnow() {
        if (!snowActive) return;
        snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);

        const isSplashVisible = !splashScreen.classList.contains('fade-out');
        const isBookVisible = storybookOverlay && !storybookOverlay.classList.contains('hidden');
        const isDark = document.body.classList.contains('dark-mode') || isSplashVisible || isBookVisible;

        flakes.forEach(f => {
            const color = isDark
                ? `rgba(255, 255, 255, ${f.opacity})`
                : `rgba(85, 165, 245, ${f.opacity + 0.15})`;

            drawCrystalFlake(snowCtx, f.x, f.y, f.size, f.rotation, color);

            f.angle += f.swaySpeed;
            f.y += f.speedY;
            f.x += Math.sin(f.angle) * f.swayRange;
            f.rotation += f.rotSpeed;

            if (f.y > snowCanvas.height + 15) {
                f.y = -15;
                f.x = Math.random() * snowCanvas.width;
            }
            if (f.x > snowCanvas.width + 15) f.x = -15;
            if (f.x < -15) f.x = snowCanvas.width + 15;
        });

        snowAnimationId = requestAnimationFrame(animateSnow);
    }

    function updateSnowUI() {
        if (snowActive) {
            snowCanvas.classList.add('active');
            snowToggle.classList.add('active-item');
            splashSnowBtn.classList.add('btn-active');
            snowToggle.textContent = '❄️ Desactivar Nieve';
            splashSnowBtn.textContent = '❄️ Desactivar Nieve';
            if (!snowAnimationId) {
                initFlakes();
                animateSnow();
            }
        } else {
            snowCanvas.classList.remove('active');
            snowToggle.classList.remove('active-item');
            splashSnowBtn.classList.remove('btn-active');
            snowToggle.textContent = '❄️ Activar Nieve';
            splashSnowBtn.textContent = '❄️ Activar Nieve';
            cancelAnimationFrame(snowAnimationId);
            snowAnimationId = null;
            snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
        }
    }

    function toggleSnow() {
        snowActive = !snowActive;
        updateSnowUI();
    }

    snowToggle.addEventListener('click', toggleSnow);
    splashSnowBtn.addEventListener('click', toggleSnow);

    initFlakes();
    animateSnow();

    const SPLASH_DURATION = 5000;
    const splashStart = Date.now();

    const splashInterval = setInterval(() => {
        const elapsed = Date.now() - splashStart;
        const progress = Math.min((elapsed / SPLASH_DURATION) * 100, 100);
        const secondsLeft = Math.max(Math.ceil((SPLASH_DURATION - elapsed) / 1000), 0);

        progressBar.style.width = `${progress}%`;
        splashTimerEl.textContent = secondsLeft;

        if (elapsed >= SPLASH_DURATION) {
            clearInterval(splashInterval);
            splashScreen.classList.add('fade-out');
            if (typeof onSplashComplete === 'function') {
                onSplashComplete();
            }
        }
    }, 40);

    let ytPlayer = null;
    let krampusPlayer = null;
    let isPlayerReady = false;
    let isKrampusReady = false;
    let isPlayingMusic = true;
    let inKrampusMode = false;

    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

    function updateMusicUI() {
        if (isPlayingMusic) {
            musicToggle.classList.add('active-item');
            splashMusicBtn.classList.add('btn-active');
            musicToggle.textContent = '🔇 Desactivar Música';
            splashMusicBtn.textContent = '🔇 Desactivar Música';
        } else {
            musicToggle.classList.remove('active-item');
            splashMusicBtn.classList.remove('btn-active');
            musicToggle.textContent = '🎵 Activar Música';
            splashMusicBtn.textContent = '🎵 Activar Música';
        }
    }

    window.onYouTubeIframeAPIReady = function () {
        ytPlayer = new YT.Player('yt-music-player', {
            height: '1',
            width: '1',
            videoId: CHRISTMAS_VIDEO_ID,
            playerVars: {
                autoplay: 1,
                controls: 0,
                loop: 1,
                playlist: CHRISTMAS_VIDEO_ID,
                playsinline: 1
            },
            events: {
                onReady: () => {
                    isPlayerReady = true;
                    ytPlayer.setVolume(80);
                    if (isPlayingMusic && !inKrampusMode) {
                        ytPlayer.playVideo();
                    }
                },
                onStateChange: (event) => {
                    if (event.data === YT.PlayerState.PLAYING && !inKrampusMode) {
                        isPlayingMusic = true;
                        autoplayHint.textContent = '';
                        updateMusicUI();
                    }
                }
            }
        });

        krampusPlayer = new YT.Player('yt-krampus-player', {
            height: '1',
            width: '1',
            videoId: KRAMPUS_VIDEO_ID,
            playerVars: {
                autoplay: 0,
                controls: 0,
                loop: 1,
                playlist: KRAMPUS_VIDEO_ID,
                playsinline: 1
            },
            events: {
                onReady: () => {
                    isKrampusReady = true;
                    krampusPlayer.setVolume(85);
                    if (inKrampusMode && isPlayingMusic) {
                        krampusPlayer.playVideo();
                    }
                }
            }
        });

        setTimeout(() => {
            if (isPlayerReady && isPlayingMusic && !inKrampusMode && ytPlayer.getPlayerState() !== YT.PlayerState.PLAYING) {
                autoplayHint.textContent = 'Toca cualquier parte de la pantalla para activar el sonido';
                const unlockAudio = () => {
                    if (isPlayingMusic && isPlayerReady && !inKrampusMode) {
                        ytPlayer.playVideo();
                        autoplayHint.textContent = '';
                    }
                    document.removeEventListener('click', unlockAudio);
                    document.removeEventListener('touchstart', unlockAudio);
                };
                document.addEventListener('click', unlockAudio);
                document.addEventListener('touchstart', unlockAudio);
            }
        }, 1500);
    };

    function toggleMusic() {
        isPlayingMusic = !isPlayingMusic;
        if (isPlayingMusic) {
            if (inKrampusMode && isKrampusReady) {
                krampusPlayer.playVideo();
            } else if (!inKrampusMode && isPlayerReady) {
                ytPlayer.playVideo();
            }
        } else {
            if (isPlayerReady) ytPlayer.pauseVideo();
            if (isKrampusReady) krampusPlayer.pauseVideo();
        }
        autoplayHint.textContent = '';
        updateMusicUI();
    }

    musicToggle.addEventListener('click', toggleMusic);
    splashMusicBtn.addEventListener('click', toggleMusic);

    return {
        switchToKrampusMusic: () => {
            inKrampusMode = true;
            if (isPlayerReady) ytPlayer.pauseVideo();
            if (isKrampusReady && isPlayingMusic) {
                krampusPlayer.seekTo(0);
                krampusPlayer.playVideo();
            }
        },
        switchToChristmasMusic: () => {
            inKrampusMode = false;
            if (isKrampusReady) krampusPlayer.pauseVideo();
            if (isPlayerReady && isPlayingMusic) {
                ytPlayer.playVideo();
            }
        }
    };
}