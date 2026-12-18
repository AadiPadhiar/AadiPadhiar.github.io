export default class CanvasScene {
  constructor(view, motion) {
    this.view = view;
    this.motion = motion;
    this.canvas = view.querySelector('canvas');
    this.context = this.canvas.getContext('2d');
    this.backdrop = view.querySelector('img');
    this.fade = view.querySelector('.street-fade');
  }

  show(room) {
    // Swap in the decoded image so the browser never paints the previous room
    // while it resolves a new src on the visible image.
    this.backdrop.replaceWith(room.backdrop);
    this.backdrop = room.backdrop;
    this.backdrop.alt = room.description;
    this.view.classList.toggle('inside-cafe', room.id === 'cafe');
  }

  draw(room, player) {
    const { context, canvas } = this;
    const reduce = this.motion.matches;
    context.clearRect(0, 0, canvas.width, canvas.height);
    const layers = room.layers(reduce);
    if (player.sprite.naturalWidth) layers.push(player.pose(reduce));
    layers.sort((a, b) => (a.depth ?? a.y) - (b.depth ?? b.y));
    for (const layer of layers) {
      if (layer.source) {
        const [sx, sy, width, height] = layer.source;
        context.drawImage(room.propSheet, sx, sy, width, height, layer.x, layer.y, width, height);
      } else {
        this.drawCharacter(layer);
      }
    }
  }

  drawCharacter({ sprite, x, y, direction, walking, elapsed, seated, eating }) {
    const { context } = this;
    const row = direction + (eating ? 24 : seated ? 16 : walking ? 4 : 0);
    const frame = eating ? Math.min(5, Math.floor(elapsed * 6))
      : walking ? Math.floor(elapsed * 10) % 6 : Math.floor(elapsed * 4) % 4;
    const feetX = Math.round(x);
    const feetY = Math.round(y);
    if (!seated) {
      context.fillStyle = '#211c2445';
      context.beginPath();
      context.ellipse(feetX, feetY, 5, 2, 0, 0, Math.PI * 2);
      context.fill();
    }
    context.drawImage(sprite, frame * 16, row * 24, 16, 24, feetX - 8, feetY - 21, 16, 24);
  }

  async transition(swap) {
    if (this.motion.matches) {
      swap();
      return;
    }
    const cover = this.fade.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 140, fill: 'forwards',
    });
    try {
      await cover.finished;
      swap();
      await this.fade.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160 }).finished;
    } finally {
      cover.cancel();
    }
  }
}
