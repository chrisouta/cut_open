// Carrier aircraft. Nose toward +x, wheels on y = 0.
import { def, B } from './kit.js';
import { plateGeo } from './shape.js';
import { C } from './props.js';
const PI = Math.PI, H = PI / 2, ME = { metal: 1 }, T = { tint: 1 }, D = '#7f8a91', DK = '#23282b', GL = '#2e4650';
const flat = (b, pts, y, th, col, o = {}) => b.add(plateGeo(pts, 0, th), col, o.x || 0, y, o.z || 0, o);
const wheel = (b, x, z, r = .34, y1 = 1.6) => { b.cyl(.07, .07, y1 - r, x, r, z, '#d8dcdc', { seg: 6 }); b.rod(r, .26, x, r, z, 'z', C.black, { seg: 10 }); };
export function hornet(b, fold, c = '#fff') {
  b.cyl(.05, .6, 4.4, 7.3, 2.25, 0, c, { ...T, rz: -H, mid: 1, seg: 12, sx: 1 }); b.box(5.6, 1.15, 1.5, 2.6, 1.65, 0, c, T); b.box(8.6, .95, 2.5, -2.6, 1.75, 0, c, T); b.box(3.4, .75, .7, .4, 1.55, 1.25, D); b.box(3.4, .75, .7, .4, 1.55, -1.25, D); for (const z of [-1.25, 1.25]) b.box(.1, .62, .58, 2.12, 1.62, z, DK);
  b.sph(.62, 4.4, 2.75, 0, GL, { seg: 12, sx: 2.6, sz: .9, sy: 1.05, metal: .7 }); b.box(3.4, .5, .9, .9, 2.7, 0, c, T);
  for (const s of [-1, 1]) { flat(b, [[5.2, .6 * s], [1.6, 1.5 * s], [-1, 1.6 * s], [-1, .5 * s]], 2.55, .1, c, T);
    const tip = s * 6.7, k = s * 4.3; const at = z => [1.7 - (Math.abs(z) - 1.2) * .62, -3.3 - (Math.abs(z) - 1.2) * .1];
    if (!fold) { flat(b, [[at(1.2)[0], 1.2 * s], [at(6.7)[0], tip], [at(6.7)[1], tip], [at(1.2)[1], 1.2 * s]], 2.5, .14, c, T); b.rod(.08, 3.0, -2.6, 2.45, tip, 'x', '#e9e8e2', { seg: 7 }); }
    else { flat(b, [[at(1.2)[0], 1.2 * s], [at(4.3)[0], k], [at(4.3)[1], k], [at(1.2)[1], 1.2 * s]], 2.5, .14, c, T); b.add(plateGeo([[at(4.3)[0], 0], [at(6.7)[0], -2.4], [at(6.7)[1], -2.4], [at(4.3)[1], 0]], 0, .12), c, 0, 2.45, k, { ...T, rx: H - s * .12 }); }
    flat(b, [[-5.2, 1.2 * s], [-7.5, 3.5 * s], [-8.9, 3.5 * s], [-7.7, 1.2 * s]], 2.2, .1, c, T);
    b.add(plateGeo([[-3.6, 0], [-5.9, -2.75], [-7.5, -2.75], [-6.7, 0]], 0, .1), c, 0, 2.6, .95 * s, { ...T, rx: H + s * .34 }); b.cyl(.4, .46, 1.5, -7.6, 2.15, .52 * s, '#4d5154', { rz: H, mid: 1, metal: .7, seg: 12 }); b.cyl(.31, .31, .05, -8.37, 2.15, .52 * s, '#17191a', { rz: H, mid: 1, seg: 12 });
    wheel(b, -1.6, 1.55 * s); b.rod(.3, 4.2, -.6, 1.4, 2.7 * s, 'x', c, { ...T, seg: 9 }); b.cyl(.02, .3, .8, 1.9, 1.4, 2.7 * s, c, { ...T, rz: -H, mid: 1, seg: 9 }); if (!fold) { b.rod(.1, 3.4, -.8, 2.0, 4.2 * s, 'x', '#e9e8e2', { seg: 7 }); } }
  wheel(b, 5.3, 0, .28); b.bar([-5, 1.6, 0], [-7.6, 1.0, 0], .05, '#e9e8e2'); b.box(1.6, .02, .5, 7.6, 2.52, 0, '#5d666b', { rz: -.12 });
}
def('hornet', b => hornet(b, false)); def('hornetF', b => hornet(b, true));
def('hawkeye', b => { // propeller-driven radar plane with its dish, wings folded back
  const c = '#fff'; b.rod(1.05, 9, 1.4, 2.5, 0, 'x', c, { ...T, seg: 14 }); b.cyl(.35, 1.05, 2.2, 7, 2.4, 0, c, { ...T, rz: -H, mid: 1, seg: 14 }); b.cyl(1.05, .35, 5.4, -5.8, 2.7, 0, c, { ...T, rz: -H, mid: 1, seg: 12 }); b.box(1.3, .5, 1.7, 5.8, 3.0, 0, GL, { metal: .6 });
  b.box(2.6, .3, 9.2, 1.2, 3.5, 0, c, T); for (const s of [-1, 1]) { b.rod(.6, 4.2, 2.2, 3.1, 3.5 * s, 'x', c, { ...T, seg: 12 }); b.sph(.35, 4.5, 3.1, 3.5 * s, DK, { seg: 8 }); for (let i = 0; i < 8; i++) b.box(.08, 1.9, .26, 4.4, 3.1, 3.5 * s, '#33383b', { rx: i * PI / 4 }); b.box(8.6, 2.4, .26, -3.2, 2.4, 4.9 * s, c, { ...T, rx: .12 * s }); wheel(b, 1.2, 3.5 * s, .45, 2.6); b.box(1.4, 2.2, .16, -7.7, 2.6, 3.3 * s, c, T); b.box(1.2, 2.0, .14, -7.7, 2.7, 1.2 * s, c, T); }
  b.box(1.5, .14, 7.4, -7.6, 3.2, 0, c, T); for (const z of [-.7, .7]) b.bar([.2, 3.6, z], [-.6, 5.0, 0], .08, D); b.cyl(3.65, 3.3, .5, -.6, 5.0, 0, '#c9cfd1', { seg: 28 }); b.cyl(3.0, 3.65, .25, -.6, 5.5, 0, '#dfe3e3', { seg: 28 }); wheel(b, 6, 0, .34, 1.8);
}, { cull: true });
def('seahawk', b => { // helicopter, rotor and tail folded
  const c = '#fff'; b.box(6.4, 1.7, 2.1, 1.4, .8, 0, c, T); b.cyl(.55, 1.0, 1.7, 5.3, 1.6, 0, c, { ...T, rz: -H, mid: 1, seg: 10 }); b.box(1.6, .9, 1.9, 4.4, 1.75, 0, GL, { metal: .6 }); b.box(4.6, .75, 1.5, 0, 2.5, 0, c, T); for (const z of [-.75, .75]) b.rod(.36, 2.4, -.4, 2.8, z, 'x', D, { seg: 9 }); b.cyl(.7, .32, 6.0, -4.6, 1.9, 0, c, { ...T, rz: -H, mid: 1, seg: 9 }); b.box(1.2, 2.6, .24, -7.8, 1.9, 0, c, { ...T, rz: .4 }); b.box(1.0, .1, 3.8, -7.4, 1.9, 0, c, T);
  b.cyl(.2, .3, .6, .4, 3.2, 0, '#4a5256', { seg: 9 }); for (const z of [-.75, -.28, .28, .75]) b.bar([.4, 3.75, z * .3], [-7.6, 3.5, z], .1, '#2b2f33', { seg: 4, }); for (const a of [0, H]) b.box(.08, 3.2, .16, -8.1, 3.4, .28, '#2b2f33', { rz: a }); for (const z of [-1.2, 1.2]) wheel(b, 2.6, z, .34, 1.1); wheel(b, -4.6, 0, .2, 1.4); b.box(1.5, 1.2, .06, .6, 1.1, 1.06, '#3a4650');
});
def('jbd', b => { for (const z of [-3.4, 0, 3.4]) { b.box(.35, 3.6, 3.2, 0, 0, z, '#6a7074', { rz: .0 }); for (let i = 0; i < 4; i++) b.box(.1, .12, 3.0, .24, .5 + i * .85, z, '#c9ccc8'); b.bar([-1.9, 0, z], [-.1, 2.8, z], .12, '#4a5256'); } });
def('ciws', b => { b.cyl(.9, 1.0, .9, 0, 0, 0, '#8f999f', { seg: 14 }); b.box(1.1, 1.2, 1.3, 0, .9, 0, '#8f999f'); b.cyl(.62, .62, 1.3, -.1, 2.0, 0, '#f0eee6', { seg: 14 }); b.sph(.62, -.1, 3.3, 0, '#f0eee6', { seg: 14 }); b.rod(.14, 1.9, 1.4, 1.5, 0, 'x', '#3a4147', { metal: .6 }); });
def('sparrow', b => { b.cyl(.9, 1.1, 1.2, 0, 0, 0, '#8f999f', { seg: 12 }); for (const z of [-.95, .95]) { b.box(3.4, 1.5, 1.3, .2, 1.2, z, '#8f999f', { rz: .3 }); for (let i = 0; i < 4; i++) b.box(.05, .5, .45, 1.86 - (i > 1 ? .2 : 0), 1.85 + (i > 1 ? .7 : .05), z + (i % 2 ? .28 : -.28), '#c1332b', { rz: .3 }); } });
def('crane', b => { b.box(7.5, 1.6, 3, 0, .8, 0, '#e6b81f'); b.box(2, 1.5, 2.6, 2.6, 2.4, 0, '#e6b81f'); b.box(1.7, .7, 2.64, 2.8, 2.9, 0, GL, { metal: .6 }); for (const x of [-2.6, 0, 2.6]) for (const z of [-1.4, 1.4]) b.rod(.7, .5, x, .7, z, 'z', C.black, { seg: 12 }); for (const z of [-.6, .6]) b.bar([-2.8, 2.4, z], [9, 9.5, z * .4], .16, '#e6b81f'); for (let i = 0; i < 9; i++) { const f = i / 9, g = (i + 1) / 9; b.bar([-2.8 + 11.8 * f, 2.4 + 7.1 * f, .6 - .36 * f], [-2.8 + 11.8 * g, 2.4 + 7.1 * g, -.6 + .36 * g], .06, '#e6b81f'); } b.bar([9, 9.5, 0], [9, 5, 0], .04, DK); });
def('arrest', b => { // arresting-gear engine: a long hydraulic ram with its sheaves and cable
  b.box(9.4, .4, 1.7, 0, 0, 0, '#3f464a'); b.rod(.42, 5.4, -1.8, 1.0, 0, 'x', '#7f9a8e', { seg: 16 }); b.rod(.26, 3.6, 2.4, 1.0, 0, 'x', '#c9d0d3', { ...ME, seg: 14 }); for (const x of [-4.4, 1.1, 4.2]) b.box(.5, 1.7, 1.5, x, .4, 0, '#5d7a6e'); for (const x of [-4.75, 4.6]) for (let i = 0; i < 4; i++) b.rod(.72, .1, x, 1.1, -.5 + i * .33, 'z', '#8d979c', { ...ME, seg: 16 }); for (let i = 0; i < 4; i++) for (const y of [.42, 1.78]) b.rod(.025, 9.3, 0, y, -.5 + i * .33, 'x', C.steel, { ...ME, seg: 4 }); b.cyl(.3, .3, 1.4, -1.2, 1.4, .5, '#5d7a6e', { seg: 10 }); });
