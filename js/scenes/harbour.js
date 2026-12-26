import { patch, M } from '../core.js';
import { timber, matOut } from '../kit.js';
import { brass, dark, ivory, metal, glow, mount, part, copies, series, sides, tau } from './rig.js';

// Ships are built with curved decks. Launches alongside them stay on the waterline.
const level = patch(matOut.clone(), { kit: 1, id: 'level', vPost: 'wp4.y-=sheerF(vF);' });
const teak = timber('#aa6137'), pine = timber('#e4aa63');

function hull(b, color, cabin) {
  // Symmetric ribs taper at the stern and meet at the raised bow.
  for (const e of sides) {
    const rib = (i, j) => {
      const t = i / 14, cut = 1 - t, bow = t ** 5;
      const half = .91 * (1 - bow - .42 * cut ** 5);
      return [-3.6 + t * 7.2, -.36 + .3 * bow + .25 * j + .09 * cut, half * (.62 + j * .13) * e];
    };
    for (let i = 0; i < 14; i++) {
      for (let j = 0; j < 5; j++) b.bar(rib(i, j), rib(i + 1, j), j === 4 ? .065 : .154, [dark, color, color, cabin ? ivory : teak, pine][j], { seg: 7 });
      if (i % 3 === 1 && i < 12 && cabin) {
        const [x,y,z] = rib(i, 2);
        b.tor(.238, .074, x, y + .14, z + e * .22, '#171e21', { ry: -.1, seg: 16 });
        b.bar(rib(i, 4), [x, y + .43, z + e * .23], .018, ivory);
      }
    }
  }
  for (let i = 0; i < 27; i++) {
    const u = (i + .5) / 27, w = 1.86 * (1 - u ** 5 - .42 * (1 - u) ** 5);
    b.box(.27, .12, w, u * 7.2 - 3.6, .29 + .3 * u ** 5, 0, i % 2 ? pine : teak);
  }
  for (const x of [-3.2, 2.75]) b.cyl(.16, .08, .27, x, .49, 0, dark, metal);
}

function launch(b, color, steam) {
  hull(b, color, true);
  b.box(2.94, .72, 1.49, -.21, .4, 0, ivory);
  b.box(1.7, 1, 1.31, .29, 1.04, 0, '#15455b');
  b.box(1.98, .125, 1.62, .29, 2.01, 0, color);
  b.box(1.81, .066, 1.51, .29, 2.13, 0, ivory);
  for (const e of sides) {
    for (let i = 0; i < 4; i++) {
      b.box(.055, 1, .055, -.54 + i * .55, 1.03, .65 * e, ivory);
      b.rod(.117, .058, -.77 + i * .55, .81, .74 * e, 'z', dark, { seg: 12 });
    }
    b.box(.05, 1, .05, 1.14, 1.04, .23 * e, ivory);
    b.sph(.085, .9, 2.23, .62 * e, e > 0 ? '#f34432' : '#38ffb2', glow);
    for (const i of [-1, 1]) b.rod(.025, .48, i * 2.42, .84, e * .84, 'y', brass);
    b.bar([-2.42, 1.08, .84 * e], [2.42, 1.08, .84 * e], .021, brass);
  }
  b.cyl(.27, .32, 1.65, -1.12, 1.14, 0, steam ? '#bd5930' : dark, { seg: 16 });
  b.cyl(.294, .294, .36, -1.12, 2.58, 0, dark, { seg: 16 });
  b.cyl(.286, .286, .09, -1.12, 2.41, 0, ivory);
  b.cyl(.025, .048, 1.33, .38, 2.18, 0, brass);
  b.sph(.075, .38, 3.5, 0, '#ffe585', glow);
  b.rod(.055, .72, .38, 3.12, 0, 'z', dark);
  b.rod(.17, .18, 1.02, 2.31, 0, 'x', brass);
  b.rod(.14, .03, 1.12, 2.31, 0, 'x', ivory, glow);
  b.tor(.26, .086, -.22, .82, .88, '#f26232');
  for (const e of sides) b.box(.096, .18, .16, -.22, .72 + .26 * e, .88, ivory);
  b.rod(.32, .3, -2.37, .82, 0, 'z', dark);
  for (let k = -2; k <= 2; k++) b.tor(.28,.044,-2.37,.82,k*.08,pine);
}

function sail(b, color) {
  hull(b, color, false);
  b.cyl(.047, .093, 5.94, .42, .4, 0, teak);
  for (const e of sides) b.bar([.42, 6.14, 0], [-.3, .61, e * .82], .019, '#462f28');
  b.bar([.42, 6.14, 0], [3.52, .9, 0], .023, teak);
  for (let i = 0; i < 18; i++) {
    const u = i / 18, y = 1.39 + 4.45 * u;
    b.box(3.41 - .69 * u, .264, .052, -1.24 + u * .34, y, .21 * Math.sin(Math.PI * u), (i % 6 < 3) ? color : ivory);
    if (i % 3 === 0) b.rod(.04, 3.58 - .69 * u, -1.24 + u * .34, y, .04 + .21 * Math.sin(Math.PI * u), 'x', teak);
  }
  b.box(2.5, .25, 1.5, -1.46, .5, 0, teak);
  for (let k = 0; k < 5; k++) b.tor(.27, .04, 1.65, .49 + k * .05, 0, pine, { rx: tau / 4 });
  for (const x of [-2.4, -1.5, -.6]) b.cyl(.27, .2, .47, x, .78, .37, '#90502d');
}

export function harbour(s, id, [x, y, z], [mode, k, color]) {
  const sailboat = mode === 'sail', steam = mode === 'steam';
  const base = mount(s, x, y - (sailboat ? 2.45 : 1.36) * k, z, k), craft = mount(base, 0, 0, 0);
  part(craft, b => sailboat ? sail(b, color) : launch(b, color, steam));
  const flag = mount(craft, sailboat ? .42 : .38, sailboat ? 6.16 : 3.36, 0);
  const links = [];
  let pivot = flag;
  for (let i = 0; i < 5; i++) {
    pivot = mount(pivot, i ? -.19 : 0, 0, 0);
    part(pivot, b => b.box(.2, .37 - i * .042, .028, -.1, -.23, 0, i < 2 ? ivory : '#d73e32'));
    links.push(pivot);
  }
  const foam = copies(base, 86, b => b.sph(.115, 0, 0, 0, '#e1faf4', { seg: 6, sy: .5, sx: 2, glow: .23 }), (m, i, t) => {
    const u = (t * .36 + i * .618) % 1, e = i % 2 ? -1 : 1;
    m.position.set(3.07 - u * 9.2, .066 + Math.sin(i * 52.3 + t * 4) * .062, (.57 + 1.64 * u + .19 * Math.cos(i * 4.1)) * e);
    m.scale.setScalar(.24 + .86 * Math.sin(u * Math.PI));
  });
  const smoke = steam && copies(craft, 11, b => b.sph(.25,0,0,0,'#b8bdbd',{ seg: 7 }), (m, i, t) => {
    const u = (t * .48 + i / 11) % 1;
    m.position.set(-1.12 - 2.2 * u * u, 2.9 + u * 1.85, .13 * Math.sin(u * 7));
    m.scale.setScalar(.04 + 1.12 * Math.sin(Math.PI * u));
  });
  if (M.sheer[0] || M.sheer[1]) base.traverse(o => { if (o.isMesh) o.material = level; });
  return t => {
    base.position.x = x + k * 2.2 * Math.sin(.29 * t);
    base.rotation.y = -.21 + .085 * Math.sin(.36 * t);
    craft.position.y = .056 * Math.sin(t * 2.87);
    craft.rotation.set(.052 * Math.sin(2.1 * t), 0, .04 * Math.sin(1.75 * t));
    links.forEach((g, i) => { g.rotation.y = .34 * Math.sin(t * 6.4 - i * 1.2); });
    foam(t);
    if (smoke) smoke(t);
  };
}

// A tethered inspection vehicle. Both propellers, the pan/tilt camera and its claw have independent joints.
export function submersible(s, id, [x, y, z], [k, color]) {
  const sub = mount(s, x, y, z, k);
  part(sub, b => {
    b.sph(.89, 0, 0, 0, color, { sx: 1.58, sy: .88, seg: 20 });
    b.sph(.69, .93, .01, 0, '#245376', { seg: 16, metal: .5 });
    b.tor(.65, .064, 1.07, 0, 0, ivory, { ry: tau / 4, seg: 22 });
    for (const e of sides) {
      b.rod(.175, 2.12, -.08, .49, .76 * e, 'x', color, { seg: 10 });
      b.rod(.078, 2.45, 0, -.99, .66 * e, 'x', ivory);
      b.bar([1.18,-.99,.66 * e], [1.43,-.7,.66 * e], .078, ivory);
      for (const i of sides) b.bar([.7 * i, -.99, .66 * e], [.63 * i, -.28, .54 * e], .063, dark);
      b.rod(.21, .1, 0, 0, .87 * e, 'z', '#193541', {seg: 16});
      b.tor(.21,.035,0,0,.93*e,brass);
      b.rod(.09,.1,.76,.35,.82*e,'x','#92f7ff',glow);
      b.tor(.43, .092, -1.27, .06, .82 * e, dark, { ry: tau / 4 });
      b.bar([-.64,.25,.68*e],[-1.28,.06,.82*e],.108,dark);
    }
    b.cyl(.14, .21, .28, 0, .7, 0, ivory);
    b.sph(.116, 0, 1, 0, '#ff7151', glow);
  });
  const fans = sides.map(e => part(sub, b => series(4, (_, a) => b.bar([0,0,0], [0,.31*Math.cos(a),.31*Math.sin(a)], .063, brass)), -1.32, .06, e * .82));
  const claw = part(sub, b => {
    b.rod(.094, .94, .47, 0, 0, 'x', ivory);
    b.rod(.16, .28, .94, 0, 0, 'z', dark);
    b.rod(.143, .49, .4, 0, 0, 'x', color);
  }, .76, -.39, .7);
  const jaws = sides.map(e => part(claw, b => {
    b.bar([0,0,0], [.35, e * .2,0], .055, ivory);
    b.bar([.35,e*.2,0], [.56,e*.12,0], .044, brass);
  }, .93, 0, 0));
  const bubbles = copies(sub, 24, b => b.sph(.058,0,0,0,'#b1ebfa',{ glow: .37,seg: 6 }), (m, i, t) => {
    const u = (t * .48 + i * .413) % 1;
    m.position.set(-1.35 - u * 1.64, .18 + 3.36 * u * u, Math.sin(i + t) * .6);
    m.scale.setScalar(.2 + Math.sin(Math.PI * u));
  });
  return t => {
    sub.position.set(x + 1.5 * k * Math.sin(t * .49), y + .39 * k * Math.sin(t * 1.09), z + .6 * k * Math.sin(t * .58));
    sub.rotation.set(.083 * Math.sin(t), -.55 + .55 * Math.cos(t * .49), .095 * Math.cos(t));
    fans.forEach((p, i) => { p.rotation.x = sides[i] * t * 7; });
    claw.rotation.z = -.26 + .23 * Math.cos(1.55 * t);
    jaws.forEach((p, i) => { p.rotation.z = sides[i] * (.16 - .31 * Math.sin(t * 2.1)); });
    bubbles(t);
  };
}
