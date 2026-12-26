// Hull, decks, superstructure and everything bolted to the outside.
import * as THREE from 'three';
import { put, one, slab, setZone, setOneMat, stats, matOut, depthMesh } from '../kit.js';
import { quad, C } from '../props.js';
import { Y, BULK, FUNNELS, HALF, hb, stemX, sternX, sheer, patch, GLSL_COMMON, U, clamp, lerp, rnd, rr, pick } from './form.js';

const PI = Math.PI, M = { metal: 1 };

const matHull = patch(new THREE.MeshStandardMaterial({ roughness: .62 }), {
  hull: 1, id: 'hull', capColor: '.34,.10,.07', metal: .12,
  fColor: `{
    vec2 q=vec2(vF.x,vF.y);float y=vF.y;
    vec3 c=y<11.05?vec3(.36,.075,.055):y<19.72?vec3(.022,.024,.028):vec3(.86,.84,.78);
    c=mix(c,vec3(.80,.52,.14),step(19.50,y)*step(y,19.74));
    c=mix(c,vec3(.75,.73,.68),step(10.98,y)*step(y,11.12)*.8);
    float row=floor(y/1.9);vec2 u=vec2(q.x/8.4+.5*mod(row,2.),y/1.9);
    float dk=y<19.7&&y>11.?1.:0.;
    c*=1.+(h1(floor(u))-.5)*(.16+.5*dk);
    float sm=max(ln(u.x,.004),ln(u.y,.012));c=mix(c,mix(c*.6,c+.05,dk),sm*.75);
    float fw=fwidth(q.x);vec2 r=vec2(fract(q.x/.11)-.5,(fract(u.y)-.035)*1.9/.11);
    float rv=smoothstep(.34,.2,length(r))*clamp(1.-fw*18.,0.,1.);c=mix(c,c*1.6+.02,rv*.6);
    float st=h1(vec2(floor(q.x*2.2),3.));c=mix(c,c*vec3(.82,.72,.62),step(.72,st)*.35*smoothstep(0.,1.,fract(u.y*.5))*clamp(1.-fw*1.5,0.,1.));
    diffuseColor.rgb=c;}`
});
const matIn = patch(new THREE.MeshStandardMaterial({ roughness: .8 }), {
  hull: 1, id: 'hullin', capColor: '.34,.10,.07', interior: 1,
  fColor: `{ float y=vF.y;vec3 c=y<11.7?vec3(.30,.31,.31):y<14.2?vec3(.62,.62,.56):vec3(.80,.77,.69);
    float f=ln(vF.x/.9,.05);c=mix(c,c*.62,f);c=mix(c,c*.7,ln(vF.y/1.35,.02)*step(y,11.7));diffuseColor.rgb=c;}`
});
const matDeck = patch(new THREE.MeshStandardMaterial({ roughness: .9 }), {
  hull: 1, id: 'deck', edge: 1, capColor: '.95,.90,.80', interior: 1,
  fColor: `{ vec3 c;if(vN2.y>.5){c=pattern(1.,vF.xz,vec2(200.,28.),vec3(.52,.38,.235),vec3(.36,.245,.14));if(vF.y<14.6)c=vec3(.30,.24,.20);}
    else {c=vec3(.80,.78,.72);if(vF.y<12.)c=vec3(.36,.37,.37);c*=1.-.35*ln(vF.x/.9,.06);}diffuseColor.rgb=c;}`
});

function meshFrom(b, mat, zone) {
  const m = new THREE.Mesh(b.geo(), mat);
  m.customDepthMaterial = depthMesh; m.castShadow = m.receiveShadow = true; stats.tris += b.i.length / 3;
  return m;
}
// grid of points -> smooth indexed mesh
function gridMesh(P, nu, nv, flip, mat) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  const I = []; for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = j * nu + i, b = a + 1, c = a + nu, d = c + 1; flip ? I.push(a, b, d, a, d, c) : I.push(a, d, b, a, c, d); }
  g.setIndex(I); g.computeVertexNormals(); stats.tris += I.length / 3;
  const m = new THREE.Mesh(g, mat); m.customDepthMaterial = depthMesh; m.castShadow = m.receiveShadow = true; return m;
}

const ease = s => .5 - .5 * Math.cos(PI * s);
function skin(scene, ys, xr, off, mat, inner) {
  const nu = 190;
  for (const side of [-1, 1]) {
    const P = [];
    for (const y of ys) { const [xa, xb] = xr(y); for (let i = 0; i < nu; i++) { const s = i / (nu - 1), x = lerp(xa, xb, lerp(s, ease(s), .75)); P.push(x, y, side * Math.max(0, hb(x, y) - off)); } }
    scene.add(gridMesh(P, nu, ys.length, (side > 0) !== inner, mat));
  }
}
const deckOutline = (y, xa, xb, inset, maxW = 99) => {
  const pts = [], n = 90; const w = x => Math.min(maxW, Math.max(0.02, hb(x, y) - inset));
  for (let i = 0; i <= n; i++) { const x = lerp(xa, xb, lerp(i / n, ease(i / n), .7)); const z = w(x), a = pts[pts.length - 1], b = pts[pts.length - 2]; if (a && b && Math.abs(a[1] - z) < 1e-6 && Math.abs(b[1] - z) < 1e-6) a[0] = x; else pts.push([x, z]); }   // merge straight runs: collinear points make zero-area triangles
  return pts;
};
export function deckSlab(scene, y, xa, xb, holes = [], o = {}) {
  const th = o.th ?? .18, pts = deckOutline(o.hy ?? (y < 20 && xa < -118 ? y - th - .12 : y), xa, xb, o.inset ?? .2, o.w);   // the counter stern narrows downwards
  const sh = new THREE.Shape(); pts.forEach(([x, z], i) => i ? sh.lineTo(x, z) : sh.moveTo(x, z)); for (let i = pts.length - 1; i >= 0; i--) sh.lineTo(pts[i][0], -pts[i][1]);
  for (const [x0, x1, z0, z1] of holes) { const h = new THREE.Path(); h.moveTo(x0, -z1); h.lineTo(x0, -z0); h.lineTo(x1, -z0); h.lineTo(x1, -z1); h.closePath(); sh.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }); g.rotateX(-PI / 2); g.translate(0, y - th, 0); g.deleteAttribute('uv');
  { const N = g.attributes.normal, P = g.attributes.position; for (let i = 0; i < N.count; i++) if (Math.hypot(N.getX(i), N.getY(i), N.getZ(i)) < .5) N.setXYZ(i, 0, P.getY(i) > y - th / 2 ? 1 : -1, 0); }
  const m = new THREE.Mesh(g, matDeck); m.customDepthMaterial = depthMesh; m.castShadow = m.receiveShadow = true; stats.tris += g.attributes.position.count / 3; scene.add(m);
}

// casings and wells that pass through the decks: [x0,x1,z0,z1]
export const CASE = FUNNELS.map(f => [f - 3.9, f + 3.9, -3.9, 3.9]);
export const STAIR = [37.05, 41.6, -4.0, 4.0], STAIR2 = [-31.75, -27.2, -4.0, 4.0], LIFT = [46.2, 48.6, -4, 4];
export const ENGCASE = [-38.6, -29, -3.6, 3.6];

export function buildHull(scene) {
  const yl = [0, .12, .4, .8, 1.3, 1.9, 2.5, 3.1, 4, 5.2, 6.5, 8, 9.2, 9.9, 10.5, 11.2, 12, 12.8, 13.8, 14.8, 16, 17.2, 18.4, 19.7];
  const full = y => [sternX(y), stemX(y)];
  skin(scene, yl, full, 0, matHull, false); skin(scene, yl.slice(1), full, .2, matIn, true);
  // flat bottom
  { const P = [], nu = 120; for (const k of [-1, 1]) for (let i = 0; i < nu; i++) { const x = lerp(sternX(0), stemX(0), i / (nu - 1)); P.push(x, 0, k * hb(x, 0)); } scene.add(gridMesh(P, nu, 2, true, matHull)); }
  // shell above C deck: forecastle, bridge, poop; low bulwarks round the two wells
  for (const [xa, xb, top] of [[95.5, null, 22.4], [79.5, 95.5, 20.9], [-88.5, 79.5, 22.4], [-102.2, -88.5, 20.9], [null, -102.2, 22.4]]) {
    const ys = top > 21 ? [19.7, 20.4, 21, 21.7, 22.4] : [19.7, 20.3, 20.9], xr = y => [xa ?? sternX(y), xb ?? stemX(y)];
    skin(scene, ys, xr, 0, matHull, false); skin(scene, ys, xr, .16, matIn, true);
  }
  // keel and bilge keels
  one(scene, b => { b.box(232, .35, .5, 3, -.32, 0, '#4d1a15'); for (const s of [-1, 1]) for (let i = 0; i < 12; i++) b.box(7, .08, .55, 40 - i * 7, 1.05, s * 13.2, '#6e2620', { rx: s * -.7 }); });

  // bulkheads
  const st = '#6d7579', st2 = '#40474b';
  for (const [k, x] of Object.entries(BULK)) { const top = 'ABKLMNOP'.includes(k) ? Y.D : Y.E; slab(x - .07, Y.tank, -14.2, x + .07, top - .19, 14.2, 5, st, st2, .95, { zone: 'M' }); }
  for (const k of ['D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N']) put('wtdoor', BULK[k], Y.tank, k === 'K' || k === 'L' || k === 'M' ? 2.2 : 2.65, PI / 2, null, 1, { zone: 'M' });
  // cellular double bottom
  for (let x = -112; x < 124; x += 1.83) slab(x, .05, -13.8, x + .06, Y.tank - .18, 13.8, 0, '#6a5148', '#40474b', .8, { zone: 'M' });
  for (const z of [-11.5, -9, -6.5, -4, -1.6, 1.0, 2.9, 5, 7.5, 10, 12]) for (let x = -112; x < 118; x += 22.9) slab(x, .05, z - .04, x + 22.9, Y.tank - .18, z + .04, 13, '#7d5f52', '#2b2320', .8, { zone: 'M', whole: 1 });

  // decks
  const F3 = CASE.slice(0, 3);
  deckSlab(scene, Y.tank, -119, 124, [], { hy: 1.7 });
  deckSlab(scene, Y.lorlop, 75.7, 126, [[108, 113, -2.4, 2.4], [96, 101, -2.4, 2.4], [81, 86, -2.4, 2.4]]);
  deckSlab(scene, Y.orlop, 75.7, 130, [[108, 113, -2.4, 2.4], [96, 101, -2.4, 2.4]]); deckSlab(scene, Y.orlop, -119, -62.4, []);
  deckSlab(scene, Y.G, 75.7, 131, [[108, 113, -2.4, 2.4], [96, 101, -2.4, 2.4]]); deckSlab(scene, Y.G, -120, -62.4, []);
  const well = [-43.5, -25.5, -8.6, 8.6];
  deckSlab(scene, Y.F, -126, 132, [...F3, well, [76, 85.4, -5, 5]]);
  deckSlab(scene, Y.E, -129, 133, [...F3, [-46.9, -28, -3.6, 3.6]]);
  deckSlab(scene, Y.D, -132, 133.6, [...F3, STAIR, LIFT, CASE[3], ENGCASE]);
  deckSlab(scene, Y.C, -133.6, 134, [...F3, STAIR, LIFT, CASE[3], [-38.6, -34, -3.6, 3.6]]);
  deckSlab(scene, Y.B, 95.5, 134.2, []); deckSlab(scene, Y.B, -88.5, 79.5, [...F3, STAIR, STAIR2, LIFT, CASE[3]], { inset: 0 }); deckSlab(scene, Y.B, -134, -102.2, [], { inset: 0 });
  deckSlab(scene, Y.A, -77, 77.5, [...F3, STAIR, STAIR2, LIFT, CASE[3]], { hy: 22.4, inset: 0 });
  deckSlab(scene, Y.boat, -73, 74.5, [...F3, STAIR, STAIR2, LIFT, CASE[3]], { hy: 22.4, inset: 0 });

  // casings: plated trunks round uptakes
  FUNNELS.forEach((f, i) => { const y0 = i === 3 ? Y.D : Y.F, y1 = Y.boat - .18, yt = Y.boat + 2.7, c = '#8f938c', d = '#5d625e';
    for (const s of [-1, 1]) { slab(f + s * 3.9 - .05, y1, -3.9, f + s * 3.9 + .05, yt, 3.9, 0, '#ece8dc', '#ece8dc', .95, { zone: 'O', out: 1 }); slab(f - 3.9, y1, s * 3.9 - .05, f + 3.9, yt, s * 3.9 + .05, 0, '#ece8dc', '#ece8dc', .95, { zone: 'O', out: 1 }); }
    for (const s of [-1, 1]) { slab(f + s * 3.9 - .05, y0, -3.9, f + s * 3.9 + .05, y1, 3.9, 5, c, d, .95, { zone: 'M' }); slab(f - 3.9, y0, s * 3.9 - .05, f + 3.9, y1, s * 3.9 + .05, 5, c, d, .95, { zone: 'M' }); }
    for (let y = y0 + .2; y < y1 - 1.2; y += 1) { put('ladder', f + 3.5, y, 3.0, PI / 2, '#b9b4a6', 1, { zone: 'M' }); }
    one(scene, b => { for (const [x, z, r, col] of [[-3.3, 2.7, .16, C.copper], [-2.95, 2.95, .1, '#d8d3c4'], [3.2, 1.9, .2, '#d8d3c4']]) b.cyl(r, r, y1 - y0 + 1, f + x, y0 - .8, z, col, { seg: 8, metal: .5 }); for (let y = y0 + 1; y < y1; y += 2.2) b.box(7.6, .06, .5, f, y, 3.1, '#5d6466', { metal: .5 }); });
  });

  // portholes, both sides, D to G, set in pairs where the cabins are
  const glass = '#9fc3cf';
  const port = (x, y, s = 1) => { for (const k of [-1, 1]) { const z = hb(x, y), dz = (hb(x + .3, y) - hb(x - .3, y)) / .6; put('porthole', x, y, k * (z + .02), k > 0 ? Math.atan2(-dz, 1) : PI - Math.atan2(-dz, 1) * 1, glass, s, { zone: 'O' }); } };
  for (const [y, xa, xb, skip] of [[Y.D + 1.55, -128, 130, .06], [Y.E + 1.5, -124, 129, .1], [Y.F + 1.45, -120, 127, .3], [Y.C + 1.5, -88, 79, .02], [Y.C + 1.5, 96, 131, .1], [Y.C + 1.5, -130, -103, .1], [Y.G + 1.75, 84, 122, .45]])
    for (let x = xa, i = 0; x < xb; x += i % 2 ? 2.1 : .95, i++) if (rnd() > skip) port(x, y);
}

// flat strip along the ship's side at half breadth w(x), from y0 to y1
function sideStrip(b, xa, xb, y0, y1, w, col, th = .1, step = 3) {
  for (const s of [-1, 1]) for (let x = xa; x < xb - .01; x += step) { const e = Math.min(xb, x + step), z0 = w(x) * s, z1 = w(e) * s, len = Math.hypot(e - x, z1 - z0); b.box(len + .02, y1 - y0, th, (x + e) / 2, y0, (z0 + z1) / 2, col, { ry: -Math.atan2(z1 - z0, e - x) }); }
}
const railRun = (x0, z0, x1, z1, y) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.5)), a = -Math.atan2(z1 - z0, x1 - x0); for (let i = 0; i < n; i++) { const t = (i + .5) / n; put('rail', lerp(x0, x1, t), y, lerp(z0, z1, t), a, null, [L / n / 1.5, 1, 1], { zone: 'O' }); } };
const railCurve = (xa, xb, y, w) => { for (const s of [-1, 1]) for (let x = xa; x < xb - .01; x += 3) { const e = Math.min(xb, x + 3); railRun(x, s * w(x), e, s * w(e), y); } };

export function buildSuper(scene) {
  const W = '#ece8dc', w22 = x => hb(x, 22.4), glass = '#8fb3bf';
  setZone('O'); setOneMat(matOut);
  // B deck side: long run of windows
  one(scene, b => { sideStrip(b, -82, 78, Y.B, Y.B + .95, x => w22(x) - .06, W, .1); sideStrip(b, -82, 78, Y.B + 2.05, Y.A - .18, x => w22(x) - .06, W, .1); });
  for (let x = -80.6, i = 0; x < 77; x += i % 3 === 2 ? 1.9 : 1.25, i++) for (const s of [-1, 1]) { const z = w22(x) - .06, a = Math.atan2(-(w22(x + .4) - w22(x - .4)) / .8, 1); put('window', x, Y.B + .93, s * z, s > 0 ? a : PI - a, glass); }
  one(scene, b => { for (let x = -81.5, i = 0; x < 77.5; x += 3.15) for (const s of [-1, 1]) b.box(.34, 1.2, .1, x, Y.B + .9, s * (w22(x) - .06), W); });
  // A deck: forward half screened by windows, after half open
  one(scene, b => { sideStrip(b, 12, 74, Y.A, Y.A + .95, x => w22(x) - .1, W, .08); sideStrip(b, 12, 74, Y.A + 2.1, Y.boat - .18, x => w22(x) - .1, W, .08); sideStrip(b, -76, 12, Y.boat - .55, Y.boat - .18, x => w22(x) - .1, W, .08); });
  for (let x = 12.8; x < 74; x += 1.45) for (const s of [-1, 1]) { const z = w22(x) - .1, a = Math.atan2(-(w22(x + .4) - w22(x - .4)) / .8, 1); put('window', x, Y.A + .93, s * z, s > 0 ? a : PI - a, glass); }
  for (let x = -75; x < 12; x += 3.1) for (const s of [-1, 1]) put('post', x, Y.A, s * (w22(x) - .35), 0, '#f4f1e8');
  railCurve(-76.5, 12, Y.A, x => w22(x) - .15);
  // boat deck edge
  railCurve(-72.5, 74, Y.boat, x => w22(x) - .12);
  // fronts of the bridge house
  const front = (x, y0, y1, w, win) => { one(scene, b => { for (let i = 0; i < 12; i++) { const z0 = lerp(-w, w, i / 12), z1 = lerp(-w, w, (i + 1) / 12), bow = z => x - (z / 14) ** 2 * 1.6, a = Math.atan2(bow(z1) - bow(z0), z1 - z0), len = Math.hypot(z1 - z0, bow(z1) - bow(z0)); b.box(.12, y1 - y0, len + .02, (bow(z0) + bow(z1)) / 2, y0, (z0 + z1) / 2, W, { ry: a }); } });
    if (win) for (let z = -w + 1; z < w - .5; z += 1.75) put('window', x - (z / 14) ** 2 * 1.6 + .07, y0 + .85, z, PI / 2, glass, .85); };
  front(78.2, Y.B, Y.A - .18, 12.3, 1); front(75.2, Y.A, Y.boat - .18, 12.5, 1);
  one(scene, b => { b.box(.12, 2.62, 24.6, 79.5, Y.C, 0, W); b.box(.12, 2.62, 27.6, -88.5, Y.C, 0, W); b.box(.12, 2.62, 21.8, 95.5, Y.C, 0, W); b.box(.12, 2.62, 26.6, -102.2, Y.C, 0, W); b.box(.12, 2.62, 27.8, -82.2, Y.B, 0, W); b.box(.12, 2.6, 20.8, -72.2, Y.A, 0, W); });
  for (const [x, s] of [[79.6, 1], [-88.6, -1], [95.4, -1], [-102.1, 1]]) for (let z = -8; z <= 8; z += 4) { put('door', x, Y.C, z, PI / 2, '#8a5a33'); put('porthole', x + s * .06, Y.C + 1.5, z + 1.7, s * PI / 2, glass); }

  // open decks: rails and bulwarks
  railCurve(95.6, 133.5, Y.B, x => hb(x, 22.4) - .1); railCurve(-133.4, -102.3, Y.B, x => hb(x, 22.4) - .1); railCurve(-88.4, -82.2, Y.B, x => w22(x) - .1);
  railRun(95.6, -10.6, 95.6, 10.6, Y.B); railRun(-102.3, -12.9, -102.3, 12.9, Y.B); railRun(-88.4, -13.6, -88.4, 13.6, Y.B); railRun(-76.9, -13.6, -76.9, 13.6, Y.A); railRun(-72.9, -13.6, -72.9, 13.6, Y.boat);

  // deckhouses on the boat deck are laid out as rooms; here are their roofs and the raised roofs
  const roof = (x0, x1, w, y) => { slab(x0, y, -w, x1, y + .14, w, 0, '#d9d4c6', '#d9d4c6', .9, { zone: 'O', out: 1 }); railRun(x0, w - .1, x1, w - .1, y + .14); railRun(x0, -w + .1, x1, -w + .1, y + .14); };
  roof(47.2, 73.4, 7.4, Y.roof);
  for (const k of [-1, 1]) slab(35.8, Y.roof, k > 0 ? 4.4 : -6.6, 47.2, Y.roof + .14, k > 0 ? 6.6 : -4.4, 0, '#d9d4c6', '#d9d4c6', .9, { zone: 'O', out: 1 });
  slab(45.2, Y.roof, -4.4, 47.2, Y.roof + .14, 4.4, 0, '#d9d4c6', '#d9d4c6', .9, { zone: 'O', out: 1 }); roof(26.2, 35.8, 6.6, Y.roof); roof(-72, -62, 5.2, Y.roof);
  for (const [x0, x1, w] of [[-5.6, 18.6, 7.8], [-62, -47.4, 6.6]]) { // raised roofs of the lounge and smoking room
    for (const s of [-1, 1]) slab(x0, Y.boat, s * w - .06, x1, Y.boat + .9, s * w + .06, 0, W, W, .9, { zone: 'O', out: 1 }); for (const x of [x0, x1]) slab(x - .06, Y.boat, -w, x + .06, Y.boat + .9, w, 0, W, W, .9, { zone: 'O', out: 1 }); slab(x0, Y.boat + .9, -w, x1, Y.boat + 1.02, w, 1, '#b49a72', '#8d7350', .9, { zone: 'O', out: 1 }); }
  // skylights
  put('skylight', -34.5, Y.boat, 0, 0, null, [7, 2.0, 6]); put('skylight', -66.8, Y.roof + .14, 0, 0, null, [4, 1, 3]); put('skylight', 31, Y.roof + .14, 0, 0, null, [5, 1, 4]);

  // domes over the two grand staircases
  for (const [x, r] of [[40.7, 3.6], [-28, 3.0]]) one(scene, b => {
    for (const k of [-1, 1]) { b.box(r * 2 + 2, .45, .8, x, x > 0 ? Y.roof : Y.boat, k * (r + .4), W); b.box(.9, .45, r * 2, x + k * (r + .45), x > 0 ? Y.roof : Y.boat, 0, W); }
    const y = (x > 0 ? Y.roof : Y.boat) + .45;
    b.add(new THREE.SphereGeometry(1, 28, 7, 0, PI * 2, 0, PI / 2), '#e6dcc0', x, y, 0, { sx: r, sy: 1.35, sz: r * .88, glow: .35, metal: .5 });
    for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; let p = null; for (let j = 0; j <= 6; j++) { const t = j / 6 * PI / 2, q = [x + Math.cos(a) * Math.sin(t) * r * 1.01, y + Math.cos(t) * 1.37, Math.sin(a) * Math.sin(t) * r * .89]; if (p) b.bar(p, q, .035, C.white, { seg: 4 }); p = q; } } });

  funnels(scene); boats(); masts(scene); bridge(scene); deckGear(scene);
  setZone(null); setOneMat(null);
}

function funnels(scene) {
  FUNNELS.forEach((f, i) => {
    one(scene, b => {
      const y0 = Y.roof - .2, y1 = 53.2, H = y1 - y0, rk = .165, n = 40, buff = '#c78a45', blk = '#17181a';
      b.box(8.6, 1.1, 6.9, f, y0 - .4, 0, '#d9d4c6'); b.box(8.0, .8, 6.3, f, y0 + .7, 0, buff);
      const ring = (y, k, off = 0) => { const a = k / n * PI * 2; return [f - (y - y0) * rk + Math.cos(a) * (3.72 + off), y, Math.sin(a) * (2.86 + off)]; };
      const seg = [[0, .2, buff], [.2, .4, buff], [.4, .6, buff], [.6, .77, buff], [.77, 1, blk]];
      for (const [a, c, col] of seg) for (let k = 0; k < n; k++) { const ya = y0 + a * H, yb = y0 + c * H; quad(b, ring(ya, k + 1), ring(ya, k), ring(yb, k), ring(yb, k + 1), col, 1); quad(b, ring(ya, k, -.16), ring(ya, k + 1, -.16), ring(yb, k + 1, -.16), ring(yb, k, -.16), '#2a2522', 1); }
      for (const t of [.2, .4, .6, .77, .985]) for (let k = 0; k < n; k++) { const p = ring(y0 + t * H, k, .05), q = ring(y0 + t * H, k + 1, .05); b.bar(p, q, .07, t > .7 ? blk : '#b67c3b', { seg: 4 }); }
      // steam pipes and whistles up the fore side, ladder
      const px = y => f - (y - y0) * rk + 3.95; for (const z of [-.5, 0, .5]) b.bar([px(y0), y0, z], [px(y1 - 1), y1 - 1, z], .11, z ? '#b67c3b' : C.copper, { seg: 6, metal: z ? 0 : .7 });
      if (i < 3) { const yw = y0 + H * .66; b.box(.6, .1, 1.8, px(yw) + .25, yw, 0, C.iron); for (const [z, h] of [[-.55, .7], [0, 1], [.55, .7]]) { b.cyl(.17, .17, h, px(yw) + .3, yw + .1, z, C.brass, { ...M, seg: 10 }); b.sph(.17, px(yw) + .3, yw + .1 + h, z, C.brass, { ...M, half: 1 }); } }
      for (let y = y0 + 1; y < y1; y += .45) { const x = f - (y - y0) * rk; b.box(.5, .035, .035, x + .9, y, 2.86, C.iron); }
      if (i < 3) { b.box(5.6, .12, 4.4, f - H * rk * .98, y1 - .9, 0, '#0c0c0d'); }
    });
  });
}

function boats() {
  for (const x of [54.2, 43.6, 33, -29.6, -40.2, -50.8, -61.4]) for (const s of [-1, 1]) {
    put('lifeboat', x, Y.boat + .62, s * 12.3, 0); for (const d of [-3.4, 3.4]) { put('davit', x + d, Y.boat, s * 13.0, s > 0 ? 0 : PI); } for (const d of [-2.6, 0, 2.6]) put('crate', x + d, Y.boat, s * 12.3, 0, '#d9d3c4', [.3, .85, 1.2]); }
  for (const s of [-1, 1]) { put('lifeboat', 65.6, Y.boat + 1.3, s * 14.6, 0, null, [.82, .85, .85]); for (const d of [-2.9, 2.9]) put('davit', 65.6 + d, Y.boat, s * 13.4, s > 0 ? 0 : PI); put('collapsible', 65.6, Y.boat + .05, s * 11.8); put('collapsible', 58.6, Y.roof + .2, s * 5.6, 0); }
}

function masts(scene) {
  const mast = (x, y0, y1, r) => { const tx = x - (y1 - y0) * .12; one(scene, b => { b.bar([x, y0, 0], [lerp(x, tx, .62), lerp(y0, y1, .62), 0], r, '#b98a52', { seg: 12 }); b.bar([lerp(x, tx, .6), lerp(y0, y1, .6), 0], [tx, y1, 0], r * .5, '#a57a47', { seg: 8 }); b.sph(.16, tx, y1 + .1, 0, C.brass, M); }); return [tx, y1]; };
  const a = mast(90.6, Y.C, 62.5, .42), c = mast(-83.8, Y.B, 62.5, .4);
  one(scene, b => { // crow's nest and derrick
    const x = 90.6 - (37.6 - Y.C) * .12; b.add(new THREE.CylinderGeometry(.95, .85, 1.2, 14, 1, true), '#ddd7c8', x + .55, 38.2, 0); b.add(new THREE.CylinderGeometry(.85, .92, 1.2, 14, 1, true), '#8f8a7c', x + .55, 38.2, 0, { ry: 0 }); b.cyl(.9, .9, .08, x + .55, 37.55, 0, C.oak, { seg: 14 }); b.tor(.95, .04, x + .55, 38.8, 0, C.oak, { rx: PI / 2 });
    b.cyl(.1, .16, .25, x + 1.0, 39.3, 0, C.brass, M); b.bar([90.0, 24, 0], [106, 33, 0], .16, '#b98a52', { seg: 8 }); b.bar([-83.9, 26, 0], [-96, 34, 0], .14, '#b98a52', { seg: 8 });
    b.box(.4, .9, .4, 90.6 - 3.6, 49, 0, C.iron); b.sph(.16, 87.3, 49.6, 0, '#fff3cf', { glow: 3 }); });
  // rigging
  const P = [], wind = [];
  const line = (p,q,bow=0,topWind=0) => {
    const n = Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/12));
    for(let i=0;i<n;i++) for(const t of [i/n,(i+1)/n]){
      const sag=bow*4*t*(1-t);
      P.push(lerp(p[0],q[0],t),lerp(p[1],q[1],t)-sag,lerp(p[2],q[2],t));
      wind.push(sag+topWind*(1-t));
    }
  };
  const mx = (x, y, y0) => x - (y - y0) * .12;
  line([mx(90.6, 60, Y.C), 60, 0], [133.8, Y.B + 1.2, 0]); line([mx(90.6, 48, Y.C), 48, 0], [126, Y.B, 0]); line([mx(-83.8, 60, Y.B), 60, 0], [-133.5, Y.B + 1.2, 0]);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { line([mx(90.6, 47, Y.C), 47, 0], [84.5 + i * 1.5, Y.C + 1.2, s * hb(84.5 + i * 1.5, 20) * .98]); line([mx(-83.8, 47, Y.B), 47, 0], [-88.2 + i * 1.4, Y.B, s * 13.5]); }
  for (const s of [-1, 1]) for (let j = 1; j < 26; j++) { const t = j / 26, y = lerp(47, Y.C + 1.2, t), z = hb(88, 20) * .98 * t; line([lerp(mx(90.6, 47, Y.C), 84.5, t), y, s * z], [lerp(mx(90.6, 47, Y.C), 92, t), y, s * z]); }
  for (const z of [-2.2, -.75, .75, 2.2]) { line([a[0], a[1] - 1.4, z], [c[0], c[1] - 1.4, z],2.2); } line([a[0], a[1] - 1.4, -2.2], [a[0], a[1] - 1.4, 2.2]); line([c[0], c[1] - 1.4, -2.2], [c[0], c[1] - 1.4, 2.2]);
  // Bring the antenna leads down from the sagging span, with exactly
  // the same lateral motion at the join and fixed ends on the deck.
  const feed=(49.5-a[0])/(c[0]-a[0]), sag=2.2*4*feed*(1-feed);
  for(const s of [-1,1]) line([49.5,lerp(a[1],c[1],feed)-1.4-sag,s*.75],[49.5,Y.roof,s*.4],0,sag);
  for (const f of FUNNELS) for (const s of [-1, 1]) for (const [dx, t] of [[-7.5, .77], [-4, .77], [0, .77], [4, .77], [7.5, .77], [-6, .4], [5, .4]]) { const y = lerp(30.5, 53.2, t); line([f - (y - 30.5) * .165 + Math.sign(dx) * 2, y, s * 2.5], [f + dx, Y.boat + .3, s * 11.4]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('slack',new THREE.Float32BufferAttribute(wind,1));
  const mat = new THREE.ShaderMaterial({ uniforms: { ...U, uInk: { value: new THREE.Color('#2a2a2c') } }, transparent: true, depthWrite: false,
    vertexShader: `${GLSL_COMMON} attribute float slack; varying vec3 vF; void main(){vec3 p=position;p.z+=slack*(.10*sin(uTime*1.3+p.x*.03)+.034*sin(uTime*2.7-p.x*.08));vF=p;p.y+=sheerF(p);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `${GLSL_COMMON} uniform vec3 uInk; varying vec3 vF; void main(){ if(cutAway(vF)) discard; gl_FragColor=vec4(uInk,.55);}` });
  const L = new THREE.LineSegments(g, mat); L.frustumCulled = false; scene.add(L); buildSuper.rig = mat;
}

function bridge(scene) {
  const W = '#ece8dc';
  one(scene, b => { // bridge front bulwark, wings and cabs
    b.box(.12, 1.15, 25.6, 73.6, Y.boat, 0, W); for (const s of [-1, 1]) { b.box(5, 1.15, .1, 71.1, Y.boat, s * 13.6, W); for (const [x, z] of [[73.2, 13.4], [70.6, 13.4], [73.2, 11.6], [70.6, 11.6]]) b.box(.12, 2.4, .12, x, Y.boat, s * z, W); b.box(3.0, .12, 2.3, 71.9, Y.boat + 2.4, s * 12.5, '#d9d4c6'); b.box(2.6, 1.1, .1, 71.9, Y.boat + 1.15, s * 11.6, W); const col=s>0 ? '#3fe08a' : '#ff4a3a';
      b.cyl(.23,.25,.13,71.9,Y.boat+2.52,s*13.5,C.iron,{seg:10});
      b.cyl(.17,.17,.28,71.9,Y.boat+2.65,s*13.5,col,{seg:12,glow:1.75});
      b.cyl(.11,.23,.09,71.9,Y.boat+2.93,s*13.5,C.brass,{...M,seg:10});
      for(const d of [-.145,.145]) b.cyl(.021,.021,.28,71.9+d,Y.boat+2.65,s*13.59,C.iron,{seg:5}); }
    b.box(.1, .5, 14.6, 73.3, Y.boat + 2.1, 0, C.mahog); for (let z = -7.2; z <= 7.3; z += 1.2) b.box(.1, 1, .1, 73.3, Y.boat + 1.15, z, C.mahog); });
  for (const z of [-4.4, -2.4, 0, 2.2, 4.4]) put(z === 0 ? 'binnacle' : 'telegraph', 72.2, Y.boat, z, PI / 2);
  // compass platform amidships
  one(scene, b => { b.box(2.6, .12, 3.2, 6.5, Y.boat + 3.6, 0, C.oak); for (const x of [-1.2, 1.2]) for (const z of [-1.5, 1.5]) b.box(.09, 2.7, .09, 6.5 + x, Y.boat + 1, z, C.white); for (const z of [-1.5, 1.5]) for (const h of [.5, 1]) b.box(2.6, .04, .04, 6.5, Y.boat + 3.7 + h, z, C.brass); }); put('binnacle', 6.5, Y.boat + 3.7, 0);
}

function deckGear(scene) {
  // forecastle: hatch 1, breakwater, anchor gear
  put('hatch', 110.4, Y.B, 0, 0, null, [5.2, 1, 4.6]);
  one(scene, b => { for (const s of [-1, 1]) b.box(.12, .9, 7.4, 117.8, Y.B, s * 3.3, '#d9d4c6', { ry: s * .45 }); b.cyl(.35, .45, 1.6, 126, Y.B, 0, '#d9d4c6'); b.bar([126, Y.B + 1.6, 0], [131.5, Y.B + 4.2, 0], .16, '#d9d4c6', { seg: 8 }); b.bar([126, Y.B + 1.6, 0], [123, Y.B + 3, 0], .12, '#d9d4c6');
    b.box(1.0, .25, 2.4, 129.6, Y.B, 0, C.iron); b.box(3.0, .3, .32, 128.6, Y.B + .25, 0, C.iron); b.box(.3, .3, 2.0, 130.2, Y.B + .3, 0, C.iron);
    for (const s of [-1, 1]) { for (let i = 0; i < 24; i++) b.tor(.17, .055, 116 + i * .36 + 3, Y.B + .1, s * 1.5 + (i / 24) * s * .6, '#3a3230', { rx: i % 2 ? PI / 2 : .3, seg: 7, ts: 4 });
      // bower anchors in their hawse pipes
      const z = hb(125, 19) * s; b.box(.5, 2.4, .35, 124.6, 17.2, z + s * .25, C.black); b.box(2.2, .5, .5, 124.6, 16.9, z + s * .3, C.black, { rz: .1 }); b.tor(.6, .16, 124.6, 19.3, z + s * .1, C.iron, { seg: 14 }); } });
  for (const [x, z] of [[121.4, 2.6], [121.4, -2.6], [114.6, 3.6], [114.6, -3.6]]) put('capstan', x, Y.B, z);
  for (const x of [128, 119.5, 104, 99]) for (const s of [-1, 1]) put('bollard', x, Y.B, s * (hb(x, 22) - 1.1));
  for (const [x, z] of [[107, 3.4], [107, -3.4], [103, 5.5], [103, -5.5], [98.4, 3], [98.4, -3]]) put('cowl', x, Y.B, z, PI / 2, C.white, .9);
  for (const z of [-2.2, 2.2]) put('winch', 105, Y.B, z); put('coil', 117, Y.B, 5); put('coil', 100.5, Y.B, -4.5); put('coil', 124.5, Y.B, 2);
  put('ventbox', 101, Y.B, 0);
  // wells: hatches, winches, cranes
  const crane = (x, y, z, a) => one(scene, b => { b.cyl(.35, .45, 3.0, 0, 0, 0, '#d9d4c6', { seg: 10 }); b.box(1.4, 1.3, 1.1, -.2, 2.6, 0, '#d9d4c6'); b.bar([.4, 3, .25], [7.2, 6.4, 0], .1, '#d9d4c6'); b.bar([.4, 3, -.25], [7.2, 6.4, 0], .1, '#d9d4c6'); for (let i = 1; i < 6; i++) b.bar([.4 + i * 1.13, 3 + i * .57, .25 - i * .04], [.4 + i * 1.13 + .5, 3 + i * .57 + .28, -.2 + i * .035], .04, '#d9d4c6'); b.bar([-.6, 3.9, 0], [7.2, 6.4, 0], .03, C.iron); b.bar([7.2, 6.4, 0], [7.2, 3.2, 0], .025, C.iron); b.cyl(.12, .12, .3, 7.2, 2.95, 0, C.iron); }).position.set(x, y, z);
  put('hatch', 92.6, Y.C, 0, 0, null, [3.4, 1, 4.8]); put('hatch', 84.2, Y.C, 0, 0, null, [5, 1, 5]); put('hatch', -95.3, Y.C, 0, 0, null, [5.4, 1, 4.8]); put('hatch', -107.6, Y.B, 0, 0, null, [4, 1, 4]);
  crane(88.6, Y.C, -8.2, 0); crane(-91.4, Y.B + .02, -9.8, 0); crane(88.6, Y.C, 8.2, 0); crane(-113, Y.B, -6.5);
  for (const z of [-3.6, 3.6]) { put('winch', 88.4, Y.C, z); put('winch', -90.8, Y.C, z); } for (const z of [-7.5, 7.5]) { put('cowl', 81.5, Y.C, z, -PI / 2, C.white, .9); put('bollard', 90, Y.C, z * 1.35); put('deckbench', -99.5, Y.C, z); }
  // boat deck ventilators and benches
  for (const [x, z] of [[62.4, 8.6], [49.6, 8.4], [30.2, 8.2], [20.4, 8.8], [-7, 8.8], [-15.6, 6], [-19, 5.4], [-36.6, 7.4], [-49, 8.2], [-60, 8.2]]) for (const s of [-1, 1]) put('cowl', x, Y.boat, s * z, (x * 7 % 2 > 1 ? 1 : -1) * PI / 2, C.white, rr(.85, 1.15));
  for (const x of [-17.4, 22.5, -53.2]) for (const s of [-1, 1]) put('ventbox', x, Y.boat, s * 5.6);
  for (let x = -70; x < 70; x += 7.6) for (const s of [-1, 1]) if (rnd() < .75) put('deckbench', x, Y.boat, s * 9.9, s > 0 ? 0 : PI);
  // poop: docking bridge, benches, flagstaff
  one(scene, b => { b.box(2.2, .12, 24, -120.6, Y.B + 2.6, 0, C.oak); for (let z = -11; z <= 11; z += 3.6) b.box(.14, 2.6, .14, -120.6, Y.B, z, C.white); for (const x of [-121.6, -119.6]) for (const h of [.5, 1]) b.box(.04, .04, 24, x, Y.B + 2.7 + h, 0, C.white); b.bar([-133.2, Y.B, 0], [-135.6, Y.B + 7.5, 0], .07, '#c8a268'); b.bar([133.4, Y.B, 0], [134.6, Y.B + 5.5, 0], .06, '#c8a268'); });
  put('telegraph', -120.4, Y.B + 2.72, 2, PI / 2); put('wheel', -120.8, Y.B + 2.72, -.6, PI / 2); put('binnacle', -119.8, Y.B + 2.72, -.6);
  for (const x of [-105, -110.5, -115.5, -124.5]) for (const s of [-1, 1]) { put('deckbench', x, Y.B, s * 8.2, s > 0 ? 0 : PI); put('deckbench', x - 2.2, Y.B, s * 4.6, s > 0 ? PI : 0); } for (const [x, z] of [[-118, 7], [-118, -7], [-126, 3.4], [-126, -3.4]]) put('cowl', x, Y.B, z, -PI / 2, C.white, .8);
  for (const s of [-1, 1]) { put('bollard', -128, Y.B, s * 5.6); put('bollard', -104, Y.B, s * 11.6); put('capstan', -124, Y.B, s * 6.6); }
}
export { sideStrip, railRun };
