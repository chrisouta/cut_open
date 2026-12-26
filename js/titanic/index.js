// RMS Titanic, 1912
import { form, Y, hb, FUNNELS } from './form.js';
import { buildHull, buildSuper } from './ship.js';
import { boilerRooms, engineRoom, turbine, shafts, updateMachinery, starboard, resetMachinery } from './machinery.js';
import { buildRooms, DECKS, setScene, CAT, cars, resetRooms, updateCourt } from './rooms.js';
import { liftK } from '../people.js';
import { FLAG } from '../world.js';
import { U, lerp } from '../core.js';

// x, y, z in ship space, then distance, bearing from abeam (deg), elevation (deg), cut
const PL = [
  ['On deck', [
    ['The bridge', 70.5, 29.4, 0, 17, 24, 13, 3.4, 'Captain Smith stands by the telegraphs while a quartermaster steers from the enclosed wheelhouse behind him.'],
    ['Crow’s nest', 88.8, 38.6, 0, 15, 40, 8, 3.4, 'Two lookouts share the nest for two hours at a time, some 29 metres above the sea.'],
    ['Marconi room', 50.4, 29.2, -1, 10, 6, 10, 3.4, 'Two operators work a five-kilowatt set, powerful enough to reach other ships 400 miles off by day and much farther by night.'],
    ['Gymnasium', 31.3, 29.1, -1, 15, -8, 12, 3.4, 'Rowing machines, exercise cycles and a mechanical camel, with an instructor in white flannels.'],
    ['Lifeboats', -40, 29.6, -12, 42, 190, 16, 3.4, 'Twenty boats with room for 1,178 people. That was more than the rules of 1912 asked for, and barely half the number aboard.'],
    ['Forecastle and anchors', 118, 23.6, 0, 34, 28, 20, 3.4, 'Capstans, bollards and the spare anchor. Seamen scrub down and overhaul the cable gear.'],
    ['Poop deck', -114, 24, 0, 34, -24, 18, 3.4, 'Third class had the stern for its promenade, shared with the docking bridge and the dogs out for a walk.']]],
  ['First class', [
    ['Grand staircase', 40.5, 25.5, 0, 24, 10, 7, 3.4, 'Oak panelling, a glass dome and a carved clock. The stairs run down through the decks to the reception room.'],
    ['Lounge', 6.5, 26.5, -2, 22, -4, 8, 3.4, 'Modelled on Versailles, for reading, cards, tea and talk.'],
    ['Smoking room', -54.4, 26.5, -2, 19, 4, 9, 3.4, 'Mahogany, stained glass and an open fire. By custom, gentlemen only.'],
    ['Dining saloon', 6.5, 18, -2, 24, 4, 9, 3.4, 'The largest room afloat in its day, with seats for more than 500 at a sitting.'],
    ['Reception room', 34, 18, 0, 19, 12, 8, 3.4, 'Wallace Hartley’s musicians play before dinner at the foot of the staircase.'],
    ['À la carte restaurant', -56.5, 23.6, -1, 18, -10, 8, 3.4, 'Run by Luigi Gatti as his own business, for passengers who wanted to dine apart.'],
    ['Swimming bath', 47, 12.9, 0, 15, 8, 8.5, 3.4, 'Heated sea water, a shilling a swim. One of the first pools on any liner.'],
    ['Turkish bath', 37.8, 12.8, -1, 13, -8, 11, 3.4, 'Blue-green tiles, bronze lamps and loungers in the cooling room.'],
    ['Squash court', 80.7, 11.8, 0, 17, 10, 8, 3.4, 'Two decks high, just ahead of the boilers. Fred Wright gives lessons.']]],
  ['Second and third class', [
    ['Second-class library', -69, 20.7, -1, 19, 6, 9, 3.4, 'Sycamore panelling, writing desks and a lending library.'],
    ['Second-class dining saloon', -65, 18, -1, 21, -6, 9, 3.4, 'Long tables, swivel chairs and a piano, one bulkhead aft of the galley.'],
    ['Third-class open space', 93, 18, 0, 26, 12, 9, 3.4, 'Under the forward well deck, where a dance has started.'],
    ['Third-class dining saloon', 6.5, 12.9, 0, 23, 2, 9, 3.4, 'Fresh bread, meat and fruit every day, better than most emigrants had ever been served at sea.'],
    ['General room', -114.6, 20.8, 0, 15, -10, 11, 3.4, 'Third class had a piano of its own, and passengers brought the fiddles.'],
    ['Forward well deck', 87.5, 21, 0, 27, 20, 22, 3.4, 'Open air for third class, between the cargo hatches and cranes.']]],
  ['Working the ship', [
    ['Boiler room 5', 50.5, 5.6, 0, 26, 8, 7, 3.4, 'Firemen feed double-ended boilers from both sides while trimmers wheel coal from the bunkers. The ship burned some 600 tons a day.'],
    ['Reciprocating engines', -34.4, 7.6, -3, 27, 14, 8, 3.4, 'Two four-cylinder engines of 15,000 horsepower each, about as tall as a three-storey house.'],
    ['Turbine', -53.5, 5, 0, 19, -14, 9, 3.4, 'It takes the exhaust steam from both engines and turns the centre screw. The casing is opened here to show the blading.'],
    ['Dynamos', -72.4, 3.8, 0, 18, 8, 12, 3.4, 'Four 400-kilowatt sets light some 10,000 lamps and drive lifts, cranes, fans and kitchen machines.'],
    ['Propellers and rudder', -118, 5.6, -2, 34, 236, 1, 3.4, 'Two bronze wing screws over seven metres across, with the smaller centre screw working in front of the rudder.'],
    ['Galley', -21.5, 18, 0, 17, -4, 10, 3.4, 'Coal ranges, copper pans and a running line of stewards. The galleys turned out more than 6,000 meals a day.'],
    ['Post office', 91, 10.5, 0, 14, 8, 10, 3.4, 'RMS stands for Royal Mail Ship. Five sea post clerks sorted mail on the way over.'],
    ['“Scotland Road”', 22, 15.5, -7, 30, 4, 7, -5.6, 'The crew’s nickname for the long passage on E deck, the quickest way from one end of the ship to the other.'],
    ['Hold and motor car', 98.6, 2.9, 0, 13, 14, 12, 3.4, 'A Renault town car, listed on the cargo manifest, travels in the forward hold.'],
    ['Ship’s cat', CAT[0], CAT[1], CAT[2], 6, 24, 16, 3.4, 'There is a cat under the tables in the first-class dining saloon. Nobody has told the stewards.']]]
];
const TOUR = ['Reciprocating engines', 'Boiler room 5', 'Swimming bath', 'Third-class dining saloon', 'Galley', 'Dining saloon', 'Grand staircase', 'Smoking room', 'The bridge', 'Propellers and rudder'];

const star = (g, w, h) => { g.fillStyle = '#c01f26'; g.beginPath(); g.moveTo(w, 0); g.lineTo(0, 0); g.lineTo(w * .3, h / 2); g.lineTo(0, h); g.lineTo(w, h); g.fill(); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? .15 : .36) * h; g.lineTo(w * .66 + Math.cos(a) * r, h * .52 + Math.sin(a) * r); } g.fill(); };
const blue = (g, w, h) => { g.fillStyle = '#1f2f5f'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, 0); g.beginPath(); g.rect(0, 0, w / 2, h / 2); g.clip(); g.lineCap = 'butt'; for (const [c, k] of [['#fff', 14], ['#c8202f', 5]]) { g.strokeStyle = c; g.lineWidth = k; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h / 2); g.moveTo(w / 2, 0); g.lineTo(0, h / 2); g.stroke(); } for (const [c, k] of [['#fff', 18], ['#c8202f', 10]]) { g.strokeStyle = c; g.lineWidth = k; g.beginPath(); g.moveTo(w / 4, 0); g.lineTo(w / 4, h / 2); g.moveTo(0, h / 4); g.lineTo(w / 2, h / 4); g.stroke(); } g.restore(); };

export default {
  form, decks: DECKS.map(d => ({ ...d, low: d.y < 11 })), whole: 'Whole ship', places: PL, tour: TOUR, hint: '“stoker”, “cabin” or “violin”', aboard: 'aboard',
  sub: n => `Ten decks, 29 boilers and ${n} people going about their day.`, start: 'Raising steam',
  view: { t: [5, 24, 0], span: 297, h: 95, az: 13, el: 7, narrow: { t: [18, 19, 0], d: 330, az: 47, el: 12 }, deck: [8, 52, 6, 600] },
  world: { x: 168, z: -78, y: -8.5, draft: 10.54, bow: 134, stern: -122, scale: { from: 134.5, len: 269 }, plate: 'R.M.S. TITANIC   ·   HARLAND & WOLFF, BELFAST, SHIP NO. 401   ·   1912',
    smoke: FUNNELS.map((f, i) => [f - 3.7, 52.6, i === 3 ? .25 : 1, i === 3 ? 14 : 64]), gulls: [[-150, -100, 24, 52, 18], [60, 110, 24, 52, 8]], flags: [[-88.9, 61.5, 4.4, 2.6, star], [85.4, 61.2, 4.6, 2.6, FLAG.stars(8, 6)], [-135.5, 28.3, 5, 2.7, blue]] },
  steps: [
    ['Laying the keel and plating the hull', s => { resetMachinery(); resetRooms(); setScene(s); buildHull(s); }],
    ['Lighting the furnaces in six boiler rooms', s => boilerRooms(s)], ['Lowering in the engines and shafts', s => { engineRoom(s); turbine(s); shafts(s); }],
    ['Raising the funnels, masts and lifeboats', s => buildSuper(s)], ['Furnishing the saloons and cabins', s => buildRooms(s)]],
  update(t) { updateMachinery(t); updateCourt(t); for (const c of cars) c.m.position.y = lerp(c.y0, c.y1, liftK(t, c.ph, c.T)); const v = U.uCut.value > 5.2; for (const m of starboard) m.visible = v; }
};
