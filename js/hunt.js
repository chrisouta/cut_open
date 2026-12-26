// "Find them": eight people and places to look for in each model. The same eight for everybody.
import { T, F } from './lang.js';
import { chime } from './sound.js';
const $ = id => document.getElementById(id), N = 8;
let app = {}, id = '', list = [], t0 = 0, took = 0, open = false;

// picks that a wall hides from every side
const HIDDEN = { ice: [632140003, 3719732815, 2083432456], 'empire-state': [19171257], 'oil-platform': [1902253807, 2423038214], 'hoover-dam': [829227642], colosseum: [1206833928, 183729491, 308589551], castle: [840557520], kowloon: [702846787], river: [3305164785], starship: [1171737558], station: [2160893499], moonbase: [1000894248], deep: [634665691], ski: [1375552138], undercity: [3549107143], santa: [384727442], volcano: [3326693565, 2655566763], tulou: [1142933367], nightex: [2586101220], funpark: [2542416653], ants: [1988250053], lighthouse: [1104620492], zoo: [1445034018], baths: [2965435793], viking: [3123219060], maya: [2427535740], dragon: [2015165784], onsen: [3732836734], beehive: [588998255], robot: [662645064, 3328656014, 18453938], mall: [2562422103], farm: [1835018295], newspaper: [4230640953, 50597183], firehouse: [2010952910], greatwall: [2511742107], rockcity: [2351137650, 2544556764], skylift: [3015089581], seatunnel: [2587025406], icebreaker: [3115719701] };
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h ^ h >>> 15) >>> 0; };
const by = (a, key) => a.map(v => [hash(id + key(v)), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
// only what can be seen with the model cut open the way it opens
function pick() {
  const { people, rooms, role, roomOf, cut } = app, seen = p => { if (p.z > cut() - .3) return false; const r = roomOf(p); return !r || r.z1 > cut() - 1.5; };
  const used = new Set(), out = [], hid = HIDDEN[id] || [], add = (kind, name, note, o) => { if (hid.includes(hash(name + '|' + note)) || used.has(name) || out.length >= N) return false; used.add(name); out.push({ kind, name, note, ...o, got: false, help: 0 }); return true; };
  // someone without a name is known by their work and by what is said about them
  const same = {}, say = p => role(p) + '|' + p.note; for (const p of people) if (!p.name && p.note) same[say(p)] = (same[say(p)] || 0) + 1;
  const named = by(people.filter(p => p.name && seen(p)), p => p.name), folk = by(people.filter(p => !p.name && p.note && p.note.length < 120 && same[say(p)] <= 3 && seen(p)), say), places = new Map(app.places().map(p => [p.name, p.note])), spots = by(rooms.filter(r => places.get(r.name) && r.z1 > cut() - 1.5), r => r.name);
  let k = 0; for (const p of named) if (k < 3 && add('who', p.name, p.note, { p })) k++; k = 0; for (const p of folk) if (out.length < 6 && add('role', role(p), p.note, { p })) k++; for (const r of spots) add('room', r.name, places.get(r.name), { r }); for (const p of [...named, ...folk]) add(p.name ? 'who' : 'role', p.name || role(p), p.note, { p });
  return out;
}
const total = () => list.filter(x => x.got).length;
const clock = s => { s = Math.round(s); return s < 60 ? F('{s} s', { s }) : F('{m} min {s} s', { m: Math.floor(s / 60), s: s % 60 }); };
function paint() {
  const n = total(), all = list.length && n === list.length; $('huntn').textContent = all ? F('You found all {n} in {t}.', { n, t: clock(took) }) : F('Found {a} of {b}', { a: n, b: list.length }); $('huntp').hidden = n > 0; $('huntg').hidden = !all;
  $('huntl').replaceChildren(...list.map(x => {
    const li = document.createElement('li'), b = document.createElement('b'), line = t => { if (t) b.append(Object.assign(document.createElement('small'), { textContent: t })); }; li.className = x.got ? 'got' : ''; b.textContent = T(x.name); li.append(b);
    const where = x.kind === 'room' ? app.deckName(x.r) : x.p.where; if (!x.got) line(T(x.note || '')); if (x.got || x.help) { line(T(where || 'Outside')); b.lastChild.className = 'where'; }
    if (!x.got) { const h = document.createElement('button'); h.type = 'button'; h.textContent = T(x.help ? 'Take me close' : 'Hint'); h.setAttribute('aria-label', `${h.textContent}: ${T(x.name)}`); h.addEventListener('click', () => { if (x.help) app.near(x.p || x.r); x.help = 1; paint(); }); li.append(h); }
    return li;
  }));
}
function got(x) { if (!x || x.got) return; x.got = true; const all = total() === list.length; if (all) { took = (performance.now() - t0) / 1000; try { const f = JSON.parse(localStorage.getItem('found') || '{}'); f[id] = Math.min(f[id] ?? 1e9, Math.round(took)); localStorage.setItem('found', JSON.stringify(f)); } catch { } app.done(); } chime(all ? [523, 659, 784, 1047] : undefined); paint(); }
export function clicked(p) { if (open) got(list.find(x => !x.got && (x.kind === 'who' ? x.p === p : x.kind === 'role' && !p.name && app.role(p) === x.name && p.note === x.note))); if (open) got(list.find(x => !x.got && x.kind === 'room' && x.name === p.where)); }
// someone on the list who stands right where the click landed, even if a neighbour is a little closer
export const at = pt => open && list.find(x => { if (x.got || !x.p) return false; const q = app.pos(x.p); return Math.hypot(q.x - pt.x, q.z - pt.z) < 1.15 && Math.abs(q.y + .9 * x.p.scale - pt.y) < 1.3; })?.p;
export function clickedRoom(r) { if (open) got(list.find(x => !x.got && x.kind === 'room' && x.name === r.name)); }
export function start(a) { app = a; }
export function show(v = !open) { open = v; $('hunt').hidden = !v; $('bhunt').setAttribute('aria-expanded', v); if (v) { if (!list.length) again(); else paint(); } }
function again() { list = pick(); t0 = performance.now(); took = 0; paint(); }
export function place(model) { id = model; list = []; show(false); }
export const isOpen = () => open;
export const all = () => list;
export const words = () => { if (open) paint(); };
$('huntg').addEventListener('click', again); $('huntx').addEventListener('click', () => show(false));
