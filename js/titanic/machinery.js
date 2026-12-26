// Below the waterline: boilers, reciprocating engines, turbine, dynamos, shafts and screws.
import * as THREE from 'three';
import { def, put, one, slab, setZone } from '../kit.js';
import { quad, C } from '../props.js';
import { Y, BULK, FUNNELS, hb, fireGlow, rr, rnd, lerp } from './form.js';

const PI = Math.PI, M = { metal: 1 }, m5 = { metal: .5 };
const SHELL = '#4d5357', LAG = '#35504a', FRAME = '#a9ada0', POL = '#c9d0d3';

// four-sided duct lofted through [x,y,z,halfX,halfZ] stations
function duct(b, st, col) {
  for (let i = 0; i < st.length - 1; i++) {
    const c = ([x, y, z, w, d]) => [[x - w, y, z + d], [x + w, y, z + d], [x + w, y, z - d], [x - w, y, z - d]];
    const a = c(st[i]), e = c(st[i + 1]);
    for (let k = 0; k < 4; k++) quad(b, a[k], a[(k + 1) % 4], e[(k + 1) % 4], e[k], col, 1);
  }
}

function furnaceFront(b, x, s, cy) {        // one boiler end with three furnaces; s = facing direction
  for (const [z, y, open] of [[0, cy - 1.25, 1], [-1.32, cy - .62, 0], [1.32, cy - .62, 1]]) {
    b.rod(.56, .22, x + s * .1, y, z, 'x', '#2b2e31', { seg: 14, ...m5 });
    b.rod(.46, .06, x + s * .23, y, z, 'x', open ? '#ff8b35' : '#3a3e42', { seg: 12, ...(open ? { glow: 3.2 } : m5) });
    if (open) { b.box(.05, .62, .7, x + s * .42, y - .3, z + .82, '#3a3e42', { ry: s * .9 }); b.box(.08, .1, .9, x + s * .22, y - .5, z, '#151515'); }
    else { b.box(.05, .08, .5, x + s * .28, y, z, C.steel, M); b.box(.08, .22, .7, x + s * .2, y - .55, z, '#ff6a20', { glow: 1.1 }); }
  }
  for (const z of [-1.15, 0, 1.15]) { b.box(.12, 1.05, 1.02, x + s * .1, cy + .35, z, '#3b4044', m5); b.box(.06, .06, .8, x + s * .18, cy + .85, z, C.steel, M); }
  b.rod(.17, .05, x + s * .16, cy + 1.72, 0, 'x', C.brass, { ...M, seg: 12 }); b.rod(.14, .06, x + s * .17, cy + 1.72, 0, 'x', '#faf6ea', { seg: 12, glow: .4 });
  for (const z of [-1.7, 1.7]) b.cyl(.035, .035, .7, x + s * .18, cy + 1.0, z, '#cfe6ea', { ...m5, glow: .3 });
}
function boiler(b, L, both) {
  const R = 2.4, cy = 3.0;
  b.rod(R, L, 0, cy, 0, 'x', SHELL, { seg: 28, ...m5 });
  for (const x of both ? [-L / 2, -1.0, 1.0, L / 2] : [-L / 2, 0, L / 2]) b.rod(R + .05, .2, x * .985, cy, 0, 'x', '#3c4145', { seg: 28, ...m5 });
  for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2; for (const x of both ? [-1, 1] : [0]) b.box(.06, .06, .06, x, cy + Math.cos(a) * (R + .07), Math.sin(a) * (R + .07), '#6b7276', m5); }
  furnaceFront(b, L / 2, 1, cy); if (both) furnaceFront(b, -L / 2, -1, cy);
  // insides, seen when the cut goes through the boiler
  for (const [z, y] of [[0, cy - 1.25], [-1.32, cy - .62], [1.32, cy - .62]]) { b.rod(.5, L - .3, 0, y, z, 'x', '#a5492c', { seg: 12, glow: .35 }); }
  for (let i = -4; i <= 4; i++) for (let j = 0; j < 4; j++) b.rod(.07, L - .4, 0, cy + .35 + j * .26, i * .32, 'x', '#8f7a66', { seg: 5, ...m5 });
  for (const x of both ? [-2, 0, 2] : [-1, 1]) { b.box(.35, .9, 3.6, x, 0, 0, '#33373a'); b.box(.3, .5, 1.0, x, .6, 1.7, '#33373a', { rx: .5 }); b.box(.3, .5, 1.0, x, .6, -1.7, '#33373a', { rx: -.5 }); }
  b.cyl(.4, .5, .5, 0, cy + R - .1, 0, '#6d7478', M); b.sph(.4, 0, cy + R + .4, 0, '#6d7478', { ...M, half: 1 }); b.rod(.16, 1.6, .6, cy + R + .35, 0, 'x', '#d8d3c4');
}
def('boiler', b => boiler(b, 6.1, true), { cull: false, big: 1 });
def('boiler1', b => boiler(b, 3.7, false), { cull: false, big: 1 });



const spin = [], rods = [];
let rudder;
const engineX = (BULK.K + BULK.L) / 2 + .2;
const throws = [[6.9,0],[2.3,PI*.5],[-2.3,PI*1.5],[-6.9,PI]];
const turbineRatio = -2.4;
const shaftSpeed = z => z===0 ? turbineRatio : Math.sign(z);
// The second cylinder changes sides on the mirrored engine.
const eccentricX = (x,side) => x-side*(.5+(Math.abs(x)>5 ? 1.42 : x*side<0 ? .95 : 1.2));
export const starboard = [];          // the starboard engine and shaft, hidden until the cut is wide enough to show them whole

function engineStatic(b) {
  // bedplate and main bearings; crank centre line is y = 1.9
  for (const z of [-1.7, 1.7]) b.box(19, .9, .7, 0, 0, z, '#3f4649');
  for (let i = 0; i < 9; i++) { const x = -9.2 + i * 2.3; b.box(.55, 1.4, 3.6, x, 0, 0, '#3f4649'); b.box(.7, .8, .95, x, 1.5, 0, '#59625f'); b.cyl(.09, .09, .2, x, 2.3, 0, C.brass, M); }
  const cyl = [[6.9, 1.42, '#35504a'], [2.3, .95, '#35504a'], [-2.3, 1.2, '#35504a'], [-6.9, 1.42, '#35504a']];
  for (const [x, r, c] of cyl) {
    for (const s of [-1, 1]) for (const q of [-1, 1]) { // A-frame columns
      b.bar([x + q * 1.05, .9, s * 1.85], [x + q * .8, 6.7, s * 1.0], .26, FRAME, { seg: 6 });
      b.box(.5, .3, .9, x + q * 1.05, .85, s * 1.85, '#59625f'); }
    for (const s of [-1, 1]) { b.box(.36, 3.0, .2, x, 3.7, s * .72, FRAME); b.box(2.0, .25, .18, x, 4.4, s * 1.33, FRAME); }
    b.cyl(r + .16, r + .16, .3, x, 6.6, 0, '#59625f', { seg: 24 });
    b.cyl(r, r, 2.75, x, 6.9, 0, c, { seg: 24 });
    for (const y of [7.4, 8.2, 9.0]) b.cyl(r + .025, r + .025, .07, x, y, 0, C.brass, { ...M, seg: 24 });
    b.cyl(r + .14, r + .14, .2, x, 9.65, 0, '#59625f', { seg: 24 }); b.sph(r * .9, x, 9.8, 0, '#69726f', { half: 1, sy: .28, seg: 18 });
    for (let i = 0; i < 16; i++) { const a = i * PI / 8; b.cyl(.05, .05, .14, x + Math.cos(a) * (r + .05), 9.84, Math.sin(a) * (r + .05), POL, { ...M, seg: 5 }); }
    b.cyl(.42, .42, 2.5, x + r + .5, 6.9, .2, '#41605a', { seg: 12 }); b.cyl(.46, .46, .1, x + r + .5, 9.4, .2, C.brass, { ...M, seg: 12 });
    b.cyl(.17,.17,.22,x+r+.5,6.7,.2,C.brass,{...M,seg:9});
    // A pressure gauge on each steam chest.
    for(const z of [-1,1]){
      const h=8.66, d=r+.085;
      b.rod(.31,.18,x,h,z*d,'z',C.brass,{...M,seg:16});
      b.rod(.255,.02,x,h,z*(d+.1),'z','#efe2c4',{seg:16});
      const a=x*.36;
      b.bar([x,h,z*(d+.12)],[x+.19*Math.sin(a),h+.19*Math.cos(a),z*(d+.12)],.022,'#941e21',{seg:5});
    }
  }
  b.rod(.42, 6.2, 4.6, 10.3, -.9, 'x', '#d8d3c4', { seg: 12 }); b.rod(.55, 5.2, 0, 10.15, .9, 'x', '#d8d3c4', { seg: 12 }); b.rod(.5, 5, -4.7, 10.3, -.7, 'x', '#d8d3c4', { seg: 12 });
  // reversing gear & control stand
  b.box(1.2, 1.4, .8, 0, 0, 2.7, '#4f635c'); b.tor(.4, .04, 0, 1.6, 3.15, '#8f2b26', { seg: 18 }); for (const x of [-.4, .4]) b.bar([x, 1.3, 2.8], [x, 2.0, 3.05], .025, POL, M);
  for (const y of [4.5, 7.0]) { // gratings round the cylinders
    for (const s of [-1, 1]) { b.box(19, .05, .9, 0, y, s * 2.3, '#5d6466', m5); for (const h of [.5, 1]) b.rod(.02, 19, 0, y + h, s * 2.7, 'x', C.brass, M); for (let i = 0; i <= 10; i++) b.cyl(.02, .02, 1, -9.4 + i * 1.88, y, s * 2.7, C.brass, { ...M, seg: 4 }); }
  }
}
function crankshaft(b,side) {
  b.rod(.34, 19.4, 0, 0, 0, 'x', POL, { ...M, seg: 14 });
  throws.forEach(([x, a]) => {
    const y = Math.cos(a), z = Math.sin(a);
    b.rod(.38,.23,eccentricX(x,side),-.24*z,.24*y,'x',C.brass,{...M,seg:14});
    for (const s of [-.5, .5]) b.box(.32, 1.9, .85, x + s, .45 * y - .95, .45 * z, '#8d969a', { rx: a, metal: .8 });
    b.rod(.3, 1.0, x, y * .95, z * .95, 'x', POL, { ...M, seg: 12 });
  });
  for (const x of [-9.6, 9.6]) b.rod(.55, .25, x, 0, 0, 'x', '#8d969a', { ...M, seg: 12 });
}

export function engineRoom(scene) {
  const X = engineX;
  for (const s of [-1, 1]) {
    const e = one(scene, engineStatic); e.position.set(X, Y.tank, s * 5.6); if (s > 0) e.rotation.y = PI;
    const cs = one(scene, b => crankshaft(b,s)); cs.position.set(X, Y.tank + 1.9, s * 5.6); spin.push([cs, 1 * s, s > 0 ? .8 : 0]); if (s > 0) starboard.push(e, cs);
    throws.forEach(([x, a]) => {
      const rod = one(scene, b => { b.cyl(.13, .17, 3.3, 0, 0, 0, POL, { ...M, seg: 8 }); b.box(.62, .7, .75, 0, -.35, 0, '#aab2b5', M); b.box(.5, .4, .5, 0, 3.15, 0, '#aab2b5', M); });
      const pis = one(scene, b => { b.box(.7, .5, 1.3, 0, -.2, 0, '#8d969a', M); b.cyl(.12, .12, 3.0, 0, .2, 0, POL, { ...M, seg: 8 }); });
      // Quarter-turn lead on the valve gear, driven by the eccentric.
      const valve=one(scene,b=>{
        b.rod(.404,.12,0,0,0,'x','#6a7479',{...M,seg:14});
        b.rod(.09,3.55,0,1.77,0,'y',POL,{...M,seg:7});
        b.cyl(.15,.15,.28,0,3.4,0,C.brass,{...M,seg:9});
        b.cyl(.062,.062,2.2,0,3.64,0,POL,{...M,seg:7});
      });
      if (s > 0) starboard.push(rod,pis,valve);
      rods.push({ rod, pis, valve, vx:X+eccentricX(x,s), x: X + x, z: s * 5.6, a, s, ph: s > 0 ? .8 : 0 });
    });
  }
}
export function updateMachinery(t) {
  const w = t * 3.3, cy = Y.tank + 1.9;
  for (const [m, k, ph] of spin) m.rotation.x = w * k + (ph || 0);
  if (rudder) rudder.rotation.y=.126*Math.sin(t*.21)+.039*Math.sin(t*.46);
  for (const r of rods) {
    const a = r.a + w * r.s + r.ph, py = Math.cos(a) * .95, pz = Math.sin(a) * .95, top = py + Math.sqrt(3.35 * 3.35 - pz * pz);
    r.rod.position.set(r.x, cy + py, r.z + pz); r.rod.rotation.x = -Math.asin(pz / 3.35);
    r.pis.position.set(r.x, cy + top, r.z);
    const dz=.24*Math.cos(a);
    r.valve.position.set(r.vx,cy-.24*Math.sin(a),r.z+dz);
    r.valve.rotation.x=Math.atan2(-r.s*.2-dz,5.25+.24*Math.sin(a));
  }
}

function blade(b, R, wid, a0, pitch, col) {
  const n = 7, P = (i, s) => { const u = i / n, r = lerp(.35, R, u), w = wid * Math.sin(Math.min(1, u * 1.05 + .12) * PI) ** .55 * .5, tw = lerp(1.15, .5, u) * pitch;
    const lx = s * w * Math.sin(tw), lz = s * w * Math.cos(tw), an = a0; // local: radial along y
    return [lx, r * Math.cos(an) - lz * Math.sin(an), r * Math.sin(an) + lz * Math.cos(an)]; };
  for (let i = 0; i < n; i++) for (const k of [-1, 0]) { const s0 = k, s1 = k + 1; quad(b, P(i, s0), P(i, s1), P(i + 1, s1), P(i + 1, s0), col, 1); quad(b, P(i, s0), P(i, s1), P(i + 1, s1), P(i + 1, s0), col, -1); }
  for (let i = b.m.length - n * 2 * 2 * 4 * 3; i < b.m.length; i += 3) b.m[i] = .9;
}

export function shafts(scene) {
  const y = Y.tank + 1.9;
  const mk = (x0, x1, z, r) => { const m = one(scene, b => { const L = x1 - x0; b.rod(r, L, 0, 0, 0, 'x', POL, { ...M, seg: 12 }); for (let i = 0; i <= L / 6; i++) { const x = -L / 2 + i * 6; b.rod(r + .22, .3, x, 0, 0, 'x', '#8d969a', { ...M, seg: 12 }); for (let k = 0; k < 6; k++) { const a = k * PI / 3; b.box(.42, .09, .09, x, Math.cos(a) * (r + .12) - .045, Math.sin(a) * (r + .12), '#3c4346'); } } });
    m.position.set((x0 + x1) / 2, y, z); spin.push([m, shaftSpeed(z), z > 0 ? .8 : 0]); if (z > 1) starboard.push(m); };
  for (const z of [-5.6, 5.6]) mk(-117, engineX - 9.6, z, .3);
  mk(-119.5, -57, 0, .26);
  for (let x = -49; x > -112; x -= 6.3) for (const z of [-5.6, 5.6]) if (hb(x, y) > 6) put('bearing', x, y, z);
  for (let x = -64; x > -117; x -= 6.3) put('bearing', x, y, 0);
  // screws
  for (const [x, z, R, n, wd] of [[-117, -5.6, 3.55, 3, 2.0], [-117, 5.6, 3.55, 3, 2.0], [-119.8, 0, 2.55, 4, 1.35]]) {
    const p = one(scene, b => { b.rod(.55, 1.4, 0, 0, 0, 'x', '#b98a45', { ...M, seg: 14 }); b.sph(.52, -.7, 0, 0, '#b98a45', M); for (let i = 0; i < n; i++) blade(b, R, wd, i * PI * 2 / n, z > 0 ? -1 : 1, '#c39548'); });
    p.position.set(x, y, z); spin.push([p, shaftSpeed(z), z > 0 ? .8 : 0]);
  }
  // bossings that carry the wing shafts out of the hull
  for (const s of [-1, 1]) one(scene, b => { b.cyl(.55, 1.35, 20, 0, 0, 0, '#6e2620', { rz: PI / 2, mid: 1, seg: 18 }); b.sph(1.35, 10, 0, 0, '#6e2620', { sx: 7, seg: 18 }); b.box(16, .5, 4.4, 4, -.25, -s * 2.4, '#6e2620'); }).position.set(-105.5, y, s * 5.6);
  // rudder and sternpost
  one(scene, b => { b.box(1.0, 11, .7, -121.6, .3, 0, '#6e2620'); b.box(7, .7, .7, -118.5, 0, 0, '#6e2620');
    for(let i=0;i<6;i++) b.cyl(.36,.36,.28,-122.22,1.4+i*1.8,0,'#4a1a16',{seg:9});
    b.cyl(.3,.3,8.5,-122.3,11.2,0,C.steel,{...M,seg:10});
  });
  rudder = one(scene, b => {
    const s = new THREE.Shape(); s.moveTo(0, .7); s.lineTo(-3.4, .8); s.quadraticCurveTo(-5.0, 2.2, -5.0, 5.0); s.quadraticCurveTo(-4.8, 8.6, -2.6, 10.6); s.lineTo(-1.2, 11.9); s.lineTo(0, 11.9); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: .46, bevelEnabled: false, curveSegments: 10 }); g.deleteAttribute('uv'); b.add(g, '#7a2c24', 0, 0, -.23); for (let i = 0; i < 5; i++) b.box(4.2 - Math.abs(i - 2) * .3, .16, .56, -2.1 + Math.abs(i - 2) * .12, 2.0 + i * 1.8, 0, '#5f211b');
    b.cyl(.21,.21,10.8,0,.8,0,'#50201c',{seg:10});
  });
  rudder.position.x=-122.3;
}

export function turbine(scene) {
  const y = Y.tank + 1.9, x = -53.4;
  const rot = one(scene, b => { b.rod(1.0, 7.4, 0, 0, 0, 'x', '#9aa3a6', { ...M, seg: 20 });
    for (let i = 0; i < 17; i++) { const u = Math.abs(i - 8) / 8, r = 1.25 + u * .62, X = -3.5 + i * .44; b.rod(r - .12, .1, X, 0, 0, 'x', '#6d777b', { ...M, seg: 20 }); for (let k = 0; k < 22; k++) { const a = k * PI / 11; b.box(.16, .34, .05, X, Math.cos(a) * r - .17, Math.sin(a) * r, '#d3b06a', { ...M, rx: a, ry: 0 }); } } });
  rot.position.set(x, y, 0); spin.push([rot, turbineRatio, 0]);
  one(scene, b => { // casing, with a quarter lifted off so the blading shows
    const g = (r1, r2, h, th) => new THREE.CylinderGeometry(r1, r2, h, 30, 1, true, PI * .62, th);
    for (const s of [-1, 1]) { // CylinderGeometry axis y -> x
      b.add(g(2.35, 2.05, 2.2, PI * 1.42), '#5e7069', s * 3.0, 0, 0, { rz: s > 0 ? -PI / 2 : PI / 2, ...m5, ...(s > 0 ? {} : { rx: 0 }) }); }
    b.add(new THREE.CylinderGeometry(1.95, 1.95, 4, 30, 1, true, PI * .62, PI * 1.42), '#5e7069', 0, 0, 0, { rz: -PI / 2, ...m5 });
    for (const X of [-4.15, 4.15]) b.rod(1.5, .5, X, 0, 0, 'x', '#46544f', { ...m5, seg: 20 }); for (const X of [-4.9, 4.9]) b.box(.9, 2.6, 1.8, X, -1.9, 0, '#46544f');
    for (const z of [-2.35, 2.35]) b.box(8.4, .2, .35, 0, -.1, z, '#46544f'); for (const X of [-2.6, 2.6]) b.box(1.2, 1.5, 3.4, X, -1.9, 0, '#3b4744');
    b.cyl(.8, .8, 3.5, 2.9, 1.9, -1.3, '#d8d3c4', { seg: 14 }); b.cyl(.8, .8, 3.5, -2.9, 1.9, -1.3, '#d8d3c4', { seg: 14 });
  }).position.set(x, y, 0);
}

export function boilerRooms(scene) {
  const list = [['BR6', BULK.E, BULK.D, 4], ['BR5', BULK.F, BULK.E, 5], ['BR4', BULK.G, BULK.F, 5], ['BR3', BULK.H, BULK.G, 5], ['BR2', BULK.J, BULK.H, 5], ['BR1', BULK.K, BULK.J, 5]];
  const up = [];
  for (const [n, x0, x1, k] of list) {
    const xc = (x0 + x1) / 2, single = n === 'BR1', zs = k === 4 ? [-7.9, -2.63, 2.63, 7.9] : [-10.6, -5.3, 0, 5.3, 10.6];
    for (const z of zs) {
      if (hb(xc - 3, Y.tank + 1.2) < Math.abs(z) + 1.6 || hb(xc + 3, Y.tank + 1.2) < Math.abs(z) + 1.6) continue;
      put(single ? 'boiler1' : 'boiler', single ? xc - 1.2 : xc, Y.tank, z, 0, null, 1, { zone: 'M' });
    }
    const L = single ? 1.85 : 3.05, xb = single ? xc - 1.2 : xc;
    for (const s of single ? [1] : [-1, 1]) { fireGlow(xb + s * (L + .7), Y.tank + 1.9, 3.4, .95); fireGlow(xb + s * (L + 1.2), Y.tank + .9, 2.4, .6); }
    up.push({ n, xc: xb, L, zs, single, f: n === 'BR6' || n === 'BR5' ? FUNNELS[0] : n === 'BR4' || n === 'BR3' ? FUNNELS[1] : FUNNELS[2] });
  }
  // uptakes: from each smokebox up and over into the funnel casing
  for (const u of up) one(scene, b => {
    for (const z of u.zs.filter(z => Math.abs(z) < 9)) for (const s of u.single ? [1] : [-1, 1]) {
      const x = u.xc + s * (u.L - .2), y = Y.tank + 5.0, zt = z * .28, xt = u.f + Math.sign(u.xc - u.f) * 1.35;
      duct(b, [[x, y, z, .55, 1.25], [x, y + 1.2, z, .6, 1.2], [lerp(x, xt, .35), 9.4, lerp(z, zt, .4), .75, .9], [lerp(x, xt, .8), 10.9, lerp(z, zt, .85), .8, .75], [xt, 12.2, zt, .8, .7]], '#454a4d');
      b.box(1.3, .12, 2.6, x, y + 1.1, z, '#33383b');
    }
  });
  for (const f of FUNNELS.slice(0, 3)) one(scene, b => { // main uptake inside the casing
    duct(b, [[f, 11.4, 0, 2.6, 2.5], [f, 13.4, 0, 2.5, 2.4], [f - .2, 20, 0, 2.6, 2.3], [f - .4, 28, 0, 2.9, 2.35], [f - .6, 31.5, 0, 3.2, 2.5]], '#54595c');
    for (let y = 12.6; y < 30; y += 1.6) b.box(5.5 + (y - 12) * .035, .1, 4.95, f - (y - 12) * .03, y, 0, '#3b4043'); });
  return list;
}
export { duct, spin };
export function resetMachinery() { rudder=null; spin.length = rods.length = starboard.length = 0; }
