import { mount, part, copies, series, smooth, tau, sides, brass, dark, ivory, metal, glow } from './rig.js';

// Each miniature is driven by absolute scene time. Pauses, rewinds and camera
// changes therefore preserve every cue, including the little particle trails.
const { sin, cos, floor, PI } = Math, H = PI / 2;
const ruby = '#c53039', pine = '#14847b', blue = '#164674', wood = '#83431e', gold = '#ffbc36', plum = '#68265d';
const phase = t => t - floor(t);
const ease = (u, a, b) => smooth((u - a) / (b - a));
const cue = (u, a, b, c, d) => ease(u, a, b) * (1 - ease(u, c, d));
const round = { seg: 30, ...metal }, ring = { ...round, rx: H };
function star(b, x, y, z, size, tint = gold) {
  series(5, (_, a) => b.bar([x, y, z], [x + size * sin(a), y + size * cos(a), z], .18 * size, tint, { seg: 5, glow: .73 }));
  b.sph(.57 * size, x, y, z, tint, { glow: .77 });
}

function teddy(b, x, y, z, tint, bow) {
  b.sph(.266, x, y + .33, z, tint, { sy: 1.14, seg: 12 });
  b.sph(.327, x, y + .743, z, tint, { sy: .91, seg: 14 });
  b.sph(.141, x, y + .686, z + .26, ivory, { sy: .77 });
  b.sph(.052, x, y + .726, z + .381, dark);
  for (const s of sides) {
    b.sph(.131, x + .24 * s, y + .953, z, tint);
    b.sph(.082, x + .24 * s, y + .953, z + .06, '#ee9e90');
    b.sph(.042, x + .138 * s, y + .789, z + .283, '#182039');
    b.sph(.017, x + .134 * s, y + .807, z + .315, ivory, glow);
    b.sph(.153, x + .206 * s, y + .135, z + .115, tint, { sz: 1.31 });
    b.sph(.091, x + .206 * s, y + .125, z + .27, ivory);
    b.sph(.113, x + .266 * s, y + .368, z, tint, { sy: 1.61, rz: s * .47 });
    b.sph(.073, x + .055 * s, y + .485, z + .24, bow, { sy: .72 });
  }
}

function claw(scene) {
  const box = mount(scene, 33.65, -16.16, -4.18, .98);
  part(box, b => {
    b.box(3.76, 1.13, 1.54, 0, 0, 0, ruby);
    b.box(3.89, .15, 1.69, 0, .08, 0, blue);
    b.box(3.89, .126, 1.75, 0, 1.054, 0, pine);
    b.box(3.67, 2.9, .09, 0, 1.16, -.73, blue);
    b.box(3.87, .4, 1.65, 0, 3.93, 0, ruby);
    b.box(4, .11, 1.76, 0, 4.31, 0, gold, metal);
    b.box(1.1, .53, .135, -.96, .31, .783, gold, metal);
    b.box(.96, .426, .12, -.96, .358, .805, dark);
    b.box(1.3, .11, .33, .85, .761, .847, gold, metal);
    b.cyl(.041, .041, .25, .66, .861, .958, dark, metal);
    b.sph(.108, .66, 1.114, .958, ruby, metal);
    b.cyl(.116, .118, .068, 1.23, .864, .951, pine);
    for (const s of sides) {
      b.bar([1.786 * s, 1.17, .66], [1.786 * s, 4, .66], .083, gold, metal);
      b.rod(.046, 3.66, 0, 3.846, s * .132, 'x', '#9dcbcd', metal);
      teddy(b, s * 1.345, 1.18, -.224, s < 0 ? '#dda14c' : '#db84a3', pine);
      star(b, s * .876, 3.15, -.648, .22);
    }
    series(17, i => b.sph(.072, (i - 8) * .221, 4.132, .84, i % 2 ? ivory : gold, glow));
    series(19, i => b.sph(.097, (i - 9) * .18, 1.22, .501, [pine, ruby, gold, ivory][i % 4]));
  });
  const plush = part(box, b => teddy(b, 0, 0, 0, '#ffb348', ruby));
  const head = part(box, b => {
    b.cyl(.152, .245, .206, 0, -.085, 0, gold, round);
    b.cyl(.256, .256, .051, 0, -.096, 0, pine, round);
  });
  const cable = part(box, b => b.cyl(.034, .034, 1, 0, 0, 0, dark, metal));
  const fingers = sides.map(s => part(head, b => {
    b.bar([0, 0, 0], [.29 * s, -.32, 0], .038, ivory, metal);
    b.bar([.29 * s, -.32, 0], [.097 * s, -.575, 0], .041, ivory, metal);
    b.sph(.067, .29 * s, -.32, 0, gold, metal);
    b.sph(.056, .097 * s, -.575, 0, ruby);
  }, s * .145, 0, 0));
  return t => {
    const u = phase(t / 6.5 + .32);
    const settle = cue(u, .113, .264, .347, .5) + cue(u, .657, .78, .825, .933);
    const close = cue(u, .239, .327, .782, .826);
    const x = .513 - 1.026 * ease(u, .486, .663);
    head.position.set(x, 3.492 - 1.068 * settle, .104);
    cable.position.copy(head.position);
    cable.scale.y = 3.9 - head.position.y;
    fingers.forEach((m, i) => { m.rotation.z = sides[i] * (.487 - .616 * close); });
    const leg = floor(t / 6.5 + .32) % 2 ? 1 : -1;
    head.position.x *= leg;
    cable.position.x *= leg;
    plush.position.set(.513 * leg * (1 - 2 * ease(u, .486, .663)), 1.183 + 1.068 * cue(u, .347, .5, .657, .78), .104);
    plush.rotation.z = .142 * sin(t * 7) * cue(u, .382, .537, .683, .765);
  };
}

function crystal(b, r, colour) {
  series(6, (_, a) => {
    const p = (d, offset = 0) => [r * (sin(a) * d + cos(a) * offset), r * (cos(a) * d - sin(a) * offset), 0];
    b.bar([0, 0, 0], p(.95), .035 * r, colour, { glow: .55 });
    for (const s of sides) for (const d of [.42, .687]) b.bar(p(d), p(d + .176, .164 * s), r * .023, colour, { glow: .58 });
    b.sph(.057 * r, ...p(.95), ivory, glow);
  });
  b.tor(.258 * r, .03 * r, 0, 0, 0, ivory, { seg: 6, ...glow });
}

function snow(scene) {
  const shop = mount(scene, 8.15, 40.04, -7.94);
  part(shop, b => {
    b.box(3.96, .27, .88, 0, 0, 0, blue);
    for (const s of sides) {
      b.bar([1.68 * s, .16, 0], [1.68 * s, 2.49, 0], .105, brass, metal);
      b.cyl(.21, .29, .48, 1.68 * s, .24, 0, pine, round);
      b.sph(.197, 1.68 * s, 2.49, 0, gold, round);
    }
    b.rod(1.667, .193, 0, 2.55, -.08, 'z', '#144877', { seg: 48 });
    b.tor(1.635, .078, 0, 2.55, 0, gold, { seg: 56, ...metal });
    series(36, (i, a) => b.sph(i % 3 ? .027 : .057, 1.516 * sin(a), 2.55 + 1.516 * cos(a), .063, '#8ee8ff', glow));
    b.box(2.77, .12, .68, 0, .421, .21, pine, metal);
    series(11, i => b.sph(.156, .235 * (i - 5), .55, .28, '#d1f6ff', { sy: 1 + .26 * sin(i * 3) }));
  });
  const snowflake = part(shop, b => crystal(b, 1.36, '#65e2ff'), 0, 2.55, .152);
  const cutters = sides.map(s => part(shop, b => {
    b.bar([0, 0, 0], [-.46 * s, .61, 0], .084, brass, metal);
    b.rod(.166, .215, 0, 0, 0, 'z', pine, round);
    b.sph(.106, -.46 * s, .61, 0, ivory, glow);
  }, 1.68 * s, 2.49, .24));
  const gust = copies(shop, 23, b => crystal(b, .134, '#76d8ff'), (m, i, t) => {
    const u = phase(t * .344 + i * .38197);
    m.position.set((.38 + 2.53 * u) * sin(5.3 * i + u * 1.7), 2.55 + sin(u * PI) * (1.54 + .67 * sin(i)) - 2.04 * u, .34 + .29 * cos(i * 5 + u));
    m.scale.setScalar(.001 + (.67 + .43 * cos(i)) * cue(u, 0, .15, .81, 1));
    m.rotation.set(.33 * cos(t + i), sin(i + u), tau * u + i);
  });
  return t => {
    const u = phase(t * .725);
    snowflake.rotation.z = (floor(t * .725) + ease(u, .24, .81)) * PI / 3;
    cutters.forEach((m, i) => { m.rotation.z = sides[i] * .64 * cue(u, .036, .165, .23, .389); });
    gust(t);
  };
}

function moon(scene) {
  const bed = mount(scene, -24.2, 28.64, -6.8), wool = '#fff5db';
  part(bed, b => {
    for (const s of sides) {
      series(7, i => b.sph(.452, s * 2.45 + .247 * (i - 3), 1.34 + .08 * sin(i * 5), .1, i % 2 ? '#9eb6e2' : '#c9e6f4', { sy: .75, seg: 12 }));
      star(b, s * .924, 2.24, .12, .195);
    }
    series(29, i => {
      const t = i / 28, a = (t - .5) * 4.38 + PI;
      b.sph(.033 + .325 * sin(t * PI), .814 * cos(a), 1.513 + .815 * sin(a), .15, '#fec354', { seg: 10, glow: .23 });
    });
    b.tor(.113, .018, -.843, 1.633, .493, plum, { arc: PI, rz: PI });
    b.sph(.076, -.708, 1.462, .495, '#f68666', { sy: .63 });
    b.sph(.234, -.987, 1.965, .131, blue);
    b.cyl(.024, .317, .672, -1.237, 2.119, .151, blue, { mid: true, rz: 1.16 });
    b.sph(.109, -1.565, 2.24, .15, ivory);
  });
  const lamb = mount(bed, 0, 0, 0);
  part(lamb, b => {
    b.sph(.387, 0, .48, 0, wool, { sx: 1.43, seg: 12 });
    series(11, (i, a) => b.sph(.221, .39 * sin(a), .49 + .204 * cos(a), .146 * sin(3 * a), wool));
    b.sph(.296, .497, .624, 0, '#583344', { sy: 1.09, seg: 14 });
    for (const s of sides) {
      b.sph(.123, .369, .703, .24 * s, '#563649', { sz: 1.32, sy: .58 });
      b.sph(.042, .679, .665, .222 * s, ivory);
      b.sph(.029, .708, .657, .224 * s, dark);
      b.sph(.027, .785, .544, .072 * s, plum);
    }
    b.sph(.17, .448, .874, 0, wool, { sx: 1.4 });
    b.sph(.162, -.546, .556, 0, ivory);
    b.tor(.202, .033, .434, .413, 0, ruby, ring);
    b.sph(.079, .599, .321, .046, gold, metal);
  });
  const legs = sides.map(s => part(lamb, b => {
    for (const z of sides) b.sph(.071, 0, -.145, .145 * z, '#50293a', { sy: 2.24 });
  }, .262 * s, .302, 0));
  return t => {
    const u = phase(t / 3.84 + .076), v = ease(u, .155, .795), h = sin(v * PI);
    lamb.position.set(2.399 * (2 * v - 1), 1.59 + 1.31 * h - .78 * (1 - cue(u, .006, .121, .87, .996)), 0);
    lamb.rotation.z = .237 * sin(v * tau);
    lamb.scale.setScalar(.001 + cue(u, .004, .086, .91, .997));
    legs.forEach((m, i) => { m.rotation.z = sides[i] * (.16 + .78 * h); });
  };
}

function door(scene) {
  const entry = mount(scene, 7.96, 26.64, -8.55);
  part(entry, b => {
    b.box(2.54, 3.82, .198, 0, .063, 0, wood);
    b.box(2.24, 3.51, .048, 0, .182, .108, '#4e9dcf', { glow: .31 });
    b.sph(.371, -.593, 2.983, .176, gold, { seg: 20, glow: .83, sz: .14 });
    for (const s of sides) {
      b.cyl(.083, .083, 3.74, 1.237 * s, .091, .263, brass, round);
      b.sph(.123, 1.236 * s, 3.893, .263, gold);
      for (const y of [.37, 1.78, 3.495]) b.cyl(.114, .114, .18, 1.232 * s, y, .263, gold, metal);
    }
    series(6, i => b.sph(.171, .185 + i * .106, 3.148 + .049 * sin(5 * i), .169, ivory, { sz: .34 }));
  });
  const waves = [pine, blue, '#1a93ad'].map((col, j) => part(entry, b => {
    b.box(2.231, .947 - .114 * j, .032, 0, -.054, 0, col);
    series(10, i => b.sph(.13, (i - 4.51) * .221, .866 - .114 * j, 0, col, { sz: .22 }));
  }, 0, .268, .195 + .117 * j));
  const boat = part(entry, b => {
    b.sph(.52, 0, 0, 0, ruby, { sy: .383, sz: .147, seg: 16 });
    b.bar([0, .06, 0], [0, 1.181, 0], .026, wood);
    for (const s of sides) series(15, i => b.box((15 - i) * .027, .061, .031, (s * .5 * (15 - i) * .027) + s * .033, .223 + i * .055, 0, s < 0 ? ivory : gold));
  }, 0, 1.163, .25);
  const gates = sides.map(s => part(entry, b => {
    b.box(1.122, 3.528, .126, -.557 * s, .176, 0, pine);
    for (const y of [.395, 2.031]) {
      b.box(.877, 1.404, .068, -.557 * s, y, .063, brass, metal);
      b.box(.778, 1.301, .074, -.557 * s, y + .048, .084, '#164f57');
      star(b, -.553 * s, y + .713, .147, .172);
    }
    b.sph(.117, -.924 * s, 1.892, .164, gold, metal);
  }, 1.127 * s, 0, .568));
  const key = part(entry, b => {
    b.tor(.197, .054, -.362, 0, 0, gold, round);
    b.bar([-.201, 0, 0], [.581, 0, 0], .059, gold, round);
    for (const x of [.339, .513]) b.box(.091, .207, .114, x, -.206, 0, gold, metal);
  }, 0, 4.416, .178);
  key.scale.setScalar(.85);
  return t => {
    const u = phase(t / 6.7 + .551);
    key.rotation.z = -H * cue(u, 0, .15, .843, .989);
    gates.forEach((m, i) => { m.rotation.y = sides[i] * 1.64 * cue(u, .094, .312, .687, .899); });
    boat.position.x = .391 * sin(t * 1.62);
    boat.position.y = 1.149 + .065 * sin(t * 3);
    boat.rotation.z = .129 * cos(t * 3);
    waves.forEach((m, i) => { m.position.y = .267 + .061 * sin(t * 3.04 + .71 * i); });
  };
}

function weave(scene) {
  const loom = mount(scene, 53, -6.66, -5.23);
  part(loom, b => {
    for (const s of sides) {
      b.box(.197, 3.27, .244, 1.318 * s, 0, 0, wood);
      b.box(.371, .176, 1.14, 1.318 * s, 0, 0, '#4e251c');
      b.sph(.152, 1.318 * s, 3.29, 0, brass, metal);
    }
    for (const h of [.31, 1.238, 3.068]) b.rod(.117, 3.207, 0, h, 0, 'x', wood, { seg: 12 });
    for (const s of sides) for (const h of [.31, 1.238, 3.068]) b.tor(.132, .044, 1.517 * s, h, 0, brass, { ry: H, ...metal });
    for (const s of sides) {
      b.box(.802, .084, .327, 1.613 * s, 1.385, .162, wood);
      b.bar([1.345 * s, 1.073, 0], [1.764 * s, 1.41, .131], .044, brass, metal);
    }
    series(41, i => b.bar([(i - 20) * .056, .312, .08], [(i - 20) * .056, 3.07, .08], .013, i % 2 ? ivory : gold));
    b.box(2.26, 1.089, .044, 0, .246, .102, ruby);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 13; i++) {
      const col = [blue, gold, pine, ivory, blue][Math.min(4, Math.abs((i % 6) - 3) + Math.abs(j - 2))];
      b.box(.118, .118, .028, .17 * (i - 6), .416 + .156 * j, .147, col, { rz: PI / 4 });
    }
    for (const y of [.266, .318, 1.209, 1.266]) b.box(2.25, .043, .048, 0, y, .143, ivory);
    series(26, i => b.bar([.087 * (i - 12.5), .267, .104], [.087 * (i - 12.5), .094, .117], .019, ivory));
  });
  const comb = part(loom, b => {
    b.box(2.62, .126, .176, 0, 0, .266, wood);
    b.box(2.53, .028, .063, 0, .053, .337, brass, metal);
    series(40, i => b.box(.019, .236, .061, (i - 19.5) * .056, -.219, .168, '#bf894f'));
  });
  const dart = part(loom, b => {
    b.sph(.093, 0, 0, 0, brass, { sx: 3.93, ...metal });
    b.rod(.103, .32, 0, 0, 0, 'x', pine, { seg: 14 });
    series(8, i => b.tor(.102, .013, (i - 3.5) * .038, 0, 0, ivory, { ry: H }));
  });
  const thread = part(loom, b => b.box(1, .035, .031, .5, 0, 0, '#ffa931'));
  return t => {
    const u = phase(t / 1.51), s = floor(t / 1.51) % 2 ? -1 : 1;
    const pass = ease(u, .02, .524), hit = cue(u, .55, .741, .798, .976);
    dart.position.set(s * 1.667 * (2 * pass - 1), 1.531, .219);
    comb.position.y = 2.094 - .519 * hit;
    const span = Math.min(2.24, Math.max(.001, s * dart.position.x + 1.119));
    thread.position.set(s > 0 ? -1.119 : 1.119 - span, 1.51 - .17 * ease(u, .56, .756), .172);
    thread.scale.x = span;
  };
}

function frog(scene) {
  const lab = mount(scene, -32.15, .24, -5), green = '#85bb40';
  part(lab, b => {
    b.tor(.893, .06, 0, 1.527, 0, brass, ring);
    b.cyl(.781, .789, .2, 0, 1.44, 0, '#6dd993', { ...glow, seg: 32 });
    for (const s of sides) b.tor(.188, .047, .937 * s, 1.244, 0, brass, round);
  });
  const prince = mount(lab, 0, 0, 0);
  part(prince, b => {
    b.sph(.376, 0, .291, 0, green, { sy: 1.12, seg: 16 });
    b.sph(.32, 0, .276, .159, '#e8d55e', { sz: .832, seg: 15 });
    b.sph(.486, 0, .666, 0, green, { sx: 1.221, sy: .711, seg: 18 });
    b.tor(.153, .022, 0, .636, .478, '#552046', { rz: PI + .222, arc: PI - .444, sy: .521 });
    for (const s of sides) {
      b.sph(.269, .341 * s, .863, .08, green, { seg: 14 });
      b.sph(.2, .34 * s, .892, .213, ivory, { seg: 14 });
      b.sph(.127, .328 * s, .901, .336, '#1b2032', { seg: 15 });
      b.sph(.034, .301 * s, .966, .429, ivory, glow);
      b.sph(.071, .361 * s, .632, .384, '#ec945f', { sy: .48 });
      b.sph(.217, .393 * s, .167, 0, '#529c42', { sy: .751, sz: 1.427 });
      series(3, i => b.sph(.064, (.358 + .09 * i) * s, .058, .305, green, { sy: .64, sz: 2 }));
    }
    b.cyl(.234, .185, .129, 0, .966, 0, gold, round);
    series(6, (_, a) => {
      const x = .201 * sin(a), z = .201 * cos(a);
      b.cyl(.021, .112, .227, x, 1.065, z, gold, metal);
      b.sph(.038, x, 1.291, z, ruby, metal);
    });
  });
  const arms = sides.map(s => part(prince, b => {
    b.bar([0, 0, 0], [.257 * s, -.137, .183], .059, green);
    series(3, i => b.sph(.059, (.27 + .068 * i) * s, -.145 + .06 * i, .181, green));
  }, .271 * s, .42, .143));
  const fizz = copies(lab, 30, b => {
    b.sph(.081, 0, 0, 0, '#65ca8b', { glow: .46 });
    b.sph(.023, -.037, .036, .051, ivory, glow);
  }, (m, i, t) => {
    const u = phase(t * .533 + .38197 * i), a = i * 5 + u * PI, r = .69 + .42 * u;
    m.position.set(sin(a) * r, 1.39 + 3.27 * u, cos(a) * r);
    m.scale.setScalar(.001 + (.77 + .543 * cos(i)) * cue(u, 0, .128, .68, 1));
  });
  return t => {
    const u = phase(t / 5.3 + .904), show = cue(u, .074, .303, .714, .962);
    prince.position.y = 1.498 + (1.467 + .157 * sin(t * 4)) * show;
    prince.rotation.y = .464 * sin(t * 2.3);
    prince.scale.setScalar(.001 + show);
    arms.forEach((m, i) => { m.rotation.z = sides[i] * (.394 + .544 * sin(t * 6 + i)); });
    fizz(t);
  };
}

function train(scene) {
  const town = mount(scene, 45, -7.16, -5.34);
  part(town, b => {
    b.cyl(2.439, 2.39, .87, 0, 0, 0, ruby, { seg: 48 });
    b.cyl(2.473, 2.47, .123, 0, .871, 0, '#fffbef', { seg: 48 });
    b.tor(2.423, .057, 0, .792, 0, gold, { ...ring, seg: 52 });
    for (const r of [1.777, 2.074]) b.tor(r, .031, 0, 1.061, 0, dark, { rx: H, seg: 72 });
    series(48, (_, a) => b.box(.124, .053, .528, 1.926 * sin(a), .992, 1.926 * cos(a), wood, { ry: a }));
    series(7, (i, a) => {
      const x = 1.11 * sin(a), z = 1.11 * cos(a);
      if (i % 3) {
        b.box(.54, .613, .496, x, .992, z, i % 2 ? pine : ruby);
        for (const s of sides) {
          b.box(.436, .093, .636, x + .158 * s, 1.67, z, ivory, { rz: -.693 * s });
          b.box(.096, .142, .027, x + .143 * s, 1.302, z + .251, gold, glow);
        }
        b.box(.12, .287, .031, x, .996, z + .251, wood);
        b.box(.116, .281, .11, x - .14, 1.762, z, ruby);
      } else {
        b.cyl(0, .336, .927, x, 1.016, z, pine);
        b.cyl(0, .218, .584, x, 1.447, z, ivory);
      }
    });
    series(4, (i, a) => {
      b.cyl(0, .81 - .11 * i, 1.075, 0, 1.17 + .344 * i, 0, i % 2 ? '#0e6154' : '#32816a', { seg: 13 });
      series(12, (_, v) => b.sph(.047, (.776 - .11 * i) * sin(v + a), 1.228 + .344 * i, (.776 - .11 * i) * cos(v + a), i % 2 ? ruby : gold, glow));
    });
    star(b, 0, 3.318, 0, .239);
  });
  const convoy = mount(town, 0, 0, 0);
  series(4, i => {
    const vehicle = mount(convoy, 0, 0, 0);
    vehicle.rotation.y = -i * .492;
    part(vehicle, b => {
      b.box(.837, .097, .416, 0, .153, 0, i ? pine : ruby);
      for (const s of sides) for (const z of sides) {
        b.rod(.107, .074, .251 * s, .106, z * .166, 'z', dark, round);
        b.rod(.047, .082, .251 * s, .106, z * .169, 'z', gold, round);
      }
      if (!i) {
        b.box(.339, .482, .391, -.193, .243, 0, ruby);
        b.box(.378, .124, .401, -.193, .521, 0, gold, glow);
        b.box(.448, .059, .47, -.193, .706, 0, pine);
        b.rod(.177, .458, .184, .389, 0, 'x', '#244455', round);
        b.rod(.137, .076, .403, .388, 0, 'x', gold, metal);
        b.cyl(.111, .071, .212, .284, .506, 0, ruby, metal);
        b.cyl(.127, .127, .057, .284, .714, 0, dark);
      } else for (const s of sides) {
        b.box(.346, .319, .351, .19 * s, .243, 0, s < 0 ? ruby : plum);
        b.box(.061, .336, .367, .19 * s, .246, 0, gold);
        b.tor(.054, .019, .19 * s, .613, 0, gold);
      }
    }, 0, 1.09, 1.926);
  });
  const steam = copies(town, 9, b => b.sph(.117, 0, 0, 0, ivory), (m, i, t) => {
    const u = phase(1.381 * t + i / 9), a = (t - u / 1.381) * .914;
    m.position.set(1.926 * sin(a) + .284 * cos(a), 1.889 + .827 * u, 1.926 * cos(a) - .284 * sin(a));
    m.scale.setScalar(.001 + 1.48 * sin(u * PI));
  });
  return t => { convoy.rotation.y = t * .914; steam(t); };
}

function hammer(scene) {
  const forge = mount(scene, 5.23, -18.56, -4);
  part(forge, b => {
    b.box(1.387, .083, .219, .082, .826, 0, '#ff621c', glow);
    b.cyl(0, .111, .281, .913, .865, 0, gold, { mid: true, rz: -H, seg: 4, ...glow });
    b.rod(.069, .429, -.838, .871, 0, 'x', plum, metal);
    b.rod(.059, .518, -.628, .871, 0, 'z', brass, metal);
    for (const s of sides) b.sph(.071, -.628, .871, s * .261, gold, metal);
    b.sph(.104, -1.087, .871, 0, gold, metal);
    b.cyl(.243, .363, .227, -1.402, 0, 0, dark, round);
    b.cyl(.168, .234, 1.427, -1.402, .225, 0, wood, round);
    for (const y of [.29, 1.23, 1.452]) b.cyl(.247, .247, .079, -1.402, y, 0, brass, metal);
    b.rod(.29, .502, -1.402, 1.586, 0, 'z', brass, round);
    b.rod(.174, .592, -1.402, 1.586, 0, 'z', dark, round);
  });
  const mallet = part(forge, b => {
    b.bar([0, 0, 0], [1.398, -.339, 0], .087, wood, metal);
    b.box(.48, .55, .458, 1.398, -.604, 0, '#435569', metal);
    for (const y of [-.679, -.156]) b.box(.504, .133, .493, 1.398, y, 0, brass, metal);
    b.box(.327, .242, .466, 1.398, -.463, 0, dark, metal);
    for (const s of sides) star(b, 1.398, -.346, s * .241, .103);
  }, -1.402, 1.586, 0);
  const sparks = copies(forge, 42, b => b.sph(.034, 0, 0, 0, '#ff8b16', { ...glow, sy: 2.8 }), (m, i, u) => {
    const f = u * 2.643 + .059 * cos(i), v = Math.max(0, Math.min(1, f));
    const dx = (i % 2 ? 1 : -1) * (1.19 + .52 * sin(i * 83));
    m.position.set(v * dx, .92 + 3.53 * v * (1 - v) * (.79 + .411 * sin(i)) - .56 * v, v * cos(i * 3.32));
    m.rotation.z = Math.atan2(-dx, 3.53 * (1 - 2 * v) - .56);
    m.scale.setScalar(.001 + cue(v, 0, .085, .667, 1));
  });
  return t => {
    const u = phase(t / 1.68 + .223);
    mallet.rotation.z = 1.232 * cue(u, .113, .596, .727, 1) + .104 * cue(u, 0, .041, .063, .113);
    sparks(u);
  };
}

export const FESTIVAL = {
  funpark: {
    name: 'The travelling teddy',
    note: 'The claw carries the same bear from side to side. It never gives him up.',
    camera: [33.65, -13.86, -4.18, 10.2, 8, 7, -2.99], build: claw
  },
  cloudcastle: {
    name: 'Six cuts for a snowflake',
    note: 'The cutters tap the crystal as it turns, scattering little snowflakes.',
    camera: [8.15, 42.41, -7.94, 10.4, -9, 6, -4.13], build: snow
  },
  dreams: {
    name: 'One more sheep',
    note: 'A woolly jumper clears a sleeping moon and lands on the next cloud.',
    camera: [-24.2, 30.88, -6.8, 10.4, 6, -3, -6.12], build: moon
  },
  walkhouse: {
    name: 'The seaside key',
    note: 'When the gold key turns, the little doors open onto a moving sea.',
    camera: [7.96, 29.21, -8.41, 11.3, 9, 0, -6.58], build: door
  },
  undercity: {
    name: 'The flying shuttle',
    note: 'The shuttle races across the threads and the comb taps each new row into place.',
    camera: [53, -4.98, -5.23, 7.8, 17, 8, -4.3], build: weave
  },
  wizard: {
    name: 'A prince in the potion',
    note: 'A tiny gold crown rises out of the bubbles. The frog comes with it.',
    camera: [-32.15, 2.624, -5, 10.48, 13, 7, -3.3], build: frog
  },
  santa: {
    name: 'The parcel express',
    note: 'The little engine puffs around a snowy village with presents in tow.',
    camera: [45, -5.6, -5.34, 10.12, 12, 16, -2.81], build: train
  },
  dragon: {
    name: 'A sword for a knight',
    note: 'A hammer with a mind of its own strikes the hot blade and sends sparks flying.',
    camera: [5.34, -16.91, -4, 7.39, 13, 9, -2.24], build: hammer
  },
};
