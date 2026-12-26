import { HandLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import { recognizeGesture, getHandPosition } from "./gestures.js";

const MODEL_URL =
    "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

const CONNECTIONS = [
    [0,1],[1,2],[2,3],[3,4],
    [0,5],[5,6],[6,7],[7,8],
    [5,9],[9,10],[10,11],[11,12],
    [9,13],[13,14],[14,15],[15,16],
    [13,17],[17,18],[18,19],[19,20],
    [0,17]
];

export async function startHandTracking(video, canvas, onUpdate) {
    const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );

    const handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
        runningMode: "VIDEO",
        numHands: 1
    });

    const ctx = canvas.getContext("2d");
    let lastVideoTime = -1;
    let prev = performance.now();

    let swipeHistory = [];
    let lastSwipeTime = 0;
    const SWIPE_COOLDOWN = 1000;

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(window.innerWidth * dpr);
        canvas.height = Math.round(window.innerHeight * dpr);
    }
    resize();
    window.addEventListener("resize", resize);

    function getCoords(pt) {
        const vw = video.videoWidth || 1280;
        const vh = video.videoHeight || 720;
        const sw = canvas.width;
        const sh = canvas.height;
        const scale = Math.max(sw / vw, sh / vh);
        const rw = vw * scale;
        const rh = vh * scale;
        return {
            x: pt.x * rw + (sw - rw) / 2,
            y: pt.y * rh + (sh - rh) / 2
        };
    }

    function drawHand(landmarks) {
        ctx.strokeStyle = "#ffb3c7";
        ctx.lineWidth = 2.5;
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#ff6b9d";

        CONNECTIONS.forEach(([s, e]) => {
            const a = getCoords(landmarks[s]);
            const b = getCoords(landmarks[e]);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
        });

        landmarks.forEach((pt, i) => {
            const p = getCoords(pt);
            ctx.beginPath();
            ctx.arc(p.x, p.y, i === 8 ? 7 : 4, 0, Math.PI * 2);
            ctx.fillStyle = i === 8 ? "#ffffff" : "#ffb3c7";
            ctx.fill();
        });
        ctx.shadowBlur = 0;
    }

    function detectSwipe(palmX, palmY, now) {
        swipeHistory.push({ x: palmX, y: palmY, time: now });
        swipeHistory = swipeHistory.filter(pt => now - pt.time < 240);

        if (swipeHistory.length < 3) return null;
        if (now - lastSwipeTime < SWIPE_COOLDOWN) return null;

        const oldest = swipeHistory[0];
        const newest = swipeHistory[swipeHistory.length - 1];

        const dx = newest.x - oldest.x;
        const dy = Math.abs(newest.y - oldest.y);

        if (Math.abs(dx) > 0.10 && dy < 0.14) {
            lastSwipeTime = now;
            swipeHistory = [];
            return dx > 0 ? "SWIPE_RIGHT" : "SWIPE_LEFT";
        }
        return null;
    }

    function loop() {
        if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
            lastVideoTime = video.currentTime;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const res = handLandmarker.detectForVideo(video, performance.now());
            const hands = res.landmarks || [];
            const now = performance.now();
            const fps = Math.round(1000 / Math.max(now - prev, 1));
            prev = now;

            if (hands.length > 0) {
                const hand = hands[0];
                drawHand(hand);
                const pos = getHandPosition(hand);
                const swipe = detectSwipe(pos.x, pos.y, now);

                onUpdate({
                    detected: true,
                    gesture: recognizeGesture(hand),
                    position: pos,
                    swipe,
                    fps
                });
            } else {
                swipeHistory = [];
                onUpdate({ detected: false, gesture: "NONE", position: null, swipe: null, fps });
            }
        }
        requestAnimationFrame(loop);
    }
    loop();

    return handLandmarker;
}