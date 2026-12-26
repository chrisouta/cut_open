// The page: choosing a model, camera, cut, decks, day and night, meeting people.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { U, M, sheer, setModel, finishLight, clamp, lerp } from './core.js';
import './props.js';
import './props2.js';
import { groups, buildAll, stats, resetKit } from './kit.js';
import { rooms } from './plan.js';
import { actionDetail, portraitDepth, buildPeople, people, posOf, ROLE, count, ACT, resetPeople } from './people.js';
import { buildWorld, E } from './world.js';
import { buildSpotlights, highlights } from './spotlight.js';
import { contactShadows } from './ground.js';
import { animateProps } from './motion.js';
import { finishMap } from './finishes.js';
import { Post } from './post.js';
import { dressAll, report } from './dress.js';
import { seaTick, seaClear } from './sea.js';
import { T, F, now, page, setLang, useModel, firstLang, keepLang } from './lang.js';
import { LIST, ORDER } from './list.js';
import * as extras from './extras.js';
import * as sound from './sound.js';
import * as hunt from './hunt.js';

let spotlights = [], spotlight, contacts;
let D = null, cur = null, world = null, PL = [], TOUR = [], ALL = [], DECKS = [];

const $ = id => document.getElementById(id), root = document.documentElement;
const nf = n => n.toLocaleString('en-US');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = Math.min(innerWidth, innerHeight) < 620 || navigator.maxTouchPoints > 1 && innerWidth < 900;
let held = false, failed = '', step1 = ['', ''];   // what the loading screen says, in English
const loadText = () => { $('loadh').textContent = T(failed ? 'The model could not start' : step1[0] || 'Cutaway models'); $('loadt').textContent = T(failed || step1[1]); };
function fail(message) {
  failed = message;
  $('load').hidden = false;
  $('load').classList.remove('done');
  $('loadp').hidden = true;
  loadText();
  extras.instead();
}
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
const S = { speed: 1, crowd: [], cut: 3.4, cutNow: 16, deck: null, topNow: 99, night: root.dataset.theme === 'dark' || (!root.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches), nightNow: 0, paused: calm, t: 40, follow: null, sel: null, open: 0, tour: -1 };
S.nightNow = S.night ? 1 : 0;

// ---- build, a step at a time so the progress is real ----
const tick = () => new Promise(r => setTimeout(r, 0));
function clear() {
  // Many instances share one geometry, material or texture. Free each resource just once.
  const keep = new Set([sun, sun.target, hemi]), resources = new Set(), materials = new Set();
  for (const o of [...scene.children]) {
    if (keep.has(o)) continue;
    scene.remove(o);
    o.traverse(m => {
      if (m.geometry) resources.add(m.geometry);
      if (m.isInstancedMesh) resources.add(m);
      for (const mat of [m.material, m.customDepthMaterial, m.customDistanceMaterial].flat()) if (mat) materials.add(mat);
    });
  }
  for (const mat of materials) {
    for (const map of Object.values(mat)) if (map?.isCanvasTexture) resources.add(map);
    for (const u of Object.values(mat.modelUniforms || mat.uniforms || {})) {
      if (u?.value?.isCanvasTexture && !Object.values(U).includes(u)) resources.add(u.value);
    }
    mat.dispose();
  }
  for (const r of resources) r.dispose();
  renderer.renderLists.dispose();
  spotlights = [];
  spotlight = contacts = null;
  world = null;
  resetKit(); resetPeople(); seaClear(); rooms.length = 0; S.crowd = [];
}
// models with a second helping of detail, kept in a file of their own
const MORE = new Set(['cathedral', 'pyramid', 'jumbo', 'castle', 'mont', 'river', 'station', 'moonbase', 'himeji', 'junk', 'victory', 'ohio', 'akron', 'saturn-v', 'colosseum', 'haunted', 'ski', 'deep', 'volcano', 'santa', 'mine', 'collider', 'museum', 'hospital', 'aquarium', 'nuclear', 'opera', 'kowloon', 'stadium', 'airport', 'terminal', 'tube', 'starship', 'titanic', 'yamato', 'iowa', 'nimitz', 'cruise', 'empire-state', 'ice', 'oil-platform', 'hoover-dam']);
// models with rooms dug into the solid part, see digger.js
const DIG = new Set(['mine', 'ski', 'volcano', 'collider', 'santa', 'moonbase', 'haunted', 'deep', 'nuclear', 'castle', 'tube', 'opera', 'himeji', 'mont', 'museum', 'cathedral', 'pyramid', 'airport', 'hospital', 'aquarium', 'kowloon', 'colosseum', 'terminal', 'hoover-dam', 'empire-state', 'saturn-v', 'jumbo']);
async function build(entry) {
  const epoch = generation;
  const say = async (t, v) => { step1 = [entry[1], t]; loadText(); $('loadp').value = v; await tick(); await tick(); if (lost || epoch !== generation) throw new Error('WebGL context changed'); };
  failed = ''; await langReady; await useModel(entry[0]); await say('Fetching the drawings', 3);
  const [mod, more, dug, digger] = await Promise.all([entry[4](), MORE.has(entry[0]) ? import(`./more/${entry[0]}.js`) : null, ...DIG.has(entry[0]) ? [import(`./dig/${entry[0]}.js`), import('./digger.js')] : []]), extras = c => { dug?.default(c); more?.default(c); }; D = mod.default; clear(); setModel(D.form);
  const steps = [...D.steps,
    ['Hanging the pictures', () => { dressAll(scene, entry[0], D.dress, extras, D.form, D.world); }],
    ['Carrying in the furniture', () => {
      finishLight();
      spotlights = buildSpotlights(scene, entry[0]);
      spotlight = spotlights[0];
      $('spot').hidden = !spotlight;
      $('spotCount').textContent = spotlights.length > 1 ? spotlights.length : '';
      buildAll(scene);
      animateProps(scene);
    }],
    ['Sending everyone to work', () => { S.crowd = buildPeople(scene).meshes; contacts = contactShadows(scene, people); }],
    ['Setting the model on its stand', () => { world = buildWorld(scene, D.world); if (!scene.environment) { const pm = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment(); scene.environment = pm.fromScene(room, .04).texture; room.dispose(); pm.dispose(); } }]];
  for (let i = 0; i < steps.length; i++) { await say(steps[i][0], 5 + i / steps.length * 85); await steps[i][1](scene); }
  await say(D.start || 'Switching on the lights', 94);
  PL = digger?.DUG.length ? [...D.places, [digger.DUG.title, [...digger.DUG]]] : D.places; TOUR = D.tour; ALL = PL.flatMap(([g, l]) => l.map(a => ({ g, name: a[0], x: a[1], y: a[2], z: a[3], d: a[4], az: a[5], el: a[6], cut: a[7], note: a[8] }))); DECKS = D.decks;
}

// ---- camera moves ----
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const from = (t, d, az, el) => { az *= Math.PI / 180; el *= Math.PI / 180; return V(t.x + d * Math.sin(az) * Math.cos(el), t.y + d * Math.sin(el), t.z + d * Math.cos(az) * Math.cos(el)); };
let fly = null, dirty = 3;
function wake() { dirty = 3; }
ctl.addEventListener('change', wake);
document.addEventListener('visibilitychange', wake);
document.fonts?.addEventListener('loadingdone', wake);
function flyTo(t, d, az, el, sec = 1.8, exact = false) {
  if (cam.aspect < 1 && !exact) d *= Math.min(1.7, .55 + .5 / cam.aspect);
  wake();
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
function setCut(z, ui = true) { wake(); S.cut = clamp(z, M.cut.min, M.cut.max); if ((S.deck != null || !ui && S.stop != null) && z < M.cut.max - 1) setDeck(null, false); if (ui) $('cut').value = M.cut.max - z; }
function setDeck(i, move = true) {
  wake();
  if (move) { closeCard(); openFind(false); }
  const d = i == null ? null : DECKS[i];
  S.stop = d?.go ? i : null;
  [...$('decks').children].forEach((b, k) => b.setAttribute('aria-pressed', String(k === (i == null ? 0 : i + 1))));
  if (d?.go) { S.deck = null; setCut(d.go[6] ?? M.cut.def); flyTo(V(d.go[0], d.go[1], d.go[2]), d.go[3], d.go[4], d.go[5]); S.follow = null; return; }   // a stop along the model rather than a lid to lift
  S.deck = i;
  if (i == null) { if (S.cut > M.cut.max - 1 && move) S.cut = M.cut.def; $('cut').value = M.cut.max - S.cut; if (move) overview(1.6); }
  else { const [x, el, az, span] = D.view.deck; S.cut = M.cut.max; $('cut').value = 0; if (move) flyTo(V(x, d.y, 0), clamp(span * innerWidth / (innerWidth - side()) / cam.aspect, span * .5, span * .94), az, el, 1.6, true); }
}

// ---- interface ----
function fillDecks() {
  $('decks').setAttribute('aria-label', T(D.deckLabel || 'Lift off the decks'));
  $('decks').replaceChildren(...[D.whole, ...DECKS.map(d => d.name)].map((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = T(n); b.setAttribute('aria-pressed', String(!i)); if (i && DECKS[i - 1].low) b.className = 'low'; b.addEventListener('click', () => setDeck(i ? i - 1 : null)); return b; }));
}
$('cut').addEventListener('input', e => { setCut(M.cut.max - e.target.value, false); });
const setNight = v => { wake(); S.night = v; $('night').setAttribute('aria-pressed', v); };
function playbackText() {
  $('pause').textContent = T(S.paused ? 'Play' : 'Pause');
  $('pause').setAttribute('aria-pressed', S.paused);
  const x = S.speed + '×';
  $('speed').textContent = x;
  $('speed').title = F('Animation speed {x}, press to change', { x });
  $('speed').setAttribute('aria-label', $('speed').title);
}
const setPause = v => { S.paused = v; playbackText(); wake(); };
$('speed').addEventListener('click', () => {
  S.speed = S.speed === 1 ? .5 : S.speed === .5 ? 2 : 1;
  playbackText();
});
let nightWas = null; $('night').addEventListener('click', () => { nightWas = null; setNight(!S.night); }); $('pause').addEventListener('click', () => setPause(!S.paused));
setNight(S.night); setPause(S.paused);
const stepTo = d => open(ORDER[(ORDER.indexOf(cur) + d + ORDER.length) % ORDER.length]);
$('prev').addEventListener('click', () => stepTo(-1)); $('nextm').addEventListener('click', () => stepTo(1));
extras.start({
  highlights,
  pick: async (id, index) => {
    await open(id);
    if (cur === id && !busy && index != null) visitSpotlight(index);
  },
  go: n => { const p = ALL.find(p => p.name === n); if (p) go(p); }, note: n => ALL.find(p => p.name === n)?.note || '', hold: v => { held = v; last = performance.now(); } });
for (const [b, m] of [['bpics', 'pictures'], ['bfilm', 'film']]) $(b).addEventListener('click', () => { if (cur) extras.show(cur, m); });
$('bsound').addEventListener('click', () => { sound.toggle(); wake(); }); $('bhunt').addEventListener('click', () => { hunt.show(); if (hunt.isOpen()) { openFind(false); closeCard(); } });
const gallery = () => { extras.words(); hunt.words(); };
hunt.start({
  people, rooms, places: () => ALL, role: p => ROLE[p.role][0], cut: () => M.cut.def, deckName: r => deckName(r), done: extras.done,
  target: p => shown(p) && focusPoint(p), roomOf: p => { const q = posOf(p, S.t); return roomAt(q.setY(q.y + 1 + sheer(q.x, q.y))); },
  near: o => { closeCard(); const q = o.role ? posOf(o, S.t) : V((o.x0 + o.x1) / 2, o.y + 1, o.z1 - 1); if (S.deck != null || S.stop != null) setDeck(null, false); S.follow = null; S.tour = -1; setCut(M.cut.def); flyTo(V(q.x + 5, q.y + 1.5 + sheer(q.x, q.y), q.z), 30, 8, 10); }
});
const openFind = v => { if (v) { hunt.show(false); fillList(); } $('find').classList.toggle('open', v); $('places').setAttribute('aria-expanded', v); };
$('places').addEventListener('click', () => openFind(!$('find').classList.contains('open')));

let listActions = false;
function showTab(actions) {
  listActions = actions;
  for (const id of ['byPlace', 'byAction']) $(id).setAttribute('aria-pressed', (id === 'byAction') === actions);
  $('q').value = '';
  $('list').scrollTop = 0;
  fillList();
}
$('byPlace').addEventListener('click', () => showTab(false));
$('byAction').addEventListener('click', () => showTab(true));
const btn = (h, sub, fn) => { const b = document.createElement('button'); b.type = 'button'; b.append(h); if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); } b.addEventListener('click', fn); return b; };
function fillList() {
  const q = $('q').value.trim().toLowerCase(), L = $('list'), called = p => `${ROLE[p.role][0]} ${T(ROLE[p.role][0])} ${p.role} ${p.tool}`.toLowerCase(); L.replaceChildren();
  const head = t => { const h = document.createElement('h3'); h.textContent = T(t); L.append(h); };
  const prompt = T(listActions ? 'Find an action or person' : 'Find a place or a person');
  $('q').placeholder = $('ql').textContent = prompt;
  if (listActions) {
    const samples = new Map(), scores = new Map();
    for (const p of people) {
      const action = doing(p);
      if (!action || !q && p.act === ACT.idle && action === WHAT.idle) continue;
      if (q && ![action, actionText(p), actName[p.act], called(p), p.name, T(p.name), p.where, T(p.where)].join(' ').toLowerCase().includes(q)) continue;
      // A face in three-quarter view and an unobstructed path make a better first example.
      const score = (shown(p) ? 4 : 0) + (p.name ? .54 : 0) + Math.cos(p.yaw) +
        (p.z > M.cut.def - 3 ? .5 : 0) - (p.z < M.cut.min ? 1 : 0);
      if (score > (scores.get(action) ?? -Infinity)) { samples.set(action, p); scores.set(action, score); }
    }
    if (!samples.size && !q && people.length) samples.set(WHAT.idle, people[0]);
    if (!samples.size) {
      const empty = document.createElement('p');
      empty.textContent = T('No matching action or person.');
      L.append(empty);
    }
    for (const [action, p] of samples) {
      const b = btn(actionText(p), [T(p.name || ROLE[p.role][0]), T(p.where)].filter(Boolean).join(' · '), () => {
        openFind(false);
        meet(p, true, true);
      });
      L.append(b);
    }
    return;
  }
  const matches = spotlights.filter(p => !q || [p.name, T(p.name), p.note, T(p.note), T('Spotlight')].join(' ').toLowerCase().includes(q));
  if (matches.length) {
    head('Spotlight');
    for (const p of matches) L.append(btn(T(p.name), '', () => visitSpotlight(spotlights.indexOf(p))));
  }
  if (!q) { for (const [g] of PL) { head(g); ALL.filter(p => p.g === g).forEach(p => L.append(btn(T(p.name), '', () => { go(p); openFind(false); }))); } return; }
  const pl = ALL.filter(p => [p.name, p.g, T(p.name), T(p.g)].join(' ').toLowerCase().includes(q));
  const pe = people.filter(p => p.name && `${p.name} ${T(p.name)} ${called(p)} ${p.note} ${T(p.note)}`.toLowerCase().includes(q));
  const seen = new Set(), ro = people.filter(p => !p.name && called(p).includes(q) && !seen.has(p.role) && seen.add(p.role));
  const seenR = new Set(pl.map(p => p.name.toLowerCase())), rm = rooms.filter(r => (r.name + ' ' + T(r.name)).toLowerCase().includes(q) && !seenR.has(r.name.toLowerCase()) && seenR.add(r.name.toLowerCase())).slice(0, 12);
  if (pe.length + ro.length) { head('People'); pe.forEach(p => L.append(btn(T(p.name), T(p.where), () => { meet(p, true); openFind(false); }))); ro.forEach(p => L.append(btn(T(ROLE[p.role][0]), F('{n} ' + D.aboard, { n: people.filter(o => o.role === p.role && called(o).includes(q)).length }), () => { const a = people.filter(o => o.role === p.role && called(o).includes(q)), v = a.filter(shown); meet((v.length ? v : a)[Math.random() * (v.length || a.length) | 0], true); openFind(false); }))); }
  if (pl.length + rm.length) { head('Places'); pl.forEach(p => L.append(btn(T(p.name), '', () => { go(p); openFind(false); }))); rm.forEach(r => L.append(btn(T(r.name), T(deckName(r)), () => { goRoom(r); openFind(false); }))); }
  if (!L.children.length) { const p = document.createElement('p'); p.textContent = F('No one and nowhere by that name. Try {x}.', { x: T(D.hint) }); L.append(p); }
}
$('q').addEventListener('input', fillList);

let closeUp = false, framedCard = false;
let cardIs = ['', '', ''];   // in English, or a function that puts the sentence together
const cardText = () => { ['cardh', 'cardw', 'cardn'].forEach((k, i) => { const v = cardIs[i], t = typeof v === 'function' ? v() : T(v || ''); $(k).textContent = t; if (i) $(k).hidden = !t; }); $('portrait').textContent = T(closeUp ? 'Wide view' : 'Close-up'); $('follow').textContent = T(S.follow ? 'Stop following' : 'Follow'); $('tour').textContent = T(S.tour >= 0 ? 'End the tour' : 'Take the tour'); };
function card(h, w, n, o = {}) {
  if (!o.person) S.sel = null;
  closeUp = !!o.close;
  // Direct taps should leave the scene under the pointer. Only a guided
  // camera move needs to reserve more room for the information card.
  framedCard = !!o.framed;
  $('card').scrollTop = 0;
  cardIs = [h, w, n];
  $('follow').hidden = $('portrait').hidden = !o.person;
  $('another').hidden = !o.person || people.length < 2;
  $('nearby').hidden = !o.spot || !people.length;
  $('nextSpot').hidden = !o.spot || spotlights.length < 2;
  $('follow').setAttribute('aria-pressed', 'false');
  $('next').hidden = !o.tour;
  $('card').hidden = false;
  cardText();
  offset();
}
const here = n => n ? () => F(n === 1 ? '{n} person here now.' : '{n} people here now.', { n }) : '';
const closeCard = () => { $('card').hidden = true; $('follow').setAttribute('aria-pressed', 'false'); S.follow = null; S.sel = null; S.tour = -1; closeUp = framedCard = false; cardText(); offset(); };
$('cardx').addEventListener('click', closeCard);
const deckName = r => { const d = DECKS.find(d => d.id === r.deck); return d ? d.name : D.deckNames?.[r.deck] || (r.deck === 'lorlop' ? 'Lower orlop deck' : ''); };

function go(p, tour = false) {
  if (!tour) S.tour = -1;
  S.follow = null;
  if (S.deck != null || S.stop != null) setDeck(null, false);
  setCut(p.cut ?? M.cut.def);
  flyTo(V(p.x, p.y + (p.flat ? 0 : sheer(p.x, p.y)), p.z), p.d, p.az, p.el, tour ? 2.6 : 1.9);
  const spot = p === spotlight;
  let section = p.g;
  if (tour) section = () => F('Stop {a} of {b}', { a: S.tour + 1, b: TOUR.length });
  if (spot && spotlights.length > 1) section = () => T('Spotlight') + '  ·  ' + (spotlights.indexOf(p) + 1) + ' / ' + spotlights.length;
  card(p.name, section, p.note, { tour, spot, framed: true });
}

function visitSpotlight(index = 0) {
  if (!spotlights[index]) return;
  openFind(false);
  hunt.show(false);
  spotlight = spotlights[index];
  go(spotlight);
}
function nextSpot() {
  if (spotlights.length) visitSpotlight((spotlights.indexOf(spotlight) + 1) % spotlights.length);
}
$('spot').addEventListener('click', () => {
  if (!$('card').hidden && !$('nextSpot').hidden) nextSpot();
  else visitSpotlight();
});
$('nextSpot').addEventListener('click', nextSpot);
$('nearby').addEventListener('click', () => {
  const { x, y, z } = spotlight;
  let best, least = Infinity;
  for (const p of people) {
    const q = posOf(p, S.t);
    const score = Math.hypot(q.x - x, (q.y - y) * 1.5, q.z - z) + (p.tool ? 0 : 4) + (Math.cos(p.yaw) < 0 ? 3 : 0);
    if (score < least) { best = p; least = score; }
  }
  if (best) meet(best, true, true);
});
// where to put the cut so a room's front wall is out of the way
const openCut = (r, z = -1e9) => clamp(Math.max(Math.min(M.cut.def, r.z1 - Math.min(.5, (r.z1 - r.z0) * .2)), z), r.z0 + .4, M.cut.max - 1.5);
function goRoom(r) { S.follow = null; S.tour = -1; if (S.deck != null || S.stop != null) setDeck(null, false); const x = (r.x0 + r.x1) / 2; setCut(r.z0 > M.cut.def ? r.z1 - .5 : openCut(r)); const y = r.y + 1.2; flyTo(V(x, y + sheer(x, y), Math.min(r.z1, S.cut) - 1.5), clamp((r.x1 - r.x0) * 1.5, 9, 40), 6, 10); const n = people.filter(p => p.where === r.name).length; card(r.name, deckName(r), here(n), { framed: true }); }
// Use the same moving origin and cut planes as the person shader, before deck curvature.
function visibleAt(q) {
  const b = U.uIs.value, y = q.y + .15, z = q.z - .05;
  return y <= U.uTop.value &&
    !(z > U.uCut.value && q.x > U.uX0.value && q.x < U.uX1.value) &&
    !(y > U.uIsY.value && q.x > b.x && q.x < b.y && z > b.z && z < b.w);
}
const shown = p => visibleAt(posOf(p, S.t));
const lying = p => p.act === ACT.sleep || p.act === ACT.swim;
const focusPoint = (p, q = posOf(p, S.t)) => {
  const h = lying(p) ? .15 : p.act === ACT.scrub ? .47 :
    [ACT.sit, ACT.eat, ACT.play, ACT.type, ACT.row].includes(p.act) ? .68 : .95;
  q.y += sheer(q.x, q.y) + (h + (closeUp && S.sel === p && !lying(p) ? .21 : 0)) * p.scale;
  return q;
};
const WHAT = { idle: 'Standing about', walk: 'On the move', sit: 'Sitting', shovel: 'Shovelling', work: 'Hard at work', eat: 'At the table', esc: 'Riding the escalator', float: 'Floating', carry: 'Carrying something', swim: 'Swimming lengths', sleep: 'Fast asleep', dance: 'Dancing', fiddle: 'Playing the violin', row: 'Rowing', climb: 'Climbing a ladder', scrub: 'Scrubbing', wave: 'Waving', push: 'Wheeling a load', look: 'Keeping watch', ride: 'Taking exercise', lift: 'Riding the lift', play: 'Playing music', haul: 'Heaving away', racket: 'Playing squash', type: 'At the controls' };
const actName = Object.fromEntries(Object.entries(ACT).map(([k, v]) => [v, k]));
const basicAction = p => p.tool === 'book' && p.act === ACT.sit ? 'Reading' : p.tool === 'pipe' ? 'Having a smoke' : p.tool === 'broom' ? 'Sweeping' : p.tool === 'paper' ? 'Reading the paper' : p.tool === 'mobile' ? 'Looking at a phone' : p.tool === 'camera' ? 'Taking photographs' : WHAT[actName[p.act]];
const doing = p => actionDetail(p) || basicAction(p);
const actionText = p => actionDetail(p) ? T(actionDetail(p)) : T(basicAction(p) + '.').replace(/[。.]$/, '');

function meet(p, travel, close = false) {
  S.tour = -1; S.sel = p; S.follow = null;
  card(p.name || ROLE[p.role][0], () => [T(p.where), actionText(p)].filter(Boolean).join(' · '), p.note || '', { person: true, close, framed: travel });
  if (travel) framePerson(p, close);
}

function framePerson(p, close) {
  if (S.deck != null || S.stop != null) setDeck(null, false);
  const q = focusPoint(p), r = roomAt(q);
  const margin = (lying(p) ? 1.2 : .85) * p.scale;
  const cut = r && !r.open ? openCut(r, q.z + margin) : Math.max(q.z + margin, M.cut.def);
  setCut(close ? Math.min(cut, q.z + margin + .4) : cut);
  const yaw = Math.atan2(Math.sin(p.yaw), Math.cos(p.yaw)) * 180 / Math.PI;
  const az = lying(p) ? 8 : p.act === ACT.ride ? 56 : clamp(yaw * .66, -64, 64);
  // A portrait should keep the face and both hands above the information card.
  const phone = innerWidth <= 760 && !landscape();
  const headroom = phone ? Math.max(.39, ($('card').offsetTop - 63) / innerHeight) : .68;
  const d = lying(p) ? 6.4 : Math.max(4.85, 3.2 / headroom);
  flyTo(q, close ? Math.max(3.2, d * p.scale) : 9, close ? az : 14, close ? (lying(p) ? 24 : p.act === ACT.scrub ? 14 : 6) : 13, 1.3, close && !lying(p));
  if (close) follow(true);
}
$('portrait').addEventListener('click', () => {
  if (!S.sel) return;
  closeUp = !closeUp;
  framedCard = true;
  offset();
  framePerson(S.sel, closeUp);
  cardText();
});
$('another').addEventListener('click', () => {
  if (!S.sel) return;
  const p = S.sel, action = doing(p);
  const peers = people.filter(o => doing(o) === action);
  const pool = peers.length > 1 ? peers : people;
  const next = pool[(pool.indexOf(p) + 1) % pool.length], tracking = !!S.follow;
  meet(next, true, closeUp);
  if (!closeUp && tracking) follow(true);
});
function follow(on) {
  S.follow = on ? S.sel : null;
  if (on && !framedCard) { framedCard = true; offset(); }
  $('follow').setAttribute('aria-pressed', !!S.follow);
  cardText();
  if (S.follow) {
    // Open once for the full path, including side-to-side steps, without chasing the cut every frame.
    const p = S.follow;
    const reach = p.act === ACT.racket ? 1.1 : p.act === ACT.dance || p.act === ACT.row ? .36 : 0;
    const front = Math.max(p.z, p.to[2]) + .55 + reach;
    if (S.deck != null && Math.max(p.y, p.to[1]) + .15 > DECKS[S.deck].top - .26) setDeck(null, false);
    if (S.cut < front && S.cut < M.cut.max) setCut(front);
    if (!fly && cam.position.distanceTo(ctl.target) > 16) flyTo(focusPoint(p), 9, 14, 13);
  }
  wake();
}
$('follow').addEventListener('click', () => follow(!S.follow));
const step = () => { S.tour = (S.tour + 1) % TOUR.length; go(ALL.find(p => p.name === TOUR[S.tour]), true); };
$('tour').addEventListener('click', () => { if (S.tour >= 0) { closeCard(); setDeck(null); } else { S.tour = -1; step(); } }); $('next').addEventListener('click', step);

// ---- pointing ----
const roomAt = p => { let y = p.y; for (let i = 0; i < 4; i++) y = p.y - sheer(p.x, y); let best = null, bv = 1e9; for (const r of rooms) { const m = .16; if (p.x < r.x0 - m || p.x > r.x1 + m || p.z < r.z0 - m || p.z > r.z1 + m || y < r.y - .25 || y > r.y + r.h + .1) continue; const v = (r.x1 - r.x0) * (r.z1 - r.z0) * r.h * (r.open ? 40 : 1); if (v < bv) { bv = v; best = r; } } return best; };
const tmp = V(0, 0, 0);
function personAt(pt, tol) {
  let best = null, nearest = tol;
  for (const p of people) {
    posOf(p, S.t, tmp);
    if (Math.abs(tmp.x - pt.x) > tol * 2 || !visibleAt(tmp)) continue;
    focusPoint(p, tmp);
    const dx = Math.hypot(tmp.x - pt.x, tmp.z - pt.z), dy = Math.abs(tmp.y - pt.y);
    const d = lying(p) ? Math.hypot(dx * .6, dy) : Math.hypot(dx, Math.max(0, dy - .7 * p.scale) * 1.5);
    if (d < nearest) { nearest = d; best = p; }
  }
  return best;
}
const cv = $('view'); let ptr = null, down = null, lastHover = 0;
const uv = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
cv.addEventListener('pointerdown', e => { down = e.isPrimary && e.button === 0 ? e : null; fly = null; wake(); cv.classList.add('drag'); $('tip').style.opacity = 0; ptr = null; });
addEventListener('pointerup', e => { cv.classList.remove('drag'); if (live && down?.pointerId === e.pointerId && e.target === cv && Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) < 6) { const pt = post.point(...uv(e), cam); if (pt) { const d = cam.position.distanceTo(pt), p = hunt.at(pt) || personAt(pt, clamp(d * .012, .5, 3)); if (p) { hunt.clicked(p); meet(p); } else { const r = roomAt(pt); if (r) { hunt.clickedRoom(r); const n = people.filter(q => q.where === r.name).length, pl = ALL.find(a => a.name.toLowerCase() === r.name.toLowerCase()); S.follow = null; S.sel = null; S.tour = -1; card(r.name, deckName(r), pl ? pl.note : here(n)); } } } } down = null; });
cv.addEventListener('pointercancel', () => { down = null; ptr = null; cv.classList.remove('drag'); });
cv.addEventListener('pointermove', e => { if (down && Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) >= 6) down = null; if (!down && !e.buttons && e.pointerType === 'mouse') ptr = e; }); cv.addEventListener('pointerleave', () => { ptr = null; $('tip').style.opacity = 0; });
cv.addEventListener('wheel', () => { fly = null; }, { passive: true });
cv.addEventListener('dblclick', e => { if (!live) return; wake(); const pt = post.point(...uv(e), cam); if (pt) { const d = clamp(cam.position.distanceTo(pt) * .4, 6, 200), dir = cam.position.clone().sub(ctl.target).normalize(); fly = { a: cam.position.clone(), b: pt.clone().addScaledVector(dir, d), ta: ctl.target.clone(), tb: pt, k: 0, sec: calm ? .01 : .9 }; } });
function hover() { const [x, y] = uv(ptr), pt = post.point(x, y, cam), tip = $('tip'); let s = ''; if (!pt) cv.classList.remove('hit'); if (pt) { const d = cam.position.distanceTo(pt), p = d < 120 && personAt(pt, clamp(d * .008, .4, 1.2)); if (p) s = T(p.name || ROLE[p.role][0]); else { const r = roomAt(pt); if (r) s = T(r.name); } cv.classList.toggle('hit', !!p); } tip.textContent = s; tip.style.opacity = s ? 1 : 0; if (s) { const w = tip.offsetWidth; tip.style.transform = `translate(${Math.min(innerWidth - w - 8, ptr.clientX + 14)}px,${ptr.clientY + 18}px)`; } }
addEventListener('keydown', e => {
  if ($('show').open || $('gallery').open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') {
    if ($('find').classList.contains('open')) { openFind(false); $('places').focus(); }
    else if (!$('card').hidden) closeCard();
    else if (hunt.isOpen()) hunt.show(false);
    else e.target.blur?.();
    return;
  }
  if (e.repeat || e.target.matches('input, select')) return;
  if (e.key === 'n') setNight(!S.night);
  if (e.key === 's') { sound.toggle(); wake(); }
  if (e.key === 'p') setPause(!S.paused);
});

// ---- frame ----
let scale = 1, slow = 0, fast = 0, W = 0, H = 0;
function resize() { wake(); const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, small ? 1.75 : 2) * scale; W = w; H = h; renderer.setPixelRatio(pr); renderer.setSize(w, h, false); post.size(Math.max(2, w * pr | 0), Math.max(2, h * pr | 0)); cam.aspect = w / h; offset(); }
const landscape = () => innerHeight <= 540 && innerWidth >= 520;
const side = () => landscape() ? 116 : innerWidth > 760 ? 150 : 0;   // room taken by the deck list
function offset() {
  // A paused view also needs a fresh depth buffer when a card opens or closes.
  wake();
  const portrait = innerWidth <= 760 && !landscape(), reading = framedCard && !$('card').hidden;
  let dx = -side() / 2, dy = portrait ? Math.min(87, innerHeight * .115) : $('bar').offsetHeight * .4;
  if (reading) {
    if (landscape()) dx += $('card').offsetWidth * .5;
    else if (portrait) { dx = 22; dy = (innerHeight - $('card').offsetTop - 59) / 2; }
    else dy = Math.min(innerHeight * .155, (innerHeight - $('card').offsetTop) * .48);
  }
  cam.setViewOffset(innerWidth, innerHeight, dx, dy, innerWidth, innerHeight);
  cam.updateProjectionMatrix();
}
addEventListener('resize', resize);
const ez = k => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2, day = new THREE.Color('#fff0d6'), moon = new THREE.Color('#9cb9dc');
const near = (a, b, r, dt) => Math.abs(a - b) < .004 ? b : a + (b - a) * (1 - Math.exp(-r * dt));

let settling = false;
function update(dt) {
  const elapsed = S.paused ? 0 : dt * S.speed;
  S.t += elapsed; U.uTime.value = S.t;
  // opening: the skin peels back from the middle
  const Q = M.cut, [cx0, cx1] = Q.x, cm = (cx0 + cx1) / 2;
  if (S.open < 1) { S.open = calm ? 1 : Math.min(1, S.open + dt / 3.2); const k = ez(S.open); U.uX0.value = lerp(cm - .1, cx0, k); U.uX1.value = lerp(cm, cx1, k); S.cutNow = lerp(Q.max - .5, S.cut, Math.min(1, S.open * 4)); reshadow(); }
  const lid = D.lid || 99, c0 = S.cutNow, t0 = S.topNow; S.cutNow = near(S.cutNow, S.cut, 9, dt); const top = S.deck == null ? 999 : DECKS[S.deck].top - .26; S.topNow = S.topNow > lid && top < lid ? lid * .57 : near(S.topNow, top, 5, dt); if (S.topNow > lid * .58 && top > lid) S.topNow = 999;
  U.uCut.value = S.cutNow > Q.max - .6 ? 999 : S.cutNow; U.uTop.value = S.topNow; if (c0 !== S.cutNow || t0 !== S.topNow) reshadow();
  const sf = S.deck != null ? Q.lifted : S.cut > Q.max - 1.8 ? Q.open : Math.max(S.cutNow, Q.seaMin); E.uSeaF.value = near(E.uSeaF.value, sf, 7, dt); if (S.open < 1 && S.cut < Q.max - 2) E.uSeaF.value = lerp(Q.max + 4, S.cut, ez(S.open));
  S.nightNow = near(S.nightNow, S.night ? 1 : 0, 2.6, dt); const n = S.nightNow; E.uNight.value = n; root.classList.toggle('night', S.night || !!D?.world?.space);
  sun.color.copy(day).lerp(moon, n); sun.intensity = lerp(3.1, .30, n); hemi.intensity = lerp(.75, .06, n); scene.environmentIntensity = lerp(.42, .045, n); U.uLamp.value = lerp(.62, 1.5, n); U.uCap.value = lerp(.95, .34, n);
  settling = !!fly || S.open < 1 || S.cutNow !== S.cut || S.topNow !== top || n !== Number(S.night) || E.uSeaF.value !== sf;
  post.mOut.uniforms.uBl.value = lerp(.42, 1.1, n); post.mBright.uniforms.k.value = lerp(1.35, .7, n); post.mOut.uniforms.uEx.value = lerp(1, 1.15, n);
  D.update?.(S.t, elapsed); seaTick(S.t);
  for (const spot of spotlights) spot.tick(S.t);
  world.update(cam);
  // camera
  if (fly) { fly.k = Math.min(1, fly.k + dt / fly.sec); const k = ez(fly.k); cam.position.lerpVectors(fly.a, fly.b, k); ctl.target.lerpVectors(fly.ta, fly.tb, k); cam.position.addScaledVector(V(0, .35, 1), Math.sin(k * Math.PI) * Math.min(28, fly.ta.distanceTo(fly.tb) * .22)); if (fly.k >= 1) fly = null; }
  if (S.follow) {
    const q = focusPoint(S.follow);
    if (fly) {
      fly.b.add(q.clone().sub(fly.tb));
      fly.tb.copy(q);
    } else {
      const d = q.sub(ctl.target).multiplyScalar(1 - Math.exp(-6 * dt));
      ctl.target.add(d);
      cam.position.add(d);
    }
  }
  const Bd = M.bounds; ctl.target.x = clamp(ctl.target.x, -Bd.x, Bd.x); ctl.target.y = clamp(ctl.target.y, Bd.y0, Bd.y1); ctl.target.z = clamp(ctl.target.z, -Bd.z, Bd.z); ctl.update(); if (cam.position.y < Bd.y0 - 1) cam.position.y = Bd.y0 - 1;
  const dist = cam.position.distanceTo(ctl.target); root.classList.toggle('near', dist < (D.nearAt || 130)); sound.mix(clamp(1.15 - dist / (D.nearAt || 130), 0, 1), S.paused); cam.near = clamp(dist * .05, .14, 60);
  // In a narrow corridor the longitudinal section alone may leave a wall
  // between camera and subject. Trim the foreground perpendicular to the lens.
  portraitDepth.value = 0;
  if (closeUp && S.follow && !fly && dist < 14) {
    const p = S.follow, q = focusPoint(p);
    const reach = p.act === ACT.swim ? .77 : lying(p) || p.act === ACT.push ? 1.38 : p.tool || p.act === ACT.scrub ? .91 : .72;
    const depth = q.sub(cam.position).dot(tmp.subVectors(ctl.target, cam.position)) / dist;
    cam.near = Math.max(cam.near, depth - reach * p.scale);
    portraitDepth.value = Math.min(depth - .31 * p.scale, cam.near + .46);
  }
  cam.far = 2600;
  cam.updateProjectionMatrix();
  { const c = cam.position, W = D.world, wet = W.draft && Math.abs(c.x) < W.x - 1 && c.z > W.z + 1 && c.z < E.uSeaF.value && c.y < W.draft - .2; post.mOut.uniforms.uWet.value = wet ? 1 : 0; post.mOut.uniforms.uNight.value = n; }
  // only draw what can be seen
  const zc = U.uCut.value, xa = U.uX0.value, xb = U.uX1.value, gone = g => g.z0 > zc && g.x0 > xa && g.x1 < xb;   // lies wholly in the part that is cut away
  const closed = U.uCut.value > Q.max - 1.4 && S.deck == null, deck = S.topNow < lid, Zn = M.zone;
  for (const g of groups) { let v = g.zone === 'R' ? cam.position.z < g.z1 : g.zone === 'O' || (deck ? true : closed ? !!D.form.skin && !g.lod : g.zone === 'S' ? U.uCut.value > Zn.sCut : g.zone === 'P' ? U.uCut.value < Zn.pCut : true); if (v && g.lod) v = cam.position.distanceTo(g.s.center) - g.s.radius < g.lod; if (v && gone(g)) v = false; g.mesh.visible = v; }
  // close-up figures for the nearest groups only, up to a couple of hundred people at a time
  let cuts = small ? 3 : 6, left = small ? 76 : 220;
  const by = S.crowd;
  contacts?.(S.t, cam.position, by, visibleAt);
  for (const c of by) {
    c.q = cam.position.distanceTo(c.s.center);
    c.d = c.q - c.s.radius;
    c.nr = false;
    c.focus = !!S.sel && c.list.includes(S.sel);
  }
  const ns = by.filter(c => (c.focus || !gone(c)) && c.d < (small ? 12 : 18)).sort((a, b) => b.focus - a.focus || a.q - b.q);
  for (const c of ns) {
    if (left < 0) break;
    const n = c.hi.geometry.instanceCount;
    if (!c.focus && n > left + (small ? 24 : 60)) continue;
    if (!c.ul) {
      if (cuts-- <= 0) { wake(); continue; }
      c.ul = c.near();
    }
    c.nr = true;
    left -= n;
  }
  for (const c of by) { const far = c.d > (small ? 70 : 110), v = !gone(c); if (c.ul) c.ul.visible = c.nr && v; c.hi.visible = v && !far && !c.nr; c.lo.visible = v && far; }
}
let last = 0, frames = 0, live = false, hovered = null;
function frame(now) {
  requestAnimationFrame(frame); if (!live || held || document.hidden || $('gallery').open) { last = now; return; } const raw = Math.max(0, now - last), dt = Math.min(.1, raw / 1000); last = Math.max(last, now);   // the first frame after a build can be stamped earlier than the build's end
  if (S.paused && !dirty && !settling && !shadowT) {
    if (ptr && ptr !== hovered && now - lastHover > 110) { lastHover = now; hover(); hovered = ptr; }
    return;
  }
  if (dirty) dirty--;
  update(dt); if (shadowT > 0 && (frames % 5 === 0 || S.cutNow === S.cut)) { renderer.shadowMap.needsUpdate = true; if (S.cutNow === S.cut && S.open >= 1) shadowT = 0; }
  renderer.info.reset(); post.render(scene, cam); frames++;
  if (ptr && now - lastHover > 110 && !fly) { lastHover = now; hover(); hovered = ptr; }
  // step the resolution down on slow machines, and back up if there is room
  if (frames > 40 && raw < 400) { slow = raw > 34 ? slow + 1 : Math.max(0, slow - 1); fast = raw < 19 ? fast + 1 : 0; if (slow > 25 && scale > .5) { scale = Math.max(.5, scale - .15); slow = 0; fast = -900; resize(); } else if (fast > 420 && scale < 1) { scale = Math.min(1, scale + .1); fast = 0; resize(); } }
}

// ---- words ----
function heading() {
  const name = (LIST.find(l => l[0] === cur) || LIST[0])[1]; document.title = T(D.title || 'Cutaway models'); $('h1').textContent = F('{x}, cut open', { x: T(name) });
  $('sub').textContent = F(D.sub('{n}'), { n: nf(people.length) }) + (now() === 'en' ? ' ' : '') + T(navigator.maxTouchPoints ? 'Drag to turn, pinch to zoom, tap anyone to meet them.' : 'Drag to turn, scroll to zoom, click anyone to meet them.'); $('view').setAttribute('aria-label', F('3D cutaway model: {x}', { x: T(name) }));
  $('nown').textContent = T(name); $('cutl').textContent = T(D.cutLabel || 'Cut through the hull'); $('cutr').textContent = T(D.cutEnd || 'Port side');
}
// everything that is on the page already, once more in the language of now; the model itself stays as it is
function retell() { page(); playbackText(); gallery(); loadText(); cardText(); $('tip').style.opacity = 0; if (!D || !cur) return; heading(); const on = S.deck ?? S.stop; fillDecks(); if (on != null) $('decks').children[on + 1].setAttribute('aria-pressed', 'true'), $('decks').children[0].setAttribute('aria-pressed', 'false'); fillList(); world?.retell(); resize(); }
$('lang').addEventListener('change', async e => { await setLang(e.target.value); keepLang(); retell(); });
langReady = langReady.then(() => { gallery(); cardText(); playbackText(); });

// ---- opening a model ----
let busy = false, want = null, lost = false, resume = null, generation = 0;
async function open(id, saved) {
  const entry = LIST.find(l => l[0] === id) || LIST[0]; if (busy) { want = id; return; } if (cur === entry[0]) return; busy = true;
  const L = $('load'); $('tip').style.opacity = 0; ptr = down = null; L.hidden = false; L.classList.remove('done'); $('loadp').hidden = false; $('loadb').hidden = true; closeCard(); openFind(false); live = false; fly = null;
  try {
    await build(entry);
    if (lost) throw new Error('WebGL context lost during model setup');
    cur = entry[0]; if (location.hash.slice(1) !== cur && (saved || LIST[0][0] !== cur || location.hash)) try { history.replaceState(null, '', '#' + cur); } catch { location.hash = cur; }
    heading(); extras.mark(cur); sound.place(cur); hunt.place(cur); $('nowp').setAttribute('d', entry[3]);
    const Q = M.cut, B2 = M.bounds, sh = M.sun; $('cut').max = Q.max - Q.min; $('cut').step = (Q.max - Q.min) / 270; 
    ctl.minDistance = B2.near; ctl.maxDistance = B2.far; Object.assign(sun.shadow.camera, { left: sh.l, right: sh.r, top: sh.t, bottom: sh.b, near: sh.n ?? 20, far: sh.f ?? 380 }); sun.shadow.camera.updateProjectionMatrix(); const k = sh.k ?? 1; sun.target.position.set(...sh.at); sun.position.set(sh.at[0] + 70 * k, sh.at[1] + 120 * k, sh.at[2] + 150 * k); sun.shadow.normalBias = sh.bias ?? .12;
    if (!saved) { if (D.night && !S.night) { nightWas = false; setNight(true); } else if (!D.night && nightWas === false) { nightWas = null; setNight(false); } }   // a model may open at night, and gives the day back afterwards
    Object.assign(S, { cut: Q.def, cutNow: Q.max, deck: null, stop: null, topNow: 999, t: 40, follow: null, sel: null, open: 0, tour: -1 }); fillDecks(); resize(); showTab(false); $('byAction').hidden = !people.length; $('cut').value = Q.max - Q.def;
    if (saved?.cam) { S.t = saved.t ?? S.t; S.open = 1; [U.uX0.value, U.uX1.value] = Q.x; S.cutNow = S.cut = saved.cut; $('cut').value = Q.max - saved.cut; cam.position.fromArray(saved.cam); ctl.target.fromArray(saved.tgt); if (saved.deck != null) setDeck(saved.deck, false); } else overview(0);
    update(.001); renderer.shadowMap.needsUpdate = true; renderer.compile(scene, cam); renderer.info.reset(); post.render(scene, cam); $('loadp').value = 100; L.classList.add('done'); setTimeout(() => { if (L.classList.contains('done')) L.hidden = true; }, 900); live = true; last = performance.now(); frames = 0;
  } catch (e) { if (!lost) console.error(e); cur = null; fail('Something went wrong while building this model. Reload the page to try again.'); }
  busy = false; if (want && want !== cur) { const w = want; want = null; open(w); } else want = null;
}
cv.addEventListener('webglcontextlost', e => {
  e.preventDefault();
  lost = true;
  generation++;
  resume = live && cur ? { id: cur, cam: cam.position.toArray(), tgt: ctl.target.toArray(), deck: S.deck, cut: S.cut, t: S.t } : null;
  live = false;
  // Release listeners on the old WebGL handles before Three creates a new context.
  clear();
  post.dispose();
  sun.shadow.dispose();
  sun.shadow.map = null;
  scene.environment?.dispose();
  scene.environment = null;
  for (const { value } of [U.tHull, U.tLight, U.tFire, finishMap]) value?.dispose();
  fail('Something went wrong while building this model. Reload the page to try again.');
});
cv.addEventListener('webglcontextrestored', () => {
  lost = false;
  const id = resume?.id || want || location.hash.slice(1) || LIST[0][0];
  cur = null;
  open(id, resume);
  resume = null;
});
addEventListener('hashchange', () => { const id = location.hash.slice(1); if (LIST.some(l => l[0] === id)) open(id); });
{
  const h = window.claude?.hot, start = d => { if (d?.cam) { setNight(d.night); S.nightNow = d.night ? 1 : 0; setPause(d.paused); } const id = d?.id || location.hash.slice(1); open(LIST.some(l => l[0] === id) ? id : LIST[0][0], d); };
  h?.snapshot(() => ({ id: cur, cut: S.cut, deck: S.deck, night: S.night, paused: S.paused, cam: cam.position.toArray(), tgt: ctl.target.toArray() }));
  requestAnimationFrame(frame); if (h?.ready) h.ready(start); else start(h?.data);
}

// for anyone tinkering in the console
window.app = { visitSpotlight, get spotlights() { return spotlights; }, get spotlight() { return spotlight; }, hunt, roomAt, posOf: p => { const q = posOf(p, S.t); q.y += sheer(q.x, q.y); return q; }, ctl, S, U, E, M, scene, cam, people, rooms, groups, stats, report, count, renderer, post, setCut, setDeck, setNight, setPause, open, go: n => go(ALL.find(p => p.name === n)), goRoom: n => goRoom(rooms.find(r => r.name === n)), meet, flyTo: (x, y, z, d, az, el, s) => flyTo(V(x, y, z), d, az, el, s), update, get D() { return D; }, get places() { return ALL; } };
