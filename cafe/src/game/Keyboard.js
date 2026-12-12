const movement = new Map([
  ['a', 'left'], ['arrowleft', 'left'],
  ['d', 'right'], ['arrowright', 'right'],
  ['w', 'up'], ['arrowup', 'up'],
  ['s', 'down'], ['arrowdown', 'down'],
]);

export default class Keyboard {
  pressed = new Set();

  connect(handleKey, canMove) {
    window.addEventListener('keydown', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const key = event.key.toLowerCase();
      if (handleKey(event, key) || !canMove() || !movement.has(key)) return;
      event.preventDefault();
      if (!event.repeat) this.pressed.add(key);
    });
    window.addEventListener('keyup', (event) => this.pressed.delete(event.key.toLowerCase()));
    window.addEventListener('blur', () => this.clear());
  }

  clear() {
    this.pressed.clear();
  }

  direction() {
    const held = new Set([...this.pressed].map((key) => movement.get(key)));
    return {
      dx: Number(held.has('right')) - Number(held.has('left')),
      dy: Number(held.has('down')) - Number(held.has('up')),
    };
  }
}
