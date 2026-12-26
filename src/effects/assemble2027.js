import gsap from 'gsap';

export function assemble2027(symbolEls, targetContainer) {
    const containerRect = targetContainer.getBoundingClientRect();
    const digits = ['2', '0', '2', '7'];

    // Create 4 big digit elements
    const digitEls = digits.map((d, i) => {
        const el = document.createElement('div');
        el.className = 'big-digit';
        el.textContent = d;
        el.style.position = 'absolute';
        const left = containerRect.width * (0.2 + i * 0.2);
        const top = containerRect.height * 0.42;
        el.style.left = `${left}px`;
        el.style.top = `${top}px`;
        el.style.transform = 'translate(-50%, -50%) scale(0.2)';
        el.style.opacity = '0';
        targetContainer.appendChild(el);
        return el;
    });

    // Animate each collected symbol to its digit position, then vanish as digit appears
    symbolEls.slice(0, 4).forEach((sym, i) => {
        const symRect = sym.getBoundingClientRect();
        const targetRect = digitEls[i].getBoundingClientRect();

        const dx = targetRect.left - symRect.left;
        const dy = targetRect.top - symRect.top;

        gsap.to(sym, {
            duration: 1.0,
            delay: i * 0.12,
            x: `+=${dx}`,
            y: `+=${dy}`,
            scale: 0.2,
            opacity: 0,
            ease: 'power3.inOut',
            onComplete: () => {
                gsap.to(digitEls[i], {
                    opacity: 1,
                    scale: 1,
                    duration: 0.4,
                    ease: 'back.out(2.2)'
                });
            }
        });
    });

    // Remaining 3 symbols orbit and fade
    symbolEls.slice(4).forEach((sym, i) => {
        gsap.to(sym, {
            duration: 1.1,
            delay: 0.3 + i * 0.1,
            scale: 1.5,
            opacity: 0,
            ease: 'power2.out'
        });
    });

    return digitEls;
}