export class CameraFx {
    constructor() {
        this.cracked = false;
        this.flash = 0;
    }

    triggerFlash() {
        this.flash = 1;
    }

    crackLens() {
        this.cracked = true;
        const lensEl = document.querySelector('.lens-crack');
        if (lensEl) {
            lensEl.classList.remove('hidden');
            lensEl.classList.add('cracked');
        }
    }

    clearCrack() {
        this.cracked = false;
        const lensEl = document.querySelector('.lens-crack');
        if (lensEl) {
            lensEl.classList.remove('cracked');
            lensEl.classList.add('hidden');
        }
    }

    update(deltaMs) {
        if (this.flash > 0) {
            this.flash = Math.max(0, this.flash - deltaMs * 0.003);
            const flashEl = document.querySelector('.cam-flash');
            if (flashEl) flashEl.style.opacity = String(this.flash * 0.65);
        }
    }
}