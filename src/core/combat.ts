import { launch } from './boat';
import { forceUp, isUnder } from './dive';
import { hitsObstacle, hullDistance, obstacleAt } from './collide';
import { clamp, lerp, seededRandom, wrap } from './math';
import type { BoatInput, BoatState, Cause, Crate, GameEvent, ItemType, Mine, Shot, Torpedo } from './types';
import { fireGuns } from './guns';
import { ignite } from './oil';
import { damagePieces, legAt, type Piece } from './scenery';
import { hitsSupply } from './supply';
import type { World } from './world';

const DEG = Math.PI / 180;
const SUBSTEPS = 4;
/** Sinks in a row that count as a streak worth ending. */
export const STREAK = 3;

/** Everything a shot, ram or bot may aim at. */
export const canBeHit = (b: BoatState) => !b.sunk && !isUnder(b);

/** Which item a crate holds depends only on the match seed, so everyone sees the same crates. */
export function crateItem(w: World, id: number, taken: number): ItemType {
  const { items } = w.config.combat.crates;
  return items[Math.floor(seededRandom(w.seed ^ (id * 7919 + taken * 104729 + 17))() * items.length)]!;
}

/** Takes health off a boat, and sinks it at zero. `by` is -1 when nobody is to blame. */
export function hurt(w: World, b: BoatState, amount: number, by: number, cause: Cause, events: GameEvent[]): void {
  if (b.sunk || w.over || (by >= 0 && by !== b.id && !w.foe(by, b))) return;
  const at = { boat: b.id, x: b.x, z: b.z };
  if (b.safeFor > 0 || b.shield > 0) {
    events.push({ ...at, type: 'protected', y: b.y });
    return;
  }
  const dealt = Math.min(b.health, Math.round(amount));
  b.health -= dealt;
  if (by >= 0 && by !== b.id) {
    b.lastHitBy = by;
    b.lastHitAge = 0;
  }
  events.push({ ...at, type: 'hit', by, amount: dealt, cause, y: b.y });
  if (b.health > 0) return;

  // If nobody did it directly, the last enemy to do damage gets the point.
  const credit = b.lastHitBy >= 0 && b.lastHitAge <= w.config.combat.creditTime ? b.lastHitBy : -1;
  const winner = w.boats.find((o) => o.id === credit);
  b.deaths++;
  b.sunk = true;
  b.respawnIn = w.config.combat.respawn.delay;
  b.item = null;
  b.shield = 0;
  b.drifting = false;
  b.boostTime = 0;
  events.push({ ...at, type: 'sink', by: credit, cause });
  if (b.streak >= STREAK) events.push({ ...at, type: 'streakEnd', by: credit, count: b.streak });
  b.streak = 0;
  if (!winner) return;
  winner.sinks++;
  winner.streak++;
  if (w.mode === 'teams') w.teamScore[winner.team]!++;
  if (winner.streak > 1) events.push({ boat: winner.id, x: winner.x, z: winner.z, type: 'streak', count: winner.streak });
}

/** Pushes a boat away from a point, and into the air if it is on the surface. */
export function shove(b: BoatState, x: number, z: number, speed: number, lift: number, mass: number, events: GameEvent[]): void {
  if (b.sunk || b.safeFor > 0) return;
  const dx = b.x - x, dz = b.z - z, d = Math.hypot(dx, dz);
  const nx = d > 0.1 ? dx / d : Math.cos(b.heading), nz = d > 0.1 ? dz / d : -Math.sin(b.heading);
  b.vx += (nx * speed) / mass;
  b.vz += (nz * speed) / mass;
  if (!b.airborne && b.divePhase === 'surface') launch(b, lift / mass, events);
}

/** Where to point to hit a moving boat. */
export function leadPoint(fromX: number, fromZ: number, target: { x: number; z: number; vx: number; vz: number }, speed: number): { x: number; z: number; time: number } {
  let time = 0, x = target.x, z = target.z;
  for (let i = 0; i < 3; i++) {
    time = Math.hypot(x - fromX, z - fromZ) / speed;
    x = target.x + target.vx * time;
    z = target.z + target.vz * time;
  }
  return { x, z, time };
}

/** The enemy that light aim assist would pick right now. The HUD marks the same one. */
export function aimTarget(w: World, me: BoatState): { boat: BoatState; turn: number } | null {
  const c = w.config.combat.cannon;
  return pickTarget(w, me, c.range + c.muzzleForward, c.assistAngle, (o) => leadPoint(me.x, me.z, o, c.speed));
}

/** Tall ice or an oil rig that the cannon would aim up at right now, `distance` metres from the muzzle. Enemies in reach go first. */
export function aimTall(w: World, me: BoatState): { piece: Piece; turn: number; distance: number } | null {
  const c = w.config.combat.cannon;
  let best: { piece: Piece; turn: number; distance: number } | null = null;
  for (const p of w.pieces) {
    const far = w.config.breaks[p.kind]!.aimed, { o } = p;
    if (!far || p.state !== 'whole') continue;
    const size = o.kind === 'circle' ? o.r : o.hx;
    const dx = o.x - me.x, dz = o.z - me.z, d = Math.hypot(dx, dz), distance = d - size - c.muzzleForward;
    const turn = wrap(Math.atan2(dx, dz) - me.heading);
    if (distance < 0 || distance > far || Math.abs(turn) > c.assistAngle * DEG || (best && Math.abs(turn) >= Math.abs(best.turn))) continue;
    // Nothing solid in between. Shells of this kind fly over floes and boats.
    let clear = true;
    for (let s = c.muzzleForward; clear && s < d - size - 2; s += 3) {
      const x = me.x + (dx / d) * s, z = me.z + (dz / d) * s, on = obstacleAt(w.config.map, x, z, 0, 'shots');
      clear = w.groundAt(x, z) < 2 && (!on || on === o || !!w.config.breaks[on.breaks ?? '']?.ram);
    }
    if (clear) best = { piece: p, turn, distance };
  }
  return best;
}

/** The enemy closest to the bow, within a range and an angle in degrees. */
export function pickTarget(w: World, me: BoatState, range: number, angle: number, lead: (o: BoatState) => { x: number; z: number }): { boat: BoatState; turn: number } | null {
  let best: { boat: BoatState; turn: number } | null = null;
  for (const o of w.boats) {
    if (o.id === me.id || o.team === me.team || !canBeHit(o) || Math.hypot(o.x - me.x, o.z - me.z) > range) continue;
    const p = lead(o);
    const turn = wrap(Math.atan2(p.x - me.x, p.z - me.z) - me.heading);
    if (Math.abs(turn) <= angle * DEG && (!best || Math.abs(turn) < Math.abs(best.turn))) best = { boat: o, turn };
  }
  return best;
}

function fire(w: World, b: BoatState, events: GameEvent[]): void {
  const c = w.config.combat.cannon;
  b.reload = b.rapid > 0 ? w.config.combat.rapid.reload : c.reload;
  b.safeFor = 0;
  const target = aimTarget(w, b), tall = target ? null : aimTall(w, b), aim = target ?? tall;
  const heading = b.heading + (aim ? clamp(aim.turn, -c.assistTurn * DEG, c.assistTurn * DEG) : 0);
  const sin = Math.sin(heading), cos = Math.cos(heading);
  const x = b.x + Math.sin(b.heading) * c.muzzleForward;
  const z = b.z + Math.cos(b.heading) * c.muzzleForward;
  const y = b.y + c.muzzleUp;
  // A shallow arc to the target at water level, or to the water at full range. Assist
  // never aims up at boats, so jumping off a wave takes a boat over the shot. Tall things
  // are hit well above the water, from much further away.
  const distance = target ? clamp(Math.hypot(target.boat.x - x, target.boat.z - z), 2, c.range) : tall ? Math.max(2, tall.distance) : c.range;
  const goal = tall ? 5 : w.seaHeightAt(x + sin * distance, z + cos * distance) + (target ? 0.8 : 0);
  const t = distance / c.speed;
  w.shots.push({ id: w.nextId++, by: b.id, x, y, z, vx: sin * c.speed, vy: (goal - y) / t + 0.5 * c.gravity * t, vz: cos * c.speed, left: tall ? distance + 12 : c.range, damage: b.rapid > 0 ? w.config.combat.rapid.damage : c.damage });
  events.push({ boat: b.id, x, z, type: 'fire', y, heading });
  fireGuns(w, b, events);
}

/** Where a mortar shell fired now would land. The HUD and bots ask the same. */
export function mortarAim(w: World, b: BoatState): { x: number; z: number } {
  const c = w.config.combat.mortar;
  const ahead = (o: BoatState) => ({ x: o.x + o.vx * c.delay * 0.8, z: o.z + o.vz * c.delay * 0.8 });
  const t = pickTarget(w, b, c.range, c.aimAngle, (o) => o);
  return t ? ahead(t.boat) : { x: b.x + Math.sin(b.heading) * c.blind, z: b.z + Math.cos(b.heading) * c.blind };
}

function dropItem(w: World, b: BoatState, events: GameEvent[]): void {
  const sin = Math.sin(b.heading), cos = Math.cos(b.heading);
  if (b.item !== 'shield') b.safeFor = 0;
  if (b.item === 'torpedo' || b.item === 'salvo') {
    const { count, spread } = b.item === 'salvo' ? w.config.combat.salvo : { count: 1, spread: 0 };
    for (let i = 0; i < count; i++) {
      const heading = b.heading + (i - (count - 1) / 2) * spread * DEG;
      const x = b.x + Math.sin(heading) * 4.5, z = b.z + Math.cos(heading) * 4.5;
      w.torpedoes.push({ id: w.nextId++, by: b.id, x, z, heading, left: w.config.combat.torpedo.range });
      events.push({ boat: b.id, x, z, type: 'torpedoFire', heading });
    }
  } else if (b.item === 'rapid') {
    b.rapid = w.config.combat.rapid.time;
    b.reload = 0;
    events.push({ boat: b.id, x: b.x, z: b.z, type: 'rapid' });
  } else if (b.item === 'barrage') {
    const c = w.config.combat.barrage, p = mortarAim(w, b), random = seededRandom(w.seed ^ w.tick);
    for (let i = 0; i < c.count; i++) {
      // The first one is on target, the rest fall around it.
      const a = random() * 6.283, r = i ? c.scatter * Math.sqrt(random()) : 0, delay = c.delay + i * c.every;
      w.strikes.push({ id: w.nextId++, by: b.id, x: p.x + Math.sin(a) * r, z: p.z + Math.cos(a) * r, left: delay, delay, radius: c.radius, damage: c.damage, cause: 'rocket', fromX: b.x, fromZ: b.z });
    }
    events.push({ boat: b.id, x: b.x, z: b.z, type: 'barrage', toX: p.x, toZ: p.z });
  } else if (b.item === 'shield') {
    b.shield = w.config.combat.shield.time;
    events.push({ boat: b.id, x: b.x, z: b.z, type: 'shieldUp' });
  } else if (b.item === 'harpoon') {
    const c = w.config.combat.harpoon, x = b.x + sin * 4, z = b.z + cos * 4;
    const aim = pickTarget(w, b, c.range + 4, c.aimAngle, (o) => leadPoint(b.x, b.z, o, c.speed));
    const heading = b.heading + (aim?.turn ?? 0);
    w.harpoons.push({ id: w.nextId++, by: b.id, x, y: b.y + 1.2, z, heading, left: c.range });
    events.push({ boat: b.id, x, z, type: 'harpoonFire', heading });
  } else if (b.item === 'mortar') {
    const p = mortarAim(w, b), { delay, radius, damage } = w.config.combat.mortar;
    w.strikes.push({ id: w.nextId++, by: b.id, ...p, left: delay, delay, radius, damage, cause: 'mortar', fromX: b.x, fromZ: b.z });
    events.push({ boat: b.id, x: b.x, z: b.z, type: 'mortarFire', toX: p.x, toZ: p.z });
  } else if (b.item === 'shockwave') {
    const c = w.config.combat.shockwave;
    events.push({ boat: b.id, x: b.x, z: b.z, type: 'shockwave' });
    for (const o of w.boats) {
      if (o.id === b.id || o.team === b.team || o.sunk || Math.hypot(o.x - b.x, o.z - b.z) > c.radius) continue;
      forceUp(o, w.config.dive, events);
      shove(o, b.x, b.z, c.shove, c.lift, w.config.boats[o.type].mass, events);
      hurt(w, o, c.damage, b.id, 'shockwave', events);
    }
  } else {
    const m = w.config.combat.mines;
    for (let i = 0; i < m.count; i++) {
      const side = (i - (m.count - 1) / 2) * m.spacing;
      const x = b.x - sin * m.behind + cos * side, z = b.z - cos * m.behind - sin * side;
      if (w.depthAt(x, z) < 0.5 || hitsObstacle(w.config.map, x, z, 0.5, 'boats')) continue;
      w.mines.push({ id: w.nextId++, by: b.id, x, z, age: 0 });
      events.push({ boat: b.id, x, z, type: 'mineDrop' });
    }
  }
  b.item = null;
}

/** Cannon, items and crates for one boat. All of them are blocked underwater. */
export function stepWeapons(w: World, b: BoatState, input: BoatInput, dt: number, events: GameEvent[]): void {
  b.reload = Math.max(0, b.reload - dt);
  b.safeFor = Math.max(0, b.safeFor - dt);
  b.shield = Math.max(0, b.shield - dt);
  b.rapid = Math.max(0, b.rapid - dt);
  b.ramGrace = Math.max(0, b.ramGrace - dt);
  b.lastHitAge += dt;
  const pressed = input.item && !b.itemHeld;
  b.itemHeld = input.item;
  if (isUnder(b) || w.over) return;
  if (input.fire && b.reload <= 1e-6) fire(w, b, events);
  if (pressed && b.item) dropItem(w, b, events);
  if (b.item) return;
  const { reach } = w.config.combat.crates;
  for (const c of w.crates) {
    if (c.returnsIn > 0 || b.y - w.seaHeightAt(c.x, c.z) > 2.5 || hullDistance(b, c.x, c.z, w.config.handling) > reach) continue;
    b.item = c.item;
    c.returnsIn = w.config.combat.crates.returnTime / (w.timed && w.matchTime >= w.config.match.rush.at ? w.config.match.rush.crateFactor : 1);
    c.taken++;
    events.push({ boat: b.id, x: c.x, z: c.z, type: 'pickup', item: c.item });
    return;
  }
}

/** A boat that comes up under an enemy hurts it and throws it aside. */
export function surfaceStrike(w: World, b: BoatState, events: GameEvent[]): void {
  const s = w.config.combat.surfacing, h = w.config.handling;
  for (const o of w.boats) {
    if (o.id === b.id || o.team === b.team || !canBeHit(o) || o.y - b.y > 3) continue;
    const near = Math.min(...[-1, 0, 1].map((k) => hullDistance(o, b.x + Math.sin(b.heading) * h.hullOffset * k, b.z + Math.cos(b.heading) * h.hullOffset * k, h)));
    if (near > h.hullRadius + s.reach) continue;
    // The strike replaces the crash that would follow from the overlap.
    b.ramGrace = o.ramGrace = Math.max(o.ramGrace, w.config.combat.ram.grace);
    shove(o, b.x, b.z, s.shove, s.lift, w.config.boats[o.type].mass, events);
    hurt(w, o, s.damage, b.id, 'surfacing', events);
  }
}

/** The closest pair of points on the centre lines of two hulls. */
export function closest(a: BoatState, b: BoatState, reach: number): { nx: number; nz: number; d: number } {
  let best = { nx: 0, nz: 0, d: Infinity };
  const test = (p: BoatState, q: BoatState, sign: number) => {
    const sin = Math.sin(q.heading), cos = Math.cos(q.heading);
    for (const end of [-1, 0, 1]) {
      const px = p.x + Math.sin(p.heading) * reach * end, pz = p.z + Math.cos(p.heading) * reach * end;
      const along = clamp((px - q.x) * sin + (pz - q.z) * cos, -reach, reach);
      const dx = q.x + sin * along - px, dz = q.z + cos * along - pz, d = Math.hypot(dx, dz);
      if (d < best.d) best = d > 1e-3 ? { nx: (dx / d) * sign, nz: (dz / d) * sign, d } : { nx: Math.sin(a.heading), nz: Math.cos(a.heading), d };
    }
  };
  test(a, b, 1);
  test(b, a, -1);
  return best;
}

/** Boats push each other apart, and fast hits with the bow do damage. */
export function stepRams(w: World, events: GameEvent[]): void {
  const r = w.config.combat.ram, h = w.config.handling;
  for (let i = 0; i < w.boats.length; i++) {
    for (let j = i + 1; j < w.boats.length; j++) {
      const a = w.boats[i]!, b = w.boats[j]!;
      if (!canBeHit(a) || !canBeHit(b) || Math.abs(a.y - b.y) > 2 || Math.hypot(a.x - b.x, a.z - b.z) > 10) continue;
      const { nx, nz, d } = closest(a, b, h.hullOffset);
      const overlap = h.hullRadius * 2 - d;
      if (overlap <= 0) continue;

      const sa = w.config.boats[a.type], sb = w.config.boats[b.type];
      const share = sb.mass / (sa.mass + sb.mass);
      const move = Math.min(overlap, 0.6);
      a.x -= nx * move * share; a.z -= nz * move * share;
      b.x += nx * move * (1 - share); b.z += nz * move * (1 - share);

      const ownA = a.vx * nx + a.vz * nz, ownB = -(b.vx * nx + b.vz * nz);
      const closing = ownA + ownB;
      if (closing <= 0) continue;
      const push = ((1 + r.bounce) * closing) / (1 / sa.mass + 1 / sb.mass);
      a.vx -= (nx * push) / sa.mass; a.vz -= (nz * push) / sa.mass;
      b.vx += (nx * push) / sb.mass; b.vz += (nz * push) / sb.mass;
      if (closing < 3) continue;

      const bowA = Math.sin(a.heading) * nx + Math.cos(a.heading) * nz > 0.5 && ownA > closing * 0.35;
      const bowB = Math.sin(b.heading) * nx + Math.cos(b.heading) * nz < -0.5 && ownB > closing * 0.35;
      const aRams = bowA || (!bowB && ownA >= ownB);
      const rammer = aRams ? a : b, victim = aRams ? b : a;
      events.push({ boat: rammer.id, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, type: 'ram', other: victim.id, impact: closing });
      if (closing < r.minSpeed || a.ramGrace > 0 || b.ramGrace > 0) continue;
      a.ramGrace = b.ramGrace = r.grace;
      // A protected boat can neither take nor give ram damage.
      if (a.safeFor > 0 || b.safeFor > 0 || a.team === b.team) continue;
      const base = lerp(r.minDamage, r.maxDamage, clamp((closing - r.minSpeed) / (r.fullSpeed - r.minSpeed), 0, 1));
      const from = (o: BoatState) => base * w.config.boats[o.type].ramDamage;
      const back = bowA && bowB ? from(victim) : from(rammer) * r.returned;
      const dealt = from(rammer);
      hurt(w, victim, dealt, rammer.id, 'ram', events);
      hurt(w, rammer, back, victim.id, 'ram', events);
    }
  }
}

/** Harpoons in the air, ropes between boats and falling mortar shells. */
export function stepItems(w: World, dt: number, events: GameEvent[]): void {
  const { harpoon: c, mortar } = w.config.combat, h = w.config.handling;
  w.harpoons = w.harpoons.filter((s) => {
    for (let i = 0; i < SUBSTEPS; i++) {
      const step = (c.speed * dt) / SUBSTEPS;
      s.x += Math.sin(s.heading) * step;
      s.z += Math.cos(s.heading) * step;
      s.left -= step;
      const hit = w.boats.find((b) => w.foe(s.by, b) && canBeHit(b) && Math.abs(b.y + 0.8 - s.y) < 2.6 && hullDistance(b, s.x, s.z, h) < h.hullRadius + c.hitRadius);
      if (hit) {
        const safe = hit.safeFor > 0 || hit.shield > 0;
        hurt(w, hit, c.damage, s.by, 'harpoon', events);
        if (!hit.sunk && !safe) {
          w.tethers = w.tethers.filter((t) => t.to !== hit.id);
          w.tethers.push({ by: s.by, to: hit.id, left: c.hold });
          events.push({ boat: hit.id, x: hit.x, z: hit.z, type: 'harpoonHit', by: s.by });
        }
        return false;
      }
      if (s.left <= 0 || w.groundAt(s.x, s.z) > s.y || hitsObstacle(w.config.map, s.x, s.z, 0, 'shots')) {
        events.push({ boat: s.by, x: s.x, z: s.z, type: 'shotSplash' });
        return false;
      }
    }
    return true;
  });

  w.tethers = w.tethers.filter((t) => {
    const a = w.boats.find((b) => b.id === t.by), b = w.boats.find((o) => o.id === t.to);
    t.left -= dt;
    if (!a || !b || a.sunk || b.sunk) return false;
    const dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz);
    // A boost tears the rope, and it slips off a boat that dives.
    if (b.boostTime > 0 || isUnder(b) || isUnder(a)) {
      events.push({ boat: b.id, x: b.x, z: b.z, type: 'harpoonSnap', by: a.id });
      return false;
    }
    if (t.left <= 0 || d < c.release || d > c.range * 1.7) return false;
    const mass = w.config.boats[b.type].mass;
    if ((b.vx * dx + b.vz * dz) / d < c.topPull) {
      b.vx += (dx / d) * (c.pull / mass) * dt;
      b.vz += (dz / d) * (c.pull / mass) * dt;
    }
    return true;
  });

  for (const s of [...w.strikes]) {
    s.left -= dt;
    if (s.left > 1e-6) continue;
    w.strikes = w.strikes.filter((o) => o !== s);
    events.push({ boat: s.by, x: s.x, z: s.z, type: 'explode', kind: 'mortar', ...(s.cause === 'rocket' && { small: true }) });
    damagePieces(w, s.x, s.z, s.radius * 0.7, s.damage, s.by, events);
    for (const b of w.boats) {
      if (!w.foe(s.by, b) || !canBeHit(b) || Math.hypot(b.x - s.x, b.z - s.z) > s.radius) continue;
      const force = s.damage / mortar.damage;
      shove(b, s.x, s.z, mortar.shove * force, mortar.lift * force, w.config.boats[b.type].mass, events);
      hurt(w, b, s.damage, s.by, s.cause, events);
    }
  }
}

function explodeMine(w: World, m: Mine, events: GameEvent[]): void {
  const c = w.config.combat.mines;
  w.mines = w.mines.filter((o) => o !== m);
  events.push({ boat: m.by, x: m.x, z: m.z, type: 'explode', kind: 'mine' });
  damagePieces(w, m.x, m.z, c.blast, c.damage, m.by, events);
  for (const b of w.boats) {
    if (b.sunk || !w.foe(m.by, b) || b.y - w.seaHeightAt(m.x, m.z) > c.jumpHeight + 2) continue;
    if (hullDistance(b, m.x, m.z, w.config.handling) - w.config.handling.hullRadius > c.blast) continue;
    shove(b, m.x, m.z, c.shove, c.lift, w.config.boats[b.type].mass, events);
    hurt(w, b, c.damage, m.by, 'mine', events);
  }
}

export function stepProjectiles(w: World, dt: number, events: GameEvent[]): void {
  const { cannon, torpedo, mines } = w.config.combat;
  const { map, handling: h } = w.config;
  const step = dt / SUBSTEPS;

  /** Floes are flat, so a shell that is still high passes over them. */
  const stops = (s: Shot): boolean => {
    const o = obstacleAt(map, s.x, s.z, 0, 'shots');
    return !!o && !(s.y > 2.6 && o.breaks && w.config.breaks[o.breaks]!.ram);
  };

  const flies = (s: Shot): boolean => {
    for (let i = 0; i < SUBSTEPS; i++) {
      s.vy -= cannon.gravity * step;
      s.x += s.vx * step; s.y += s.vy * step; s.z += s.vz * step;
      s.left -= cannon.speed * step;
      for (const b of w.boats) {
        if (!canBeHit(b) || !w.foe(s.by, b) || s.y < b.y - 0.9 || s.y > b.y + 2.4) continue;
        if (hullDistance(b, s.x, s.z, h) > h.hullRadius + cannon.hitRadius) continue;
        hurt(w, b, s.damage, s.by, 'cannon', events);
        if (!s.lit) ignite(w, s.x, s.z, 0.6, s.by, events);
        return false;
      }
      const sea = w.seaHeightAt(s.x, s.z);
      if (w.slicks.length && !s.lit && s.y < sea + w.config.fire.shotHeight) {
        const from = w.boats.find((b) => b.id === s.by);
        if (!from || Math.hypot(from.x - s.x, from.z - s.z) > w.config.fire.shotFrom) s.lit = ignite(w, s.x, s.z, 0, s.by, events);
      }
      const mine = s.y < sea + 2.2 && w.mines.find((m) => Math.hypot(m.x - s.x, m.z - s.z) < mines.shotRadius);
      if (mine) { explodeMine(w, mine, events); return false; }
      if (w.groundAt(s.x, s.z) > s.y || stops(s) || (s.y < 4 && legAt(w, s.x, s.z))) {
        events.push({ boat: s.by, x: s.x, z: s.z, type: 'shotBlocked', y: s.y });
        damagePieces(w, s.x, s.z, 0, s.damage, s.by, events);
        return false;
      }
      // Shells skim through small crests, so waves give cover but do not eat every shot.
      if (w.overDam(s.z) && s.y < sea) return false;
      if (s.left <= 0 || s.y < sea - 1) {
        events.push({ boat: s.by, x: s.x, z: s.z, type: 'shotSplash' });
        if (!s.lit) ignite(w, s.x, s.z, 0.6, s.by, events);
        return false;
      }
    }
    return true;
  };
  w.shots = w.shots.filter(flies);

  const runs = (t: Torpedo): boolean => {
    for (let i = 0; i < SUBSTEPS; i++) {
      t.x += Math.sin(t.heading) * torpedo.speed * step;
      t.z += Math.cos(t.heading) * torpedo.speed * step;
      t.left -= torpedo.speed * step;
      const hit = w.boats.find((b) => !b.sunk && w.foe(t.by, b) && b.y - w.seaHeightAt(t.x, t.z) < torpedo.jumpHeight
        && hullDistance(b, t.x, t.z, h) < h.hullRadius + torpedo.hitRadius);
      if (hit) {
        events.push({ boat: t.by, x: t.x, z: t.z, type: 'explode', kind: 'torpedo' });
        shove(hit, t.x, t.z, torpedo.shove, torpedo.lift, w.config.boats[hit.type].mass, events);
        hurt(w, hit, torpedo.damage, t.by, 'torpedo', events);
        return false;
      }
      if (w.overDam(t.z)) return false;
      if (t.left <= 0 || w.depthAt(t.x, t.z) < torpedo.minDepth || hitsObstacle(map, t.x, t.z, 0, 'divers') || legAt(w, t.x, t.z) || hitsSupply(w, t.x, t.z)) {
        events.push({ boat: t.by, x: t.x, z: t.z, type: 'explode', kind: 'torpedo' });
        damagePieces(w, t.x, t.z, 3, torpedo.damage, t.by, events);
        return false;
      }
    }
    return true;
  };
  w.torpedoes = w.torpedoes.filter(runs);

  for (const m of [...w.mines]) {
    if (!w.mines.includes(m)) continue;
    m.age += dt;
    if (m.age > mines.life) { w.mines = w.mines.filter((o) => o !== m); continue; }
    if (m.age < mines.armTime) continue;
    const near = w.boats.some((b) => !b.sunk && w.foe(m.by, b) && b.safeFor <= 0 && b.y - w.seaHeightAt(m.x, m.z) < mines.jumpHeight
      && hullDistance(b, m.x, m.z, h) < h.hullRadius + mines.trigger);
    if (near) explodeMine(w, m, events);
  }
}

export function stepCrates(w: World, dt: number, events: GameEvent[]): void {
  // Crates of the supply ship go once, or sink.
  w.crates = w.crates.filter((c) => c.left === undefined || (c.returnsIn <= 0 && (c.left -= dt) > 0));
  for (const c of w.crates) {
    if (c.returnsIn <= 0) continue;
    c.returnsIn -= dt;
    if (c.returnsIn > 1e-6) continue;
    c.returnsIn = 0;
    c.item = crateItem(w, c.id, c.taken);
    events.push({ boat: -1, x: c.x, z: c.z, type: 'crateBack', crate: c.id });
  }
}

export function makeCrates(w: World): Crate[] {
  return w.config.map.crates.map((c, id) => ({ id, ...c, item: crateItem(w, id, 0), returnsIn: 0, taken: 0 }));
}

/** The place furthest from any living enemy. */
export function safestSpawn(w: World, id: number): { x: number; z: number; heading: number } {
  const { spawn, spawns } = w.config.map;
  const others = w.boats.filter((b) => w.foe(id, b) && !b.sunk);
  let best = spawn, room = -1;
  for (const s of spawns) {
    const near = Math.min(1e6, ...others.map((o) => Math.hypot(o.x - s.x, o.z - s.z)), ...w.mines.map((m) => Math.hypot(m.x - s.x, m.z - s.z) * 3));
    if (near > room) { room = near; best = { ...s, heading: Math.atan2(-s.x, -s.z) }; }
  }
  return best;
}
