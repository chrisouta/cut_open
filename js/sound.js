// The sounds of a model: one for outside (sea, wind, town) and one for inside, mixed by how close the camera is.
// Silent until the visitor switches it on, and nothing is fetched before that.
const OUT = {
  sea: 'titanic victory yamato iowa nimitz ohio cruise icebreaker viking pirate junk oil-platform lighthouse pharos mechwhale bridge',
  town: 'cathedral opera kowloon tube terminal stadium museum hospital library clocktower mall hotel school firehouse irontower empire-state skyrise bank newspaper carworks brewery fishmarket filmlot port shipyard himeji palace undercity baths colosseum recycle airport datacentre robot steel choco funpark circus',
  country: 'castle tulou farm treetown beehive ants canal river onsen zoo body greatwall walkhouse wizard observatory mont hoover-dam nuclear collider',
  desert: 'pyramid rockcity marscol', jungle: 'maya volcano dragon', snow: 'ski santa polar', night: 'haunted dreams nightex timeagency', deep: 'deep seatunnel aquarium', cave: 'mine', sky: 'jumbo akron cloudcastle weather skylift ice', space: 'saturn-v station moonbase starship'
};
export const outside = Object.fromEntries(Object.entries(OUT).flatMap(([k, v]) => v.split(' ').map(id => [id, k])));
const LEN = 48, LEAD = .2, media = f => new URL(`../media/sound/${f}.mp3`, import.meta.url).href, btn = document.getElementById('bsound');
let ctx = null, on = false, id = '', still = false; const bus = { out: null, in: null }, playing = { out: null, in: null }, files = new Map();

const buffer = f => files.get(f) ?? files.set(f, fetch(media(f)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).catch(e => { files.delete(f); throw e; })).get(f);
function hush(k, sec = 1.2) { const p = playing[k]; playing[k] = null; if (!p?.g) return; const t = ctx.currentTime; p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(p.g.gain.value, t); p.g.gain.linearRampToValueAtTime(0, t + sec); p.s.stop(t + sec + .1); }
async function play(k, f) {
  if (playing[k]?.f === f) return; hush(k); const me = playing[k] = { f }; let b; try { b = await buffer(f); } catch { if (playing[k] === me) playing[k] = null; return; } if (playing[k] !== me || !on) return;
  me.g = ctx.createGain(); me.g.gain.setValueAtTime(0, ctx.currentTime); me.g.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.6); me.g.connect(bus[k]);
  me.s = Object.assign(ctx.createBufferSource(), { buffer: b, loop: true, loopStart: LEAD, loopEnd: LEAD + LEN }); me.s.connect(me.g); me.s.start(0, LEAD + Math.random() * LEN);
  while (files.size > 4) { const old = [...files.keys()].find(x => x !== playing.in?.f && x !== playing.out?.f); if (!old) break; files.delete(old); }
}
const go = () => { if (on && id) { play('out', 'out-' + (outside[id] || 'country')); play('in', id); } };
export function place(model) { id = model; go(); }
export function toggle(v = !on) {
  on = v; btn.setAttribute('aria-pressed', on);
  if (on && !ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); const all = ctx.createDynamicsCompressor(); all.connect(ctx.destination); for (const k in bus) { bus[k] = ctx.createGain(); bus[k].gain.value = .5; bus[k].connect(all); } }
  if (on) { ctx.resume(); go(); } else if (ctx) { hush('out', .5); hush('in', .5); setTimeout(() => { if (!on) ctx.suspend(); }, 700); }
}
// near: 0 seen from far off, 1 right among the people
export function mix(near, paused) {
  if (!on || !ctx) return; const t = ctx.currentTime, k = paused ? 0 : 1; bus.out.gain.setTargetAtTime(k * (.75 - .5 * near), t, .25); bus.in.gain.setTargetAtTime(k * (.12 + .75 * near), t, .25);
}
document.addEventListener('visibilitychange', () => { if (on && ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
// a little chime, for the search game
export function chime(notes = [659, 880]) {
  if (!on || !ctx) return; notes.forEach((f, i) => { const t = ctx.currentTime + i * .11, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + .9); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 1); });
}
