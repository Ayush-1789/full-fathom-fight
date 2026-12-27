import { clamp } from '../core/math';

/**
 * Thumbstick to steering and throttle. x is right, y is down, both -1 to 1.
 * Any push except backwards is full ahead, so a thumb can steer without losing speed.
 */
export function stickInput(x: number, y: number): { steer: number; throttle: number } {
  const push = Math.min(1, Math.hypot(x, y));
  if (push < 0.18) return { steer: 0, throttle: 0 };
  const side = clamp((Math.abs(x) - 0.14) / 0.72, 0, 1);
  const back = y > 0.55 && y > Math.abs(x) * 0.9;
  return { steer: Math.sign(x) * side ** 1.25, throttle: back ? -1 : clamp(push * 1.5, 0, 1) };
}
