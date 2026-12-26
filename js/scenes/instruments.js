import { mount, part, series, copies, sides, dark, ivory, glow, smooth } from './rig.js';

export const INSTRUMENTS = {
  nimitz: {
    name: 'A flight deck in miniature',
    note: 'The crew slides coloured aeroplanes around a pocket-sized deck. Follow the little yellow tug along the edge.',
    camera: [47, 32.6, -30.3, 9.3, 10, 11, .6], build: deck
  },
  ohio: {
    name: 'A whale on the night watch',
    note: 'A whale flicks its tail on the listening room display. The sound trace rises and falls beneath it.',
    camera: [51.03, 10.49, -.48, 6.46, 7, 7, .5], build: listening
  }
};

const { sin, cos, PI } = Math, yellow = '#ffd146', cyan = '#71f9ef', navy = '#193c56';

function deck(scene) {
  // The model sits on the existing conference table between four deck crew.
  const g = mount(scene, 47, 32.23, -30.3);
  g.name = 'Instrument nimitz';
  part(g, b => {
    b.box(4.29, .226, 1.526, 0, 0, 0, navy);
    b.box(4.37, .045, 1.592, 0, .224, 0, '#66747d');
    for (const e of sides) {
      b.box(4.33, .019, .027, 0, .267, e * .739, ivory);
      for (let j = 0; j < 17; j++) b.sph(.021, j * .25 - 2, .261, e * .795, e < 0 ? cyan : '#ffba44', glow);
      for (let j = 0; j < 6; j++) b.box(.193, .009, .032, e * 1.846, .271, -.26 + j * .083, ivory);
    }
    for (let j = 0; j < 12; j++) b.box(.154, .011, .023, .28 * j - 1.54, .273, -.04, yellow);
    b.box(4.12, .01, .022, 0, .271, .422, yellow);
    b.box(.541, .26, .21, .24, .268, -.586, '#a3b8c5');
    b.box(.62, .099, .25, .237, .498, -.586, navy);
    for (let j = 0; j < 7; j++) b.box(.053, .049, .026, .006 + .078 * j, .523, -.455, cyan, glow);
    b.box(.664, .048, .291, .241, .59, -.586, ivory);
    b.cyl(.014, .029, .265, .255, .617, -.586, dark);
    b.sph(.035, .255, .888, -.586, '#ff715b', glow);
    b.rod(.065, .18, .046, .681, -.586, 'x', ivory);
  });
  const planes = ['#d94038', '#328bd1', '#43ba87', '#faa537', '#c857a4'].map(color => part(g, b => {
    b.sph(.082, 0, .117, 0, color, { sx: 3.59, seg: 12, glow: .23 });
    b.sph(.053, .109, .183, 0, navy, { sx: 1.63 });
    for (const e of sides) {
      b.box(.142, .037, .313, .021, .091, .197 * e, color, { ry: -.229 * e });
      b.box(.142, .04, .042, -.006, .091, .329 * e, ivory);
      b.sph(.032, .027, .039, .107 * e, dark);
    }
    b.box(.109, .02, .26, -.208, .133, 0, ivory);
    b.box(.075, .114, .031, -.218, .156, 0, color, { rz: .29 });
    b.rod(.017, .17, .294, .115, 0, 'y', dark);
  }, 0, .282, 0));
  const tractor = part(g, b => {
    b.box(.227, .093, .13, 0, .038, 0, yellow);
    b.box(.104, .078, .116, -.038, .121, 0, navy);
    b.box(.143, .024, .128, -.038, .197, 0, yellow);
    for (const x of [-.076, .076]) b.rod(.037, .158, x, .037, 0, 'z', dark);
    b.box(.052, .043, .075, .105, .093, 0, ivory, glow);
  }, 0, .276, .59);
  for (let j = 1; j < planes.length; j++) {
    planes[j].position.set([-1.57, -.977, 1.03, 1.606][j - 1], .28, -.519);
    planes[j].rotation.y = -1.32;
    planes[j].scale.setScalar(.674);
  }
  return t => {
    const u = (t + 10.36) % 12;
    const slide = smooth(u / 4.4) - smooth((u - 6) / 4.4);
    planes[0].position.x = -1.685 + 3.37 * slide;
    planes[0].position.z = .134 + .033 * sin(PI * slide);
    tractor.position.x = -1.81 + 3.62 * (smooth((u - .61) / 4.4) - smooth((u - 6.61) / 4.4));
  };
}

function listening(scene) {
  const g = mount(scene, 50.64, 9.337, -.43);
  g.name = 'Instrument ohio';
  part(g, b => {
    b.box(2.506, .083, .54, 0, 0, 0, dark);
    for (const e of sides) b.box(.099, .649, .126, e * .873, .075, -.087, '#90a8ba');
    b.box(2.696, 1.469, .179, 0, .547, 0, '#4f6679');
    b.box(2.592, 1.362, .052, 0, .597, .095, '#08233e');
    for (let j = 0; j < 13; j++) b.box(.006, 1.316, .008, -1.2 + j * .2, .616, .124, '#1b5472');
    for (let j = 0; j < 7; j++) b.box(2.512, .008, .008, 0, .691 + .193 * j, .123, '#1b5472');
    b.box(2.524, .015, .016, 0, 1.017, .141, '#4aadc2');
    for (let j = 0; j < 6; j++) b.box(.071, .039, .021, -.99 + j * .101, 1.844, .136, j < 4 ? cyan : yellow, glow);
    for (let j = 0; j < 3; j++) b.rod(.043, .111, 1.098 - j * .144, .517, .089, 'z', j ? ivory : yellow);
  });
  // A shallow relief on the display keeps the silhouette readable at an angle.
  const whale = mount(g, 0, 1.442, .182);
  const blue = '#51bddb', lit = { glow: .61 };
  part(whale, b => {
    b.sph(.228, .156, 0, 0, blue, { sx: 2.094, sz: .145, seg: 20, ...lit });
    b.sph(.14, -.218, -.014, 0, blue, { sx: 2.07, sz: .152, seg: 13, ...lit });
    b.sph(.105, .238, -.107, .026, '#d8fcff', { sx: 3.02, sz: .099, ...lit });
    b.sph(.043, .428, .022, .044, navy);
    b.sph(.012, .439, .031, .083, ivory, glow);
    b.sph(.067, .055, .187, .003, blue, { sx: 1.522, sz: .175, rz: -.487, ...lit });
  });
  const fluke = part(whale, b => {
    b.sph(.073, -.106, .015, 0, blue, { sx: 2.27, sz: .366, ...lit });
    for (const e of sides) b.sph(.067, -.311, .078 * e, 0, blue, { sx: 2.49, sz: .39, rz: -.62 * e, ...lit });
  }, -.381, 0, 0);
  const fin = part(whale, b => b.sph(.067, -.083, -.069, 0, '#2b83b7', { sx: 2.273, sz: .3, rz: .594, ...lit }), .142, -.064, .052);
  const trace = copies(g, 59, b => b.box(.028, 1, .017, 0, -.5, 0, cyan, glow), (m, i, t) => {
    const phase = i * .285 - 4.16 * t;
    m.position.set((i - 29) * .0415, .82, .157);
    m.scale.y = .024 + .287 * (.52 + .46 * sin(phase)) * Math.abs(cos(i * 1.963 - 5.2 * t));
  });
  const bubbles = copies(g, 7, b => b.tor(.019, .004, 0, 0, 0, '#8ef6ff', glow), (m, i, t) => {
    const u = (t * .51 + i / 7) % 1;
    m.position.set(.997 + .112 * cos(i * 2.49 + 2.8 * u), 1.083 + .812 * u, .163);
    m.scale.setScalar(.55 + u);
  });
  return t => {
    whale.position.set(.138 * cos(t * 1.12), 1.437 + .068 * sin(t * 2.04), .182);
    whale.rotation.z = .112 * cos(t * 2.04);
    fluke.rotation.z = .512 * sin(t * 4.08);
    fin.rotation.z = .49 * sin(t * 2.04);
    trace(t);
    bubbles(t);
  };
}
