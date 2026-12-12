import Game from './game/Game.js';
import CanvasScene from './game/CanvasScene.js';
import Dialogue from './game/Dialogue.js';
import Music from './game/Music.js';
import Player from './game/Player.js';
import { createRooms } from './game/rooms.js';
import { loadImage } from './game/sprites.js';

const view = document.querySelector('.street-preview');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const rooms = createRooms(view);
const player = new Player(loadImage('sprites/characters/player.png'));
const game = new Game({
  rooms,
  player,
  scene: new CanvasScene(view, motion),
  dialogue: new Dialogue(view.querySelector('.street-dialogue')),
  music: new Music(),
  controls: view.querySelector('.street-controls'),
});
const returnToRegister = new URLSearchParams(location.search).get('return') === 'register';
await game.start(returnToRegister);
