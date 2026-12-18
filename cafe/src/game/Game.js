import Keyboard from './Keyboard.js';
import { Interaction } from './rooms.js';

const GameState = Object.freeze({
  Explore: 'explore',
  Dialogue: 'dialogue',
  Order: 'order',
  Transition: 'transition',
});

export default class Game {
  state = GameState.Explore;
  keyboard = new Keyboard();

  constructor({ rooms, player, scene, dialogue, music, controls }) {
    Object.assign(this, { rooms, player, scene, dialogue, music, controls });
    this.moveHint = controls.querySelector('.street-move');
    this.actionButton = controls.querySelector('.street-action');
    this.actionLabel = this.actionButton.querySelector('span');
    this.room = rooms.street;
  }

  async start(returnToRegister) {
    if (!returnToRegister) this.music.select(this.room.track);
    await Promise.allSettled([this.player.sprite, ...this.rooms.images].map((sprite) => sprite.decode()));

    if (returnToRegister && this.rooms.cafe.ready && this.player.sprite.naturalWidth) {
      this.showRoom(this.rooms.cafe, this.rooms.cafe.register);
    } else {
      this.showRoom(this.rooms.street, this.rooms.street.start);
    }
    if (returnToRegister) this.music.select(this.room.track);

    if (this.player.sprite.naturalWidth) {
      this.controls.hidden = false;
      this.actionButton.addEventListener('click', () => this.interact());
      this.dialogue.onClose(() => { this.state = GameState.Explore; });
      this.keyboard.connect((event, key) => this.handleKey(event, key), () => this.state === GameState.Explore);
    }
    if (returnToRegister && this.interaction === Interaction.Order) this.interact();
    requestAnimationFrame(this.frame);
  }

  frame = (now) => {
    const dt = Math.min((now - (this.previousFrame ?? now)) / 1000, .05);
    this.previousFrame = now;
    if (this.state === GameState.Explore) this.update(dt);
    this.scene.draw(this.room, this.player);
    requestAnimationFrame(this.frame);
  };

  update(dt) {
    this.room.elapsed += dt;
    const direction = this.keyboard.direction();
    if (this.player.seated && (direction.dx || direction.dy)) this.player.stand(this.room.seat);
    if (this.player.update(dt, direction, this.room)) {
      this.say('You', 'I should check out the café. It’s the blue one.');
    }
    this.updatePrompt();
  }

  handleKey(event, key) {
    if (this.state === GameState.Dialogue || this.state === GameState.Order) {
      this.dialogue.handleKey(event, key);
      return true;
    }
    if (key !== 'e' || !this.interaction || this.state !== GameState.Explore) return false;
    event.preventDefault();
    if (!event.repeat) this.interact();
    return true;
  }

  updatePrompt() {
    let interaction = this.player.seated ? Interaction.Stand : this.room.interactionAt(this.player);
    if (interaction === Interaction.Order && !this.dialogue.links.length) interaction = undefined;
    if (this.interaction === interaction) return;
    this.interaction = interaction;
    this.moveHint.hidden = Boolean(interaction);
    this.actionButton.hidden = !interaction;
    if (interaction) this.actionLabel.textContent = interaction;
  }

  interact() {
    if (this.state !== GameState.Explore) return;
    switch (this.interaction) {
      case Interaction.Enter:
        this.changeRoom(this.rooms.cafe);
        break;
      case Interaction.Exit:
        this.changeRoom(this.rooms.street);
        break;
      case Interaction.Greet:
        this.room.faceBaristaToward(this.player);
        this.say('Barista', this.dialogue.greeting);
        break;
      case Interaction.Order:
        this.say('Barista', 'What would you like to order?', true);
        break;
      case Interaction.Sit:
        this.keyboard.clear();
        this.player.sit(this.room.seat);
        this.updatePrompt();
        break;
      case Interaction.Stand:
        this.player.stand(this.room.seat);
        this.updatePrompt();
        break;
    }
  }

  say(speaker, line, ordering = false) {
    this.state = ordering ? GameState.Order : GameState.Dialogue;
    this.keyboard.clear();
    this.player.stop();
    this.dialogue.show(speaker, line, ordering);
  }

  showRoom(room, spawn) {
    this.room = room;
    this.player.place(spawn);
    this.scene.show(room);
    this.updatePrompt();
  }

  async changeRoom(destination) {
    this.state = GameState.Transition;
    this.keyboard.clear();
    this.player.stop();
    this.music.select(destination.track);
    try {
      await this.scene.transition(() => {
        this.showRoom(destination, destination.entry);
        this.scene.draw(this.room, this.player);
      });
    } finally {
      this.state = GameState.Explore;
    }
  }
}
