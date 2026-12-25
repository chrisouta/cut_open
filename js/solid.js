// Solid ground and masonry that can be cut open: flat sheets travel with the cut, and openings for rooms are painted into a mask.
import * as THREE from 'three';
import { one, slab, matKit } from './kit.js';
import { clamp, lerp, patch, U } from './core.js';
import { mesh, gridMesh } from './shape.js';
import { moving } from './navy.js';
import { R } from './plan.js';

const PI = Math.PI;
export const std = r => new THREE.MeshStandardMaterial({ roughness: r });
export const lat = (b, pts, col, x = 0, z = 0, o = {}) => b.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(Math.max(0, p[0]), p[1])), o.seg || 36, o.a || 0, o.da || PI * 2), col, x, 0, z, o);
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
export const fb = (x, y) => vn(x, y) * .55 + vn(x * 2.1 + 7, y * 2.1) * .28 + vn(x * 4.3, y * 4.3 + 3) * .17 - .5;
export const NZ = 'float n1=hs(vF.xy*1.7),n2=hs(vF.xy*.37+4.);';
const v3 = a => `vec3(${a.map(v => v.toFixed(3)).join(',')})`;
// colours for a cut face: earth in layers, courses of stone, rubble, brick
// earth in beds: wavy strata, grit, buried stones, and now and then a fossil, a bone, a root or an old pot
export const SOIL = (a, b, h = 1.6, finds = 1) => `{${NZ}vec2 P=vF.xy;float fw=max(fwidth(P.x),fwidth(P.y)),k1=clamp(1.-fw*2.2,0.,1.),k2=clamp(1.-fw*9.,0.,1.);float wv=sin(P.x*.06)*.9+sin(P.x*.21)*.25+(dn(P*vec2(.35,.1))-.5)*.9,w=P.y+wv,lh=${h.toFixed(2)},ly=floor(w/lh),fy=fract(w/lh),t=h1(vec2(ly,3.));
  vec3 c=mix(${v3(a)},${v3(b)},t);c*=.92+.10*n1+.10*n2;c*=1.+.16*(dn(vec2(P.x*.8,w*(5.+9.*t)))-.5)*k1;c*=1.-.25*ln(w/lh,.03);
  if(k1>0.){float sc=mix(.75,1.7,h1(vec2(ly,8.)));vec2 q=P*vec2(.9,1.3)*sc,g=floor(q),o=vec2(h1(g+3.),h1(g+7.))-.5,f=fract(q)-.5-o*.45;float rr=mix(.12,.34,h1(g+11.)),an=atan(f.y,f.x),d=length(f)*(1.+.10*sin(an*3.+o.x*30.)+.06*sin(an*7.+o.y*40.));float st=step(.62,h1(g+9.))*smoothstep(rr,rr-.05-fw,d);vec3 sc3=mix(vec3(.56,.52,.45),vec3(.42,.40,.38),h1(g))*(.85+.3*h1(g+1.))*(1.-.45*smoothstep(rr*.5,rr,d)*step(f.y,0.))*(.92+.16*dn(P*14.));c*=1.-.35*k1*step(.62,h1(g+9.))*smoothstep(rr+.10,rr,d);c=mix(c,sc3,st*.85*k1);
    vec2 e=P/vec2(7.3,4.1),eg=floor(e),ef=(fract(e)-.5)*vec2(7.3,4.1)-(vec2(h1(eg+21.),h1(eg+23.))-.5)*vec2(3.6,1.6);float pick=h1(eg+31.),r=length(ef),A=atan(ef.y,ef.x);vec3 bn=vec3(.90,.85,.72);float m=0.,ln2=0.;${finds ? '' : 'pick=1.;'}
    if(pick<.16){float ro=.44;m=smoothstep(ro,ro-.03,r);float sp=fract(A/6.2832+log(max(r,.02))*1.35);ln2=smoothstep(.16,.0,abs(sp-.5))*step(.05,r)+.35*step(.6,fract(A*4.2+r*3.));bn=vec3(.78,.62,.42);}
    else if(pick<.30){vec2 z=vec2(abs(ef.x)-.42,abs(abs(ef.y)-.0)-.07);m=max(smoothstep(.10,.075,length(z)),step(abs(ef.x),.42)*smoothstep(.055,.04,abs(ef.y)));}
    else if(pick<.40){float sp=smoothstep(.05,.03,abs(ef.y+.12*sin(ef.x*1.6)))*step(abs(ef.x),1.1),rb=smoothstep(.035,.02,abs(fract(ef.x*5.)-.5)*.2)*step(abs(ef.x-.1),.62)*step(-.42+.25*ef.x*ef.x,ef.y)*step(ef.y,.0),sk=smoothstep(.2,.17,length((ef-vec2(1.25,.10))*vec2(.8,1.2)))*smoothstep(.035,.05,length(ef-vec2(1.27,.14)));m=max(max(sp,rb),sk);}
    else if(pick<.47){float bw=.24*sqrt(max(0.,1.-pow(abs(ef.y+.05)/.3,2.)));m=max(step(abs(ef.x),bw),step(abs(ef.x),.09)*step(abs(ef.y-.27),.07));bn=vec3(.72,.38,.22);ln2=step(.5,fract(ef.y*9.))*step(abs(ef.y+.05),.12);m*=step(.0,ef.x+.24-.12*step(.1,ef.y));}
    else if(pick<.53){m=smoothstep(.34,.32,max(abs(ef.x)*.9,abs(ef.y)*1.35));bn=vec3(.45,.28,.14);ln2=step(abs(ef.y-.06),.02)+step(abs(abs(ef.x)-.26),.02);if(length(ef-vec2(0.,.02))<.05)bn=vec3(.95,.75,.25);}
    c=mix(c,bn*(1.-.45*clamp(ln2,0.,1.))*(.92+.14*dn(P*30.)),m*k1);}
  c=big(c,P,${finds ? '0.' : '2.'});
  if(k2>0.){float gr=h1(floor(P*26.));c*=1.+(step(.86,gr)*.22-step(gr,.10)*.20)*k2*smoothstep(.5,.3,length(fract(P*26.)-.5));}
  diffuseColor.rgb=c;}`;
export const STONE = (a, b, w = 1.2, h = .6, k = .3) => `{${NZ}float r=floor(vF.y/${h.toFixed(2)});vec2 u=vec2(vF.x/${w.toFixed(2)}+.5*mod(r,2.)+.13*h1(vec2(r,2.)),vF.y/${h.toFixed(2)});vec3 c=mix(${v3(a)},${v3(b)},h1(floor(u)));c*=.94+.10*n1;c*=1.-${k.toFixed(2)}*max(ln(u.x,.03),ln(u.y,.05));diffuseColor.rgb=c;}`;
export const RUBBLE = (a, b) => `{${NZ}vec2 u=vF.xy*vec2(2.3,3.1);vec2 g=floor(u+vec2(.5*mod(floor(u.y),2.),0.));vec2 f=fract(u+vec2(.5*mod(floor(u.y),2.),0.))-.5;f+=(vec2(h1(g),h1(g+5.))-.5)*.25;float d=length(f*vec2(1.,1.15));vec3 c=mix(${v3(a)},${v3(b)},h1(g+2.));c=mix(vec3(.62,.58,.50),c,smoothstep(.50,.40,d));c*=.92+.12*n1;diffuseColor.rgb=c;}`;

// the section of the model on show, so that extras can carve more rooms into it
export const NOW = { G: null };
// one plane of the model: X half length, y from Y0 to Y1, front edge ZF, S pixels a metre
export function section(id, { X, Y0, Y1, ZF, S = 7 }) {
  const cv = document.createElement('canvas'), cx = cv.getContext('2d'), uMap = { tMap: { value: null } }, UC = `min(uCut,${ZF.toFixed(2)})`, f = v => v.toFixed(3); let tex = null, dirty = false;
  const enc = (z0, z1) => `rgb(${Math.round(clamp((z1 + 10) / 60, 0, 1) * 255)},${Math.round(clamp(-z0 / 60, 0, 1) * 255)},255)`, qx = x => (x + X) * S, qy = y => cv.height - (y - Y0) * S;
  const G = { UC, X, ZF, Y0, Y1, S, cv, outs: [],
    begin() { NOW.G = G; G.outs = []; cv.width = Math.round(X * 2 * S); cv.height = Math.round((Y1 - Y0) * S); cx.fillStyle = '#000'; cx.fillRect(0, 0, cv.width, cv.height); tex?.dispose(); tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.NoColorSpace; tex.generateMipmaps = false; tex.minFilter = tex.magFilter = THREE.LinearFilter; uMap.tMap.value = tex; },
    // an opening from z0 (back) to z1 (front)
    hole(x0, y0, x1, y1, z0 = -4, z1 = 4) { cx.fillStyle = enc(z0, z1); cx.fillRect(qx(x0), qy(y1), (x1 - x0) * S, (y1 - y0) * S); if (tex) tex.needsUpdate = true; },
    holeP(p, z0 = -4, z1 = 4) { cx.fillStyle = enc(z0, z1); cx.beginPath(); p.forEach(([x, y], i) => i ? cx.lineTo(qx(x), qy(y)) : cx.moveTo(qx(x), qy(y))); cx.fill(); if (tex) tex.needsUpdate = true; },
    // a paint for the cut face; col is GLSL that sets diffuseColor.rgb from vF
    face: (n, col, k = 0, o = {}) => patch(std(.95), { hull: 1, id: id + n, noclip: 1, uniforms: uMap, fHead: 'uniform sampler2D tMap;' + (o.head || ''), vBegin: `vec3 transformed=vec3(position.xy,${UC}-.02+${k.toFixed(3)});`, fColor: `{if(vF.y>uTop)discard;vec3 q=texture2D(tMap,vec2((vF.x+${f(X)})/${f(X * 2)},(vF.y-(${f(Y0)}))/${f(Y1 - Y0)})).rgb;if(q.b>.5){q/=q.b;if(uCut<q.x*60.-10.&&uCut>-q.y*60.)discard;}}` + col }),
    // the sheet itself: an outline in x, y, there while the cut lies between za and zb
    sheet(s, pts, mat, za = -999, zb = 999) { G.outs.push([pts, za, zb]); const m = mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])))), mat, s, { shadow: false }); m.frustumCulled = false; moving.push(() => { const c = Math.min(U.uCut.value, ZF); m.visible = c > za && c <= zb; }); return m; },
    // a room carved out of the solid
    carve(x0, x1, y, h, name, o = {}) { const z0 = o.z0 ?? -4, z1 = o.z1 ?? 4; G.hole(x0, y, x1, y + h, z0, z1); return R(o.deck || 'G', x0, x1, z0, z1, name, { y, h, zone: 'M', dress: false, ...o }); }
  };
  return G;
}
// ground surface and the sides of the block; top is GLSL that sets diffuseColor.rgb from vF.xz
export const turf = (id, top, cap = '.42,.35,.26') => patch(std(.96), { hull: 1, id: 'tf' + id, capColor: cap, fColor: top });
export const TURF = `{vec2 P=vF.xz;float fw=max(fwidth(P.x),fwidth(P.y)),k=clamp(1.-fw*7.,0.,1.),n=hs(P*2.3),m=hs(P*.31),b=dn(vec2(P.x*42.,P.y*11.)+dn(P*6.)*3.);vec3 c=mix(vec3(.33,.40,.20),vec3(.45,.49,.26),n*.45+m*.55);c*=.94+.12*dn(P*.9);c=mix(c,c*mix(.70,1.32,b),k);vec2 g=floor(P*2.6),f=fract(P*2.6)-.5-(vec2(h1(g),h1(g+4.))-.5)*.7;float r=h1(g+8.),d=smoothstep(.10,.05,length(f))*step(.80,r)*step(.45,m)*clamp(1.-fw*5.,0.,1.);c=mix(c,r>.93?vec3(.95,.82,.30):r>.87?vec3(.93,.91,.88):vec3(.72,.42,.62),d);diffuseColor.rgb=c;}`;
export const GRASS = TURF;
export const SAND = `{float n=hs(vF.xz*2.1),m=hs(vF.xz*.27);vec3 c=mix(vec3(.72,.58,.38),vec3(.80,.67,.46),n*.5+m*.5);c*=.96+.04*sin(vF.x*1.3+sin(vF.z*.6)*2.);{float fw=max(fwidth(vF.x),fwidth(vF.z)),k=clamp(1.-fw*6.,0.,1.);c*=1.+k*(.07*sin((vF.z+dn(vF.xz*1.3)*1.6)*16.)+.18*(dn(vF.xz*40.)-.5));}diffuseColor.rgb=c;}`;
export const PAVE = (a = [.62, .57, .48], b = [.70, .65, .55], s = 1.6) => `{vec2 u=vF.xz/${s.toFixed(2)};u.x+=.5*mod(floor(u.y),2.);vec3 c=mix(${v3(a)},${v3(b)},h1(floor(u)));c*=1.-.28*max(ln(u.x,.03),ln(u.y,.03));c*=.95+.08*hs(vF.xz*3.);diffuseColor.rgb=c;}`;
// flat ground from x0 to x1, z0 to z1 at height y (or y(x, z)), with sides down to yb
export function land(s, x0, x1, z0, z1, y, mat, sideMat, yb, n = 1) {
  const h = typeof y === 'function' ? y : () => y, nx = typeof y === 'function' ? Math.max(2, Math.round((x1 - x0) / n)) : 2, nz = typeof y === 'function' ? Math.max(2, Math.round((z1 - z0) / n)) : 2, P = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = lerp(x0, x1, i / nx), z = lerp(z1, z0, j / nz); P.push(x, h(x, z), z); } gridMesh(P, nx + 1, nz + 1, true, mat, s).castShadow = false;
  if (!sideMat) return; const wall = (a, b, k, flip) => { const Q = []; for (const t of [0, 1]) for (let i = 0; i <= k; i++) { const x = lerp(a[0], b[0], i / k), z = lerp(a[1], b[1], i / k); Q.push(x, t ? h(x, z) : yb, z); } gridMesh(Q, k + 1, 2, flip, sideMat, s); };
  wall([x0, z0], [x1, z0], nx, false); wall([x0, z0], [x0, z1], nz, true); wall([x1, z0], [x1, z1], nz, false);
}
// a body of water with a rippling top and a coloured cut face; pass open to see down into it
const WM = {};
export function water(s, x0, y0, z0, x1, y1, z1, a = [.22, .68, .80], b = [.08, .38, .56]) {
  const k = [a, b, y0, y1].join(), m = WM[k] ||= patch(std(.18), { hull: 1, id: 'wt' + Object.keys(WM).length, metal: .15, capColor: `mix(${v3(b)},${v3(a)},clamp((vF.y-(${y0.toFixed(2)}))/${(y1 - y0).toFixed(2)},0.,1.))`, fColor: `{vec2 p=vF.xz*1.6;float a=sin(p.x*1.1+sin(p.y*.9+uTime*.7)*1.3),b=sin(p.y*1.3+sin(p.x*.8)*1.7-uTime*.8);vec3 c=mix(${v3(b)},${v3(a)},.62+.3*a*b);c+=vec3(.3)*smoothstep(.93,1.,a*b);diffuseColor.rgb=c;}` });
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return mesh(g, m, s, { shadow: false });
}
export const matSide = patch(std(.96), { hull: 1, id: 'sdw', capColor: '.40,.33,.25', fColor: SOIL([.44, .36, .26], [.54, .45, .33]).replace(/vF\.xy/g, 'vec2(vF.x+vF.z,vF.y)') });
// a profile in (d, y) carried round an ellipse: axes ax + d along x, az + d along z; from angle a0 to a1
export function sweep(s, pts, ax, az, a0, a1, n, flip, mat, o = {}) {
  const P = [], N = [], I = []; let k = 0; for (let j = 0; j < pts.length - 1; j++) { const [d0, y0] = pts[j], [d1, y1] = pts[j + 1]; const L = Math.hypot(d1 - d0, y1 - y0) || 1, nd = (y1 - y0) / L * (flip ? -1 : 1), ny = -(d1 - d0) / L * (flip ? -1 : 1);
    for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), c = Math.cos(a), q = Math.sin(a), ex = c / (ax + d0), ez = q / (az + d0), el = Math.hypot(ex, ez); for (const [d, y] of [[d0, y0], [d1, y1]]) { P.push((ax + d) * c, y, (az + d) * q); N.push(ex / el * nd, ny, ez / el * nd); } if (i < n) { const e = k + i * 2; flip ? I.push(e, e + 3, e + 1, e, e + 2, e + 3) : I.push(e, e + 1, e + 3, e, e + 3, e + 2); } } k += (n + 1) * 2; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return mesh(g, mat, s, o);
}
// a thick wall plate standing in x, y (outline plus holes), from z0 to z1
export function wallPlate(b, pts, holes, z0, z1, col, o = {}) { const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); for (const h of holes) sh.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1])))); const g = new THREE.ExtrudeGeometry(sh, { depth: z1 - z0, bevelEnabled: false }); g.deleteAttribute('uv'); b.add(g, col, o.x || 0, o.y || 0, z0, o); }
// an opening with a round or a pointed head: w wide, h high in all, standing on (x, y)
export const archPts = (x, y, w, h, pointed = false, n = 10) => { const r = w / 2, p = [[x - r, y], [x + r, y]]; if (pointed) { const R2 = w * .95, hh = Math.sqrt(R2 * R2 - (R2 - r) ** 2), y0 = y + h - hh; for (let i = 0; i <= n; i++) { const a = i / n * Math.asin(hh / R2); p.push([x + r - R2 + Math.cos(a) * R2, y0 + Math.sin(a) * R2]); } for (let i = n - 1; i >= 0; i--) { const a = i / n * Math.asin(hh / R2); p.push([x - r + R2 - Math.cos(a) * R2, y0 + Math.sin(a) * R2]); } } else for (let i = 0; i <= n; i++) { const a = i / n * PI; p.push([x + Math.cos(a) * r, y + h - r + Math.sin(a) * r]); } return p; };
// steps up from (x0, y0) to (x1, y1), w deep around z
export function flight(b, x0, y0, x1, y1, z, w, col, o = {}) { const n = Math.max(2, Math.round(Math.abs(y1 - y0) / (o.rise || .2))), dx = (x1 - x0) / n, dy = (y1 - y0) / n; for (let i = 0; i < n; i++) b.box(Math.abs(dx) + .02, o.solid ? dy * (i + 1) + (o.under || 0) : .12, w, x0 + dx * (i + .5), o.solid ? y0 - (o.under || 0) : y0 + dy * (i + 1) - .12, z, col, o); }
export { one, matKit };

// a masonry building: closed box outside, solid section at the cut, rooms carved out of it afterwards
export const stoneBox = (G, s, x0, x1, y0, y1, z0, z1, mat, out) => { slab(x0, y0, z0, x1, y1, z1, ...out, .1, { zone: 'O', out: 1, whole: 1 }); G.sheet(s, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mat, z0, z1); };

// ---- a pointed groin vault over one bay: a closed shell, plus its ribs ----
const pa = (t, R = 1.35) => Math.sqrt(Math.max(0, R * R - (Math.min(1, Math.abs(t)) + R - 1) ** 2)) / Math.sqrt(R * R - (R - 1) ** 2);
export function groin(s, x0, x1, z0, z1, y, rise, mat, o = {}) {
  const n = o.n || 14, t = o.t || .35, u0 = o.u0 ?? -1, u1 = o.u1 ?? 1, P = [], I = [], f = (u, v) => y + rise * Math.max(o.barrel ? 0 : pa(u), pa(v)), row = n + 1, N = row * row;
  for (const top of [0, 1]) for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const u = u0 + (u1 - u0) * i / n, v = -1 + 2 * j / n; P.push((x0 + x1) / 2 + u * (x1 - x0) / 2, f(u, v) + top * t, (z0 + z1) / 2 + v * (z1 - z0) / 2); }
  const q = (a, b, c, d) => I.push(a, b, c, a, c, d);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i * row + j, b = a + 1, c = a + row + 1, d = a + row; q(a, d, c, b); q(N + a, N + b, N + c, N + d); }
  for (let k = 0; k < n; k++) { q(k, k + 1, N + k + 1, N + k); const e = n * row + k; q(e + 1, e, N + e, N + e + 1); const f0 = k * row; q(f0 + row, f0, N + f0, N + f0 + row); const f1 = k * row + n; q(f1, f1 + row, N + f1 + row, N + f1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const h = g.toNonIndexed(); h.computeVertexNormals(); const m = new THREE.Mesh(h, mat); m.castShadow = m.receiveShadow = true; s.add(m); return m;
}
export function ribs(b, x0, x1, z0, z1, y, rise, r, col, o = {}) { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, a = (x1 - x0) / 2, c = (z1 - z0) / 2, n = o.n || 9, run = f => { let p = f(-1); for (let i = 1; i <= n; i++) { const q = f(-1 + 2 * i / n); b.bar(p, q, r, col, { seg: 6 }); p = q; } }; const Y = t => y + rise * pa(t) - r * .6; if (!o.edge) { run(t => [cx + t * a, Y(t), cz + t * c]); run(t => [cx + t * a, Y(t), cz - t * c]); } for (const e of o.sides || [-1, 1]) run(t => [cx + e * a, Y(t), cz + t * c]); if (o.wall !== 0) for (const e of [-1, 1]) run(t => [cx + t * a, Y(t), cz + e * c]); }

// ---- a round tunnel with a lining: a closed shell along x, y or z ----
export function tube(s, a0, a1, c, r, t, mat, ax = 'x', o = {}) { const L = a1 - a0, g = new THREE.LatheGeometry([[r + t, 0], [r + t, L], [r, L], [r, 0], [r + t, 0]].map(p => new THREE.Vector2(...p)), o.seg || 48); if (ax === 'x') { g.rotateZ(-PI / 2); g.translate(a0, c[0], c[1]); } else if (ax === 'z') { g.rotateX(PI / 2); g.translate(c[0], c[1], a0); } else g.translate(c[0], a0, c[1]); const h = g.toNonIndexed(); h.computeVertexNormals(); const m = new THREE.Mesh(h, mat); m.castShadow = o.shadow !== false; m.receiveShadow = true; s.add(m); return m; }
export const disc = (cx, cy, r, n = 40, a0 = 0, a1 = Math.PI * 2) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (a1 - a0 > 6.2 ? n : n - 1); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });

// a cut face laid over a plain base of a model that was built without a section, so that it shows its layers and can be dug into.
// skins: [outline, GLSL colour, how far in front, visible while the cut lies behind this]
const CRUST = {};
export function crust(s, id, o, skins, holes) {
  const G = CRUST[id] ??= section(id, o), m = G.mats ??= skins.map(([, col, k], i) => G.face('k' + i, col, .06 + (k ?? 0))); G.begin(); holes?.(G); skins.forEach(([pts, , , za], i) => G.sheet(s, pts, m[i], za ?? -999)); return G;
}
export const POUR = (a, b, w = 4.5, h = 1.5) => `{${NZ}vec2 q=vec2(vF.x/${w.toFixed(2)}+.5*mod(floor(vF.y/${h.toFixed(2)}),2.),vF.y/${h.toFixed(2)});vec3 c=mix(${v3(a)},${v3(b)},h1(floor(q)));c*=.93+.10*n1+.06*n2;c*=1.-.26*max(ln(q.x,.008),ln(q.y,.03));float fw=max(fwidth(vF.x),fwidth(vF.y)),k=clamp(1.-fw*5.,0.,1.);vec2 g=floor(vF.xy*3.1),f=fract(vF.xy*3.1)-.5-(vec2(h1(g),h1(g+5.))-.5)*.5;float st=smoothstep(.26,.18,length(f*vec2(1.,1.3)))*step(.45,h1(g+9.));c=mix(c,mix(vec3(.50,.47,.42),vec3(.74,.70,.62),h1(g+3.)),st*k*.55);vec2 r=vec2(fract(vF.x/${(w / 2).toFixed(2)}),fract(vF.y/${h.toFixed(2)}))-.5;c=mix(c,vec3(.38,.22,.14),step(length(r*vec2(${(w / 2).toFixed(2)},${h.toFixed(2)})),.07)*k);diffuseColor.rgb=c;}`;
export const SCHIST = `{${NZ}float w=vF.y+.9*sin(vF.x*.11)+.5*sin(vF.x*.31+1.)+(dn(vF.xy*vec2(.25,.5))-.5)*2.;float ly=floor(w/1.3);vec3 c=mix(vec3(.36,.37,.41),vec3(.47,.47,.50),h1(vec2(ly,3.)));float fw=max(fwidth(vF.x),fwidth(vF.y)),k=clamp(1.-fw*4.,0.,1.);c*=.90+.14*n1+.10*n2;c*=1.+k*.22*(dn(vec2(vF.x*.9,w*7.))-.5);c*=1.-.30*ln(w/1.3,.04);float v=abs(dn(vF.xy*vec2(.13,.20)+7.)-.5);c=mix(c,vec3(.80,.77,.70),smoothstep(.022,.008,v)*.75);float sp=h1(floor(vF.xy*9.));c+=vec3(.30,.29,.26)*step(.975,sp)*k;float gr=h1(floor(vF.xy*5.)+3.);c=mix(c,vec3(.50,.16,.18),step(.985,gr)*k);diffuseColor.rgb=big(c,vF.xy,2.);}`;
