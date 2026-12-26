import * as THREE from 'three';

export class FinalCelebration {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.z = 13;

        this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        Object.assign(this.renderer.domElement.style, {
            position: 'fixed',
            inset: '0',
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: '25'
        });
        document.body.appendChild(this.renderer.domElement);

        this.particles = [];
        this.active = true;
        this.clock = new THREE.Clock();
        this.spawnTimer = 0;

        this.palette = [
            0xffd166,
            0xff4d6d,
            0x06d6a0,
            0x00e5ff,
            0xffffff,
            0xff85a2,
            0xc77dff
        ];

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        for (let i = 0; i < 2; i++) {
            setTimeout(() => {
                this.burst(
                    (Math.random() - 0.5) * 8,
                    (Math.random() - 0.1) * 5 + 2,
                    0,
                    this.palette[Math.floor(Math.random() * this.palette.length)],
                    60
                );
            }, i * 250);
        }

        this.animate();
    }

    burst(x = 0, y = 2, z = 0, color = 0xffd166, count = 55) {
        for (let i = 0; i < count; i++) {
            const geo = new THREE.SphereGeometry(0.065, 4, 4);
            const mat = new THREE.MeshBasicMaterial({
                color: Math.random() > 0.25
                    ? this.palette[Math.floor(Math.random() * this.palette.length)]
                    : color,
                transparent: true,
                opacity: 1,
                blending: THREE.AdditiveBlending
            });
            const mesh = new THREE.Mesh(geo, mat);

            const angle = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const speed = Math.random() * 7.5 + 2;

            mesh.position.set(x, y, z);
            mesh.userData = {
                vel: new THREE.Vector3(
                    Math.sin(phi) * Math.cos(angle) * speed,
                    Math.cos(phi) * speed,
                    Math.sin(phi) * Math.sin(angle) * speed
                ),
                life: 1,
                decay: 0.01 + Math.random() * 0.008,
                twinkle: Math.random() * Math.PI * 2,
                twinkleSpeed: Math.random() * 9 + 5
            };

            this.scene.add(mesh);
            this.particles.push(mesh);
        }

        const coreGeo = new THREE.SphereGeometry(0.4, 10, 10);
        const coreMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending
        });
        const core = new THREE.Mesh(coreGeo, coreMat);
        core.position.set(x, y, z);
        core.userData = { life: 1, decay: 0.07, isCore: true };
        this.scene.add(core);
        this.particles.push(core);
    }

    animate = () => {
        requestAnimationFrame(this.animate);
        const delta = Math.min(this.clock.getDelta(), 0.05);

        if (this.active) {
            this.spawnTimer += delta;
            if (this.spawnTimer > 0.65) {
                this.spawnTimer = 0;
                this.burst(
                    (Math.random() - 0.5) * 12,
                    (Math.random() - 0.15) * 6 + 1.5,
                    (Math.random() - 0.5) * 3,
                    this.palette[Math.floor(Math.random() * this.palette.length)],
                    50
                );
            }
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];

            if (p.userData.isCore) {
                p.userData.life -= p.userData.decay * 60 * delta;
                p.material.opacity = Math.max(0, p.userData.life);
                const s = 1 + (1 - p.userData.life) * 3.5;
                p.scale.setScalar(s);
                if (p.userData.life <= 0) {
                    this.scene.remove(p);
                    p.geometry.dispose();
                    p.material.dispose();
                    this.particles.splice(i, 1);
                }
                continue;
            }

            p.position.addScaledVector(p.userData.vel, delta * 1.4);
            p.userData.vel.y -= delta * 2.1;
            p.userData.life -= p.userData.decay * 60 * delta;

            p.userData.twinkle += delta * p.userData.twinkleSpeed;
            const twinkleFactor = 0.55 + Math.sin(p.userData.twinkle) * 0.45;

            p.material.opacity = Math.max(0, p.userData.life * twinkleFactor);
            p.scale.setScalar(0.7 + Math.sin(p.userData.twinkle) * 0.3);

            if (p.userData.life <= 0) {
                this.scene.remove(p);
                p.geometry.dispose();
                p.material.dispose();
                this.particles.splice(i, 1);
            }
        }

        this.renderer.render(this.scene, this.camera);
    };
}