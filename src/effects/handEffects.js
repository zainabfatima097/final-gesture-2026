export class HandEffects {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
        this.particles = [];
        this.texts = [];
        this.spills = [];
        this.hearts = [];
        this.cracks = [];
        this.crystals = [];
        this.maxCrystals = 55;
        this.maxParticles = 110;
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        this.canvas.width = Math.round(window.innerWidth * dpr);
        this.canvas.height = Math.round(window.innerHeight * dpr);
    }

    clearAll() {
        this.particles = [];
        this.texts = [];
        this.spills = [];
        this.hearts = [];
        this.cracks = [];
        this.crystals = [];
    }

    toCanvas(pos) {
        if (!pos) {
            return {
                x: this.canvas.width * 0.5,
                y: this.canvas.height * 0.44
            };
        }
        const x = (1 - pos.x) * this.canvas.width;
        const y = pos.y * this.canvas.height;
        return { x, y };
    }

    trigger(gestureId, handPos, titleText) {
        const { x, y } = this.toCanvas(handPos);
        this._runEffect(gestureId, x, y, titleText);
    }

    dropCrystalsAndSprinkles(handPos) {
        const W = this.canvas.width;
        const H = this.canvas.height;
        const colors = ['#ffffff', '#ffd166', '#ff6b9d', '#ffb3c7', '#06d6a0', '#00e5ff', '#c77dff'];
        const crystalColors = ['#ffffff', '#cfefff', '#ffb3c7', '#a5f3fc', '#ffd166'];

        const roomCrystals = Math.max(0, this.maxCrystals - this.crystals.length);
        const addCrystals = Math.min(20, roomCrystals);

        for (let i = 0; i < addCrystals; i++) {
            this.crystals.push({
                x: Math.random() * W,
                y: -Math.random() * H * 0.45 - 15,
                vx: (Math.random() - 0.5) * 1.8,
                vy: Math.random() * 5 + 3.5,
                size: Math.random() * 12 + 9,
                rot: Math.random() * Math.PI * 2,
                vrot: (Math.random() - 0.5) * 0.06,
                color: crystalColors[Math.floor(Math.random() * crystalColors.length)],
                life: 1,
                decay: 0.004 + Math.random() * 0.003
            });
        }

        const roomParts = Math.max(0, this.maxParticles - this.particles.length);
        const addParts = Math.min(26, roomParts);

        for (let i = 0; i < addParts; i++) {
            this.particles.push({
                x: Math.random() * W,
                y: -Math.random() * H * 0.4 - 10,
                vx: (Math.random() - 0.5) * 2.8,
                vy: Math.random() * 4.5 + 2.5,
                gravity: 0.03,
                life: 1,
                decay: 0.006 + Math.random() * 0.005,
                size: Math.random() * 4.5 + 2.5,
                color: colors[Math.floor(Math.random() * colors.length)],
                shape: Math.random() > 0.4 ? 'sprinkle' : 'dot',
                rot: Math.random() * Math.PI * 2,
                vrot: (Math.random() - 0.5) * 0.2
            });
        }
    }

    _runEffect(gestureId, x, y, titleText) {
        switch (gestureId) {
            case 'PINCH':
                this.spawnSparkles(x, y, 18, '#ffd166');
                this.spawnRingText(x, y, '⏰ CLOCKED!', '#ffd166');
                break;
            case 'L_SIGN':
                this.spawnBigText(x, y, 'YOU LOST!', '#ff4d6d');
                this.spawnShards(x, y, 16, '#ff4d6d');
                break;
            case 'W_SIGN':
                this.spawnConfettiPoppers(x, y);
                this.spawnRingText(x, y, 'W WINNER!', '#06d6a0');
                break;
            case 'TEA_SPILL':
                this.spawnTeaSpill(x, y);
                this.spawnRingText(x, y, 'TEA SPILLED ☕', '#c97b3c');
                break;
            case 'CHEF_KISS':
                this.spawnCrack(x, y);
                this.spawnRingText(x, y, 'IMMACULATE 👌', '#ffffff');
                break;
            case 'FINGER_HEART':
                this.spawnHearts(x, y);
                this.spawnRingText(x, y, 'LOVE SENT 🫰', '#ff6b9d');
                break;
            case 'OPEN_PALM':
                this.spawnShockwave(x, y);
                this.spawnRingText(x, y, 'NEGATIVITY OUT ✋', '#00e5ff');
                break;
        }
    }

    spawnSparkles(x, y, count, color) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 7 + 2;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 2,
                life: 1,
                decay: 0.02 + Math.random() * 0.015,
                size: Math.random() * 3.5 + 2,
                color,
                shape: 'star'
            });
        }
    }

    spawnShards(x, y, count, color) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 9 + 3;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                decay: 0.022,
                size: Math.random() * 7 + 4,
                color,
                shape: 'shard',
                rot: Math.random() * Math.PI * 2,
                vrot: (Math.random() - 0.5) * 0.2
            });
        }
    }

    spawnConfettiPoppers(x, y) {
        const colors = ['#ff4d6d', '#ffd166', '#06d6a0', '#00e5ff', '#c77dff'];
        for (let i = 0; i < 36; i++) {
            const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
            const speed = Math.random() * 12 + 6;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                gravity: 0.25,
                life: 1,
                decay: 0.012,
                size: Math.random() * 6 + 3,
                color: colors[Math.floor(Math.random() * colors.length)],
                shape: 'rect',
                rot: Math.random() * Math.PI * 2,
                vrot: (Math.random() - 0.5) * 0.3
            });
        }
    }

    spawnTeaSpill(x, y) {
        for (let i = 0; i < 24; i++) {
            this.spills.push({
                x: x + (Math.random() - 0.5) * 36,
                y: y + Math.random() * 10,
                vx: (Math.random() - 0.5) * 2,
                vy: Math.random() * 4 + 2,
                gravity: 0.45,
                life: 1,
                decay: 0.01,
                size: Math.random() * 10 + 6,
                color: Math.random() > 0.4 ? '#8b4513' : '#c97b3c'
            });
        }
        this.particles.push({
            x, y: y + 110,
            vx: 0, vy: 0,
            life: 1,
            decay: 0.025,
            size: 10,
            color: '#c97b3c',
            shape: 'puddle'
        });
    }

    spawnCrack(x, y) {
        const branches = 7;
        for (let b = 0; b < branches; b++) {
            const baseAngle = (b / branches) * Math.PI * 2 + Math.random() * 0.3;
            const points = [{ x, y }];
            let curX = x, curY = y;
            let angle = baseAngle;
            const segments = 4 + Math.floor(Math.random() * 3);

            for (let s = 0; s < segments; s++) {
                const len = 24 + Math.random() * 46;
                angle += (Math.random() - 0.5) * 0.7;
                curX += Math.cos(angle) * len;
                curY += Math.sin(angle) * len;
                points.push({ x: curX, y: curY });
            }
            this.cracks.push({ points, life: 1, decay: 0.007 });
        }
    }

    spawnHearts(x, y) {
        for (let i = 0; i < 16; i++) {
            this.hearts.push({
                x: x + (Math.random() - 0.5) * 60,
                y: y + (Math.random() - 0.5) * 30,
                vx: (Math.random() - 0.5) * 2.4,
                vy: -(Math.random() * 3.6 + 1.8),
                life: 1,
                decay: 0.011 + Math.random() * 0.01,
                size: Math.random() * 14 + 10,
                rot: (Math.random() - 0.5) * 0.3
            });
        }
    }

    spawnShockwave(x, y) {
        this.particles.push({
            x, y, vx: 0, vy: 0,
            life: 1, decay: 0.028,
            size: 20,
            color: '#00e5ff',
            shape: 'shockwave'
        });
    }

    spawnRingText(x, y, text, color) {
        this.texts.push({ x, y, text, color, life: 1, decay: 0.012 });
    }

    spawnBigText(x, y, text, color) {
        this.texts.push({ x, y, text, color, life: 1.3, decay: 0.014, big: true });
    }

    drawHeart(ctx, x, y, size) {
        ctx.beginPath();
        ctx.moveTo(x, y + size * 0.3);
        ctx.bezierCurveTo(x, y, x - size * 0.5, y, x - size * 0.5, y + size * 0.3);
        ctx.bezierCurveTo(x - size * 0.5, y + size * 0.7, x, y + size, x, y + size * 1.2);
        ctx.bezierCurveTo(x, y + size, x + size * 0.5, y + size * 0.7, x + size * 0.5, y + size * 0.3);
        ctx.bezierCurveTo(x + size * 0.5, y, x, y, x, y + size * 0.3);
        ctx.closePath();
    }

    drawCrystal(ctx, x, y, size) {
        ctx.beginPath();
        ctx.moveTo(x, y - size);
        ctx.lineTo(x + size * 0.62, y);
        ctx.lineTo(x, y + size);
        ctx.lineTo(x - size * 0.62, y);
        ctx.closePath();
    }

    update() {
        const ctx = this.ctx;
        const W = this.canvas.width;
        const H = this.canvas.height;
        ctx.clearRect(0, 0, W, H);

        for (let i = this.crystals.length - 1; i >= 0; i--) {
            const c = this.crystals[i];
            c.x += c.vx;
            c.y += c.vy;
            c.rot += c.vrot;
            c.life -= c.decay;

            if (c.life <= 0 || c.y > H + 40) {
                this.crystals.splice(i, 1);
                continue;
            }

            ctx.save();
            ctx.globalAlpha = Math.min(1, c.life * 1.4);
            ctx.translate(c.x, c.y);
            ctx.rotate(c.rot);

            ctx.globalAlpha *= 0.28;
            ctx.fillStyle = c.color;
            this.drawCrystal(ctx, 0, 0, c.size * 1.45);
            ctx.fill();

            ctx.globalAlpha = Math.min(1, c.life * 1.4);
            this.drawCrystal(ctx, 0, 0, c.size);
            ctx.fill();
            ctx.restore();
            ctx.globalAlpha = 1;
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            if (p.gravity) p.vy += p.gravity;
            if (p.shape === 'rect' || p.shape === 'shard' || p.shape === 'sprinkle') {
                p.vx *= 0.985;
                p.vy *= 0.985;
                if (p.vrot) p.rot += p.vrot;
            }
            p.life -= p.decay;

            if (p.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }

            ctx.globalAlpha = Math.max(0, Math.min(1, p.life));

            if (p.shape === 'shockwave') {
                const r = p.size + (1 - p.life) * 360;
                ctx.strokeStyle = p.color;
                ctx.lineWidth = 3.5 * p.life;
                ctx.beginPath();
                ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
                ctx.stroke();
            } else if (p.shape === 'star') {
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = p.color;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(p.x - p.size * 1.7, p.y);
                ctx.lineTo(p.x + p.size * 1.7, p.y);
                ctx.moveTo(p.x, p.y - p.size * 1.7);
                ctx.lineTo(p.x, p.y + p.size * 1.7);
                ctx.stroke();
            } else if (p.shape === 'sprinkle') {
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot || 0);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size * 0.9, -p.size * 0.28, p.size * 1.8, p.size * 0.56);
                ctx.restore();
            } else if (p.shape === 'rect') {
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot || 0);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
                ctx.restore();
            } else if (p.shape === 'shard') {
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot || 0);
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.moveTo(-p.size, p.size * 0.5);
                ctx.lineTo(0, -p.size);
                ctx.lineTo(p.size, p.size * 0.5);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            } else if (p.shape === 'puddle') {
                ctx.fillStyle = p.color;
                ctx.globalAlpha = p.life * 0.5;
                ctx.beginPath();
                ctx.ellipse(p.x, p.y, 90 * (1 - p.life * 0.4), 22 * (1 - p.life * 0.4), 0, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }

        for (let i = this.spills.length - 1; i >= 0; i--) {
            const s = this.spills[i];
            s.x += s.vx;
            s.y += s.vy;
            s.vy += s.gravity;
            s.life -= s.decay;
            if (s.life <= 0 || s.y > H) {
                this.spills.splice(i, 1);
                continue;
            }
            ctx.globalAlpha = s.life;
            ctx.fillStyle = s.color;
            ctx.beginPath();
            ctx.ellipse(s.x, s.y, s.size * 0.6, s.size, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }

        for (let i = this.hearts.length - 1; i >= 0; i--) {
            const h = this.hearts[i];
            h.x += h.vx;
            h.y += h.vy;
            h.vy *= 0.99;
            h.life -= h.decay;
            if (h.life <= 0) {
                this.hearts.splice(i, 1);
                continue;
            }
            ctx.save();
            ctx.globalAlpha = h.life;
            ctx.translate(h.x, h.y);
            ctx.rotate(h.rot);
            ctx.fillStyle = '#ff6b9d';
            this.drawHeart(ctx, 0, -h.size * 0.4, h.size);
            ctx.fill();
            ctx.restore();
            ctx.globalAlpha = 1;
        }

        for (let i = this.cracks.length - 1; i >= 0; i--) {
            const c = this.cracks[i];
            c.life -= c.decay;
            if (c.life <= 0) {
                this.cracks.splice(i, 1);
                continue;
            }
            ctx.globalAlpha = Math.min(1, c.life * 1.5);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            c.points.forEach((pt, idx) => {
                if (idx === 0) ctx.moveTo(pt.x, pt.y);
                else ctx.lineTo(pt.x, pt.y);
            });
            ctx.stroke();
            ctx.globalAlpha = 1;
        }

        for (let i = this.texts.length - 1; i >= 0; i--) {
            const t = this.texts[i];
            t.y -= 0.6;
            t.life -= t.decay;
            if (t.life <= 0) {
                this.texts.splice(i, 1);
                continue;
            }
            ctx.save();
            ctx.globalAlpha = Math.min(1, t.life * 1.4);
            const fontSize = t.big ? 56 : 34;
            ctx.font = `700 ${fontSize}px "Silkscreen", "Luckiest Guy", sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillStyle = t.color;
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 4;
            ctx.strokeText(t.text, t.x, t.y);
            ctx.fillText(t.text, t.x, t.y);
            ctx.restore();
        }
    }
}