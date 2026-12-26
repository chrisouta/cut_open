// Stable labels and representative beats for the character viewer. Clip names
// describe the movement over a whole phrase, even during its quiet intervals.
const clips = {
  chat: ['In conversation', .25],
  stretch: ['Stretching', .38],
  sleeve: ['Straightening a sleeve', .27],
  salute: ['Saluting', .31],
  shade: ['Shading the eyes', .38],
  point: ['Pointing into the distance', .35],
  rest: ['Resting the chin on a hand', .4],
  fold: ['Folding the arms', .35],
  sit: ['Shifting in the seat', .29],
  reach: ['Reaching and placing', .35],
  control: ['Operating controls', .28],
  inspect: ['Inspecting the work', .45],
  wipe: ['Wiping the counter', .27],
  hammer: ['Swinging a hammer', .25],
  repair: ['Turning a wrench', .31],
  sweep: ['Sweeping the floor', .35],
  mop: ['Mopping the floor', .35],
  saw: ['Sawing', .31],
  brush: ['Brushing a surface', .33],
  read: ['Reading a book', .37],
  letter: ['Reading a letter', .37],
  paper: ['Reading the paper', .37],
  notes: ['Checking notes', .37],
  mobile: ['Checking a phone', .36],
  photo: ['Taking a picture', .44],
  watch: ['Looking through binoculars', .42],
  cook: ['Tossing food in a pan', .36],
  drink: ['Taking a sip', .46],
  meal: ['Eating with a spoon', .46],
  headset: ['Adjusting a headset', .71],
  keys: ['Typing and checking', .22],
  tray: ['Balancing a tray', .28],
  case: ['Pulling a suitcase', .28],
  basket: ['Carrying a basket', .28],
  load: ['Balancing a load', .28],
  trolley: ['Pushing a trolley', .28],
  barrow: ['Pushing a wheelbarrow', .28],
  violin: ['Bowing a violin', .28],
  cello: ['Bowing a cello', .28],
  piano: ['Playing the piano', .28],
  accordion: ['Playing the accordion', .28],
  trumpet: ['Playing the trumpet', .28],
  stride: ['Walking briskly', .28],
  amble: ['Strolling', .28],
  pull: ['Pulling hand over hand', .35],
  dig: ['Digging and lifting', .43],
  wave: ['Waving a greeting', .34]
};
const rhythm = new WeakMap();
const styles = { chat: 1, stretch: 2, sleeve: 3, salute: 4, shade: 5, point: 6, rest: 7, fold: 8, sit: 9, reach: 10, control: 11, inspect: 12 };
const equipment = {
  book: 'read', letter: 'letter', paper: 'paper', quill: 'notes', clipboard: 'notes', mobile: 'mobile',
  camera: 'photo', glasses: 'watch', mug: 'drink', glass: 'drink', pan: 'cook', tray: 'tray', basket: 'basket',
  load: 'load', violin: 'violin', fiddle: 'violin', cello: 'cello', trumpet: 'trumpet', accordion: 'accordion',
  trolley: 'trolley', barrow: 'barrow', suitcase: 'case', laptop: 'keys'
};
const jobs = { hammer: 'hammer', mallet: 'hammer', pick: 'hammer', wrench: 'repair', towel: 'wipe', mop: 'mop', broom: 'sweep', saw: 'saw', brush: 'brush', shovel: 'dig' };

export const actionDetail = p => clips[rhythm.get(p)?.name]?.[0] || '';

export function actionSample(p, t = 0) {
  const cue = rhythm.get(p);
  if (!cue) return Math.max(t, 0);
  const { phase, rate, name, travelling } = cue;
  if (travelling) {
    // When already in stride, stay there. Near a turn skip to the next step
    // without jumping to the opposite end of a long deck.
    const leg = 2 * (t / p.T + p.phase), fraction = leg - Math.floor(leg);
    const edge = Math.min(.34, 1.65 / p.T);
    if (fraction < edge || fraction > 1 - edge) t += .5 * p.T * (edge + (fraction > .5 ? 1 : 0) - fraction);
    return Math.max(t, 0);
  }
  const beat = clips[name]?.[1] ?? .33;
  const nearest = Math.round(t * rate + phase - beat) + beat - phase;
  return (nearest < 0 ? nearest + Math.ceil(-nearest) : nearest) / rate;
}

// Some scene generators deal a head basket to an entire group, including
// the swimmers, sleepers and supervisors. Resolve those incompatible grips
// before batching so the tool, arm targets and action label stay in sync.
export function fitEquipment(p, a) {
  if (p.act === a.sleep || p.act === a.swim) p.tool = '';
  if (p.tool !== 'load') return;
  if (p.role === 'mupre') {
    p.tool = p.act === a.carry ? 'crate' : p.act === a.work || p.act === a.scrub ? 'brush' :
      p.act === a.look && p.seed < .5 ? 'book' : '';
    return;
  }
  if (p.act === a.carry || p.act === a.walk) return;
  if (p.act === a.haul) p.tool = 'rope';
  else if (p.act === a.shovel) p.tool = 'shovel';
  else if (p.act === a.push) p.tool = 'barrow';
  else if (p.act === a.scrub) p.tool = 'brush';
  else if (p.act === a.work && p.role === 'scribeE') p.tool = 'quill';
  else if (p.act === a.idle) p.tool = 'basket';
  else p.tool = '';
}

// Find nearby partners only once, on the same level, in the same room and
// facing one another. A half-phrase offset makes one reply while the other
// listens. Bucketing keeps a dense hall from triggering an all-pairs scan.
export function pairSpeakers(people, act) {
  const pairs = new Map(), cells = new Map();
  const cell = (x, y, z) => (x * 4096 + y) * 4096 + z;
  const towards = (p, bearing) => Math.atan2(Math.sin(bearing - p.yaw), Math.cos(bearing - p.yaw));
  for (const p of people) {
    if (p.tool || (p.act !== act.idle && p.act !== act.sit)) continue;
    const x = Math.floor(p.x / 2.45), z = Math.floor(p.z / 2.45), y = Math.round(p.y);
    let partner, direction, other, best = 2.45;
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      const group = cells.get(cell(x + dx, y, z + dz));
      if (!group) continue;
      for (const q of group) {
        if (p.where !== q.where || p.act !== q.act || Math.abs(p.y - q.y) > .21 || pairs.has(q)) continue;
        const a = q.x - p.x, b = q.z - p.z, d = Math.hypot(a, b);
        if (d < .57 || d >= best) continue;
        const yaw = Math.atan2(a, b), left = towards(p, yaw), right = towards(q, yaw + Math.PI);
        if (Math.abs(left) > 1.03 || Math.abs(right) > 1.03) continue;
        partner = q; direction = left; other = right; best = d;
      }
    }
    if (partner) {
      pairs.set(p, { phase: p.seed, angle: direction });
      pairs.set(partner, { phase: p.seed + .5, angle: other });
    } else {
      const key = cell(x, y, z);
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push(p);
    }
  }
  return pairs;
}

function choose(p, a, companion, piano, speed) {
  if (p.act === a.sleep || p.act === a.swim || p.act === a.racket) return '';
  if (piano) return 'piano';
  if (companion) return 'chat';
  if (p.act === a.shovel) return 'dig';
  if (p.act === a.haul && (!p.tool || p.tool === 'rope')) return 'pull';
  if (p.act === a.work && jobs[p.tool]) return jobs[p.tool];
  if (equipment[p.tool]) return equipment[p.tool];
  if (p.act === a.type) return p.tool === 'headset' ? 'headset' : 'keys';
  if (p.act === a.wave && !p.tool) return 'wave';
  if (p.tool) return '';
  if (p.act === a.walk && speed > 0) return speed > 1.05 ? 'stride' : 'amble';
  if (p.act === a.eat) return 'meal';
  if (p.act === a.look) return p.seed > .48 ? 'point' : 'shade';
  if (p.act === a.idle) {
    if (/captain|officer|guard|soldier|^cop$/.test(p.role)) return 'salute';
    return p.seed < .35 ? 'stretch' : p.seed < .69 ? 'sleeve' : 'fold';
  }
  if (p.act === a.sit) return p.seed < .37 ? 'rest' : p.seed < .62 ? 'fold' : 'sit';
  if (p.act === a.work) return p.seed < .36 ? 'reach' : p.seed < .72 ? 'control' : 'inspect';
  return '';
}

// Moving actors keep their existing route data. For stationary extras, the
// three free components store a partner bearing, gesture selection and phase.
// No new vertex attributes, random draws, per-frame CPU updates or timers.
export function recordMotion(p, a, companion, route, speed, piano = false) {
  const name = choose(p, a, companion, piano, speed);
  const travelling = p.act === a.walk || p.act === a.carry || p.act === a.push || p.act === a.swim;
  const phase = companion?.phase ?? p.phase;
  const rate = companion ? .125 : (.84 + .32 * p.seed) / 8;
  rhythm.set(p, { phase, rate, name, travelling: travelling && speed > 0 });
  if (!travelling && !piano) {
    route[0] = companion?.angle || 0;
    route[1] = styles[name] || 0;
    route[2] = phase;
  }
}
