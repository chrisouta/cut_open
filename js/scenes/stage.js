// Five mechanical and theatrical vignettes, all driven by the scene clock.
import { mount, part, series, tau, brass, ivory, dark, sides, metal, glow } from './rig.js';

const { sin, cos, PI } = Math, H = PI / 2;
const ruby = '#c22239', blue = '#15679d', wine = '#602034', ink = '#191628';
const pearl = { glow: .24 }, gilt = { glow: .25, metal: .54 };

export const STAGE = {
  hotel: {"name": "The ballroom music box", "note": "Watch the winding key turn as two porcelain dancers twirl above the clockwork.", "camera": [-29.43, 2.2, -1.57, 11.6, 15, 9, 0.3]},
  opera: {"name": "Flight above the ballet", "note": "Thin lines from the fly loft lift a crowned swan and its two companions above the dancers.", "camera": [28, 14.2, -4.8, 31, -8, 5, 0.3]},
  mall: {"name": "A band in a cabinet", "note": "Two little drummers keep time as the keys dance beneath the brass pipes.", "camera": [-19.5, 14.64, -1.08, 10.55, -12, 12, 0.3]},
  circus: {"name": "A five-club relay", "note": "The two clowns toss five striped clubs back and forth. Follow a single colour.", "camera": [0, 3.08, -1.93, 16.15, -3, 10, -1.08]},
  haunted: {"name": "Quartet at midnight", "note": "Four bows glide across the strings, but the only one at the music stand is a floating baton.", "camera": [26, 2.9, -3.3, 12, 8, 7, 0.3]},
};

const productions = { hotel, opera, mall, circus, haunted };
export function buildStage(scene, id) {
  const build = productions[id];
  if (!build) return;
  const root = mount(scene, 0, 0, 0);
  root.name = 'Stage ' + id;
  return build(root);
}

function hotel(root) {
  root.position.set(-29.43, .23, -1.57);
  const gold = '#ffce67', jade = '#166063';
  part(root, b => {
    for (const s of sides) for (const h of sides) b.sph(.15, s * 1.34, .15, h * 1.1, brass, metal);
    b.box(3.28, .96, 2.67, 0, .22, 0, jade);
    b.box(3.03, .69, .04, 0, .36, 1.35, ink);
    for (const y of [.22, .31, 1.06, 1.15]) b.box(3.4, .068, 2.74, 0, y, 0, gold, gilt);
    for (const s of sides) {
      b.cyl(.084, .085, .76, 1.56 * s, .32, 1.31, gold, gilt);
      b.rod(.085, 2.44, 1.6 * s, 1.22, 0, 'z', brass, gilt);
    }
    b.box(3.38, 2.69, .18, 0, 1.21, -1.4, jade);
    b.box(3.21, 2.55, .08, 0, 1.28, -1.29, gold, gilt);
    b.box(3.08, 2.41, .05, 0, 1.35, -1.23, wine);
    b.tor(.96, .038, 0, 2.59, -1.19, brass, { ...gilt, seg: 32, sx: 1.36 });
    series(24, (i, a) => b.sph(.045, 1.31 * sin(a), 2.59 + .96 * cos(a), -1.145, ivory, glow));
    for (const s of sides) for (const y of [1.58, 3.51])
      b.box(.21, .21, .05, 1.28 * s, y, -1.17, gold, { rz: PI / 4, ...gilt });
    b.rod(.085, .47, 1.86, .73, 0, 'x', brass, metal);
  });
  const key = part(root, b => {
    for (const s of sides) b.tor(.195, .052, 0, .20 * s, 0, gold, { ry: H, ...gilt });
    b.sph(.124, 0, 0, 0, brass, gilt);
  }, 2.09, .73, 0);
  const gears = series(5, i => part(root, b => {
    b.tor(.236, .035, 0, 0, 0, gold, gilt);
    b.rod(.085, .16, 0, 0, 0, 'z', brass, metal);
    series(12, (k, a) => {
      b.box(.063, .072, .092, .27 * sin(a), .27 * cos(a) - .036, 0, gold, { rz: -a, ...gilt });
      if (!(k % 3)) b.bar([0, 0, 0], [.23 * sin(a), .23 * cos(a), 0], .032, brass, gilt);
    });
  }, (i - 2) * .55, .71, 1.45));
  const table = mount(root, 0, 1.23, 0);
  part(table, b => {
    b.cyl(1.19, 1.2, .08, 0, 0, 0, gold, { seg: 32, ...gilt });
    b.cyl(1.12, 1.12, .036, 0, .08, 0, '#badbcf', { seg: 32, ...metal });
    series(24, (_, a) => b.sph(.039, sin(a) * 1.16, .08, cos(a) * 1.16, ivory, pearl));
  });
  const dancers = sides.map(s => {
    const doll = mount(table, s * .60, .12, 0), dress = s < 0 ? '#e15b92' : '#58afcb';
    part(doll, b => {
      b.cyl(.16, .21, .045, 0, 0, 0, gold, metal);
      b.sph(.066, 0, .13, 0, dress, { sy: 1.84 });
      b.bar([0, .14, 0], [.03, .81, 0], .062, ivory, pearl);
      b.bar([0, .8, 0], [-.31, .49, -.09], .069, ivory, pearl);
      b.bar([-.31, .49, -.09], [-.48, .67, -.19], .044, ivory);
      b.sph(.051, -.49, .69, -.2, dress, { sy: 1.86, rz: -.4 });
      b.cyl(.13, .43, .165, 0, .76, 0, dress, pearl);
      b.tor(.43, .028, 0, .76, 0, ivory, { rx: H, seg: 24 });
      b.cyl(.18, .116, .33, 0, .89, 0, dress, pearl);
      b.cyl(.132, .129, .044, 0, .92, 0, gold, gilt);
      b.cyl(.06, .088, .12, 0, 1.19, 0, ivory);
      b.sph(.166, 0, 1.425, 0, ivory, pearl);
      b.sph(.175, 0, 1.48, -.04, '#642f26', { sy: .86 });
      b.sph(.093, 0, 1.63, -.101, '#642f26');
      b.tor(.083, .024, 0, 1.586, -.082, gold, { rx: H });
      for (const h of sides) b.sph(.016, h * .071, 1.439, .147, ink);
    });
    const arms = sides.map(h => part(doll, b => {
      b.bar([0, 0, 0], [h * .231, .125, 0], .044, ivory, pearl);
      b.bar([h * .231, .125, 0], [h * .405, .314, .046], .033, ivory, pearl);
      b.sph(.048, h * .405, .314, .046, ivory, pearl);
      b.sph(.082, 0, 0, 0, dress);
    }, .15 * h, 1.18, 0));
    return t => {
      doll.rotation.y = (1.64 * t - 2.78) * s + .84;
      arms.forEach((arm, i) => arm.rotation.z = sides[i] * (.065 + .79 * sin(1.54 * t + i * PI + s)));
    };
  });
  return t => {
    key.rotation.x = .55 * t;
    table.rotation.y = .79 * t;
    gears.forEach((gear, i) => gear.rotation.z = i % 2 ? -1.87 * t + PI / 12 : 1.87 * t);
    for (const dance of dancers) dance(t);
  };
}

function opera(root) {
  root.position.set(28, 0, -4.8);
  part(root, b => {
    b.rod(.1, 23, 0, 24.4, 0, 'x', dark);
    series(11, i => {
      const x = (i - 5) * 2.1, y = 17.9 + 1.05 * cos(i * 2.2);
      b.bar([x, 24.4, -.35], [x, y, -.35], .018, brass);
      for (const a of [0, H, PI / 4, -PI / 4]) b.sph(.083, x, y, -.35, '#ffd975', { sy: a === 0 ? 6.8 : 4.1, rz: a, ...glow });
    });
  });
  const swans = [0, -1, 1].map(s => {
    const swan = mount(root, 0, 0, 0, s ? .72 : 1.1);
    part(swan, b => {
      b.sph(.83, -.23, 0, 0, ivory, { sx: 2.15, sy: .78, seg: 18, ...pearl });
      b.sph(.48, -1.53, .16, 0, '#dae8ff', { sx: 2.21, sy: .66, rz: -.32, ...pearl });
      const neck = [[.81, .10], [1.15, .41], [1.16, .77], [.95, 1.24], [.98, 1.49], [1.19, 1.71], [1.53, 1.73]];
      neck.forEach(([x, y], i) => {
        const r = .17 + .031 * (neck.length - i);
        b.sph(r, x, y, 0, ivory, { seg: 12, ...pearl });
        if (i) b.bar([...neck[i - 1], 0], [x, y, 0], r, ivory, { seg: 10, ...pearl });
      });
      b.sph(.3, 1.6, 1.71, 0, ivory, { sx: 1.39, seg: 12, ...pearl });
      b.cyl(.024, .142, .57, 2.16, 1.63, 0, '#fb8d28', { rz: -1.7, mid: true, ...pearl });
      for (const h of sides) {
        b.sph(.102, 1.8, 1.74, h * .23, ink);
        b.sph(.033, 1.84, 1.77, h * .316, ivory, glow);
      }
      if (!s) {
        b.cyl(.26, .21, .18, 1.54, 1.95, 0, brass, gilt);
        series(5, (_, a) => {
          b.cyl(.009, .104, .27, 1.54 + .194 * sin(a), 2.10, .194 * cos(a), brass, gilt);
          b.sph(.06, 1.54 + .194 * sin(a), 2.37, .194 * cos(a), '#ffcf52', glow);
        });
      }
    });
    const wings = sides.map(h => part(swan, b => {
      series(9, i => {
        const a = i * .108, length = 2.89 - .043 * i;
        b.sph(.27, .44 - i * .193 - sin(a) * length * .5, 0, h * cos(a) * length * .5,
          i % 2 ? '#f6f7ff' : '#d7e3fa', { sy: .57, sz: length * 2.06, ry: -h * a, ...pearl });
      });
      b.sph(.48, -.41, .017, .52 * h, ivory, { sx: 2.25, sz: 1.72, sy: .7, ...pearl });
    }, -.04, .16, .37 * h));
    const lines = part(root, b => {
      for (const h of sides) b.cyl(.021, .021, 1, .82 * h * swan.scale.x, 0, 0, '#ded5ba');
    });
    return t => {
      const phase = t * 1.07 + s * 1.8;
      swan.position.set(6.18 * s + 1.56 * sin(.55 * t), (s ? 12.93 : 14.08) + .77 * sin(phase), .14);
      wings.forEach((wing, i) => wing.rotation.x = -sides[i] * (.33 + .68 * cos(2 * phase)));
      lines.position.copy(swan.position);
      lines.scale.y = 24.4 - lines.position.y;
    };
  });
  return t => { for (const fly of swans) fly(t); };
}

function mall(root) {
  root.position.set(-19.5, 13.04, -1.08);
  root.scale.setScalar(.81);
  part(root, b => {
    b.box(5.25, .66, 1.24, 0, .03, 0, wine);
    b.box(5.38, .11, 1.34, 0, .67, 0, brass, gilt);
    b.box(5.32, .086, 1.3, 0, .08, 0, brass, metal);
    b.box(4.99, .32, .056, 0, .25, .638, dark);
    series(19, i => b.box(.144, .144, .066, (i - 9) * .26, .34, .68, i % 2 ? brass : ruby, { rz: PI / 4, ...gilt }));
    b.box(2.84, .51, 1.23, 0, .78, 0, dark);
    b.box(3.14, 2.1, .24, 0, .78, -.51, wine);
    series(13, i => {
      const x = (i - 6) * .214, h = 2.31 - Math.abs(i - 6) * .18;
      b.cyl(.102, .084, h, x, 1.29, -.17, brass, gilt);
      b.cyl(.114, .114, .065, x, 1.29 + h, -.17, '#ffdb69', gilt);
      b.box(.092, .046, .044, x, 1.57, -.083, ink);
      b.cyl(.104, .104, .044, x, 1.48, -.17, ivory, pearl);
    });
    for (const s of sides) {
      b.bar([0, 3.89, -.38], [1.55 * s, 2.52, -.38], .098, brass, gilt);
      b.cyl(.099, .099, 1.94, s * 1.48, .81, -.3, brass, metal);
      for (let i = 0; i < 7; i++) b.sph(.056, s * (.21 + .21 * i), 3.74 - .185 * i, -.291, '#ffdd71', glow);
      const x = s * 2;
      for (const h of sides) {
        b.cyl(.091, .105, .52, x + h * .14, .78, -.27, blue);
        b.sph(.127, x + h * .14, .86, -.15, ink, { sz: 1.46, sy: .7 });
      }
      b.cyl(.282, .211, .64, x, 1.23, -.27, ruby, pearl);
      for (let j = 0; j < 3; j++) b.box(.39, .041, .047, x, 1.5 + j * .11, -.061, brass, gilt);
      b.sph(.26, x, 2.09, -.27, '#f2b68f');
      b.cyl(.288, .26, .44, x, 2.24, -.27, ink, { seg: 12 });
      b.cyl(.273, .274, .046, x, 2.295, -.27, brass, gilt);
      b.sph(.104, x, 2.74, -.27, ruby, { sy: 1.69 });
      for (const h of sides) {
        b.sph(.034, x + h * .101, 2.12, -.039, ink);
        b.sph(.052, x + h * .061, 2.03, -.025, dark, { sx: 1.5, sy: .52, rz: -.4 * h });
      }
      b.cyl(.358, .358, .46, x, 1.067, .28, blue, { seg: 12 });
      for (const y of [1.049, 1.528]) b.cyl(.372, .372, .059, x, y, .28, ivory, { seg: 12 });
      series(12, (_, a) => b.bar([x + .357 * sin(a), 1.1, .28 + .357 * cos(a)], [x + .357 * sin(a + .51), 1.54, .28 + .357 * cos(a + .51)], .022, brass, gilt));
    }
    b.sph(.16, 0, 3.93, -.34, brass, gilt);
  });
  const hands = sides.flatMap(s => sides.map(h => part(root, b => {
    b.bar([0, 0, 0], [.081 * h, -.13, .29], .084, ruby);
    b.sph(.082, .081 * h, -.13, .29, ivory);
    b.bar([.081 * h, -.13, .29], [-.12 * h, -.162, .61], .025, brass);
    b.sph(.063, -.12 * h, -.162, .61, ivory, pearl);
  }, s * 2 + h * .241, 1.804, -.26)));
  const keys = series(12, i => part(root, b => {
    b.box(.20, .09, .51, 0, 0, .254, ivory);
    if (![2, 6, 9].includes(i)) b.box(.082, .064, .302, .095, .09, .15, ink);
  }, (i - 5.5) * .222, 1.253, .154));
  return t => {
    hands.forEach((hand, i) => hand.rotation.x = -.52 * (1 - cos(7.7 * t + i * H)));
    keys.forEach((key, i) => key.rotation.x = .27 * Math.pow(.5 + .5 * cos(3.85 * t - i * 1.24), 6));
  };
}

function circus(root) {
  root.position.set(0, .1, -1.93);
  const x = 2.1, y = 1.98, arm = .59;
  // Five offset cycles leave a short dwell in each glove, then a free parabolic flight.
  const half = 1.91, dwell = .35, interval = half * 2 / 5;
  const swing = time => -.06 - .52 * cos(tau * (time + dwell / 2) / interval);
  const reach = time => x - .13 - arm * cos(swing(time));
  const height = time => y + arm * sin(swing(time));
  const clowns = sides.map((s, i) => {
    const suit = i ? ruby : blue, trim = '#ffd538', hair = i ? '#168aa9' : '#f14622';
    part(root, b => {
      const px = x * s;
      b.cyl(.61, .76, .64, px, 0, 0, suit, { seg: 18, ...pearl });
      for (const q of [0, .56]) b.cyl(.75 - q * .17, .761 - q * .17, .094, px, q, 0, trim, { seg: 18, ...pearl });
      series(10, (_, a) => b.sph(.118, px + .683 * cos(a), .33, .683 * sin(a), ivory, glow));
      for (const h of sides) {
        b.sph(.18, px + h * .21, .774, .046, ruby, { sx: 1.14, sy: .73, sz: 1.79 });
        b.cyl(.125, .099, .32, px + h * .165, .82, 0, ivory);
        b.cyl(.129, .129, .076, px + h * .165, .93, 0, ruby);
        b.sph(.205, px + h * .146, 1.24, 0, suit, { ...pearl, sy: 1.24 });
      }
      b.sph(.335, px, 1.47, 0, suit, { ...pearl, sy: 1.16 });
      b.cyl(.22, .299, .49, px, 1.54, 0, trim, pearl);
      for (const q of [1.56, 1.74, 1.91]) b.sph(.054, px, q, .269, suit);
      b.cyl(.153, .35, .087, px, 2, 0, ivory);
      b.bar([px + s * .13, y, 0], [px + s * .42, y - .23, .04], .09, suit);
      b.bar([px + s * .42, y - .23, .04], [px + s * .33, y - .43, .29], .066, suit);
      b.sph(.11, px + s * .33, y - .43, .29, ivory);
    });
    const head = part(root, b => {
      b.sph(.28, 0, .227, 0, ivory, { seg: 12, sy: 1.12, ...pearl });
      for (const h of sides) {
        b.sph(.133, h * .268, .239, -.021, hair);
        b.sph(.113, h * .251, .346, -.061, hair);
        b.sph(.041, h * .089, .29, .257, ink, { sy: 1.57 });
      }
      b.sph(.092, 0, .21, .31, '#fc272c', glow);
      b.tor(.092, .019, 0, .166, .26, ruby, { rz: PI, arc: PI, seg: 10 });
      b.cyl(.271, .289, .049, 0, .437, 0, trim);
      b.cyl(.022, .211, .484, 0, .48, 0, suit, pearl);
      b.cyl(.116, .161, .11, 0, .615, 0, ivory);
      b.sph(.094, 0, .968, 0, trim, pearl);
    }, x * s, 2.083, 0);
    const hand = part(root, b => {
      b.bar([0, 0, 0], [-s * .28, -.084, .14], .091, suit);
      b.bar([-s * .28, -.084, .14], [-s * arm, 0, .24], .065, trim);
      b.sph(.112, -s * arm, 0, .24, ivory, pearl);
    }, (x - .13) * s, y, 0);
    return t => {
      head.rotation.y = -s * (.66 + .21 * cos(t * 3.2));
      head.rotation.x = -.21 - .158 * sin(t * 3.2);
      hand.rotation.z = -s * swing(t - half * i);
    };
  });
  const clubs = ['#fa4125', '#16ca94', '#ffd637', '#a844e9', '#1b9af6'].map(col => part(root, b => {
    b.cyl(.069, .05, .34, 0, -.051, 0, ivory, pearl);
    b.cyl(.129, .066, .26, 0, .25, 0, col, pearl);
    b.cyl(.106, .131, .1, 0, .51, 0, ivory, pearl);
    b.cyl(.068, .112, .135, 0, .61, 0, col, pearl);
    b.sph(.068, 0, -.054, 0, col);
  }));
  return t => {
    for (const clown of clowns) clown(t);
    clubs.forEach((club, i) => {
      const phase = (t + interval * i) % (half * 2), s = phase < half ? -1 : 1;
      const time = phase % half, q = Math.min(1, time / (half - dwell));
      const hand = q < 1 ? 0 : time - half;
      club.position.set(s * reach(hand) * (1 - 2 * q), height(hand) + 12.2 * q * (1 - q), .24 + s * .27 * sin(PI * q));
      club.rotation.z = s * tau * 2 * q;
    });
  };
}

function haunted(root) {
  root.position.set(26, .7, -2.63);
  const silver = '#bef6eb', spectral = { glow: .93, metal: .26 };
  part(root, b => {
    b.cyl(1.34, 1.34, .028, 0, .01, 0, '#491d43', { sx: 2.87, seg: 36 });
    b.tor(1.22, .019, 0, .04, 0, brass, { rx: H, sx: 2.89, seg: 36, ...gilt });
    b.cyl(.042, .059, 1.61, 0, .04, .52, brass, gilt);
    for (const s of sides) {
      b.bar([0, .39, .52], [.35 * s, .05, .6], .053, dark);
      b.box(.613, .843, .055, .301 * s, 1.32, .51, wine, { ry: -.19 * s });
      b.box(.55, .773, .04, .298 * s, 1.36, .572, ivory, { ry: -.19 * s, ...pearl });
      for (let i = 0; i < 10; i++) {
        const y = 1.54 + i * .041 + (i > 4 ? .102 : 0);
        b.box(.412, .008, .015, .297 * s, y, .605, ink, { ry: -.19 * s });
        const x = .135 + .339 * (.5 + .5 * sin(i * 6.87 + s));
        b.sph(.021, x * s, y, .615 + .19 * (x - .29), ink);
      }
    }
    for (const s of sides) {
      const x = s * 3.28;
      b.cyl(.052, .085, 1.69, x, .038, .09, brass, gilt);
      b.cyl(.073, .244, .19, x, .038, .09, brass, gilt);
      for (let j = -1; j <= 1; j++) {
        const h = 1.91 - .21 * Math.abs(j);
        b.bar([x, 1.34, .09], [x + j * .25, h, .09], .043, brass, gilt);
        b.cyl(.058, .06, .264, x + .25 * j, h, .09, ivory);
        b.sph(.057, x + .25 * j, h + .33, .09, '#acffec', { sy: 1.91, ...glow });
      }
    }
  });
  const baton = part(root, b => {
    b.cyl(.024, .044, .834, 0, 0, 0, silver, spectral);
    b.cyl(.071, .054, .254, 0, -.159, 0, brass, gilt);
    b.sph(.065, 0, .841, 0, '#eaffff', glow);
  }, 0, 2.35, .49);
  const quartet = [-2.47, -.98, .98, 2.47].map((x, i) => {
    const cello = i === 3, instrument = mount(root, x, 0, -.32, cello ? 1.41 : .96);
    part(instrument, b => {
      for (const [r, y] of [[.364, -.29], [.289, .25]]) {
        b.sph(r, 0, y, 0, '#c55f29', { sy: 1.13, sz: .437, ...pearl });
        b.tor(r * .933, .024, 0, y, .085, '#ffbe66', { sy: 1.13, ...gilt });
      }
      b.sph(.214, 0, -.03, 0, '#be5024', { sy: 1.37, sz: .68, ...pearl });
      b.box(.132, .944, .088, 0, .244, 0, '#9a4830', pearl);
      b.box(.127, 1.053, .061, 0, .069, .114, ink, { rx: -.112 });
      b.box(.12, .29, .048, 0, -.56, .15, ink);
      b.sph(.086, 0, 1.213, .01, brass, gilt);
      b.box(.172, .062, .065, 0, -.131, .162, ivory);
      for (const s of sides) {
        for (const y of [.98, 1.103]) b.rod(.032, .10, s * .116, y, .02, 'x', ink);
        b.bar([s * .152, -.043, .115], [s * .109, -.235, .152], .015, ink);
        b.sph(.023, s * .152, -.043, .115, ink);
        for (const offset of [.014, .042]) b.bar([offset * s, -.32, .206], [offset * s, 1.11, .131], .006, silver, spectral);
      }
    });
    const bow = part(instrument, b => {
      b.rod(.012, 1.45, 0, 0, 0, 'x', silver, spectral);
      b.rod(.017, 1.52, 0, .062, 0, 'x', '#c89057', gilt);
      for (const s of sides) b.box(.057, .085, .047, .714 * s, -.007, 0, brass, gilt);
      b.box(.124, .091, .065, -.701, -.009, 0, ink);
    }, 0, -.06, .212);
    return t => {
      const phase = i * 1.6;
      instrument.position.y = (cello ? 1.73 : i === 0 ? 2.01 : 2.56) + .25 * sin(t * 1.89 + phase);
      instrument.rotation.set(.07 * sin(t + phase), -.114 * x, .128 * x + .159 * cos(t * 1.89 + phase));
      bow.rotation.z = .08 * sin(t * 3.2 + i);
      bow.position.x = .52 * sin(t * 4.12 + i * .58);
      bow.position.y = -.057 + bow.rotation.z * bow.position.x;
    };
  });
  return t => {
    baton.rotation.z = .71 * cos(4.12 * t);
    baton.position.y = 2.325 + .11 * sin(8.24 * t);
    for (const play of quartet) play(t);
  };
}
