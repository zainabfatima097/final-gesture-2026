import './style.css';
import { startHandTracking } from './vision/handTracking.js';
import { HandEffects } from './effects/handEffects.js';
import { CameraFx } from './effects/cameraFx.js';
import { FinalCelebration } from './effects/finalCelebration.js';
import gsap from 'gsap';

const CHALLENGES = [
    {
        id: 'PINCH',
        emoji: '🤏',
        title: 'CLOCK IT',
        quote: '“We saw everything that happened in 2026.”'
    },
    {
        id: 'L_SIGN',
        emoji: '🤟',
        title: 'L SIGN',
        quote: '“Some decisions were questionable.”'
    },
    {
        id: 'W_SIGN',
        emoji: '🖐️',
        title: 'W SIGN',
        quote: '“But we still collected our wins.”'
    },
    {
        id: 'TEA_SPILL',
        emoji: '☕',
        title: 'TEA SPILL',
        quote: '“And the tea? We are taking it into 2027.”'
    },
    {
        id: 'CHEF_KISS',
        emoji: '👌',
        title: 'CHEF’S KISS',
        quote: '“The memories? Immaculate.”'
    },
    {
        id: 'FINGER_HEART',
        emoji: '🫰',
        title: 'FINGER HEART',
        quote: '“Sending love to everyone who made it.”'
    },
    {
        id: 'OPEN_PALM',
        emoji: '✋',
        title: 'TALK TO MY HAND',
        quote: '“And all the negativity? LEAVE IT HERE.”'
    }
];

document.querySelector('#app').innerHTML = `
<main class="screen" id="screen">
    <video id="webcam" autoplay playsinline muted></video>
    <canvas id="handCanvas"></canvas>
    <canvas id="fxCanvas"></canvas>

    <div class="retro-overlay"></div>
    <div class="cam-flash"></div>
    <div class="lens-crack"></div>

    <div class="viewfinder-frame hidden" id="viewfinder"></div>
    <div class="corner-tr hidden" id="cornerTR"></div>
    <div class="corner-bl hidden" id="cornerBL"></div>

    <header class="cam-top-hud hidden" id="camHud">
        <div class="rec-indicator">
            <span class="rec-dot"></span> REC
        </div>
        <div class="progress-dots" id="dots"></div>
        <div class="battery">
            <span style="font-size:14px;">100%</span>
            <div class="battery-shell"><div class="battery-fill"></div></div>
        </div>
    </header>

    <div class="hud-mode hidden" id="hudMode">MODE: 2027 PREP</div>
    <div class="hud-timestamp hidden" id="hudTimestamp">DEC 31 2026  23:59:59</div>

    <section class="intro" id="introScreen">
        <h1>Before we enter <span>2027</span>,<br/>let's settle a few things.</h1>
        <p>THE FINAL GESTURE - 2026.</p>
        <button id="startBtn" class="btn">START RECORDING</button>
        <div id="errorMsg" style="color:#ff6b9d;margin-top:14px;font-size:16px;"></div>
    </section>

    <section class="retro-dialog hidden" id="challengeBox">
        <div class="dialog-emoji" id="dialogEmoji">🤏</div>
        <div class="dialog-body">
            <div class="dialog-step" id="dialogStep">GESTURE 1 / 7</div>
            <div class="dialog-title" id="dialogTitle">CLOCK IT</div>
            <div class="dialog-quote" id="dialogQuote"></div>
            <div class="dialog-status" id="dialogStatus">SHOW YOUR HAND</div>
            <div class="dialog-note">♥ COMPLETE GESTURE TO UNLOCK NEXT</div>
        </div>
    </section>

    <section class="final-screen hidden" id="finalScreen">
        <div class="final-welcome-tag">YOU MADE IT · WELCOME TO 2027 ✨</div>
        <div class="final-quote-slide">
            <div id="wavyQuoteMount"></div>
        </div>
        <div class="final-pinch-hint" id="finalPinchHint">🤏 PINCH FINGERS TO DROP CRYSTALS & SPRINKLES</div>
        <div class="final-actions">
            <button id="replayBtn" class="btn" type="button">RECORD AGAIN</button>
        </div>
    </section>
</main>
`;

const video = document.querySelector('#webcam');
const handCanvas = document.querySelector('#handCanvas');
const fxCanvas = document.querySelector('#fxCanvas');
const introScreen = document.querySelector('#introScreen');
const challengeBox = document.querySelector('#challengeBox');
const finalScreen = document.querySelector('#finalScreen');
const wavyQuoteMount = document.querySelector('#wavyQuoteMount');
const dotsEl = document.querySelector('#dots');
const viewfinder = document.querySelector('#viewfinder');
const cornerTR = document.querySelector('#cornerTR');
const cornerBL = document.querySelector('#cornerBL');
const camHud = document.querySelector('#camHud');
const hudMode = document.querySelector('#hudMode');
const hudTimestamp = document.querySelector('#hudTimestamp');

const dialogStep = document.querySelector('#dialogStep');
const dialogEmoji = document.querySelector('#dialogEmoji');
const dialogTitle = document.querySelector('#dialogTitle');
const dialogQuote = document.querySelector('#dialogQuote');
const dialogStatus = document.querySelector('#dialogStatus');

let currentIndex = 0;
let trackingStarted = false;
let cameraStream = null;
let handEffects = null;
let cameraFx = null;
let holdFrames = 0;
const REQUIRED_HOLD_FRAMES = 16;
let completed = false;
let lastHandPos = null;
let tickClock = null;
let typewriterTimeout = null;
let lastPinchDropTime = 0;
const PINCH_DROP_COOLDOWN = 700;

CHALLENGES.forEach(() => {
    const h = document.createElement('span');
    h.className = 'dot';
    h.textContent = '♥';
    dotsEl.appendChild(h);
});

function makeWavyText(text) {
    const wrapper = document.createElement('span');
    wrapper.className = 'wavy-text';
    [...text].forEach((ch, i) => {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = ch === ' ' ? '\u00A0' : ch;
        span.style.animationDelay = `${(i * 0.07).toFixed(2)}s`;
        wrapper.appendChild(span);
    });
    return wrapper;
}

function typewriterQuote(text, speed = 28) {
    if (typewriterTimeout) clearTimeout(typewriterTimeout);
    dialogQuote.classList.remove('done');
    dialogQuote.textContent = '';
    let i = 0;

    function typeNext() {
        if (i <= text.length) {
            dialogQuote.textContent = text.slice(0, i);
            i++;
            typewriterTimeout = setTimeout(typeNext, speed);
        } else {
            dialogQuote.classList.add('done');
        }
    }
    typeNext();
}

function updateChallengeUI() {
    const c = CHALLENGES[currentIndex];
    if (!c) return;

    dialogStep.textContent = `GESTURE ${currentIndex + 1} / ${CHALLENGES.length}`;
    dialogEmoji.textContent = c.emoji;
    dialogTitle.textContent = c.title;

    gsap.fromTo(challengeBox,
        { opacity: 0, y: 16, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'power3.out' }
    );

    typewriterQuote(c.quote);
    dialogStatus.textContent = 'SHOW YOUR HAND';
    holdFrames = 0;
}

function markDotDone(idx) {
    const dot = dotsEl.children[idx];
    if (dot) dot.classList.add('done');
}

function handleFrame(data) {
    if (data.detected && data.position) {
        lastHandPos = data.position;
    }

    // FINAL SCREEN: Pinch drops crystals + sprinkles all over screen
    if (completed) {
        const now = performance.now();
        if (
            data.detected &&
            data.gesture === 'PINCH' &&
            now - lastPinchDropTime > PINCH_DROP_COOLDOWN
        ) {
            lastPinchDropTime = now;
            if (handEffects) handEffects.dropCrystalsAndSprinkles(lastHandPos);
            if (cameraFx) cameraFx.triggerFlash();
        }
        return;
    }

    const target = CHALLENGES[currentIndex];
    if (!data.detected) {
        dialogStatus.textContent = 'SHOW YOUR HAND';
        holdFrames = 0;
        return;
    }

    if (data.gesture === target.id) {
        holdFrames++;
        const pct = Math.min(100, Math.round((holdFrames / REQUIRED_HOLD_FRAMES) * 100));
        dialogStatus.textContent = `HOLD STEADY... ${pct}%`;

        if (holdFrames >= REQUIRED_HOLD_FRAMES) {
            markDotDone(currentIndex);
            if (cameraFx) cameraFx.triggerFlash();

            if (target.id === 'CHEF_KISS' && cameraFx) {
                cameraFx.crackLens();
            }

            if (handEffects) handEffects.trigger(target.id, lastHandPos, target.emoji);

            gsap.fromTo(challengeBox,
                { scale: 1 },
                { scale: 1.04, duration: 0.14, yoyo: true, repeat: 1 }
            );

            currentIndex++;
            if (currentIndex >= CHALLENGES.length) {
                startFinalSequence();
            } else {
                setTimeout(updateChallengeUI, 450);
            }
        }
    } else {
        holdFrames = 0;
        dialogStatus.textContent = `DETECTED: ${data.gesture} — NEED ${target.id}`;
    }
}

function startFinalSequence() {
    completed = true;
    challengeBox.classList.add('hidden');

    // Mount the wavy final quote card
    wavyQuoteMount.innerHTML = '';
    wavyQuoteMount.appendChild(
        makeWavyText('“New year. Same unhinged energy Go make it count.”')
    );

    finalScreen.classList.remove('hidden');
    gsap.fromTo(finalScreen,
        { opacity: 0, scale: 0.94 },
        { opacity: 1, scale: 1, duration: 0.7, ease: 'power3.out' }
    );

    // Start firecrackers
    if (!window._celebration) {
        window._celebration = new FinalCelebration();
    }

    // Immediate celebratory crystal + sprinkle shower on reveal
    if (handEffects) {
        handEffects.dropCrystalsAndSprinkles(lastHandPos);
    }
}

document.querySelector('#startBtn').addEventListener('click', async () => {
    const startBtn = document.querySelector('#startBtn');
    if (trackingStarted) return;

    try {
        startBtn.disabled = true;
        startBtn.textContent = 'LOADING CAMERA...';

        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
            audio: false
        });
        video.srcObject = cameraStream;
        await video.play();

        handEffects = new HandEffects(fxCanvas);
        cameraFx = new CameraFx();

        document.querySelector('#screen').classList.add('camera-on');
        introScreen.classList.add('hidden');
        viewfinder.classList.remove('hidden');
        cornerTR.classList.remove('hidden');
        cornerBL.classList.remove('hidden');
        camHud.classList.remove('hidden');
        hudMode.classList.remove('hidden');
        hudTimestamp.classList.remove('hidden');
        challengeBox.classList.remove('hidden');

        let lastFxTime = performance.now();
        function fxLoop() {
            requestAnimationFrame(fxLoop);
            const now = performance.now();
            const delta = Math.min(50, now - lastFxTime);
            lastFxTime = now;
            if (handEffects) handEffects.update(delta);
            if (cameraFx) cameraFx.update(delta);
        }
        fxLoop();

        tickClock = setInterval(() => {
            const base = new Date(2026, 11, 31, 23, 59, 50);
            const d = new Date(base.getTime() + Date.now());
            const hh = String(d.getHours()).padStart(2, '0');
            const mm = String(d.getMinutes()).padStart(2, '0');
            const ss = String(d.getSeconds()).padStart(2, '0');
            hudTimestamp.textContent = `DEC 31 2026  ${hh}:${mm}:${ss}`;
        }, 1000);

        updateChallengeUI();

        await startHandTracking(video, handCanvas, handleFrame);
        trackingStarted = true;
    } catch (err) {
        console.error(err);
        startBtn.disabled = false;
        startBtn.textContent = 'START RECORDING';
        document.querySelector('#errorMsg').textContent = err.message;
    }
});

document.querySelector('#replayBtn').addEventListener('click', () => {
    window.location.reload();
});

/* TEST SHORTCUT: Press F to jump straight to Final 2027 page */
window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'f' && !completed) {
        introScreen.classList.add('hidden');
        challengeBox.classList.add('hidden');
        startFinalSequence();
    }
});

window.addEventListener('beforeunload', () => {
    if (cameraStream) cameraStream.getTracks().forEach(t => t.stop());
    if (tickClock) clearInterval(tickClock);
    if (typewriterTimeout) clearTimeout(typewriterTimeout);
});