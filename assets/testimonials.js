class TestimonialsSlider {
  /**
   * @param {HTMLElement} root
   */
  constructor(root) {
    this.root = root;
    this.viewport = root.querySelector('.testimonials__viewport');
    this.track = root.querySelector('.testimonials__track');
    this.pages = Array.from(root.querySelectorAll('.testimonials__page'));
    this.dots = Array.from(root.querySelectorAll('.testimonials__dot'));
    this.currentIndex = 0;

    if (!this.viewport || !this.track || this.pages.length === 0) return;

    this.#ensureDots();
    this.dots = Array.from(root.querySelectorAll('.testimonials__dot'));

    this.#bindEvents();
    this.#goTo(0, true);
  }

  #ensureDots() {
    if (this.dots.length || this.pages.length === 0) return;

    const dotsWrapper = document.createElement('div');
    dotsWrapper.className = 'testimonials__dots';

    this.pages.forEach((_, i) => {
      const dot = document.createElement('span');
      dot.className = 'testimonials__dot' + (i === 0 ? ' testimonials__dot--active' : '');
      dotsWrapper.appendChild(dot);
    });

    this.root.appendChild(dotsWrapper);
  }

  #bindEvents() {
    this.dots.forEach((dot, index) => {
      dot.addEventListener('click', () => this.#goTo(index, true));
    });

    // Basic touch + mouse swipe support
    let startX = 0;
    let deltaX = 0;
    let isDragging = false;

    const onPointerDown = (clientX) => {
      isDragging = true;
      startX = clientX;
      deltaX = 0;
    };

    const onPointerMove = (clientX) => {
      if (!isDragging) return;
      deltaX = clientX - startX;
    };

    const onPointerUp = () => {
      if (!isDragging) return;
      const threshold = 50;
      if (deltaX > threshold && this.currentIndex > 0) {
        this.#goTo(this.currentIndex - 1, true);
      } else if (deltaX < -threshold && this.currentIndex < this.pages.length - 1) {
        this.#goTo(this.currentIndex + 1, true);
      }
      isDragging = false;
      startX = 0;
      deltaX = 0;
    };

    // Touch events
    this.viewport.addEventListener('touchstart', (event) => {
      const touch = event.touches[0];
      onPointerDown(touch.clientX);
    });

    this.viewport.addEventListener('touchmove', (event) => {
      const touch = event.touches[0];
      onPointerMove(touch.clientX);
    });

    this.viewport.addEventListener('touchend', onPointerUp);

    // Mouse events
    this.viewport.addEventListener('mousedown', (event) => {
      onPointerDown(event.clientX);
    });

    window.addEventListener('mousemove', (event) => {
      onPointerMove(event.clientX);
    });

    window.addEventListener('mouseup', onPointerUp);
  }

  /**
   * @param {number} index
   * @param {boolean} updateDots
   */
  #goTo(index, updateDots) {
    if (index < 0 || index >= this.pages.length) return;
    this.currentIndex = index;
    const offset = -index * 100;
    this.track.style.transform = `translateX(${offset}%)`;

    if (updateDots && this.dots.length) {
      this.dots.forEach((dot, i) => {
        dot.classList.toggle('testimonials__dot--active', i === index);
      });
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document
    .querySelectorAll('[data-testimonials-slider], [data-testimonials]')
    .forEach((el) => {
      new TestimonialsSlider(el);
    });
});


