// Run in the browser console in a fresh tab after the first model loads:
//   await (await import('./tests/models.js')).checkModels()
// Pass an array of model IDs for a shorter run. This moves the camera, pauses
// playback and changes scenes. It never submits scores or changes preferences.
import { ORDER } from '../js/list.js';
import { highlights } from '../js/spotlight.js';
import { T } from '../js/lang.js';
import { ACT, actionSample, posOf } from '../js/people.js';

const el = id => document.getElementById(id);
const finite = p => [p.x, p.y, p.z].every(Number.isFinite);

export async function checkModels(ids = ORDER) {
  const a = window.app, results = [];
  if (!a?.D || !el('load').classList.contains('done')) throw new Error('Wait for the first model to load');
  const gl = a.renderer.getContext();
  a.setPause(true);
  for (const id of ids) {
    const check = (ok, message) => { if (!ok) throw new Error(id + ' / ' + message); };
    check(ORDER.includes(id), 'unknown ID');
    await a.open(id);
    check(el('load').classList.contains('done'), el('loadt').textContent);
    check(a.D.tour.every(n => a.places.some(p => p.name === n)), 'missing stop');
    check(a.places.every(finite), 'invalid camera destination');
    check(a.people.length > 0, 'empty crowd');
    const additions = highlights(id), spots = a.spotlights;
    check(spots.length === additions.length + 1 && !el('spot').hidden, 'missing spotlight');
    check(new Set(spots.map(p => p.name)).size === spots.length, 'duplicate title');
    check(spots.every(p => p.camera.length === 7 && p.camera.every(Number.isFinite) && p.d > 0 &&
      p.cut >= a.M.cut.min && p.cut <= a.M.cut.max && typeof p.tick === 'function'), 'invalid spotlight');
    check(a.people.every(p => Number.isFinite(actionSample(p, 40))), 'invalid action time');
    if (id === 'titanic') {
      const level = a.people.filter(p => p.act === ACT.swim ||
        (p.act === ACT.walk && ['greaser', 'engineer'].includes(p.role) && /boiler room|engine room/i.test(p.where)));
      check(level.some(p => p.act === ACT.swim) && level.every(p => Math.abs(p.y - p.to[1]) < .001),
        'swimmer or catwalk route changes height');
      check(a.people.some(p => /staircase/i.test(p.where) && Math.abs(p.y - p.to[1]) > 1),
        'staircase routes flattened');
    }
    const rigs = new Set();
    for (const m of a.scene.children) {
      if (!m.material?.modelUniforms?.rigId) continue;
      rigs.add(m.name);
      const { position, aJoint } = m.geometry.attributes;
      if (aJoint) check(aJoint.count === position.count, 'incomplete joint data on ' + m.name);
    }
    check(rigs.size > 0, 'no animated props');
    for (const t of [0, 40, 40.75, 181.15]) {
      a.S.t = t;
      a.update(.1);
      a.scene.updateMatrixWorld(true);
      check(a.people.every(p => finite(posOf(p, t))), 'invalid person position');
      check(a.scene.children.every(m => m.matrixWorld.elements.every(Number.isFinite)), 'invalid transform');
      check(a.S.t === t, 'clock advanced while paused');
    }
    el('spot').click();
    check(el('nextSpot').hidden === (spots.length === 1), 'incorrect switch visibility');
    for (const [i, spot] of spots.entries()) {
      check(a.spotlight === spot && el('cardh').textContent === T(spot.name), 'wrong spotlight');
      check(a.S.cut === spot.cut && !a.S.follow, 'wrong cut or tracking state');
      if (i < additions.length) check(spot.name === additions[i].name, 'gallery order mismatch');
      if (spots.length > 1) el('nextSpot').click();
    }
    check(a.spotlight === spots[0], 'spotlights did not wrap');
    check(!el('nearby').hidden && !a.S.sel, 'missing nearby button');
    el('nearby').click();
    const nearby = a.S.sel;
    check(nearby && a.S.follow === nearby && !el('portrait').hidden, 'failed to meet a nearby person');
    el('another').click();
    check(a.S.sel && a.S.sel !== nearby && a.S.follow === a.S.sel, 'failed to switch subjects');
    const label = el('portrait').textContent;
    el('portrait').click();
    check(el('portrait').textContent !== label, 'failed to change framing');
    el('cardx').click();
    el('byAction').click();
    const actions = [...el('list').querySelectorAll('button')];
    check(actions.length > 0, 'no action shortcuts');
    for (const b of actions) {
      b.click();
      const p = a.S.follow;
      check(p && p === a.S.sel, 'follow missed ' + b.textContent);
      const front = Math.max(p.z, p.to[2]);
      check(a.S.cut >= front || a.S.cut >= a.M.cut.max - .6, 'route clipped ' + b.textContent);
    }
    el('cardx').click();
    el('byPlace').click();
    a.setDeck(null);
    check(!a.S.sel && !a.S.follow, 'follow did not clear');
    for (let i = 0; i < 36; i++) a.update(.1);
    a.post.render(a.scene, a.cam);
    const p = a.post.point(.5, .5, a.cam);
    if (p) {
      p.project(a.cam);
      check(Math.hypot(p.x, p.y) < .00001, 'pointer projection drift');
    }
    check(!gl.isContextLost() && gl.getError() === gl.NO_ERROR, 'WebGL error');
    results.push({ id, highlights: spots.length, people: a.people.length, actions: actions.length, props: rigs.size,
      stops: a.D.tour.length, programs: a.renderer.info.programs.length });
  }
  console.table(results);
  return results;
}
