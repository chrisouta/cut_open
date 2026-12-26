// The parts of the page that need no 3D: the window to choose a model, and each model's pictures and film.
// They also work on a phone or browser that can't run the models themselves. Nothing here is fetched before it is opened.
import { LIST, GROUPS } from './list.js';
import { T, F, useModel } from './lang.js';

const $ = id => document.getElementById(id), media = f => new URL('../media/' + f, import.meta.url).href;
const outline = p => `<svg viewBox="0 0 60 22" aria-hidden="true"><path d="${p}"/></svg>`, nameOf = id => LIST.find(l => l[0] === id)[1];
let host = {}, only = false;   // only: pictures and films, no 3D

// ---- choosing a model ----
export function start(h) {
  host = h; if (!h.pick) only = true;
  $('groups').append(...GROUPS.map(([g, ids]) => {
    const s = document.createElement('section'), h3 = document.createElement('h3'), d = document.createElement('div'); h3.dataset.en = g;
    d.append(...ids.map(id => {
      const [, name, , path] = LIST.find(l => l[0] === id), a = document.createElement('a'), im = new Image(480, 270); a.href = '#' + id; a.id = 'm-' + id;
      Object.assign(im, { alt: '', loading: 'lazy', decoding: 'async' }); im.addEventListener('error', () => { im.outerHTML = outline(path); }); im.src = media(`t/${id}.webp`);
      a.append(im, document.createElement('span')); a.lastChild.dataset.en = name; a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); $('gallery').close(); only ? show(id) : host.pick(id); }); return a;
    })); s.append(h3, d); return s;
  }));
  $('nowc').dataset.n = LIST.length; done();
}
$('all').addEventListener('click', () => choose()); $('galx').addEventListener('click', () => $('gallery').close());
$('gallery').addEventListener('click', e => { if (e.target === $('gallery')) $('gallery').close(); });
// Only the interactive viewer can navigate to a particular scene. Leave the
// pictures-only fallback usable even when WebGL is unavailable.
function choose() {
  $('collection').hidden = only || !host.highlights;
  if (!only && host.highlights) {
    $('collection').querySelector('b').textContent = LIST.reduce((n, [id]) => n + host.highlights(id).length, 0);
  }
  $('galq').value = '';
  collection(false);
  $('gallery').showModal();
  ($('groups').querySelector('[aria-current]') || $('groups').querySelector('a')).focus();
}

function makeExhibits() {
  if ($('exhibits').childElementCount) return;
  for (const [, ids] of GROUPS) for (const id of ids) {
    host.highlights(id).forEach(({ name, note }, index) => {
      const row = document.createElement('button'), im = new Image(480, 270);
      row.type = 'button';
      row.dataset.model = id;
      row.dataset.note = note;
      row.dataset.index = index;
      Object.assign(im, { alt: '', loading: 'lazy', decoding: 'async' });
      im.onerror = () => { im.onerror = null; im.src = media('t/' + id + '.webp'); };
      im.src = media('highlights/' + id + '-' + index + '.webp');
      const title = document.createElement('span'), model = document.createElement('small');
      title.dataset.en = name;
      model.dataset.en = nameOf(id);
      row.append(im, title, model);
      row.onclick = () => {
        $('gallery').close();
        host.pick(id, index);
      };
      $('exhibits').append(row);
    });
  }
}
function collection(on) {
  if (on) makeExhibits();
  $('collection').setAttribute('aria-pressed', on);
  $('groups').hidden = on;
  $('exhibits').hidden = !on;
  if (on) {
    for (const e of $('exhibits').querySelectorAll('[data-en]')) e.textContent = T(e.dataset.en);
    $('exhibits').scrollTop = 0;
  }
  const prompt = T(on ? 'Search highlights' : 'Search the models');
  $('galq').placeholder = prompt;
  $('galq').setAttribute('aria-label', prompt);
  sift();
}
$('collection').addEventListener('click', () => collection($('exhibits').hidden));

function sift() {
  const q = $('galq').value.trim().toLowerCase(), models = $('exhibits').hidden;
  let n = 0;
  if (models) {
    for (const s of $('groups').querySelectorAll('section')) {
      let any = 0;
      for (const a of s.querySelectorAll('a')) {
        const en = a.lastElementChild.dataset.en;
        a.hidden = !!q && ![en, T(en), a.id.slice(2)].join(' ').toLowerCase().includes(q);
        if (!a.hidden) any++;
      }
      s.hidden = !any;
      n += any;
    }
  } else {
    for (const b of $('exhibits').children) {
      const { model, note } = b.dataset, title = b.querySelector('span').dataset.en, en = nameOf(model);
      b.hidden = !!q && ![model, en, T(en), title, T(title), note, T(note)].join(' ').toLowerCase().includes(q);
      if (!b.hidden) n++;
    }
  }
  $('galn').textContent = T(models ? 'No model by that name.' : 'No matching highlights.');
  $('galn').hidden = n > 0;
}
$('galq').addEventListener('input', sift);
export function mark(id) { only = !host.pick; for (const a of $('groups').querySelectorAll('a')) a.id === 'm-' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }
export function words() { for (const e of $('groups').querySelectorAll('[data-en]')) e.textContent = T(e.dataset.en); $('nowc').textContent = F('All {n} models', { n: LIST.length }); if ($('show').open) paint(); }
// a tick on the models whose hidden people have all been found
export function done() { let f = {}; try { f = JSON.parse(localStorage.getItem('found') || '{}'); } catch { } for (const a of $('groups').querySelectorAll('a')) a.classList.toggle('found', a.id.slice(2) in f); }
// when the model can't be shown: a way to the pictures instead
export function instead() { $('loadb').hidden = false; }
$('loadb').addEventListener('click', () => { only = true; choose(); });

// ---- pictures and film ----
const CAP = { '*open': 'Cut open', '*closed': 'Closed', '*night': 'At night', '*day': 'By day' }, cap = n => T(CAP[n] || n), infos = new Map();
let cur = '', info = null, at = 0, mode = 'pictures', bad = false;
const fetchInfo = id => infos.get(id) ?? infos.set(id, fetch(media(id + '/info.json')).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { infos.delete(id); throw e; })).get(id);
export async function show(id, m = 'pictures') {
  if (id !== cur) { cur = id; at = 0; info = null; $('pic').removeAttribute('src'); $('film').removeAttribute('src'); $('film').load(); } mode = m; bad = false;
  if (!$('show').open) { $('show').showModal(); host.hold?.(true); } paint();
  try { if (only) await useModel(id); const i = await fetchInfo(id); if (id === cur) info = i; } catch { bad = id === cur; } if (id === cur) { paint(); $(mode === 'film' ? 'film' : 'picn').focus({ preventScroll: true }); }
}
function paint() {
  const film = mode === 'film'; $('showh').textContent = T(nameOf(cur)); $('tabp').setAttribute('aria-pressed', !film); $('tabf').setAttribute('aria-pressed', film);
  $('pic').hidden = film; $('film').hidden = !film; $('picp').hidden = $('picn').hidden = film; $('chap').hidden = !film; $('capt').hidden = film; $('capn').hidden = film; $('goto').hidden = true;
  if (!info) { $('capt').hidden = false; $('capt').textContent = T(bad ? 'The pictures could not be fetched. Check the connection and try again.' : 'Fetching the pictures'); $('capc').textContent = ''; $('save').hidden = true; $('chap').replaceChildren(); return; }
  $('save').hidden = false;
  if (film) {
    const v = $('film'), f = media(`${cur}/film.mp4`); if (v.src !== f) { v.poster = media(`${cur}/1.webp`); v.src = f; } $('capc').textContent = ''; $('save').href = f; $('save').download = cur + '.mp4'; $('save').textContent = T('Download the film');
    $('chap').replaceChildren(...info.f.map(([t, n]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.t = t; b.textContent = n === '*open' ? T('Opening up') : cap(n); b.addEventListener('click', () => { v.currentTime = t + .05; v.play().catch(() => { }); }); return b; })); chapter(); return;
  }
  $('film').pause(); const n = info.p[at], f = media(`${cur}/${at + 1}.webp`), note = info.n?.[n] || host.note?.(n) || '';
  if ($('pic').src !== f) { $('pic').classList.add('wait'); $('pic').src = f; } $('pic').alt = `${T(nameOf(cur))}: ${cap(n)}`; $('capt').textContent = cap(n); $('capn').textContent = note ? T(note) : ''; $('capn').hidden = !note;
  $('capc').textContent = F('{a} of {b}', { a: at + 1, b: info.p.length }); $('save').href = f; $('save').download = `${cur}-${at + 1}.webp`; $('save').textContent = T('Download the picture'); $('goto').hidden = only || !host.go || n[0] === '*';
}
const turn = d => { if (!info || mode === 'film') return; at = (at + d + info.p.length) % info.p.length; paint(); };
const chapter = () => { const t = $('film').currentTime; let on = null; for (const b of $('chap').children) if (+b.dataset.t <= t + .06) on = b; for (const b of $('chap').children) b.toggleAttribute('aria-current', b === on); };
$('pic').addEventListener('load', () => { $('pic').classList.remove('wait'); if (info) new Image().src = media(`${cur}/${(at + 1) % info.p.length + 1}.webp`); });
$('picp').addEventListener('click', () => turn(-1)); $('picn').addEventListener('click', () => turn(1)); $('film').addEventListener('timeupdate', chapter);
$('tabp').addEventListener('click', () => { mode = 'pictures'; paint(); }); $('tabf').addEventListener('click', () => { mode = 'film'; paint(); if (info) $('film').play().catch(() => { }); });
$('goto').addEventListener('click', () => { const n = info.p[at]; $('show').close(); host.go(n); });
$('showx').addEventListener('click', () => $('show').close()); $('show').addEventListener('close', () => { $('film').pause(); host.hold?.(false); if (only) choose(); });
$('show').addEventListener('keydown', e => { if (e.target === $('film')) return; if (e.key === 'ArrowLeft') turn(-1); if (e.key === 'ArrowRight') turn(1); });
let sx = null; $('stage').addEventListener('touchstart', e => { sx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true }); $('stage').addEventListener('touchend', e => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(d) > 45) turn(d < 0 ? 1 : -1); });
