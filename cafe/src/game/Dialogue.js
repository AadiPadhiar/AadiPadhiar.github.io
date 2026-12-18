const PRINT_DURATION_MS = 620;

export default class Dialogue {
  constructor(element) {
    this.element = element;
    this.speaker = element.querySelector('#street-speaker');
    this.line = element.querySelector('#street-line');
    this.menu = element.querySelector('.order-menu');
    this.links = Array.from(this.menu.querySelectorAll('a'));
    this.button = element.querySelector('form button');
    this.greeting = this.line.textContent;
    this.tick = new Audio('/assets/audio/effects/menu-tick.wav');
    this.printer = new Audio('/assets/audio/effects/receipt-print.wav');
    this.tick.volume = .32;
    this.printer.volume = .48;
    this.menu.addEventListener('click', this.submitOrder);
    this.element.addEventListener('close', this.cancelPrint);
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) this.cancelPrint();
    });
  }

  onClose(handler) {
    this.element.addEventListener('close', handler);
  }

  show(speaker, line, ordering = false) {
    this.speaker.textContent = speaker;
    this.line.textContent = line;
    this.menu.hidden = !ordering;
    this.button.querySelector('kbd').textContent = ordering ? 'Esc' : 'E';
    this.button.querySelector('span').textContent = ordering ? 'Back' : 'Continue';
    this.element.setAttribute('aria-describedby', ordering ? 'street-line order-keys' : 'street-line');
    this.element.showModal();
    if (ordering) this.links[0]?.focus();
  }

  submitOrder = (event) => {
    const link = event.target.closest('a');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (this.printTimer !== undefined) return;

    this.orderPrompt = this.line.textContent;
    this.line.textContent = 'Printing your receipt…';
    const openPage = () => window.location.assign(link.href);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.playPrinter();
      this.printTimer = window.setTimeout(openPage, PRINT_DURATION_MS);
      return;
    }

    const receipt = document.createElement('iframe');
    receipt.className = 'receipt-preview';
    receipt.inert = true;
    receipt.src = link.href;
    // Fall back to normal navigation if the preview cannot load.
    this.printTimer = window.setTimeout(openPage, 4000);
    receipt.addEventListener('load', () => {
      if (this.receipt !== receipt) return;
      window.clearTimeout(this.printTimer);
      receipt.classList.add('ready');
      this.playPrinter();
      this.printTimer = window.setTimeout(openPage, PRINT_DURATION_MS);
    }, { once: true });
    this.receipt = receipt;
    this.element.append(receipt);
  };

  playPrinter() {
    this.printer.currentTime = 0;
    this.printer.play().catch(() => {});
  }

  cancelPrint = () => {
    if (this.printTimer === undefined) return;
    window.clearTimeout(this.printTimer);
    this.printTimer = undefined;
    this.printer.pause();
    this.receipt?.remove();
    this.receipt = null;
    this.line.textContent = this.orderPrompt;
  };

  handleKey(event, key) {
    if (this.menu.hidden) {
      if (key === 'e') {
        event.preventDefault();
        if (!event.repeat) this.element.close();
      }
      return;
    }
    if (key === 'e' || key === 'enter') {
      const selected = document.activeElement;
      if (!this.links.includes(selected)) return;
      event.preventDefault();
      if (!event.repeat) selected.click();
      return;
    }

    const direction = key === 'arrowup' || key === 'w' ? -1 : key === 'arrowdown' || key === 's' ? 1 : 0;
    if (!direction || !this.links.length) return;

    event.preventDefault();
    if (this.printTimer !== undefined) return;
    const { links } = this;
    const current = links.indexOf(document.activeElement);
    const next = current < 0 ? (direction > 0 ? 0 : links.length - 1)
      : (current + direction + links.length) % links.length;
    if (next === current) return;
    links[next].focus();
    this.tick.currentTime = 0;
    this.tick.play().catch(() => {});
  }
}
