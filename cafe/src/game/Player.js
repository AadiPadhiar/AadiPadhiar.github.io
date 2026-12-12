import { facingToward, Facing } from './sprites.js';

const PlayerState = Object.freeze({ Idle: 'idle', Walking: 'walking', Seated: 'seated' });
const WALK_SPEED = 43;

export default class Player {
  constructor(sprite) {
    this.sprite = sprite;
    this.place({ x: 176, y: 122, direction: Facing.Down });
  }

  get seated() {
    return this.state === PlayerState.Seated;
  }

  place({ x, y, direction }) {
    Object.assign(this, { x, y, direction, state: PlayerState.Idle, elapsed: 0 });
  }

  sit(seat) {
    this.place(seat);
    this.state = PlayerState.Seated;
  }

  stand(seat) {
    this.place({ x: seat.x, y: seat.standY, direction: this.direction });
  }

  stop() {
    if (!this.seated) this.state = PlayerState.Idle;
    this.elapsed = 0;
  }

  update(dt, { dx, dy }, room) {
    if (this.seated || (!dx && !dy)) {
      if (this.state === PlayerState.Walking) this.stop();
      this.elapsed += dt;
      return false;
    }
    const { x, y } = this;
    const stride = WALK_SPEED * dt / Math.hypot(dx, dy);
    const nextX = x + dx * stride;
    const nextY = y + dy * stride;
    if (room.walkable(nextX, y)) this.x = nextX;
    if (room.walkable(this.x, nextY)) this.y = nextY;
    this.direction = facingToward(dx, dy);
    const nextState = this.x === x && this.y === y ? PlayerState.Idle : PlayerState.Walking;
    this.elapsed = nextState === this.state ? this.elapsed + dt : 0;
    this.state = nextState;
    return room.isLeaving(nextX, nextY);
  }

  pose(reducedMotion) {
    const { sprite, x, y, direction } = this;
    return {
      sprite, x, y, direction,
      walking: this.state === PlayerState.Walking,
      seated: this.seated,
      elapsed: reducedMotion ? 0 : this.elapsed,
    };
  }
}
