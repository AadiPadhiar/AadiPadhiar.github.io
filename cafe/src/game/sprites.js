// Cozy Town arranges the directions in this order on every sprite sheet.
export const Facing = Object.freeze({ Down: 0, Left: 1, Right: 2, Up: 3 });

export function facingToward(dx, dy) {
  if (Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? Facing.Left : Facing.Right;
  return dy < 0 ? Facing.Up : Facing.Down;
}

export function loadImage(relativePath) {
  const image = new Image();
  image.src = new URL('../../assets/' + relativePath, import.meta.url);
  return image;
}
