// The page: choosing a model, camera, cut, decks, day and night, meeting people.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { U, M, sheer, setModel, finishLight, clamp, lerp } from './core.js';
import './props.js';
import './props2.js';
import { groups, buildAll, stats, resetKit } from './kit.js';
import { rooms } from './plan.js';
import { buildPeople, people, posOf, ROLE, count, ACT, resetPeople } from './people.js';
import { buildWorld, E } from './world.js';
import { Post } from './post.js';
import { dressAll, report } from './dress.js';
import { seaTick, seaClear } from './sea.js';
import { T, F, now, page, setLang, useModel, firstLang, keepLang } from './lang.js';
import { LIST, ORDER } from './list.js';
import * as extras from './extras.js';
import * as sound from './sound.js';
import * as hunt from './hunt.js';

let D = null, cur = null, world = null, PL = [], TOUR = [], ALL = [], DECKS = [];

const $ = id => document.getElementById(id), root = document.documentElement;
const nf = n => n.toLocaleString('en-US');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = Math.min(innerWidth, innerHeight) < 620 || navigator.maxTouchPoints > 1 && innerWidth < 900;
let held = false, failed = '', step1 = ['', ''];   // what the loading screen says, in English
const loadText = () => { $('loadh').textContent = T(failed ? 'The model could not start' : step1[0] || 'Cutaway models'); $('loadt').textContent = T(failed || step1[1]); };
const fail = m => { failed = m; $('loadp').hidden = true; loadText(); extras.instead(); };
let langReady = setLang(firstLang()).then(() => { page(); $('lang').value = now(); });

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: false, powerPreference: 'high-performance' }); }
catch (e) { await langReady; extras.start({}); extras.words(); fail('This browser has 3D graphics (WebGL 2) turned off. Try another browser, or turn on hardware acceleration in its settings.'); throw e; }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.autoClear = true; renderer.info.autoReset = false;

const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1, 1500);
const ctl = new OrbitControls(cam, $('view'));
Object.assign(ctl, { enableDamping: !calm, dampingFactor: .08, zoomToCursor: true, minDistance: 3, maxDistance: 620, maxPolarAngle: 1.66, screenSpacePanning: true, rotateSpeed: .55, zoomSpeed: 1.1 });
const post = new Post(renderer, small ? { msaa: 2, ao: 8, aoScale: .5 } : { msaa: 4, ao: 14, aoScale: .6 });

// ---- light ----
const sun = new THREE.DirectionalLight('#fff0d6', 3); scene.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(small ? 2048 : 4096, small ? 1024 : 2048);
sun.shadow.bias = -.0006; sun.shadow.normalBias = .12;
const hemi = new THREE.HemisphereLight('#dcecf0', '#4d5a5c', .8); scene.add(hemi);
E.uSun.value.set(70, 120, 150).normalize();

// ---- state ----
const S = { crowd: [], cut: 3.4, cutNow: 16, deck: null, topNow: 99, night: root.dataset.theme === 'dark' || (!root.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches), nightNow: 0, paused: calm, t: 40, follow: null, sel: null, open: 0, tour: -1 };
S.nightNow = S.night ? 1 : 0;

// ---- build, a step at a time so the progress is real ----
const tick = () => new Promise(r => setTimeout(r, 0));
function clear() {
  const keep = new Set([sun, sun.target, hemi]); for (const o of [...scene.children]) { if (keep.has(o)) continue; scene.remove(o); o.traverse(m => { m.geometry?.dispose(); if (m.isInstancedMesh) m.dispose(); for (const q of [m.material ?? []].flat()) for (const k of ['map', 'alphaMap', 'emissiveMap']) if (q[k]?.isCanvasTexture) q[k].dispose(); if (m.isMesh && m.material.isShaderMaterial) { for (const k in m.material.uniforms) { const v = m.material.uniforms[k].value; if (v?.isCanvasTexture) v.dispose(); } m.material.dispose(); } }); }
  resetKit(); resetPeople(); seaClear(); rooms.length = 0; S.crowd = [];
}
// models with a second helping of detail, kept in a file of their own
const MORE = new Set(['cathedral', 'pyramid', 'jumbo', 'castle', 'mont', 'river', 'station', 'moonbase', 'himeji', 'junk', 'victory', 'ohio', 'akron', 'saturn-v', 'colosseum', 'haunted', 'ski', 'deep', 'volcano', 'santa', 'mine', 'collider', 'museum', 'hospital', 'aquarium', 'nuclear', 'opera', 'kowloon', 'stadium', 'airport', 'terminal', 'tube', 'starship', 'titanic', 'yamato', 'iowa', 'nimitz', 'cruise', 'empire-state', 'ice', 'oil-platform', 'hoover-dam']);
// models with rooms dug into the solid part, see digger.js
const DIG = new Set(['mine', 'ski', 'volcano', 'collider', 'santa', 'moonbase', 'haunted', 'deep', 'nuclear', 'castle', 'tube', 'opera', 'himeji', 'mont', 'museum', 'cathedral', 'pyramid', 'airport', 'hospital', 'aquarium', 'kowloon', 'colosseum', 'terminal', 'hoover-dam', 'empire-state', 'saturn-v', 'jumbo']);
async function build(entry) {
  const say = async (t, v) => { step1 = [entry[1], t]; loadText(); $('loadp').value = v; await tick(); await tick(); };
  failed = ''; await langReady; await useModel(entry[0]); await say('Fetching the drawings', 3);
  const [mod, more, dug, digger] = await Promise.all([entry[4](), MORE.has(entry[0]) ? import(`./more/${entry[0]}.js`) : null, ...DIG.has(entry[0]) ? [import(`./dig/${entry[0]}.js`), import('./digger.js')] : []]), extras = c => { dug?.default(c); more?.default(c); }; D = mod.default; clear(); setModel(D.form);
  const steps = [...D.steps,
    ['Hanging the pictures', () => { dressAll(scene, entry[0], D.dress, extras, D.form, D.world); }],
    ['Carrying in the furniture', () => { finishLight(); buildAll(scene); }],
    ['Sending everyone to work', () => { S.crowd = buildPeople(scene).meshes; }],
    ['Setting the model on its stand', () => { world = buildWorld(scene, D.world); if (!scene.environment) { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose(); } }]];
  for (let i = 0; i < steps.length; i++) { await say(steps[i][0], 5 + i / steps.length * 85); await steps[i][1](scene); }
  await say(D.start || 'Switching on the lights', 94);
  PL = digger?.DUG.length ? [...D.places, [digger.DUG.title, [...digger.DUG]]] : D.places; TOUR = D.tour; ALL = PL.flatMap(([g, l]) => l.map(a => ({ g, name: a[0], x: a[1], y: a[2], z: a[3], d: a[4], az: a[5], el: a[6], cut: a[7], note: a[8] }))); DECKS = D.decks;
}

// ---- camera moves ----
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const from = (t, d, az, el) => { az *= Math.PI / 180; el *= Math.PI / 180; return V(t.x + d * Math.sin(az) * Math.cos(el), t.y + d * Math.sin(el), t.z + d * Math.cos(az) * Math.cos(el)); };
let fly = null;
function flyTo(t, d, az, el, sec = 1.8, exact = false) {
  if (cam.aspect < 1 && !exact) d *= Math.min(1.7, .55 + .5 / cam.aspect);
  const p = from(t, d, az, el);
  if (calm || !sec) { cam.position.copy(p); ctl.target.copy(t); fly = null; return; }
  fly = { a: cam.position.clone(), b: p, ta: ctl.target.clone(), tb: t, k: 0, sec };
}
function overview(sec) {
  // fit the whole model when the window is wide, otherwise come in close from a corner
  const v = D.view, w = cam.aspect * (innerWidth - side()) / innerWidth, n = v.narrow;
  if (n && w <= 1.2) flyTo(V(...n.t), n.d / Math.max(.72, w), n.az, n.el, sec, true);
  else flyTo(V(...v.t), Math.max(v.span * 1.866 / w, v.h * 1.866 / Math.min(.8, 1 - 64 / innerHeight)), v.az, v.el, sec, true);
}

// ---- cut & decks ----
let shadowT = 0; const reshadow = () => { shadowT = 1; };
function setCut(z, ui = true) { S.cut = z; if (S.deck != null && z < M.cut.max - 1) setDeck(null, false); if (ui) $('cut').value = M.cut.max - z; }
function setDeck(i, move = true) {
  const d = i == null ? null : DECKS[i];
  [...$('decks').children].forEach((b, k) => b.setAttribute('aria-pressed', String(k === (i == null ? 0 : i + 1))));
  if (d?.go) { S.deck = null; setCut(d.go[6] ?? M.cut.def); flyTo(V(d.go[0], d.go[1], d.go[2]), d.go[3], d.go[4], d.go[5]); S.follow = null; return; }   // a stop along the model rather than a lid to lift
  S.deck = i;
  if (i == null) { if (S.cut > M.cut.max - 1 && move) S.cut = M.cut.def; $('cut').value = M.cut.max - S.cut; if (move) overview(1.6); }
  else { const [x, el, az, span] = D.view.deck; S.cut = M.cut.max; $('cut').value = 0; if (move) flyTo(V(x, d.y, 0), clamp(span * innerWidth / (innerWidth - side()) / cam.aspect, span * .5, span * .94), az, el, 1.6, true); }
  if (move) { S.follow = null; }
}

// ---- interface ----
function fillDecks() {
  $('decks').setAttribute('aria-label', T(D.deckLabel || 'Lift off the decks'));
  $('decks').replaceChildren(...[D.whole, ...DECKS.map(d => d.name)].map((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = T(n); b.setAttribute('aria-pressed', String(!i)); if (i && DECKS[i - 1].low) b.className = 'low'; b.addEventListener('click', () => setDeck(i ? i - 1 : null)); return b; }));
}
$('cut').addEventListener('input', e => { setCut(M.cut.max - e.target.value, false); });
const setNight = v => { S.night = v; $('night').setAttribute('aria-pressed', v); };
const setPause = v => { S.paused = v; $('pause').setAttribute('aria-pressed', v); };
let nightWas = null; $('night').addEventListener('click', () => { nightWas = null; setNight(!S.night); }); $('pause').addEventListener('click', () => setPause(!S.paused));
setNight(S.night); setPause(S.paused);
const stepTo = d => open(ORDER[(ORDER.indexOf(cur) + d + ORDER.length) % ORDER.length]);
$('prev').addEventListener('click', () => stepTo(-1)); $('nextm').addEventListener('click', () => stepTo(1));
extras.start({ pick: id => open(id), go: n => { const p = ALL.find(p => p.name === n); if (p) go(p); }, note: n => ALL.find(p => p.name === n)?.note || '', hold: v => { held = v; last = performance.now(); } });
for (const [b, m] of [['bpics', 'pictures'], ['bfilm', 'film']]) $(b).addEventListener('click', () => { if (cur) extras.show(cur, m); });
$('bsound').addEventListener('click', () => sound.toggle()); $('bhunt').addEventListener('click', () => { hunt.show(); if (hunt.isOpen()) { openFind(false); closeCard(); } });
const gallery = () => { extras.words(); hunt.words(); };
hunt.start({
  people, rooms, places: () => ALL, role: p => ROLE[p.role][0], cut: () => M.cut.def, deckName: r => deckName(r), done: extras.done,
  pos: p => { const q = posOf(p, S.t); q.y += sheer(q.x, q.y); return q; }, roomOf: p => { const q = posOf(p, S.t); return roomAt(q.setY(q.y + 1 + sheer(q.x, q.y))); },
  near: o => { const q = o.role ? posOf(o, S.t) : V((o.x0 + o.x1) / 2, o.y + 1, o.z1 - 1); if (S.deck != null) setDeck(null, false); S.follow = null; S.tour = -1; setCut(M.cut.def); flyTo(V(q.x + 5, q.y + 1.5 + sheer(q.x, q.y), q.z), 30, 8, 10); }
});
const openFind = v => { if (v) hunt.show(false); $('find').classList.toggle('open', v); $('places').setAttribute('aria-expanded', v); };
$('places').addEventListener('click', () => openFind(!$('find').classList.contains('open')));

const btn = (h, sub, fn) => { const b = document.createElement('button'); b.type = 'button'; b.append(h); if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); } b.addEventListener('click', fn); return b; };
function fillList() {
  const q = $('q').value.trim().toLowerCase(), L = $('list'), called = p => `${ROLE[p.role][0]} ${T(ROLE[p.role][0])} ${p.role} ${p.tool}`.toLowerCase(); L.replaceChildren();
  const head = t => { const h = document.createElement('h3'); h.textContent = T(t); L.append(h); };
  if (!q) { for (const [g] of PL) { head(g); ALL.filter(p => p.g === g).forEach(p => L.append(btn(T(p.name), '', () => { go(p); openFind(false); }))); } return; }
  const pl = ALL.filter(p => [p.name, p.g, T(p.name), T(p.g)].join(' ').toLowerCase().includes(q));
  const pe = people.filter(p => p.name && `${p.name} ${T(p.name)} ${called(p)} ${p.note} ${T(p.note)}`.toLowerCase().includes(q));
  const seen = new Set(), ro = people.filter(p => !p.name && called(p).includes(q) && !seen.has(p.role) && seen.add(p.role));
  const seenR = new Set(pl.map(p => p.name.toLowerCase())), rm = rooms.filter(r => (r.name + ' ' + T(r.name)).toLowerCase().includes(q) && !seenR.has(r.name.toLowerCase()) && seenR.add(r.name.toLowerCase())).slice(0, 12);
  if (pe.length + ro.length) { head('People'); pe.forEach(p => L.append(btn(T(p.name), T(p.where), () => { meet(p, true); openFind(false); }))); ro.forEach(p => L.append(btn(T(ROLE[p.role][0]), F('{n} ' + D.aboard, { n: people.filter(o => o.role === p.role && called(o).includes(q)).length }), () => { const a = people.filter(o => o.role === p.role && called(o).includes(q)), v = a.filter(shown); meet((v.length ? v : a)[Math.random() * (v.length || a.length) | 0], true); if (innerWidth < 760) openFind(false); }))); }
  if (pl.length + rm.length) { head('Places'); pl.forEach(p => L.append(btn(T(p.name), '', () => { go(p); openFind(false); }))); rm.forEach(r => L.append(btn(T(r.name), T(deckName(r)), () => { goRoom(r); openFind(false); }))); }
  if (!L.children.length) { const p = document.createElement('p'); p.textContent = F('No one and nowhere by that name. Try {x}.', { x: T(D.hint) }); L.append(p); }
}
$('q').addEventListener('input', fillList);

let cardIs = ['', '', ''];   // in English, or a function that puts the sentence together
const cardText = () => { ['cardh', 'cardw', 'cardn'].forEach((k, i) => { const v = cardIs[i], t = typeof v === 'function' ? v() : T(v || ''); $(k).textContent = t; if (i) $(k).hidden = !t; }); $('follow').textContent = T(S.follow ? 'Stop following' : 'Follow'); $('tour').textContent = T(S.tour >= 0 ? 'End the tour' : 'Take the tour'); };
function card(h, w, n, o = {}) { cardIs = [h, w, n]; $('follow').hidden = !o.person; $('follow').setAttribute('aria-pressed', 'false'); $('next').hidden = !o.tour; $('card').hidden = false; cardText(); }
const here = n => n ? () => F(n === 1 ? '{n} person here now.' : '{n} people here now.', { n }) : '';
const closeCard = () => { $('card').hidden = true; S.follow = null; S.sel = null; S.tour = -1; cardText(); };
$('cardx').addEventListener('click', closeCard);
const deckName = r => { const d = DECKS.find(d => d.id === r.deck); return d ? d.name : D.deckNames?.[r.deck] || (r.deck === 'lorlop' ? 'Lower orlop deck' : ''); };

function go(p, tour = false) { if (!tour) S.tour = -1; S.follow = null; if (S.deck != null) setDeck(null, false); setCut(p.cut ?? M.cut.def); flyTo(V(p.x, p.y + sheer(p.x, p.y), p.z), p.d, p.az, p.el, tour ? 2.6 : 1.9); card(p.name, tour ? () => F('Stop {a} of {b}', { a: S.tour + 1, b: TOUR.length }) : p.g, p.note, { tour }); }
// where to put the cut so a room's front wall is out of the way
const openCut = (r, z = -1e9) => clamp(Math.max(Math.min(M.cut.def, r.z1 - Math.min(.5, (r.z1 - r.z0) * .2)), z), r.z0 + .4, M.cut.max - 1.5);
function goRoom(r) { S.follow = null; S.tour = -1; if (S.deck != null) setDeck(null, false); const x = (r.x0 + r.x1) / 2; setCut(r.z0 > M.cut.def ? r.z1 - .5 : openCut(r)); const y = r.y + 1.2; flyTo(V(x, y + sheer(x, y), Math.min(r.z1, S.cut) - 1.5), clamp((r.x1 - r.x0) * 1.5, 9, 40), 6, 10); const n = people.filter(p => p.where === r.name).length; card(r.name, deckName(r), here(n)); }
const shown = p => p.z < U.uCut.value && p.y < U.uTop.value;
const WHAT = { idle: 'Standing about', walk: 'On the move', sit: 'Sitting', shovel: 'Shovelling', work: 'Hard at work', eat: 'At the table', esc: 'Riding the escalator', float: 'Floating', carry: 'Carrying something', swim: 'Swimming lengths', sleep: 'Fast asleep', dance: 'Dancing', fiddle: 'Playing the violin', row: 'Rowing', climb: 'Climbing a ladder', scrub: 'Scrubbing', wave: 'Waving', push: 'Wheeling a load', look: 'Keeping watch', ride: 'Taking exercise', lift: 'Riding the lift', play: 'Playing music', haul: 'Heaving away', racket: 'Playing squash', type: 'At the controls' };
const actName = Object.fromEntries(Object.entries(ACT).map(([k, v]) => [v, k]));
const doing = p => p.tool === 'book' && p.act === ACT.sit ? 'Reading' : p.tool === 'pipe' ? 'Having a smoke' : p.tool === 'broom' ? 'Sweeping' : p.tool === 'paper' ? 'Reading the paper' : p.tool === 'mobile' ? 'Looking at a phone' : p.tool === 'camera' ? 'Taking photographs' : WHAT[actName[p.act]];
function meet(p, travel) {
  S.tour = -1; S.sel = p; S.follow = null; const role = ROLE[p.role][0];
  card(p.name || role, p.where, p.note || doing(p) + '.', { person: true });
  if (travel) { if (S.deck != null) setDeck(null, false); const q0 = posOf(p, S.t), r = roomAt(q0.setY(q0.y + 1 + sheer(q0.x, q0.y))); setCut(r && !r.open ? openCut(r, p.z + .7) : p.z > M.cut.def - .6 ? Math.min(M.cut.max - 1.5, p.z + 1) : M.cut.def); const q = posOf(p, S.t); q.y += .9 + sheer(q.x, q.y); flyTo(q, 9, 14, 13); }
}
$('follow').addEventListener('click', () => { const on = !S.follow; S.follow = on ? S.sel : null; $('follow').setAttribute('aria-pressed', on); cardText(); if (on) { const q = posOf(S.sel, S.t); q.y += 1 + sheer(q.x, q.y); const d = cam.position.distanceTo(ctl.target); if (d > 16) flyTo(q, 9, 14, 13); } });
const step = () => { S.tour = (S.tour + 1) % TOUR.length; go(ALL.find(p => p.name === TOUR[S.tour]), true); };
$('tour').addEventListener('click', () => { if (S.tour >= 0) { closeCard(); setDeck(null); } else { S.tour = -1; step(); } }); $('next').addEventListener('click', step);

// ---- pointing ----
const roomAt = p => { let y = p.y; for (let i = 0; i < 4; i++) y = p.y - sheer(p.x, y); let best = null, bv = 1e9; for (const r of rooms) { const m = .16; if (p.x < r.x0 - m || p.x > r.x1 + m || p.z < r.z0 - m || p.z > r.z1 + m || y < r.y - .25 || y > r.y + r.h + .1) continue; const v = (r.x1 - r.x0) * (r.z1 - r.z0) * r.h * (r.open ? 40 : 1); if (v < bv) { bv = v; best = r; } } return best; };
const tmp = V(0, 0, 0);
function personAt(pt, tol) { let b = null, bd = tol; for (const p of people) { if (Math.abs(p.x - pt.x) > 60 || !shown(p)) continue; posOf(p, S.t, tmp); const lie = p.act === ACT.sleep || p.act === ACT.swim; const h = (p.act === ACT.sit || p.act === ACT.eat || p.act === ACT.play ? .75 : lie ? .15 : .95) * p.scale; tmp.y += sheer(tmp.x, tmp.y) + h; const dx = Math.hypot(tmp.x - pt.x, tmp.z - pt.z), dy = Math.abs(tmp.y - pt.y); const d = lie ? Math.hypot(dx * .6, dy) : Math.hypot(dx, Math.max(0, dy - .7) * 1.5); if (d < bd) { bd = d; b = p; } } return b; }
const cv = $('view'); let ptr = null, down = null, lastHover = 0;
const uv = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; fly = null; cv.classList.add('drag'); $('tip').style.opacity = 0; ptr = null; });
addEventListener('pointerup', e => { cv.classList.remove('drag'); if (down && e.target === cv && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const pt = post.point(...uv(e), cam); if (pt) { const d = cam.position.distanceTo(pt), p = hunt.at(pt) || personAt(pt, clamp(d * .012, .5, 3)); if (p) { hunt.clicked(p); meet(p); } else { const r = roomAt(pt); if (r) { hunt.clickedRoom(r); const n = people.filter(q => q.where === r.name).length, pl = ALL.find(a => a.name.toLowerCase() === r.name.toLowerCase()); S.follow = null; S.sel = null; S.tour = -1; card(r.name, deckName(r), pl ? pl.note : here(n)); } } } } down = null; });
cv.addEventListener('pointermove', e => { if (!down && e.pointerType === 'mouse') ptr = e; }); cv.addEventListener('pointerleave', () => { ptr = null; $('tip').style.opacity = 0; });
cv.addEventListener('wheel', () => { fly = null; }, { passive: true });
cv.addEventListener('dblclick', e => { const pt = post.point(...uv(e), cam); if (pt) { const d = clamp(cam.position.distanceTo(pt) * .4, 6, 200), dir = cam.position.clone().sub(ctl.target).normalize(); fly = { a: cam.position.clone(), b: pt.clone().addScaledVector(dir, d), ta: ctl.target.clone(), tb: pt, k: 0, sec: calm ? .01 : .9 }; } });
function hover() { const [x, y] = uv(ptr), pt = post.point(x, y, cam), tip = $('tip'); let s = ''; if (pt) { const d = cam.position.distanceTo(pt), p = d < 120 && personAt(pt, clamp(d * .008, .4, 1.2)); if (p) s = T(p.name || ROLE[p.role][0]); else { const r = roomAt(pt); if (r) s = T(r.name); } cv.classList.toggle('hit', !!p); } tip.textContent = s; tip.style.opacity = s ? 1 : 0; if (s) { const w = tip.offsetWidth; tip.style.transform = `translate(${Math.min(innerWidth - w - 8, ptr.clientX + 14)}px,${ptr.clientY + 18}px)`; } }
addEventListener('keydown', e => { if (e.target.matches('input, select')) { if (e.key === 'Escape') e.target.blur(); return; } if (e.key === 'Escape') { closeCard(); openFind(false); } if ($('show').open || $('gallery').open) return; if (e.key === 'n') setNight(!S.night); if (e.key === 's') sound.toggle(); if (e.key === 'p') setPause(!S.paused); });

// ---- frame ----
let scale = 1, slow = 0, fast = 0, W = 0, H = 0;
function resize() { const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, small ? 1.75 : 2) * scale; W = w; H = h; renderer.setPixelRatio(pr); renderer.setSize(w, h, false); post.size(Math.max(2, w * pr | 0), Math.max(2, h * pr | 0)); cam.aspect = w / h; offset(); }
const side = () => innerWidth > 760 ? 150 : 0;   // room taken by the deck list
function offset() { cam.setViewOffset(innerWidth, innerHeight, -side() / 2, $('bar').offsetHeight * .4, innerWidth, innerHeight); cam.updateProjectionMatrix(); }
addEventListener('resize', resize);
const ez = k => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2, day = new THREE.Color('#fff0d6'), moon = new THREE.Color('#9cb9dc');
const near = (a, b, r, dt) => Math.abs(a - b) < .004 ? b : a + (b - a) * (1 - Math.exp(-r * dt));

function update(dt) {
  if (!S.paused) S.t += dt; U.uTime.value = S.t;
  // opening: the skin peels back from the middle
  const Q = M.cut, [cx0, cx1] = Q.x, cm = (cx0 + cx1) / 2;
  if (S.open < 1) { S.open = calm ? 1 : Math.min(1, S.open + dt / 3.2); const k = ez(S.open); U.uX0.value = lerp(cm - .1, cx0, k); U.uX1.value = lerp(cm, cx1, k); S.cutNow = lerp(Q.max - .5, S.cut, Math.min(1, S.open * 4)); reshadow(); }
  const lid = D.lid || 99, c0 = S.cutNow, t0 = S.topNow; S.cutNow = near(S.cutNow, S.cut, 9, dt); const top = S.deck == null ? 999 : DECKS[S.deck].top - .26; S.topNow = S.topNow > lid && top < lid ? lid * .57 : near(S.topNow, top, 5, dt); if (S.topNow > lid * .58 && top > lid) S.topNow = 999;
  U.uCut.value = S.cutNow > Q.max - .6 ? 999 : S.cutNow; U.uTop.value = S.topNow; if (c0 !== S.cutNow || t0 !== S.topNow) reshadow();
  const sf = S.deck != null ? Q.lifted : S.cut > Q.max - 1.8 ? Q.open : Math.max(S.cutNow, Q.seaMin); E.uSeaF.value = near(E.uSeaF.value, sf, 7, dt); if (S.open < 1 && S.cut < Q.max - 2) E.uSeaF.value = lerp(Q.max + 4, S.cut, ez(S.open));
  S.nightNow = near(S.nightNow, S.night ? 1 : 0, 2.6, dt); const n = S.nightNow; E.uNight.value = n; root.classList.toggle('night', S.night || !!D?.world?.space);
  sun.color.copy(day).lerp(moon, n); sun.intensity = lerp(3.1, .30, n); hemi.intensity = lerp(.75, .06, n); scene.environmentIntensity = lerp(.42, .045, n); U.uLamp.value = lerp(.62, 1.5, n); U.uCap.value = lerp(.95, .34, n);
  post.mOut.uniforms.uBl.value = lerp(.42, 1.1, n); post.mBright.uniforms.k.value = lerp(1.35, .7, n); post.mOut.uniforms.uEx.value = lerp(1, 1.15, n);
  D.update?.(S.t, dt); seaTick(S.t); world.update(cam);
  // camera
  if (fly) { fly.k = Math.min(1, fly.k + dt / fly.sec); const k = ez(fly.k); cam.position.lerpVectors(fly.a, fly.b, k); ctl.target.lerpVectors(fly.ta, fly.tb, k); cam.position.addScaledVector(V(0, .35, 1), Math.sin(k * Math.PI) * Math.min(28, fly.ta.distanceTo(fly.tb) * .22)); if (fly.k >= 1) fly = null; }
  if (S.follow) { const q = posOf(S.follow, S.t); q.y += .95 + sheer(q.x, q.y); if (fly) fly.tb.copy(q); else { const d = q.sub(ctl.target).multiplyScalar(1 - Math.exp(-6 * dt)); ctl.target.add(d); cam.position.add(d); } }
  const Bd = M.bounds; ctl.target.x = clamp(ctl.target.x, -Bd.x, Bd.x); ctl.target.y = clamp(ctl.target.y, Bd.y0, Bd.y1); ctl.target.z = clamp(ctl.target.z, -Bd.z, Bd.z); ctl.update(); if (cam.position.y < Bd.y0 - 1) cam.position.y = Bd.y0 - 1;
  const dist = cam.position.distanceTo(ctl.target); root.classList.toggle('near', dist < (D.nearAt || 130)); sound.mix(clamp(1.15 - dist / (D.nearAt || 130), 0, 1), S.paused); cam.near = clamp(dist * .05, .14, 60); cam.far = 2600; cam.updateProjectionMatrix();
  { const c = cam.position, W = D.world, wet = W.draft && Math.abs(c.x) < W.x - 1 && c.z > W.z + 1 && c.z < E.uSeaF.value && c.y < W.draft - .2; post.mOut.uniforms.uWet.value = wet ? 1 : 0; post.mOut.uniforms.uNight.value = n; }
  // only draw what can be seen
  const zc = U.uCut.value, xa = U.uX0.value, xb = U.uX1.value, gone = g => g.z0 > zc && g.x0 > xa && g.x1 < xb;   // lies wholly in the part that is cut away
  const closed = U.uCut.value > Q.max - 1.4 && S.deck == null, deck = S.topNow < lid, Zn = M.zone;
  for (const g of groups) { let v = g.zone === 'R' ? cam.position.z < g.z1 : g.zone === 'O' || (deck ? true : closed ? !!D.form.skin && !g.lod : g.zone === 'S' ? U.uCut.value > Zn.sCut : g.zone === 'P' ? U.uCut.value < Zn.pCut : true); if (v && g.lod) v = cam.position.distanceTo(g.s.center) - g.s.radius < g.lod; if (v && gone(g)) v = false; g.mesh.visible = v; }
  // close-up figures for the nearest groups only, up to a couple of hundred people at a time
  let cuts = 6, left = 220; const by = S.crowd; for (const c of by) c.d = cam.position.distanceTo(c.s.center) - c.s.radius; for (const c of by) c.q = cam.position.distanceTo(c.s.center); const ns = small ? [] : by.filter(c => c.d < 18).sort((a, b) => a.q - b.q); for (const c of by) c.nr = false; for (const c of ns) { if (left < 0) break; const n = c.hi.geometry.instanceCount; if (n > left + 60) continue; left -= n; if (!c.ul) { if (cuts-- > 0) c.ul = c.near(); else continue; } c.nr = true; }
  for (const c of by) { const far = c.d > (small ? 70 : 110), v = !gone(c); if (c.ul) c.ul.visible = c.nr && v; c.hi.visible = v && !far && !c.nr; c.lo.visible = v && far; }
}
let last = 0, frames = 0, live = false;
function frame(now) {
  requestAnimationFrame(frame); if (!live || held) { last = now; return; } const raw = Math.max(0, now - last), dt = Math.min(.1, raw / 1000); last = Math.max(last, now);   // the first frame after a build can be stamped earlier than the build's end
  update(dt); if (shadowT > 0 && (frames % 5 === 0 || S.cutNow === S.cut)) { renderer.shadowMap.needsUpdate = true; if (S.cutNow === S.cut && S.open >= 1) shadowT = 0; }
  renderer.info.reset(); post.render(scene, cam); frames++;
  if (ptr && now - lastHover > 110 && !fly) { lastHover = now; hover(); }
  // step the resolution down on slow machines, and back up if there is room
  if (frames > 40 && raw < 400) { slow = raw > 34 ? slow + 1 : Math.max(0, slow - 1); fast = raw < 19 ? fast + 1 : 0; if (slow > 25 && scale > .5) { scale = Math.max(.5, scale - .15); slow = 0; fast = -900; resize(); } else if (fast > 420 && scale < 1) { scale = Math.min(1, scale + .1); fast = 0; resize(); } }
}

// ---- words ----
function heading() {
  const name = (LIST.find(l => l[0] === cur) || LIST[0])[1]; document.title = T(D.title || 'Cutaway models'); $('h1').textContent = F('{x}, cut open', { x: T(name) });
  $('sub').textContent = F(D.sub('{n}'), { n: nf(people.length) }) + (now() === 'en' ? ' ' : '') + T('Drag to turn, scroll to zoom, click anyone to meet them.'); $('view').setAttribute('aria-label', F('3D cutaway model: {x}', { x: T(name) }));
  $('nown').textContent = T(name); $('cutl').textContent = T(D.cutLabel || 'Cut through the hull'); $('cutr').textContent = T(D.cutEnd || 'Port side');
}
// everything that is on the page already, once more in the language of now; the model itself stays as it is
function retell() { page(); gallery(); loadText(); cardText(); $('tip').style.opacity = 0; if (!D || !cur) return; heading(); const on = S.deck; fillDecks(); if (on != null) $('decks').children[on + 1].setAttribute('aria-pressed', 'true'), $('decks').children[0].setAttribute('aria-pressed', 'false'); fillList(); world?.retell(); resize(); }
$('lang').addEventListener('change', async e => { await setLang(e.target.value); keepLang(); retell(); });
langReady = langReady.then(() => { gallery(); cardText(); });

// ---- opening a model ----
let busy = false, want = null;
async function open(id, saved) {
  const entry = LIST.find(l => l[0] === id) || LIST[0]; if (busy) { want = id; return; } if (cur === entry[0]) return; busy = true;
  const L = $('load'); L.hidden = false; L.classList.remove('done'); $('loadp').hidden = false; closeCard(); openFind(false); live = false; fly = null;
  try {
    await build(entry); cur = entry[0]; if (location.hash.slice(1) !== cur && (saved || LIST[0][0] !== cur || location.hash)) try { history.replaceState(null, '', '#' + cur); } catch { location.hash = cur; }
    heading(); extras.mark(cur); sound.place(cur); hunt.place(cur); $('nowp').setAttribute('d', entry[3]);
    const Q = M.cut, B2 = M.bounds, sh = M.sun; $('cut').max = Q.max - Q.min; $('cut').step = (Q.max - Q.min) / 270; 
    ctl.minDistance = B2.near; ctl.maxDistance = B2.far; Object.assign(sun.shadow.camera, { left: sh.l, right: sh.r, top: sh.t, bottom: sh.b, near: sh.n ?? 20, far: sh.f ?? 380 }); sun.shadow.camera.updateProjectionMatrix(); const k = sh.k ?? 1; sun.target.position.set(...sh.at); sun.position.set(sh.at[0] + 70 * k, sh.at[1] + 120 * k, sh.at[2] + 150 * k); sun.shadow.normalBias = sh.bias ?? .12;
    if (!saved) { if (D.night && !S.night) { nightWas = false; setNight(true); } else if (!D.night && nightWas === false) { nightWas = null; setNight(false); } }   // a model may open at night, and gives the day back afterwards
    Object.assign(S, { cut: Q.def, cutNow: Q.max, deck: null, topNow: 999, t: 40, follow: null, sel: null, open: 0, tour: -1 }); fillDecks(); resize(); $('q').value = ''; fillList(); $('cut').value = Q.max - Q.def;
    if (saved?.cam) { S.open = 1; [U.uX0.value, U.uX1.value] = Q.x; S.cutNow = S.cut = saved.cut; $('cut').value = Q.max - saved.cut; cam.position.fromArray(saved.cam); ctl.target.fromArray(saved.tgt); if (saved.deck != null) setDeck(saved.deck, false); } else overview(0);
    update(.001); renderer.shadowMap.needsUpdate = true; renderer.compile(scene, cam); renderer.info.reset(); post.render(scene, cam); $('loadp').value = 100; L.classList.add('done'); setTimeout(() => { if (L.classList.contains('done')) L.hidden = true; }, 900); live = true; last = performance.now(); frames = 0;
  } catch (e) { console.error(e); cur = null; fail('Something went wrong while building this model. Reload the page to try again.'); }
  busy = false; if (want && want !== cur) { const w = want; want = null; open(w); } else want = null;
}
addEventListener('hashchange', () => { const id = location.hash.slice(1); if (LIST.some(l => l[0] === id)) open(id); });
{
  const h = window.claude?.hot, start = d => { if (d?.cam) { setNight(d.night); S.nightNow = d.night ? 1 : 0; setPause(d.paused); } const id = d?.id || location.hash.slice(1); open(LIST.some(l => l[0] === id) ? id : LIST[0][0], d); };
  h?.snapshot(() => ({ id: cur, cut: S.cut, deck: S.deck, night: S.night, paused: S.paused, cam: cam.position.toArray(), tgt: ctl.target.toArray() }));
  requestAnimationFrame(frame); if (h?.ready) h.ready(start); else start(h?.data);
}

// for anyone tinkering in the console
window.app = { hunt, roomAt, posOf: p => { const q = posOf(p, S.t); q.y += sheer(q.x, q.y); return q; }, ctl, S, U, E, M, scene, cam, ctl, people, rooms, groups, stats, report, count, renderer, post, setCut, setDeck, setNight, setPause, open, go: n => go(ALL.find(p => p.name === n)), goRoom: n => goRoom(rooms.find(r => r.name === n)), meet, flyTo: (x, y, z, d, az, el, s) => flyTo(V(x, y, z), d, az, el, s), update, get D() { return D; }, get places() { return ALL; } };
