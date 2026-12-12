export default class Dialogue {
  constructor(element) {
    this.element = element;
    this.speaker = element.querySelector('#street-speaker');
    this.line = element.querySelector('#street-line');
    this.menu = element.querySelector('.order-menu');
    this.links = Array.from(this.menu.querySelectorAll('a'));
    this.button = element.querySelector('form button');
    this.greeting = this.line.textContent;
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

  handleKey(event, key) {
    if (this.menu.hidden) {
      if (key === 'e') {
        event.preventDefault();
        if (!event.repeat) this.element.close();
      }
      return;
    }
    const direction = key === 'arrowup' || key === 'w' ? -1 : key === 'arrowdown' || key === 's' ? 1 : 0;
    if (!direction || !this.links.length) return;

    event.preventDefault();
    const { links } = this;
    const current = links.indexOf(document.activeElement);
    const next = current < 0 ? (direction > 0 ? 0 : links.length - 1)
      : (current + direction + links.length) % links.length;
    links[next].focus();
  }
}
