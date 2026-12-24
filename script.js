// ==================== SISTEMA DE SOM ====================
class SoundManager {
    constructor() {
        this.audioContext = null;
        this.enabled = true;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.initialized = true;
    }

    playTone(frequency, duration, type = 'sine', volume = 0.3) {
        if (!this.enabled || !this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = type;

        gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playEat() {
        this.playBite();
        this.playTone(523.25, 0.09, 'sine', 0.25);
        setTimeout(() => this.playTone(783.99, 0.12, 'sine', 0.25), 55);
    }

    playBite() {
        if (!this.enabled || !this.audioContext) return;
        const now = this.audioContext.currentTime;
        const bufferSize = Math.floor(this.audioContext.sampleRate * 0.08);
        const noiseBuffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
        }
        const noise = this.audioContext.createBufferSource();
        noise.buffer = noiseBuffer;
        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1100, now);
        filter.frequency.exponentialRampToValueAtTime(340, now + 0.08);
        filter.Q.value = 1.8;
        const gain = this.audioContext.createGain();
        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        noise.connect(filter).connect(gain).connect(this.audioContext.destination);
        noise.start(now);
    }

    playGameOver() {
        this.playTone(392, 0.15, 'square', 0.3);
        setTimeout(() => this.playTone(349.23, 0.15, 'square', 0.3), 150);
        setTimeout(() => this.playTone(329.63, 0.15, 'square', 0.3), 300);
        setTimeout(() => this.playTone(261.63, 0.3, 'square', 0.4), 450);
    }

    playMove() {
        this.playTone(200, 0.03, 'sine', 0.1);
    }

    playStart() {
        this.playTone(261.63, 0.1, 'sine', 0.3);
        setTimeout(() => this.playTone(329.63, 0.1, 'sine', 0.3), 100);
        setTimeout(() => this.playTone(392, 0.15, 'sine', 0.3), 200);
        setTimeout(() => this.playTone(523.25, 0.2, 'sine', 0.4), 300);
    }

    playLevelUp() {
        this.playTone(440, 0.1, 'sine', 0.3);
        setTimeout(() => this.playTone(554.37, 0.1, 'sine', 0.3), 100);
        setTimeout(() => this.playTone(659.25, 0.1, 'sine', 0.3), 200);
        setTimeout(() => this.playTone(880, 0.15, 'sine', 0.4), 300);
    }

    playMedal() {
        this.playTone(523.25, 0.12, 'sine', 0.4);
        setTimeout(() => this.playTone(659.25, 0.12, 'sine', 0.4), 120);
        setTimeout(() => this.playTone(783.99, 0.12, 'sine', 0.4), 240);
        setTimeout(() => this.playTone(1046.5, 0.2, 'sine', 0.5), 360);
    }

    playWallHit() {
        this.playTone(150, 0.15, 'square', 0.3);
        setTimeout(() => this.playTone(100, 0.2, 'square', 0.3), 100);
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }
}

// ==================== SISTEMA DE MÚSICA ====================
class MusicManager {
    constructor() {
        this.audio = null;
        this.enabled = true;
        this.tracks = [
            'music/leberch-playful-441727.mp3',
            'music/maksymmalko-playful-playful-music-604986.mp3'
        ];
        this.currentTrack = 0;
    }

    init() {
        this.audio = new Audio();
        // Sem loop: ao terminar uma faixa, toca a próxima da lista
        this.audio.loop = this.tracks.length < 2;
        this.audio.addEventListener('ended', () => this.nextTrack());
        this.audio.volume = 0.3;
        this.loadTrack();
    }

    loadTrack() {
        if (!this.audio) return;
        this.audio.src = this.tracks[this.currentTrack];
        this.audio.load();
    }

    play() {
        if (!this.enabled || !this.audio) return;
        this.audio.play().catch(() => { });
    }

    pause() {
        if (!this.audio) return;
        this.audio.pause();
    }

    nextTrack() {
        if (this.tracks.length < 2) return;
        this.currentTrack = (this.currentTrack + 1) % this.tracks.length;
        this.loadTrack();
        if (this.enabled) this.play();
    }

    toggle() {
        this.enabled = !this.enabled;
        if (this.enabled) {
            this.play();
        } else {
            this.pause();
        }
        return this.enabled;
    }
}

// ==================== SISTEMA DE MEDALHAS ====================
const MEDAL_TIERS = [
    { score: 1000, name: 'Bronze', icon: '🥉', color: '#CD7F32' },
    { score: 2500, name: 'Prata', icon: '🥈', color: '#C0C0C0' },
    { score: 5000, name: 'Ouro', icon: '🥇', color: '#FFD700' },
    { score: 10000, name: 'Diamante', icon: '💎', color: '#B9F2FF' }
];

// ==================== CONFIGURAÇÕES DE DIFICULDADE ====================
// Quantas comidas são necessárias para subir de nível
const FOODS_PER_LEVEL = 5;

const DIFFICULTY = {
    easy: {
        name: 'Fácil',
        speed: 180,
        wallCollision: false,
        speedIncreaseInterval: 30000, // 30 segundos
        speedIncreaseAmount: 5,
        levelTime: 30000, // 30s por nível
        label: '🟢'
    },
    normal: {
        name: 'Normal',
        speed: 150,
        wallCollision: true,
        speedIncreaseInterval: 0,
        speedIncreaseAmount: 0,
        levelTime: 25000,
        label: '🟡'
    },
    hard: {
        name: 'Difícil',
        speed: 120,
        wallCollision: true,
        speedIncreaseInterval: 30000, // 30 segundos
        speedIncreaseAmount: 8,
        levelTime: 20000,
        label: '🔴'
    }
};

// ==================== VARIÁVEIS GLOBAIS ====================
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const soundManager = new SoundManager();
const musicManager = new MusicManager();

let difficulty = 'normal';
const GRID_COUNT = 25;
let gridSize = 30;
let snake = [];
let prevSnake = [];
const FOODS = ['🍎','🍌','🍇','🍓','🍉','🍊','🍒','🍍','🥕','🌽','🍕','🍔','🍩','🧀'];
let food = {};
let direction = { x: 1, y: 0 };
let dirQueue = [];
let score = 0;
let level = 1;
let foodsEaten = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;
let paused = false;
let speed = 150;
let lastTickTime = 0;
let moveProgress = 1;
let tongueElapsed = 0;
const TONGUE_DURATION = 0.45;
let currentMedal = null;
let gameTime = 0;
let gameTimer = null;
let speedTimer = null;

const SNAKE_THEMES = {
    'purple-grass': {
        grass: true,
        headHighlight: '#d8b4fe',
        shadowColor: '#3b0764',
        startRgb: [168, 85, 247],
        endRgb: [76, 29, 149]
    },
    'green-grass': {
        grass: true,
        headHighlight: '#a7f3d0',
        shadowColor: '#052e16',
        startRgb: [34, 197, 94],
        endRgb: [20, 83, 45]
    },
    'neon': {
        grass: false,
        headHighlight: '#99f6e4',
        shadowColor: '#064e3b',
        startRgb: [0, 255, 136],
        endRgb: [14, 165, 233]
    }
};
let visualTheme = localStorage.getItem('snake-visual-theme') || 'purple-grass';
if (!SNAKE_THEMES[visualTheme]) visualTheme = 'purple-grass';

document.getElementById('highScore').textContent = highScore;

// ==================== SISTEMA DE RECORDS ====================
const RECORDS_KEY = 'snake-records';
let records = { easy: [], normal: [], hard: [] };

function loadRecords() {
    const stored = localStorage.getItem(RECORDS_KEY);
    if (stored) {
        records = JSON.parse(stored);
    }
}

function saveRecord(diff, score, level, time, medal) {
    const entry = {
        score,
        level,
        time,
        medal: medal ? medal.name : null,
        medalIcon: medal ? medal.icon : null,
        date: new Date().toLocaleDateString('pt-BR')
    };

    if (!records[diff]) records[diff] = [];
    records[diff].push(entry);
    records[diff].sort((a, b) => b.score - a.score);
    records[diff] = records[diff].slice(0, 10);

    localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
}

function renderRecords(diff) {
    const list = document.getElementById('recordsList');
    const recs = records[diff] || [];

    if (recs.length === 0) {
        list.innerHTML = '<p class="no-records">Nenhum record ainda. Jogue para registrar!</p>';
        return;
    }

    const ranks = ['🥇', '🥈', '🥉', '4º', '5º', '6º', '7º', '8º', '9º', '10º'];

    list.innerHTML = recs.map((r, i) => `
        <div class="record-entry">
            <span class="record-rank">${ranks[i]}</span>
            <div class="record-info">
                <div class="record-score">${r.score.toLocaleString('pt-BR')} pts</div>
                <div class="record-details">Nível ${r.level} · ${r.time} · ${r.date}</div>
            </div>
            ${r.medalIcon ? `<span class="record-medal" title="${r.medal}">${r.medalIcon}</span>` : ''}
        </div>
    `).join('');
}

loadRecords();

// ==================== RESPONSIVIDADE E GRAMA OFFSCREEN ====================
canvas.width = GRID_COUNT * gridSize;
canvas.height = GRID_COUNT * gridSize;

const grassCanvas = document.createElement('canvas');
grassCanvas.width = canvas.width;
grassCanvas.height = canvas.height;
const gctx = grassCanvas.getContext('2d');

function buildRealisticGrass() {
    const baseGrad = gctx.createLinearGradient(0, 0, 0, grassCanvas.height);
    baseGrad.addColorStop(0, '#5c9436');
    baseGrad.addColorStop(0.5, '#4e822c');
    baseGrad.addColorStop(1, '#416f23');
    gctx.fillStyle = baseGrad;
    gctx.fillRect(0, 0, grassCanvas.width, grassCanvas.height);

    for (let i = 0; i < 260; i++) {
        const x = Math.random() * grassCanvas.width;
        const y = Math.random() * grassCanvas.height;
        const r = 14 + Math.random() * 34;
        const patchGrad = gctx.createRadialGradient(x, y, 2, x, y, r);
        if (i % 2 === 0) {
            patchGrad.addColorStop(0, 'rgba(126, 184, 66, 0.16)');
            patchGrad.addColorStop(1, 'rgba(126, 184, 66, 0)');
        } else {
            patchGrad.addColorStop(0, 'rgba(32, 58, 16, 0.18)');
            patchGrad.addColorStop(1, 'rgba(32, 58, 16, 0)');
        }
        gctx.fillStyle = patchGrad;
        gctx.beginPath();
        gctx.arc(x, y, r, 0, Math.PI * 2);
        gctx.fill();
    }

    const tones = ['#6ba63e', '#598f31', '#79b848', '#477526'];
    for (let i = 0; i < 1400; i++) {
        const x = Math.random() * grassCanvas.width;
        const y = Math.random() * grassCanvas.height;
        const h = 5 + Math.random() * 9;
        const lean = (Math.random() - 0.5) * 7;
        gctx.strokeStyle = tones[i % tones.length];
        gctx.lineWidth = 1.2 + Math.random() * 1.1;
        gctx.lineCap = 'round';
        gctx.beginPath();
        gctx.moveTo(x, y);
        gctx.quadraticCurveTo(x + lean * 0.5, y - h * 0.6, x + lean, y - h);
        gctx.stroke();
    }

    const vignette = gctx.createRadialGradient(
        grassCanvas.width / 2, grassCanvas.height / 2, grassCanvas.width * 0.35,
        grassCanvas.width / 2, grassCanvas.height / 2, grassCanvas.width * 0.72
    );
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.35)');
    gctx.fillStyle = vignette;
    gctx.fillRect(0, 0, grassCanvas.width, grassCanvas.height);
}
buildRealisticGrass();

// ==================== TOAST ====================
let toastTimeout = null;

function showToast(icon, text, type = '') {
    const toast = document.getElementById('toast');
    document.getElementById('toastIcon').textContent = icon;
    document.getElementById('toastText').textContent = text;

    toast.className = 'toast show ' + type;

    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.className = 'toast';
    }, 2500);
}

// ==================== MEDALHAS ====================
function checkMedals() {
    let newMedal = null;
    for (let i = MEDAL_TIERS.length - 1; i >= 0; i--) {
        if (score >= MEDAL_TIERS[i].score) {
            newMedal = MEDAL_TIERS[i];
            break;
        }
    }

    if (newMedal && newMedal !== currentMedal) {
        currentMedal = newMedal;
        updateMedalDisplay();
        soundManager.playMedal();
        showToast(newMedal.icon, `Medalha ${newMedal.name}!`, 'medal');
    }
}

function updateMedalDisplay() {
    const medalIcon = document.getElementById('medalIcon');
    const medalName = document.getElementById('medalName');

    if (currentMedal) {
        medalIcon.textContent = currentMedal.icon;
        medalName.textContent = currentMedal.name;
        medalName.style.color = currentMedal.color;
    } else {
        medalIcon.textContent = '🏅';
        medalName.textContent = 'Iniciante';
        medalName.style.color = '';
    }
}

// ==================== TIMER E NÍVEL ====================
function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function updateTimer() {
    gameTime += 1000;
    document.getElementById('timerDisplay').textContent = `⏱️ ${formatTime(gameTime)}`;
}

function updateLevelProgress() {
    const inLevel = foodsEaten % FOODS_PER_LEVEL;
    document.getElementById('levelProgressBar').style.width = (inLevel / FOODS_PER_LEVEL * 100) + '%';
}

function checkLevelUp() {
    if (foodsEaten < level * FOODS_PER_LEVEL) return;

    level++;
    document.getElementById('level').textContent = level;

    // Aumentar velocidade no normal/difícil ao subir de nível
    if (difficulty !== 'easy' && speed > 60) {
        speed -= 10;
    }

    soundManager.playLevelUp();
    showToast('⬆️', `Nível ${level}!`, 'level-up');

}

// ==================== INICIALIZAR JOGO ====================
function initGame() {
    const diff = DIFFICULTY[difficulty];
    const cx = Math.floor(GRID_COUNT / 2);
    const cy = Math.floor(GRID_COUNT / 2);
    snake = [
        { x: cx, y: cy },
        { x: cx - 1, y: cy },
        { x: cx - 2, y: cy }
    ];
    prevSnake = snake.map(p => ({ ...p }));
    direction = { x: 1, y: 0 };
    dirQueue = [];
    score = 0;
    level = 1;
    foodsEaten = 0;
    speed = diff.speed;
    lastTickTime = performance.now();
    moveProgress = 1;
    tongueElapsed = 0;
    gameTime = 0;
    currentMedal = null;

    document.getElementById('score').textContent = score;
    document.getElementById('level').textContent = level;
    document.getElementById('timerDisplay').textContent = '⏱️ 00:00';
    document.getElementById('levelProgressBar').style.width = '0%';
    updateMedalDisplay();

    spawnFood();
}

// ==================== GERAR COMIDA ====================
function spawnFood() {
    const gridCount = canvas.width / gridSize;
    let newFood;
    do {
        newFood = {
            x: Math.floor(Math.random() * gridCount),
            y: Math.floor(Math.random() * gridCount)
        };
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    newFood.icon = FOODS[Math.floor(Math.random() * FOODS.length)];
    food = newFood;
}

// ==================== DESENHAR ====================
function getThemeSegmentColor(theme, index, total) {
    const t = total <= 1 ? 0 : index / (total - 1);
    const r = Math.round(theme.startRgb[0] + (theme.endRgb[0] - theme.startRgb[0]) * t);
    const g = Math.round(theme.startRgb[1] + (theme.endRgb[1] - theme.startRgb[1]) * t);
    const b = Math.round(theme.startRgb[2] + (theme.endRgb[2] - theme.startRgb[2]) * t);
    return `rgb(${r}, ${g}, ${b})`;
}

function drawFoodItem(now) {
    const pulse = 1 + Math.sin(now * 0.006) * 0.06;
    const cx = (food.x + 0.5) * gridSize;
    const cy = (food.y + 0.5) * gridSize;
    const radius = gridSize * 0.37 * pulse;

    // Sombra no chão
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx + 2, cy + radius * 0.85, radius * 0.9, radius * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();

    if (food.icon === '🍎') {
        const appleGrad = ctx.createRadialGradient(
            cx - radius * 0.3, cy - radius * 0.3, radius * 0.1,
            cx, cy, radius
        );
        appleGrad.addColorStop(0, '#ff5c5c');
        appleGrad.addColorStop(0.65, '#dc2626');
        appleGrad.addColorStop(1, '#7f1d1d');
        ctx.fillStyle = appleGrad;
        ctx.beginPath();
        ctx.arc(cx, cy + 2, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.beginPath();
        ctx.ellipse(cx - radius * 0.32, cy - radius * 0.2, radius * 0.22, radius * 0.12, -0.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#5c3a21';
        ctx.lineWidth = Math.max(2, gridSize * 0.07);
        ctx.beginPath();
        ctx.moveTo(cx, cy - radius * 0.7);
        ctx.quadraticCurveTo(cx + 2, cy - radius * 1.25, cx + 5, cy - radius * 1.3);
        ctx.stroke();

        ctx.fillStyle = '#65a30d';
        ctx.beginPath();
        ctx.ellipse(cx + radius * 0.42, cy - radius * 1.05, radius * 0.34, radius * 0.16, -0.4, 0, Math.PI * 2);
        ctx.fill();
    } else {
        const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, gridSize * 0.65);
        glow.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
        glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, gridSize * 0.65, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = Math.round(gridSize * 0.85 * pulse) + 'px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff';
        ctx.fillText(food.icon, cx, cy + 1);
    }
}

function draw(now = performance.now()) {
    const theme = SNAKE_THEMES[visualTheme] || SNAKE_THEMES['purple-grass'];

    if (theme.grass) {
        ctx.drawImage(grassCanvas, 0, 0);
    } else {
        ctx.fillStyle = '#0a0a15';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = 'rgba(0, 255, 136, 0.05)';
        ctx.lineWidth = 1;
        for (let i = 0; i <= canvas.width; i += gridSize) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
        }
    }

    drawFoodItem(now);

    if (snake.length === 0) return;
    const t = (gameRunning && !paused) ? Math.min(1, moveProgress) : 1;

    const points = snake.map((seg, i) => {
        const prev = prevSnake[i] || seg;
        const wrapped = Math.abs(seg.x - prev.x) > 1 || Math.abs(seg.y - prev.y) > 1;
        const ix = wrapped ? seg.x : prev.x + (seg.x - prev.x) * t;
        const iy = wrapped ? seg.y : prev.y + (seg.y - prev.y) * t;
        return { x: (ix + 0.5) * gridSize, y: (iy + 0.5) * gridSize };
    });

    const head = points[0];
    const angle = Math.atan2(direction.y, direction.x);

    // Língua bifurcada animada a cada 4.5s
    if (tongueElapsed <= TONGUE_DURATION) {
        const ext = Math.sin((tongueElapsed / TONGUE_DURATION) * Math.PI);
        const tongueLen = gridSize * 0.55 * ext;
        ctx.save();
        ctx.translate(head.x, head.y);
        ctx.rotate(angle);
        ctx.strokeStyle = '#ff2e63';
        ctx.lineWidth = Math.max(2.2, gridSize * 0.08);
        ctx.lineCap = 'round';
        const startX = gridSize * 0.34;
        const forkX = startX + tongueLen;
        ctx.beginPath();
        ctx.moveTo(startX, 0);
        ctx.lineTo(forkX, 0);
        ctx.lineTo(forkX + gridSize * 0.16 * ext, -gridSize * 0.13 * ext);
        ctx.moveTo(forkX, 0);
        ctx.lineTo(forkX + gridSize * 0.16 * ext, gridSize * 0.13 * ext);
        ctx.stroke();
        ctx.restore();
    }

    // Corpo 3D com sombra e degradê
    for (let i = points.length - 1; i >= 0; i--) {
        const p = points[i];
        const ratio = i / Math.max(1, points.length - 1);
        const radius = gridSize * (0.45 - ratio * 0.13);

        ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.beginPath();
        ctx.arc(p.x + 2, p.y + 3, radius, 0, Math.PI * 2);
        ctx.fill();

        const baseColor = getThemeSegmentColor(theme, i, points.length);
        const segGrad = ctx.createRadialGradient(
            p.x - radius * 0.25, p.y - radius * 0.25, radius * 0.1,
            p.x, p.y, radius
        );
        segGrad.addColorStop(0, theme.headHighlight);
        segGrad.addColorStop(0.35, baseColor);
        segGrad.addColorStop(1, theme.shadowColor);

        ctx.fillStyle = segGrad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
    }

    // Olhos na cabeça
    ctx.save();
    ctx.translate(head.x, head.y);
    ctx.rotate(angle);
    const eyeOffsetX = gridSize * 0.13;
    const eyeOffsetY = gridSize * 0.19;
    const eyeRadius = Math.max(3.2, gridSize * 0.11);
    for (const side of [-1, 1]) {
        const ey = side * eyeOffsetY;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(eyeOffsetX, ey, eyeRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#111827';
        ctx.beginPath();
        ctx.arc(eyeOffsetX + eyeRadius * 0.28, ey, eyeRadius * 0.55, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}

// ==================== ATUALIZAR JOGO ====================
function update() {
    if (dirQueue.length > 0) {
        direction = dirQueue.shift();
    }
    prevSnake = snake.map(p => ({ ...p }));

    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    const diff = DIFFICULTY[difficulty];

    // Colisão com paredes (normal e difícil)
    if (diff.wallCollision) {
        if (head.x < 0 || head.x >= GRID_COUNT || head.y < 0 || head.y >= GRID_COUNT) {
            soundManager.playWallHit();
            gameOver();
            return;
        }
    } else {
        // Atravessar paredes (fácil)
        if (head.x < 0) head.x = GRID_COUNT - 1;
        if (head.x >= GRID_COUNT) head.x = 0;
        if (head.y < 0) head.y = GRID_COUNT - 1;
        if (head.y >= GRID_COUNT) head.y = 0;
    }

    const willEat = head.x === food.x && head.y === food.y;
    const bodyToCheck = willEat ? snake : snake.slice(0, -1);

    // Colisão com si mesmo
    if (bodyToCheck.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }

    snake.unshift(head);

    if (willEat) {
        score += 10 * level;
        foodsEaten++;
        document.getElementById('score').textContent = score;
        soundManager.playEat();
        spawnFood();
        checkMedals();
        checkLevelUp();
        updateLevelProgress();
    } else {
        snake.pop();
    }

    while (prevSnake.length < snake.length) {
        prevSnake.push({ ...prevSnake[prevSnake.length - 1] });
    }
}

function renderLoop(now) {
    const dt = Math.min(0.1, (now - (renderLoop.lastFrame || now)) / 1000);
    renderLoop.lastFrame = now;

    if (gameRunning && !paused) {
        const elapsedSinceTick = now - lastTickTime;
        moveProgress = elapsedSinceTick / speed;
        if (elapsedSinceTick >= speed) {
            lastTickTime = now - (elapsedSinceTick % speed);
            update();
            moveProgress = (now - lastTickTime) / speed;
        }
        tongueElapsed += dt;
        if (tongueElapsed >= 4.5) {
            tongueElapsed = 0;
        }
    }

    draw(now);
    requestAnimationFrame(renderLoop);
}

// ==================== GAME OVER ====================
function gameOver(manual = false) {
    gameRunning = false;
    setGameButtons(false);
    paused = true;
    clearInterval(gameTimer);
    clearInterval(speedTimer);
    musicManager.pause();

    if (!manual) soundManager.playGameOver();

    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        document.getElementById('highScore').textContent = highScore;
    }

    document.getElementById('finalScore').textContent = score;
    document.getElementById('finalLevel').textContent = level;
    document.getElementById('finalTime').textContent = formatTime(gameTime);

    const diff = DIFFICULTY[difficulty];
    document.getElementById('statsSummary').innerHTML = `
        <p>Dificuldade: ${diff.label} ${diff.name}</p>
        <p>Comidas coletadas: ${foodsEaten}</p>
        ${currentMedal ? `<p>Medalha: ${currentMedal.icon} ${currentMedal.name}</p>` : ''}
    `;

    // Salvar record
    saveRecord(difficulty, score, level, formatTime(gameTime), currentMedal);

    document.getElementById('gameOver').style.display = 'block';
    document.getElementById('startBtn').style.display = 'inline-block';
    document.getElementById('startBtn').textContent = '▶️ Iniciar Jogo';
    document.getElementById('difficultySelector').style.display = 'flex';
}

// Fechar Game Over
document.getElementById('gameOverClose').addEventListener('click', () => {
    document.getElementById('gameOver').style.display = 'none';
});

document.getElementById('gameOver').addEventListener('click', (e) => {
    if (e.target === document.getElementById('gameOver')) {
        document.getElementById('gameOver').style.display = 'none';
    }
});

// ==================== INICIAR JOGO ====================
function startGame() {
    soundManager.init();
    musicManager.init();

    soundManager.playStart();
    initGame();

    gameRunning = true;
    paused = false;
    lastTickTime = performance.now();
    document.getElementById('gameOver').style.display = 'none';
    document.getElementById('difficultySelector').style.display = 'none';
    setGameButtons(true);

    // Timer do jogo
    gameTimer = setInterval(() => {
        if (gameRunning && !paused) {
            updateTimer();
        }
    }, 1000);

    // Aumento de velocidade (fácil e difícil)
    const diff = DIFFICULTY[difficulty];
    if (diff.speedIncreaseInterval > 0) {
        speedTimer = setInterval(() => {
            if (gameRunning && !paused && speed > 60) {
                speed -= diff.speedIncreaseAmount;
                showToast('⚡', 'Velocidade aumentou!');
            }
        }, diff.speedIncreaseInterval);
    }

    musicManager.play();
}

// ==================== BOTÕES PAUSAR / PARAR ====================
function setGameButtons(playing) {
    document.getElementById('pauseBtn').disabled = !playing;
    document.getElementById('stopBtn').disabled = !playing;
    document.getElementById('startBtn').style.display = playing ? 'none' : 'block';
    document.getElementById('gameButtons').style.display = 'flex';
    document.getElementById('pauseBtn').textContent = '⏸️ Pausar';
}

function stopGame() {
    if (!gameRunning) return;
    gameOver(true);
}

// ==================== PAUSA ====================
function togglePause() {
    if (!gameRunning) return;

    paused = !paused;

    if (paused) {
        clearInterval(gameTimer);
        clearInterval(speedTimer);
        musicManager.pause();
        document.getElementById('pauseBtn').textContent = '▶️ Continuar';
        showToast('⏸️', 'Jogo Pausado');
    } else {
        lastTickTime = performance.now();
        gameTimer = setInterval(() => {
            if (gameRunning && !paused) {
                updateTimer();
            }
        }, 1000);

        const diff = DIFFICULTY[difficulty];
        if (diff.speedIncreaseInterval > 0) {
            speedTimer = setInterval(() => {
                if (gameRunning && !paused && speed > 60) {
                    speed -= diff.speedIncreaseAmount;
                    showToast('⚡', 'Velocidade aumentou!');
                }
            }, diff.speedIncreaseInterval);
        }

        musicManager.play();
        document.getElementById('pauseBtn').textContent = '⏸️ Pausar';
        showToast('▶️', 'Jogo Retomado');
    }
}

// ==================== CONTROLES ====================
function handleDirection(newDir) {
    if (!gameRunning || paused) return;

    const lastDir = dirQueue.length > 0 ? dirQueue[dirQueue.length - 1] : direction;
    if (newDir.x === -lastDir.x && newDir.y === -lastDir.y) return;
    if (newDir.x === lastDir.x && newDir.y === lastDir.y) return;

    if (dirQueue.length < 2) {
        dirQueue.push(newDir);
        soundManager.playMove();
    }
}

// Teclado
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        togglePause();
        return;
    }

    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            e.preventDefault();
            handleDirection({ x: 0, y: -1 });
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            e.preventDefault();
            handleDirection({ x: 0, y: 1 });
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            e.preventDefault();
            handleDirection({ x: -1, y: 0 });
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            e.preventDefault();
            handleDirection({ x: 1, y: 0 });
            break;
    }
});

// Controles touch
document.getElementById('upBtn').addEventListener('click', () => handleDirection({ x: 0, y: -1 }));
document.getElementById('downBtn').addEventListener('click', () => handleDirection({ x: 0, y: 1 }));
document.getElementById('leftBtn').addEventListener('click', () => handleDirection({ x: -1, y: 0 }));
document.getElementById('rightBtn').addEventListener('click', () => handleDirection({ x: 1, y: 0 }));

// Swipe
let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
});

canvas.addEventListener('touchend', (e) => {
    if (!gameRunning) return;

    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;

    const dx = touchEndX - touchStartX;
    const dy = touchEndY - touchStartY;

    if (Math.abs(dx) > Math.abs(dy)) {
        handleDirection({ x: dx > 0 ? 1 : -1, y: 0 });
    } else {
        handleDirection({ x: 0, y: dy > 0 ? 1 : -1 });
    }
});

// Toggle som
document.getElementById('soundToggle').addEventListener('click', () => {
    const enabled = soundManager.toggle();
    document.getElementById('soundToggle').textContent = enabled ? '🔊' : '🔇';
});

// Toggle música
document.getElementById('musicToggle').addEventListener('click', () => {
    const enabled = musicManager.toggle();
    document.getElementById('musicToggle').textContent = enabled ? '🎵' : '🔇';
});

// Seleção de dificuldade
document.querySelectorAll('.diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        difficulty = btn.dataset.diff;
    });
});

// Botões
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('restartBtn').addEventListener('click', startGame);
document.getElementById('pauseBtn').addEventListener('click', e => { e.currentTarget.blur(); togglePause(); });
document.getElementById('stopBtn').addEventListener('click', e => { e.currentTarget.blur(); stopGame(); });

// ===== MODAIS =====
// Ajuda
document.getElementById('helpBtn').addEventListener('click', () => {
    document.getElementById('helpModal').classList.add('show');
});

document.getElementById('helpClose').addEventListener('click', () => {
    document.getElementById('helpModal').classList.remove('show');
});

document.getElementById('helpModal').addEventListener('click', (e) => {
    if (e.target === document.getElementById('helpModal')) {
        document.getElementById('helpModal').classList.remove('show');
    }
});

// Records
document.getElementById('recordsBtn').addEventListener('click', () => {
    renderRecords('easy');
    document.getElementById('recordsModal').classList.add('show');
});

document.getElementById('recordsClose').addEventListener('click', () => {
    document.getElementById('recordsModal').classList.remove('show');
});

document.getElementById('recordsModal').addEventListener('click', (e) => {
    if (e.target === document.getElementById('recordsModal')) {
        document.getElementById('recordsModal').classList.remove('show');
    }
});

// Tabs de records
document.querySelectorAll('.record-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.record-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        renderRecords(tab.dataset.tab);
    });
});

// Fechar com ESC
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.getElementById('helpModal').classList.remove('show');
        document.getElementById('recordsModal').classList.remove('show');
        document.getElementById('gameOver').style.display = 'none';
    }
});

// Seleção de visual
const themeBtns = document.querySelectorAll('.theme-btn');
themeBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.theme === visualTheme);
    btn.addEventListener('click', () => {
        btn.blur();
        visualTheme = btn.dataset.theme;
        localStorage.setItem('snake-visual-theme', visualTheme);
        themeBtns.forEach(b => b.classList.toggle('active', b === btn));
    });
});

// Desenhar estado inicial
setGameButtons(false);
initGame();
requestAnimationFrame(renderLoop);
