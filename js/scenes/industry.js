// A second visit to each workshop. The motion of every linked part comes
// from the same clock, including the moving thread, radar returns and chips.
import { mount, part, series, copies, tau, sides, brass, dark, ivory, metal, glow, smooth } from './rig.js';

const { sin, cos, PI, atan2, max } = Math, H = PI / 2;
const steelGrey = '#a4b9c9', red = '#d5352e', blue = '#25759e', yellow = '#f9ba2e';
const mint = '#52f3bf', ink = '#14232a', teal = '#177e79', wood = '#975b35';

export const INDUSTRY = {
  robot: { name: "A robot finds its voice",
    note: "The little robot waves, blinks and answers the microphone. Watch the coloured bars follow its jaw.",
    camera: [4.2, 2.1, -3.9, 10.7, -13, 9, -2.36], build: robot },
  carworks: { name: "Wind over the bonnet",
    note: "The fan spins up. Follow the bright tracers as the air rises over the roof and curls down behind the car.",
    camera: [-35.55, 11.24, -4.4, 24.7, 23, 7, -1.1], build: carworks },
  steel: { name: "A ribbon of steel",
    note: "A heavy coil turns on the mandrel. Two pinch rolls draw the strip through the straightener.",
    camera: [70.86, 2.96, -3.25, 16.8, -23, 10, -1.65], build: steel },
  recycle: { name: "A patch for Teddy",
    note: "The needle stitches a patch for the bear. Its paw goes up each time the wheel stops.",
    camera: [12.93, 8.12, -0.64, 8.92, 12, 12, 0.21], build: recycle },
  shipyard: { name: "Three strands into one",
    note: "Follow the three coloured strands through the turning guide to the finished rope on the drum.",
    camera: [2.25, -16.37, -5.7, 14.6, 12, 10, -3.6], build: shipyard },
  mine: { name: "Into the gold seam",
    note: "The carriage feeds a spinning drill into the gold seam. Rock chips fall only while the bit touches the wall.",
    camera: [-29.5, -52.16, -4.65, 14.9, -9, 9, -3.27], build: mine },
  airport: { name: "The approach display",
    note: "Each pass of the radar beam lights up the aircraft on the approach display in front of the controllers.",
    camera: [132.73, 7.07, -1.49, 11.15, 10, 7, -0.73], build: airport },
  firehouse: { name: "Hose drying day",
    note: "The brass coupling drops as the reel pays out the hose. It rises again as the crew winds it back in.",
    camera: [39.9, 2.91, -5.9, 15.8, 8, 8, -2.7], build: firehouse },
};

function base(scene, id, x, y, z) {
  const g = mount(scene, x, y, z);
  g.name = 'Workshop ' + id;
  return g;
}

function wheel(b, r, color, spokes = 8) {
  b.tor(r, .078 * r, 0, 0, 0, color, { ...metal, seg: 30 });
  b.rod(.24 * r, .31 * r, 0, 0, 0, 'z', dark, metal);
  series(spokes, (_, a) => b.bar([0, 0, 0], [r * cos(a), r * sin(a), 0], .046 * r, color, metal));
  b.rod(.119 * r, .42 * r, 0, 0, 0, 'z', brass, metal);
}

function bench(b, w, top, color) {
  b.box(w, .14, 1.21, 0, top - .14, 0, color);
  for (const e of sides) for (const s of sides) {
    b.box(.109, top - .14, .109, e * (w / 2 - .18), 0, .48 * s, dark);
    b.box(.187, .063, .187, e * (w / 2 - .18), 0, .48 * s, steelGrey);
  }
  b.box(w - .28, .064, 1.02, 0, .25, 0, color);
}

function robot(scene) {
  const g = base(scene, 'robot', 4.2, .24, -3.9);
  part(g, b => {
    b.cyl(1.05, 1.12, .17, 0, 0, 0, dark, { seg: 24 });
    b.cyl(1.04, 1.04, .054, 0, .17, 0, yellow, { seg: 24 });
    for (const e of sides) {
      b.box(.39, .215, .64, .29 * e, .224, .104, blue);
      b.cyl(.156, .169, .407, .29 * e, .43, 0, steelGrey, metal);
      b.rod(.194, .101, .29 * e, .585, .149, 'z', dark);
    }
    b.box(1.09, .827, .81, 0, .746, 0, blue);
    b.box(.913, .636, .07, 0, .855, .412, ink);
    b.cyl(.182, .21, .237, 0, 1.57, 0, steelGrey, metal);
    b.bar([-.53, 1.42, 0], [-.72, .923, .23], .108, steelGrey);
    b.sph(.168, -.72, .91, .23, yellow);
    b.cyl(.308, .354, .081, -1.11, 0, .67, dark);
    b.cyl(.036, .052, 1.76, -1.11, .069, .67, steelGrey, metal);
    b.bar([-1.11, 1.76, .67], [-.61, 2.12, .76], .039, dark);
    b.sph(.136, -.61, 2.12, .76, steelGrey, { ...metal, sx: 1.38 });
    for (let j = 0; j < 4; j++) b.rod(.015, .212, -.61, 2.055 + .045 * j, .881, 'x', ink);
  });
  const head = mount(g, 0, 1.808, 0);
  part(head, b => {
    b.box(1.32, .91, .94, 0, 0, 0, '#ff982b');
    b.box(1.154, .469, .09, 0, .346, .47, ink);
    b.box(.693, .219, .06, 0, .05, .467, ink);
    for (const e of sides) b.rod(.177, .105, .69 * e, .52, 0, 'x', dark, metal);
    b.cyl(.03, .065, .403, 0, .897, 0, steelGrey);
    b.sph(.115, 0, 1.304, 0, '#ff6551', glow);
  });
  const eyes = part(head, b => {
    for (const e of sides) {
      b.sph(.125, .266 * e, 0, 0, '#83faff', { ...glow, sz: .32 });
      b.sph(.053, .266 * e - .03, -.01, .04, ink, { sz: .35 });
    }
  }, 0, .571, .519);
  const jaw = part(head, b => b.box(.676, .149, .133, 0, 0, 0, ivory), 0, .043, .511);
  const arm = part(g, b => {
    b.bar([0, 0, 0], [.406, -.116, .153], .108, steelGrey);
    b.sph(.139, .405, -.117, .153, dark);
    b.bar([.406, -.116, .153], [.597, .386, .29], .094, steelGrey);
    b.sph(.158, .597, .386, .29, yellow);
    for (let j = -1; j <= 1; j++) b.bar([.597, .43, .29], [.597 + .148 * j, .669 - .052 * Math.abs(j), .29], .043, yellow);
  }, .527, 1.427, 0);
  const bars = series(7, i => part(g, b => b.box(.072, .481, .038, 0, 0, 0, i < 4 ? mint : yellow, glow), (i - 3) * .112, .933, .465));
  return t => {
    const talk = max(0, sin(t * 1.56)), syllable = talk * (.5 + .5 * sin(19 * t));
    jaw.position.y = .056 - .174 * syllable;
    head.rotation.set(.084 * sin(t * 3.12), -.21 + .26 * sin(t), -.084 * cos(t * 2.1));
    eyes.scale.y = 1 - .932 * max(0, cos(2.21 * t)) ** 75;
    arm.rotation.z = .24 + .38 * sin(t * 5.41);
    bars.forEach((m, i) => m.scale.y = .065 + talk * (.47 + .44 * sin(t * 15 + i)));
  };
}

function carworks(scene) {
  const g = base(scene, 'carworks', -42.97, 8.9, -4.4);
  part(g, b => {
    for (const r of [2.41, 2.54]) b.tor(r, .074, 0, 2.8, 0, r > 2.5 ? yellow : dark, { ry: H, seg: 36 });
    for (const e of sides) b.box(.52, 1.01, .41, -.415, 0, e * 1.58, dark);
  });
  const fan = part(g, b => {
    series(9, (_, a) => {
      b.sph(.365, 0, cos(a) * 1.31, sin(a) * 1.31, blue, { sx: .465, sy: 2.87, rx: a, ...metal });
      b.box(.121, .18, .42, .047, cos(a) * 2.149 - .09, sin(a) * 2.149, yellow, { rx: a });
    });
    b.rod(.49, .44, .06, 0, 0, 'x', dark, { seg: 18 });
    b.sph(.346, .338, 0, 0, red);
  }, .205, 2.8, 0);
  // Interpolate the exact polyline samples already laid over the prototype.
  const markers = copies(g, 42, b => b.sph(.059, 0, 0, 0, '#73eeff', { sx: 4.57, ...glow }), (m, i, t) => {
    const row = i % 7, d = (t * 6.7 + 1.73 * sin(t) + row * .54 + Math.floor(i / 7) * 3.90) % 23.4;
    const k = Math.floor(d / 1.8), f = d / 1.8 - k;
    const h = 1.9 - .24 * row, start = 1 + .34 * row;
    const left = h * max(0, 1 - Math.abs(11 - k * 1.8) / 4);
    const right = h * max(0, 1 - Math.abs(11 - (k + 1) * 1.8) / 4);
    m.position.set(.97 + d, start + left + f * (right - left), row % 2 * .4 + .041);
    m.rotation.z = atan2(right - left, 1.8);
  });
  return t => { fan.rotation.x = 6.7 * t + 1.73 * sin(t); markers(t); };
}

function steel(scene) {
  const g = base(scene, 'steel', 70.2, .235, -3.25);
  part(g, b => {
    b.box(7.46, .225, 1.911, 0, 0, 0, dark);
    b.box(3.21, 1.61, .44, -1.92, .21, -.679, blue);
    b.rod(.37, 1.67, -1.92, 1.93, 0, 'z', steelGrey, metal);
    b.box(2.9, 2.933, 1.569, 2.06, .225, -.02, teal);
    b.box(3.094, .209, 1.711, 2.06, 3.101, -.02, yellow);
    for (const e of sides) b.box(.265, 1.38, 1.784, 2.06 + e * 1.237, 3.31, 0, teal);
    b.box(3.02, .309, 1.784, 2.06, 4.65, 0, teal);
    b.box(5.78, .074, 1.17, .951, 3.625, 0, steelGrey, metal);
    for (let i = 0; i < 8; i++) b.box(.162, .46, .04, 1.10 + i * .273, .57, .806, ink, { rz: -.41 });
    for (let i = 0; i < 3; i++) b.rod(.112, .127, 1.43 + .342 * i, 2.47, .805, 'z', [mint, yellow, red][i], i ? {} : glow);
  });
  const coil = part(g, b => {
    b.rod(1.69, 1.13, 0, 0, 0, 'z', '#8ba7ba', { seg: 36, ...metal });
    for (let i = 0; i < 11; i++) b.tor(.489 + i * .115, .034, 0, 0, .57, i % 2 ? steelGrey : '#516576', { seg: 34 });
    b.rod(.424, 1.29, 0, 0, 0, 'z', dark, metal);
    b.rod(.261, .182, 0, 0, .66, 'z', yellow, { seg: 12, ...metal });
    series(6, (_, a) => b.rod(.039, .114, .179 * sin(a), .179 * cos(a), .721, 'z', dark));
    series(4, (_, a) => b.rod(.09, .16, 1.48 * sin(a), 1.48 * cos(a), .584, 'z', yellow));
  }, -1.92, 1.93, 0);
  const rollers = sides.map(e => part(g, b => {
    b.rod(.328, 1.77, 0, 0, 0, 'z', steelGrey, { seg: 20, ...metal });
    b.rod(.204, 1.91, 0, 0, 0, 'z', dark);
    b.box(.279, .069, .06, 0, -.034, .96, yellow);
  }, 2.026, 3.662 + e * .366, 0));
  const marks = copies(g, 12, b => b.box(.096, .027, 1.182, 0, 0, 0, '#f3fcff'), (m, i, t) => {
    m.position.set(-1.92 + (t * 1.77 + i * .477) % 5.724, 3.699, 0);
  });
  return t => {
    coil.rotation.z = -t * 1.77 / 1.69;
    rollers.forEach((m, i) => m.rotation.z = sides[i] * t * 1.77 / .328);
    marks(t);
  };
}

function recycle(scene) {
  const g = base(scene, 'recycle', 12.93, 6.54, -.64);
  const fur = '#cc8346', cloth = '#f38275';
  part(g, b => {
    bench(b, 3.67, .962, teal);
    b.box(1.79, .116, .88, .635, .962, 0, ivory);
    b.box(.481, .927, .621, 1.142, 1.076, 0, blue);
    b.box(1.5, .336, .621, .638, 1.856, 0, blue);
    b.cyl(.128, .15, .434, .066, 1.58, 0, steelGrey, metal);
    b.rod(.113, .57, 1.207, 1.628, .29, 'z', brass, metal);
    b.cyl(.14, .14, .326, .66, 2.192, 0, cloth);
    for (const y of [2.185, 2.517]) b.cyl(.167, .167, .044, .66, y, 0, ivory);
    b.bar([.66, 2.486, .117], [.066, 2.265, .111], .013, cloth);
    b.bar([.066, 2.266, .111], [.066, 1.86, .111], .014, cloth);
    b.sph(.449, -1.06, 1.426, 0, fur, { sy: 1.11, seg: 13 });
    b.sph(.28, -1.06, 1.418, .265, '#fadca4', { sy: 1.26, sz: .6 });
    b.sph(.483, -1.06, 2.061, 0, fur, { seg: 14 });
    for (const e of sides) {
      b.sph(.207, -1.06 + e * .36, 2.397, 0, fur);
      b.sph(.126, -1.06 + e * .36, 2.397, .149, '#f6c493');
      b.sph(.054, -1.06 + .173 * e, 2.124, .445, ink);
      b.sph(.206, -1.06 + e * .319, 1.139, .247, fur, { sz: 1.41 });
      b.sph(.104, -1.06 + e * .101, 1.714, .402, red, { sx: 1.25, sz: .56 });
    }
    b.sph(.18, -1.06, 1.959, .466, ivory, { sx: 1.28 });
    b.sph(.077, -1.06, 2.01, .633, dark);
    b.sph(.164, -1.505, 1.463, .067, fur, { sy: 1.611, rz: -.33 });
  });
  const paw = part(g, b => b.sph(.15, .213, 0, 0, fur, { sx: 1.96 }), -.751, 1.571, .018);
  const needle = part(g, b => {
    b.cyl(.029, .012, .54, 0, 0, 0, steelGrey, metal);
    b.cyl(.072, .063, .26, 0, .222, 0, ivory);
  }, .066, 1.11, 0);
  const fly = part(g, b => wheel(b, .396, brass, 6), 1.201, 1.627, .571);
  const patch = part(g, b => {
    b.box(.534, .043, .72, 0, 0, 0, cloth);
    for (let i = 0; i < 9; i++) b.box(.033, .012, .042, 0, .041, i * .077 - .31, ivory);
  }, .066, 1.081, 0);
  return t => {
    const phase = t % 4, u = Math.min(1, phase / 3), turn = tau * 6 * u;
    fly.rotation.z = turn;
    needle.position.y = 1.092 + .122 * (1 + cos(turn));
    paw.rotation.z = -.783 + 1.784 * sin(PI * max(0, phase - 3)) ** 2;
    patch.position.z = -.231 * cos(PI * u) - .462 * smooth(phase - 3);
  };
}

function shipyard(scene) {
  const g = base(scene, 'shipyard', 2.15, -18.17, -5.95);
  const yarns = ['#cf6c3e', '#e3b161', '#fff0bd'];
  part(g, b => {
    b.box(7.43, .22, 1.86, 0, 0, 0, wood);
    for (const x of [-3.34, -.22, 2.38]) {
      for (const e of sides) b.bar([x + e * .56, .19, -.74], [x, 1.9, -.74], .115, dark);
      b.rod(.13, .769, x, 1.873, -.43, 'z', brass, metal);
    }
    b.rod(.46, .33, -.22, 1.88, 0, 'x', teal, metal);
    b.tor(.431, .048, -.08, 1.88, 0, brass, { ry: H, ...metal });
    b.bar([-.06, 1.88, 0], [1.73, 2.632, 0], .129, '#e0b56c');
    for (let i = 0; i < 13; i++) b.tor(.118, .022, .14 * i, 1.9 + .0588 * i, 0, wood, { ry: H, rz: .394, order: 'ZXY' });
  });
  const guide = part(g, b => {
    b.rod(.142, 3.11, -1.54, 0, 0, 'x', steelGrey, metal);
    b.rod(.886, .132, -3.1, 0, 0, 'x', teal, { seg: 18 });
    b.tor(.839, .056, -3.01, 0, 0, brass, { ry: H });
    series(3, (i, a) => {
      const y = .604 * cos(a), z = .604 * sin(a);
      b.rod(.291, .61, -2.662, y, z, 'x', yarns[i], { seg: 12 });
      for (const x of [-2.349, -2.967]) b.rod(.326, .074, x, y, z, 'x', dark, { seg: 12 });
      let last = [-2.32, y, z];
      for (let j = 1; j <= 19; j++) {
        const f = j / 19, r = .607 - .496 * f, angle = a - f * f * 5.3;
        const next = [-2.32 + f * 2.32, r * cos(angle), r * sin(angle)];
        b.bar(last, next, .071, yarns[i], { seg: 6 });
        last = next;
      }
    });
  }, -.22, 1.88, 0);
  const drum = part(g, b => {
    b.rod(1.02, 1.135, 0, 0, 0, 'z', '#eac387', { seg: 24 });
    for (let i = 0; i < 9; i++) b.tor(1.014, .064, 0, 0, (i - 4) * .124, i % 2 ? '#f0d195' : '#bd8852', { seg: 24 });
    for (const e of sides) b.rod(1.191, .128, 0, 0, e * .629, 'z', wood, { seg: 24 });
    for (let j = 0; j < 5; j++) b.box(1.117, .123, .117, .55 * sin(j * tau / 5), .55 * cos(j * tau / 5) - .061, .731, brass, { rz: H - j * tau / 5 });
    b.rod(.21, 1.74, 0, 0, 0, 'z', dark, metal);
  }, 2.38, 1.879, 0);
  return t => { guide.rotation.x = 2.07 * t; drum.rotation.z = -.79 * t; };
}

function mine(scene) {
  const g = base(scene, 'mine', -29.8, -53.97, -4.65);
  part(g, b => {
    b.box(5.34, .27, 1.442, -1.04, .17, 0, dark);
    for (const e of sides) {
      b.rod(.072, 5.114, -1.049, .576, e * .517, 'x', steelGrey, metal);
      for (const x of [-3.32, 1.21]) b.box(.409, .65, .35, x, 0, e * .516, yellow);
    }
    b.box(.39, 2.14, 1.34, -3.359, .431, 0, blue);
    b.rod(.246, 2.44, -2.16, 1.712, 0, 'x', steelGrey, metal);
    b.box(1.231, 4.17, 3.41, 3.531, 0, -.616, '#685348');
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
      b.rock(.63, 3.01 + .123 * cos(i * 5 + j), .376 + i * .814, -1.39 + j * 1.009, (i + j) % 2 ? '#826659' : '#927766');
    }
    for (let i = 0; i < 20; i++) {
      const x = 2.82 + .204 * sin(i * .73);
      b.rock(.156, x, .24 + i * .191, 1.119, i % 3 ? yellow : brass, { ...metal, glow: .23 });
    }
    for (let i = 0; i < 16; i++) b.rock(.12 + .037 * cos(i * 5), 2.31 + .451 * sin(i), .167, .876 * cos(8 * i), i % 4 ? '#967252' : brass);
  });
  const sled = mount(g, 0, 1.712, 0);
  part(sled, b => {
    b.box(2.184, .222, 1.374, -.142, -1.109, 0, yellow);
    b.box(1.874, 1.561, 1.29, -.207, -.899, 0, '#d86824');
    b.box(1.943, .25, 1.361, -.207, .625, 0, yellow);
    b.box(1.41, .437, .047, -.232, -.486, .66, ink);
    series(7, i => b.box(.05, .369, .053, -.763 + i * .179, -.45, .697, steelGrey));
    b.rod(.483, .357, .844, 0, 0, 'x', dark, { seg: 14 });
    b.cyl(.104, .115, .204, -.864, .872, .24, '#ff9419', glow);
  });
  const bit = part(sled, b => {
    b.rod(.157, 2.374, 2.092, 0, 0, 'x', steelGrey, metal);
    for (let j = 0; j < 31; j++) {
      const a = j * .67;
      b.bar([1.074 + j * .064, .201 * sin(a), .201 * cos(a)], [1.138 + j * .064, .201 * sin(a + .67), .201 * cos(a + .67)], .086, brass, metal);
    }
    b.rod(.358, .321, 3.16, 0, 0, 'x', dark, metal);
    series(7, (_, a) => b.sph(.121, 3.319, .295 * sin(a), .295 * cos(a), steelGrey, { ...metal, sx: 1.52 }));
  });
  const feed = t => -2.14 + 1.33 * (smooth((t % 6) / 3.16) - smooth((t % 6 - 4.37) / 1.42));
  const chips = copies(g, 17, b => b.rock(.079, 0, 0, 0, '#ecb964'), (m, i, t) => {
    const age = (t + i * .79 / 17) % .79;
    m.scale.setScalar(feed(t - age + 6) > -1.106 && age < .64 ? 1 : 0);
    m.position.set(2.47 - age * (1.51 + sin(i)), 1.76 + .61 * age - 4.91 * age * age, .175 + .73 * age * cos(i * 2.6));
    m.rotation.set(i, t * 11, t * 4);
  });
  return t => { sled.position.x = feed(t); bit.rotation.x = -9.83 * t; chips(t); };
}

function airport(scene) {
  const g = base(scene, 'airport', 132.3, 5.035, -1.49);
  const green = '#39ba95';
  part(g, b => {
    b.box(3.964, .163, 1.12, 0, 0, 0, ink);
    for (const e of sides) {
      b.box(.164, 3.59, .547, e * 1.79, .151, -.242, dark);
      b.box(.317, .078, .627, e * 1.79, .822, -.242, brass);
    }
    b.box(3.604, 3.49, .297, 0, .282, -.188, dark);
    b.rod(1.647, .106, 0, 2, 0, 'z', '#062c37', { seg: 48 });
    b.tor(1.632, .044, 0, 2, .068, steelGrey, { seg: 48 });
    for (const r of [.399, .798, 1.197, 1.594]) b.tor(r, .009, 0, 2, .061, green, { glow: .46, seg: 48 });
    series(36, (i, a) => {
      b.bar([1.488 * cos(a), 2 + 1.488 * sin(a), .064], [1.593 * cos(a), 2 + 1.593 * sin(a), .064], .013, mint);
      if (i % 3 === 0) b.bar([0, 2, .06], [1.474 * cos(a), 2 + 1.474 * sin(a), .06], .007, green);
    });
    for (const e of sides) for (let i = 0; i < 4; i++) b.box(.071, .044, .064, e * (1.269 + .11 * i), .474, -.014, i < 2 ? green : yellow, glow);
    b.box(.447, .066, .173, 0, 1.967, .084, ivory, { rz: -.565 });
  });
  const sweep = part(g, b => {
    for (let j = 0; j < 11; j++) {
      const a = j * .024, col = j === 0 ? mint : '#228d76';
      b.bar([0, 0, 0], [1.594 * cos(a), 1.594 * sin(a), 0], .013, col, { glow: 1.65 - j * .143 });
    }
  }, 0, 2, .084);
  const planes = series(5, (i, angle) => {
    const plane = mount(g, 0, 0, .134);
    part(plane, b => {
      const c = i ? '#adcde6' : '#ffb641';
      b.box(.224, .035, .023, 0, -.0175, 0, c, glow);
      b.box(.056, .22, .028, 0, -.11, 0, c, glow);
      b.box(.047, .104, .028, -.081, -.052, 0, c, glow);
      for (let j = 0; j < 3; j++) b.box(.029, .023, .017, -.164 - j * .059, -.011, 0, green, glow);
    });
    const blip = part(plane, b => b.tor(.167, .014, 0, 0, 0, mint, glow));
    return t => {
      const a = angle + .176 * t, r = .97 + .317 * cos(.413 * t + 2.31 * i);
      plane.position.set(r * cos(a), 2 + r * sin(a), .134);
      plane.rotation.z = a + H;
      const age = ((a + 1.69 * t) % tau) / tau;
      blip.visible = age < .192;
      blip.scale.setScalar(.786 + 3.86 * age);
    };
  });
  return t => { sweep.rotation.z = -1.69 * t; for (const fly of planes) fly(t); };
}

function firehouse(scene) {
  const g = base(scene, 'firehouse', 39.3, .24, -5.81);
  part(g, b => {
    b.box(5.79, .149, 1.311, 0, 0, 0, dark);
    for (const e of sides) {
      b.bar([-1.45 + e * .94, .151, -.522], [-1.45, 1.498, -.522], .112, red);
      b.box(.167, 4.794, .238, 1.43 + e * 1.134, .147, -.394, red);
    }
    b.box(2.681, .231, .39, 1.43, 4.81, -.387, yellow);
    b.rod(.149, .632, 1.38, 4.539, -.262, 'z', steelGrey, metal);
    b.rod(.171, .681, .547, .895, -.241, 'z', dark, metal);
    b.box(.642, .567, .609, 2.398, .193, .01, red);
    for (let i = 0; i < 3; i++) b.rod(.081, .087, 2.179 + .211 * i, .471, .331, 'z', [mint, yellow, dark][i], i ? {} : glow);
    b.cyl(.109, .11, 3.022, .952, 1.493, 0, ivory);
    b.bar([-1.45, .49, 0], [.547, .49, 0], .111, ivory);
    b.tor(.405, .112, .547, .895, 0, ivory, { arc: H, rz: -H, seg: 9 });
    b.cyl(.111, .111, .611, .952, .894, 0, ivory);
    b.tor(.429, .109, 1.38, 4.528, 0, ivory, { arc: PI, seg: 18 });
  });
  const reel = part(g, b => {
    b.rod(1.071, .743, 0, 0, 0, 'z', '#ebd48b', { seg: 26 });
    for (let j = 0; j < 8; j++) b.tor(.302 + j * .101, .031, 0, 0, .37, '#bc7645', { seg: 30 });
    for (const e of sides) b.tor(1.128, .071, 0, 0, .471 * e, red, { seg: 30 });
    b.rod(.191, 1.12, 0, 0, 0, 'z', brass, metal);
    series(6, (_, a) => b.bar([0, 0, .469], [1.12 * cos(a), 1.12 * sin(a), .469], .051, red));
    b.rod(.074, .312, .87, 0, .605, 'z', dark);
  }, -1.45, 1.497, 0);
  const sheave = part(g, b => wheel(b, .365, brass), 1.38, 4.526, 0);
  const hose = part(g, b => b.cyl(.11, .11, 1, 0, -1, 0, ivory), 1.81, 4.526, 0);
  const nozzle = part(g, b => {
    b.cyl(.156, .126, .494, 0, -.469, 0, brass, metal);
    for (const y of [-.399, -.291, -.102]) b.cyl(.181, .182, .066, 0, y, 0, dark);
    for (const e of sides) b.box(.12, .169, .102, .166 * e, -.208, 0, brass);
    b.cyl(.099, .069, .261, 0, -.727, 0, red);
  }, 1.81, 0, 0);
  return t => {
    const length = 2.037 + 1.198 * cos(1.12 * t);
    reel.rotation.z = length / 1.067;
    sheave.rotation.z = -length / .427;
    hose.scale.y = length;
    nozzle.position.y = 4.526 - length;
  };
}
