// Fit the machines to the models' existing rollers, presses, vats and inspection lines.
import { brass, dark, ivory, metal, glow, mount, part, copies, series, sides, tau, smooth } from './rig.js';

export function bottling(s) {
  const pumps = [.3, .62].map((u, j) => {
    const g = mount(s, 6.28 + 29.32 * u, 1.1, -4);
    part(g, b => {
      b.cyl(.96, 1.28, .4, 0, 2.2, 0, '#23665c', { seg: 30 });
      b.cyl(.44, .44, .58, 0, 2.6, 0, brass, metal);
      b.tor(.88, .065, 0, 2.6, 0, brass, { rx: tau / 4, seg: 28 });
      b.box(3.35, .18, 3.35, 0, -.2, 0, dark);
      for (const z of sides) for (const x of sides) b.box(.12, .74, .12, x * 1.5, -.91, z * 1.5, '#377567');
      series(10, (i, a) => b.cyl(.12, .1, .19, Math.cos(a), .86, Math.sin(a), brass, metal));
    });
    const deck = part(g, b => {
      b.cyl(1.38, 1.4, .11, 0, 0, 0, '#a0bab5', { seg: 32, ...metal });
      series(10, (i, a) => {
        const x = Math.cos(a), z = Math.sin(a), col = j ? '#244736' : '#75361f';
        b.cyl(.127, .14, .37, x, .11, z, col, { seg: 10, metal: .3 });
        b.cyl(.06, .13, .14, x, .48, z, col);
        b.cyl(.05, .06, .16, x, .62, z, col);
        b.cyl(.066, .066, .033, x, .777, z, brass);
        b.cyl(.141, .145, .195, x, .226, z, i % 2 ? ivory : '#d36b38', { seg: 10 });
        b.sph(.048, x * 1.14, .325, z * 1.14, '#9c3425', { sy: 1.4 });
      });
    });
    const wheel = part(g, b => {
      b.tor(.46, .06, 0, 0, 0, '#d5583e');
      series(6, (_, a) => b.bar([0,0,0], [.45 * Math.cos(a), .45 * Math.sin(a), 0], .044, brass));
      b.rod(.13, .65, 0, 0, -.17, 'z', dark);
    }, 0, 2.27, 1.25);
    return t => {
      const beat = t * 1.65 + j * .5, u = beat % 1;
      deck.rotation.y = (Math.floor(beat) + smooth(u * 2.2)) * tau / 10;
      deck.position.y = .058 * smooth((u - .47) * 5) * smooth((1 - u) * 5);
      wheel.rotation.z = -beat * tau / 3;
    };
  });
  return t => pumps.forEach(f => f(t));
}

const gates = {
  // x, floor, z, clear width, height, belt start, speed, repeat distance, enamel
  airport: [11, -8.2, -4.4, 2.26, 3.22, -8, 1.7, 2.7, '#215d85'],
  jumbo: [12, 0, -42.4, 2.08, 3.3, -38, 1.5, 2.88, '#47798d'],
  robot: [-11, .2, -6.4, 3.1, 4.5, -47, 1.1, 6, '#e95c2d'],
  carworks: [46, .3, -4.2, 3.44, 3.58, 6.6, .9, 69 / 12, '#557e9c'],
  recycle: [-39, 6.7, -3.6, 2.16, 3.8, -55, 1.5, 23 / 14, '#56a882'],
  newspaper: [10, .2, -6, 1.96, 3.82, 3, 2.4, 11.4 / 13, '#297481'],
  choco: [32, .3, -4, 1.8, 2.95, 23.6, .7, 20.8 / 12, '#b64134'],
  steel: [40, .2, -7, 3.38, 4.3, 25.6, 4, 17.7, '#c96532']
};

export function inspection(s, id) {
  const [x, y, z, w, h, start, v, pitch, col] = gates[id];
  const g = mount(s, x, y, z), wide = w / 2, candy = id === 'choco', press = id === 'newspaper';
  const low = { airport: 1.64, jumbo: 1.5, robot: 1.36, carworks: .74, recycle: 1.74, newspaper: 2.66, choco: 1.63, steel: 1.63 }[id];
  const foil = candy ? brass : '#a9bec8', light = candy ? '#ffb840' : press ? '#fff0b7' : '#68fefa';
  part(g, b => {
    for (const e of sides) {
      b.box(.43, .22, .43, 0, 0, e * wide, dark);
      b.box(.26, h, .24, 0, .2, e * wide, col);
      for (const l of sides) b.rod(.055, h - .3, .17 * l, h / 2, e * wide, 'y', foil, metal);
      for (let i = 0; i < 4; i++) b.box(.36, .12, .32, 0, h - .95 + i * .2, e * wide, i % 2 ? dark : brass);
    }
    b.box(.73, .37, w + .45, 0, h, 0, col);
    b.box(.75, .102, w + .5, 0, h + .3, 0, foil, metal);
    b.box(.94, .64, .29, 0, h - .36, wide + .18, dark);
    b.box(.75, .37, .1, 0, h - .2, wide + .32, '#0f202c');
    for (let i = 0; i < 7; i++) b.box(.057, .05 + .03 * i, .06, -.27 + i * .09, h - .174, wide + .37, light, glow);
    if (candy) {
      b.lathe([[.17,0],[.17,.23],[.66,.86],[.66,1.05],[.6,1.05],[.6,.91],[.15,.22]], 0, h + .32, 0, brass, { seg: 24, ...metal });
      b.cyl(.6, .59, .08, 0, h + 1.18, 0, '#512719');
    }
    if (press) for (const e of sides) {
      b.box(.4, 1.36, .14, .5 * e, h - 1.25, wide * .82, '#adb8b6');
      b.rod(.12, w + .2, .5 * e, h - .3, 0, 'z', dark);
    }
    b.rod(.15, .12, 0, h + .46, wide, 'y', dark);
  });
  const lamp = part(g, b => b.sph(.135, 0, 0, 0, '#52ff9e', { sy: 1.62, glow: 2.7 }), 0, h + .63, wide);
  const slider = part(g, b => {
    b.box(.28, .16, w - .03, 0, 0, 0, dark);
    if (candy) for (let i = -1; i <= 1; i++) b.cyl(.102, .042, .26, 0, -.26, i * .28, brass, metal);
    else b.box(.095, .052, w - .12, 0, -.052, 0, light, glow);
    for (const e of sides) b.box(.48, .24, .33, 0, -.04, e * wide, foil, metal);
  });
  const piston = part(g, b => {
    for (const e of sides) b.cyl(.068, .068, 1, 0, 0, .34 * e, foil, metal);
  });
  const wheel = part(g, b => {
    b.rod(.37, .12, 0, 0, 0, 'z', col, { seg: 20 });
    b.tor(.32, .032, 0, 0, .067, foil, metal);
    series(6, (_, a) => b.rod(.065, .035, .21 * Math.sin(a), .21 * Math.cos(a), .065, 'z', dark));
    b.rod(.085, .2, 0, 0, 0, 'z', brass, metal);
  }, 0, 1.02, wide + .22);
  return t => {
    const phase = ((v * t + start - x) / pitch % 1 + 1) % 1;
    const pulse = id === 'robot' ? smooth((phase - .36) * 5) * smooth((1 - phase) * 5) : .5 + .5 * Math.cos(phase * tau);
    slider.position.y = low + (h - low - .23) * (1 - pulse);
    piston.position.y = slider.position.y;
    piston.scale.y = h - slider.position.y;
    wheel.rotation.z = -v * t * 2.8;
    lamp.visible = pulse > .42;
  };
}

// A flywheel drives a short-stroke coin press. The dies meet between feed steps.
export function mint(s) {
  const g = mount(s, 24.3, -8.65, -4.3);
  part(g, b => {
    for (const e of sides) {
      b.box(.28, 1.7, .2, 0, 0, .56 * e, '#236259');
      b.rod(.066, 1.38, .16, .83, .56 * e, 'y', brass, metal);
    }
    b.box(.75, .33, 1.42, 0, 1.46, 0, dark);
    b.box(3.6, .75, .82, 0, -.75, 0, dark);
    b.box(3.65, .09, .65, 0, .01, 0, '#394448');
    for (const e of sides) b.box(3.72, .07, .069, 0, .09, e * .34, brass, metal);
  });
  const fly = part(g, b => {
    b.tor(.61, .082, 0, 0, 0, brass, { seg: 32, ...metal });
    series(8, (_, a) => b.bar([0,0,0], [.61 * Math.sin(a), .61 * Math.cos(a), 0], .04, '#1f5754'));
    b.rod(.14, .84, 0, 0, -.32, 'z', dark);
    b.rod(.09, .15, 0, -.42, .04, 'z', ivory);
  }, 0, 1.78, .7);
  const ram = part(g, b => {
    b.cyl(.26, .24, .21, 0, 0, 0, brass, metal);
    b.cyl(.08, .08, 1.12, 0, .2, 0, '#adb6b4', metal);
  });
  const coins = copies(g, 7, b => {
    b.cyl(.225, .225, .052, 0, 0, 0, '#ffc535', { seg: 18, metal: .44 });
    b.tor(.173, .015, 0, .052, 0, brass, { rx: tau / 4 });
  }, (m, i, t) => {
    const u = (t * .86) % 1, x = (i - 3 + smooth(2 * u - .5)) * .54;
    m.position.set(x, .1, 0);
    m.scale.setScalar(Math.min(1, Math.max(.001, (1.87 - Math.abs(x)) * 4)));
  });
  return t => {
    fly.rotation.z = t * .86 * tau;
    ram.position.y = .185 + .43 * (1 - Math.cos(fly.rotation.z));
    coins(t);
  };
}
