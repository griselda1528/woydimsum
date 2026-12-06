export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Foto produk melompat ke bar keranjang, supaya jelas pesanannya masuk ke mana. */
export function flyToCart(image: HTMLImageElement | null | undefined) {
    const target = document.querySelector<HTMLElement>('[data-cart-target]');
    if (!image || !target || reducedMotion()) return;

    const size = 72;
    const from = image.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const startX = from.left + from.width / 2 - size / 2;
    const startY = from.top + from.height / 2 - size / 2;
    const dx = to.left + to.width / 2 - size / 2 - startX;
    const dy = to.top + to.height / 2 - size / 2 - startY;

    // Sumbu X dan Y dipisah supaya lintasannya melengkung.
    const outer = document.createElement('div');
    const inner = image.cloneNode() as HTMLImageElement;
    outer.setAttribute('aria-hidden', 'true');
    outer.style.cssText = `position:fixed;left:${startX}px;top:${startY}px;width:${size}px;height:${size}px;z-index:60;pointer-events:none`;
    inner.removeAttribute('class');
    inner.alt = '';
    inner.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:16px;box-shadow:0 10px 24px rgb(46 10 40 / .35)';
    outer.append(inner);
    document.body.append(outer);

    const duration = 520;
    outer.animate([{ transform: 'none' }, { transform: `translateX(${dx}px)` }], { duration, fill: 'forwards' });
    const flight = inner.animate([
        { transform: 'translateY(0) scale(1)', opacity: 1, easing: 'cubic-bezier(0.33, 1, 0.68, 1)' },
        { transform: 'translateY(-44px) scale(0.95)', opacity: 1, offset: 0.3, easing: 'cubic-bezier(0.5, 0, 0.75, 0.6)' },
        { transform: `translateY(${dy}px) scale(0.4)`, opacity: 0.6 },
    ], { duration, fill: 'forwards' });
    flight.oncancel = () => outer.remove();
    flight.onfinish = () => {
        outer.remove();
        target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
    };
}

/** Baris menyusut sampai hilang, lalu `done` dipanggil untuk benar-benar menghapusnya. */
export function collapseRow(row: HTMLElement | null, done: () => void) {
    if (!row || reducedMotion()) {
        done();
        return;
    }
    row.style.overflow = 'hidden';
    row.style.pointerEvents = 'none';
    row.animate([{ height: `${row.offsetHeight}px`, opacity: 1 }, { height: '0px', opacity: 0, paddingTop: 0, paddingBottom: 0 }], {
        duration: 200,
        easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
        fill: 'forwards',
    }).onfinish = done;
}
