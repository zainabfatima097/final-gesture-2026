import * as THREE from 'three';

export class FireworkScene {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.z = 14;

        this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        Object.assign(this.renderer.domElement.style, {
            position: 'fixed', inset: '0', width: '100%', height: '100%',
            pointerEvents: 'none', zIndex: '15'
        });
        document.body.appendChild(this.renderer.domElement);

        this.particles = [];
        this.active = false;
        this.clock = new THREE.Clock();

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        this.animate();
    }

    burst(x = 0, y = 0, z = 0, colorHex = 0xffd166, count = 160) {
        for (let i = 0; i < count; i++) {
            const geo = new THREE.SphereGeometry(0.07, 6, 6);
            const mat = new THREE.MeshBasicMaterial({
                color: Math.random() > 0.5 ? colorHex : 0xffffff,
                transparent: true,
                opacity: 1
            });
            const mesh = new THREE.Mesh(geo, mat);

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
                decay: Math.random() * 0.015 + 0.01
            };

            this.scene.add(mesh);
            this.particles.push(mesh);
        }
    }

    startExplosion() {
        this.active = true;
        const colors = [0xff4d6d, 0xffd166, 0x06d6a0, 0x00e5ff, 0xffffff];
        for (let i = 0; i < 12; i++) {
            setTimeout(() => {
                if (!this.active) return;
                this.burst(
                    (Math.random() - 0.5) * 10,
                    (Math.random() - 0.5) * 6 + 1,
                    0,
                    colors[Math.floor(Math.random() * colors.length)],
                    140
                );
            }, i * 280);
        }
    }

    stop() {
        this.active = false;
    }

    animate = () => {
        requestAnimationFrame(this.animate);
        const delta = Math.min(this.clock.getDelta(), 0.05);

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.position.addScaledVector(p.userData.vel, delta * 1.4);
            p.userData.vel.y -= delta * 2.5;
            p.userData.life -= p.userData.decay * 60 * delta;
            p.material.opacity = Math.max(0, p.userData.life);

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