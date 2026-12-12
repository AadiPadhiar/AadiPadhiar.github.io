import { streetProps } from '../data/street-props.js';
import { cafeFurniture } from '../data/cafe-furniture.js';
import { Facing, facingToward, loadImage } from './sprites.js';

export const Interaction = Object.freeze({
  Enter: 'Enter the café',
  Exit: 'Return to the street',
  Greet: 'Talk to the barista',
  Order: 'Order at the counter',
  Sit: 'Sit at the table',
  Stand: 'Stand up',
});

const doorX = 176;
const atDoor = (x) => Math.abs(x - doorX) <= 8;
const streetBounds = { left: 7, right: 345, bottom: 194 };
const leavesStreet = (x, y) => x < streetBounds.left || x > streetBounds.right || y > streetBounds.bottom;

function onStreet(x, y) {
  const sidewalk = (y >= 103 && y <= 125) || (y >= 177 && y <= streetBounds.bottom);
  const crosswalk = x >= 273 && x <= 287 && y >= 123 && y <= 179;
  return !leavesStreet(x, y) && (sidewalk || crosswalk);
}

function footprint({ x, y }, halfWidth, above, below) {
  return [x - halfWidth, y - above, x + halfWidth, y + below];
}

class Room {
  elapsed = 0;

  constructor(definition) {
    Object.assign(this, definition);
    this.obstacles = [
      ...this.props.flatMap(({ solid }) => solid ? [solid] : []),
      ...this.characterObstacles,
    ];
  }

  get ready() {
    return Boolean(this.backdrop.naturalWidth && this.propSheet.naturalWidth);
  }

  walkable(x, y) {
    if (!this.contains(x, y)) return false;
    const footRadius = 2;
    return !this.obstacles.some(([left, top, right, bottom]) =>
      x + footRadius > left && x - footRadius < right &&
      y + footRadius > top && y - footRadius < bottom);
  }

  interactionAt(position) {
    return this.zones.find(({ near }) => near(position))?.interaction;
  }

  layers(reducedMotion) {
    const actors = this.getActors(this.elapsed, reducedMotion).filter(({ sprite }) => sprite.naturalWidth);
    return this.propSheet.naturalWidth ? [...this.props, ...actors] : actors;
  }
}

export function createRooms(view) {
  const barista = { sprite: loadImage('sprites/characters/barista.png'), x: 161, y: 111, direction: Facing.Down };
  const cashier = { sprite: barista.sprite, x: 202, y: 80, direction: Facing.Down };
  const shopper = loadImage('sprites/characters/shopper.png');
  const baker = loadImage('sprites/characters/pedestrian.png');
  const cafeGuest = loadImage('sprites/characters/cafe-guest.png');
  const guests = [
    { sprite: shopper, x: 99, y: 121, direction: Facing.Down, offset: 1.1 },
    { sprite: cafeGuest, x: 99, y: 149, direction: Facing.Up, offset: 4.6 },
  ];
  const bakeryRoute = route(baker, { x: 272, y: 110, direction: Facing.Up }, 27, [
    [272, 126], [272, 110, 2.4], [259, 110], [259, 124], [280, 124], [280, 184],
    [232, 184, 1.2], [280, 184], [280, 126], [272, 126],
  ]);
  const shoppingRoute = route(shopper, { x: 83, y: 111, direction: Facing.Up }, 21, [
    [126, 123], [83, 123], [83, 111, 3.3], [83, 123], [42, 123, 1.8], [126, 123, 2.2],
  ]);

  const seat = { x: 253, y: 149, standY: 155, direction: Facing.Up };
  const cafe = new Room({
    id: 'cafe',
    backdrop: loadImage('backgrounds/cafe-interior.png'),
    description: 'Inside the pixel-art café, with two guests sharing the left table and a seat available on the right.',
    propSheet: loadImage('sprites/scenery/cafe-furniture.png'),
    props: cafeFurniture,
    characterObstacles: [footprint(cashier, 4, 3, 2)],
    track: view.querySelector('.cafe-music'),
    entry: { x: doorX, y: 164, direction: Facing.Up },
    register: { x: cashier.x, y: 108, direction: Facing.Up },
    seat,
    contains: (x, y) => x >= 70 && x <= 282 && y >= 57 && y <= 181,
    isLeaving: () => false,
    zones: [
      { interaction: Interaction.Sit, near: ({ x, y }) => y >= seat.y + 2 && Math.hypot(x - seat.x, y - seat.y) <= 12 },
      { interaction: Interaction.Exit, near: ({ x, y }) => atDoor(x) && y >= 173 },
      { interaction: Interaction.Order, near: ({ x, y }) => cashier.sprite.naturalWidth &&
        y >= 101 && y <= 118 && Math.abs(x - cashier.x) <= 16 },
    ],
    getActors: (time, reduce) => [
      { ...cashier, elapsed: reduce ? 0 : time },
      ...guests.map((guest) => diningPose(guest, time, reduce)),
    ],
  });

  const street = new Room({
    id: 'street',
    backdrop: loadImage('backgrounds/main-street.png'),
    description: view.querySelector('img').alt,
    propSheet: loadImage('sprites/scenery/street-props.png'),
    props: streetProps,
    characterObstacles: [footprint(barista, 3, 3, 2)],
    track: view.querySelector('.street-music'),
    start: { x: doorX, y: 122, direction: Facing.Down },
    entry: { x: doorX, y: 114, direction: Facing.Down },
    contains: onStreet,
    isLeaving: leavesStreet,
    zones: [
      { interaction: Interaction.Enter, near: ({ x, y }) => cafe.ready && atDoor(x) && y <= 110 },
      { interaction: Interaction.Greet, near: ({ x, y }) => barista.sprite.naturalWidth &&
        Math.hypot(x - barista.x, y - barista.y) <= 13 },
    ],
    faceBaristaToward: ({ x, y }) => {
      barista.direction = facingToward(x - barista.x, y - barista.y);
    },
    getActors: (time, reduce) => [
      { ...barista, elapsed: reduce ? 0 : time },
      shoppingRoute(time, reduce),
      bakeryRoute(time, reduce),
    ],
  });

  return {
    cafe, street,
    images: [cafe.backdrop, cafe.propSheet, street.backdrop, street.propSheet, barista.sprite, shopper, baker, cafeGuest],
  };
}

function diningPose(guest, time, reduce) {
  const cycle = (time + guest.offset) % 7;
  const eating = !reduce && cycle >= 5.8 && cycle < 6.8;
  return { ...guest, seated: true, eating, elapsed: reduce ? 0 : eating ? cycle - 5.8 : time };
}

function route(sprite, resting, speed, waypoints) {
  const steps = [];
  let duration = 0;
  for (let i = 1; i < waypoints.length; i++) {
    const [x, y, pause] = waypoints[i];
    const [fromX, fromY] = waypoints[i - 1];
    const dx = x - fromX;
    const dy = y - fromY;
    const direction = facingToward(dx, dy);
    const travelTime = Math.hypot(dx, dy) / speed;
    steps.push({ x: fromX, y: fromY, dx, dy, direction, duration: travelTime, walking: true });
    duration += travelTime;
    if (pause) {
      steps.push({ x, y, dx: 0, dy: 0, direction, duration: pause, walking: false });
      duration += pause;
    }
  }

  return (time, reduce) => {
    if (reduce) return { sprite, ...resting, elapsed: 0 };
    let elapsed = time % duration;
    for (const step of steps) {
      if (elapsed < step.duration) {
        const fraction = elapsed / step.duration;
        return {
          sprite, elapsed,
          x: step.x + step.dx * fraction,
          y: step.y + step.dy * fraction,
          direction: step.direction,
          walking: step.walking,
        };
      }
      elapsed -= step.duration;
    }
    return { sprite, ...resting, elapsed: 0 };
  };
}
