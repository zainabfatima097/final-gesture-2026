import { FaceDetector, FilesetResolver } from '@mediapipe/tasks-vision';

const FACE_MODEL_URL =
    'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite';
const WASM_URL =
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm';

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function lerpAngle(a, b, t) {
    const diff = Math.atan2(Math.sin(b - a), Math.cos(b - a));
    return a + diff * t;
}

export class FaceMask {
    constructor(video, canvas) {
        this.video = video;
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d', { alpha: true });

        this.mode = 'none'; // 'none' | 'spiderman' | 'flower'
        this.detector = null;
        this.initPromise = null;
        this.lastVideoTime = -1;

        this.state = {
            initialized: false,
            x: 0,
            y: 0,
            w: 0,
            h: 0,
            rot: 0,
            alpha: 0
        };

        this.spiderCanvas = null;
        this.spiderLoaded = false;
        this.flowerCanvas = null;
        this.flowerLoaded = false;
        this.loadSpiderImage();
        this.loadFlowerImage();

        this.onStatusChange = null;
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    loadSpiderImage() {
        const img = new Image();
        img.src = '/spi.jpg';
        img.onload = () => {
            this.spiderCanvas = this.prepareKeyedCanvas(
                img,
                { sx: 134 / 736, sy: 338 / 1308, sw: 472 / 736, sh: 636 / 1308 },
                { clearDiff: 12, fadeEndDiff: 20, spreadDiff: 15 }
            );
            this.spiderLoaded = true;
        };
        img.onerror = (err) => {
            console.warn('Failed to load /spi.jpg:', err);
        };
    }

    loadFlowerImage() {
        const img = new Image();
        img.src = '/flower.jpg';
        img.onload = () => {
            this.flowerCanvas = this.prepareKeyedCanvas(
                img,
                { sx: 130 / 736, sy: 438 / 1308, sw: 464 / 736, sh: 432 / 1308 },
                { clearDiff: 22, fadeEndDiff: 46, spreadDiff: 34 }
            );
            this.flowerLoaded = true;
        };
        img.onerror = (err) => {
            console.warn('Failed to load /flower.jpg:', err);
        };
    }

    prepareKeyedCanvas(img, cropNorm, thresholds) {
        const sx = Math.round(img.naturalWidth * cropNorm.sx);
        const sy = Math.round(img.naturalHeight * cropNorm.sy);
        const sw = Math.round(img.naturalWidth * cropNorm.sw);
        const sh = Math.round(img.naturalHeight * cropNorm.sh);

        const off = document.createElement('canvas');
        off.width = sw;
        off.height = sh;
        const octx = off.getContext('2d');
        octx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

        // Remove only the flat outer JPEG background via edge flood-fill,
        // keeping inner whites (eyes, bows, flower center) crisp and intact.
        try {
            const imgData = octx.getImageData(0, 0, sw, sh);
            const data = imgData.data;
            const bgR = data[0];
            const bgG = data[1];
            const bgB = data[2];

            const visited = new Uint8Array(sw * sh);
            const queue = [];

            const colorDiff = (idx) => {
                const p = idx * 4;
                return (
                    Math.abs(data[p] - bgR) +
                    Math.abs(data[p + 1] - bgG) +
                    Math.abs(data[p + 2] - bgB)
                );
            };

            const enqueue = (x, y) => {
                if (x < 0 || x >= sw || y < 0 || y >= sh) return;
                const idx = y * sw + x;
                if (visited[idx]) return;
                visited[idx] = 1;
                const diff = colorDiff(idx);
                if (diff <= thresholds.fadeEndDiff) {
                    queue.push(idx);
                }
            };

            for (let x = 0; x < sw; x++) {
                enqueue(x, 0);
                enqueue(x, sh - 1);
            }
            for (let y = 0; y < sh; y++) {
                enqueue(0, y);
                enqueue(sw - 1, y);
            }

            const fadeSpan = Math.max(1, thresholds.fadeEndDiff - thresholds.clearDiff);
            let head = 0;
            while (head < queue.length) {
                const idx = queue[head++];
                const p = idx * 4;
                const diff = colorDiff(idx);

                if (diff <= thresholds.clearDiff) {
                    data[p + 3] = 0;
                } else {
                    const alpha = Math.round(((diff - thresholds.clearDiff) / fadeSpan) * 255);
                    data[p + 3] = Math.min(data[p + 3], alpha);
                }

                const x = idx % sw;
                const y = (idx - x) / sw;
                if (diff <= thresholds.spreadDiff) {
                    enqueue(x + 1, y);
                    enqueue(x - 1, y);
                    enqueue(x, y + 1);
                    enqueue(x, y - 1);
                }
            }

            octx.putImageData(imgData, 0, 0);
        } catch (err) {
            console.warn('Could not key out mask image background:', err);
        }

        return off;
    }

    resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        this.canvas.width = Math.round(window.innerWidth * dpr);
        this.canvas.height = Math.round(window.innerHeight * dpr);
        this.dpr = dpr;
    }

    async ensureDetector() {
        if (this.detector) return this.detector;
        if (this.initPromise) return this.initPromise;

        this.initPromise = (async () => {
            try {
                const vision = await FilesetResolver.forVisionTasks(WASM_URL);
                this.detector = await FaceDetector.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath: FACE_MODEL_URL,
                        delegate: 'GPU'
                    },
                    runningMode: 'VIDEO',
                    minDetectionConfidence: 0.45
                });
                return this.detector;
            } catch (err) {
                console.warn('GPU FaceDetector init failed, retrying on CPU:', err);
                try {
                    const vision = await FilesetResolver.forVisionTasks(WASM_URL);
                    this.detector = await FaceDetector.createFromOptions(vision, {
                        baseOptions: {
                            modelAssetPath: FACE_MODEL_URL,
                            delegate: 'CPU'
                        },
                        runningMode: 'VIDEO',
                        minDetectionConfidence: 0.45
                    });
                    return this.detector;
                } catch (cpuErr) {
                    console.error('FaceDetector failed to load:', cpuErr);
                    this.initPromise = null;
                    return null;
                }
            }
        })();

        return this.initPromise;
    }

    setMode(mode) {
        this.mode = mode;
        if (mode === 'none') {
            this.state.alpha = 0;
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            return;
        }
        // Kick off model initialization lazily if not ready yet
        this.ensureDetector();
    }

    mapVideoPoint(vx, vy) {
        const vw = this.video.videoWidth || 1280;
        const vh = this.video.videoHeight || 720;
        const cw = this.canvas.width;
        const ch = this.canvas.height;
        const scale = Math.max(cw / vw, ch / vh);
        const rw = vw * scale;
        const rh = vh * scale;
        const offsetX = (cw - rw) / 2;
        const offsetY = (ch - rh) / 2;

        // Mirror X to match #webcam's CSS transform: scaleX(-1)
        return {
            x: (vw - vx) * scale + offsetX,
            y: vy * scale + offsetY,
            scale
        };
    }

    update(nowMs) {
        const ctx = this.ctx;
        const cw = this.canvas.width;
        const ch = this.canvas.height;

        if (this.mode === 'none') {
            if (this.state.alpha > 0) {
                this.state.alpha = 0;
                ctx.clearRect(0, 0, cw, ch);
            }
            return;
        }

        ctx.clearRect(0, 0, cw, ch);

        if (!this.detector || this.video.readyState < 2) {
            return;
        }

        if (this.video.currentTime !== this.lastVideoTime) {
            this.lastVideoTime = this.video.currentTime;
            let result = null;
            try {
                result = this.detector.detectForVideo(this.video, nowMs);
            } catch (err) {
                console.warn('Face detection frame skipped:', err);
                return;
            }

            const detections = result?.detections || [];
            if (detections.length > 0) {
                // Pick the largest detected face (closest to camera)
                let best = detections[0];
                let bestArea = (best.boundingBox?.width || 0) * (best.boundingBox?.height || 0);
                for (let i = 1; i < detections.length; i++) {
                    const bb = detections[i].boundingBox;
                    const area = (bb?.width || 0) * (bb?.height || 0);
                    if (area > bestArea) {
                        bestArea = area;
                        best = detections[i];
                    }
                }

                const bb = best.boundingBox;
                const vw = this.video.videoWidth || 1280;
                const vh = this.video.videoHeight || 720;

                // Center gently lifted so mask covers forehead through chin cleanly
                const centerVideoX = bb.originX + bb.width * 0.5;
                const centerVideoY = bb.originY + bb.height * 0.46;
                const mapped = this.mapVideoPoint(centerVideoX, centerVideoY);

                // Reduced ~26% so mask & flower fit snugly on the face
                const targetW = bb.width * mapped.scale * 1.44 * 0.74;
                const targetH = bb.height * mapped.scale * 1.62 * 0.74;

                let targetRot = 0;
                if (best.keypoints && best.keypoints.length >= 2) {
                    const p0 = this.mapVideoPoint(best.keypoints[0].x * vw, best.keypoints[0].y * vh);
                    const p1 = this.mapVideoPoint(best.keypoints[1].x * vw, best.keypoints[1].y * vh);
                    const leftEye = p0.x < p1.x ? p0 : p1;
                    const rightEye = p0.x < p1.x ? p1 : p0;
                    targetRot = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x);
                }

                if (!this.state.initialized || this.state.alpha < 0.05) {
                    this.state.x = mapped.x;
                    this.state.y = mapped.y;
                    this.state.w = targetW;
                    this.state.h = targetH;
                    this.state.rot = targetRot;
                    this.state.initialized = true;
                } else {
                    const s = 0.28;
                    this.state.x = lerp(this.state.x, mapped.x, s);
                    this.state.y = lerp(this.state.y, mapped.y, s);
                    this.state.w = lerp(this.state.w, targetW, s);
                    this.state.h = lerp(this.state.h, targetH, s);
                    this.state.rot = lerpAngle(this.state.rot, targetRot, s);
                }
                this.state.alpha = lerp(this.state.alpha, 1, 0.35);
            } else {
                // Smoothly hide when no face is detected
                this.state.alpha = lerp(this.state.alpha, 0, 0.32);
                if (this.state.alpha < 0.02) this.state.alpha = 0;
            }
        }

        if (this.state.alpha <= 0.02) return;

        ctx.save();
        ctx.globalAlpha = Math.min(1, this.state.alpha);
        ctx.translate(this.state.x, this.state.y);
        ctx.rotate(this.state.rot);

        if (this.mode === 'spiderman') {
            this.drawSpiderMask(ctx, this.state.w, this.state.h, nowMs * 0.001);
        } else if (this.mode === 'flower') {
            this.drawFlowerMask(ctx, this.state.w, this.state.h, nowMs * 0.001);
        }

        ctx.restore();
    }

    drawSpiderMask(ctx, w, h, t) {
        if (!this.spiderLoaded || !this.spiderCanvas) return;

        const aspect = this.spiderCanvas.width / this.spiderCanvas.height;
        // ~20% larger than previous scale so the mask covers the face comfortably
        const drawH = h * 1.25;
        const drawW = drawH * aspect;
        const bobY = Math.sin(t * 2.0) * (drawH * 0.006);

        ctx.save();
        ctx.translate(0, bobY);

        // Soft ambient drop shadow behind the mask
        ctx.shadowColor = 'rgba(0, 0, 0, 0.36)';
        ctx.shadowBlur = Math.max(10, drawW * 0.08);
        ctx.shadowOffsetY = drawH * 0.03;

        // Smooth rounded egg/oval face clip (generous at upper sides so built-in bows stay visible)
        const rx = drawW * 0.52;
        const ry = drawH * 0.51;
        ctx.beginPath();
        ctx.moveTo(0, -ry);
        ctx.bezierCurveTo(rx * 0.85, -ry, rx * 1.06, -ry * 0.5, rx * 0.98, ry * 0.04);
        ctx.bezierCurveTo(rx * 0.9, ry * 0.62, rx * 0.48, ry * 1.02, 0, ry * 1.02);
        ctx.bezierCurveTo(-rx * 0.48, ry * 1.02, -rx * 0.9, ry * 0.62, -rx * 0.98, ry * 0.04);
        ctx.bezierCurveTo(-rx * 1.06, -ry * 0.5, -rx * 0.85, -ry, 0, -ry);
        ctx.closePath();
        ctx.clip();

        ctx.drawImage(this.spiderCanvas, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
    }

    drawFlowerMask(ctx, w, h, t) {
        if (!this.flowerLoaded || !this.flowerCanvas) return;

        const aspect = this.flowerCanvas.width / this.flowerCanvas.height;
        const drawW = Math.max(w, h) * 1.12;
        const drawH = drawW / aspect;

        // Gentle alive bobbing, breathing scale, and subtle sway
        const bobY = Math.sin(t * 1.8) * (drawH * 0.018);
        const breathe = 1 + Math.sin(t * 1.35) * 0.024;
        const sway = Math.sin(t * 0.72) * 0.09;

        ctx.save();
        ctx.translate(0, bobY);
        ctx.scale(breathe, breathe);
        ctx.rotate(sway);

        // Soft ambient drop shadow behind the flower
        ctx.shadowColor = 'rgba(0, 0, 0, 0.30)';
        ctx.shadowBlur = Math.max(12, drawW * 0.08);
        ctx.shadowOffsetY = drawH * 0.03;

        // Soft oval clip so no rectangular JPEG corners can ever appear
        ctx.beginPath();
        ctx.ellipse(0, 0, drawW * 0.52, drawH * 0.52, 0, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();

        ctx.drawImage(this.flowerCanvas, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
    }
}
