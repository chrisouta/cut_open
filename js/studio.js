// The studio: a whole model written as short lists. It brings the block of ground on its stand, the cut through it, the
// tools for rooms, caves and people from digger.js, and keeps the list of places. A model says only what is its own.
import * as THREE from 'three';
import { put, one, slab, setZone, setOneMat, matOut, matKit } from './kit.js';
import { setPlan, topUp, rooms, F, W, L } from './plan.js';
import { section, land, turf, SOIL, matSide, TURF, SAND, PAVE, STONE, RUBBLE, water, stoneBox, flight } from './solid.js';
import { moving, tick } from './navy.js';
import { makeHelper } from './dress.js';
import { useC, DUG, room, cave, shaft, slope, pool, LOOK, B, V, G, A, P, X, Mv, one1 } from './digger.js';
import { D, T, M, H, PI, WD, WD2, DK, seq } from './props5.js';
import { wins, front } from './facade.js';
import { clamp, lerp, rnd, rr, pick, lightRoom, fireGlow, patch } from './core.js';
import { mesh, gridMesh, mover, poly, lines } from './shape.js';
export { THREE, put, one, slab, setZone, setOneMat, matOut, matKit, rooms, F, W, L, land, turf, SOIL, matSide, TURF, SAND, PAVE, STONE, RUBBLE, water, flight, moving, room, cave, shaft, slope, pool, LOOK, B, V, G, A, P, X, Mv, one1, D, T, M, H, PI, WD, WD2, DK, seq, wins, front, clamp, lerp, rnd, rr, pick, lightRoom, fireGlow, patch, mesh, gridMesh, mover, poly, lines };

const f1 = v => v.toFixed(2);
export const ZO = { zone: 'O', out: 1, whole: 1 };

export function studio(o) {
  const { X, ZF = 16, ZB = -26, YB = -14, YT = 40 } = o.box, CUT = o.cut ?? .3, gy = typeof o.ground === 'function' ? o.ground : () => o.ground ?? 0;
  const S = section(o.id, { X, Y0: YB, Y1: o.solid ?? 5, ZF, S: Math.min(o.px ?? 10, 4000 / (X * 2)) }), soil = S.face('g', o.soil || SOIL([.42, .35, .26], [.53, .45, .34])), skins = Object.fromEntries(Object.entries(o.skins || {}).map(([k, c]) => [k, S.face(k, c, .03)]));
  const top = turf(o.id + 'T', o.top || TURF), sideM = o.side ? patch(new THREE.MeshStandardMaterial({ roughness: .96 }), { hull: 1, id: o.id + 'S', capColor: o.sideCap || '.40,.33,.25', fColor: o.side.replace(/vF\.xy/g, 'vec2(vF.x+vF.z,vF.y)') }) : matSide;
  const ins = (o.inside || []).map(([a, b, c, d]) => `if(p.x>${f1(a)}&&p.x<${f1(b)}&&p.y>${f1(c)}&&p.y<${f1(d)})return 1.;`).join('');
  const form = { id: o.id, seed: o.seed || 2027, sheer: [0, 0, 100, 2], hb: () => 99, hull: [-X, X, 0, 10, -999], lamp: [-X, X, YB, YT, o.lamp ?? Math.min(14, 4000 / (X * 2)), 2.4, 3], fits: () => true, chunk: [20, 20], crowd: [20, 14],
    indoors: `if(p.z<-9.2||p.z>5.8)return 0.;${ins}return ${o.indoors || (typeof o.ground === 'function' ? 'step(p.y,-3.)' : `step(p.y,${f1((o.ground ?? 0) - .1)})`)};`,
    zone: { top: 1e4, s: 1e4, p: -999, span: 60, sCut: .36, pCut: -999 }, cut: { max: ZF, min: -9, def: CUT, x: [-X - 1, X + 1], open: ZF, lifted: ZF, seaMin: -20 },
    bounds: { x: X + 8, y0: YB, y1: YT + 14, z: 48, far: Math.max(420, X * 5.4), near: 1 }, sun: { l: -X - 14, r: X + 14, t: Math.max(76, YT + 30), b: Math.min(-50, YB - 24), at: [0, 6, -6], k: Math.max(1.5, X / 52), n: 60, f: Math.max(420, X * 5), bias: .08 }, ...o.form };
  let PL = [], cur = null;
  const flush = () => { if (cur) cur[1].push(...DUG); DUG.length = 0; };
  const a = {
    G: S, X, ZF, ZB, YB, CUT, gy, skins, soil,
    group(t) { flush(); PL.push(cur = [t, []]); }, flush,
    // a place that is not a room: name, x, y, z, distance, turn, tilt, cut, note
    spot(name, x, y, z, d, az, el, cut, note) { flush(); cur[1].push([name, x, y, z, d, az, el, cut ?? CUT, note]); },
    zone(name, x0, x1, y, h, z0 = 6, z1 = ZF) { rooms.push({ deck: '', x0, x1, z0, z1, y, h, name, open: 1 }); },
    // work outdoors: always drawn, and out of reach of the lamps
    out(f) { const z = a.c.zone; a.c.zone = 'O'; setZone('O'); setOneMat(matOut); f(a); setOneMat(null); setZone('M'); a.c.zone = z; },
    build(f, p) { return one(a.s, f, p); },
    who(role, x, y, z, act, where, note = '', p = {}) { a.c.who(role, x, y + .04, z, { act, where, note, yaw: 0, ...p, to: p.to ? [p.to[0], (p.to[2] ?? y) + .04, p.to[1]] : undefined }); },
    folk(roles, xs, zs, y, n, act, where, note, p = {}) { a.c.folk([].concat(roles), xs, zs, typeof y === 'function' ? (x, z) => y(x, z) + .04 : y + .04, n, { act, where, note: note ? [].concat(note) : '', must: p.must ?? Math.min(6, n), ...p }); },
    // a group of props along x at fixed places: [name, x, y, z, ry, tint, scale]
    set(list) { for (const [n, x, y, z, ry = 0, tint = null, k = 1] of list) a.c.force(n, x, y, z, ry, tint, k); },
    // something that moves without being cut away or culled; f(mesh, t)
    move(m, f) { const q = typeof m === 'string' ? mover(a.s, m, '#fff', { mat: matOut }) : m; q.frustumCulled = false; moving.push(t => f(q, t)); return q; },
    // solid rock or masonry standing above the ground: an outline in x, y with its cut face
    solid(pts, skin, za = -999, zb = 999) { S.sheet(a.s, pts, skins[skin] || soil, za, zb); },
    // the outside of a building round rooms that lie between z0 and z1
    house(h) {
      const { x0, x1, y0, y1, z0 = -8.35, z1 = 5.4, t = .35, wall = [14, '#d8c8a8', '#c4b290'], roof = 'flat', rc = '#5a6a70', trim = null } = h, W2 = h.ends || wall;
      if (h.front !== null) slab(x0 - t, y0, z1, x1 + t, y1, z1 + t, ...(h.front || wall), .7, ZO); if (h.back !== null) slab(x0 - t, y0, z0 - t, x1 + t, y1, z0, ...(h.back || wall), .7, ZO);
      if (h.west !== null) slab(x0 - t, y0, z0, x0, y1, z1, ...W2, .7, ZO); if (h.east !== null) slab(x1, y0, z0, x1 + t, y1, z1, ...W2, .7, ZO);
      a.out(() => a.build(b => {
        const w = x1 - x0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, d = z1 - z0, ov = h.over ?? .6, r = h.rise ?? d * .38;
        if (trim) for (const y of h.bands || [y0 + .1, y1 - .4]) { b.box(w + t * 2 + .2, .3, .2, cx, y, z1 + t, trim); b.box(w + t * 2 + .2, .3, .2, cx, y, z0 - t, trim); for (const e of [-1, 1]) b.box(.2, .3, d + t * 2, cx + e * (w / 2 + t), y, cz, trim); }
        if (roof === 'flat') { b.box(w + t * 2, .3, d + t * 2, cx, y1, cz, rc); for (const z of [z0 - t + .1, z1 + t - .1]) b.box(w + t * 2, .7, .2, cx, y1 + .3, z, trim || rc); for (const e of [-1, 1]) b.box(.2, .7, d + t * 2, cx + e * (w / 2 + t - .1), y1 + .3, cz, trim || rc); }
        else if (roof === 'gable') { const a2 = Math.atan2(r, d / 2 + ov), L2 = Math.hypot(r, d / 2 + ov) + .1; for (const e of [-1, 1]) b.box(w + t * 2 + ov * 2, .26, L2, cx, y1 + r / 2, cz + e * (d / 2 + ov) / 2, rc, { rx: e * a2 }); for (const e of [-1, 1]) { const x = cx + e * (w / 2 + t * .5); poly(b, [[x, y1, z0 - t], [x, y1, z1 + t], [x, y1 + r, cz]], h.gc || (W2[1]), [cx, y1, cz]); } b.box(w + t * 2 + ov * 2, .24, .3, cx, y1 + r - .06, cz, h.ridge || rc); }
        else if (roof === 'hip') { const A = [[x0 - ov, y1, z0 - ov], [x1 + ov, y1, z0 - ov], [x1 + ov, y1, z1 + ov], [x0 - ov, y1, z1 + ov]], q = Math.min(w, d) * .42, R0 = [x0 + q, y1 + r, cz], R1 = [x1 - q, y1 + r, cz], C0 = [cx, y1 - 40, cz]; poly(b, [A[3], A[2], R1, R0], rc, C0); poly(b, [A[1], A[0], R0, R1], rc, C0); poly(b, [A[0], A[3], R0], rc, C0); poly(b, [A[2], A[1], R1], rc, C0); b.bar(R0, R1, .16, h.ridge || rc, { seg: 6 }); }
        else if (roof === 'saw') { const n = Math.max(1, Math.round(w / (h.tooth || 7))), k = w / n; seq(n, i => { const u = x0 + i * k; poly(b, [[u, y1, z0 - t], [u, y1, z1 + t], [u + k, y1 + r, z1 + t], [u + k, y1 + r, z0 - t]], rc, [u, y1 - 50, cz]); b.box(.12, r, d, u + k - .06, y1, cz, '#bfe0e8', { glow: .5 }); poly(b, [[u, y1, z1 + t], [u + k, y1, z1 + t], [u + k, y1 + r, z1 + t]], W2[1], [cx, y1, cz]); poly(b, [[u, y1, z0 - t], [u + k, y1, z0 - t], [u + k, y1 + r, z0 - t]], W2[1], [cx, y1, cz]); seq(3, j => b.box(.16, r, .12, u + k - .06, y1, z0 + d * (j + .5) / 3, DK)); }); }
        else if (roof === 'barrel') { const n = 14; seq(n, i => { const a0 = i / n * PI, a1 = (i + 1) / n * PI, p = q => [cz - Math.cos(q) * (d / 2 + t), y1 + Math.sin(q) * r]; const [za, ya] = p(a0), [zb, yb] = p(a1); poly(b, [[x0 - t, ya, za], [x1 + t, ya, za], [x1 + t, yb, zb], [x0 - t, yb, zb]], i % 2 ? rc : (h.rc2 || rc), [cx, y1, cz]); }); }
        h.more?.(b, { cx, cz, w, d, r });
      }));
      if (h.win) { const [names, step, ys, wo = {}] = h.win, n = Math.max(1, Math.round((x1 - x0) / step)), xs = Array.from({ length: n }, (_, i) => lerp(x0, x1, (i + .5) / n)); a.out(() => { front(a.c, names, xs, ys, z1 + t + .02, wo); }); front(a.c, names, xs, ys, z0 - t - .02, { ...wo, back: 1 }); }
    }
  };
  const model = {
    title: o.title, form, whole: o.whole, hint: o.hint, aboard: o.aboard, places: PL, start: o.start || 'Switching on the lights', nearAt: o.nearAt ?? 74, tour: o.tour, sub: o.sub, deckNames: {}, night: o.night,
    decks: o.decks.map(([name, x, y, d, z = 0, az = 0, el = 4, cut = CUT]) => ({ name, y: 0, go: [x, y, z, d, az, el, cut], low: y < 0 ? 1 : 0 })), deckLabel: o.deckLabel || 'Go to a floor', cutLabel: o.cutLabel, cutEnd: o.cutEnd || 'Back wall', dress: o.dress,
    view: { t: [0, 8, 0], span: X * 2.1, h: 70, az: 7, el: 7, narrow: { t: [0, 8, 0], d: X * 1.6, az: 9, el: 7 }, deck: [0, 8, 0, 110], ...o.view }, world: { x: X, z: ZB - .4, y: YB, h: 3, scale: { from: Math.floor(X / 10) * 10, len: Math.floor(X / 10) * 20, step: X > 60 ? 20 : 10 }, plate: o.plate, gulls: [], smoke: [], flags: [], ...o.world },
    steps: [[o.steps[0][0], s => {
      moving.length = 0; setPlan({}, { hand: [o.staff || 'vis'], off: [o.staff || 'vis'] }); S.begin(); const c = makeHelper(s), folk0 = c.folk; c.folk = (r, xs, zs, y, n, q = {}) => folk0.call(c, r, xs, zs, y, n, { seq: 1, ...q, must: Math.max(q.must ?? 0, Array.isArray(q.note) ? Math.min(n, q.note.length) : 0) }); useC(c); a.s = s; a.c = c; PL.length = 0; cur = null; model.places = PL; setZone('M'); a.group(o.steps[0][2] || 'Outside');
      if (o.land !== null) { a.out(() => { for (const [x0, x1, zb, zf] of o.land || [[-X, X, ZB, ZF]]) land(s, x0, x1, zb ?? ZB, zf ?? ZF, typeof o.ground === 'function' ? x => gy(x) : gy(0), top, sideM, YB, o.fine ?? 2); }); }
      if (o.sheet !== null) { const n = typeof o.ground === 'function' ? Math.round(X) : 1; S.sheet(s, o.sheet || [[-X, YB], [X, YB], ...Array.from({ length: n + 1 }, (_, i) => { const x = lerp(X, -X, i / n); return [x, gy(x) - .02]; })], soil); }
      o.steps[0][1](a);
    }], ...o.steps.slice(1).map(([t, f]) => [t, () => f(a)]), ['Drawing up the guide book', () => { flush(); topUp(); model.places = PL.filter(g => g[1].length); }]],
    update: t => { tick(t); o.update?.(t); }
  };
  return model;
}
