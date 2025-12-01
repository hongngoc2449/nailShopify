import { Component } from '@theme/component';

/**
 * A custom element that displays a header marquee with pause on hover.
 *
 * @typedef {object} Refs
 * @property {HTMLElement} wrapper - The wrapper element.
 * @property {HTMLElement} content - The content element.
 *
 * @extends Component<Refs>
 */
class HeaderMarqueeComponent extends Component {
  requiredRefs = ['wrapper', 'content'];

  connectedCallback() {
    super.connectedCallback();

    const { content } = this.refs;
    if (content.firstElementChild?.children.length === 0) return;

    // Wait for layout to calculate proper duplication
    requestAnimationFrame(() => {
      this.#duplicateContent();
      this.#setupHoverPause();
      this.#setupResizeHandler();
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('pointerenter', this.#pauseAnimation);
    this.removeEventListener('pointerleave', this.#resumeAnimation);
    window.removeEventListener('resize', this.#handleResize);
  }

  #setupHoverPause() {
    this.addEventListener('pointerenter', this.#pauseAnimation);
    this.addEventListener('pointerleave', this.#resumeAnimation);
  }

  #pauseAnimation = () => {
    // Use requestAnimationFrame to ensure smooth transition
    requestAnimationFrame(() => {
      this.setAttribute('data-paused', '');
    });
  };

  #resumeAnimation = () => {
    // Use requestAnimationFrame to ensure smooth transition
    requestAnimationFrame(() => {
      this.removeAttribute('data-paused');
    });
  };

  #setupResizeHandler() {
    this.#handleResize = () => {
      clearTimeout(this.#resizeTimeout);
      this.#resizeTimeout = setTimeout(() => {
        this.#duplicateContent();
      }, 250);
    };
    window.addEventListener('resize', this.#handleResize);
  }

  #resizeTimeout = null;
  #handleResize = null;

  #calculateNumberOfCopies() {
    const { content } = this.refs;
    const marqueeWidth = this.offsetWidth;
    const contentWidth = content.offsetWidth;

    if (contentWidth === 0) return 2; // Minimum 2 copies for seamless loop

    // Calculate how many copies we need to fill viewport + extra for seamless scrolling
    // We need at least 2 copies, and enough to cover viewport width
    const copiesNeeded = Math.max(2, Math.ceil((marqueeWidth * 2) / contentWidth) + 1);
    return copiesNeeded;
  }

  #duplicateContent() {
    const { content, wrapper } = this.refs;
    
    // Remove existing clones if any
    const existingClones = wrapper.querySelectorAll('.header-marquee__content[aria-hidden="true"]');
    existingClones.forEach(clone => clone.remove());

    // Wait for layout to ensure proper width calculation
    requestAnimationFrame(() => {
      const numberOfCopies = this.#calculateNumberOfCopies();
      
      // Create multiple copies to ensure no gaps
      for (let i = 0; i < numberOfCopies - 1; i++) {
        const clone = content.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.removeAttribute('ref');
        wrapper.appendChild(clone);
      }
      
      // Ensure animation restarts smoothly
      const animations = wrapper.getAnimations();
      if (animations.length > 0) {
        animations[0].currentTime = 0;
      }
    });
  }
}

if (!customElements.get('header-marquee-component')) {
  customElements.define('header-marquee-component', HeaderMarqueeComponent);
}

