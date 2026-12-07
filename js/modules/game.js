import { saveHighScore } from './auth.js';

export function initGame() {
    const canvas = document.getElementById('snowGameCanvas');
    const ctx = canvas.getContext('2d');

    const scoreEl = document.getElementById('game-score');
    const shotsEl = document.getElementById('game-shots');
    const fsScoreEl = document.getElementById('fs-score');
    const fsShotsEl = document.getElementById('fs-shots');

    const restartBtn = document.getElementById('restart-game');
    const fsRestartBtn = document.getElementById('fs-restart');
    const fullscreenBtn = document.getElementById('fullscreen-game');
    const exitFullscreenBtn = document.getElementById('exit-fullscreen-game');
    const overlayExitBtn = document.getElementById('overlay-exit-btn');
    const gameWrapper = document.getElementById('game-wrapper');

    const overlay = document.getElementById('game-overlay');
    const overlayTitle = document.getElementById('overlay-title');
    const overlayMsg = document.getElementById('overlay-msg');
    const overlayBtn = document.getElementById('overlay-btn');

    const W = canvas.width;
    const H = canvas.height;
    const GROUND_Y = H - 55;
    const GRAVITY = 0.42;

    const SLING_X = 165;
    const SLING_Y = GROUND_Y - 75;
    const MAX_PULL = 95;

    let score = 0;
    let shotsLeft = 3;
    let isDragging = false;
    let gameOver = false;
    let isFullscreen = false;

    let ball = {};
    let platforms = [];
    let targets = [];
    let particles = [];
    let snowflakes = [];

    for (let i = 0; i < 45; i++) {
        snowflakes.push({
            x: Math.random() * W,
            y: Math.random() * H,
            r: Math.random() * 2.5 + 1,
            speed: Math.random() * 0.8 + 0.3
        });
    }

    function resetBall() {
        ball = {
            x: SLING_X,
            y: SLING_Y,
            vx: 0,
            vy: 0,
            radius: 14,
            launched: false,
            restTimer: 0
        };
    }

    function initLevel() {
        score = 0;
        shotsLeft = 3;
        gameOver = false;
        overlay.classList.add('hidden');
        updateHUD();
        resetBall();

        platforms = [
            { x: 470, y: GROUND_Y - 95, w: 120, h: 16, type: 'ice' },
            { x: 640, y: GROUND_Y - 165, w: 130, h: 16, type: 'wood' },
            { x: 650, y: GROUND_Y - 65, w: 110, h: 16, type: 'ice' },
            { x: 785, y: GROUND_Y - 115, w: 95, h: 16, type: 'wood' }
        ];

        targets = [
            {
                name: 'Foca Blanca',
                emoji: '🦭',
                x: 530,
                y: GROUND_Y - 95 - 24,
                r: 24,
                points: 150,
                hit: false
            },
            {
                name: 'Hámster Navideño',
                emoji: '🐹',
                x: 705,
                y: GROUND_Y - 165 - 26,
                r: 26,
                points: 250,
                hit: false
            },
            {
                name: 'Avatar Roblox',
                emoji: '🧱',
                x: 705,
                y: GROUND_Y - 65 - 24,
                r: 24,
                points: 200,
                hit: false
            },
            {
                name: 'Reno Polar',
                emoji: '🦌',
                x: 832,
                y: GROUND_Y - 115 - 24,
                r: 24,
                points: 200,
                hit: false
            }
        ];
    }

    function updateHUD() {
        scoreEl.textContent = score;
        shotsEl.textContent = shotsLeft;
        if (fsScoreEl) fsScoreEl.textContent = score;
        if (fsShotsEl) fsShotsEl.textContent = shotsLeft;
    }

    async function enterFullscreen() {
        isFullscreen = true;
        gameWrapper.classList.add('is-fullscreen');
        overlayExitBtn.classList.remove('hidden');
        document.body.style.overflow = 'hidden';

        try {
            if (gameWrapper.requestFullscreen) {
                await gameWrapper.requestFullscreen();
            } else if (gameWrapper.webkitRequestFullscreen) {
                await gameWrapper.webkitRequestFullscreen();
            }
            if (screen.orientation && screen.orientation.lock) {
                await screen.orientation.lock('landscape');
            }
        } catch (err) {
            gameWrapper.classList.add('force-landscape');
        }
    }

    async function exitFullscreen() {
        isFullscreen = false;
        gameWrapper.classList.remove('is-fullscreen', 'force-landscape');
        overlayExitBtn.classList.add('hidden');
        document.body.style.overflow = '';

        try {
            if (document.fullscreenElement) {
                await document.exitFullscreen();
            } else if (document.webkitFullscreenElement) {
                await document.webkitExitFullscreen();
            }
            if (screen.orientation && screen.orientation.unlock) {
                screen.orientation.unlock();
            }
        } catch (err) {
        }
    }

    document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement && isFullscreen && !gameWrapper.classList.contains('force-landscape')) {
            exitFullscreen();
        }
    });

    fullscreenBtn.addEventListener('click', enterFullscreen);
    exitFullscreenBtn.addEventListener('click', exitFullscreen);
    overlayExitBtn.addEventListener('click', exitFullscreen);

    function createBurst(x, y, color, count = 18) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5 + 1.5;
            particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1,
                life: 1,
                color,
                size: Math.random() * 4 + 2
            });
        }
    }

    function getPointerPos(e) {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;

        const isRotated = gameWrapper.classList.contains('force-landscape') && window.innerHeight > window.innerWidth;

        if (isRotated) {
            const relX = (clientY - rect.top) / rect.height;
            const relY = 1 - (clientX - rect.left) / rect.width;
            return {
                x: relX * W,
                y: relY * H
            };
        }

        const scaleX = W / rect.width;
        const scaleY = H / rect.height;
        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
        };
    }

    function onPointerDown(e) {
        if (gameOver || ball.launched || shotsLeft <= 0) return;
        const pos = getPointerPos(e);
        const dist = Math.hypot(pos.x - ball.x, pos.y - ball.y);
        if (dist <= 55) {
            isDragging = true;
        }
    }

    function onPointerMove(e) {
        if (!isDragging) return;
        e.preventDefault();
        const pos = getPointerPos(e);
        let dx = pos.x - SLING_X;
        let dy = pos.y - SLING_Y;
        const dist = Math.hypot(dx, dy);

        if (dist > MAX_PULL) {
            dx = (dx / dist) * MAX_PULL;
            dy = (dy / dist) * MAX_PULL;
        }

        ball.x = SLING_X + dx;
        ball.y = SLING_Y + dy;
    }

    function onPointerUp() {
        if (!isDragging) return;
        isDragging = false;

        const dx = SLING_X - ball.x;
        const dy = SLING_Y - ball.y;
        const pullDist = Math.hypot(dx, dy);

        if (pullDist < 12) {
            ball.x = SLING_X;
            ball.y = SLING_Y;
            return;
        }

        ball.vx = dx * 0.23;
        ball.vy = dy * 0.23;
        ball.launched = true;
        shotsLeft--;
        updateHUD();
    }

    canvas.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);

    canvas.addEventListener('touchstart', onPointerDown, { passive: false });
    window.addEventListener('touchmove', onPointerMove, { passive: false });
    window.addEventListener('touchend', onPointerUp);

    restartBtn.addEventListener('click', initLevel);
    fsRestartBtn.addEventListener('click', initLevel);
    overlayBtn.addEventListener('click', initLevel);

    function updatePhysics() {
        snowflakes.forEach(s => {
            s.y += s.speed;
            if (s.y > H) {
                s.y = -5;
                s.x = Math.random() * W;
            }
        });

        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.15;
            p.life -= 0.03;
            if (p.life <= 0) particles.splice(i, 1);
        }

        if (ball.launched) {
            ball.vy += GRAVITY;
            ball.x += ball.vx;
            ball.y += ball.vy;

            if (ball.y + ball.radius > GROUND_Y) {
                ball.y = GROUND_Y - ball.radius;
                ball.vy *= -0.45;
                ball.vx *= 0.78;
                createBurst(ball.x, GROUND_Y, '#ffffff', 6);
            }

            platforms.forEach(p => {
                if (
                    ball.x + ball.radius > p.x &&
                    ball.x - ball.radius < p.x + p.w &&
                    ball.y + ball.radius > p.y &&
                    ball.y - ball.radius < p.y + p.h
                ) {
                    if (ball.vy > 0 && ball.y - ball.vy <= p.y) {
                        ball.y = p.y - ball.radius;
                        ball.vy *= -0.5;
                        ball.vx *= 0.85;
                    } else {
                        ball.vx *= -0.6;
                    }
                    createBurst(ball.x, ball.y, '#a2d9ff', 8);
                }
            });

            targets.forEach(t => {
                if (!t.hit) {
                    const dist = Math.hypot(ball.x - t.x, ball.y - t.y);
                    if (dist < ball.radius + t.r) {
                        t.hit = true;
                        score += t.points;
                        updateHUD();
                        createBurst(t.x, t.y, '#ffeaa7', 25);
                        ball.vx *= 0.65;
                        ball.vy = -4;
                    }
                }
            });

            const speed = Math.hypot(ball.vx, ball.vy);
            if (speed < 0.6 || ball.x > W + 40 || ball.x < -40) {
                ball.restTimer++;
            } else {
                ball.restTimer = 0;
            }

            if (ball.restTimer > 45) {
                ball.restTimer = -9999;
                checkTurnEnd();
            }
        }
    }

    async function checkTurnEnd() {
        const remaining = targets.filter(t => !t.hit).length;

        if (remaining === 0) {
            gameOver = true;
            const bonus = shotsLeft * 100;
            score += bonus;
            updateHUD();
            const isRecord = await saveHighScore(score);
            overlayTitle.textContent = isRecord ? '🏆 ¡Nuevo Récord Navideño!' : '🎉 ¡Victoria Navideña!';
            overlayMsg.textContent = `¡Derribaste a todos! Puntaje total: ${score} pts`;
            overlay.classList.remove('hidden');
            return;
        }

        if (shotsLeft > 0) {
            resetBall();
        } else {
            gameOver = true;
            const isRecord = await saveHighScore(score);
            overlayTitle.textContent = isRecord ? '🏆 ¡Nuevo Récord!' : '❄️ ¡Se acabaron las bolas!';
            overlayMsg.textContent = `Puntaje obtenido: ${score} pts. ¡Inténtalo otra vez!`;
            overlay.classList.remove('hidden');
        }
    }

    function drawBackground() {
        const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
        sky.addColorStop(0, '#091526');
        sky.addColorStop(1, '#1b3b6f');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, GROUND_Y);

        const aurora = ctx.createLinearGradient(100, 20, 750, 180);
        aurora.addColorStop(0, 'rgba(0, 255, 170, 0.05)');
        aurora.addColorStop(0.5, 'rgba(0, 255, 170, 0.22)');
        aurora.addColorStop(1, 'rgba(116, 185, 255, 0.05)');
        ctx.fillStyle = aurora;
        ctx.beginPath();
        ctx.ellipse(480, 95, 360, 55, -0.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#eaf6ff';
        ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
        ctx.fillStyle = '#bce0fd';
        ctx.fillRect(0, GROUND_Y, W, 6);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        snowflakes.forEach(s => {
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    function drawYadhiraAndSlingshot() {
        const yx = 105;
        const yy = GROUND_Y;

        ctx.fillStyle = '#d63031';
        ctx.beginPath();
        ctx.roundRect(yx - 18, yy - 58, 36, 46, 10);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(yx - 18, yy - 18, 36, 6);

        ctx.fillStyle = '#f5cba7';
        ctx.beginPath();
        ctx.arc(yx, yy - 72, 16, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#2d3436';
        ctx.lineWidth = 2;
        ctx.strokeRect(yx - 11, yy - 76, 9, 7);
        ctx.strokeRect(yx + 2, yy - 76, 9, 7);

        ctx.fillStyle = '#d63031';
        ctx.beginPath();
        ctx.moveTo(yx - 16, yy - 82);
        ctx.lineTo(yx + 16, yy - 82);
        ctx.lineTo(yx - 6, yy - 106);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(yx - 17, yy - 86, 34, 7, 4);
        ctx.arc(yx - 6, yy - 106, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#8d5524';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(SLING_X, GROUND_Y);
        ctx.lineTo(SLING_X, SLING_Y + 25);
        ctx.lineTo(SLING_X - 14, SLING_Y - 5);
        ctx.moveTo(SLING_X, SLING_Y + 25);
        ctx.lineTo(SLING_X + 14, SLING_Y - 5);
        ctx.stroke();
    }

    function drawTrajectoryPreview() {
        if (!isDragging) return;
        const vx = (SLING_X - ball.x) * 0.23;
        const vy = (SLING_Y - ball.y) * 0.23;

        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        for (let t = 3; t < 36; t += 3) {
            const px = ball.x + vx * t;
            const py = ball.y + vy * t + 0.5 * GRAVITY * t * t;
            if (py > GROUND_Y) break;
            ctx.beginPath();
            ctx.arc(px, py, 3.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function draw() {
        ctx.clearRect(0, 0, W, H);
        drawBackground();
        drawYadhiraAndSlingshot();

        platforms.forEach(p => {
            ctx.fillStyle = p.type === 'ice' ? '#74b9ff' : '#a0522d';
            ctx.beginPath();
            ctx.roundRect(p.x, p.y, p.w, p.h, 6);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.roundRect(p.x, p.y, p.w, 5, 4);
            ctx.fill();

            ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
            ctx.fillRect(p.x + 12, p.y + p.h, 8, GROUND_Y - (p.y + p.h));
            ctx.fillRect(p.x + p.w - 20, p.y + p.h, 8, GROUND_Y - (p.y + p.h));
        });

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        targets.forEach(t => {
            if (!t.hit) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
                ctx.beginPath();
                ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
                ctx.fill();

                ctx.font = '34px sans-serif';
                ctx.fillText(t.emoji, t.x, t.y + 2);
            }
        });

        if (!ball.launched && shotsLeft > 0) {
            ctx.strokeStyle = '#ff7675';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(SLING_X + 14, SLING_Y - 5);
            ctx.lineTo(ball.x, ball.y);
            ctx.stroke();
        }

        drawTrajectoryPreview();

        if (shotsLeft > 0 || ball.launched) {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#74b9ff';
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        if (!ball.launched && shotsLeft > 0) {
            ctx.strokeStyle = '#d63031';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(SLING_X - 14, SLING_Y - 5);
            ctx.lineTo(ball.x, ball.y);
            ctx.stroke();
        }

        particles.forEach(p => {
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;
    }

    function loop() {
        updatePhysics();
        draw();
        requestAnimationFrame(loop);
    }

    initLevel();
    loop();
}