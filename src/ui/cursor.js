export class CustomCursor {
  constructor(el, { onHoldComplete } = {}) {
    this.el = el;
    this.onHoldComplete = onHoldComplete;
    this.x = -100;
    this.y = -100;
    this.tx = -100;
    this.ty = -100;
    this.isHolding = false;
    this.holdProgress = 0;
    this.holdCompleted = false;
    this.isFine = window.matchMedia('(pointer: fine)').matches;

    if (!this.isFine || !this.el) return;
    this.bind();
    this.loop();
  }

  bind() {
    window.addEventListener('pointermove', (e) => {
      this.tx = e.clientX;
      this.ty = e.clientY;
      this.el.classList.add('is-active');

      const target = e.target;
      const isControl = Boolean(
        target?.closest('button, a, [role="button"], .ui-rail__pt')
      );
      const isLightSurface = Boolean(
        target?.closest('#preloader:not(.is-done), .ui-about.is-open')
      );
      this.el.classList.toggle('is-control', isControl);
      this.el.classList.toggle('is-light', isLightSurface);
    });

    window.addEventListener('pointerleave', () => {
      this.el.classList.remove('is-active');
    });

    window.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      if (e.target?.closest('button, a, #preloader:not(.is-done), .ui-about.is-open')) {
        return;
      }
      this.isHolding = true;
      this.holdCompleted = false;
    });

    window.addEventListener('pointerup', (e) => {
      if (this.isHolding && !e.target?.closest('#preloader:not(.is-done)')) {
        this.emitRipple(e.clientX, e.clientY);
      }
      this.isHolding = false;
    });
  }

  emitRipple(x, y) {
    const r = document.createElement('div');
    r.className = 'ox-ripple';
    r.style.left = `${x}px`;
    r.style.top = `${y}px`;
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 600);
  }

  loop() {
    this.x += (this.tx - this.x) * 0.22;
    this.y += (this.ty - this.y) * 0.22;
    this.el.style.transform = `translate3d(${this.x}px, ${this.y}px, 0)`;

    if (this.isHolding) {
      this.holdProgress = Math.min(1, this.holdProgress + 0.022);
      if (this.holdProgress >= 1 && !this.holdCompleted) {
        this.holdCompleted = true;
        this.emitRipple(this.x, this.y);
        if (this.onHoldComplete) this.onHoldComplete();
      }
    } else {
      this.holdProgress = Math.max(0, this.holdProgress - 0.045);
    }

    document.documentElement.style.setProperty('--ox-p', this.holdProgress.toFixed(3));
    requestAnimationFrame(() => this.loop());
  }
}
