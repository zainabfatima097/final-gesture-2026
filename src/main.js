import './style.css';
import { startHandTracking } from './vision/handTracking.js';
import { HandEffects } from './effects/handEffects.js';
import { CameraFx } from './effects/cameraFx.js';
import { FinalCelebration } from './effects/finalCelebration.js';
import { FaceMask } from './effects/faceMask.js';
import gsap from 'gsap';

const CHALLENGES = [
    {
        id: 'PINCH',
        emoji: '🤏',
        title: 'CLOCK IT',
        hint: 'pinch thumb + index',
        bannerTitle: 'YOU CLOCKED THIS YEAR',
        quote: '“We saw everything that happened in 2026.”'
    },
    {
        id: 'L_SIGN',
        emoji: '🤟',
        title: 'L SIGN',
        hint: 'thumb + index up',
        bannerTitle: 'YOU LOST!',
        quote: '“Some decisions were questionable.”'
    },
    {
        id: 'W_SIGN',
        emoji: '🖐️',
        title: 'W SIGN',
        hint: '3 fingers up',
        bannerTitle: 'W WINNER!',
        quote: '“But we still collected our wins.”'
    },
    {
        id: 'TEA_SPILL',
        emoji: '☕',
        title: 'TEA SPILL',
        hint: 'index + pinky up',
        bannerTitle: 'TEA SPILLED ☕',
        quote: '“And the tea? We are taking it into 2027.”'
    },
    {
        id: 'CHEF_KISS',
        emoji: '👌',
        title: 'CHEF’S KISS',
        hint: 'pinch + 3 fingers up',
        bannerTitle: 'IMMACULATE MEMORIES',
        quote: '“The memories? Immaculate.”'
    },
    {
        id: 'FINGER_HEART',
        emoji: '🫰',
        title: 'FINGER HEART',
        hint: 'pinch thumb + index + middle',
        bannerTitle: 'LOVE SENT 🫰',
        quote: '“Sending love to everyone who made it.”'
    },
    {
        id: 'OPEN_PALM',
        emoji: '✋',
        title: 'TALK TO MY HAND',
        hint: 'all 5 fingers open',
        bannerTitle: 'NEGATIVITY LEFT BEHIND',
        quote: '“And all the negativity? LEAVE IT HERE.”'
    }
];

document.querySelector('#app').innerHTML = `
<main class="screen" id="screen">
    <video id="webcam" autoplay playsinline muted></video>
    <canvas id="faceMaskCanvas"></canvas>
    <canvas id="handCanvas"></canvas>
    <canvas id="fxCanvas"></canvas>

    <div class="retro-overlay"></div>
    <div class="cam-flash"></div>
    <div class="lens-crack"></div>

    <div class="viewfinder-frame hidden" id="viewfinder"></div>
    <div class="corner-tr hidden" id="cornerTR"></div>
    <div class="corner-bl hidden" id="cornerBL"></div>

    <!-- ORIGINAL CAMERA TOP HUD + PRESS START 2P HEARTS -->
    <header class="cam-top-hud hidden" id="camHud">
        <div class="rec-indicator">
            <span class="rec-dot"></span> REC
        </div>
        <div class="progress-dots" id="dots"></div>
        <div class="battery">
            <span style="font-size:16px;">100%</span>
            <div class="battery-shell"><div class="battery-fill"></div></div>
        </div>
    </header>

    <div class="hud-mode hidden" id="hudMode">MODE: 2027 PREP</div>
    <div class="hud-timestamp hidden" id="hudTimestamp">DEC 31 2026  23:59:59</div>

    <!-- RETRO DIGICAM FRAME AROUND DESKTOP SCREEN -->
    <div class="camera-body hidden" id="cameraBody">
        <div class="camera-bezel"></div>
        <svg class="ribbon-bow" viewBox="0 0 120 120" aria-hidden="true">
            <defs>
                <linearGradient id="bowLoopL" x1="15%" y1="10%" x2="88%" y2="92%">
                    <stop offset="0%" stop-color="#ffe4ee"/>
                    <stop offset="32%" stop-color="#ffb3ce"/>
                    <stop offset="72%" stop-color="#ff78a8"/>
                    <stop offset="100%" stop-color="#d8437a"/>
                </linearGradient>
                <linearGradient id="bowLoopR" x1="85%" y1="10%" x2="12%" y2="92%">
                    <stop offset="0%" stop-color="#ffe4ee"/>
                    <stop offset="32%" stop-color="#ffb3ce"/>
                    <stop offset="72%" stop-color="#ff78a8"/>
                    <stop offset="100%" stop-color="#d8437a"/>
                </linearGradient>
                <linearGradient id="bowInnerShade" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stop-color="#b52d62"/>
                    <stop offset="55%" stop-color="#e4578c"/>
                    <stop offset="100%" stop-color="#ff99bd"/>
                </linearGradient>
                <linearGradient id="bowTailL" x1="70%" y1="0%" x2="18%" y2="100%">
                    <stop offset="0%" stop-color="#e04f86"/>
                    <stop offset="35%" stop-color="#ff92b9"/>
                    <stop offset="70%" stop-color="#ffd0e2"/>
                    <stop offset="100%" stop-color="#ff8ab4"/>
                </linearGradient>
                <linearGradient id="bowTailR" x1="30%" y1="0%" x2="82%" y2="100%">
                    <stop offset="0%" stop-color="#e04f86"/>
                    <stop offset="35%" stop-color="#ff92b9"/>
                    <stop offset="70%" stop-color="#ffd0e2"/>
                    <stop offset="100%" stop-color="#ff8ab4"/>
                </linearGradient>
                <radialGradient id="bowKnotGrad" cx="42%" cy="32%" r="68%">
                    <stop offset="0%" stop-color="#fff0f6"/>
                    <stop offset="40%" stop-color="#ffb6d0"/>
                    <stop offset="80%" stop-color="#f26699"/>
                    <stop offset="100%" stop-color="#be3066"/>
                </radialGradient>
                <linearGradient id="bowSheen" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#ffffff" stop-opacity="0.78"/>
                    <stop offset="60%" stop-color="#ffffff" stop-opacity="0.18"/>
                    <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
                </linearGradient>
                <filter id="bowSoftShadow" x="-15%" y="-15%" width="130%" height="135%">
                    <feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#5e0d2e" flood-opacity="0.38"/>
                </filter>
            </defs>

            <g filter="url(#bowSoftShadow)">
                <!-- Hanging satin tails with V-cut ends -->
                <path d="M53 56 C44 68, 30 85, 22 103 L38 97 L43 111 C50 93, 55 76, 59 60 Z" fill="url(#bowTailL)" stroke="#d94e82" stroke-width="0.9"/>
                <path d="M67 56 C76 68, 90 85, 98 103 L82 97 L77 111 C70 93, 65 76, 61 60 Z" fill="url(#bowTailR)" stroke="#d94e82" stroke-width="0.9"/>
                <!-- Tail sheen creases -->
                <path d="M54 61 C47 73, 38 87, 31 99" fill="none" stroke="#ffeef4" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>
                <path d="M66 61 C73 73, 82 87, 89 99" fill="none" stroke="#ffeef4" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>
                <path d="M57 62 C52 75, 45 90, 41 102" fill="none" stroke="#c8386e" stroke-width="1.2" stroke-linecap="round" opacity="0.35"/>
                <path d="M63 62 C68 75, 75 90, 79 102" fill="none" stroke="#c8386e" stroke-width="1.2" stroke-linecap="round" opacity="0.35"/>

                <!-- Inner back folds of loops for 3D depth -->
                <path d="M57 50 C40 28, 18 22, 16 38 C14 52, 34 59, 57 55 Z" fill="url(#bowInnerShade)"/>
                <path d="M63 50 C80 28, 102 22, 104 38 C106 52, 86 59, 63 55 Z" fill="url(#bowInnerShade)"/>

                <!-- Plump left & right satin loops -->
                <path d="M57 49 C46 21, 14 14, 9 36 C5 55, 29 66, 56 58 Z" fill="url(#bowLoopL)" stroke="#e05689" stroke-width="0.9"/>
                <path d="M63 49 C74 21, 106 14, 111 36 C115 55, 91 66, 64 58 Z" fill="url(#bowLoopR)" stroke="#e05689" stroke-width="0.9"/>

                <!-- Lower plump puff fold inside loops -->
                <path d="M55 54 C37 56, 17 51, 14 38 C17 55, 36 62, 56 57 Z" fill="#c7356b" opacity="0.45"/>
                <path d="M65 54 C83 56, 103 51, 106 38 C103 55, 84 62, 64 57 Z" fill="#c7356b" opacity="0.45"/>

                <!-- Glossy satin highlights on upper loop arcs -->
                <path d="M50 42 C41 25, 21 20, 15 32 C22 25, 38 29, 49 44 Z" fill="url(#bowSheen)"/>
                <path d="M70 42 C79 25, 99 20, 105 32 C98 25, 82 29, 71 44 Z" fill="url(#bowSheen)"/>

                <!-- Subtle fabric pinch pleats radiating from knot -->
                <path d="M54 50 C44 43, 33 40, 24 41" fill="none" stroke="#c8386e" stroke-width="1.4" stroke-linecap="round" opacity="0.45"/>
                <path d="M54 54 C43 52, 33 52, 23 50" fill="none" stroke="#ffeef4" stroke-width="1.5" stroke-linecap="round" opacity="0.45"/>
                <path d="M66 50 C76 43, 87 40, 96 41" fill="none" stroke="#c8386e" stroke-width="1.4" stroke-linecap="round" opacity="0.45"/>
                <path d="M66 54 C77 52, 87 52, 97 50" fill="none" stroke="#ffeef4" stroke-width="1.5" stroke-linecap="round" opacity="0.45"/>

                <!-- Puffy wrapped center knot -->
                <path d="M51 44 C51 39, 69 39, 69 44 L71 58 C71 64, 49 64, 49 58 Z" fill="url(#bowKnotGrad)" stroke="#d94d80" stroke-width="0.9"/>
                <path d="M52 46 C56 42, 64 42, 68 46" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" opacity="0.68"/>
                <path d="M51 58 C56 61, 64 61, 69 58" fill="none" stroke="#b52d62" stroke-width="1.3" stroke-linecap="round" opacity="0.45"/>
            </g>
        </svg>
        <div class="lcd-brand-label">Canon</div>
        <div class="bezel-stars">★ ★ ★</div>
        <div class="cam-controls">
            <div class="cam-shutter-top"></div>
            <div class="cam-sensor-dot"></div>
            <div class="cam-dial"></div>
            <div class="cam-mini-btn"></div>
        </div>
    </div>

    <!-- ATTACHED RIGHT-SIDE TRACKING BOX (EXACTLY AS SCREENSHOT) -->
    <aside class="side-tracking-box hidden" id="sideTrackingBox">
        <div class="side-box-label">TRACKING SYSTEM</div>
        <div class="side-box-value" id="sideTracking">ACTIVE</div>
        <div class="side-box-divider"></div>
        <div class="side-box-label">CURRENT GESTURE</div>
        <div class="side-box-value" id="sideGesture">NONE</div>
        <div class="side-box-divider"></div>
        <div class="side-box-label">SETTLED 2026</div>
        <div class="side-box-hearts" id="sideHearts"></div>
    </aside>

    <!-- SUBTLE NEXT GESTURE REMINDER -->
    <div class="next-gesture-hint hidden" id="nextGestureHint"></div>

    <!-- FACE PRIVACY MASK TOGGLE BAR -->
    <div class="face-mask-bar hidden" id="faceMaskBar" role="group" aria-label="Face privacy mask">
        <button type="button" class="face-mask-btn active" data-mask="none">FACE: OFF</button>
        <button type="button" class="face-mask-btn" data-mask="spiderman">MASK: SPIDER</button>
        <button type="button" class="face-mask-btn" data-mask="flower">MASK: FLOWER</button>
    </div>

    <!-- FLOATING GESTURE TEXT (NO DIALOG BOX, CLEARS WHEN GESTURE DROPS) -->
    <div class="gesture-banner" id="gestureBanner">
        <div class="gesture-banner-title" id="bannerTitle"></div>
        <div class="gesture-banner-quote" id="bannerQuote"></div>
    </div>

    <!-- INTRO -->
    <section class="intro" id="introScreen">
        <h1>Before we enter <span>2027</span>,<br/>let's settle a few things.</h1>
        <p>THE FINAL GESTURE - 2026</p>
        <button id="startBtn" class="btn">START RECORDING</button>
        <div id="errorMsg" style="color:#ff6b9d;margin-top:14px;font-size:16px;"></div>
    </section>

    <!-- FINAL 2027 SCREEN -->
    <section class="final-screen hidden" id="finalScreen">
        <div class="double-pinch-note" id="doublePinchNote">💖 ngl, clock it is my fav gesture of all ✨</div>
        <div class="final-welcome-tag">WELCOME TO 2027 ✨</div>
        <div class="final-quote-slide">
            <div id="wavyQuoteMount"></div>
        </div>
        <div class="final-actions">
            <button id="replayBtn" class="btn" type="button">RECORD AGAIN</button>
        </div>
    </section>
</main>
`;

const video = document.querySelector('#webcam');
const faceMaskCanvas = document.querySelector('#faceMaskCanvas');
const handCanvas = document.querySelector('#handCanvas');
const fxCanvas = document.querySelector('#fxCanvas');
const introScreen = document.querySelector('#introScreen');
const finalScreen = document.querySelector('#finalScreen');
const wavyQuoteMount = document.querySelector('#wavyQuoteMount');
const gestureBanner = document.querySelector('#gestureBanner');
const bannerTitle = document.querySelector('#bannerTitle');
const bannerQuote = document.querySelector('#bannerQuote');
const nextGestureHint = document.querySelector('#nextGestureHint');
const doublePinchNote = document.querySelector('#doublePinchNote');

const dotsEl = document.querySelector('#dots');
const sideHeartsEl = document.querySelector('#sideHearts');
const sideTrackingEl = document.querySelector('#sideTracking');
const sideGestureEl = document.querySelector('#sideGesture');

const viewfinder = document.querySelector('#viewfinder');
const cornerTR = document.querySelector('#cornerTR');
const cornerBL = document.querySelector('#cornerBL');
const camHud = document.querySelector('#camHud');
const hudMode = document.querySelector('#hudMode');
const hudTimestamp = document.querySelector('#hudTimestamp');
const cameraBody = document.querySelector('#cameraBody');
const sideTrackingBox = document.querySelector('#sideTrackingBox');
const faceMaskBar = document.querySelector('#faceMaskBar');
const faceMaskButtons = document.querySelectorAll('.face-mask-btn');

let currentIndex = 0;
let trackingStarted = false;
let cameraStream = null;
let handEffects = null;
let cameraFx = null;
let faceMask = null;
let holdFrames = 0;
const REQUIRED_HOLD_FRAMES = 16;
let completed = false;
let lastHandPos = null;
let tickClock = null;
let lastPinchDropTime = 0;
const PINCH_DROP_COOLDOWN = 900;
let lastFistCelebTime = 0;
const FIST_CELEB_COOLDOWN = 800;
let lastDoublePinchTime = 0;
const DOUBLE_PINCH_COOLDOWN = 1200;
let doublePinchNoteTimer = null;

let currentHeldGesture = null;

// Build the 7 Press Start 2P hearts in BOTH top HUD and right tracking box
CHALLENGES.forEach(() => {
    const topH = document.createElement('span');
    topH.className = 'dot';
    topH.textContent = '♥';
    dotsEl.appendChild(topH);

    const sideH = document.createElement('span');
    sideH.className = 'dot';
    sideH.textContent = '♥';
    sideHeartsEl.appendChild(sideH);
});

function markHeartDone(idx) {
    const topDot = dotsEl.children[idx];
    if (topDot) topDot.classList.add('done');
    const sideDot = sideHeartsEl.children[idx];
    if (sideDot) sideDot.classList.add('done');
}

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

function showFloatingBanner(challenge) {
    bannerTitle.textContent = challenge.bannerTitle;
    bannerQuote.textContent = challenge.quote;
    gestureBanner.classList.add('active');
}

function clearFloatingBanner() {
    gestureBanner.classList.remove('active');
}

function updateNextGestureHint() {
    if (!nextGestureHint) return;
    if (completed || currentIndex >= CHALLENGES.length) {
        nextGestureHint.classList.add('hidden');
        return;
    }
    const next = CHALLENGES[currentIndex];
    nextGestureHint.textContent = `NEXT: ${next.emoji} ${next.title} — ${next.hint}`;
}

function triggerFistCelebration() {
    if (cameraFx) cameraFx.triggerFlash();

    if (window._celebration) {
        const spots = [
            { x: -4.2, y: 2.6, color: 0xffd166, count: 44 },
            { x: 0, y: 3.1, color: 0xff4d6d, count: 52 },
            { x: 4.2, y: 2.4, color: 0x06d6a0, count: 44 },
            { x: -2.4, y: 0.9, color: 0x00e5ff, count: 38 },
            { x: 2.5, y: 1.0, color: 0xc77dff, count: 38 }
        ];
        spots.forEach((s, idx) => {
            setTimeout(() => {
                if (window._celebration) {
                    window._celebration.burst(s.x, s.y, 0, s.color, s.count);
                }
            }, idx * 80);
        });
    }

    if (handEffects) {
        handEffects.dropCrystalsAndSprinkles(lastHandPos);
        const W = fxCanvas.width;
        const H = fxCanvas.height;
        handEffects.spawnConfettiPoppers(W * 0.25, H * 0.65);
        handEffects.spawnConfettiPoppers(W * 0.75, H * 0.65);
        handEffects.spawnSparkles(W * 0.5, H * 0.42, 24, '#ffd166');
    }
}

function triggerDoublePinchCelebration() {
    if (cameraFx) {
        cameraFx.triggerFlash();
        setTimeout(() => {
            if (cameraFx) cameraFx.triggerFlash();
        }, 260);
    }

    if (window._celebration) {
        const spots = [
            { x: -5.2, y: 2.8, color: 0xffd166, count: 54 },
            { x: -2.2, y: 3.4, color: 0xff4d6d, count: 56 },
            { x: 0.4, y: 2.1, color: 0xff8c00, count: 60 },
            { x: 3.0, y: 3.2, color: 0x00e5ff, count: 56 },
            { x: 5.4, y: 2.4, color: 0xff85a2, count: 54 },
            { x: -3.6, y: 0.6, color: 0x00e5ff, count: 48 },
            { x: 0.0, y: 0.4, color: 0xffd166, count: 64 },
            { x: 3.8, y: 0.7, color: 0xff6b35, count: 50 }
        ];
        spots.forEach((s, idx) => {
            setTimeout(() => {
                if (window._celebration) {
                    window._celebration.burst(s.x, s.y, 0, s.color, s.count);
                }
            }, idx * 75);
        });
    }

    if (handEffects) {
        handEffects.dropCrystalsAndSprinkles(lastHandPos);
        const W = fxCanvas.width;
        const H = fxCanvas.height;
        handEffects.spawnConfettiPoppers(W * 0.18, H * 0.68);
        handEffects.spawnConfettiPoppers(W * 0.5, H * 0.62);
        handEffects.spawnConfettiPoppers(W * 0.82, H * 0.68);
        handEffects.spawnSparkles(W * 0.35, H * 0.36, 22, '#ffd166');
        handEffects.spawnSparkles(W * 0.65, H * 0.36, 22, '#ff8c00');
        handEffects.spawnSparkles(W * 0.5, H * 0.28, 22, '#00e5ff');
    }

    if (doublePinchNote) {
        doublePinchNote.classList.add('visible');
        if (doublePinchNoteTimer) clearTimeout(doublePinchNoteTimer);
        doublePinchNoteTimer = setTimeout(() => {
            doublePinchNote.classList.remove('visible');
        }, 3000);
    }
}

function handleFrame(data) {
    if (sideTrackingEl) {
        sideTrackingEl.textContent = data.detected ? 'ACTIVE' : 'SEARCHING';
    }
    if (sideGestureEl) {
        sideGestureEl.textContent = data.doublePinch ? 'DOUBLE PINCH' : (data.gesture || 'NONE');
    }

    if (data.detected && data.position) {
        lastHandPos = data.position;
    }

    // FINAL PAGE: Double pinch = massive Diwali celebration; single pinch = crystals/sprinkles; fist = party celebration
    if (completed) {
        const now = performance.now();
        if (data.doublePinch) {
            if (now - lastDoublePinchTime > DOUBLE_PINCH_COOLDOWN) {
                lastDoublePinchTime = now;
                triggerDoublePinchCelebration();
            }
            return;
        }
        if (
            data.detected &&
            data.gesture === 'PINCH' &&
            now - lastPinchDropTime > PINCH_DROP_COOLDOWN
        ) {
            lastPinchDropTime = now;
            if (handEffects) handEffects.dropCrystalsAndSprinkles(lastHandPos);
        } else if (
            data.detected &&
            data.gesture === 'FIST' &&
            now - lastFistCelebTime > FIST_CELEB_COOLDOWN
        ) {
            lastFistCelebTime = now;
            triggerFistCelebration();
        }
        return;
    }

    // During challenge: if user drops gesture, clear banner & effects immediately
    if (!data.detected || data.gesture === 'NONE' || data.gesture === 'INDEX' || data.gesture === 'FIST') {
        if (currentHeldGesture !== null) {
            currentHeldGesture = null;
            clearFloatingBanner();
            if (handEffects) handEffects.clearAll();
            if (cameraFx) cameraFx.clearCrack();
        }
        return;
    }

    const target = CHALLENGES[currentIndex];
    if (!target) return;

    // If user is holding a gesture that matches the current challenge
    if (data.gesture === target.id) {
        currentHeldGesture = target.id;
        holdFrames++;

        // Trigger floating text + effect as soon as they hold it
        if (holdFrames === 1) {
            showFloatingBanner(target);
            if (cameraFx) {
                cameraFx.triggerFlash();
                if (target.id === 'CHEF_KISS') cameraFx.crackLens();
            }
            if (handEffects) {
                handEffects.trigger(target.id, lastHandPos);
            }
        }

        if (holdFrames >= REQUIRED_HOLD_FRAMES) {
            markHeartDone(currentIndex);
            currentIndex++;
            holdFrames = 0;

            if (currentIndex >= CHALLENGES.length) {
                startFinalSequence();
            } else {
                currentHeldGesture = null;
                updateNextGestureHint();
            }
        }
    } else {
        // They dropped the needed gesture -> banner & effects leave automatically
        if (currentHeldGesture !== null) {
            currentHeldGesture = null;
            clearFloatingBanner();
            if (handEffects) handEffects.clearAll();
            if (cameraFx) cameraFx.clearCrack();
        }
        holdFrames = 0;
    }
}

function startFinalSequence() {
    completed = true;
    currentHeldGesture = null;
    clearFloatingBanner();
    updateNextGestureHint();
    if (handEffects) handEffects.clearAll();
    if (cameraFx) cameraFx.clearCrack();

    wavyQuoteMount.innerHTML = '';
    wavyQuoteMount.appendChild(
        makeWavyText('New year.  Same unhinged energy.   Go make it count.')
    );

    finalScreen.classList.remove('hidden');
    gsap.fromTo(finalScreen,
        { opacity: 0, scale: 0.94 },
        { opacity: 1, scale: 1, duration: 0.7, ease: 'power3.out' }
    );

    if (!window._celebration) {
        window._celebration = new FinalCelebration();
    }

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
        faceMask = new FaceMask(video, faceMaskCanvas);

        document.querySelector('#screen').classList.add('camera-on');
        introScreen.classList.add('hidden');
        viewfinder.classList.remove('hidden');
        cornerTR.classList.remove('hidden');
        cornerBL.classList.remove('hidden');
        camHud.classList.remove('hidden');
        hudMode.classList.remove('hidden');
        hudTimestamp.classList.remove('hidden');
        cameraBody.classList.remove('hidden');
        sideTrackingBox.classList.remove('hidden');
        faceMaskBar.classList.remove('hidden');
        updateNextGestureHint();
        nextGestureHint.classList.remove('hidden');

        let lastFxTime = performance.now();
        function fxLoop() {
            requestAnimationFrame(fxLoop);
            const now = performance.now();
            const delta = Math.min(50, now - lastFxTime);
            lastFxTime = now;
            if (faceMask) faceMask.update(now);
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

        await startHandTracking(video, handCanvas, handleFrame);
        trackingStarted = true;
        // Preload face detector in the background so toggling a mask feels instant
        faceMask.ensureDetector();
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

faceMaskButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        const mode = btn.dataset.mask || 'none';
        faceMaskButtons.forEach((b) => b.classList.toggle('active', b === btn));
        if (faceMask) faceMask.setMode(mode);
    });
});

window.addEventListener('beforeunload', () => {
    if (cameraStream) cameraStream.getTracks().forEach(t => t.stop());
    if (tickClock) clearInterval(tickClock);
});