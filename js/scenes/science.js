// Working models in the classrooms and galleries. All motion uses the scene clock.
import * as THREE from 'three';
import { B } from '../kit.js';
import { mount, part, copies, series, smooth, tau, sides, brass, dark, ivory, metal, glow } from './rig.js';

export const SCIENCE = {
  body: {
    name: 'A wave of red cells',
    note: 'Follow the little red discs round the bend. They surge forward with each beat of the heart.',
    camera: [-5.7, 12.29, -5.3, 18.3, 5, 5, -.25]
  },
  school: {
    name: 'A volcano on the lab bench',
    note: 'Bubbles gather at the crater, then orange foam spills down the gullies into the tray.',
    camera: [-12.43, 8.67, -5, 6.9, 18, 12, -3.58]
  },
  library: {
    name: 'A clockwork star chart',
    note: 'Find the seven stars of the Big Dipper and watch them wheel around the centre of the chart.',
    camera: [27.5, 14.93, -7, 10.1, 10, 4, -5.96]
  },
  museum: {
    name: 'Wings in the workshop',
    note: 'Look above the triceratops. A pair of hinged wings folds and stretches on the hanging pterosaur model.',
    camera: [28.8, 21.12, -4.6, 13.5, 4, -5, -.8]
  },
  observatory: {
    name: 'The brass orrery',
    note: 'Watch the little moon circle the blue planet while the outer planets take their time.',
    camera: [-32.61, 25.07, -7, 16, -12, 8, -.65]
  }
};

const { sin, cos, PI, floor } = Math, H = PI / 2;
const frac = x => x - floor(x), circle = { rx: H, seg: 48, ...metal };
const curve = points => new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
const tube = (b, points, r, colour, opt = {}) => b.add(new THREE.TubeGeometry(curve(points), 4 * points.length, r, 8), colour, 0, 0, 0, opt);

// The prop batches become available between construction and the first tick. Reuse
// their actual placements and keep replacements local to this copy of the scene.
function atProps(scene, name, build) {
  let tick;
  return t => {
    if (!tick) {
      const meshes = scene.children.filter(m => m.isInstancedMesh && m.name === name);
      const bases = [];
      for (const mesh of meshes) {
        for (let i = 0; i < mesh.count; i++) {
          const base = new THREE.Matrix4();
          mesh.getMatrixAt(i, base);
          bases.push(base);
        }
      }
      if (!bases.length) return;
      tick = build(meshes, bases);
    }
    tick(t);
  };
}

function heart(scene) {
  const stage = mount(scene, -6.74, 8.04, -5.4);
  const artery = curve([[.45, 4.25, .6], [.42, 6, .25], [1.35, 7.12, .28],
    [3.38, 7.05, .6], [4.67, 5.86, .8], [4.95, 4.48, .86], [4.38, 2.45, .92],
    [4.9, 1.16, .95], [5.92, .63, .93], [6.9, .53, .9]]);
  // An open half pipe lets the viewer see the cells without transparent sorting.
  const path = series(65, i => {
    const u = i / 64, p = artery.getPointAt(u), v = artery.getTangentAt(u);
    return { p, u, n: new THREE.Vector3(-v.y, v.x, 0).normalize() };
  });
  const point = ({ p, n }, angle, radius) => [
    p.x + radius * cos(angle) * n.x, p.y + radius * cos(angle) * n.y, p.z - radius * sin(angle)
  ];
  part(stage, b => {
    const strip = (r, colour, outward) => {
      const xyz = [];
      for (let i = 1; i < path.length; i++) for (let j = 0; j < 12; j++) {
        const a = j * PI / 12, c = (j + 1) * PI / 12, p = path[i - 1], q = path[i];
        const A = point(p, a, r), B = point(q, a, r), C = point(q, c, r), D = point(p, c, r);
        xyz.push(...(outward ? [...A, ...B, ...C, ...C, ...D, ...A] : [...C, ...B, ...A, ...A, ...D, ...C]));
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
      g.computeVertexNormals();
      b.add(g, colour);
    };
    strip(.75, '#b42c44', true);
    strip(.64, '#90223d', false);
    for (const a of [0, PI]) tube(b, path.map(p => point(p, a, .695)), .078, '#fa846f');
    tube(b, path.slice(0, 9).map(({ p }) => p.toArray()), .75, '#b42c44');
    for (const { p, n, u } of path) {
      if (u < .125 || (u < .97 && Math.round(u * 64) % 8)) continue;
      b.tor(.69, .082, p.x, p.y, p.z, u <= .125 || u > .97 ? '#c72e43' : '#f4776c',
        { rx: H, order: 'ZXY', rz: Math.atan2(n.y, n.x), seg: 22 });
    }
  });
  const p = new THREE.Vector3(), tangent = new THREE.Vector3();
  const cells = copies(stage, 26, b => {
    b.lathe([[0, -.024], [.096, -.038], [.158, -.062], [.213, -.057], [.244, -.026],
      [.25, 0], [.244, .026], [.213, .057], [.158, .062], [.096, .038], [0, .024]], 0, 0, 0, '#ff3529', { seg: 16, glow: .12 });
  }, (m, i, t) => {
    const u = frac((i + .19 * sin(18 * i)) / 26 + t);
    artery.getPointAt(u, p);
    artery.getTangentAt(u, tangent);
    const r = (i % 2 ? .27 : -.27) + .075 * cos(i + u * 15);
    m.position.set(p.x - tangent.y * r, p.y + tangent.x * r, p.z + .08 + .15 * sin(i * 42 + u * 16));
    m.rotation.set(.85 + .75 * sin(i * 4 + u * 8), i, Math.atan2(tangent.y, tangent.x) + 1.6 * sin(i + u * 10));
    m.scale.setScalar((.89 + .12 * cos(i * 5)) * smooth((1 - u) * 28) + .001);
  });
  const beat = atProps(scene, 'bdHeart', ([heart], [base]) => {
    const pivot = new THREE.Matrix4().makeTranslation(0, -3.25, 0), mat = new THREE.Matrix4();
    const scale = new THREE.Vector3(), b = new B(), red = '#d23443', blue = '#485baa';
    b.sph(2.2, 0, 2.6, 0, red, { sx: .95, sy: 1.15, seg: 30 });
    for (const s of sides) {
      b.sph(1.43, s * 1.39, 3.86, -.24, s < 0 ? '#b83851' : '#c02b40', { seg: 22 });
      b.sph(.68, s * 2.14, 3.35, -.02, '#a9334a', { seg: 16, sx: .81, sy: 1.13 });
    }
    const pipe = (pts, r, colour, rim) => {
      tube(b, pts, r, colour);
      const p = pts.at(-1), v = new THREE.Vector3(...p).sub(new THREE.Vector3(...pts.at(-2))).normalize();
      const rot = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), v));
      b.tor(r * .954, .069, ...p, rim, { rx: rot.x, ry: rot.y, rz: rot.z, seg: 24 });
      b.add(new THREE.CircleGeometry(r, 24), '#5a2042', ...p, { rx: rot.x, ry: rot.y, rz: rot.z });
    };
    pipe([[-1.77, 4.07, .16], [-2.04, 5.84, .43], [-2.68, 6.66, .64]], .471, blue, '#7f8bdc');
    pipe([[-1.33, 3.99, -.46], [-1.59, 5.72, -.23], [-1.51, 6.92, -.08]], .333, '#5467ac', '#8994d8');
    pipe([[-.94, 4.09, .29], [-.65, 5.24, .69], [-.31, 6.61, .65]], .32, red, '#e97169');
    pipe([[-1, 4.37, .1], [-2.86, 4.91, .44], [-3.61, 4.73, .62]], .328, blue, '#7684d2');
    pipe([[1.21, 4.36, .12], [2.41, 4.96, .29], [3.38, 5.04, .72]], .342, blue, '#7880c2');
    // Keep fine surface vessels tangent to the ventricle as it contracts.
    const vein = (coords, r, hue) => {
      const points = coords.map(([x, y]) => [x, y, 2.2 * Math.sqrt(Math.max(.04, 1 - (x / 2.09) ** 2 - ((y - 2.6) / 2.53) ** 2))]);
      tube(b, points, r, hue);
      for (const p of [points[0], points.at(-1)]) b.sph(r, ...p, hue);
    };
    vein([[-.96, 4.62], [-.34, 4.28], [.05, 3.33], [.68, 2.63], [.64, 1.46], [.33, .71]], .088, '#842047');
    vein([[-1.18, 4.57], [-.54, 4.2], [-.17, 3.26], [.44, 2.57], [.41, 1.4], [.32, 1.32]], .067, '#654c9e');
    vein([[-.48, 4.13], [-1.04, 3.87], [-1.56, 3.61], [-1.7, 3.34]], .055, '#764889');
    vein([[-.16, 3.27], [-.76, 3.15], [-1.16, 2.64], [-1.69, 2.53]], .047, '#a22943');
    vein([[.68, 2.64], [1.01, 2.59], [1.49, 2.29], [1.63, 1.94]], .053, '#892145');
    vein([[.49, 2.51], [.05, 2.03], [-.5, 1.85], [-.97, 1.14]], .043, '#714286');
    heart.geometry = b.geo();
    return phase => {
      const q = Math.exp(-65 * (phase - .26) ** 2) + .27 * Math.exp(-135 * (phase - .5) ** 2);
      scale.set(1 - .091 * q, 1 - .076 * q, 1 - .09 * q);
      mat.makeTranslation(0, 3.25, 0).scale(scale).multiply(pivot).premultiply(base);
      heart.setMatrixAt(0, mat);
      heart.instanceMatrix.needsUpdate = true;
    };
  });
  return t => {
    const time = t * 1.22;
    beat(frac(time));
    cells(.16 * (time - .8 * sin(tau * (time + .24)) / tau));
  };
}

function volcano(scene) {
  return atProps(scene, 'elVolc', (meshes, bases) => {
    const b = new B(), red = '#e64022', foam = '#ffae35';
    b.box(2.5, .1, 1.7, 0, .9, 0, '#9d4c2b');
    for (const s of sides) {
      b.box(.095, .9, 1.45, s, 0, 0, '#754126');
      b.box(.08, .11, 1.66, s * 1.2, 1.01, 0, '#286283');
      b.box(2.35, .11, .065, 0, 1.01, s * .8, '#337b9f');
    }
    b.box(2.44, .045, 1.65, 0, 1, 0, '#57a0b7');
    b.sph(.86, 0, 1.06, 0, '#739441', { seg: 18, sy: .12, sz: .9, sx: 1.16 });
    b.lathe([[.78, 1.07], [.66, 1.21], [.44, 1.49], [.29, 1.95], [.21, 2.08],
      [.137, 2.05], [.12, 1.85]], 0, 0, 0, '#96543b', { seg: 20 });
    series(25, (i, a) => {
      const wall = [.13, .2, .15, .16][i % 4], hue = ['#7d4634', '#66392d', '#985d48', '#aa6d39'][i % 4];
      const x = sin(a), z = cos(a);
      b.sph(wall, .47 * x, 1.37 + .08 * sin(a * 4), .47 * z, hue, { seg: 6, sy: 2.45, rx: -.53, ry: a, order: 'YXZ' });
      b.rock(.115, x * .26, 1.89 + .08 * sin(i), z * .26, hue);
      b.rock(.079, x * .22, 2.012 + .032 * sin(i), z * .22, '#87352a');
      b.rock(.061, x * .71, 1.14, z * .71, '#5e493a');
    });
    series(7, (i, a) => {
      const x = sin(a), z = cos(a), w = .71 + .053 * sin(i);
      tube(b, [[.13 * x, 2.05, .13 * z], [.25 * x, 2.065, .25 * z], [.35 * x, 1.83, .35 * z],
        [.48 * x + .04, 1.63, .48 * z], [.59 * x, 1.43, .59 * z], [w * x, 1.164, w * z]], i % 2 ? .045 : .066, red, { glow: .23 });
      b.sph(.13, w * x, 1.137, w * z, red, { sy: .35, sz: .8 });
    });
    // The tiny pines and cottages give this table-top landscape a visible scale.
    for (const s of sides) {
      series(6, i => {
        const x = (.86 + .085 * sin(36 * i)) * s, z = (i - 3) * .145;
        b.cyl(.014, .014, .16, x, 1.06, z, '#503429');
        b.cyl(0, .086, .24 + .07 * sin(i * 5), x, 1.14, z, i % 2 ? '#186954' : '#328056');
      });
      const x = s * .82;
      b.box(.23, .13, .17, x, 1.06, .53, ivory);
      for (const h of sides) b.box(.17, .03, .207, x + .062 * h, 1.21, .53, '#b33625', { rz: -.62 * h });
      b.box(.05, .09, .012, x, 1.06, .617, dark);
      b.box(.043, .047, .013, x - .067, 1.1, .617, '#fbba47', glow);
    }
    b.tor(.18, .056, 0, 2.054, 0, red, circle);
    const geo = b.geo();
    for (const mesh of meshes) mesh.geometry = geo;
    const labs = bases.map(m => new THREE.Vector3().setFromMatrixPosition(m));
    const cloud = (n, colour, factor, pose) => copies(scene, labs.length * n,
      q => q.sph(1, 0, 0, 0, colour, { seg: 7, glow: factor }),
      (node, i, t) => {
        const j = floor(i / n), u = frac((t + j * 1.71) / 4.7);
        pose(node, i % n, u);
        node.position.add(labs[j]);
      });
    const swell = cloud(12, '#ff7820', .38, (m, i, u) => {
      const a = i * 2.4 + u * tau, w = smooth(u * 4) * smooth((.75 - u) * 4);
      const h = (.09 + .47 * w) * (.74 + .26 * cos(i * 32 + tau * 6 * u));
      const d = i < 3 ? 0 : .138;
      m.position.set(d * cos(a), 2.025 + h * .44, d * sin(a));
      m.scale.set(.117, h + .028, .117);
    });
    const jets = cloud(38, foam, .42, (m, i, u) => {
      const v = frac(u - .064 - .011 * i) * 3.8, a = i * 2.4;
      const r = v * (.27 + .44 * (.5 + .5 * sin(i * 83)));
      const h = 2.09 + 4 * v * (1 - v) * (.27 + .96 * sin(i * .49) ** 2) - .45 * v;
      const s = (.042 + .03 * sin(i * 77)) * smooth(v * 12) * smooth((1 - v) * 6) + .001;
      m.position.set(r * cos(a), v > 1 ? 2 : h, r * sin(a));
      m.scale.set(s, s * (1 + Math.abs(v - .5) * 2), s);
    });
    const runs = cloud(28, '#ffbd58', .17, (m, i, u) => {
      const a = (i % 7) * tau / 7, v = frac(u * 4 + .25 * floor(i / 7) + i * .017);
      const r = .266 + .482 * v, h = 2.084 - .87 * v ** 1.18;
      const s = .057 * smooth(v * 12) * smooth((1 - v) * 6) * (.28 + .84 * smooth((.85 - u) * 4) * smooth(u * 4)) + .001;
      m.position.set(r * sin(a) + .016, h, r * cos(a));
      m.scale.set(s, s * 1.8, s);
      m.rotation.set(-.51, a, 0, 'YXZ');
    });
    return t => { swell(t); jets(t); runs(t); };
  });
}

function atlas(scene) {
  const stage = mount(scene, 27.5, 14.94, -6.86);
  const gold = '#f1b859', ink = '#163858', sky = '#55b6cf';
  part(stage, b => {
    b.box(4.5, .15, .81, 0, -2.5, 0, '#59291b');
    b.box(4.14, .12, .74, 0, -2.36, 0, brass, metal);
    for (const s of sides) {
      b.bar([s * .5, -1.9, 0], [1.73 * s, -2.27, 0], .115, '#65341d');
      b.cyl(.093, .16, 2.26, 2 * s, -2.26, 0, '#763f29');
      for (const y of [-2.26, -2.14, -.28, -.17, 0]) b.cyl(.163, .163, .075, s * 2, y, 0, brass, metal);
      b.sph(.15, s * 2, 0, .16, brass, metal);
    }
    b.rod(2.06, .23, 0, 0, -.13, 'z', '#64321e', { seg: 96 });
    b.rod(1.95, .042, 0, 0, 0, 'z', ink, { seg: 96 });
    for (const [r, w] of [[2.03, .04], [1.93, .029], [1.73, .02]]) b.tor(r, w, 0, 0, .04, gold, { seg: 96, ...metal });
    series(144, (i, a) => {
      const r = i % 12 ? (i % 3 ? 1.87 : 1.81) : 1.75;
      b.bar([cos(a) * r, sin(a) * r, .038], [cos(a) * 1.917, sin(a) * 1.917, .038], i % 12 ? .009 : .021, gold, metal);
    });
    for (const r of [.49, .99, 1.46]) b.tor(r, .006, 0, 0, .035, '#338099', { seg: 72 });
    series(12, (_, a) => b.bar([0, 0, .036], [1.72 * sin(a), 1.72 * cos(a), .036], .005, '#35718a'));
    b.sph(.09, 0, 0, .19, gold, metal);
    b.sph(.051, 0, 0, .249, ivory, glow);
  });
  const constellations = [
    [[.34, .27], [.6, .35], [.76, .55], [.91, .78], [1.26, .69], [1.36, 1.01], [.947, 1.22], [.91, .78]],
    [[-.93, .91], [-.72, .64], [-.52, .9], [-.35, .59], [-.06, .81]],
    [[-1.42, -.14], [-1.22, -.46], [-.914, -.56], [-1.1, -.93], [-.76, -1.2], [-.58, -.83], [-.914, -.56], [-.66, -.189]],
    [[.024, -1.53], [.38, -1.22], [.47, -.845], [.8, -.92], [.87, -.57], [.54, -.37], [.47, -.845], [.274, -.69]],
    [[.96, -.2], [1.29, .097], [1.54, -.084]]
  ];
  const stars = part(stage, b => {
    series(245, i => {
      const a = i * 2.399963, r = 1.69 * Math.sqrt((i + 1) / 246);
      b.sph(.006 + (i % 5) * .002, r * sin(a), r * cos(a), .057, i % 2 ? ivory : sky, { glow: .95, seg: 4 });
    });
    for (const field of constellations) field.forEach(([x, y], i) => {
      const hue = field === constellations[0] ? gold : '#c5f3ff';
      if (i) b.bar([...field[i - 1], .068], [x, y, .068], .011, hue, { glow: .6 });
      b.sph(.035, x, y, .083, hue, glow);
      if (!(i % 3)) {
        b.sph(.089, x, y, .09, hue, { ...glow, sx: .15, sz: .22 });
        b.sph(.066, x, y, .09, hue, { ...glow, sy: .15, sz: .22 });
      }
    });
  });
  const hand = part(stage, b => {
    b.bar([0, 0, 0], [1.55, 0, 0], .021, gold, metal);
    b.rod(.065, .18, 1.6, 0, 0, 'x', gold, { r2: 0, ...metal });
    b.tor(.112, .02, -.25, 0, 0, brass, metal);
    b.rod(.033, .16, -.077, 0, 0, 'x', brass, metal);
  }, 0, 0, .16);
  const comet = copies(stage, 24, b => b.sph(.042, 0, 0, 0, '#a7ecff', glow), (m, i, t) => {
    const u = frac(t * .17 - i * .0029) * 4.3;
    m.position.set(1.47 - u * 2.36, .34 + .5 * u - 1.97 * u * u, .118);
    m.scale.setScalar(.0001 + (1 - i / 24) * smooth(u * 10) * smooth((1 - u) * 8));
    if (u > 1) m.position.set(0, 0, 0);
  });
  return t => { stars.rotation.z = .136 * t; hand.rotation.z = -.37 * t; comet(t); };
}

function orrery(scene) {
  return atProps(scene, 'obPlan', ([mesh], [base]) => {
    const stage = mount(scene, 0, 0, 0);
    base.decompose(stage.position, stage.quaternion, stage.scale);
    const gold = '#f9bc56', copper = '#a05526', blue = '#18435c';
    const b = new B();
    b.lathe([[.95, 0], [.98, .09], [.86, .13], [.83, .27], [.66, .35], [.51, .38], [.35, .56],
      [.285, .85], [.27, 1.28], [.46, 1.38], [.48, 1.47], [.16, 1.55], [.12, 3]], 0, 0, 0, blue, { seg: 48, ...metal });
    for (const [r, y] of [[.93, .085], [.83, .25], [.4, .55], [.31, .75], [.32, 1.28], [.47, 1.44]]) {
      b.tor(r, .044, 0, y, 0, gold, circle);
    }
    series(12, (i, a) => {
      b.bar([.79 * sin(a), .25, .79 * cos(a)], [.23 * sin(a), 1.33, .23 * cos(a)], .025, brass, metal);
      b.sph(.058, .845 * sin(a), .17, .845 * cos(a), ivory, metal);
    });
    const orbits = [
      [1.1, .113, '#a0a5b1', 1.32], [1.58, .159, '#fab960', .95], [2.2, .213, '#197dbb', .62],
      [2.83, .15, '#c84020', .46], [3.52, .384, '#c6884e', .32], [4.67, .342, '#d7bb79', .215]
    ];
    const arms = orbits.map(([r, size, colour], i) => {
      const y = 2.64 + i * .094, h = 2.31 - i * .145;
      b.tor(r, .013, 0, 2.4, 0, i % 2 ? copper : brass, { ...circle, seg: 88 });
      return part(stage, q => {
        q.cyl(.256, .25, .113, 0, h - .056, 0, i % 2 ? gold : copper, { seg: 24, ...metal });
        series(20, (_, a) => q.box(.025, .09, .046, .255 * sin(a), h - .046, .255 * cos(a), gold, { ry: a, ...metal }));
        q.bar([0, h, 0], [r, h, 0], .027, brass, metal);
        q.bar([r, h, 0], [r, y, 0], .02, gold, metal);
        q.sph(.06, r, h, 0, brass, metal);
        q.cyl(.064, .034, .13, r, y - size - .14, 0, copper, metal);
        q.sph(size, r, y, 0, colour, { seg: 22 });
        if (i === 2) {
          for (const [a, lat, sx] of [[1.14, -.34, .8], [1.29, .16, 1.1], [3.5, .41, 1.18], [4.05, -.13, 1], [4.45, -.52, .75]]) {
            q.sph(.079, r + .185 * sin(a) * cos(lat), y + .17 * sin(lat), .185 * cos(a) * cos(lat), '#71b64a', { sx, ry: a, sz: .52 });
          }
          q.sph(.089, r, y + size - .018, 0, ivory, { sy: .39 });
        }
        if (i === 4) {
          for (const [lat, width, tint] of [[.7, .05, '#e1be98'], [.34, .041, '#ae572c'], [0, .052, '#f4d0a6'], [-.31, .045, '#ae572c'], [-.62, .04, '#eac799']]) {
            q.tor(Math.sqrt(1 - lat * lat) * size - width * .81, width, r, y + lat * size, 0, tint, { rx: H, seg: 30 });
          }
          q.sph(.074, r, y - .11, .355, '#d06c41', { sy: .66, sz: .31 });
        }
        if (i === 5) {
          for (const [radius, w, c] of [[.455, .038, copper], [.515, .035, ivory], [.579, .017, brass]]) {
            q.tor(radius, w, r, y, 0, c, { rx: H, rz: -.39, order: 'ZXY', seg: 44, ...metal });
          }
        }
      });
    });
    mesh.geometry = b.geo();
    const moon = part(arms[2], q => {
      q.bar([0, -.22, 0], [.35, -.22, 0], .011, brass, metal);
      q.bar([.35, -.22, 0], [.35, .093, 0], .009, brass, metal);
      q.sph(.069, .35, .093, 0, ivory, { seg: 12, glow: .39 });
    }, 2.2, 2.828, 0);
    const sun = part(stage, q => {
      q.sph(.7, 0, 0, 0, '#ffb338', { seg: 32, glow: .97 });
      series(32, (i, a) => {
        const d = i % 2 ? .77 : .86;
        q.bar([.68 * sin(a), .68 * cos(a), 0], [d * sin(a), d * cos(a), 0], .024, '#ffac19', glow);
      });
      q.tor(.743, .016, 0, 0, 0, '#ffaf14', { ...glow, seg: 60 });
    }, 0, 2.92, 0);
    return t => {
      arms.forEach((m, i) => { m.rotation.y = t * orbits[i][3] + i * 2.23; });
      moon.rotation.y = t * 2.91;
      sun.rotation.z = -.35 * t;
    };
  });
}

export function buildScience(scene, id) {
  if (id === 'body') return heart(scene);
  if (id === 'school') return volcano(scene);
  if (id === 'library') return atlas(scene);
  if (id === 'observatory') return orrery(scene);
  if (id === 'museum') return wings(scene);
}

// The spars, scalloped fabric panels and tip battens share each hinge, so the
// fabric cannot lag behind the frame as the outer wing folds on the upstroke.
function wingPanel(b, ribs, side, tint) {
  const panel = new THREE.BufferGeometry(), xyz = [], faces = [];
  const count = 6;
  for (let j = 0; j < ribs.length; j++) {
    const [x, y, z, chord] = ribs[j];
    for (let k = 0; k <= count; k++) {
      const t = k / count;
      xyz.push(side * (x - .1 * chord * t), y + chord * (.094 * sin(PI * t) - .185 * t), z - chord * t);
      if (j && k) {
        const c = j * (count + 1) + k, a = c - count - 2;
        faces.push(a, c, a + 1, a, c - 1, c);
      }
    }
  }
  panel.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  panel.setIndex(faces);
  panel.computeVertexNormals();
  b.add(panel, tint, 0, 0, 0, { glow: .105 });
  panel.setIndex(faces.reverse());
  panel.computeVertexNormals();
  b.add(panel, tint, 0, 0, 0, { glow: .105 });
  const point = i => xyz.slice(3 * i, 3 * i + 3);
  for (let i = 0; i < ribs.length; i++) {
    const t = (count + 1) * i, p = point(t);
    if (i) {
      b.bar(point(t - count - 1), p, .072 - i * .005, brass, metal);
      b.bar(point(t - 1), point(t + count), .025, '#693628');
    }
    for (let k = 0; k < count; k++) b.bar(point(t + k), point(t + k + 1), .019, '#eab467', metal);
    b.sph(.085 - i * .004, ...p, ivory, metal);
  }
}

function wings(scene) {
  const crane = mount(scene, 28.7, 21.87, -4.44);
  crane.rotation.y = .48;
  const teal = '#27746c', leather = '#a64126', tan = '#e18834';
  part(crane, b => {
    b.box(1.02, .19, 1.77, 0, 1.85, 0, dark, metal);
    b.box(.75, .127, 1.71, 0, 1.73, 0, brass, metal);
    for (const z of [-.61, .65]) {
      b.rod(.065, 1.41, 0, 1.08, z, 'y', dark, metal);
      b.cyl(.156, .084, .39, 0, 1.36, z, brass, metal);
      for (const s of sides) b.bar([0, 1.69, z], [s * .28, .17, z], .016, brass, metal);
    }
    b.sph(.437, 0, -.085, -.16, teal, { sx: 1, sz: 2.82, seg: 18 });
    b.sph(.35, 0, -.26, -.06, '#e8b968', { sz: 2.97, seg: 16 });
    series(8, i => {
      const z = i * .208 - .87, d = Math.sqrt(1 - ((z + .16) / 1.25) ** 2);
      b.tor(.449 * d, .021, 0, -.085, z, i % 2 ? '#744323' : brass, { seg: 24, ...metal });
    });
    b.rod(.195, 1.15, 0, .068, .42, 'x', '#723928', metal);
    tube(b, [[0, .05, .67], [0, .15, .95], [0, .55, 1.09], [0, .69, 1.25]], .19, teal);
    b.rod(.221, .15, 0, .442, 1.06, 'y', brass, metal);
    for (const s of sides) {
      const thigh = [s * .34, -.22, -.82], heel = [s * .59, -.35, -1.32];
      b.sph(.12, ...thigh, brass, metal);
      b.bar(thigh, heel, .076, '#ae6125');
      b.sph(.084, ...heel, brass, metal);
      for (const d of [-1, 0, 1]) b.bar(heel, [s * .6 + .091 * d, -.4, -1.61], .025, ivory);
    }
  });
  const head = part(crane, b => {
    b.sph(.328, 0, .01, 0, teal, { sz: 1.32, seg: 16 });
    b.sph(.27, 0, -.082, .168, '#ecc36e', { sz: 1.24, seg: 16 });
    b.rod(.238, 1.35, 0, -.04, .91, 'z', tan, { r2: .012, seg: 12 });
    tube(b, [[0, .18, .16], [0, .13, .52], [0, -.035, 1.56]], .029, brass, metal);
    // A long red crest above the neck gives the silhouette its distinctive point.
    b.cyl(.013, .264, 1.1, 0, .375, -.53, leather, { rx: -1.018, mid: true, sx: .51 });
    for (const s of sides) {
      b.sph(.124, .258 * s, .071, .123, ivory, { seg: 12 });
      b.sph(.083, .32 * s, .081, .179, '#13283b', { seg: 12 });
      b.sph(.023, .363 * s, .117, .235, ivory, glow);
      b.bar([s * .207, .017, .32], [s * .014, -.052, 1.565], .02, '#763724');
    }
  }, 0, .71, 1.28);
  const pinions = sides.map(s => {
    const arm = part(crane, b => {
      wingPanel(b, [[0, 0, 0, 1.38], [.41, .083, -.148, 1.25], [.87, .082, -.191, 1.074],
        [1.207, .093, -.068, 1.08], [1.526, .103, .134, 1.16], [1.84, .096, .34, 1.197]], s, leather);
      b.rod(.16, .64, 0, 0, -.1, 'z', brass, metal);
      b.rod(.096, .697, 0, 0, -.1, 'z', teal, metal);
      b.sph(.14, s * .87, .082, -.191, ivory, metal);
      b.rod(.11, .38, 1.84 * s, .096, .34, 'z', ivory, metal);
      for (const d of [-1, 0, 1]) b.bar([s * 1.84, .096, .47], [s * 1.84 + .087 * d, .154, .661], .023, brass, metal);
    }, s * .498, .068, .42);
    const tip = part(arm, b => {
      wingPanel(b, [[0, 0, 0, 1.197], [.31, .035, .031, 1.14], [.67, .065, -.011, .923],
        [1.14, .05, -.13, .802], [1.58, .015, -.24, .592], [2, -.016, -.481, .421],
        [2.41, -.096, -.748, .19], [2.736, -.15, -.96, .047]], s, '#d87227');
    }, s * 1.84, .096, .34);
    return { s, arm, tip };
  });
  return t => {
    const phase = t * 2.47 + .56 * sin(t * .71);
    for (const { arm, tip, s } of pinions) {
      arm.rotation.z = s * (.062 + .239 * sin(phase));
      tip.rotation.z = s * (-.173 + .161 * sin(phase - 1.08));
      tip.rotation.y = s * (.08 + .328 * (1 + sin(phase - .86)));
    }
    head.rotation.y = .28 * sin(t * 1.25);
    head.rotation.x = .064 + .093 * cos(phase - .64);
  };
}
