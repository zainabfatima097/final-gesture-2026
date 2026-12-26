import * as THREE from 'three';

export class FinalCelebration {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.z = 13;

        this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'high-performance' });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        Object.assign(this.renderer.domElement.style, {
            position: 'fixed', inset: '0', width: '100%', height: '100%',
            pointerEvents: 'none', zIndex: '25'
        });
        document.body.appendChild(this.renderer.domElement);

        this.particles = [];
        this.active = true;
        this.clock = new THREE.Clock();
        this.spawnTimer = 0;

        this.palette = [0xffd166, 0xff4d6d, 0x06d6a0, 0x00e5ff, 0xffffff, 0xff85a2, 0xc77dff];
        this.geo = new THREE.SphereGeometry(0.065, 4, 4);

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        this.burst(0, 2, 0, 0xffd166, 40);
        this.animate();
    }

    burst(x = 0, y = 2, z = 0, color = 0xffd166, count = 36) {
        for (let i = 0; i < count; i++) {
            const mat = new THREE.MeshBasicMaterial({
                color: Math.random() > 0.25
                    ? this.palette[Math.floor(Math.random() * this.palette.length)]
                    : color,
                transparent: true,
                opacity: 1,
                blending: THREE.AdditiveBlending
            });
            const mesh = new THREE.Mesh(this.geo, mat);

            const angle = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const speed = Math.random() * 7 + 2;

            mesh.position.set(x, y, z);
            mesh.userData = {
                vel: new THREE.Vector3(
                    Math.sin(phi) * Math.cos(angle) * speed,
                    Math.cos(phi) * speed,
                    Math.sin(phi) * Math.sin(angle) * speed
                ),
                life: 1,
                decay: 0.013 + Math.random() * 0.008,
                twinkle: Math.random() * Math.PI * 2,
                twinkleSpeed: Math.random() * 8 + 5
            };

            this.scene.add(mesh);
            this.particles.push(mesh);
        }
    }

    animate = () => {
        requestAnimationFrame(this.animate);
        const delta = Math.min(this.clock.getDelta(), 0.05);

        if (this.active) {
            this.spawnTimer += delta;
            if (this.spawnTimer > 0.85) {
                this.spawnTimer = 0;
                this.burst(
                    (Math.random() - 0.5) * 10,
                    (Math.random() - 0.15) * 5 + 1.5,
                    0,
                    this.palette[Math.floor(Math.random() * this.palette.length)],
                    32
                );
            }
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.position.addScaledVector(p.userData.vel, delta * 1.4);
            p.userData.vel.y -= delta * 2.1;
            p.userData.life -= p.userData.decay * 60 * delta;

            p.userData.twinkle += delta * p.userData.twinkleSpeed;
            const tf = 0.55 + Math.sin(p.userData.twinkle) * 0.45;
            p.material.opacity = Math.max(0, p.userData.life * tf);

            if (p.userData.life <= 0) {
                this.scene.remove(p);
                p.material.dispose();
                this.particles.splice(i, 1);
            }
        }

        this.renderer.render(this.scene, this.camera);
    };
}