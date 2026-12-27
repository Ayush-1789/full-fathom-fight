import { describe, expect, it } from 'vitest';
import { ACTIONS, Bindings, DEFAULT_KEYS } from '../src/controllers/bindings';
import { stickInput } from '../src/controllers/stick';

const memory = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

describe('changing keys', () => {
  it('remembers a new key', () => {
    const store = memory();
    new Bindings(store).set('fire', 0, 'KeyG');
    const later = new Bindings(store);
    expect(later.keys.fire[0]).toBe('KeyG');
    expect(later.actionOf('KeyG')).toBe('fire');
    expect(later.actionOf('KeyJ')).toBeNull();
  });

  it('swaps with the action that had the key, so nothing is lost', () => {
    const b = new Bindings(memory());
    expect(b.set('fire', 0, 'KeyK')).toBe('dive');
    expect(b.keys.fire[0]).toBe('KeyK');
    expect(b.keys.dive).toEqual(['KeyJ', 'KeyX']);
    b.set('fire', 0, 'Mouse0');
    expect(b.keys.fire).toEqual(['Mouse0', 'KeyK']);
  });

  it('never gives one key to two actions', () => {
    const b = new Bindings(memory());
    for (const code of ['KeyW', 'Space', 'KeyR', 'Mouse2', 'KeyA']) for (const { id } of ACTIONS) b.set(id, 1, code);
    const used = Object.values(b.keys).flat().filter(Boolean);
    expect(new Set(used).size).toBe(used.length);
  });

  it('refuses keys the browser needs, and survives damaged storage', () => {
    const b = new Bindings(memory());
    for (const code of ['Escape', 'ControlLeft', 'AltLeft', 'MetaLeft', 'F5', '']) b.set('fire', 0, code);
    expect(b.keys).toEqual(DEFAULT_KEYS);
    const store = memory();
    store.setItem('full-fathom-fight-keys', '{"fire":[1],"dive":"x"');
    expect(new Bindings(store).keys).toEqual(DEFAULT_KEYS);
    b.set('fire', 0, 'KeyG');
    b.reset();
    expect(b.keys).toEqual(DEFAULT_KEYS);
  });
});

describe('thumbstick', () => {
  it('goes ahead while steering, and only reverses when pulled back', () => {
    expect(stickInput(0, 0)).toEqual({ steer: 0, throttle: 0 });
    expect(stickInput(0.05, -0.1)).toEqual({ steer: 0, throttle: 0 });
    expect(stickInput(0, -1)).toMatchObject({ throttle: 1 });
    expect(stickInput(1, 0)).toEqual({ steer: 1, throttle: 1 });
    expect(stickInput(-1, 0).steer).toBe(-1);
    expect(stickInput(0, 1).throttle).toBe(-1);
    // Enough steering to start a drift with the thumb at half tilt.
    expect(stickInput(0.6, -0.7).steer).toBeGreaterThan(0.25);
  });
});
