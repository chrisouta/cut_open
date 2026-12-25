// Battleship Yamato as she was in 1945
import * as THREE from 'three';
import { put, one, slab, setZone, setOneMat, matOut, def } from './kit.js';
import { C } from './props.js';
import { person } from './people.js';
import { setPlan, topUp, R, room, rooms, F, W, L } from './plan.js';
import { hb, clamp, lerp, rnd, rr, pick } from './core.js';
import { house, rrect, lines, railCurve, railRun, drum, plateGeo, paint, mesh, railAround, deckGear, hoist, bilgeKeel } from './shape.js';
import { form as hullForm, hullMats, battlehull, trunkWalls, fillDeck, turret, boilerRoom, engineRoom, shafts, rudder, anchorGear, ports, sailors, moving, tick, resolve } from './navy.js';
import { FLAG } from './world.js';

const PI = Math.PI, H = PI / 2, ME = { metal: 1 }, GREY = '#747b7f', GREY2 = '#687074', DARKR = '#6e2a22';
const Y = { H: 1.6, P2: 4.7, P1: 7.7, Lo: 10.7, Mi: 13.5, U: 16.3, W: 19.0 }, NAME = { H: 'Hold', P2: 'Lower platform', P1: 'Platform deck', Lo: 'Lower deck', Mi: 'Middle deck', U: 'Upper deck', W: 'Weather deck' };
const spec = { half: 131.5, beam: 19.45, bilge: 4.2, top: 19, wl: 10.4, bulge: 1.2, fore: 28, aft: 48, bow: [1.45, 2.3], stern: [1.0, 3.6], run: 5, bulb: .9,
  stem: y => y < 3.6 ? 117 + 9.5 * Math.sqrt(clamp(y / 3.6, 0, 1)) : y < 10.4 ? lerp(126.5, 124.6, (y - 3.6) / 6.8) : lerp(124.6, 131.5, ((y - 10.4) / 8.6) ** 1.1), tail: y => -(96 + 22 * clamp(y / 7, 0, 1) ** .7 + 13.5 * Math.sin(clamp((y - 7) / 8, 0, 1) * H)) };
const hbf = hullForm(spec);
const P = { hand: ['ijn'], off: ['ijnoff'], cook: ['ijncook'], eng: ['ijneng'], gun: ['ijngun'], med: ['ijnmed'], steward: ['ijncook'], clerk: ['ijn'], shell: '#59646c', shellS: 1.12, dress: 1 };
const GUN = { len: 17.2, r: .92, r1: .42, bore: .23, gap: 3.05, y: 2.3, el: .05, lay: 1 }, PLAN = [[9.2, 5.0], [7.0, 7.3], [-6.5, 7.3], [-9.6, 5.2]];
const tur = (x, dir, pan, name, more) => ({ x, dir, pan, rb: 7.35, arm: .56, yArm: Y.Mi, y0: Y.H, h: 4.6, slope: 2.8, plan: PLAN, gun: GUN, levels: [Y.H, 5.4, 9.1, 12.8, 16.4, ...(more || [])], col: GREY, gunCol: '#6d7478', name, role: 'ijngun', officer: 'ijnoff', shell: '#59646c', shellS: 1.12, names: ['Powder handling room', 'Lower shell platform', 'Upper shell platform', 'Hoist machinery flat', 'Training gear flat', 'Barbette trunk'] });
const T1 = tur(56.5, 1, 20.9, 'No. 1 turret'), T2 = tur(33, 1, 24.7, 'No. 2 turret', [20.4]), T3 = tur(-60, -1, 20.9, 'No. 3 turret');
const S = { Y, order: ['H', 'P2', 'P1', 'Lo', 'Mi', 'U', 'W'], keelY: 1.6, machTop: Y.Lo, machinery: [-38, 21], citadel: [-71, 68], armourDeck: 'Mi', armourTh: .34, spec, barb: [T1, T2, T3], trunks: [{ x0: -14.5, x1: -4.5, w: 4.2, y0: Y.Lo, y1: 24.2 }],
  bulk: [112, 98, 84, 45, 21, 10, -1, -12.4, -25, -38, -50, -84, -97, -109] };

function hull(s) {
  S.mats = hullMats('ya', { wl: 10.4, red: DARKR, side: GREY, deckY: 19, armour: 13.4, teak: '#b3946a', teak2: '#8f7350' });
  battlehull(s, S); trunkWalls(S); ports(Y.U + 1.4, -124, 124, 2.7, .2); ports(Y.Mi + 1.4, 70, 122, 3, .3); ports(Y.Mi + 1.4, -120, -72, 3, .3);
}
function below(s) {
  for (const [a, b, n] of [[10, 21, 'Nos. 1 to 4'], [-1, 10, 'Nos. 5 to 8'], [-12.4, -1, 'Nos. 9 to 12']]) boilerRoom('H', a + .1, b - .1, 12, Y.Lo - .3, 'Boiler room, ' + n, 1, { fire: 'ijneng', off: 'ijnoff', pair: [-2.65, 2.65] }, [-4.6, 5]);
  engineRoom('H', -24.9, -12.5, 12, Y.Lo - .3, 'Forward engine room', { fire: 'ijneng', off: 'ijnoff' }); engineRoom('H', -37.9, -25.1, 12, Y.Lo - .3, 'After engine room', { fire: 'ijneng', off: 'ijnoff' });
  one(s, b => { // uptakes gathering twelve boilers into one funnel
    for (const x of [15.5, 4.5, -6.7]) { for (const d of [-2.65, 2.65]) b.bar([x + d, 7.4, -4.6], [x, Y.Lo - 2.4, -6.4], .85, '#6d6258', { seg: 12 }); const p = [[x, Y.Lo - 2.6, -6.4], [lerp(x, -9.5, .35), Y.Lo - .6, -9.7], [-9.5, Y.Mi - 1, -9.7], [-9.5, Y.Mi + .6, -3]]; for (let i = 0; i < 3; i++) b.bar(p[i], p[i + 1], 1.1, '#6d6258', { seg: 14 }); } for (const [z, r] of [[-2.2, 1.5], [1.4, 1.5]]) for (const x of [-12, -7.2]) b.cyl(r, r, 11, x, Y.Lo + 1.6, z, '#6d6258', { seg: 18 }); });
  shafts(s, [[-37, -88, 3.4, 9.9, 3, 3, 1], [-37, -88, 3.4, -9.9, 3, 3, -1], [-37, -104, 3.0, 4.5, 3, 3, 1], [-37, -104, 3.0, -4.5, 3, 3, -1]], DARKR); rudder(s, -114, 0, 6.6, 5.2, DARKR); rudder(s, -98, 0, 4.8, 3.6, DARKR);
  // magazines round each barbette, below the armour
  const bar = [T1, T2, T3].map(t => [t.x - 7.5, t.x + 7.5]), mach = [[-38, 21]], mag = [['powder', 'Powder magazine, 46 cm charges'], ['shells', 'Shell room, 46 cm'], ['ammo', '25 mm magazine'], ['powder', '15.5 cm magazine']];
  fillDeck('H', -71, 68, 8, [mag[0], 'pumps', mag[0], ['fuel']], [...bar, ...mach]); fillDeck('P2', -71, 68, 8, [mag[0], mag[2], mag[0]], [...bar, ...mach]); fillDeck('P1', -71, 68, 8, [mag[1], mag[3], ['plot', 'Main battery plotting room'], mag[2]], [...bar, ...mach]);
  fillDeck('Lo', -71, 68, 8, [['ammo', '12.7 cm magazine'], ['plot', 'Fire-control computing room'], ['control', 'Damage control centre'], ['dynamo', 'Turbo-generator room'], 'passage', ['radio', 'Receiving room'], 'pumps', ['dynamo', 'Diesel generator room'], 'shop'], [...bar, [-14.6, -4.4]], { sides: ['fuel'] });
  // ends of the ship
  fillDeck('H', 68, 113, 8, ['fuel', 'pumps', 'store', 'fuel', ['bare', 'Hydrophone compartment']]); fillDeck('P2', 68, 118, 8, ['store', 'fresh', 'freezer', 'store', 'water', ['radio', 'Hydrophone room']]); fillDeck('P1', 68, 121, 8, ['fresh', ['store', 'Paint store'], 'store', 'freezer', 'store', 'chain']);
  fillDeck('Lo', 68, 122, 8, ['berth', 'store', 'berth', 'berth', 'store', 'chain'], [], { sides: ['store', 'fuel'] });
  fillDeck('H', -96, -71, 8, ['fuel', 'pumps']); fillDeck('P2', -106, -71, 8, ['store', 'fresh', 'fuel', ['steering', 'Auxiliary steering room']]); fillDeck('P1', -112, -71, 8, ['fresh', 'store', 'shop', ['steering', 'Main steering gear']]); fillDeck('Lo', -118, -71, 8, ['berth', 'berth', 'store', 'berth', ['store', 'Aviation stores']], [], { sides: ['store'] });
}
function decks() {
  const bar = [T1, T2, T3].map(t => [t.x - 7.5, t.x + 7.5]), tr = [-14.6, -4.4];
  fillDeck('Mi', -121, 122, 8, ['berth', 'berth', 'heads', 'mess', 'berth', ['heads', 'Crew baths'], ['bakery', 'Tofu and bean-paste kitchen'], 'mess', ['laundry'], ['galley', 'Crew galley'], 'mess', 'sickbay', 'dental', 'berth', 'mess', 'office', 'berth', 'store', 'berth', 'berth', 'windlass'], [...bar, tr], { sides: ['berth', 'berth', 'heads', 'store'] });
  fillDeck('U', -98, 124, 8, ['cabins', 'cabins', ['wardroom', 'Officers’ wardroom'], ['admiral', 'Fleet commander’s quarters'], ['galley', 'Officers’ galley'], ['canteen', 'Canteen and lemonade plant'], 'mess', 'cabins', 'barber', 'post', ['wardroom', 'Warrant officers’ mess'], 'office', 'mess', 'rec', 'berth', 'mess', 'berth', 'berth', 'berth', 'windlass'], [...bar, tr], { sides: ['cabins', 'berth', 'mess', 'passage'] });
  const h = R('Mi', -124, -98.2, -8, 8, 'Aircraft hangar', { y: Y.U - .6, h: 3.1, floor: F.steel, wall: W.steel, light: L.work, k: .8 });
  for (const x of [-104, -116]) { h.put('floatplane', x, -2.6, .12, '#4c5f4a', .66); h.put('toolbox', x + 5, .1, 0, '#8f2b26'); for (let i = 0; i < 4; i++) h.p(i ? 'ijneng' : 'ijnoff', x + rr(-3, 4), rr(-5, .3), { act: pick(['work', 'work', 'idle']), tool: pick(['wrench', '']), must: 1, note: 'Getting a floatplane ready for the catapult.' }); } h.put('engine', -109, .2, 0, null, .7); h.put('engine', -100.2, -1.4, H, null, .7); h.put('float1', -110, -5.6, 0, '#4c5f4a'); h.put('float1', -121, -4.8, .1, '#4c5f4a'); for (let x = -122; x < -99; x += 2.6) h.back(pick(['workbench', 'shelves', 'rack', 'workbench']), x, 0, null, .5); for (const [x, z] of [[-122.4, -.6], [-121.6, -.4], [-112.6, -.4], [-106.6, -.2]]) h.put('barrel', x, z, 0, '#5f7a4c', .8); h.put('steps', -103.2, -.5, PI, '#c9a24a'); h.put('steps', -115.2, -.5, PI, '#c9a24a'); h.put('crate', -99.4, -.4, 0, null, .8);
  for (const [x, z, act, yaw, n] of [[-109.8, -.5, 'work', PI, 'Changing spark plugs on a fourteen-cylinder Zuisei engine.'], [-108.2, -.6, 'work', PI, ''], [-120.8, -3.6, 'work', PI, 'Patching a hole in a float.'], [-111, -4.4, 'work', PI, ''], [-118, -6.6, 'work', PI, ''], [-102, -6.6, 'work', PI, 'Folding the tail to get one more plane in.'], [-99.8, -.9, 'haul', PI, '']]) h.p('ijneng', x, z, { act, yaw, must: 1, tool: act === 'work' ? 'wrench' : '', note: n });
}

function top(s) {
  setZone('O'); setOneMat(matOut);
  // deckhouses, then the great tower
  const w = { win: ['porthole', 1.5, 2.6, '#8fb3bf', .15] };
  const D1 = rrect(-47, 24.5, 8.6, 3), D2 = rrect(-42, 24, 7.6, 3), up = [[-14.5, -4.5, -4.2, 4.2]];
  house(s, D1, 19, 21.7, GREY, { ...w, holes: [...up, [33, 0, 7.4]].slice(0, 1) }); house(s, D2, 21.8, 24.5, GREY, { ...w, holes: up });
  const lv = [[24.6, 27.4, 0, 18, 6.6], [27.5, 30.1, 1, 14.6, 5.4], [30.2, 32.6, 1.6, 13.8, 4.9], [32.7, 35.1, 2.2, 13.4, 4.6], [35.2, 37.6, 2.8, 13.6, 4.5], [37.7, 40.1, 3.4, 13.2, 4.3]];
  lv.forEach(([a, b, x0, x1, q], i) => house(s, rrect(x0, x1, q, q * .72, 4), a, b, GREY, { win: i >= 3 ? ['window', .9, 1.15, '#9cc3cf', 0] : ['porthole', 1.4, 2, '#8fb3bf', .1], winS: i >= 3 ? .82 : 1, roofPts: rrect(x0 - .5, x1 + .7, q + .6, q * .78, 4) }));
  for (const [y, x0, x1, q] of [[27.4, .2, 18, 6.7], [32.7, 1.2, 14.6, 5.5], [35.2, 1.8, 14.2, 5.2], [40.25, 3, 14, 4.9]]) railAround(rrect(x0, x1, q, q * .75, 2), y);
  one(s, b => { // air-defence platform, 15 m rangefinder, radar, and the main director
    const g = GREY; b.cyl(3.0, 3.4, 1.6, 8.2, 40.3, 0, g, { seg: 26 }); b.box(3.0, 2.3, 4.6, 8.2, 41.9, 0, g); b.box(1.9, 1.7, 15.4, 8.2, 42.2, 0, g); for (const z of [-7.8, 7.8]) { b.box(2.1, 1.9, .7, 8.2, 42.1, z, GREY2); b.box(.1, .8, .5, 9.3, 42.7, z, '#1d2a33', ME); } b.cyl(1.4, 1.7, 1.7, 7.6, 44.2, 0, g, { seg: 18 }); b.cyl(.9, 1.4, .6, 7.6, 45.9, 0, g, { seg: 18 });
    for (const z of [-4.6, 4.6]) { b.box(.2, 2.6, 4.2, 8.4, 44.1, z, '#4a5256'); for (let i = 0; i < 7; i++) b.box(.4, 2.6, .05, 8.6, 44.1, z - 1.9 + i * .63, '#33393d'); } for (const z of [-3.6, 3.6]) { b.cyl(.2, .55, .9, 13.4, 38.4, z, GREY2, { rz: -H, mid: 1, seg: 12 }); }
    b.bar([5, 44, 0], [3.6, 51, 0], .12, g); b.box(.1, .1, 7, 4.2, 48, 0, g);
    // funnel: raked, capped, cut open where the hull is
    const n = 36, el = (y, o = 0) => k => { const a = k / n * PI * 2, t = (y - 24.6) / 14, r = lerp(1, .86, t); return [-9.5 - t * 6.2 + Math.cos(a) * (5.2 * r + o), y + Math.sin(0), Math.sin(a) * (3.7 * r + o)]; };
    for (const [y0, y1, c] of [[24.6, 29, g], [29, 33.6, g], [33.6, 37.2, g], [37.2, 38.8, '#24282a']]) { const p = el(y0), q = el(y1), pi = el(y0, -.22), qi = el(y1, -.22); for (let k = 0; k < n; k++) { quadS(b, p(k), p(k + 1), q(k + 1), q(k), c); quadS(b, pi(k + 1), pi(k), qi(k), qi(k + 1), '#2a2522'); } }
    for (const y of [29, 33.6, 38.8]) { const p = el(y, .12); for (let k = 0; k < n; k++) b.bar(p(k), p(k + 1), .09, y > 38 ? '#24282a' : GREY2, { seg: 4 }); } for (const z of [-3.9, 3.9]) b.bar([-6, 25, z], [-12.4, 38.4, z * .9], .16, GREY2, { seg: 6 }); for (let y = 26; y < 38; y += .5) b.box(.5, .04, .04, -9.5 - (y - 24.6) / 14 * 6.2 + 4.8, y, 1, '#33393d');
    // mainmast: raked tripod with radar, ensign gaff
    b.bar([-28, 24.4, 0], [-34, 47, 0], .5, g, { seg: 12 }); for (const z of [-3.4, 3.4]) b.bar([-24, 24.4, z], [-31.4, 38, 0], .34, g, { seg: 9 }); b.box(3.4, .2, 3.4, -31.6, 38, 0, g); b.box(.14, .14, 10, -32.8, 42.6, 0, g); b.bar([-32.4, 41, 0], [-39, 45, 0], .1, g); for (const z of [-1.1, 1.1]) for (let i = 0; i < 5; i++) b.box(.06, .06, 1.6, -34.4, 39 + i * .8, z, '#33393d');
    // after control tower with its 10 m rangefinder
    b.cyl(2.2, 2.6, 5.4, -37, 24.5, 0, g, { seg: 18 }); b.box(2.6, 1.8, 3.2, -37, 29.9, 0, g); b.box(1.4, 1.2, 10.4, -37, 30.2, 0, g); b.cyl(1.1, 1.3, 1, -37, 31.7, 0, g, { seg: 14 });
    // secondary turret drums
    b.cyl(3.3, 3.3, 4.2, 19.6, 24.5, 0, g, { seg: 22 }); b.cyl(3.3, 3.3, 1.0, -45, 24.5, 0, g, { seg: 22 }); });
  put('sec155', 19.6, 28.9, 0, 0, GREY); put('sec155', -45, 25.6, 0, PI, GREY);
  for (const s of [-1, 1]) {
    [[9, 22.0, 12.6], [0, 22.0, 13.4], [-9.5, 22.0, 13.4], [4.5, 25.8, 9.6], [-5, 25.8, 9.8], [-19, 22.0, 12.8]].forEach(([x, y, z], i) => { put('twin127', x, y, s * z, s * -H + (i - 2) * .06 * s, GREY); one(s_, b => { b.cyl(2.6, 2.4, .3, x, y - .3, s * z, GREY, { seg: 18 }); b.cyl(1.3, 1.5, y - 19.3, x, 19, s * z, GREY2, { seg: 14 }); }); for (let k = 0; k < 5; k++) { const a = rr(0, 6.28); person('ijngun', x + Math.cos(a) * 2.3, y + .02, s * z + Math.sin(a) * 2.3, { act: pick(['haul', 'look', 'idle', 'work']), where: '12.7 cm high-angle guns', pri: 1 }); } });
    // machine guns: clustered amidships, on the turrets' flanks and right aft
    const aa = []; for (let x = -44; x < 24; x += 6.2) aa.push([x, 19, 16.4]); for (let x = -38; x < 20; x += 8) aa.push([x, 21.85, 10.2]); for (const x of [72, 80, 45, -76, -84, -92, -124]) aa.push([x, 19, Math.min(9, hb(x, 19) - 2.6)]);
    for (const [x, y, z] of aa) { if (y > 20) one(s_, b => { b.cyl(2.3, 2.2, .18, x, y - .18, s * z, GREY, { seg: 16 }); b.bar([x, y - .2, s * z], [x, 19.4, s * 8.4], .14, GREY2); }); put('triple25', x, y, s * z, s * -H + rr(-.4, .4), GREY); for (const [dx, dz, act] of [[-1.1, .5, 'look'], [1.0, .6, 'haul'], [.2, -1.2, 'idle']]) if (rnd() < .8) person('ijngun', x + dx, y + .02, s * (z + dz * -1), { act, where: '25 mm machine guns', yaw: s > 0 ? rr(-.8, .8) : PI + rr(-.8, .8), pri: 1, note: 'Closed up at a triple 25 mm mount. Yamato carried about 150 of these barrels by the end.' }); for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2; put('ammobox', x + Math.cos(a) * 1.9, y, s * z + Math.sin(a) * 1.9, -a, '#6d7478', .8); } }
    for (const [x, y] of [[-3.5, 28.4], [-8, 28.4], [-15.5, 28.4], [-19.5, 28.4]]) { one(s_, b => { b.cyl(1, 1, .2, x, y - .2, s * 6.4, GREY, { seg: 14 }); b.cyl(.35, .5, y - 24.6, x, 24.5, s * 6.4, GREY2, { seg: 9 }); }); put('searchlight', x, y, s * 6.4, s > 0 ? 0 : PI, GREY, 1.15); }
    put('catapult', -109, 19, s * 9.4, s * -.06, GREY); put('launch', -84, 19.1, s * 10.4, 0, GREY, .95);
    for (const x of [100, 88, -70, -100]) put('mushvent', x, 19, s * 4, 0, GREY, 1.2); for (let x = 74; x < 104; x += 7) put('mushvent', x, 19, s * 2.4, 0, GREY);
  }
  put('floatplane', -108, 20.75, 9.4, .06, '#4c5f4a', .92); put('floatplane', -112, 19.3, -2.4, .35, '#4c5f4a', .92); put('aircraneN', -128.4, 19, 0, PI + .5, GREY);
  one(s, b => { for (const s2 of [-1, 1]) b.box(.16, 1.2, 9.4, 76, 19, s2 * 4.2, GREY, { ry: s2 * .55 }); b.bar([124, 19, 0], [127, 25, 0], .07, GREY); b.bar([-130, 19, 0], [-132, 26, 0], .07, GREY); b.sph(.7, 131.3, 17.6, 0, '#c9a24a', { sx: .35, seg: 14 }); for (const z of [-4.6, 4.6]) b.box(26, .06, .25, -106, 19, z, '#4a5256'); });
  const nearAA = (x, z) => [72, 80, 45, -76, -84, -92, -124].some(q => Math.abs(x - q) < 2.8) || Math.abs(x + 109) < 9 && Math.abs(z) < 13;
  deckGear(19, 48, 100, x => hb(x, 19) - 1.7, ['escape', 'dklocker', 'mushvent', 'coil', 'bitts', 'firepost', 'winchs', 'dklocker'], { skip: nearAA, col: GREY }); deckGear(19, -128, -52, x => hb(x, 19) - 1.7, ['escape', 'dklocker', 'mushvent', 'coil', 'bitts', 'dklocker'], { skip: nearAA, col: GREY });
  hoist([4.2, 47.6, 4.2], [2.4, 33, 5.4], 9); hoist([4.2, 47.6, -4.2], [2.4, 33, -5.4], 7); bilgeKeel(s, -52, 56, 2.0, '#6e2620', 1.4);
  anchorGear(s, 104, 19, GREY); railCurve(-129, 129.5, 19, x => hb(x, 19) - .2, x => Math.abs(x + 109) < 6);
  lines(s, [[[127, 25, 0], [8, 47, -2]], [[127, 25, 0], [8, 47, 2]], [[4, 50, 0], [-34, 46, 0]], [[4.2, 48, 3], [-33, 43, 4.6]], [[4.2, 48, -3], [-33, 43, -4.6]], [[-34, 46, 0], [-131, 24, 0]], ...[-3, -1, 1, 3].map(z => [[4.2, 48, z], [2, 30.2, z * 1.4]])], '#23282b');
  setZone(null); setOneMat(null);
}
const quadS = (b, a, c, d, e, col) => { const v = [a, c, d, a, d, e], n = new THREE.Vector3().crossVectors(new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]), new THREE.Vector3(d[0] - a[0], d[1] - a[1], d[2] - a[2])).normalize().negate(), g = new THREE.BufferGeometry(); const w = [a, d, c, a, e, d]; g.setAttribute('position', new THREE.Float32BufferAttribute(w.flat(), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(w.flatMap(() => [n.x, n.y, n.z]), 3)); b.add(g, col); };
let s_ = null;

function towerRooms() {
  const q = (y, h, x0, x1, w, type, name, o) => { const r = room('W', x0, x1, -w, w, type, name, { y, h, wall: null, ...o }); r.deck = ''; return r; };
  // two deckhouse levels round the uptake
  let x = -46; for (const [a, b, t, n] of [[-46, -37, 'berth', 'Machine-gunners’ berthing'], [-37, -27, 'mess', 'Gunners’ mess'], [-27, -15, 'cabins', 'Officers’ cabins'], [-4, 5, 'galley', 'Officers’ galley'], [5, 14.5, 'admiral', 'Captain’s cabin'], [14.5, 23.5, 'office', 'Ship’s office']]) q(19.03, 2.55, a, b, 6.8, t, n);
  for (const [a, b, t, n] of [[-41, -31, 'ammo', 'Ready-use ammunition'], [-31, -15, 'radio', 'After radio room'], [-4, 6, 'radio', 'Main radio room'], [6, 15.5, 'cic', 'Radar room']]) q(21.92, 2.45, a, b, 5.8, t, n);
  q(24.76, 2.5, 1.6, 15.5, 5, 'plot', 'Operations room'); q(27.66, 2.3, 2.6, 13, 4, 'cabins', 'Bridge sleeping cabins'); q(30.36, 2.1, 3, 12.6, 3.6, 'radio', 'Signal office'); q(32.86, 2.1, 3.2, 12.2, 3.4, 'plot', 'Chart room');
  let r = R('W', 3.6, 12.6, -3.7, 3.7, 'Compass bridge', { y: 35.36, h: 2.1, floor: F.teak, light: L.gold, k: .85 }); r.put('wheel', 11, 0, H); r.put('binnacle', 11.9, -1.2, H); r.put('telegraph', 11.6, -2.4, H); r.put('telegraph', 11.6, 2.4, H); r.back('chart', 6, 0, null, .6);
  r.p('ijn', 10.2, 0, { act: 'haul', yaw: H, must: 1, note: 'Quartermaster at the wheel.' }); r.p('ijnoff', 10.8, -1.9, { act: 'look', tool: 'glasses', yaw: H, must: 1, note: 'Navigating officer.' }); r.p('ijnoff', 6, -1.6, { act: 'work', yaw: PI, must: 1 }); r.walk('ijnoff', 5, .2, 9.4, .2, { must: 1, note: 'Officer of the watch.' });
  r = R('W', 4, 12.4, -3.5, 3.5, 'Combat bridge', { y: 37.86, h: 2.1, floor: F.teak, light: L.gold, k: .85 }); for (const z of [-2.4, -1, .3, 1.8]) r.put('binocular', 11.6, z, H); r.put('plot', 6.5, -1.6, 0, null, .7);
  r.p('ijnoff', 10.4, -.4, { act: 'idle', yaw: H, coat: '#1c2234', name: 'Captain Kōsaku Aruga', note: 'Yamato’s last commanding officer. He took over in November 1944.', must: 1 }); r.p('ijnoff', 8.6, -2.2, { act: 'idle', yaw: H, coat: '#1c2234', note: 'Staff officer reading the latest signals.', tool: 'letter', must: 1 }); for (const z of [-2.4, -1, .3]) r.p('ijn', 11, z, { act: 'look', yaw: H, must: 1, note: 'Lookout at the big binoculars.' });
  r = R('W', 3, 13.5, -4.6, 4.6, 'Air-defence platform', { y: 40.28, h: 2, floor: null, ceil: null, lampAt: null, lamps: false, k: .1 }); r.open = 1; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, X = 8.2 + Math.cos(a) * 4.7, z = Math.sin(a) * 4.5; r.put('binocular', X, z, H - a); r.p('ijn', X - Math.cos(a) * .55, z - Math.sin(a) * .55, { act: 'look', yaw: H - a, note: 'Searching his own slice of sky.' }); }
}
function crew(s) {
  for (const [name, y, h, a, b, z] of [['Foredeck', 19, 4, 66, 130, 18], ['Seaplane deck', 19, 4, -131, -72, 18], ['Weather deck', 19, 3, -72, 66, 19]]) rooms.push({ deck: '', x0: a, x1: b, z0: -z, z1: z, y, h, name, open: 1 });
  const hands = (x0, x1, n, where, roles, acts, tools) => { for (let i = 0; i < n; i++) { const x = rr(x0, x1), w = hb(x, 19) - 1.4; if (w < 1) continue; const z = rr(-w, w), act = pick(acts); person(pick(roles), x, 19.02, z, { act, to: act === 'walk' ? [clamp(x + rr(-14, 14), x0, x1), 19.02, clamp(z, -w * .6, w * .6)] : undefined, tool: act === 'scrub' ? 'bucket' : pick(tools), where, pri: 1 }); } };
  hands(66, 122, 75, 'Foredeck', ['ijn'], ['walk', 'scrub', 'scrub', 'idle', 'work', 'haul'], ['', '', 'broom']); hands(-128, -74, 60, 'Seaplane deck', ['ijn', 'ijneng'], ['walk', 'work', 'idle', 'haul'], ['', 'wrench']); hands(-50, 46, 40, 'Weather deck', ['ijn', 'ijngun'], ['walk', 'idle'], ['', 'shell']);
  for (let i = 0; i < 24; i++) person('ijn', 84 + (i % 8) * 1.3, 19.02, -2.4 + (i / 8 | 0) * 1.7 - 2, { act: 'wave', yaw: H, hat: 'none', where: 'Foredeck', pri: 2, note: 'Morning exercises on the foredeck.', phase: .3 }); person('ijnoff', 96, 19.02, -2.6, { act: 'wave', yaw: -H, where: 'Foredeck', must: 1, phase: .3, note: 'Leading the morning exercises.' });
  for (const [x, z] of [[-108, 7.4], [-105, 7.6], [-112, 11.4]]) person('ijneng', x, 19.02, z, { act: 'haul', where: 'Seaplane deck', must: 1, note: 'Readying the catapult.' }); topUp();
}

export const form = { id: 'yamato', seed: 1941, sheer: [2.6, .9, 131.5, 2.6], sheerY: [4, 15], hb: hbf, hull: [-136, 136, 0, 20, 19], keelY: 1.6, lamp: [-136, 136, 0, 48, 8, 2.75, 4], indoors: 'float z=abs(p.z);return p.y>18.9?step(z,p.y>24.6?5.6:7.6):1.;',
  zone: { top: 1e4, s: 8.05, p: -8.05, sCut: 8, pCut: -7.4 }, target: { crew: 2767 }, cut: { max: 21.5, min: -14, def: .62, x: [-119, 116], open: 52, lifted: 66, seaMin: -18 }, bounds: { x: 150, y0: -6, y1: 56 } };
const PL = [
  ['The guns', [['No. 1 turret', 58, 13, 0, 42, 10, 6, .62, 'Three 46 cm guns, the largest ever sent to sea. The turning part weighed about 2,500 tonnes, as much as a destroyer of the day, and reached down five decks.'], ['Shell platform', 56.5, 10.4, 0, 17, 6, 7, .62, 'Shells stand upright in rings. Each armour-piercing round weighed 1,460 kg, so men moved them with winches and line, never by hand.'], ['Powder handling room', 33, 3.2, 0, 16, -6, 8, .62, 'Six bags of powder made one full charge. The magazines sat below the waterline, behind the thickest armour in the ship.'], ['Superfiring turrets', 38, 25, 0, 52, 40, 16, .62, 'No. 2 turret fires over No. 1, with a triple 15.5 cm turret stepped above both.'], ['Machine guns amidships', -8, 23, 10, 44, 24, 24, 20, 'Twin 12.7 cm mounts and rows of triple 25 mm guns, added until almost no deck was left free.']]],
  ['The tower', [['Combat bridge', 8.6, 38.8, 0, 15, 22, 7, .62, 'The captain fought the ship from here, some 27 metres above the sea.'], ['Compass bridge', 8.4, 36.4, 0, 15, -14, 7, .62, 'Day-to-day steering and navigation, one level below the combat bridge.'], ['Air-defence platform', 8.2, 41.4, 0, 19, 30, 24, .62, 'Lookouts ring the top of the tower, each with his own slice of sky, under the 15-metre rangefinder.'], ['Operations room', 8.5, 26, 0, 17, -8, 7, .62, 'Radar, radio and lookout reports come together on the plotting tables.'], ['The tower', 7, 33, 0, 46, 30, 10, .62, 'Bridges, radio rooms and rangefinders stacked in one slim tower.']]],
  ['Living aboard', [['Crew galley', ...ROOM('Crew galley'), 'Rice steamed in big kettles, three times a day, for some 2,800 men.'], ['Mess deck', ...ROOM('Mess deck'), 'Rice, miso soup, fish and pickles, eaten at long tables.'], ['Canteen and lemonade plant', ...ROOM('Canteen and lemonade plant'), 'Yamato bottled her own ramune, a fizzy lemonade, and made ice cream too.'], ['Fleet commander’s quarters', ...ROOM('Fleet commander’s quarters'), 'She was roomy and partly air-conditioned. Envious destroyer crews called her the Hotel Yamato.'], ['Morning exercises', 88, 20, -2, 30, 24, 18, 21.5, 'The watch below turns out on the foredeck.']]],
  ['Below the armour', [['Boiler rooms', 4.5, 5.6, 0, 40, 10, 7, .62, 'Twelve oil-fired boilers feed four sets of turbines: 150,000 horsepower for 27 knots.'], ['Engine rooms', -25, 5.4, 0, 30, -8, 7, .62, 'Steam spins the turbines, gears slow it down, and four shafts carry it aft.'], ['Aircraft hangar', -111, 17, 0, 28, -14, 8, .62, 'Floatplanes went below on a lift at the stern and were shot off the catapults to spot for the guns.'], ['Propellers and rudders', -104, 4.4, -3, 42, 232, 2, .62, 'Four bronze screws six metres across, and two rudders set one behind the other.'], ['Armoured citadel', -2, 12, 0, 150, 6, 5, .62, 'A box of armour half the length of the ship protects guns, magazines and engines. The dark plates in the cut are its deck and end walls.']]]
];
function ROOM(name) { return [name]; }        // filled in once the plan is laid out
const TOUR = ['Armoured citadel', 'No. 1 turret', 'Shell platform', 'Boiler rooms', 'Engine rooms', 'Crew galley', 'Canteen and lemonade plant', 'Combat bridge', 'Machine guns amidships', 'Propellers and rudders'];

const ya = {
  title: 'Yamato cutaway', form, whole: 'Whole ship', hint: '“gunner”, “galley” or “bridge”', aboard: 'aboard', tour: TOUR, start: 'Hoisting the colours',
  sub: n => `The largest battleship ever built, as she was in 1945, with ${n} men aboard.`, places: PL,
  decks: S.order.slice().reverse().map((id, i, a) => ({ id, y: Y[id], top: i ? Y[a[i - 1]] : 21.7, name: NAME[id], low: Y[id] < 10.4 })), deckNames: { '': 'Superstructure' },
  view: { t: [4, 20, 0], span: 292, h: 84, az: 13, el: 7, narrow: { t: [30, 20, 0], d: 300, az: 44, el: 11 }, deck: [6, 52, 6, 590] },
  world: { x: 166, z: -80, y: -8.5, draft: 10.4, bow: 125, stern: -121, scale: { from: 131.5, len: 263 }, plate: 'YAMATO   ·   KURE NAVAL ARSENAL   ·   1941, AS IN 1945', smoke: [[-16, 39, .6, 70]], gulls: [[-150, -100, 24, 46, 14], [70, 120, 24, 46, 8]], flags: [[-39, 45, 4.6, 3, FLAG.sun]] },
  steps: [['Plating a 263-metre hull', s => { s_ = s; moving.length = 0; const map = {}; S.order.forEach((id, i) => { map[id] = [Y[id], (S.order[i + 1] ? Y[S.order[i + 1]] : 21.7) - Y[id] - (S.order[i + 1] === 'Mi' ? .36 : .18)]; }); setPlan(map, P); hull(s); }],
    ['Lowering in boilers and turbines', s => below(s)], ['Mounting nine 46 cm guns', s => { for (const t of [T1, T2, T3]) turret(s, t); }], ['Fitting out the crew’s decks', () => decks()], ['Raising the tower', s => { top(s); towerRooms(); }], ['Calling all hands', s => { crew(s); ya.places = resolve(PL, .62); }]],
  update: t => tick(t)
};
export default ya;
