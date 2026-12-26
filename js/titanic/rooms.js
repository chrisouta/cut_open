// Deck plans. Each room paints its walls, floor and light, brings in furniture, and puts people to work.
import * as THREE from 'three';
import { put, slab, one, B, timber } from '../kit.js';
import { C } from '../props.js';
import { person, filling, settle, posOf } from '../people.js';
import { Y, BULK, hb, rnd, rr, pick, lerp, lightRoom, fireGlow, clamp } from './form.js';
import { CASE, STAIR, STAIR2, LIFT } from './ship.js';

const PI = Math.PI, H = PI / 2;
import { rooms, Room as Plan } from '../plan.js';
import { ENGCASE } from './ship.js';
import { setZone } from '../kit.js';
export const DECKS = [
  { id: 'boat', y: Y.boat, top: Y.roof + 1, name: 'Boat deck' }, { id: 'A', y: Y.A, top: Y.boat, name: 'A deck' }, { id: 'B', y: Y.B, top: Y.A, name: 'B deck' },
  { id: 'C', y: Y.C, top: Y.B, name: 'C deck' }, { id: 'D', y: Y.D, top: Y.C, name: 'D deck' }, { id: 'E', y: Y.E, top: Y.D, name: 'E deck' },
  { id: 'F', y: Y.F, top: Y.E, name: 'F deck' }, { id: 'G', y: Y.G, top: Y.F, name: 'G deck' }, { id: 'orlop', y: Y.orlop, top: Y.G, name: 'Orlop deck' }, { id: 'tank', y: Y.tank, top: Y.orlop, name: 'Tank top' }];
const NEXT = { tank: Y.lorlop, lorlop: Y.orlop, orlop: Y.G, G: Y.F, F: Y.E, E: Y.D, D: Y.C, C: Y.B, B: Y.A, A: Y.boat, boat: Y.roof };
const fill = { first: [], second: [], third: [], crew: [] };

// finishes: [pattern, colour, colour]
const F = {
  carpetRed: [7, '#7a2430', '#c39a5a'], carpetBlue: [7, '#2c4a68', '#b9a777'], carpetGreen: [7, '#355a48', '#c4b27c'], carpetRose: [7, '#9a5560', '#e0c9a5'],
  lino: [8, '#8c2f2b', '#345a7a'], linoG: [8, '#5d7a68', '#d8d0b8'], tile: [2, '#e9e5da', '#3a3f44'], tileB: [2, '#dfe6e6', '#5f8fa0'], tileR: [2, '#d9cdb8', '#9a4a3a'], tileG: [2, '#e6e2d4', '#4a7a62'],
  plank: [1, '#a37b4c', '#7d5a34'], deal: [1, '#b9905c', '#8f6b40'], parquet: [12, '#9c6a3c', '#6f4626'], steel: [10, '#565c5e', '#33383a'], litho: [0, '#8a4a3a', '#8a4a3a'], lithoG: [0, '#6d7a70', '#6d7a70'] };
const W = {
  oak: [3, '#8f6138', '#b07c49'], oakD: [3, '#5e3922', '#7d5233'], mahog: [3, '#6a3320', '#8b4a30'], white: [3, '#ded8c8', '#f3efe4'], green: [3, '#6f8a74', '#9db39c'], blue: [3, '#9fb4bd', '#c9d6d8'],
  papR: [4, '#c98f86', '#dbb0a4'], papB: [4, '#9fb6c4', '#c0d0d6'], papG: [4, '#a8b896', '#c5cfb2'], papY: [4, '#dcc48e', '#ead9ae'], papV: [4, '#b8a4c0', '#cfc0d4'],
  crew: [11, '#e4dfcf', '#8a9a88'], crewB: [11, '#e4dfcf', '#7f939e'], third: [11, '#eeeadd', '#b98d5c'], steel: [5, '#8b9293', '#565d60'], steelW: [5, '#c9c7bb', '#8f908a'], dark: [5, '#4a4f51', '#2b2f31'], tile: [6, '#e8ebe6', '#7fa9ad'], turk: [6, '#3f8c94', '#c79a4a'], cork: [0, '#b5a07c', '#b5a07c'], wood: [1, '#a8814f', '#7f5f38'] };
const BARE = new Set([W.crew, W.crewB, W.third, W.steel, W.steelW, W.dark]);
const WARM = [255, 214, 158], GOLD = [255, 200, 128], COOL = [232, 232, 215], DIM = [190, 160, 120], WORK = [250, 226, 186], ENG = [225, 205, 168], BOIL = [118, 100, 84];

class Room {
  constructor(deck, x0, x1, z0, z1, name, o = {}) {
    Object.assign(this, { deck, x0, x1, z0, z1, name, o });
    this.y = o.y ?? Y[deck]; this.h = o.h ?? NEXT[deck] - this.y - .18; this.t = this.y + .035; this.cx = (x0 + x1) / 2; this.cz = (z0 + z1) / 2;
    const { y, h } = this, fl = o.floor === null ? null : o.floor || F.plank, w = o.wall, zone = z1 - z0 > 9 || (z0 < 5 && z1 > -5) ? 'M' : undefined, so = { zone };
    this.zone = zone;
    if (fl) slab(x0, y, z0, x1, y + .035, z1, ...fl, .85, so);
    if (o.ceil !== null) slab(x0, y + h - .05, z0, x1, y + h, z1, 0, o.ceil || '#e9e4d6', o.ceil || '#e9e4d6', .9, so);
    if (w) { const s = o.sides ?? 'NSEW', T = .06;
      if (s.includes('N')) slab(x0, y, z0, x1, y + h, z0 + T, ...w, .85, so); if (s.includes('S')) slab(x0, y, z1 - T, x1, y + h, z1, ...w, .85, so);
      if (s.includes('W')) slab(x0, y, z0, x0 + T, y + h, z1, ...w, .85, so); if (s.includes('E')) slab(x1 - T, y, z0, x1, y + h, z1, ...w, .85, so); }
    lightRoom(x0, x1, y, y + h, o.light || WARM, o.k ?? .78, o.lamps !== false);
    rooms.push(this); this.L = x1 - x0; this.D = z1 - z0;
    // crew, third class and store rooms had no ceilings: beams, frames, pipes and wiring are in plain sight
    if (o.dress !== false && w && BARE.has(w) && h > 1.8 && this.D > 2.2 && this.L > 1.6) { const n = this.name; this.name = ''; Plan.prototype.dress.call(this, w); this.name = n; }
    if (o.lampAt !== null) { const n = Math.max(1, Math.round((x1 - x0) / 4)), nz = Math.max(1, Math.round((z1 - z0) / 5)); for (let i = 0; i < n; i++) for (let j = 0; j < nz; j++) this.hang(o.lampAt || 'ceil', lerp(x0, x1, (i + .5) / n), lerp(z0, z1, (j + .5) / nz)); }
  }
  ok(x, z, m = .5) { return Math.abs(z) < hb(x, this.y) - m; }
  put(n, x, z, ry = 0, tint = null, s = 1, dy = 0) { if (this.ok(x, z)) put(n, x, this.t + dy, z, ry, tint, s, { zone: this.zone }); return this; }
  hang(n, x, z) { if (this.ok(x, z)) put(n, x, this.y + this.h - .05, z, 0, null, 1, { zone: this.zone }); }
  back(n, x, h = 0, tint = null, dz = .3, s = 1) { return this.put(n, x, this.z0 + .06 + dz, 0, tint, s, h); }   // against the far wall
  p(role, x, z, o = {}) { if (!this.ok(x, z, .3)) return null; if (o.to) { const [tx, tz] = o.to; if (!this.ok(tx, tz, .3)) return null; o = { ...o, to: [tx, this.t, tz] }; }
    if (!o.hat && this.deck !== 'boat' && (role === 'gent' || role === 'gent2' ? rnd() < .93 : role === 'man3' && rnd() < .55)) o = { ...o, hat: 'none' };   // hats off indoors
    return person(role, x, this.t + (o.dy || 0), z, { where: this.name, ...o }); }
  walk(role, x0, z0, x1, z1, o = {}) { return this.p(role, x0, z0, { act: 'walk', to: [x1, z1], ...o }); }
  sit(role, chair, x, z, ry, tint, o = {}, s = 1) { this.put(chair, x, z, ry, tint, s); return this.p(role, x, z, { act: 'sit', yaw: ry, ...o }); }
}
const R = (...a) => new Room(...a);
const UP = ['#7a2b30', '#2f4f6b', '#3c6650', '#a8763c', '#6b4a78', '#b7a27a', '#8a4a3a'];

// ---------- cabins ----------
// a row of cabins between x0 and x1; back wall at zb, open toward f (+1 = starboard)
function cabins(deck, x0, x1, zb, depth, f, cls, wide, label) {
  const n = Math.max(1, Math.round((x1 - x0) / wide)), w = (x1 - x0) / n, y = Y[deck], h = NEXT[deck] - y - .18;
  const z0 = f > 0 ? zb : zb - depth, z1 = f > 0 ? zb + depth : zb;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * w, b = a + w, mid = (a + b) / 2;
    if (hb(mid, y) - (f > 0 && zb > 0 || f < 0 && zb < 0 ? Math.abs(zb) : 0) < 1.6) continue;
    const st = cls === 'first' ? { floor: pick([F.carpetRed, F.carpetBlue, F.carpetGreen, F.carpetRose]), wall: pick([W.white, W.white, W.papR, W.papB, W.papG, W.papY, W.papV, W.oak, W.mahog, W.green, W.blue]), light: WARM }
      : cls === 'second' ? { floor: pick([F.linoG, F.carpetGreen, F.carpetBlue]), wall: W.white, light: WARM, k: .7 } : { floor: F.deal, wall: W.third, light: DIM, k: .72 };
    const rm = R(deck, a, b, z0, z1, label || { first: 'First-class cabin', second: 'Second-class cabin', third: 'Third-class cabin' }[cls], { ...st, lampAt: cls === 'third' ? 'bulb' : 'ceil', cabin: 1 });
    const q = (n, dx, dz, ry = 0, t = null, s = 1, dy = 0) => rm.put(n, a + dx, zb + f * dz, ry + (f < 0 ? PI : 0), t, s, dy);
    const who = (r, dx, dz, o = {}) => rm.p(r, a + dx, zb + f * dz, { ...o, yaw: o.yaw == null ? undefined : o.yaw + (f < 0 ? PI : 0), to: o.to ? [a + o.to[0], zb + f * o.to[1]] : undefined });
    const t = pick(UP), m = rnd() < .5; const X = v => m ? w - v : v, A = v => m ? -v : v;
    if (cls === 'first') {
      if (rnd() < .28) q('bedpost', X(1.25), .95, m ? PI : 0, t); else q('bed1', X(1.15), .65, m ? PI : 0, t);
      q(pick(['dresser', 'washstand', 'fireplace']), X(w - .75), .32); q('pic', X(1.2), .05, 0, pick(['#8fb0c4', '#c9b27a', '#a8b89a']), 1, 1.45);
      q('wardrobe', X(w - .38), 1.75, A(-H)); q(rnd() < .6 ? 'sofa' : 'desk', X(.5), 2.9, A(H), t); q('armchair', X(w - .7), 3.0, A(-H - .4), t); q('sidetable', X(w - 1.5), 2.6); q('lamp', X(w - 1.5), 2.6, 0, null, 1, .71);
      if (rnd() < .6) q('trunk', X(1.7), 1.9, rr(-.3, .3), pick(['#6d4a2a', '#3a4a3c', '#4a2f24'])); if (rnd() < .5) q('hatbox', X(2.2), 1.5, 0, pick(['#d8b8c0', '#c9d3d6', '#e6d9b4']));
      const k = rnd(); const o = { where: rm.name };
      if (k < .3) who(rnd() < .5 ? 'lady' : 'gent', w - (m ? .7 : .7) * 1 + 0, 3.0, { act: 'sit', yaw: A(-H - .4), tool: pick(['book', '', 'book']) });
      else if (k < .55) who('stewardess', X(1.6), 1.7, { act: 'work', yaw: PI }); else if (k < .75) who('lady', X(w - .75), 1.0, { act: 'idle', yaw: PI }); else if (k < .9) who('gent', X(1.6), 2.4, { act: 'walk', to: [X(w - 1.3), 3.6] });
      fill.first.push(() => who(rnd() < .5 ? 'lady' : 'gent', X(1.05), .65, { act: 'sleep', yaw: (m ? -H : H), dy: .5 }), () => who(rnd() < .5 ? 'gent' : 'lady', X(1.8), 3.6, { act: 'idle' }));
    } else if (cls === 'second') {
      q('berth', X(1.1), .5, m ? PI : 0, t); q('washstand', X(w - .5), .35); q('sofa', X(.45), 2.6, A(H), t, .85); q('wardrobe', X(w - .35), 2.2, A(-H), null, .9); if (rnd() < .5) q('case', X(1.6), 1.4, rr(0, 3), pick(['#6d4a2a', '#4a3a2c']));
      const k = rnd(); if (k < .3) who('gent2', X(.5), 2.6, { act: 'sit', yaw: A(H), tool: 'book' }); else if (k < .5) who('lady2', X(w - .55), 1.05, { yaw: PI, act: 'work' }); else if (k < .65) who('stewardess', X(1.3), 1.4, { yaw: PI, act: 'work' });
      fill.second.push(() => who(rnd() < .5 ? 'gent2' : 'lady2', X(1.0), .5, { act: 'sleep', yaw: m ? -H : H, dy: .42 }), () => who(pick(['gent2', 'lady2', 'child2']), X(1.5), 2.4, {}));
    } else {
      q('bunk', X(1.08), .48, m ? PI : 0, t); if (w > 2.3) q('bunk', X(w - .5), 2.5, H, pick(UP)); q('washstand', X(w - .42), .32, 0, null, .8); if (rnd() < .6) q('case', X(1.2), 1.4, rr(0, 3), pick(['#6d4a2a', '#5a5a52', '#4a3a2c'])); if (rnd() < .4) q('sack', X(1.7), 1.7, 0, '#b0a07c');
      const k = rnd(); if (k < .45) who(pick(['woman3', 'man3']), X(1.0), .62, { act: 'sit', yaw: 0 }); if (k > .3 && k < .6) who(pick(['man3', 'woman3', 'child3']), X(1.6), 1.9);
      if (rnd() < .6) who(pick(['man3', 'woman3']), X(1.0), .48, { act: 'sleep', yaw: m ? -H : H, dy: 1.33 });
      fill.third.push(() => who(pick(['man3', 'woman3', 'man3']), X(1.0), .48, { act: 'sleep', yaw: m ? -H : H, dy: .42 }), () => who(pick(['man3', 'child3', 'woman3']), X(1.5), 1.6), () => who(pick(['man3', 'woman3']), X(w - .5), 2.5, { act: 'sleep', yaw: PI, dy: 1.33 }));
    }
    q('door', X(w / 2 + .5), depth - .07, 0, cls === 'first' ? '#f4f0e4' : cls === 'second' ? '#efe9da' : '#b98d5c');
  }
}
// both inner rows (back to back on the centre line) and both outer rows of a cabin deck
function cabinBlock(deck, x0, x1, cls, wide, o = {}) {
  if (!o.noInner) { cabins(deck, x0, x1, .1, 4.8, 1, cls, wide, o.label); cabins(deck, x0, x1, -.1, 4.8, -1, cls, wide, o.label); }
  const out = Math.min(hb(x0, Y[deck]), hb(x1, Y[deck]));
  if (!o.noOuter && out > 8.2) { cabins(deck, x0, x1, 6.35, 7.7, 1, cls, wide, o.label); cabins(deck, x0, x1, -6.35, 7.7, -1, cls, wide, o.label); }
}
function passage(deck, x0, x1, z0, z1, name, cls, n, o = {}) {
  const rm = R(deck, x0, x1, z0, z1, name, { floor: o.floor || (cls === 'first' ? F.carpetRed : cls === 'crew' ? F.lithoG : F.litho), wall: o.wall || (cls === 'first' ? W.white : W.crew), light: o.light || WARM, k: .7, ...o });
  const role = { first: ['gent', 'lady', 'steward', 'stewardess', 'bellboy'], second: ['gent2', 'lady2', 'steward', 'child2'], third: ['man3', 'woman3', 'child3', 'steward'], crew: ['steward', 'greaser', 'stoker', 'seaman', 'stewardess', 'porter', 'waiter'] }[cls];
  for (let i = 0; i < n; i++) { const a = rr(x0 + .5, x1 - .5), b = clamp(a + rr(-22, 22), x0 + .5, x1 - .5), r = pick(role); rm.walk(r, a, rr(z0 + .3, z1 - .3), b, rr(z0 + .3, z1 - .3), { pri: o.pri, tool: r === 'steward' ? pick(['tray', 'towel', '']) : r === 'seaman' ? 'bucket' : '', act: 'walk' }); }
  for (let x = x0 + 1.6; x < x1 - 1; x += 3.2) { rm.put('door', x, z0 + .05, 0, '#efe9da'); rm.put('door', x + 1.1, z1 - .05, 0, '#efe9da'); }
  return rm;
}
function corridors(deck, x0, x1, cls, n = 3) { passage(deck, x0, x1, -6.35, -4.9, { first: 'First-class corridor', second: 'Second-class corridor', third: 'Third-class corridor' }[cls], cls, n); passage(deck, x0, x1, 4.9, 6.35, { first: 'First-class corridor', second: 'Second-class corridor', third: 'Third-class corridor' }[cls], cls, n); }

function dorm(deck, x0, x1, z0, z1, name, role, o = {}) {
  const rm = R(deck, x0, x1, z0, z1, name, { floor: F.deal, wall: W.crew, light: DIM, k: .75, lampAt: 'bulb', ...o });
  const nz = Math.max(1, Math.floor((z1 - z0) / 2.6));
  for (let x = x0 + .75, i = 0; x < x1 - .5; x += 1.5, i++) for (let j = 0; j < nz; j++) { const z = z0 + 1.25 + j * 2.6; if (!rm.ok(x, z, 1.4)) continue; const t = pick(['#5d6f7a', '#7a6a52', '#6d4a45', '#56684f']);
    rm.put('bunk', x, z, H, t); const y = [.42, 1.33]; for (const dy of y) if (rnd() < .3) rm.p(role, x, z, { act: 'sleep', yaw: PI, dy, pri: z > -2 ? 1 : 0 }); else fill.crew.push(() => rm.p(role, x, z, { act: 'sleep', yaw: PI, dy })); }
  for (let i = 0; i < (x1 - x0) / 5; i++) { const x = rr(x0 + 1, x1 - 1), z = Math.min(z1 - .8, 2.95); rm.p(role, x, z, { act: pick(['idle', 'idle', 'sit']), dy: 0 }); }
  return rm;
}
function tableSet(rm, x, z, size, roles, tint, chair = 'chair', o = {}) {
  const big = size > 4; rm.put(o.table || (big ? 'dtable8' : 'dtable'), x, z, 0, o.tint);
  const seats = big ? [-.95, -.32, .32, .95].flatMap(d => [[d, .85, PI], [d, -.85, 0]]) : [[.85, 0, -H], [-.85, 0, H], [0, .85, PI], [0, -.85, 0]];
  for (const [dx, dz, a] of seats) { if (chair) rm.put(chair, x + dx, z + dz, a, tint); if (rnd() < (o.p ?? .7)) rm.p(pick(roles), x + dx, z + dz, { act: 'eat', yaw: a, hat: o.hat }); }
}

// ---------- grand staircase ----------
function grandStair(scene, x, yLow, yUp, grand) {
  // broad flight rises aft to a landing, then divides and returns to the deck above
  const h = yUp - yLow, yl = yLow + h * .56, oak = timber('#9a6a3e'), oakD = timber('#7a4e2c');
  one(scene, b => {
    const n = 9; for (let i = 0; i < n; i++) { const X = x + 3.2 - i * .38, y = yLow + (i + 1) * (yl - yLow) / (n + 1); b.box(.4, y - yLow, 3.6, X, yLow, 0, oakD); b.box(.42, .05, 3.7, X, y, 0, oak); b.box(.425, .02, 2.2, X, y + .05, 0, '#7a2430'); }
    b.box(1.5, .14, 8.0, x - .95, yl - .1, 0, oak); b.box(1.5, yl - yLow - .1, 3.6, x - .95, yLow, 0, oakD);
    const m = 7; for (const s of [-1, 1]) for (let i = 0; i < m; i++) { const X = x + .0 + i * .4, y = yl + (i + 1) * (yUp - yl) / m; b.box(.42, .16, 1.75, X, y - .16, s * 3.0, oak); b.box(.425, .02, 1.1, X, y, s * 3.0, '#7a2430'); }
    const rail = (p, q) => { b.bar(p.map((v, i) => i === 1 ? v + .95 : v), q.map((v, i) => i === 1 ? v + .95 : v), .055, oak, { seg: 6 }); const k = 7; for (let i = 0; i <= k; i++) { const t = i / k, c = p.map((v, j) => lerp(v, q[j], t)); b.box(.03, .92, .03, c[0], c[1], c[2], '#23211f', { metal: .6 }); if (i < k) { b.tor(.12, .018, lerp(p[0], q[0], t + .07), lerp(p[1], q[1], t + .07) + .5, p[2], C.brass, { metal: .9, seg: 9, ts: 4 }); } } };
    for (const s of [-1, 1]) { rail([x + 3.3, yLow + .1, s * 1.85], [x - .2, yl, s * 1.85]); rail([x - .2, yl, s * 2.12], [x + 2.6, yUp, s * 2.12]); b.box(.2, 1.15, .2, x + 3.45, yLow, s * 1.85, oak); b.sph(.12, x + 3.45, yLow + 1.25, s * 1.85, oak); }
    b.box(.16, h - .2, 8.4, x - 1.75, yLow, 0, '#a87a4c'); for (const z of [-3, 3]) b.box(.06, 1.1, 1.3, x - 1.64, yl + .3, z, '#8a5a33');
  });
  if (grand) put('clock', x - 1.62, yl + .05, 0, H, null, .78, { zone: 'M' }); else put('mirror', x - 1.62, yl + .5, 0, H, null, 1.1, { zone: 'M' });
  put('cherub', x + 3.5, yLow, 0, 0, null, .9, { zone: 'M' });
}

export function buildRooms(scene) {
  casings(scene);
  areas(); outside(); liftCars(); boatDeck(); aDeck(); bDeck(); cDeck(); dDeck(); eDeck(); fDeck(); gDeck(); holds(); machinery();
  for (const [a, b, g] of [[Y.A, Y.boat, 1], [Y.B, Y.A, 0], [Y.C, Y.B, 0], [Y.D, Y.C, 0]]) grandStair(scene, 38.9, a, b, g);
  for (const [a, b, g] of [[Y.B, Y.A, 1], [Y.C, Y.B, 0]]) grandStair(scene, -29.9, a, b, g);
  topUp();
}

// open-air places: nothing to build, but they answer when you point at them
function areas() {
  for (const [name, y, h, x0, x1, z0, z1] of [['Forecastle', Y.B, 5, 95.5, 135, -13, 13], ['Forward well deck', Y.C, 5, 79.5, 95.5, -14, 14], ['After well deck', Y.C, 5, -102.2, -88.5, -14, 14], ['Poop deck, third-class promenade', Y.B, 5, -135, -102.2, -14, 14], ['Second-class promenade', Y.B, 2.5, -88.5, -82.2, -14, 14],
    ['First-class promenade', Y.A, 2.7, -76, 75, 9.4, 14.2], ['First-class promenade', Y.A, 2.7, -76, 75, -14.2, -9.4], ['Boat deck', Y.boat, 3.5, -73, 73.5, -14.3, 14.3], ['Crow’s nest', 37, 3, 86, 91, -1.5, 1.5], ['Boiler casing and uptakes', Y.F, 19, 52.1, 59.9, -3.9, 3.9], ['Boiler casing and uptakes', Y.F, 19, 19.1, 26.9, -3.9, 3.9], ['Boiler casing and uptakes', Y.F, 19, -13.9, -6.1, -3.9, 3.9], ['Engine-room ventilation trunk', Y.D, 14, -46.9, -39.1, -3.9, 3.9],
    ['Double bottom', 0, 1.7, -119, 126, -14, 14], ['Forepeak tank', 1.7, 5, 120.6, 134, -6, 6], ['After peak and rudder trunk', 1.7, 10, -127, -117.8, -8, 8]]) rooms.push({ deck: '', x0, x1, z0, z1, y, h, name, open: 1 });
}

function boatDeck() {
  let r = R('boat', 66.2, 69.8, -4, 4, 'Wheelhouse', { floor: F.plank, wall: W.white, light: WARM, k: .8 });
  r.put('wheel', 68.4, 0, H); r.put('telegraph', 69, 2.2, H); r.back('phone', 67, 0); r.back('clock', 68.4, .6, null, .05, .5);
  r.p('seaman', 67.55, 0, { yaw: H, act: 'haul', name: 'Robert Hichens', note: 'Quartermaster at the wheel. A quartermaster steers for two hours at a stretch.', must: 1 }); r.p('officer', 67.2, 2.6, { yaw: H, name: 'James Moody', note: 'Sixth Officer, relaying helm orders and answering the telephones.', must: 1 });
  r = R('boat', 69.8, 73.4, -13.5, 13.5, 'Navigating bridge', { floor: F.plank, light: WARM, k: .55, lampAt: null, lamps: false });
  r.p('captain', 71.4, 1.1, { yaw: H, act: 'idle', name: 'Captain Edward J. Smith', note: 'Master of the Titanic, on the bridge. He joined the White Star Line in 1880.', must: 1 });
  r.p('officer', 71.2, 3.2, { act: 'walk', to: [71.2, -7], name: 'William Murdoch', note: 'First Officer, pacing the bridge on watch.', must: 1 }); r.p('officer', 72.4, 12.5, { yaw: .3, act: 'look', tool: 'glasses' }); r.p('officer', 72.4, -12.5, { yaw: 2.8, act: 'look', tool: 'glasses' }); r.p('seaman', 70.6, -3.4, { yaw: H }); r.p('bellboy', 70.5, 2.2, { yaw: H });
  r = R('boat', 60.1, 66.2, .1, 4.4, 'Captain’s sitting room', { floor: F.carpetBlue, wall: W.oak, light: WARM });
  r.back('bookcase', 61.2); r.back('chart', 63.6, 0, null, .55); r.put('sofa', 65.6, 2.4, -H, '#3c6650'); r.put('armchair', 62.0, 2.6, H, '#7a2b30'); r.back('pic', 65.2, 1.3, '#8fb0c4', 0);
  r.p('officer', 63.6, 1.75, { yaw: PI, act: 'work', name: 'Joseph Boxhall', note: 'Fourth Officer. He works out the ship’s position and marks the chart.', must: 1 });
  r = R('boat', 60.1, 66.2, -4.4, -.1, 'Officers’ mess', { floor: F.linoG, wall: W.white }); tableSet(r, 63, -2.2, 8, ['officer'], '#7a2b30', 'chair', { hat: 'none', p: .5 });
  for (const s of [-1, 1]) { const q = R('boat', 49, 66.2, s > 0 ? 4.4 : -7.3, s > 0 ? 7.3 : -4.4, 'Officers’ cabins', { floor: F.linoG, wall: W.white }); for (let x = 50.4; x < 65.5; x += 3.6) { q.put('bed1', x + .6, s * 6.6, s > 0 ? PI : 0, '#2f4f6b'); q.put('desk', x + 2.1, s * 6.8, s > 0 ? PI : 0); } q.p('officer', 57, s * 5.4, { act: 'walk', to: [63, s * 5.4] }); }
  r = R('boat', 48.8, 52, -3.4, 3.8, 'Marconi room', { floor: F.linoG, wall: W.wood, light: [230, 226, 210], k: .85 });
  r.back('marconi', 50.4, 0, null, 3.1); r.put('chair', 50.1, 1.0, PI, '#3c6650'); r.p('marconi', 50.1, 1.0, { act: 'sit', yaw: PI, name: 'Jack Phillips', note: 'Senior Marconi operator, working through a backlog of passengers’ telegrams for the Cape Race station.', must: 1 }); r.p('marconi', 51.3, 1.5, { yaw: PI + .5, act: 'work', tool: 'letter', name: 'Harold Bride', note: 'Junior Marconi operator, sorting the message forms.', must: 1 }); r.back('bunk', 50.4, 0, '#5d6f7a', .5); r.p('bellboy', 49.3, 2.4, { tool: 'letter', yaw: 1 });
  r = R('boat', 35.9, 46.1, -6.5, 6.5, 'Boat deck entrance, forward grand staircase', { floor: null, wall: W.oak, light: GOLD, k: .95, ceil: null, lampAt: null }); slab(41.6, r.y, -4, 46.1, r.y + .04, 4, ...F.lino); slab(35.9, r.y, -4, 37.05, r.y + .04, 4, ...F.lino); for (const s of [-1, 1]) slab(35.9, r.y, s > 0 ? 4 : -6.5, 46.1, r.y + .04, s > 0 ? 6.5 : -4, ...F.lino);
  for (const x of [37.5, 44]) { r.put('stained', x, -6.35, 0); r.put('palm', x + 1.2, -5.8); } r.put('piano', 40.8, -6.0, 0, '#5d2c1b'); r.p('gent', 42.5, -5.2); r.p('lady', 39.4, -5.0); r.walk('gent', 36.6, -5.2, 45.4, -5.2); r.walk('lady', 45.6, -3.5, 45.6, 3.1);
  r = R('boat', 27, 35.7, -6.5, 6.5, 'Gymnasium', { floor: F.linoG, wall: W.white, light: [255, 235, 205], k: .92 });
  const gym = [['camel', 28.4, 1.9, .2], ['camel', 30.2, 1.9, .2], ['cycle', 32.2, 2.1, H], ['cycle', 33.8, 2.1, H], ['rower', 31.6, -.6, H], ['camel', 28.6, -2.2, 0], ['cycle', 30.8, -3.2, 0], ['punch', 34.4, -1.4, 0], ['rower', 33.2, -4.2, 0]];
  for (const [n, x, z, a] of gym) r.put(n, x, z, a); r.back('barsrack', 28.4); r.back('barsrack', 34.2); r.back('pic', 31.4, 1.2, '#c9b27a', .02, 1.6);
  r.p('lady', 28.4, 1.85, { must: 1, act: 'ride', yaw: .2, dy: .5, note: 'Riding the “electric camel”.' }); r.p('gent', 30.2, 1.85, { must: 1, act: 'ride', yaw: .2, dy: .5, hat: 'none' }); r.p('player', 32.0, 2.1, { must: 1, act: 'ride', yaw: H, dy: .42 }); r.p('player', 31.4, -.6, { must: 1, act: 'row', yaw: H, dy: .02 }); r.p('player', 33.9, -1.6, { act: 'dance', yaw: 1 }); r.p('child1', 28.6, -2.2, { act: 'ride', dy: .62 });
  r.p('instructor', 32.9, .4, { act: 'wave', yaw: -.3, name: 'Thomas McCawley', note: 'Gymnasium instructor, in his white flannels.', must: 1 });
  r = R('boat', -71.9, -62.1, -5, 5, 'Second-class entrance', { floor: F.linoG, wall: W.oak, light: WARM }); for (let i = 0; i < 2; i++) r.put('stairs', -66.6 - i * 1.2, 1.4, 0, C.oak, [1.2, 1.2, 1.6], i * 1.2); r.put('settle', -70, -1.4, 0); r.back('settle', -65); r.p('gent2', -70.3, -1.4, { act: 'sit', yaw: 0 }); r.p('lady2', -69.6, -1.4, { act: 'sit', yaw: 0 }); r.walk('gent2', -70.8, 2.6, -63.4, 2.2); r.p('steward', -63.6, 1.2, { yaw: 1 });
}

function lifts(deck) { const r = R(deck, LIFT[0], LIFT[1], -4, 4, 'First-class lifts', { floor: null, ceil: null, wall: W.mahog, sides: 'NSE', light: GOLD, k: .85, lampAt: null }); for (const z of LZ) put('liftgate', LIFT[0] + .02, r.y, z, -H, null, 1, { zone: 'M' }); }
const LZ = [2.1, -.3, -2.7];
export const cars = [];
function liftCars() { LZ.forEach((z, i) => { const T = 46 + i * 9, ph = i * .31, x = 47.4, y0 = Y.D + .04, y1 = Y.A + .04; const m = one(sceneRef, b => { b.box(1.8, .1, 1.9, 0, 0, 0, '#5d2c1b'); b.box(1.8, .12, 1.9, 0, 2.2, 0, '#8a5a33'); b.box(.06, 2.2, 1.9, .87, 0, 0, '#8a5a33'); b.box(1.8, 2.2, .05, 0, 0, -.93, '#8a5a33'); b.box(.7, 1, .02, 0, .9, -.9, '#c2d0d6', { metal: 1 }); for (const [a, c] of [[-.87, -.9], [-.87, .9], [.87, .9]]) b.box(.06, 2.2, .06, a, 0, c, C.brass, { metal: .9 }); b.box(1.2, .34, .3, .2, .1, -.72, '#7a2b30'); b.cyl(.014, .014, 13, 0, 2.3, 0, '#2f3336', { seg: 5 }); b.sph(.1, 0, 2.14, 0, '#ffe4b0', { glow: 2 }); });
  m.position.set(x, y0, z); cars.push({ m, y0, y1, ph, T }); const o = { act: 'lift', T, phase: ph, where: 'First-class lift' }; person('liftboy', x - .6, y0 + .1, z + .5, { ...o, to: [x - .6, y1 + .1, z + .5], yaw: -H, must: 1 }); person('lady', x + .1, y0 + .1, z + .1, { ...o, to: [x + .1, y1 + .1, z + .1], yaw: -H + .3 }); person('gent', x + .3, y0 + .1, z - .5, { ...o, to: [x + .3, y1 + .1, z - .5], yaw: -H }); }); }

function aDeck() {
  const dh = x => Math.min(10.5, hb(x, 22.4) - 3.3), w = 9.4;
  const cab = (a, b) => { cabins('A', a, b, .1, 4.8, 1, 'first', 3.3); cabins('A', a, b, -.1, 4.8, -1, 'first', 3.3); };
  cab(60.1, 73.6); cab(48.7, 52); lifts('A');
  for (const [a, b] of [[48.7, 73.6], [-23.2, -6], [19, 27]]) { passage('A', a, b, -6.2, -4.9, 'First-class corridor', 'first', 2); passage('A', a, b, 4.9, 6.2, 'First-class corridor', 'first', 2); cabins('A', a, b, 6.2, 3.2, 1, 'first', 3.2); cabins('A', a, b, -6.2, 3.2, -1, 'first', 3.2); }
  hall('A', 'Forward grand staircase, A deck', STAIR, 35.8, 46.1, w);
  let r = R('A', 27, 35.7, -w, w, 'Reading and writing room', { floor: F.carpetRose, wall: W.white, light: [255, 226, 186], k: .95, lampAt: 'chandelier' });
  for (const x of [28.6, 31.3, 34]) { r.back('stained', x, .1, null, .04, .9); } for (const [x, z] of [[28.6, 1.8], [31.6, 2.2], [34.2, 1.6], [29.6, -2.6], [33.2, -2.4], [31, -6]]) { r.put('desk', x, z, 0); r.sit(rnd() < .75 ? 'lady' : 'gent', 'chair', x, z + .55, PI, '#c98f96', { act: 'eat', tool: '' }); }
  r.sit('lady', 'armchair', 30, .4, .3, '#c98f96', { tool: 'book' }); r.sit('lady', 'armchair', 33.0, .2, -.3, '#c98f96', { tool: 'book' }); r.put('palm', 27.7, -8.4); r.put('palm', 35, -8.4); r.walk('steward', 27.8, -.8, 34.9, -.9, { act: 'carry', tool: 'tray' }); for (const x of [29.2, 33.6]) for (const z of [-4.2, 3.9]) r.put('column', x, z, 0, '#f6f2e6');
  r = R('A', -5.9, 18.9, -w, w, 'First-class lounge', { floor: F.carpetGreen, wall: W.oak, light: GOLD, k: 1, lampAt: 'chandelier' });
  for (const x of [-2.6, 3.4, 9.6, 15.6]) for (const z of [-5.2, 3.0]) r.put('column', x, z, 0, '#b88a56'); r.back('fireplace', 6.5); r.put('bookcase', 18.6, 0, -H); r.put('bookcase', -5.6, -1.5, H); for (const x of [-4, .6, 12.2, 16.8]) r.back('stained', x, .1, null, .04, 1); r.put('cherub', 6.5, -7.6);
  for (const [x, z] of [[-3.8, 1.5], [.4, 2.1], [4.2, 1.4], [8.4, 2.1], [12.4, 1.5], [16.6, 2.0], [-1.6, -2.2], [2.6, -2.8], [6.6, -2], [10.8, -2.7], [14.6, -2.2], [-3, -6.4], [2.6, -6.6], [11, -6.6], [15.6, -6.2]]) { const t = pick(['#3c6650', '#8a4a50', '#b7a27a']); r.put(rnd() < .5 ? 'teatable' : 'cardtable', x, z, 0, '#8a5a33'); for (const [dx, dz, a] of [[.95, 0, -H], [-.95, 0, H], [0, -.95, 0]]) { r.put('armchair', x + dx, z + dz, a, t); if (rnd() < .62) r.p(rnd() < .55 ? 'lady' : 'gent', x + dx, z + dz, { act: rnd() < .4 ? 'eat' : 'sit', yaw: a, hat: undefined, tool: pick(['', '', 'book']) }); } }
  r.walk('steward', -4.8, .2, 17.8, .2, { act: 'carry', tool: 'tray' }); r.walk('steward', 17, -4.4, -4, -4.4, { act: 'carry', tool: 'tray' }); r.walk('lady', 1, 3.0, 14, 3.0); r.p('gent', 7.4, -7.4, { yaw: .3, tool: 'glass' }); r.p('gent', 5.6, -7.2, { yaw: 1.2, tool: 'pipe' });
  cab(-23.2, -14); hall('A', 'Aft grand staircase, A deck', STAIR2, -33.2, -23.3, w);
  r = R('A', -39, -33.3, -w, w, 'Cloakroom and smokers’ lobby', { floor: F.lino, wall: W.mahog }); r.back('hooks', -37.4); r.back('hooks', -35); r.put('sofa', -36.2, 1.2, 0, '#5d2c1b'); r.sit('gent', 'armchair', -34.4, 1.4, -.4, '#5d2c1b', { tool: 'pipe' }); r.p('steward', -38, 1.6, { yaw: 1 });
  r = R('A', -61.9, -47.1, -w, w, 'First-class smoking room', { floor: F.lino, wall: W.mahog, light: [255, 188, 118], k: .92, lampAt: 'chandelier' });
  for (const x of [-59.6, -56, -53, -49.4]) r.back('stained', x, .1, null, .04, 1); r.put('fireplace', -61.6, 0, H); r.put('pic', -61.8, -3.2, H, '#8fb0c4', 1.6, 1.1); for (const x of [-58, -51]) for (const z of [-4.8, 3]) r.put('column', x, z, 0, '#5d2c1b'); r.put('bar', -48, -5.4, -H); r.p('steward', -47.6, -5.4, { yaw: -H, act: 'work' });
  for (const [x, z] of [[-59.2, 1.6], [-56, 2.1], [-52.8, 1.5], [-49.6, 2.0], [-57.6, -2.2], [-54, -2.6], [-50.6, -2.0], [-58.6, -6.4], [-53.4, -6.6]]) { r.put('cardtable', x, z); for (const [dx, dz, a] of [[.9, 0, -H], [-.9, 0, H], [0, .9, PI], [0, -.9, 0]]) { r.put('armchair', x + dx, z + dz, a, '#6d2f22'); if (rnd() < .66) r.p('gent', x + dx, z + dz, { act: rnd() < .5 ? 'eat' : 'sit', yaw: a, hat: 'none', tool: pick(['pipe', '', 'glass', 'pipe']) }); } }
  r.walk('steward', -48.6, .2, -60.4, -.2, { act: 'carry', tool: 'tray' });
  r = R('A', -71.9, -62, -w, w, 'Verandah café and palm court', { floor: F.tile, wall: W.white, light: [255, 240, 214], k: .95, sides: 'NSE' });
  for (const x of [-70.4, -67.6, -64.8]) { r.back('ivy', x, 0, null, .02, 1.05); r.put('palm', x + 1.2, -3.8); r.put('palm', x + 1, 2.9, 0, null, .8); }
  for (const [x, z] of [[-70, 1.4], [-67, 1.8], [-64, 1.4], [-69, -1.8], [-65.6, -2], [-68, -6.4], [-64, -6]]) { r.put('teatable', x, z, 0, '#f2ecd8'); for (const [dx, dz, a] of [[.75, 0, -H], [-.75, 0, H], [0, -.75, 0]]) { r.put('chair', x + dx, z + dz, a, '#e6d9b8'); if (rnd() < .7) r.p(rnd() < .6 ? 'lady' : 'gent', x + dx, z + dz, { act: 'eat', yaw: a }); } } r.walk('waiter', -71, .2, -63, 0, { act: 'carry', tool: 'tray' });
}

function hall(deck, name, S, x0, x1, w, o = {}) {
  const r = R(deck, x0, x1, -w, w, name, { floor: null, wall: W.oak, light: GOLD, k: 1, ceil: null, lampAt: null, ...o }), mid = (S[0] + S[1]) / 2 + 1;
  const fl = o.fl || F.lino; if (o.solid) slab(x0, r.y, -w, x1, r.y + .035, w, ...fl); else { for (const s of [-1, 1]) slab(x0, r.y, s > 0 ? 4 : -w, x1, r.y + .035, s > 0 ? w : -4, ...fl); slab(S[1], r.y, -4, x1, r.y + .035, 4, ...fl); slab(x0, r.y, -4, S[0], r.y + .035, 4, ...fl); }
  const zs = -w + .1; for (const x of [mid - 2.6, mid + 2.6]) { r.put('door', x, zs, 0, '#8a5a33', 1.1); r.put('pic', x + 1.4, zs, 0, '#c9b27a', 1, 1.3); } r.put('settle', mid, zs + .4, 0); r.put('palm', x0 + .7, -4.8); r.put('palm', x1 - .6, -4.8); r.hang('chandelier', mid - 2, -5.8); r.hang('chandelier', mid + 2, -5.8);
  r.walk('gent', x0 + .8, -5.4, x1 - .8, -5.4); r.walk('lady', x1 - .9, -6.2, x0 + 1, -6.3); r.p('gent', mid - 2.2, -5, { yaw: .4 }); r.p('lady', mid - 1.3, -5.0, { yaw: -.6 }); r.p('steward', x1 - .9, 2.8, { yaw: -H }); r.p('bellboy', x1 - 1.1, .5, { yaw: -H - .5 });
  // people on the stairs
  const h = (o.up ?? NEXT[deck]) - r.y, X = S === STAIR ? 38.9 : -29.9; if (o.up !== 0) { for (const [z, k] of [[-.8, 0], [.7, .5]]) person(pick(['gent', 'lady']), X + 3.4, r.y + .1, z, { act: 'walk', to: [X - .1, r.y + h * .56, z], where: name, phase: k + rnd() * .3 }); person('lady', X + 2.5, r.y + h, -3, { act: 'walk', to: [X - .6, r.y + h * .57, -3], where: name }); person('gent', X + 2.5, r.y + h, 2.9, { act: 'walk', to: [X - .6, r.y + h * .57, 2.9], where: name }); }
  return r;
}

function bDeck() {
  cabinBlock('B', 60.1, 77.4, 'first', 3.4); corridors('B', 48.7, 77.4, 'first', 3); cabinBlock('B', 48.7, 52, 'first', 3.3); lifts('B');
  for (const [a, b] of [[52, 60.1]]) cabinBlock('B', a, b, 'first', 4, { noInner: 1 });
  hall('B', 'Forward grand staircase, B deck', STAIR, 35.8, 46.1, 9.4);
  let r = R('B', 27, 35.7, .1, 4.9, 'Parlour suite sitting room', { floor: F.carpetBlue, wall: W.oak, light: GOLD, k: .95, lampAt: 'chandelier' });
  r.back('fireplace', 31.3); r.back('desk', 28.5); r.back('sideboard', 34.2); r.put('sofa', 29.6, 2.2, H, '#2f4f6b'); r.put('armchair', 33, 1.8, -H, '#2f4f6b'); r.put('teatable', 31.3, 2.3, 0, '#8a5a33'); r.put('palm', 27.6, .8);
  r.p('gent', 29.7, 2.2, { act: 'sit', yaw: H, name: 'J. Bruce Ismay', hat: 'none', note: 'Chairman of the White Star Line, travelling in a parlour suite on B deck.', must: 1 }); r.p('lady', 33, 1.8, { act: 'eat', yaw: -H }); r.p('waiter', 31.8, 3.0, { act: 'carry', tool: 'tray', to: [34.8, 2.9] });
  r = R('B', 27, 35.7, -4.9, -.1, 'Parlour suite bedroom', { floor: F.carpetRose, wall: W.white }); r.put('bedpost', 29, -3.6, 0, '#9a5560'); r.put('bedpost', 33.4, -3.6, 0, '#9a5560'); r.put('dresser', 31.2, -4.5); r.p('stewardess', 31.2, -2.6, { act: 'work', yaw: PI });
  cabinBlock('B', 27, 35.7, 'first', 4.3, { noInner: 1 }); corridors('B', 19, 35.7, 'first', 2); cabinBlock('B', 19, 27, 'first', 4, { noInner: 1 });
  cabinBlock('B', -5.9, 18.9, 'first', 3.5); corridors('B', -23.2, 18.9, 'first', 5); cabinBlock('B', -23.2, -14, 'first', 3.1); cabinBlock('B', -14, -5.9, 'first', 4, { noInner: 1 });
  hall('B', 'Aft grand staircase, B deck', STAIR2, -33.2, -23.3, 9.4); cabinBlock('B', -39, -33.3, 'first', 2.9);
  // à la carte restaurant and Café Parisien
  r = R('B', -65.8, -47.1, -9, 8.8, 'À la carte restaurant', { floor: F.carpetRose, wall: W.oakD, light: [255, 196, 122], k: 1, lampAt: 'chandelier' });
  for (const x of [-63.4, -58.8, -54.2, -49.6]) for (const z of [-5.4, 3.1]) r.put('column', x, z, 0, '#d9b26a'); for (const x of [-64, -60.5, -57, -53.5, -50]) { r.back('stained', x, .1, null, .04, .95); }
  for (const x of [-63.6, -60.9, -58.2, -55.5, -52.8, -50.1]) for (const z of [1.6, -1.6, -4.2, -7]) if (rnd() < .86) tableSet(r, x + (z < 0 ? .6 : 0), z, 4, ['lady', 'gent', 'gent', 'lady'], '#9a4a50', 'chair', { p: z > 0 ? .85 : .5, hat: undefined });
  r.walk('waiter', -48.4, .1, -64.8, .1, { act: 'carry', tool: 'tray' }); r.walk('waiter', -62, -2.9, -49, -2.9, { act: 'carry', tool: 'tray' }); r.p('waiter', -47.9, 1.9, { yaw: -H, name: 'Luigi Gatti', note: 'Manager of the restaurant, which he ran as his own business aboard.', must: 1 }); r.p('musician', -65, 2.6, { act: 'fiddle', yaw: H, tool: 'violin' }); r.p('musician', -65, 1.2, { act: 'fiddle', yaw: H, tool: 'violin' }); r.sit('musician', 'stool', -65, -.2, H, '#5d2c1b', { act: 'play', tool: 'cello' });
  r = R('B', -65.8, -47.1, 8.9, 13.9, 'Café Parisien', { floor: F.tile, wall: W.white, light: [255, 244, 220], k: .9 }); for (let x = -64; x < -48; x += 2.7) { r.back('ivy', x, 0, null, .02); r.put('teatable', x + 1, 11.2, 0, '#f2ecd8'); for (const [dx, a] of [[.75, -H], [-.75, H]]) { r.put('chair', x + 1 + dx, 11.2, a, '#d9c79a'); r.p(rnd() < .5 ? 'lady' : 'gent', x + 1 + dx, 11.2, { act: 'eat', yaw: a }); } }
  r = R('B', -65.8, -47.1, -13.9, -9.1, 'Second-class promenade, port', { floor: F.plank, k: .5, lampAt: null }); for (let i = 0; i < 6; i++) r.walk(pick(['gent2', 'lady2', 'child2']), rr(-65, -48), rr(-13, -10), rr(-65, -48), rr(-13, -10));
  r = R('B', -70, -65.9, -9, 8.8, 'Restaurant galley', { floor: F.tileR, wall: W.tile, light: WORK, k: .95 }); r.put('range', -68, -1.6, 0); r.put('hood', -68, -1.6, 0, null, 1, 1.75); r.put('worktable', -68, 1.0); r.back('sideboard', -68); r.p('chef', -68.7, -.6, { yaw: PI, act: 'work', tool: 'pan' }); r.p('chef', -67.4, -.6, { yaw: PI, act: 'work' }); r.p('chef', -68, 1.8, { yaw: PI, act: 'work' }); r.p('porter', -66.6, 2.4, { yaw: H });
  r = R('B', -82, -70.1, -9.2, 9.2, 'Second-class smoking room', { floor: F.linoG, wall: W.oak, light: [255, 200, 138], k: .9 }); r.put('bar', -81.3, -.6, H); r.put('bottles', -81.8, -.6, H, null, .9); r.p('steward', -81.6, .5, { yaw: H, act: 'work' }); for (const x of [-79, -72.4]) r.put('column', x, 3, 0, '#8a5a33');
  for (const [x, z] of [[-78.4, 1.6], [-75.4, 2.0], [-72.4, 1.5], [-77.4, -2], [-73.6, -2.2], [-76, -5.6], [-72.4, -5.6]]) { r.put('cardtable', x, z); for (const [dx, dz, a] of [[.85, 0, -H], [-.85, 0, H], [0, -.85, 0]]) { r.put('chair', x + dx, z + dz, a, '#3c6650'); if (rnd() < .72) r.p('gent2', x + dx, z + dz, { act: rnd() < .5 ? 'eat' : 'sit', yaw: a, hat: 'none', tool: pick(['pipe', '', 'glass']) }); } }
}

function cDeck() {
  let r = R('C', 119, 131.5, -8, 8, 'Bosun’s store and lamp room', { floor: F.deal, wall: W.wood, light: DIM, k: .8, lampAt: 'bulb' }); r.put('coil', 121, .8); r.put('coil', 122.6, 1.6); r.put('coil', 121.6, -1.4); r.put('shelves', 124.2, -1.8); r.put('barrel', 125.6, .8, 0, '#8a5a33'); r.put('barrel', 126.6, -.4, 0, '#8a5a33'); r.put('workbench', 123, -3); r.p('seaman', 122.2, .2, { act: 'haul', yaw: H }); r.p('seaman', 124.4, 1.2, { act: 'scrub' }); r.p('seaman', 123, -2.3, { act: 'work', yaw: PI, note: 'Lamp trimmer, filling and cleaning the ship’s oil lamps.' });
  r = R('C', 107.1, 118.9, -10.5, 10.5, 'Seamen’s mess and crew galley', { floor: F.lithoG, wall: W.crewB, light: WORK, k: .85, lampAt: 'bulb' }); r.put('range', 109, -2.4); r.put('hood', 109, -2.4, 0, null, 1, 1.75); r.p('chef', 108.4, -1.4, { act: 'work', yaw: PI, tool: 'pan' }); r.p('chef', 109.6, -1.4, { act: 'work', yaw: PI }); for (const [x, z] of [[113, 1.6], [116.6, 1.4], [115, -2.2]]) messTable(r, x, z, ['seaman'], .8); r.p('porter', 110.8, 1.8, { act: 'carry', tool: 'tray', to: [111, -3.4] });
  r = R('C', 95.7, 107, -11.5, 11.5, 'Firemen’s mess', { floor: F.lithoG, wall: W.crew, light: DIM, k: .9, lampAt: 'bulb' }); for (const [x, z] of [[98, 1.7], [102, 1.7], [105.3, -1.8], [98.6, -2.2], [102, -2.2], [99, -5.8], [103, -5.8]]) messTable(r, x, z, ['stoker', 'trimmer', 'stoker', 'greaser'], .75); r.back('hooks', 98); r.back('hooks', 101); r.walk('steward', 96.6, -.2, 106, -.2, { act: 'carry', tool: 'tray' });
  cabinBlock('C', 60.1, 79.3, 'first', 3.2); corridors('C', 48.7, 79.3, 'first', 3); cabinBlock('C', 48.7, 52, 'first', 3.3); cabinBlock('C', 52, 60.1, 'first', 4, { noInner: 1 }); lifts('C');
  hall('C', 'Forward grand staircase, C deck', STAIR, 35.8, 46.1, 9.4);
  r = R('C', 27, 35.7, -9.4, 9.4, 'Purser’s office and enquiry desk', { floor: F.lino, wall: W.oakD, light: WARM, k: .95 }); r.put('counter', 30, 1.0); r.put('counter', 32.8, 1.0); r.put('safe', 28, -1.2, .1); r.put('safe', 29.1, -1.2, 0); r.put('desk', 31.6, -1.6); r.put('desk', 34, -1.6); r.back('bookcase', 30); r.back('bookcase', 33); r.back('clock', 31.5, .3, null, .4, .6);
  r.p('steward', 30, .3, { act: 'work', yaw: 0, coat: '#1a2238' }); r.p('officer', 32.8, .3, { act: 'idle', yaw: 0, name: 'Hugh McElroy', note: 'Chief Purser. Valuables, complaints and telegrams all came to his desk.', must: 1 }); r.sit('steward', 'chair', 31.6, -1.0, PI, '#3c6650', { act: 'eat', coat: '#1a2238' }); r.p('lady', 30.4, 2.1, { yaw: PI }); r.p('gent', 32.4, 2.2, { yaw: PI }); r.p('gent', 33.3, 2.6, { yaw: PI + .4 }); r.p('bellboy', 28.4, 2.4, { yaw: H, tool: 'letter' });
  cabinBlock('C', 19, 27, 'first', 4, { noInner: 1 }); cabinBlock('C', -5.9, 18.9, 'first', 3.1); corridors('C', -23.2, 18.9, 'first', 5); cabinBlock('C', -14, -5.9, 'first', 4, { noInner: 1 }); cabinBlock('C', -23.2, -14, 'first', 3, { noInner: 1 });
  r = R('C', -23.2, -14, -4.9, 4.9, 'Barber shop and souvenirs', { floor: F.tileB, wall: W.white, light: [255, 238, 212], k: .95 }); for (const x of [-21.6, -19, -16.4]) { r.put('barber', x, 1.2, .2); r.put('washstand', x + .4, -1.0); r.p('gent', x, 1.2, { act: 'sit', yaw: .2, hat: 'none', dy: .05, must: 1 }); r.p('barber', x + .55, .7, { act: 'work', yaw: -.8 }); } r.back('shelves', -20.5); r.back('shelves', -17); r.put('counter', -18, -3); r.p('gent', -14.9, 2.2, { yaw: -H });
  hall('C', 'Aft grand staircase, C deck', STAIR2, -33.2, -23.3, 9.4, { solid: 1 });
  r = R('C', -59.8, -47.1, -9, 9, 'Maids’ and valets’ saloon', { floor: F.linoG, wall: W.oak, light: WARM }); for (const [x, z] of [[-57, 1.5], [-53, 1.5], [-49.4, 1.5], [-55, -2.4], [-51, -2.4]]) tableSet(r, x, z, 8, ['gent2', 'stewardess', 'lady2'], '#a8763c', 'chair', { p: .55, hat: undefined }); r.back('sideboard', -53); r.p('waiter', -53, -.4, { act: 'carry', tool: 'tray', to: [-48, -.4] });
  r = R('C', -77.8, -59.9, -10, 10, 'Second-class library', { floor: F.carpetBlue, wall: W.papY, light: GOLD, k: .92, lampAt: 'chandelier' }); for (const x of [-75.6, -73.6, -64.4, -62.4]) r.back('bookcase', x); r.put('bookcase', -60.3, 0, -H); for (const x of [-74, -69, -64]) for (const z of [-5, 3]) r.put('column', x, z, 0, '#c9a878'); r.back('piano', -69, 0, '#6a3320', .4); r.sit('lady2', 'stool', -69, -8.6, PI, '#7a2b30', { act: 'play' });
  for (const [x, z] of [[-76, 1.4], [-72.6, 2.0], [-69.4, 1.5], [-66, 2.0], [-62.6, 1.4], [-74.6, -2.4], [-70.4, -2.6], [-66, -2.2], [-62.4, -2.8]]) { r.put(rnd() < .5 ? 'desk' : 'teatable', x, z, 0, '#8a5a33'); for (const [dx, dz, a] of [[1, 0, -H], [-1, 0, H], [0, .8, PI]]) { r.put('chair', x + dx, z + dz, a, '#2f4f6b'); if (rnd() < .66) r.p(pick(['lady2', 'gent2', 'lady2', 'child2']), x + dx, z + dz, { act: rnd() < .5 ? 'eat' : 'sit', yaw: a, tool: pick(['book', '']) }); } }
  cabinBlock('C', -88.3, -77.9, 'second', 3.4);
  // poop: third-class public rooms and steering gear
  r = R('C', -110.4, -102.4, -12, 12, 'Third-class smoking room', { floor: F.deal, wall: W.oak, light: [255, 196, 134], k: .9, lampAt: 'bulb' }); for (const [x, z] of [[-108.4, 1.4], [-104.6, 1.6], [-108, -2], [-104.4, -2], [-107, -6], [-104, -8]]) { r.put('cardtable', x, z); for (const [dx, dz, a] of [[1, 0, -H], [-1, 0, H], [0, .85, PI], [0, -.85, 0]]) { r.put('chair', x + dx, z + dz, a, '#8a5a33'); if (rnd() < .75) r.p('man3', x + dx, z + dz, { act: rnd() < .6 ? 'eat' : 'sit', yaw: a, tool: pick(['pipe', 'glass', '', 'pipe']) }); } } r.back('bar', -106); r.p('steward', -106, -11.6, { act: 'work', yaw: 0 });
  r = R('C', -119, -110.5, -11, 11, 'Third-class general room', { floor: F.deal, wall: W.third, light: WARM, k: .92, lampAt: 'bulb' }); r.put('piano', -114.4, -4, 0, '#8a5a33'); r.sit('man3', 'stool', -114.4, -3.1, PI, '#8a5a33', { act: 'play', hat: 'none' }); r.p('man3', -112.8, -2.6, { act: 'fiddle', tool: 'violin', yaw: .3 }); r.sit('man3', 'stool', -116.4, -2.4, .3, '#8a5a33', { act: 'play', tool: 'accordion' });
  for (let i = 0; i < 9; i++) r.p(i % 2 ? 'woman3' : 'man3', -117.4 + (i % 5) * 1.35, .5 + (i % 3) * 1.0, { act: 'dance' }); for (const x of [-117.4, -112]) { r.put('settle', x, -5.6, 0); r.p('woman3', x - .4, -5.6, { act: 'sit', yaw: 0 }); r.p('man3', x + .4, -5.6, { act: 'sit', yaw: 0 }); }
  r = R('C', -131, -119.2, -9, 9, 'Steering gear', { floor: F.steel, wall: W.steelW, light: ENG, k: .85, lampAt: 'bulb' });
  steering(r); r.p('greaser', -123.6, 1.6, { act: 'work', yaw: PI, tool: 'oilcan' }); r.p('greaser', -120.4, 1.9, { act: 'idle', yaw: -H }); r.p('seaman', -126.2, 1.6, { act: 'work', yaw: PI });
}
let sceneRef = null; export const setScene = s => { sceneRef = s; };
function steering(r) { one(sceneRef, b => { const y = r.t; b.box(6.4, .3, 4.4, -123.4, y, -.6, '#3f4649'); b.cyl(.5, .6, 1.1, -122.3, y, 0, '#8d969a', { metal: .9, seg: 14 }); // quadrant and twin engines
    const g = new THREE.CylinderGeometry(3.0, 3.0, .28, 26, 1, false, PI * .8, PI * .4); b.add(g, '#59625f', -122.3, y + .8, 0, { ry: H, metal: .5 }); for (const z of [-1.9, 1.2]) { b.box(1.6, .9, .9, -126.1, y + .3, z, '#46685a'); b.cyl(.35, .35, .9, -126.5, y + 1.2, z, '#35504a', { seg: 12 }); b.cyl(.35, .35, .9, -125.7, y + 1.2, z, '#35504a', { seg: 12 }); b.rod(.6, .2, -125, y + .9, z, 'z', '#8d969a', { metal: .9, seg: 16 }); } }); }
function messTable(r, x, z, roles, p) { r.put('table3', x, z, 0, '#c9a878'); for (const s of [-1, 1]) { r.put('bench', x, z + s * .62); for (const dx of [-1.35, -.8, -.27, .27, .8, 1.35]) if (rnd() < p) r.p(pick(roles), x + dx, z + s * .62, { act: 'eat', yaw: s > 0 ? PI : 0, hat: 'none' }); } }

function dDeck() {
  dorm('D', 120.6, 131.5, -7, 7, 'Firemen’s quarters', 'stoker'); dorm('D', 107, 120.4, -10.5, 10.5, 'Firemen’s quarters', 'stoker');
  let r = R('D', 79.4, 106.7, -12.6, 12.6, 'Third-class open space', { floor: F.deal, wall: W.third, light: WARM, k: .85, lampAt: 'bulb' }); for (let x = 82; x < 106; x += 5) for (const z of [-6, 3.1]) r.put('post', x, z, 0, '#e4dfcf');
  for (const x of [81.6, 86.4, 91.6, 96.6, 101.8]) for (const z of [-1.5, -5, -9]) { r.put('settle', x, z, 0); for (const d of [-.6, 0, .6]) if (rnd() < .55) r.p(pick(['man3', 'woman3', 'woman3', 'man3']), x + d, z, { act: 'sit', yaw: 0, tool: pick(['', '', 'pipe', 'book']) }); }
  r.put('piano', 93.8, -11.9, 0, '#8a5a33'); r.p('man3', 90, .9, { act: 'fiddle', tool: 'violin', yaw: 0 }); r.sit('man3', 'stool', 91.2, .6, 0, '#8a5a33', { act: 'play', tool: 'accordion' }); for (let i = 0; i < 14; i++) r.p(i % 2 ? 'woman3' : 'man3', 84 + (i % 7) * 2.4 + rr(-.3, .3), i < 7 ? 1.4 : 2.6, { act: i % 4 === 3 ? 'wave' : 'dance' });
  for (let i = 0; i < 16; i++) { const a = rr(80.5, 106), b = clamp(a + rr(-9, 9), 80.5, 106); r.walk(pick(['man3', 'woman3', 'child3', 'child3']), a, rr(-11, 2.9), b, rr(-11, 2.9), { tool: '' }); } for (const x of [98.6, 103.6]) { r.put('table3', x, 1.6, 0, '#c9a878'); r.put('bench', x, 2.3); r.put('bench', x, .95); for (const d of [-1, -.3, .5, 1.1]) r.p(pick(['man3', 'woman3']), x + d, rnd() < .5 ? 2.3 : .95, { act: 'eat', yaw: rnd() < .5 ? PI : 0 }); }
  cabinBlock('D', 60.1, 79.2, 'first', 3.2); corridors('D', 48.7, 79.2, 'first', 3); cabinBlock('D', 48.7, 52, 'first', 3.3); cabinBlock('D', 52, 60.1, 'first', 4, { noInner: 1 }); lifts('D');
  hall('D', 'First-class reception room', STAIR, 35.8, 46.1, 13, { solid: 1, wall: W.white, fl: F.carpetRed });
  r = R('D', 27, 35.7, -13.4, 13.4, 'First-class reception room', { floor: F.carpetRed, wall: W.white, light: GOLD, k: 1, lampAt: 'chandelier', sides: 'NSW' });
  r.put('grand', 29.4, -1.4, .4); r.p('musician', 29.906, -.203, { yaw: PI + .4, act: 'play', name: 'Theodore Brailey', note: 'Pianist in the ship’s band.', must: 1 }); r.p('musician', 31.2, 1.2, { act: 'fiddle', tool: 'violin', yaw: .2, name: 'Wallace Hartley', note: 'Bandmaster, leading the quintet in the reception room.', must: 1 }); r.p('musician', 32.4, .6, { act: 'fiddle', tool: 'violin', yaw: -.2 }); r.sit('musician', 'stool', 33.4, 1.2, -.4, '#5d2c1b', { act: 'play', tool: 'cello' }); r.sit('musician', 'stool', 28.4, 1.6, .5, '#5d2c1b', { act: 'play', tool: 'cello' });
  for (const [x, z] of [[27.8, -4], [35, -4], [27.8, 2.9], [35, 2.8]]) r.put('palm', x, z); for (const [x, z] of [[29.6, -5.4], [33.4, -5.8], [31, -9], [34, -9.6]]) { r.put('teatable', x, z, 0, '#f2ecd8'); for (const [dx, dz, a] of [[.85, 0, -H], [-.85, 0, H], [0, -.85, 0]]) { r.put('armchair', x + dx, z + dz, a, '#5f8a6a'); if (rnd() < .7) r.p(rnd() < .5 ? 'lady' : 'gent', x + dx, z + dz, { act: 'sit', yaw: a }); } } for (const x of [28.6, 31.4, 34.2]) for (const z of [-3.4, -7.4]) r.put('column', x, z, 0, '#f6f2e6'); r.p('lady', 34.4, 2.2, { yaw: -1.8 }); r.p('gent', 34.9, 1.4, { yaw: -1.6 });
  r = R('D', -5.9, 18.9, -13.6, 13.6, 'First-class dining saloon', { floor: F.lino, wall: W.white, light: GOLD, k: 1.02, lampAt: 'chandelier' });
  for (const x of [-3.6, 1.2, 6.4, 11.6, 16.6]) for (const z of [-6.4, -11, 3.15]) r.put('column', x, z, 0, '#f6f2e6');
  let i = 0; for (const z of [1.7, -1.5, -4.6, -8.2, -11.4]) for (let x = -4.2 + (i++ % 2) * .6; x < 18; x += z === 1.7 || z === -4.6 ? 3.75 : 2.65) tableSet(r, x, z, z === 1.7 || z === -4.6 ? 8 : 4, ['lady', 'gent', 'gent', 'lady'], '#5f8a6a', 'swivel', { p: z > 1 ? .9 : z > -5 ? .62 : .35, hat: undefined });
  for (const [a, b, z] of [[-5, 18, .15], [17, -4, .2], [-4, 9, -3], [16, 4, -3.1], [-4, 17, -6.4], [16, -3, -9.8]]) r.walk('waiter', a, z, b, z, { act: 'carry', tool: 'tray' }); r.walk('waiter', 12, 3.1, 0, 3.1, { act: 'push', tool: 'trolley' }); for (const x of [-5, 18.2]) { r.put('sideboard', x + (x < 0 ? .1 : 0), -1.4, x < 0 ? H : -H); r.p('waiter', x + (x < 0 ? .9 : -.7), -1.4, { yaw: x < 0 ? -H : H, act: 'work' }); }
  // galleys
  r = R('D', -28.8, -14, -13.5, 13.5, 'First-class galley', { floor: F.tileR, wall: W.tile, light: WORK, k: 1.02 });
  for (const x of [-26.6, -23.8, -21, -18.2]) { r.put('range', x, -2.6); r.put('hood', x, -2.6, 0, null, 1, 1.72); r.p('chef', x - .5, -1.6, { yaw: PI, act: 'work', tool: pick(['pan', '', 'pan']) }); r.p('chef', x + .7, -1.6, { yaw: PI, act: 'work' }); }
  for (const x of [-27, -24, -21, -18, -15.4]) { r.put('worktable', x, .9); r.put('potrack', x, .9, 0, null, 1, 2.35); r.p('chef', x - .5, 1.7, { yaw: PI, act: 'work' }); if (rnd() < .7) r.p(pick(['chef', 'porter']), x + .6, .2, { yaw: 0, act: 'work' }); } for (const x of [-27, -23.6, -20.2, -16.8]) { r.put('oven', x, -12.6); r.put('worktable', x, -7.4); r.put('range', x, -10.2); r.p('chef', x, -6.6, { yaw: PI, act: 'work' }); }
  r.put('urn', -14.7, -1.4, -H); r.put('sink', -15.4, -5); for (const [a, b, z] of [[-28, -15, 2.7], [-15, -27, -.7], [-27, -16, -5.4]]) r.walk('waiter', a, z, b, z, { act: 'carry', tool: 'tray' }); r.p('chef', -19.6, 2.9, { yaw: PI, name: 'Charles Proctor', note: 'The chef, in charge of the first-class galley.', must: 1 }); r.p('porter', -15.4, -4.2, { yaw: PI, act: 'work' }); fireGlow(-22, Y.D + .5, 5, .22);
  r = R('D', -53.8, -47.1, -13.5, 13.5, 'Bakery and second-class pantry', { floor: F.tileR, wall: W.tile, light: WORK, k: 1 }); r.put('oven', -52.6, -1.6); r.put('oven', -50.6, -1.6); r.put('breads', -48.4, -1.4); r.put('worktable', -52, 1.0); r.put('worktable', -49.2, 1.0); r.p('baker', -52.4, 1.8, { yaw: PI, act: 'work', name: 'Charles Joughin', note: 'Chief baker. His ovens turned out fresh bread and rolls for every class.', must: 1 }); r.p('baker', -51.4, 1.8, { yaw: PI, act: 'work' }); r.p('baker', -49, 1.8, { yaw: PI, act: 'work' }); r.p('baker', -50.8, -.4, { yaw: PI, act: 'shovel' }); r.p('baker', -48.2, -.4, { yaw: PI, act: 'work' }); fireGlow(-51.6, Y.D + .5, 2.4, .35); r.put('sink', -51, -6); r.p('porter', -51, -5.3, { yaw: PI, act: 'work' }); r.back('shelves', -50);
  r = R('D', -75.8, -53.9, -13.3, 13.3, 'Second-class dining saloon', { floor: F.linoG, wall: W.oak, light: WARM, k: .98 }); for (let x = -73.6; x < -54.5; x += 3.7) for (const z of [1.7, -1.6, -5, -8.4, -11.4]) tableSet(r, x, z, 8, ['gent2', 'lady2', 'gent2', 'lady2', 'child2'], '#8a3a34', 'swivel', { p: z > 1 ? .85 : z > -4 ? .5 : .28, hat: undefined }); for (const x of [-71.6, -64.2, -56.8]) for (const z of [-3.3, 3.15]) r.put('column', x, z, 0, '#a8763c'); r.put('piano', -54.4, -3.2, -H, '#6a3320'); r.sit('gent2', 'stool', -55.3, -3.2, H, '#7a2b30', { act: 'play' }); for (const [a, b, z] of [[-75, -55, .05], [-56, -74, -3.3], [-74, -58, -6.8]]) r.walk('waiter', a, z, b, z, { act: 'carry', tool: 'tray' });
  r = R('D', -87.8, -75.9, -12.8, 12.8, 'Hospital and surgery', { floor: F.tileB, wall: W.crewB, light: COOL, k: .95 }); for (const x of [-86.4, -83.9, -81.4]) { r.put('bed1', x, -.6, H, '#e9ecec'); if (rnd() < .8) r.p('man3', x, -.6, { act: 'sleep', yaw: PI, dy: .5 }); } r.put('desk', -78.2, -.4); r.put('shelves', -77.2, -2.2, 0); r.p('officer', -79.8, .8, { yaw: -H, hat: 'none', coat: '#f3f0e6', act: 'work', name: 'Dr William O’Loughlin', note: 'Ship’s surgeon, with some 40 years at sea.', must: 1 }); r.p('stewardess', -82.6, .7, { yaw: PI, act: 'work' }); r.sit('child3', 'chair', -78.2, 1.8, PI, '#fff', {}); r.p('woman3', -77.4, 1.8, { yaw: -H });
  cabinBlock('D', -124, -88, 'third', 2.7); corridors('D', -124, -88, 'third', 5);
}

function eDeck() {
  dorm('E', 107, 130, -8, 8, 'Trimmers’ quarters', 'trimmer'); cabinBlock('E', 75.9, 106.7, 'third', 2.8); corridors('E', 75.9, 106.7, 'third', 4);
  dorm('E', 60, 75.6, -4.8, 4.8, 'Stewards’ dormitory', 'steward'); cabinBlock('E', 27, 75.6, 'first', 3.2, { noInner: 1 }); dorm('E', 27, 52, -4.8, 4.8, 'Saloon waiters’ dormitory', 'waiter'); dorm('E', -5.9, 19, -4.8, 4.8, 'Bedroom stewards’ dormitory', 'steward');
  // Scotland Road, the wide working passage on the port side
  passage('E', -62, 75.6, -8.8, -4.9, '“Scotland Road”, the crew’s main passage', 'crew', 56, { floor: F.lithoG, wall: W.crew, light: WORK, pri: 1.5 }); passage('E', -28, 75.6, 4.9, 6.35, 'First-class corridor', 'first', 5);
  cabins('E', -28, 75.6, -8.8, 5.2, -1, 'second', 3.2, 'Petty officers’ and tradesmen’s cabin'); cabinBlock('E', -28, 27, 'first', 3.2, { noInner: 1, noOuter: 1 }); cabins('E', -28, 27, 6.35, 7.7, 1, 'first', 3.2);
  let r = R('E', -27.8, -14, -4.8, 4.8, 'Engineers’ mess', { floor: F.lithoG, wall: W.crewB, light: WARM }); for (const [x, z] of [[-25, 1.7], [-20.8, 1.7], [-16.8, 1.7], [-24, -2.4], [-19, -2.4]]) tableSet(r, x, z, 8, ['engineer', 'electrician', 'engineer'], '#6d5a45', 'chair', { p: .5, hat: 'none' }); r.back('sideboard', -21); r.walk('steward', -27, -.3, -15, -.3, { act: 'carry', tool: 'tray' });
  cabinBlock('E', -99.8, -47.2, 'second', 3.1); corridors('E', -99.8, -62.2, 'second', 6); passage('E', -62, -47.2, 4.9, 6.35, 'Second-class corridor', 'second', 3); cabinBlock('E', -124, -100.2, 'third', 2.6); corridors('E', -124, -100.2, 'third', 4);
}

function fDeck() {
  cabinBlock('F', 107, 128, 'third', 2.6); cabinBlock('F', 85.6, 106.7, 'third', 2.7); corridors('F', 85.6, 106.7, 'third', 3);
  let r = R('F', 76.0, 85.4, -5, 5, 'Squash racquet court', { bare: true, floor: null, ceil: null, wall: [0, '#e9e4d4', '#e9e4d4'], light: [255, 246, 226], k: 1, lampAt: 'bulb' }); // upper half; the floor is on G deck
  r = R('F', 60, 75.6, -4.9, 4.9, 'Linen store and drying room', { floor: F.lithoG, wall: W.crew, light: WORK }); for (let x = 61.6; x < 75; x += 2.5) { r.put('linenrack', x, -.6); r.put('linenrack', x, -4.2); } for (const x of [62.8, 66.4, 70.6, 73.6]) r.p(pick(['steward', 'stewardess']), x, .5, { act: 'work', yaw: PI, tool: rnd() < .5 ? 'towel' : '' }); r.put('worktable', 68.6, 2.2); r.p('stewardess', 68.4, 2.9, { act: 'work', yaw: PI });
  cabins('F', 60, 75.6, -6.35, 7, -1, 'third', 2.7); cabins('F', 60, 75.6, 6.35, 7, 1, 'third', 2.7); corridors('F', 60, 75.6, 'third', 3); cabins('F', 27, 60, 6.35, 7, 1, 'third', 2.7, 'Stewards’ cabin'); cabins('F', -24, 27, 9.6, 4.2, 1, 'third', 2.7, 'Crew cabin');
  // swimming bath
  r = R('F', 42, 51.9, -7.6, 5, 'Swimming bath', { floor: F.tileB, wall: W.tile, light: [226, 240, 236], k: 1.05 }); const px0 = 42.9, px1 = 51.1, pz0 = -3.4, pz1 = 1.7;
  slab(px0, r.y, pz0, px1, r.y + .82, pz1, 6, '#dfeceb', '#5f9fa8', .9, { zone: 'M' }); slab(px0 + .2, r.y + .8, pz0 + .2, px1 - .2, r.y + .85, pz1 - .2, 2, '#4fb0c4', '#63bfd0', .6, { zone: 'M' });
  for (const [x, z] of [[px0, pz0], [px1, pz0], [px0, pz1], [px1, pz1]]) r.put('rivlamp', x, z, 0, null, 1, .8); for (let i = 0; i < 5; i++) { const z = pz1 - .7 - i * .85; r.p('swimmer', px0 + .9, z, { act: 'swim', to: [px1 - .9, z], dy: .8, must: 1 }); } r.p('swimmer', 44, 2.9, { act: 'idle', yaw: PI }); r.p('swimmer', 47.4, 2.4, { act: 'wave', yaw: PI }); r.p('attendant', 50.4, 2.9, { tool: 'towel', yaw: PI }); for (const x of [43.4, 45.2, 47, 48.8, 50.6]) r.back('door', x, 0, '#8a5a33', 0); r.put('ladder', 49.6, 1.85, 0, '#cfa24a', [1, 1, 1]);
  // Turkish baths
  r = R('F', 34, 41.6, -7.6, 5, 'Turkish bath cooling room', { floor: F.tileG, wall: W.turk, light: [255, 180, 104], k: .9, lampAt: 'chandelier' }); r.put('fountain', 37.8, -.6); for (const [x, z, a] of [[35.4, 2, .1], [38, 2.3, 0], [40.4, 2, 0], [35.6, -3.4, 0], [39.8, -3.4, 0], [37.6, -6, 0]]) { r.put('lounger', x, z, a, '#a8462f'); if (rnd() < .85) r.p('swimmer', x + .1, z, { act: 'sleep', yaw: H, dy: .44, coat: '#f3efe2', must: 1 }); } for (const x of [34.8, 40.8]) for (const z of [-2, 3]) r.put('column', x, z, 0, '#c79a4a'); r.p('attendant', 36.8, .9, { act: 'carry', tool: 'tray', to: [40.4, .7] });
  r = R('F', 27.1, 33.9, -7.6, 5, 'Hot room and shampooing room', { floor: F.tileR, wall: W.tile, light: [255, 204, 150], k: .9 }); for (const x of [28.6, 31.8]) { r.put('lounger', x, 1.6, 0, '#e6e2d4'); r.p('swimmer', x, 1.6, { act: 'sleep', yaw: H, dy: .44 }); r.p('attendant', x + .2, .9, { act: 'work', yaw: 0 }); r.put('tub', x, -2); } r.p('swimmer', 31.8, -2, { act: 'sit', yaw: H, dy: .1 });
  r = R('F', -5.9, 18.9, -9.5, 9.5, 'Third-class dining saloon', { floor: F.linoG, wall: W.third, light: WARM, k: .98 }); for (let x = -3.9; x < 18; x += 3.9) for (const z of [1.9, -1, -3.9, -6.8]) { r.put('table3', x, z, 0, '#f0ede2'); for (const s of [-1, 1]) for (const dx of [-1.35, -.8, -.27, .27, .8, 1.35]) { r.put('chair', x + dx, z + s * .72, s > 0 ? PI : 0, '#9a6a3e'); if (rnd() < (z > 0 ? .85 : z > -3 ? .55 : .35)) r.p(pick(['man3', 'woman3', 'man3', 'woman3', 'child3']), x + dx, z + s * .72, { act: 'eat', yaw: s > 0 ? PI : 0, hat: undefined }); } } for (const [a, b, z] of [[-5, 18, .45], [17, -4, -2.4], [-4, 16, -5.3]]) r.walk('steward', a, z, b, z, { act: 'carry', tool: 'tray' });
  r = R('F', -23.8, -14, -9.5, 9.5, 'Third-class galley', { floor: F.tileR, wall: W.tile, light: WORK, k: 1 }); for (const x of [-22, -19]) { r.put('range', x, -2); r.put('hood', x, -2, 0, null, .95, 1.6); r.p('chef', x, -1, { yaw: PI, act: 'work', tool: 'pan' }); } r.put('oven', -16, -2, 0); r.put('sink', -22.6, 1.0); r.put('worktable', -19.4, 1.2); r.put('worktable', -16.4, 1.2); r.p('porter', -22.6, 1.8, { yaw: PI, act: 'work' }); r.p('chef', -19.4, 2.0, { yaw: PI, act: 'work' }); for (const d of [-.6, .3]) r.sit('porter', 'stool', -16.4 + d, 2.3, PI, '#8a5a33', { act: 'eat', note: 'Peeling potatoes. The ship sailed with 40 tons of them.' }); r.put('sack', -15, 2.5, 0, '#a8966c'); r.put('sack', -15.4, 3.0, 0, '#a8966c'); r.p('baker', -16, -.8, { yaw: PI, act: 'shovel' });
  r = R('F', -61.9, -47.2, -9, 5, 'Engineers’ workshop', { floor: F.steel, wall: W.steelW, light: ENG, k: .95, lampAt: 'bulb' }); for (const x of [-60, -56.6, -53.2, -49.8]) { r.put('workbench', x, -1.4); r.p(pick(['engineer', 'greaser', 'electrician']), x, -.7, { yaw: PI, act: 'work', tool: pick(['wrench', '']) }); r.put('workbench', x, -8.4); } r.put('pump', -58, 1.6); r.put('case2', -51, 1.8, .2, '#7a6246', .8); r.p('greaser', -57.2, 2.6, { act: 'scrub', yaw: PI }); r.p('engineer', -53, 1.6, { act: 'idle' });
  cabinBlock('F', -99.8, -62.6, 'second', 3); corridors('F', -99.8, -62.6, 'second', 4); cabinBlock('F', -118, -100.4, 'third', 2.6); corridors('F', -118, -100.4, 'third', 3);
}

// Alternate strokes half a swing apart. The contacts follow both players as
// they cross the court. Between contacts the ball reflects off the front wall.
let rally;
function squashCourt(r) {
  const red = '#a34231';
  one(sceneRef, b => {
    for (const y of [.5, 1.65, 4.42]) b.box(9.2, .052, .02, r.cx, r.y + y, -4.92, red);
    for (const sign of [-1, 1]) {
      const wall = r.cx + sign * 4.615;
      b.bar([wall, r.y + 4.42, -4.91], [wall, r.y + 2.2, 4.87], .024, red);
      b.box(.05, .007, 1.63, r.cx + sign * 3.03, r.t + .002, 1.17, red);
      b.box(1.59, .007, .05, r.cx + sign * 3.82, r.t + .002, 1.96, red);
    }
    b.box(9.2, .007, .05, r.cx, r.t + .002, .38, red);
    b.box(.05, .007, 4.5, r.cx, r.t + .002, 2.63, red);
  });
  const a = r.p('player', 78.8, .2, { act: 'racket', tool: 'racket', yaw: PI, name: 'Fred Wright', note: 'Squash professional, giving a lesson.', must: 1 });
  const b = r.p('player', 82.6, -.4, { must: 1, act: 'racket', tool: 'racket', yaw: PI });
  b.phase = (a.phase + .5) % 1;
  const ball = one(sceneRef, k => k.sph(.043, 0, 0, 0, '#30231a', { seg: 10 }), { shadow: false });
  ball.name = 'Squash ball';
  const contact = (player, t) => {
    const ph = player.phase * 2 * PI, w = t * 1.1 * (.85 + .3 * player.seed) + ph;
    const yaw = player.yaw + .7 * Math.sin(w * 1.1);
    const head = new THREE.Vector3(.246, 2.26, .416).multiplyScalar(player.scale);
    return head.applyAxisAngle(up, yaw).add(posOf(player, t));
  };
  const up = new THREE.Vector3(0, 1, 0), step = PI / 2.3, first = (PI / 2 - a.phase * 2 * PI) / 2.3;
  const wallZ = -4.87, players = [a, b];
  let stroke = null, start, end, bounce;
  rally = t => {
    const n = Math.floor((t - first) / step);
    if (stroke !== n) {
      stroke = n;
      start = contact(players[n & 1], first + n * step);
      end = contact(players[(n + 1) & 1], first + (n + 1) * step);
      const out = start.z - wallZ, back = (end.z - wallZ) / .86;
      bounce = out / (out + back);
    }
    const u = (t - first) / step - n, p = ball.position.lerpVectors(start, end, u);
    p.y += .5 * 9.81 * step * step * u * (1 - u);
    p.z = u <= bounce ? lerp(start.z, wallZ, u / bounce) : lerp(wallZ, end.z, (u - bounce) / (1 - bounce));
  };
  rally(40);
}
export const updateCourt = t => rally?.(t);

function gDeck() {
  dorm('G', 107, 122, -7, 7, 'Greasers’ and leading firemen’s quarters', 'greaser'); dorm('G', 97, 106.7, -9, 9, 'Third-class open berths', 'man3');
  let r = R('G', 85.6, 96.8, -10.5, 10.5, 'Post office', { floor: F.deal, wall: W.wood, light: WORK, k: .95, lampAt: 'bulb' });
  for (const x of [87.2, 89.8, 92.4, 95]) { r.put('sorting', x, -.9); if (x < 94) r.p('postal', x - .3, 0, { yaw: PI, act: 'work', tool: 'letter', must: 1, note: 'Sorting letters into the pigeonholes, state by state and town by town.' }); r.put('sorting', x, -5.6); } r.put('counter', 88.4, 2.1); r.p('postal', 88.4, 2.8, { yaw: PI, act: 'work', name: 'Oscar Woody', note: 'Sea post clerk. Five clerks sorted the mail on passage between ports.', must: 1 }); for (let i = 0; i < 9; i++) r.put('mailbag', 90.4 + (i % 5) * .62 + rr(-.1, .1), 1.6 + (i > 4) * .7, rr(0, 6)); r.p('postal', 94.4, 1.6, { act: 'walk', tool: 'mailbag', to: [86.6, 1.4], must: 1 });
  r = R('G', 76.0, 85.4, -5, 5, 'Squash racquet court', { bare: true, floor: F.parquet, wall: [0, '#f0ebdc', '#f0ebdc'], light: [255, 246, 226], k: 1.05, h: Y.E - Y.G - .3, ceil: null, lampAt: null }); squashCourt(r);
  for (const s of [-1, 1]) { cabins('G', 76, 85.4, s * 5.1, 6, s, 'third', 2.8); }
  // cold stores aft
  const store = (x0, x1, name, fn, light = COOL, wall = W.cork) => { const q = R('G', x0, x1, -10.6, 10.6, name, { floor: F.lithoG, wall, light, k: .82, lampAt: 'bulb' }); fn(q); return q; };
  store(-67, -62.6, 'Beef and mutton store', q => { for (let x = -66.4; x < -63; x += .65) for (const z of [2.2, 1.1, 0, -1.2, -2.6, -4, -6]) if (rnd() < .85) q.put('meat', x, z, rr(0, 6)); q.p('butcher', -64.4, 2.9, { act: 'work', yaw: PI }); q.p('butcher', -65.8, 2.9, { act: 'haul', yaw: PI }); });
  store(-71, -67.1, 'Fish, bacon and dairy', q => { for (let x = -70.2; x < -67.4; x += .85) for (const z of [-1, -3, -5]) { q.put('crate', x, z, 0, pick(['#c9b48a', '#b8a078'])); if (rnd() < .6) q.put('crate', x, z, .1, '#c9b48a', .9, .71); } q.put('shelves', -69, -.2, 0); q.p('storekeeper', -68.6, 1, { act: 'work', yaw: PI }); q.put('barrel', -70.2, 1.8, 0, '#a87a4a'); q.put('barrel', -69.6, 2.4, 0, '#a87a4a'); });
  store(-75.6, -71.1, 'Wine, beer and spirits', q => { for (const x of [-74.4, -72.3]) { q.put('winerack', x, -.6); q.put('winerack', x, -4); } for (let i = 0; i < 6; i++) q.put('barrel', -74.8 + (i % 4) * .75, 1.6 + (i > 3) * .8, 0, '#8a5a33'); q.p('storekeeper', -73.4, .5, { act: 'work', yaw: PI }); q.p('steward', -72, 2.4, { act: 'walk', to: [-75, .4], tool: 'tray' }); }, WARM, W.wood);
  store(-81.4, -75.7, 'Fruit, vegetable and flour stores', q => { for (let x = -80.8; x < -76; x += .8) for (const z of [-.6, -1.6, -3.4, -5]) { const n = rnd() < .5 ? 'sack' : 'crate'; q.put(n, x, z, rr(-.2, .2), n === 'sack' ? '#d8c9a2' : '#b9986a'); if (n === 'crate' && rnd() < .6) q.put('crate', x, z, .1, '#a8875a', .85, .71); } q.put('barrel', -76.4, 1.8, 0, '#a87a4a'); q.p('storekeeper', -78.4, .6, { act: 'haul', yaw: PI }); q.p('porter', -77, 1.4, { act: 'walk', to: [-80.8, 2.4], tool: 'mailbag' }); }, WARM);
  cabinBlock('G', -116, -81.9, 'third', 2.6, { noOuter: 0 }); corridors('G', -100, -81.9, 'third', 3);
}

function holds() {
  const cargo = (deck, x0, x1, name, n, o = {}) => { const h = NEXT[deck] - Y[deck] - .2; const r = R(deck, x0, x1, -13, 13, name, { floor: F.deal, wall: null, light: DIM, k: .62, lampAt: 'bulb', ceil: null, ...o });
    for (let x = x0 + .8; x < x1 - .5; x += rr(.95, 1.7)) for (let z = 2.7; z > -hb(x, r.y) + 1; z -= rr(1.0, 1.9)) { if (rnd() > n) continue; const k = pick(['crate', 'crate', 'case2', 'barrel', 'bale', 'sack', 'crate']), t = k === 'barrel' ? pick(['#8a5a33', '#a87a4a']) : pick(['#b9986a', '#a8875a', '#c9b48a', '#8f7a56', '#7f8a78']); r.put(k, x, z, rr(-.12, .12), t); if (rnd() < .7 && h > 1.8) r.put(k === 'case2' ? 'crate' : k, x + rr(-.1, .1), z, rr(-.2, .2), t, .92, { crate: .71, case2: .91, barrel: .85, bale: .75, sack: .4 }[k]); } return r; };
  let r = cargo('orlop', 107, 120.3, 'Hold no. 1, cargo', .8); r.p('storekeeper', 112, 3.0, { act: 'idle' }); cargo('lorlop', 107, 120.3, 'Hold no. 1, cargo', .85); cargo('tank', 107, 120, 'Hold no. 1, cargo', .9);
  r = cargo('orlop', 91.8, 106.6, 'First-class baggage', 0); for (let x = 92.6; x < 106; x += 1.15) for (let z = 1.6; z > -7; z -= 1.5) { if (rnd() > .82) continue; r.put('trunk', x, z, rr(-.15, .15), pick(['#6d4a2a', '#3a4a3c', '#4a2f24', '#7a2b30', '#2f3f52'])); if (rnd() < .7) r.put('trunk', x, z, rr(-.2, .2), pick(['#6d4a2a', '#8a6a42', '#4a2f24']), .92, .5); if (rnd() < .5) r.put('case', x, z, rr(0, 3), pick(['#8a6a42', '#4a3a2c']), 1, .98); } r.p('steward', 96, 2.7, { act: 'haul', yaw: PI }); r.p('steward', 101, 2.8, { act: 'walk', tool: 'bag', to: [94, 2.8] });
  r = cargo('lorlop', 91.8, 106.6, 'Hold no. 2, cargo', .75); r = cargo('tank', 91.8, 106.6, 'Hold no. 2, motor car', 0, { light: WARM, k: .8 }); r.put('car', 98.4, .8, 0); r.p('gent', 100.8, 2.1, { yaw: -2, note: 'Come down to look over the Renault that belongs to a first-class passenger.' }); r.p('seaman', 95.6, 1.6, { act: 'scrub', yaw: 1.4 }); for (const x of [92.8, 94, 103, 104.2, 105.4]) for (const z of [-1, -2.6, -4.4]) r.put('crate', x, z, 0, pick(['#b9986a', '#a8875a']));
  r = R('orlop', 76, 91.2, -11, 11, 'Mail hold', { floor: F.deal, wall: null, light: WORK, k: .8, lampAt: 'bulb', ceil: null }); for (let i = 0; i < 150; i++) { const x = rr(76.8, 90.4), z = rr(-8, 1.8); r.put('mailbag', x, z, rr(0, 6), null, rr(.9, 1.15), rnd() < .5 ? 0 : .55); } r.p('storekeeper', 80, 2.6, { act: 'haul', yaw: PI }); r.p('storekeeper', 86, 2.7, { act: 'walk', tool: 'mailbag', to: [78, 2.7] }); r.p('storekeeper', 88.6, 2.6, { act: 'haul', yaw: PI });
  cargo('lorlop', 76, 91.2, 'Hold no. 3, cargo', .8); cargo('tank', 76, 91.2, 'Hold no. 3, cargo', .85);
  // forepeak: chain locker
  r = R('orlop', 120.7, 127, -5, 5, 'Chain locker', { floor: F.steel, wall: W.dark, light: DIM, k: .5, ceil: null, lampAt: 'bulb' }); r.put('chainpile', 122.4, 1.1); r.put('chainpile', 122.4, -1.1); r.put('chainpile', 124.2, .6, 0, null, .8);
  // aft: refrigerating plant, cargo, fresh water
  r = R('orlop', -81.4, -62.6, -11, 11, 'Refrigerating engines and cargo', { floor: F.steel, wall: null, light: COOL, k: .75, lampAt: 'bulb', ceil: null }); for (const x of [-79, -74.6, -70]) { r.put('refrig', x, .8); r.put('refrig', x, -3.6); } r.p('greaser', -76.6, 1.8, { act: 'work', yaw: -H, tool: 'oilcan' }); r.p('engineer', -72.4, 2.2, { act: 'idle', yaw: PI }); for (const z of [-1, 1.6]) r.put('crate', -65.6, z, 0, '#b9986a'); r.put('case2', -64, .2, 0, '#8f7a56');
  cargo('orlop', -100, -81.9, 'Hold no. 5, cargo', .8); cargo('orlop', -112, -100.4, 'Hold no. 6, cargo', .8);
}

function machinery() {
  // stokeholds
  const BR = [['Boiler room 6', BULK.E, BULK.D], ['Boiler room 5', BULK.F, BULK.E], ['Boiler room 4', BULK.G, BULK.F], ['Boiler room 3', BULK.H, BULK.G], ['Boiler room 2', BULK.J, BULK.H], ['Boiler room 1', BULK.K, BULK.J]];
  BR.forEach(([name, x0, x1], i) => {
    const single = i === 5, r = R('tank', x0 + .1, x1 - .1, -14, 14, name, { floor: F.steel, wall: null, light: BOIL, k: 1, h: Y.F - Y.tank - .2, ceil: '#3b4042', lampAt: 'bulb' }), xc = (x0 + x1) / 2, L = single ? 1.85 : 3.05, xb = single ? xc - 1.2 : xc;
    const zs = i === 0 ? [2.63, -2.63, -7.9] : [0, -5.3, -10.6];
    for (const s of single ? [1] : [-1, 1]) {
      const fx = xb + s * L, bx = s > 0 ? x1 - 1.0 : x0 + 1.0; // furnace face and bunker
      for (const z of [2.4, .4, -1.7, -3.8, -6, -8.2, -10.4]) { r.put('coalpile', bx, z, rr(0, 6), null, rr(.95, 1.25)); if (rnd() < .6) r.put('coalpile', bx + s * .1, z + .7, rr(0, 6), null, 1.0, .5); }
      slab(bx - s * 1.0 - .04, r.y, -13.5, bx - s * 1.0 + .04, r.y + 1.05, 13.5, 5, '#4a4f51', '#2b2f31', .9, { zone: 'M' });
      for (const z of zs) { for (const dz of [-1.0, .35, 1.4]) { if (z + dz > 3.2) continue; r.p('stoker', fx + s * rr(1.25, 1.6), z + dz, { act: 'shovel', tool: 'shovel', yaw: -s * H + rr(-.2, .2), note: pick(['Feeding a furnace. The boilers burned some 600 tons of coal a day.', 'Working four hours on, eight off, in the heat of the stokehold.', 'Firing to the beat of the Kilroy stoking indicator, which tells every stokehold when to open which door.']) }); }
        r.put('coalpile', fx + s * 2.25, z + rr(-.4, .4), rr(0, 6), null, .55); r.put('ashcan', fx + s * .75, z + 2.0 > 3.3 ? z - 2 : z + 2.0); }
      r.p('trimmer', bx - s * 1.6, 2.9, { act: 'push', tool: 'barrow', to: [bx - s * 1.6, -8], note: 'Trimmer, wheeling coal from the bunkers to the firemen.' }); r.p('trimmer', bx - s * .4, .9, { act: 'shovel', tool: 'shovel', yaw: s * H, dy: .55 }); r.p('trimmer', bx - s * .3, -3.4, { act: 'shovel', tool: 'shovel', yaw: s * H, dy: .55 }); r.put('barrow', bx - s * 1.7, -9.6, H);
      // ladder and catwalk
      for (let y = 0; y < 7; y++) r.put('ladder', s > 0 ? x1 - .35 : x0 + .35, 2.9, H, '#c9c2ae', 1, y); r.put('gauge', fx + s * .35, -2.65, s * H, null, 1.4, 2.6);
    }
    slab(x0 + .3, r.y + 5.95, 1.9, x1 - .3, r.y + 6.0, 2.9, 10, '#5a6163', '#2b2f31', .9, { zone: 'M' }); r.p('stoker', xc + 1, 2.4, { act: 'idle', dy: 6, note: 'Leading fireman, checking the water gauges from the gratings.' }); r.p('greaser', x0 + 3, 2.4, { act: 'walk', to: [x1 - 3, 2.4], dy: 6, T: 40 });
    r.p('engineer', fxClamp(xc + L + 2.6, x0, x1), 1.6, { act: 'idle', yaw: -H, note: 'Engineer of the watch, keeping the steam pressure at 215 pounds.' }); for (let k = 0; k < 4; k++) r.put('valve', lerp(x0 + 2, x1 - 2, k / 3), 2.1, 0, null, 1, 6.0);
  });
  // steam mains along the ship
  one(sceneRef, b => { for (const [y, z, rad, c] of [[10.4, 1.6, .3, '#d8d3c4'], [10.7, -1.6, .3, '#d8d3c4'], [9.9, 2.5, .12, C.copper], [11.1, .4, .1, '#8f2b26'], [10.1, -.2, .14, '#3f6b57']]) { b.rod(rad, 99, 26, y, z, 'x', c, { seg: 10, metal: .3 }); for (let x = -22; x < 74; x += 4.35) b.rod(rad + .07, .16, x, y, z, 'x', '#8d969a', { seg: 10, metal: .8 }); } });

  let r = R('tank', BULK.L + .1, BULK.K - .1, -14, 14, 'Reciprocating engine room', { floor: F.steel, wall: null, light: ENG, k: .95, h: Y.F - Y.tank - .2, ceil: null, lampAt: null, lamps: true });
  lightRoom(-43.4, -25.6, Y.F, Y.E, ENG, .8, true); const ex = r.cx;
  r.put('telegraph', ex, 1.6, H); r.put('telegraph', ex, 2.4, H); r.put('engboard', ex - 2.6, -.4, 0); r.put('engboard', ex + 2.6, -.4, 0); r.put('desk', ex + 4.6, .6);
  r.p('engineer', ex - .9, 1.7, { yaw: H, act: 'idle', name: 'Joseph Bell', note: 'Chief Engineer, on the starting platform between the two main engines.', must: 1 }); r.p('engineer', ex + 2.4, .5, { yaw: PI, act: 'work' }); r.p('engineer', ex - 2.6, .5, { yaw: PI, act: 'work' }); r.p('engineer', ex + 4.6, 1.3, { yaw: PI, act: 'eat', dy: 0 });
  for (let i = 0; i < 5; i++) { const x = r.x0 + 2.4 + i * 4; r.p('greaser', x, -2.45, { yaw: PI, act: 'work', tool: 'oilcan', note: 'Greaser, oiling the bearings by feel as the cranks swing past.' }); r.p('greaser', x + 1.4, -3.3, { yaw: PI, act: 'work', dy: 4.55, tool: pick(['oilcan', 'wrench']) }); if (i % 2) r.p('engineer', x, -3.3, { act: 'walk', to: [x + 5 > r.x1 - 1 ? x - 6 : x + 5, -3.3], dy: 4.55 }); r.p('greaser', x + .6, -3.3, { yaw: PI, act: 'idle', dy: 7.05 }); }
  for (const x of [r.x0 + 1.2, r.x1 - 1.4]) { r.put('pump', x, 1.6); r.put('pump', x, -.8); for (let y = 0; y < 10; y++) r.put('ladder', x > r.cx ? r.x1 - .3 : r.x0 + .3, 2.8, H, '#c9c2ae', 1, y); } { const q = r.p('greaser', r.x0 + .75, 2.8, { act: 'climb', yaw: -H, T: 26 }); q.to = [q.x, q.y + 8, q.z]; }

  r = R('tank', BULK.M + .1, BULK.L - .1, -14, 14, 'Turbine engine room', { floor: F.steel, wall: null, light: ENG, k: .95, h: Y.F - Y.tank - .2, ceil: '#8a8f8c', lampAt: null }); r.put('condenser', -53.6, -8.6); r.put('condenser', -53.6, 8.6); r.put('evap', -48.6, 3.0); r.put('pump', -58.6, 2.9); r.put('pump', -60.8, 2.2); r.put('pump', -60.8, -3.6); r.put('engboard', -55.4, 2.9, 0); r.p('engineer', -56.4, 2.95, { yaw: H, act: 'work' }); r.p('greaser', -57.6, 2.9, { act: 'walk', to: [-50.6, 2.95] }); r.p('greaser', -59.6, 2.3, { yaw: PI, act: 'work', tool: 'oilcan' }); r.p('engineer', -51, 3.0, { yaw: PI, act: 'idle', note: 'Third engineer, minding the 16,000 horsepower exhaust-steam turbine.' });
  slab(-62, 8.3, -4.5, -45.4, 8.36, 3.0, 10, '#5a6163', '#2b2f31', .9, { zone: 'M' }); r.put('evap', -58.6, .6, 0, null, 1, 6.6); r.put('evap', -54.4, .6, 0, null, 1, 6.6); r.put('tank', -49.6, .6, 0, '#9aa39b', .9, 6.6); r.put('tank', -47, .6, 0, '#9aa39b', .9, 6.6); r.p('greaser', -56.6, 2.2, { yaw: PI, act: 'work', dy: 6.6, tool: 'wrench' }); r.p('engineer', -51.6, 2.2, { act: 'walk', to: [-46, 2.3], dy: 6.6 });

  r = R('tank', BULK.N + .1, BULK.M - .1, -13, 13, 'Electric engine room', { floor: F.steel, wall: null, light: [255, 232, 190], k: 1, h: Y.orlop - Y.tank - .2, ceil: '#8a8f8c', lampAt: null }); for (const x of [-77, -68.2]) for (const z of [2.2, -3.4]) r.put('dynamo', x, z); r.put('switchgear', -73, -5.6); r.put('switchgear', -69.6, -5.6);
  for (const [x, z, a] of [[-79.4, 3.3, PI], [-72.8, 1.8, -H], [-72.2, 1.2, H], [-65.0, 3.3, PI]]) r.p(pick(['electrician', 'greaser']), x, z, { yaw: a, act: 'work', tool: pick(['oilcan', 'wrench', '']) }); r.p('electrician', -73, -4.6, { yaw: PI, act: 'work', name: 'Peter Sloan', note: 'Chief Electrician. Four 400-kilowatt sets lit some 10,000 lamps.', must: 1 }); r.p('electrician', -69.8, -4.7, { yaw: PI, act: 'work' });

  r = R('tank', BULK.O + .1, BULK.N - .1, -11, 11, 'Shaft tunnels and fresh-water tanks', { floor: F.steel, wall: null, light: DIM, k: .7, h: Y.orlop - Y.tank - .2, ceil: null, lampAt: 'bulb' }); for (let x = -98.6; x < -82.4; x += 2.2) r.put('tank', x, -2.9, 0, '#8a9a98', .95); r.p('greaser', -96, 1.1, { act: 'walk', to: [-84, 1.1], tool: 'oilcan', note: 'Greaser, walking the shaft tunnel to feel each bearing for heat.' }); r.p('greaser', -90, 1.1, { act: 'work', yaw: PI, tool: 'oilcan' });
  r = R('tank', -117.6, BULK.O - .1, -6, 6, 'Shaft tunnel, aft', { floor: F.steel, wall: null, light: DIM, k: .65, h: Y.orlop - Y.tank - .2, ceil: null, lampAt: 'bulb' }); r.p('greaser', -108, 1.1, { act: 'walk', to: [-102, 1.1], tool: 'oilcan' }); r.put('pump', -104, 1.9);
}
const fxClamp = (x, a, b) => clamp(x, a + 2.2, b - 2.2);

function outside() {
  const at = (role, deck, x, z, o = {}) => person(role, x, Y[deck] + .02, z, { where: o.where, ...o });
  const stroll = (roles, deck, xa, xb, zf, n, where, span = 26) => { for (let i = 0; i < n; i++) { const a = rr(xa, xb), b = clamp(a + (rnd() < .5 ? -1 : 1) * rr(6, span), xa, xb), z = zf(a), r = pick(roles); person(r, a, Y[deck] + .02, z, { act: 'walk', to: [b, Y[deck] + .02, zf(b) * .5 + z * .5], where, tool: r === 'gent' || r === 'gent2' ? pick(['cane', '', 'pipe']) : r.startsWith('lady') ? pick(['parasol', '', '']) : r === 'child1' ? 'hoop' : '' }); } };
  // A deck promenade: deck chairs and walkers
  for (const s of [-1, 1]) { for (let x = -58; x < 66; x += 1.05) { if (rnd() < .3) continue; const z = s * 10.45; if (hb(x, 22.4) < 13.4) continue; put('deckchair', x, Y.A + .02, z, s > 0 ? 0 : PI, pick(['#d8cba8', '#b7c4c9', '#c9a98a'])); if (rnd() < (s < 0 ? .22 : .16)) person(pick(['lady', 'gent', 'lady']), x, Y.A - .02, z, { act: 'sit', yaw: s > 0 ? 0 : PI, tool: pick(['book', '', '']), where: 'Promenade deck' }); }
    stroll(['gent', 'lady', 'gent', 'lady', 'child1', 'steward'], 'A', -70, 68, x => s * (Math.min(13.2, hb(x, 22.4) - .9) - rr(0, 1)), 15, 'Promenade deck'); }
  // boat deck, first class forward and second class aft
  for (const s of [-1, 1]) { stroll(['gent', 'lady', 'gent', 'officer'], 'boat', -14, 62, () => s * rr(9, 10.6), 13, 'Boat deck'); stroll(['gent2', 'lady2', 'child2'], 'boat', -71, -44, () => s * rr(9, 10.6), 8, 'Boat deck, second-class promenade', 14); for (const x of [43.6, -40.2]) for (const d of [-2, 1.5]) person('seaman', x + d, Y.boat + .02, s * 10.7, { act: 'work', yaw: s > 0 ? 0 : PI, where: 'Lifeboat', note: 'Checking the falls and covers. She carried 20 boats with room for 1,178.' }); }
  person('gent', 24.6, Y.boat + .02, 9.6, { act: 'walk', to: [-2, Y.boat + .02, 9.6], where: 'Boat deck', name: 'Thomas Andrews', note: 'Managing director at Harland & Wolff, whose design office drew the ship. He toured her daily, taking notes.', tool: 'book', must: 1 });
  person('seaman', 58, Y.boat + .02, -8.6, { act: 'scrub', where: 'Boat deck' }); person('seaman', 46, Y.boat + .02, 9.8, { act: 'work', tool: 'broom', where: 'Boat deck' }); person('seaman', -20, Y.boat + .02, -9, { act: 'work', tool: 'broom', where: 'Boat deck' });
  person('gent', -20, Y.boat + .02, 3.0, { act: 'idle', tool: 'pipe', where: 'Boat deck' }); person('lady', -19, Y.boat + .02, 3.0, { act: 'idle', where: 'Boat deck', yaw: -H }); for (let i = 0; i < 9; i++) person(pick(['gent', 'lady']), rr(-22, -14.4), Y.boat + .02, rr(-3, 3.2), { where: 'Boat deck', act: i % 3 ? 'idle' : 'wave' });
  // crow's nest
  const nx = 90.6 - (37.6 - Y.C) * .12 + .55; person('lookout', nx + .25, 37.63, .35, { act: 'look', yaw: H - .2, where: 'Crow’s nest', name: 'Frederick Fleet', note: 'Lookout. The nest had no binoculars on this voyage, as he later told the inquiry.', must: 1 }); person('lookout', nx + .1, 37.63, -.4, { act: 'look', yaw: H + .3, where: 'Crow’s nest', name: 'Reginald Lee', note: 'Lookout, sharing the two-hour trick in the nest.', must: 1 });
  // forecastle
  for (const [x, z, a, act, tool] of [[122.6, 2.6, -H, 'haul', ''], [122.6, 1.9, -H, 'haul', ''], [120, -3.6, H, 'work', 'broom'], [115.8, 3.6, -H, 'work', ''], [105, 3.4, PI, 'work', ''], [103, -1.8, 1, 'scrub', ''], [111.2, 3.6, 2, 'scrub', ''], [126.8, 1.4, H, 'idle', ''], [100, 2.2, 0, 'work', 'broom'], [118.4, 1, .5, 'work', ''], [109, -4.4, 0, 'idle', '']]) at('seaman', 'B', x, z, { yaw: a, act, tool, where: 'Forecastle' }); at('officer', 'B', 124.6, -1.2, { yaw: H, where: 'Forecastle', name: 'Charles Lightoller', note: 'Second Officer, inspecting the anchor gear on the forecastle.', must: 1 }); at('carpenter', 'B', 113.8, 1.6, { act: 'work', yaw: -H, where: 'Forecastle' });
  // well decks and poop belong to third class
  const third = ['man3', 'woman3', 'man3', 'child3', 'woman3'];
  for (const [deck, xa, xb, w, n, where] of [['C', 80.6, 94.6, 9, 46, 'Forward well deck'], ['C', -101.4, -89.4, 11, 48, 'After well deck'], ['B', -118.6, -103.4, 11, 52, 'Poop deck, third-class promenade'], ['B', -130, -122, 5, 12, 'Poop deck, third-class promenade']]) for (let i = 0; i < n; i++) { const x = rr(xa, xb), z = i % 3 ? rr(-w, 3.2) : rr(-w, w); if (deck === 'C' && Math.abs(z) < 2.7) { continue; } const k = rnd(); if (k < .35) { at(pick(third), deck, x, z, { act: 'walk', to: [clamp(x + rr(-7, 7), xa, xb), Y[deck] + .02, z > 2.7 ? rr(2.8, w) : rr(-w, -2.8)], where }); } else at(pick(third), deck, x, z, { act: k < .5 ? 'wave' : k < .58 ? 'dance' : 'idle', where, tool: k > .9 ? 'pipe' : '' }); }
  for (let i = 0; i < 5; i++) at('child3', 'C', -100 + i * 2.2, -4 - (i % 2) * 2, { act: 'dance', tool: i === 2 ? 'ball' : '', where: 'After well deck', note: 'Playing on the well deck.' }); at('man3', 'B', -121.6, 3, { act: 'fiddle', tool: 'violin', where: 'Poop deck', note: 'Playing for the crowd on the poop.' });
  for (const [x, z] of [[-107.4, 3.0], [-105.6, 3.0], [92.6, 3.0], [84, 3.1], [85.4, 3.1]]) at(pick(third), x < 0 ? 'B' : 'C', x, z, { act: 'idle', where: x < 0 ? 'Poop deck' : 'Forward well deck' });
  at('officer', 'B', -119.4, 1.4, { yaw: -H, dy: 0, where: 'Docking bridge' }); at('seaman', 'B', -132, .8, { yaw: -H, where: 'Stern', note: 'Reading the patent log that trails astern to measure the distance run.', act: 'haul' });
  // dogs are exercised on the poop
  at('steward', 'B', -112.6, 3.1, { act: 'walk', tool: 'dogs', to: [-104.4, Y.B + .02, 3.1], where: 'Poop deck', note: 'Exercising the first-class dogs. About a dozen dogs made the crossing.' }); for (const [x, z, c] of [[-106.2, 2.2, '#3a2c22'], [-114.6, -3, '#d9cdb8']]) put('dog', x, Y.B + .02, z, rr(0, 6), c);
  // ship's cat, kennels
  put('cat', 9.4, Y.D + .05, 2.95, 1.2, null, 1.15, { zone: 'M' }); 
  // painters and the funnel party
  at('seaman', 'boat', -48.4, 5.6, { act: 'work', yaw: PI, where: 'Boat deck' });
}
export const CAT = [9.4, Y.D + .2, 2.95];

// ladders, gratings, pipes and firemen in the tall casings that carry light and air down to the engines
function casings(scene) {
  setZone('M'); const G = '#6d7578', RL = '#b9b4a6';
  for (const [a, b, z, y0, y1] of [[ENGCASE[0] + .2, ENGCASE[1] - .2, 3.4, Y.E + .3, Y.D + 1.6], [CASE[3][0] + .2, CASE[3][1] - .2, 3.7, Y.D + .3, Y.boat + 1.4]]) {
    one(scene, q => { let k = 0; for (let y = y0 + 1.9; y < y1; y += 2.75, k++) { q.box(b - a, .05, 1.5, (a + b) / 2, y, -z + .8, G, { metal: .5 }); for (const h of [.5, 1]) q.rod(.022, b - a, (a + b) / 2, y + h, -z + 1.52, 'x', RL, { seg: 5 }); for (let x = a + .1; x < b; x += 1.2) q.box(.035, 1, .035, x, y, -z + 1.52, RL); const s = k % 2 ? -1 : 1, x0 = (a + b) / 2 - s * 2.1, x1 = x0 + s * 2.6; for (const d of [-.3, .3]) q.bar([x0, y - 2.7, -z + 2.0 + d], [x1, y, -z + 2.0 + d], .05, G, { seg: 4 }); for (let i = 1; i < 10; i++) q.box(.2, .03, .6, lerp(x0, x1, i / 10), y - 2.7 + 2.7 * i / 10, -z + 2.0, G); q.bar([x0, y - 1.8, -z + 2.3], [x1, y + .9, -z + 2.3], .03, RL, { seg: 4 }); }
      for (const [x, r, c] of [[a + .5, .2, '#d8d3c4'], [a + 1.0, .12, C.copper], [b - .5, .26, '#d8d3c4'], [b - 1.1, .1, '#8a3a30'], [(a + b) / 2, .16, '#c9c2ae']]) { q.cyl(r, r, y1 - y0, x, y0, -z + .28, c, { seg: 10 }); for (let y = y0 + 1; y < y1; y += 2.1) q.cyl(r * 1.35, r * 1.35, .08, x, y, -z + .28, c, { seg: 10 }); } });
    lightRoom(a, b, y0, y1, ENG, .62); let k = 0; for (let y = y0 + 1.9; y < y1 - 1; y += 2.75, k++) { put('bulb', a + 1.6, y + 2.2, -z + 1.2); put('bulb', b - 1.6, y + 2.2, -z + 1.2); person(pick(['greaser', 'engineer', 'greaser']), rr(a + 1, b - 1), y + .05, -z + .9, { act: pick(['work', 'idle', 'walk']), to: [rr(a + 1, b - 1), y + .05, -z + .9], yaw: pick([PI, 0]), where: 'Casing above the engines', pri: 2, note: 'Oiling the fan bearings, three decks above the engines.' }); } }
  setZone(null);
}
function topUp() {
  // offer the remaining bunks, berths and corners too, then seat exactly as many as sailed in her
  for (const c of ['first', 'second', 'third', 'crew']) { let a = fill[c]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } filling(true); for (const f of a) f(); filling(false); } settle();
}
export function resetRooms() { rally = null; cars.length = 0; for (const k in fill) fill[k].length = 0; }
