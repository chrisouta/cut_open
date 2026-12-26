// The dresser: once a model has built its rooms and furniture, this goes round every room, finds the wall, ceiling and
// floor that is still bare, and fits it out to suit the period and what the room is for. It never puts one thing through
// another: everything already there, people and their paths included, is kept as boxes in a grid.
import { put, slab, one, setZone, boxOf, eachBox } from './kit.js';
import { rooms } from './plan.js';
import { people, person, settle, posOf, ACT } from './people.js';
import { M, clamp, lerp } from './core.js';
import './props.js';
import './props2.js';
import './props3.js';
import './props4.js';
import './props5.js';
import { seaLife } from './sea.js';
// what swims and floats around each ship
const TROPIC = ['#f4c430', '#f08a24', '#3f9ae0', '#e86a8a', '#c9d6dc', '#5ac8b0'], SEA = { titanic: { top: ['eIce', 'eGullW'], boats: 6, deep: ['eShark', 'eSquid', 'eJelly'] }, cruise: { top: ['eSail', 'eSail', 'eJetski', 'eJetski', 'eRow'], boats: 14, fish: TROPIC, deep: ['eTurt', 'eTurt', 'eShark'] }, junk: { top: ['eRow', 'eFly', 'eRow'], boats: 6, fish: TROPIC, deep: ['eTurt', 'eShark'], whale: 0 }, victory: { top: ['eRow'], boats: 2, whale: 0 }, ohio: { top: ['ePot', 'ePot', 'eBuoy', 'eSail'], boats: 12, dolph: 0, whale: 0 }, akron: { top: ['eSail', 'eSail', 'eBuoy', 'eRow'], boats: 16 }, yamato: { fish: TROPIC }, iowa: {}, nimitz: { fish: TROPIC } };

const PI = Math.PI, H = PI / 2;
let s0 = 7; const rd = () => { s0 |= 0; s0 = s0 + 0x6D2B79F5 | 0; let t = Math.imul(s0 ^ s0 >>> 15, 1 | s0); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ra = (a, b) => a + rd() * (b - a), pk = a => a[Math.floor(rd() * a.length)];

// ---- what is where ----
class Grid {
  constructor() { this.c = new Map(); this.n = 0; }
  key(i, j) { return i * 4096 + j; }
  add(a, b, c, d, e, f) { if (!(d - a < 400)) return; const q = [a, b, c, d, e, f]; this.n++; for (let i = Math.floor((a + 600) / 2); i <= Math.floor((d + 600) / 2); i++) for (let j = Math.floor((b + 300) / 2); j <= Math.floor((e + 300) / 2); j++) { const k = this.key(i, j); let l = this.c.get(k); if (!l) this.c.set(k, l = []); l.push(q); } }
  // boxes that swallow the whole room are the solid it was carved from
  room(r) { this.r = [r.x0 + r.L * .06, r.y + r.h * .06, r.z0 + r.D * .1, r.x1 - r.L * .06, r.y + r.h * .94, r.z1 - r.D * .4]; }
  hit(a, b, c, d, e, f) { const R = this.r; for (let i = Math.floor((a + 600) / 2); i <= Math.floor((d + 600) / 2); i++) for (let j = Math.floor((b + 300) / 2); j <= Math.floor((e + 300) / 2); j++) { const l = this.c.get(this.key(i, j)); if (l) for (const q of l) if (q[0] < d && q[3] > a && q[1] < e && q[4] > b && q[2] < f && q[5] > c && !(q[0] < R[0] && q[1] < R[1] && q[2] < R[2] && q[3] > R[3] && q[4] > R[4] && q[5] > R[5])) return q; } return null; }
}

// ---- the pieces: [prop, height above the floor, tints, scale] ----
const DM = ['#e9e4d6', '#8aa8b8', '#b8c4a8', '#d8c49a', '#c9d0d2'], CB = ['#e9e6dc', '#8fb0b8', '#d8d2c0', '#a8b89a'], ST = ['#b8c4c8', '#7a94a8', '#a9b8a0', '#c9a24a'], SF = ['#4a6a8a', '#8a5a3a', '#5a7a5a', '#a8504a', '#6a6f78'], PO = ['#e8b84a', '#d86a5a', '#5a9ab8', '#7ab07a', '#8a6ab0', '#e08a4a'], HR = ['#a8302a', '#2f4f8f', '#3a6a3f', '#7a3a7a', '#c9962a'], VE = ['#8a2f3a', '#2f5a48', '#2f4a6d', '#a87a3a'], WH = ['#ece6d6', '#e6dcc4', '#d8d4c8'], MA = ['#d8c8a8', '#a8b8b0', '#3f4a4a'], RG = ['#8f2f34', '#2f4a6a', '#3a5f48', '#7a4a2a'], PL = ['#e9e6dc', '#4a5a66', '#c96f4a', '#8a9a8a'], WO = ['#7a4e2c', '#8a5c34', '#5d3a20'];
const I = {
  wWinM: [.95], wDoorM: [0, DM], wDoor2: [0, DM], wPoster: [1.05, PO], wNotice: [1.0], wClockM: [2.15], wScreen: [1.25], wShelfM: [1.25], fCabM: [0, CB], fLockers: [0, ST], wFire: [.35], wTrunk: [1.0], wRadM: [.1], wWhite: [.95], wAC: [2.5], wCoats: [0], wBasin: [0], fPrinter: [0], fPlantB: [0, PL], fBins: [0], fSofaM: [0, SF], fTableMag: [0], fShelfBox: [0],
  wDoorA: [0], wLancet: [1.3], wNiche: [.9], wShelfW: [1.25], wTools: [.5], wHerbs: [1.45], wShield: [1.45, HR], wAntlers: [1.6], wBannerT: [1.0, HR], walltorch: [.2], fChestM: [0], fBarrels: [0], fSacks: [0], fLogs: [0], fHay: [0], fBenchW: [0],
  wPaint: [1.35], wPort: [1.5, ['#cfa24a', '#7a4e2c', '#cfa24a']], wMirrorG: [.55], wSconce: [1.65], wWinV: [.4, VE], wDoorV: [0, WH], fGClock: [0], fBust: [0, WH], fVase: [0, ['#3a6a9a', '#e9e2cf', '#a8483a', '#3f7a6a']], fCabV: [0], fFern: [0, PL], bookcase: [0],
  wPipesV: [0, null, 0], wValves: [0], wSwitch: [0], wToolB: [1.05], wCage: [1.9], wHazard: [1.4], wHose: [.7], wFan: [1.7], wLadder: [0, null, 0], fDrums: [0], fPallet: [0], fGas: [0], fBenchI: [0], fTrolleyT: [0], fSpool: [0],
  wShoji: [0], wScroll: [.85, ['#6a7a5a', '#7a4a3a', '#3a4a6a', '#a88a5a']], fTansu: [0], wLattice: [.7, ['#a8302a', '#7a3a24', '#8a2a24']],
  wPanelS: [.1], wHolo: [1.05], wDoorS: [0], wPortS: [1.0], fCanS: [0], fGrow: [0], fConS: [0],
  wWreath: [1.5], wStock: [1.3], fGifts: [0], wSkis: [.3, ['#c0392b', '#2f6a9a', '#e0b030', '#3a8a5a']], wCuckoo: [1.3], wPans: [1.35], wWeb: [0], wCrooked: [1.35], fCandles: [0], wRound: [1.0], wNet: [1.1], wFresco: [.7], wGlyph: [.5], fJars: [0], wLampO: [1.7]
};
// ---- a style: trim colours, bay width, and lists of [piece, weight] ----
const STY = {
  modern: { skirt: ['#8f989c', .12], corn: null, bay: 2.9, big: { wDoorM: 3, wPoster: 3, wNotice: 2, wScreen: 2, wShelfM: 2, wWhite: 1, wRadM: 1, wCoats: 1, wDoor2: 1 }, top: { wWinM: 1 }, small: { wClockM: 1, wFire: 2, wAC: 1, wTrunk: 2, wPoster: 2 }, floor: { fPlantB: 3, fBins: 2, fCabM: 2, fLockers: 1, fSofaM: 2, fTableMag: 2, fPrinter: 1 }, ceil: 'grid', hang: 'cPendM' },
  works: { skirt: ['#5a6266', .16], bay: 2.8, pil: 'steel', big: { wSwitch: 3, wValves: 3, wToolB: 2, wFan: 2, wPipesV: 3, wLadder: 1, wDoor2: 1, wHose: 1, wHazard: 1 }, top: { wFan: 1, wPipesV: 0 }, small: { wCage: 4, wFire: 2, wHazard: 1, wClockM: 1, wNotice: 1 }, floor: { fDrums: 3, fPallet: 3, fGas: 2, fBenchI: 3, fTrolleyT: 2, fSpool: 2, fShelfBox: 3, fLockers: 1 }, ceil: 'steel' },
  stone: { skirt: null, bay: 3, big: { wDoorA: 3, wNiche: 2, wShelfW: 2, wTools: 1, wBannerT: 3, wShield: 2, wAntlers: 1, wHerbs: 1 }, top: { wLancet: 2, wBannerT: 2 }, small: { walltorch: 5, wHerbs: 1, wShield: 1 }, floor: { fChestM: 3, fBarrels: 2, fSacks: 2, fLogs: 2, fBenchW: 3, fHay: 1, fCandles: 1, fJars: 1 }, ceil: 'beam', hang: 'cWheel' },
  gilt: { skirt: ['#efe8d6', .24], dado: '#efe8d6', corn: ['#f1ead8', '#cfa24a'], bay: 3.2, pil: 'gilt', big: { wPaint: 4, wDoorV: 2, wWinV: 3, wMirrorG: 2 }, top: { wPaint: 3, wMirrorG: 1 }, small: { wSconce: 5, wPort: 3 }, floor: { fGClock: 2, fBust: 2, fVase: 3, fCabV: 2, fFern: 3 }, ceil: 'coffer', hang: 'cChandG' },
  japan: { skirt: ['#5d3f26', .1], corn: ['#5d3f26', '#7a5636'], bay: 2.2, pil: 'post', big: { wShoji: 6, wScroll: 3 }, small: { wScroll: 1 }, floor: { fTansu: 3, fVase: 1 }, ceil: 'joist', hang: 'cLantJ' },
  china: { skirt: ['#7a2f24', .14], corn: ['#8a2a24', '#cfa24a'], bay: 2.4, pil: 'red', big: { wLattice: 4, wScroll: 3, wShelfW: 1 }, small: { wScroll: 1 }, floor: { fTansu: 2, fVase: 2, fChestM: 1, fJars: 2 }, ceil: 'joist', hang: 'cLantC' },
  space: { skirt: ['#5a646c', .14], corn: ['#8f989e', '#5ad0f0'], bay: 2.7, pil: 'rib', big: { wPanelS: 4, wHolo: 3, wDoorS: 2, wPortS: 3 }, top: { wPortS: 2, wHolo: 1 }, small: { wPoster: 1, wFire: 1 }, floor: { fCanS: 2, fGrow: 3, fConS: 3, fPlantB: 1 }, ceil: 'space', hang: 'cRingS' },
  santa: { skirt: ['#6d4028', .16], corn: ['#7a4e2c', '#c0392b'], bay: 3, big: { wShelfW: 2, wDoorA: 1, wStock: 3, wWreath: 3, wCuckoo: 1, wTools: 1, wPort: 1 }, top: { wWreath: 1 }, small: { wWreath: 2, wCuckoo: 1, walltorch: 1 }, floor: { fGifts: 5, fLogs: 2, fBarrels: 1, fSacks: 2, fBenchW: 1 }, ceil: 'garland', hang: 'cWheel' },
  wood: { bay: 2.6, big: { wShelfW: 1, wNet: 1 }, small: {}, floor: { fBarrels: 3, fSacks: 2, fChestM: 3, fLogs: 1 }, ceil: null },
  chalet: { skirt: ['#6d4028', .16], corn: ['#7a4e2c', '#96683c'], bay: 2.8, big: { wSkis: 3, wAntlers: 2, wCuckoo: 2, wShelfW: 2, wWinV: 1, wPort: 1, wCoats: 1, wPans: 1 }, top: { wAntlers: 1, wSkis: 1 }, small: { wPort: 2, wSconce: 2, wCuckoo: 1 }, floor: { fLogs: 3, fBenchW: 2, fPlantB: 1, fCabV: 1, fBarrels: 1, fSacks: 1 }, ceil: 'beam', hang: 'cWheel' },
  haunt: { skirt: ['#3a2f3f', .22], corn: ['#3f3346', '#7a6a4a'], bay: 2.9, big: { wCrooked: 4, wMirrorG: 1, wWinV: 2, wDoorV: 1, wShelfW: 1, wPaint: 1 }, top: { wCrooked: 2 }, small: { wSconce: 3, wCrooked: 2 }, floor: { fCandles: 4, fGClock: 2, fCabV: 1, fChestM: 1, fBust: 1, fFern: 1 }, ceil: 'beam', hang: 'cWheel', webs: 1 },
  sea: { skirt: ['#3f6a72', .14], corn: ['#c99a3e', '#3f6a72'], bay: 2.6, pil: 'brass', big: { wRound: 5, wNet: 2, wShelfW: 1, wValves: 1, wNotice: 1 }, top: { wRound: 1 }, small: { wSconce: 2, wPort: 1 }, floor: { fPlantB: 2, fChestM: 1, fBarrels: 1, fCanS: 1, fBenchW: 1 }, ceil: 'brass', hang: 'cPendM' },
  cave: { rock: 1, bay: 3, big: { wTools: 1 }, small: { wCage: 1 }, floor: { fPallet: 1, fBarrels: 1, fLogs: 1 }, ceil: 'cave' },
  ancient: { bay: 2.8, big: { wFresco: 4, wNiche: 2, wShelfW: 1 }, small: { wLampO: 5 }, floor: { fJars: 5, fBenchW: 1, fSacks: 1 }, ceil: 'joist' },
  deco: { skirt: ['#4a3a2c', .2], corn: ['#d8cfb8', '#b8923c'], bay: 3, big: { wDoorM: 2, wNotice: 2, wPaint: 1, wWinM: 3, wRadM: 2, wCoats: 1, wMirrorG: 1, wShelfM: 1 }, top: { wWinM: 1 }, small: { wClockM: 1, wFire: 1, wPort: 2, wSconce: 2 }, floor: { fPlantB: 2, fCabM: 1, fFern: 1, fShelfBox: 1, fBins: 1 }, ceil: 'plain', hang: 'cPendM' },
  cabin: { skirt: ['#5a4a3c', .12], corn: ['#f1efe8', '#c9a86a'], bay: 2.8, big: { wPaint: 2, wMirrorG: 2, wScreen: 2, wPoster: 2, wDoorM: 2, wShelfM: 1 }, top: { wPaint: 1 }, small: { wSconce: 3, wPort: 2, wFire: 1 }, floor: { fPlantB: 3, fSofaM: 2, fFern: 1, fCabM: 1, fTableMag: 1 }, ceil: 'grid', hang: 'cPendM' },
  steel: { bay: 2.6, big: { wPipesV: 3, wValves: 2, wSwitch: 3, wToolB: 1, wHose: 2, wNotice: 1, wLadder: 1 }, small: { wCage: 3, wFire: 2, wHazard: 1, wPoster: 1 }, floor: { fLockers: 2, fDrums: 1, fShelfBox: 2 }, ceil: null },
  liner: { skirt: ['#e6dcc4', .2], corn: ['#f1ead8', '#cfa24a'], bay: 3.1, big: { wPaint: 3, wMirrorG: 2, wDoorV: 2, wCoats: 1 }, small: { wSconce: 4, wPort: 3 }, floor: { fFern: 3, fVase: 2, fGClock: 1 }, ceil: null },
  flat: { bay: 2, big: { wShelfM: 3, wCoats: 3, wPoster: 3, wScroll: 2, wScreen: 1, wShelfW: 2, wPans: 1, wNotice: 1 }, small: { wClockM: 1, wPort: 2, wAC: 2, wTrunk: 2 }, floor: { fCabM: 2, fTansu: 2, fShelfBox: 3, fPlantB: 1, fSacks: 1, fBins: 1 }, ceil: null },
  dark: { skirt: ['#2a2e38', .12], bay: 3, big: { wScreen: 2, wPoster: 2 }, small: { wFire: 1 }, floor: { fPlantB: 1, fBins: 1 }, ceil: 'dark' }
};
const MODEL = { opera: 'gilt', river: 'gilt', terminal: 'gilt', hospital: 'modern', museum: 'modern', airport: 'modern', stadium: 'modern', aquarium: 'modern', tube: 'modern', collider: 'modern', nuclear: 'works', 'hoover-dam': 'works', mine: 'works', 'saturn-v': 'steel', 'oil-platform': 'works', pyramid: 'ancient', cathedral: 'stone', jumbo: 'modern', castle: 'stone', mont: 'stone', colosseum: 'ancient', himeji: 'japan', kowloon: 'flat', starship: 'space', station: 'space', moonbase: 'space', volcano: 'space', junk: 'china', victory: 'wood', ohio: 'steel', iowa: 'steel', titanic: 'liner', santa: 'santa', ski: 'chalet', haunted: 'haunt', deep: 'sea', akron: 'works', cruise: 'cabin', 'empire-state': 'deco', ice: 'modern' };
// rooms that have a job of their own: [pattern, style (or null to keep), pieces that go first, free-standing groups]
const JOB = [
  [/kitchen|galley|bakery|brewhouse|smoke|fondue|restaurant|café|cafe|canteen|mess|buffet|spoon|food|dining|pantry|noodle|pie|cheese|fish kitchen|inn of/i, null, { wPans: 5, wShelfW: 2, wHerbs: 2 }, 'eat'],
  [/bath|wash|toilet|garderobe|sauna|shower|laundry|changing/i, null, { wBasin: 5, wCoats: 2, fLockers: 2 }, 'wash'],
  [/laborator|laser|science|electronics|workshop|garage|repair|robot|paint shop|mint|smith|joiner|carpenter|engine|pump|plant|power|boiler|filter|machine|generator|hydraulic|switch|cooling|heating|battery|compressor|oil |turbine|condenser|life support|star drive/i, 'plant', {}, 'plant'],
  [/store|depot|cellar|vault|treasury|archive|larder|stock|lost|spare|unpacking|baggage|mail|luggage|hayloft|kit room|props/i, 'store', {}, 'store'],
  [/librar|school|class|teaching|study|scribe|office|director|council|board|governor|steward|computing|theory|registry|press|resources|letter|naughty/i, null, { bookcase: 5, wNotice: 0 }, 'desk'],
  [/ward|clinic|medical|nursery|infirm|sick|treatment|recovery|intensive|heart|maternity|hospital|x-ray|scanner|quarantine|operating|emergency|physio|refuge/i, 'clinic', {}, 'clinic'],
  [/bed|cabin|dormitory|bunk|room 13|flat|room with|family room|honeymoon|snorer|pillow|barracks|sleep|chamber|apartment|hotel room|room 204|upstairs/i, null, { wPort: 2 }, 'home'],
  [/hall|lobby|foyer|atrium|lounge|concourse|waiting|reception|ballroom|saloon|parlour|terminal|visitor|theatre|cinema|gallery|show|salon|club|bar|museum/i, null, {}, 'lounge']
];
const PLANT = { steel: STY.steel, liner: STY.steel, wood: STY.wood, flat: STY.flat, cabin: STY.works, deco: STY.works, works: STY.works, modern: STY.works, stone: STY.stone, gilt: { ...STY.works, bay: 3 }, space: { ...STY.space, big: { wPanelS: 4, wHolo: 2, wPipesV: 3, wValves: 2, wSwitch: 1 }, floor: { fCanS: 4, fConS: 2, fDrums: 1 } }, santa: STY.santa, chalet: STY.works, haunt: STY.haunt, sea: { ...STY.sea, big: { wRound: 2, wValves: 4, wPipesV: 3, wToolB: 2 }, floor: { fCanS: 3, fBenchI: 2, fTrolleyT: 1 } }, japan: STY.japan, china: STY.china, cave: STY.cave, ancient: STY.ancient, dark: STY.dark };
const without = (o, ...k) => { const q = { ...o }; for (const n of k) delete q[n]; return q; };

// how many of a thing a room can take, per metre of its length
const CAP = { wClockM: .03, wAC: .06, wFire: .09, wScreen: .1, wNotice: .08, wWhite: .06, wPoster: .16, wTrunk: .1, wBasin: .16, wDoorM: .1, wDoor2: .06, wCoats: .07, wRadM: .12, fPrinter: .04, fBins: .09, fPlantB: .16, fLockers: .14, fSofaM: .1, fTableMag: .07, wCuckoo: .04, wWreath: .12, wStock: .07, wHolo: .12, wDoorS: .06, wPortS: .3, wHazard: .06, wLadder: .05, wHose: .05, wCage: .3, walltorch: .22, wDoorA: .07, wSconce: .3, wDoorV: .07, fGClock: .04, wMirrorG: .1, wAntlers: .06, wSkis: .09, wWinM: .4, wWinV: .3, wLancet: .4, cots: .12, medT: .09, screenF: .07, trolley: .06, planter: .09, barrier: .05, cones: .04, table4: .3, trestleT: .3, desk: .3, rug: .1, sofas: .12, salon: .16, fernV: .07, standT: .1, statueM: .03, racks: .3, pallets: .12, bench: .14, cans: .14, rocks: .3, crys: .1, bookcase: .3, wHerbs: .1, wPans: .1, fCabM: .12, cHoist: .1, wGlyph: .3, wFresco: .3, wShoji: .5, wRound: .35, wNet: .1, wCrooked: .3 };

// ---- free-standing groups: [width, depth, height, chance, build(place, person)] in local metres, facing the viewer ----
const GROUPS = {
  modern: { eat: ['table4', 'planter'], desk: ['desk', 'desk', 'fernM'], lounge: ['sofas', 'planter', 'barrier', 'standT', 'table4', 'statueM'], store: ['racks', 'pallets'], plant: ['bench', 'pallets', 'cones'], clinic: ['bedM', 'medT', 'screenF', 'drip'], home: ['rug', 'sofas'], wash: [] },
  gilt: { eat: ['tableV'], desk: ['deskV'], lounge: ['salon', 'rug', 'fernV'], store: ['racksV'], plant: ['bench', 'pallets'], home: ['salon'], wash: [], clinic: [] },
  stone: { eat: ['trestleT'], desk: ['deskT'], lounge: ['trestleT'], store: ['barrelsT', 'sacksT'], plant: ['barrelsT'], home: ['rug'], wash: [], clinic: [] },
  space: { eat: ['table4', 'planter'], desk: ['consoleT'], lounge: ['sofas', 'planter', 'standT', 'table4', 'statueM'], store: ['cans'], plant: ['cans'], clinic: ['bedM', 'medT', 'drip'], home: ['rug', 'sofas'], wash: [] },
  cave: { eat: ['trestleT'], store: ['pallets', 'rocks'], plant: ['rocks'], lounge: ['rocks', 'crys'], desk: [], home: ['rocks'], wash: ['crys'], clinic: [] },
  dark: { lounge: ['barrier'], eat: [], desk: [], store: [], plant: [], clinic: [], home: [], wash: [] }
};
for (const [k, v] of [['works', 'modern'], ['santa', 'stone'], ['chalet', 'stone'], ['haunt', 'gilt'], ['sea', 'space'], ['ancient', 'stone'], ['japan', 'none'], ['china', 'stone'], ['deco', 'modern'], ['cabin', 'modern'], ['steel', 'none'], ['liner', 'none'], ['wood', 'none'], ['flat', 'none']]) GROUPS[k] = GROUPS[v] || {};
const G = {
  table4: [2, 1.9, 1.2, .8, (P, who) => { P('fTableR', 0, 0, 0); for (let i = 0; i < 4; i++) { const a = i * H + PI / 4, x = Math.sin(a) * .85, z = Math.cos(a) * .85; P('chair', x, z, a + PI, pk(['#c96f4a', '#5a8ab0', '#6a9a6a'])); if (i % 2 || rd() < .5) who(x, z, { act: 'eat', yaw: a + PI }); } }],
  desk: [1.9, 1.8, 1.3, .8, (P, who) => { P('odesk', 0, .3, 0, '#c9ced0'); P('swivel2', 0, -.45, 0, '#3a4a5a'); who(0, -.45, { act: 'type', yaw: 0 }); }],
  sofas: [2.6, 2.4, 1.1, .7, (P, who) => { P('mRug', 0, 0, 0, pk(RG)); P('sofa', 0, -.7, 0, pk(SF)); P('sidetable', .1, .35, 0); P('armchair', -1.0, .5, 1.2, pk(SF)); who(-.45, -.62, { act: 'sit', yaw: 0 }); if (rd() < .6) who(.45, -.62, { act: 'sit', yaw: 0 }); }],
  planter: [2, .8, 1.4, .7, P => P('mPlanter', 0, 0, 0, pk(PL))], barrier: [2.2, .5, 1, .5, P => P('mBarrierM', 0, 0, 0, pk(['#2a5aa8', '#a8302a', '#33363c']))],
  racks: [2.1, 1.4, 2.2, .8, (P, who) => { P('fShelfBox', 0, -.5, 0); if (rd() < .5) who(.3, .4, { act: 'work', yaw: PI }); }],
  pallets: [1.5, 1.3, 1.2, .6, P => P('fPallet', 0, -.5, 0)], cones: [1.6, .8, .7, .35, P => P('mCone', 0, 0, 0)],
  bench: [2.3, 1.7, 1.4, .7, (P, who) => { P('fBenchI', 0, -.7, 0); who(-.3, .55, { act: 'work', yaw: PI }); }],
  bedM: [1.8, 2.6, 1.6, .7, (P, who) => { P('cot', 0, 0, H, pk(['#8fc0c8', '#b8d0a8', '#d8c0d0'])); if (rd() < .6) who(.95, .2, { act: 'work', yaw: -H }); }],
  medT: [.9, .9, 1.2, .6, P => P('fMedT', 0, -.28, 0)], drip: [.7, .7, 1.9, .5, P => P('fDrip', 0, -.3, 0)], screenF: [2, .6, 1.8, .5, P => P('mScreenF', 0, 0, 0, pk(['#a8d0c8', '#c8d8e8', '#e8dcc0']))], fernM: [.8, .8, 1.5, .5, P => P('fPlantB', 0, -.28, 0, pk(PL))],
  standT: [1.8, 1.6, 1.3, .6, (P, who) => { P('mStoolT', 0, 0, 0, pk(['#e9e4d6', '#4a5a66', '#c9a26a'])); who(-.75, 0, { act: 'idle', yaw: H }); if (rd() < .7) who(.75, .1, { act: 'idle', yaw: -H }); }], statueM: [1.1, 1.1, 2.4, .4, P => P('mStatueM', 0, 0, 0, pk(['#c9742a', '#3a8a9a', '#c9a24a', '#a8344a']))],
  trolley: [1, 1, 1.2, .4, P => P('fTrolleyT', 0, -.3, 0)], rug: [2.9, 2, .1, .8, P => P('mRug', 0, 0, 0, pk(RG))],
  tableV: [2.4, 2, 1.2, .8, (P, who) => { P('dtable', 0, 0, 0); for (const e of [-1, 1]) who(e * .95, 0, { act: 'eat', yaw: -e * H }); }],
  deskV: [2, 1.9, 1.3, .8, (P, who) => { P('desk', 0, .3, 0); P('chair', 0, -.35, 0, '#7a2b30'); who(0, -.35, { act: 'type', yaw: 0 }); }],
  salon: [2.8, 2.6, 1.3, .7, (P, who) => { P('mRug', 0, 0, 0, pk(RG)); P('sofa', 0, -.75, 0, pk(VE)); P('sidetable', 0, .2, 0); P('armchair', 1.0, .5, -1.1, pk(VE)); who(.4, -.66, { act: 'sit', yaw: 0 }); if (rd() < .5) who(-.4, -.66, { act: 'sit', yaw: 0 }); }],
  fernV: [1, 1, 1.5, .5, P => P('fFern', 0, -.3, 0, pk(PL))], racksV: [2.2, 1.4, 2.4, .8, (P, who) => { P('shelves', 0, -.4, 0); if (rd() < .5) who(.2, .45, { act: 'work', yaw: PI }); }],
  trestleT: [2.4, 1.9, 1.2, .8, (P, who) => { P('trestle', 0, 0, 0); for (const e of [-.5, .4]) if (rd() < .8) who(e, .75, { act: 'eat', yaw: PI }); }], deskT: [1.6, 1.7, 1.4, .8, (P, who) => { P('desk3', 0, .2, PI); who(0, -.6, { act: 'work', yaw: 0 }); }],
  barrelsT: [2.4, 1.2, 2.1, .6, P => P('fBarrels', 0, -.5, 0)], sacksT: [1.9, 1, .9, .7, P => P('fSacks', 0, -.4, 0)],
  consoleT: [1.7, 1.7, 1.5, .8, (P, who) => { P('fConS', 0, .5, PI); who(0, -.55, { act: 'type', yaw: 0 }); }], cans: [1.6, 1.1, 1.5, .7, P => P('fCanS', 0, -.3, 0)],
  rocks: [1.5, 1, .7, .6, P => P('mRocks', 0, 0, ra(0, 6), pk(['#8a857a', '#76716a', '#9a9488']))], crys: [1, .9, 1, .5, P => P('mCrys', 0, 0, ra(0, 6), pk(['#8ad0f0', '#c08af0', '#8af0c0']), ra(.7, 1.2))]
};

export const report = { rooms: 0, put: 0, people: 0, by: {} };
// real crews and buildings whose head count is right already
const COUNTED = new Set(['titanic', 'yamato', 'iowa', 'nimitz', 'ohio', 'victory', 'empire-state', 'akron', 'saturn-v', 'jumbo', 'ice', 'oil-platform']);

export function dressAll(scene, id, conf = {}, more = null, form = {}, world = null) {
  s0 = id.length * 977 + 5; Object.assign(report, { rooms: 0, put: 0, people: 0, by: {}, more: 0, miss: 0 }); const base = conf.style === undefined ? MODEL[id] : conf.style;
  const grid = new Grid(); eachBox(scene, (...q) => grid.add(...q));
  const path = p => { const L = Math.hypot(p.to[0] - p.x, p.to[2] - p.z), n = Math.max(1, Math.ceil(L)); for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(p.x, p.to[0], k), y = lerp(p.y, p.to[1], k), z = lerp(p.z, p.to[2], k); grid.add(x - .32, y, z - .32, x + .32, y + 1.85 * p.scale, z + .32); if (L < .1) break; } };
  for (const p of people) path(p);
  if (more) { const at = people.length; try { more(Object.assign(helper(scene, grid), { ground: form.ground })); } catch (e) { console.error(e); } settle(); for (let i = at; i < people.length; i++) path(people[i]); }
  if (world?.draft && SEA[id] !== null) seaLife(helper(scene, grid), world, form.hb || (() => 0), SEA[id]);
  if (base === null || base === undefined) return;
  const list = rooms.filter(r => r.o && !r.o.bare && r.h > 1.9 && r.L > 1.6 && r.D > 1.5);
  for (const r of list) r.o.wall ? dressRoom(r, grid, conf, id, base) : hullRoom(r, grid, conf, id, base);
  if (report.people) settle();
}

// the same tools for a model that is built with them from the start, see studio.js
export function makeHelper(scene) { s0 = 4242; const g = new Grid(); return helper(scene, g); }

// what a model's own extras are placed with: every call looks for free space first and skips what does not fit
function helper(s, grid) {
  const box = (n, x, y, z, ry, k) => { const b = boxOf(n), [sx, sy, sz] = Array.isArray(k) ? k : [k, k, k], c = Math.cos(ry), q = Math.sin(ry); let a = [1e9, y + b[1] * sy, 1e9, -1e9, y + b[4] * sy, -1e9]; for (const u of [b[0] * sx, b[3] * sx]) for (const v of [b[2] * sz, b[5] * sz]) { const X = x + u * c + v * q, Z = z - u * q + v * c; a[0] = Math.min(a[0], X); a[3] = Math.max(a[3], X); a[2] = Math.min(a[2], Z); a[5] = Math.max(a[5], Z); } return a; };
  const C = { s, grid, rd, ra, pk, rooms, one, slab, zone: 'M', pad: .03, lift: .06,
    hit: (n, x, y, z, ry = 0, k = 1) => { grid.r = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; const a = box(n, x, y, z, ry, k), p = C.pad; return grid.hit(a[0] + p, a[1] + C.lift, a[2] + p, a[3] - p, a[4] - p, a[5] - p); },
    force(n, x, y, z, ry = 0, tint = null, k = 1) { put(n, x, y, z, ry, Array.isArray(tint) ? pk(tint) : tint, k, { zone: C.zone }); grid.add(...box(n, x, y, z, ry, k)); report.more++; return true; },
    put(n, x, y, z, ry = 0, tint = null, k = 1) { if (C.hit(n, x, y, z, ry, k)) { report.miss++; return false; } return C.force(n, x, y, z, ry, tint, k); },
    // the same thing every so often along x (or along z when given a span there)
    row(n, X, Z, step, y, ry = 0, tint = null, k = 1) { const ax = Array.isArray(X) ? 0 : 1, [a, b] = ax ? Z : X, m = Math.max(1, Math.round((b - a) / step)); let got = 0; for (let i = 0; i < m; i++) { const u = a + (b - a) * (i + .5) / m; got += C.put(Array.isArray(n) ? n[i % n.length] : n, ax ? X : u, typeof y === 'function' ? y(ax ? X : u, ax ? u : Z) : y, ax ? u : Z, ry, Array.isArray(tint) ? tint[i % tint.length] : tint, k) ? 1 : 0; } return got; },
    scatter(list, [x0, x1], [z0, z1], y, n, o = {}) { let got = 0; for (let t = 0; t < n * 5 && got < n; t++) { const x = ra(x0, x1), z = ra(z0, z1), Y = typeof y === 'function' ? y(x, z) : y; if (Y === null || Y === undefined) continue; if (C.put(pk(list), x, Y, z, o.ry ?? ra(0, 6.28), o.tint, o.s ? ra(...o.s) : 1)) got++; } return got; },
    folk(roles, [x0, x1], [z0, z1], y, n, o = {}) { let got = 0; for (let t = 0; t < n * 6 && got < n; t++) { const x = ra(x0, x1), z = ra(z0, z1), Y = typeof y === 'function' ? y(x, z) : y; if (Y === null || Y === undefined) continue; grid.r = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; if (grid.hit(x - .28, Y + .08, z - .28, x + .28, Y + 1.6, z + .28)) continue; const act = Array.isArray(o.act) ? pk(o.act) : o.act || 'idle', q = { act, where: o.where || '', yaw: o.yaw ?? ra(-3.1, 3.1), must: got < (o.must ?? 2) ? 1 : 0, note: Array.isArray(o.note) ? o.note[got] || '' : o.note || '', tool: Array.isArray(o.tool) ? pk(o.tool) : o.tool || '', seed: rd(), phase: rd() }; if (act === 'walk' || act === 'carry' || act === 'push') { const X = clamp(x + ra(3, 7) * (rd() < .5 ? -1 : 1), x0, x1), Q = clamp(z + ra(-1.5, 1.5), z0, z1), YY = typeof y === 'function' ? y(X, Q) : y; if (YY === null || YY === undefined || Math.abs(YY - Y) > 1.2 || grid.hit(Math.min(x, X) - .2, Math.min(Y, YY) + .15, Math.min(z, Q) - .2, Math.max(x, X) + .2, Math.max(Y, YY) + 1.5, Math.max(z, Q) + .2)) continue; q.to = [X, YY, Q]; } else grid.add(x - .28, Y, z - .28, x + .28, Y + 1.7, z + .28); person(o.seq ? roles[got % roles.length] : pk(roles), x, Y, z, q); got++; report.people++; } return got; },
    who(role, x, y, z, o = {}) { person(role, x, y, z, { must: 1, seed: rd(), phase: rd(), ...o }); grid.add(x - .28, y, z - .28, x + .28, y + 1.7, z + .28); report.people++; },
    // things standing about in every room whose name matches, so many to a metre; and things hanging from its ceiling, o.dy below it
    fill(re, list, per, o = {}) { let got = 0; for (const r of rooms) { if (!re.test(r.name)) continue; const x0 = Math.max(r.x0, o.x?.[0] ?? -1e9), x1 = Math.min(r.x1, o.x?.[1] ?? 1e9), z0 = Math.max(r.z0, o.z?.[0] ?? -1e9) + .35, z1 = Math.min(r.z1, o.z?.[1] ?? M.cut.def) - .3, n = Math.max(o.min ?? 1, Math.round(per * (x1 - x0))); if (x1 - x0 < 1 || z1 < z0) continue; let k = 0; for (let t = 0; t < n * 7 && k < n; t++) { const x = ra(x0 + .35, x1 - .35), z = ra(z0, z1); if (r.ok && !r.ok(x, z, .35)) continue; if (C.put(pk(list), x, (r.y ?? 0) + .035, z, o.ry ?? ra(0, 6.28), o.tint, o.s ? ra(...o.s) : 1)) k++; } got += k; } return got; },
    hang(re, list, step, o = {}) { let got = 0; for (const r of rooms) { if (!re.test(r.name)) continue; const n = Math.max(1, Math.round((r.x1 - r.x0) / step)); for (const z of o.z || [-.7]) for (let i = 0; i < n; i++) { const x = r.x0 + (r.x1 - r.x0) * (i + .5) / n; if (r.ok && !r.ok(x, z, .3)) continue; got += C.put(Array.isArray(list) ? pk(list) : list, x, r.y + r.h - (o.dy ?? .06), z, o.ry ?? 0, o.tint, o.k ?? 1); } } return got; },
    // pieces hung round the inside of a round room, and along the flat back wall of an open one; o.up lifts a whole second row
    round(re, list, o = {}) { let got = 0; for (const r of rooms) { if (!re.test(r.name)) continue; const cx = (r.x0 + r.x1) / 2, R = (o.r ?? (r.x1 - r.x0) / 2) - (o.in ?? .16), lim = o.lim ?? 1.25, n = Math.max(2, Math.round(2 * lim * R / (o.step ?? 2))), f = Math.floor(ra(0, list.length)); for (let i = 0; i < n; i++) { const a = -lim + 2 * lim * (i + .5) / n + ra(-.03, .03), p = list[(f + i) % list.length], q = I[p] || [0]; got += C.put(p, cx + Math.sin(a) * R, r.y + .04 + q[0] + (o.up || 0), (o.cz ?? 0) - Math.cos(a) * R, -a, q[1] || o.tint, q[2] === 0 ? [1, ((o.h ?? r.h) - .1), 1] : 1) ? 1 : 0; } } return got; },
    wall(re, list, o = {}) { let got = 0; for (const r of rooms) { if (!re.test(r.name)) continue; const n = Math.max(1, Math.round((r.x1 - r.x0) / (o.step ?? 2.4))), f = Math.floor(ra(0, list.length)); for (let i = 0; i < n; i++) { const p = list[(f + i) % list.length], q = I[p] || [0]; got += C.put(p, r.x0 + (r.x1 - r.x0) * (i + .5) / n + ra(-.2, .2), r.y + .04 + q[0] + (o.up || 0), o.z ?? r.z0 + .2, 0, q[1] || o.tint, 1) ? 1 : 0; } } return got; },
    build: (f, o) => one(s, f, o), named: re => rooms.filter(r => re.test(r.name)) };
  return C;
}

function dressRoom(r, grid, conf, id, base) {
  const o = r.o, zf = Math.min(r.z1, M.cut.def), T = o.wt || .06, zo = { zone: r.zone || 'M' }, own = conf.rooms?.find(q => q[0].test(r.name));
  let job = JOB.find(j => j[0].test(r.name)) || ['', null, {}, 'lounge']; let sty = STY[base] || STY.modern;
  if (own?.[1] === null) return; if (typeof own?.[1] === 'string' && STY[own[1]]) sty = STY[own[1]];
  const key = Object.keys(STY).find(k => STY[k] === sty) || 'modern';
  if (!own || own[3]) { if (job[1] === 'plant') sty = PLANT[key] || sty; if (job[1] === 'store') sty = { ...(PLANT[key] || sty), floor: key === 'stone' || key === 'haunt' || key === 'chalet' || key === 'santa' ? { fBarrels: 3, fSacks: 3, fChestM: 2, fLogs: 1, fJars: 2 } : key === 'space' || key === 'sea' ? { fCanS: 3, fShelfBox: 3, fDrums: 1 } : { fShelfBox: 5, fPallet: 3, fDrums: 1 } }; if (job[1] === 'clinic' && key !== 'haunt') sty = { ...sty, big: { ...without(sty.big, 'wCoats', 'wRadM'), wBasin: 3, wScreen: 2, wNotice: 1 }, floor: { fCabM: 4, fBins: 1, fPlantB: 1 } }; }
  if (id === 'titanic' && (r.y < 6 || /crew|stoker|trimmer|fireman|firemen|greaser|store|mail|baggage|boiler|engine|pantry|galley|kitchen|scullery|steward|seam|third|bakery|butcher|hospital|working|coal|shaft|refriger/i.test(r.name))) sty = STY.steel;
  if (own?.[2]) sty = { ...sty, ...own[2] };
  const first = { ...job[2] }; if (key === 'space') { delete first.wHerbs; delete first.wShelfW; if (first.bookcase) first.bookcase = 2; } if (key === 'cave') return cave(r, grid, zf, zo, own);
  if (key === 'modern' || key === 'works') { delete first.wHerbs; if (first.wShelfW) { delete first.wShelfW; first.wShelfM = 2; first.fCabM = 4; } } if (key === 'gilt' && job[3] === 'plant') delete first.wSconce;
  if (key === 'stone' || key === 'ancient' || key === 'japan') { delete first.wBasin; delete first.wCoats; delete first.fLockers; delete first.wPort; if (first.bookcase && key !== 'stone') delete first.bookcase; }
  report.rooms++; grid.room(r); const cnt = {}, room = n => (cnt[n] || 0) < Math.max(1, Math.round((CAP[n] ?? .22) * r.L * (r.D > 8 ? 1.2 : 1))), take = n => { cnt[n] = (cnt[n] || 0) + 1; };
  const y = r.y + .035, top = r.y + r.h - (o.ceil === null ? .02 : .05), under = r.y < -1, dens = own?.[2]?.dens ?? conf.dens ?? (id === 'titanic' ? .45 : id === 'iowa' ? .6 : 1);
  const N = (n, x, yy, z, ry = 0, tint = null, s = 1) => { if (!r.ok(x, z, .1)) return false; put(n, x, yy, z, ry, tint, s, zo); report.put++; report.by[n] = (report.by[n] || 0) + 1; return true; };
  const sides = o.sides ?? 'NSEW', walls = [];
  if (sides.includes('N')) walls.push({ x: r.x0 + T, z: r.z0 + T, ux: 1, uz: 0, ry: 0, L: r.L - T * 2 });
  const sd = zf - r.z0 - T - .25; if (sd > 1.4) { if (sides.includes('W')) walls.push({ x: r.x0 + T, z: zf - .25, ux: 0, uz: -1, ry: H, L: sd }); if (sides.includes('E')) walls.push({ x: r.x1 - T, z: r.z0 + T, ux: 0, uz: 1, ry: -H, L: sd }); }
  // skirting, dado, cornice and piers along each wall
  for (const w of walls) {
    const nx = -w.uz, nz = w.ux, nrm = w.ry === 0 ? [0, 1] : w.ry > 0 ? [1, 0] : [-1, 0];
    const strip = (a, b, y0, y1, d, col, dn = 0) => { const p = [w.x + w.ux * a + nrm[0] * dn, w.z + w.uz * a + nrm[1] * dn], q = [w.x + w.ux * b + nrm[0] * (dn + d), w.z + w.uz * b + nrm[1] * (dn + d)]; const X0 = Math.min(p[0], q[0]), X1 = Math.max(p[0], q[0]), Z0 = Math.min(p[1], q[1]), Z1 = Math.max(p[1], q[1]); if (r.ok(X0, Z0, .05) && r.ok(X1, Z1, .05)) slab(X0, y0, Z0, X1, y1, Z1, 0, col, col, .4, { ...zo, seam: 1 }); };
    if (sty.skirt) strip(0, w.L, y, y + sty.skirt[1], .035, sty.skirt[0]); if (sty.dado && r.h < 6) strip(0, w.L, y + .92, y + .99, .04, sty.dado);
    if (sty.corn) { strip(0, w.L, top - .16, top, .1, sty.corn[0]); strip(0, w.L, top - .22, top - .16, .055, sty.corn[1]); }
    const n = Math.max(1, Math.round(w.L / (sty.bay + (r.h > 6 ? 1.4 : 0)))), bw = w.L / n, spot = (u, wd, y0, ht, dp) => { const a = [w.x + w.ux * (u - wd / 2) + nrm[0] * .015, w.z + w.uz * (u - wd / 2) + nrm[1] * .015], b = [w.x + w.ux * (u + wd / 2) + nrm[0] * dp, w.z + w.uz * (u + wd / 2) + nrm[1] * dp]; return [Math.min(a[0], b[0]) + .01, y0 + .02, Math.min(a[1], b[1]) + .01, Math.max(a[0], b[0]) - .01, y0 + ht - .02, Math.max(a[1], b[1]) - .01]; };
    if (sty.pil && w.L > 5) for (let i = w.ry ? 1 : 0; i <= n - (w.ry ? 1 : 0); i++) { const u = clamp(i * bw, .17, w.L - .17), q = spot(u, .4, y, r.h - .1, .2); if (grid.hit(...q)) continue; const pr = (a, b, y0, y1, d, c) => strip(u - a, u + b, y0, y1, d, c); if (sty.pil === 'gilt') { pr(.17, .17, y, y + .34, .13, '#e6dcc4'); pr(.13, .13, y + .34, top - .5, .09, '#f1ead8'); pr(.06, .06, y + .5, top - .62, .105, '#cfa24a'); pr(.2, .2, top - .5, top - .36, .13, '#cfa24a'); pr(.17, .17, top - .36, top, .12, '#f1ead8'); } else if (sty.pil === 'steel') { pr(.11, .11, y, top, .03, '#6a7478'); pr(.02, .02, y, top, .16, '#5a6468'); pr(.11, .11, y, top, .02, '#6a7478'); strip(u - .11, u + .11, y, top, .025, '#6a7478', .15); pr(.17, .17, y, y + .06, .24, '#4a5458'); } else if (sty.pil === 'rib') { pr(.12, .12, y, top, .14, '#aeb7bd'); pr(.025, .025, y + .3, top - .3, .155, '#7fdcf6'); pr(.17, .17, y, y + .3, .18, '#6a747c'); pr(.17, .17, top - .3, top, .18, '#6a747c'); } else if (sty.pil === 'brass') { pr(.08, .08, y, top, .12, '#c99a3e'); pr(.13, .13, y, y + .2, .17, '#3f6a72'); pr(.13, .13, top - .3, top, .17, '#3f6a72'); } else { const c = sty.pil === 'red' ? '#a8302a' : '#5d3f26'; pr(.08, .08, y, top, .11, c); } grid.add(...q); }
    // big pieces, one to a bay; in tall rooms a second row above
    let last = ''; const bag = (l, extra) => { const e = []; for (const [k, v] of Object.entries({ ...l, ...extra })) for (let i = 0; i < v; i++) e.push(k); return e; };
    const big = bag(sty.big, first), small = bag(sty.small), fl = bag(sty.floor, Object.fromEntries(Object.entries(first).filter(([k]) => k[0] === 'f'))), hi = bag(sty.top || {});
    const tryAt = (name, u, y0, k = 1, m = .05) => { if (!room(name)) return false; const it = I[name], b = boxOf(name); let s = k, sx = k, dp = b[5] * k, wd = (b[3] - b[0]) * k, ht = b[4] * k; if (it[2] === 0) { s = [1, (r.h - .1) / (name === 'wLadder' ? 3 : 1), 1]; ht = r.h - .1; wd = b[3] - b[0]; dp = b[5]; } const Y = y0 ?? r.y + .035 + it[0]; if (Y + ht > top - .03 || wd > w.L - .1) return false; const um = u - (b[3] + b[0]) / 2 * k * 0; if (um - wd / 2 < .06 || um + wd / 2 > w.L - .06) return false; const q = spot(um, wd + m, Y + Math.min(0, b[1] * k), ht - Math.min(0, b[1] * k), dp + .02); if (grid.hit(...q)) return false; const X = w.x + w.ux * um + nrm[0] * .012, Z = w.z + w.uz * um + nrm[1] * .012; if (!N(name, X, Y, Z, w.ry, it[1] ? pk(it[1]) : null, s)) return false; grid.add(...q); take(name); last = name; return true; };
    const okBig = nm => !(under && (nm === 'wWinM' || nm === 'wWinV' || nm === 'wLancet')) && nm !== last && !(nm[1] && w.ry && (nm === 'wPaint' || nm === 'wFresco') && w.L < 3);
    for (let i = 0; i < n; i++) { if (rd() > .92 * dens) continue; for (let t = 0; t < 9; t++) { const nm = pk(big); if (!okBig(nm)) continue; const k = r.h > 5.6 && nm !== 'wFire' && nm[0] === 'w' && !/Door|Basin|Coats/.test(nm) ? 1.25 : 1; if (tryAt(nm, (i + .5) * bw + [0, 0, -.35, .35, -.7, .7, 0, 0, 0][t], null, k)) break; } }
    if (r.h > 4.6 && hi.length) for (let i = 0; i < n; i++) for (let Y = r.y + 3.1; Y < top - 1.6; Y += 3.2) { if (rd() > .8 * dens) continue; const nm = pk(hi); if (!okBig(nm)) continue; const b = boxOf(nm), k = clamp((Math.min(3, top - .5 - Y)) / b[4], .9, 1.5); tryAt(nm, (i + .5) * bw, Y, k); }
    for (let u = .7; u < w.L - .5; u += ra(1.1, 1.9)) if (fl.length && rd() < .8 * dens) for (let t = 0; t < 5; t++) if (tryAt(pk(fl), u + ra(-.2, .2))) break;
    for (let u = .5; u < w.L - .3; u += ra(.9, 1.6)) if (small.length && rd() < .75 * dens) for (let t = 0; t < 3; t++) if (tryAt(pk(small), u)) break;
    if (sty.webs) for (const [u, sg] of [[.05, 1], [w.L - .05, -1]]) if (rd() < .7) { const X = w.x + w.ux * u + nrm[0] * .02, Z = w.z + w.uz * u + nrm[1] * .02; N('wWeb', X, top - .02, Z, w.ry, null, [sg * ra(.8, 1.3), ra(.8, 1.3), 1]); }
  }
  if (r.o.lampAt === null || !r.dressed) ceiling(r, sty, grid, top, zf, N, own);
  floor(r, key, job[3], grid, zf, N, dens, id, own, room, take);
}

// a room against the curved side of a ship: no wall to hang things on, so it all stands or hangs free
function hullRoom(r, grid, conf, id, base) {
  const own = conf.rooms?.find(q => q[0].test(r.name)); if (own?.[1] === null || !r.name) return; const sty = STY[typeof own?.[1] === 'string' ? own[1] : base] || STY.wood, key = Object.keys(STY).find(k => STY[k] === sty), job = JOB.find(j => j[0].test(r.name)) || ['', null, {}, 'lounge'], zf = Math.min(r.z1, M.cut.def), y = r.y + .035, top = r.y + r.h - .05, zo = { zone: r.zone || 'M' };
  report.rooms++; grid.room(r); const cnt = {}, room = n => (cnt[n] || 0) < Math.max(1, Math.round((CAP[n] ?? .22) * r.L)), take = n => { cnt[n] = (cnt[n] || 0) + 1; };
  const N = (n, x, yy, z, ry = 0, tint = null, s = 1) => { if (!r.ok(x, z, .35)) return false; put(n, x, yy, z, ry, tint, s, zo); report.put++; report.by[n] = (report.by[n] || 0) + 1; return true; };
  const fl = []; for (const [k, v] of Object.entries({ ...sty.floor, ...own?.[2]?.floor })) for (let i = 0; i < v; i++) fl.push(k);
  for (let x = r.x0 + .9; x < r.x1 - .7; x += ra(1.3, 2.2)) for (let t = 0; t < 4; t++) { const n = pk(fl); if (!n || !room(n)) continue; const it = I[n], b = boxOf(n), w = (b[3] - b[0]) / 2; let z = r.z0 + .1; while (z < zf - 1 && !(r.ok(x - w, z, .35) && r.ok(x + w, z, .35))) z += .25; if (z > zf - 1.2 || x - w < r.x0 + .1 || x + w > r.x1 - .1 || b[4] > r.h - .1) continue; if (grid.hit(x - w, y + .03, z + .02, x + w, y + b[4], z + b[5])) continue; if (N(n, x, y, z, 0, it[1] ? pk(it[1]) : null)) { grid.add(x - w, y, z, x + w, y + b[4], z + b[5]); take(n); } break; }
  if (sty.ceil) ceiling(r, { ...sty, ceil: 'hung' }, grid, top, zf, N, own); floor(r, key, job[3], grid, zf, N, 1, id, own, room, take);
}

function ceiling(r, sty, grid, top, zf, N) {
  const z0 = r.z0 + (r.o.wt || .06), D = zf - z0, h = r.h; if (h < 2.35 || D < 1.6) return; const free = (x0, x1, za, zb, d) => !grid.hit(x0 + .02, top - d, za + .02, x1 - .02, top - .04, zb - .02), full = r.z1 - z0;
  const across = (n, gap, tint, d, w) => { const k = Math.max(1, Math.round(r.L / gap)); for (let i = 0; i <= k; i++) { const x = clamp(lerp(r.x0, r.x1, i / k), r.x0 + .2, r.x1 - .2); if (free(x - w / 2, x + w / 2, z0, zf - .1, d)) { N(n, x, top, z0 + full / 2, 0, tint, [1, 1, full]); grid.add(x - w / 2, top - d, z0, x + w / 2, top, zf); } } };
  const along = (n, z, d, w, drop = 0, p = .85) => { if (z > zf - .3 || z < z0 + .3) return; const m = Math.max(1, Math.round(r.L / 3)); for (let i = 0; i < m; i++) { const a = r.x0 + r.L * i / m, b = a + r.L / m; if (rd() < p && free(a, b, z - w / 2, z + w / 2, d + drop)) { N(n, (a + b) / 2, top - drop, z, 0, null, [r.L / m / 3, 1, 1]); grid.add(a, top - d - drop, z - w / 2, b, top - drop, z + w / 2); } } };
  const hang = (n, gapx, gapz, d, w, tint) => { const nx = Math.max(1, Math.round(r.L / gapx)), nz = Math.max(1, Math.round((D - .6) / gapz)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = lerp(r.x0, r.x1, (i + .5) / nx), z = lerp(z0, zf, (j + .5) / nz), k = h > 6 ? 1.7 : h > 4.4 ? 1.25 : 1; if (free(x - w * k / 2, x + w * k / 2, z - w * k / 2, z + w * k / 2, d * k)) { N(n, x, top - .02, z, 0, tint, k); grid.add(x - w / 2, top - d * k, z - w / 2, x + w / 2, top, z + w / 2); } } };
  const c = sty.ceil, w0 = r.o.lampAt === null || r.o.lampAt === undefined;
  if (c === 'grid') { const nx = Math.max(1, Math.round(r.L / 3)), nz = Math.max(1, Math.round(D / 3)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = lerp(r.x0, r.x1, (i + .5) / nx), z = lerp(z0, zf, (j + .5) / nz), sx = r.L / nx / 3, sz = D / nz / 3; if (free(x - 1.45 * sx, x + 1.45 * sx, z - 1.45 * sz, z + 1.45 * sz, .06)) N('cGrid', x, top, z, 0, null, [sx, 1, sz]); } if (h > 3.4) { along('cDuct', z0 + D * .35, .72, .55, 0, .8); along('cTray', z0 + D * .65, .34, .4, 0, .8); } if (rd() < .8 && r.L > 6) N('cExit', r.cx + ra(-2, 2) * Math.min(1, r.L / 8), top, zf - .7); if (rd() < .6) N('cCam', r.x0 + .5, top, zf - .6, .7); if (h > 3.6 && w0) hang('cPendM', 3.4, 3.4, .85, .6, pk(['#e8b84a', '#d9dcd8', '#5a8a9a', '#c96f4a'])); }
  else if (c === 'steel') { across('cIBeam', 2.8, pk(['#7a868a', '#8a7a4a', '#5f7480']), .36, .26); if (h > 2.7) { along('cPipe3', z0 + D * .2, .45, .6, h > 3.2 ? .34 : 0); along(h > 3.4 ? 'cDuctSq' : 'cTray', z0 + D * .48, .5, .7, h > 3.4 ? .34 : 0); along('cTray', z0 + D * .72, .36, .4, h > 3.2 ? .34 : 0); } if (h > 5) along('cHoist', z0 + D * .88, 1.5, .4, .34, .35); hang('cLampI', 3.2, 3.2, h > 3.2 ? .75 : .4, .4); }
  else if (c === 'beam') { across('cBeamW', 2.1, null, .32, .28); if (h > 3.4) { const k = Math.max(1, Math.round(r.L / 2.1)); for (let i = 1; i < k; i++) { const x = lerp(r.x0, r.x1, i / k); if (!grid.hit(x - .12, top - 1.5, z0 + .02, x + .12, top - .34, z0 + .9)) N('cBrace', x, top - .3, z0, 0, null, clamp(h / 5, .7, 1.4)); } } if (h > 2.8) hang(sty.hang || 'cWheel', 4.2, 3.6, 1.05, 1.1); }
  else if (c === 'garland') { across('cBeamW', 2.6, null, .32, .28); for (const u of [.12, .5, .88]) along('cGarl', z0 + D * u, .85, .2, .3, .9); hang('cWheel', 5, 4.4, 1.05, 1.1); }
  else if (c === 'joist') { const n = Math.max(1, Math.round(r.L / 3)); for (let i = 0; i < n; i++) { const a = r.x0 + r.L * i / n, b = a + r.L / n; if (free(a, b, z0, zf, .16)) N('cJoist', (a + b) / 2, top, z0 + full / 2, 0, null, [r.L / n / 3, 1, full]); } hang(sty.hang || 'cLantJ', 2.8, 3, 1.0, .5); }
  else if (c === 'coffer') { const nx = Math.max(1, Math.round(r.L / 2.9)), nz = Math.max(1, Math.round(D / 2.9)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = lerp(r.x0, r.x1, (i + .5) / nx), z = lerp(z0, zf, (j + .5) / nz), sx = r.L / nx / 3, sz = D / nz / 3; if (free(x - 1.45 * sx, x + 1.45 * sx, z - 1.45 * sz, z + 1.45 * sz, .14)) { N('cCoffer', x, top, z, 0, null, [sx, 1, sz]); } } if (h > 2.9) hang('cChandG', 4.4, 3.8, 1.2, 1); }
  else if (c === 'space') { along('cDuctS', z0 + D * .16, .32, .6); along('cDuctS', z0 + D * .84, .32, .6, 0, .5); along('cHandS', z0 + D * .5, .58, .2, 0, h < 4 ? .5 : 0); hang('cRingS', 2.8, 2.8, .32, .95); }
  else if (c === 'hung') { if (r.y > -1.5) hang(sty.hang, 4.6, 5, 1.0, .5); }
  else if (c === 'plain') { if (h > 3.2) along('cDuctSq', z0 + D * .3, .5, .7, 0, .6); if (w0) hang('cPendM', 3.4, 3.4, .85, .6, '#e9e2cc'); }
  else if (c === 'brass') { along('cPipe3', z0 + D * .15, .45, .6); hang('cPendM', 2.6, 2.6, .85, .6, '#c99a3e'); }
  else if (c === 'dark') { along('cTray', z0 + D * .2, .36, .4); along('cDuct', z0 + D * .5, .72, .55); }
}

function floor(r, key, job, grid, zf, N, dens, id, own, room, take) {
  let names = own?.[4] ? own[4] : (GROUPS[key] || GROUPS.modern || {})[job] || []; names = names.filter(n => G[n]); if (!names.length || id === 'kowloon') return; const y = r.y + .035, z0 = r.z0 + .4, z1 = zf - .3;
  const crew = people.filter(p => p.where === r.name), roles = COUNTED.has(id) ? [] : [...new Set(crew.filter(p => !p.name).map(p => p.role))]; let budget = Math.min(24, Math.ceil(crew.length * .9));
  for (let t = 0, n = Math.min(260, r.L * (z1 - z0) * 1.4 * dens); t < n; t++) {
    const nm = pk(names), [w, d, h, pr, f] = G[nm]; if (rd() > pr || !room(nm) || r.L < w + .5 || z1 - z0 < d) continue; const x = Math.round(ra(r.x0 + w / 2 + .3, r.x1 - w / 2 - .3) * 2) / 2, z = ra(z0 + d / 2, z1 - d / 2); if (Math.abs(x - r.cx) > r.L / 2 - w / 2 || h > r.h - .1 || !r.ok(x - w / 2, z, .1) || !r.ok(x + w / 2, z + d / 2, .1) || !r.ok(x, z - d / 2, .1)) continue;
    if (grid.hit(x - w / 2 - .12, y + .03, z - d / 2 - .1, x + w / 2 + .12, y + h, z + d / 2 + .1)) continue; take(nm); grid.add(x - w / 2 - .25, y, z - d / 2 - .25, x + w / 2 + .25, y + h, z + d / 2 + .25);
    f((n2, dx, dz, ry = 0, tint = null, s = 1) => N(n2, x + dx, y, z + dz, ry, tint, s), (dx, dz, q) => { if (!roles.length || budget-- <= 0) return; report.people++; person(pk(roles), x + dx, y, z + dz, { where: r.name, seed: rd(), phase: rd(), ...q }); });
  }
}

// rock: nothing hangs straight here, so it is roots, dripstone, crystals and boulders
export function cave(r, grid, zf, zo, own) {
  const top = r.y + r.h - .06, y = r.y + .035, z0 = r.z0 + .2, ice = own?.[2]?.ice, tint = own?.[2]?.tint || (ice ? '#cfeaf4' : '#a59c8c'), P = (n, x, yy, z, ry, t, s) => { if (!r.ok(x, z, .1)) return; put(n, x, yy, z, ry, t, s, zo); report.put++; report.by[n] = (report.by[n] || 0) + 1; }; report.rooms++;
  for (let x = r.x0 + 1.4; x < r.x1 - 1.2; x += 2.6) for (let z = z0 + .5; z < zf - .4; z += 1.9) { if (rd() < .75 && !grid.hit(x - 1.2, top - .9, z - .3, x + 1.2, top - .05, z + .3)) P(ice || rd() < .7 ? 'cStal' : 'cRoots', x + ra(-.3, .3), top + .03, z, ra(-.3, .3), tint, ra(.7, 1.3)); }
  for (let t = 0; t < r.L * 1.6; t++) { const x = ra(r.x0 + .7, r.x1 - .7), back = rd() < .6, z = back ? z0 + ra(.3, .9) : ra(z0 + .5, zf - .4), n = pk(ice ? ['mStag', 'mCrys', 'mRocks'] : ['mStag', 'mRocks', 'mRocks', 'mCrys', 'mMush']); if (grid.hit(x - .6, y + .03, z - .4, x + .6, y + .8, z + .4)) continue; grid.add(x - .6, y, z - .4, x + .6, y + .8, z + .4); P(n, x, y, z, ra(0, 6), n === 'mCrys' ? pk(ice ? ['#bfeaff', '#9ad8ff'] : ['#8ad0f0', '#c08af0', '#8af0c0', '#f0b06a']) : n === 'mMush' ? pk(['#d8483a', '#e0a040', '#7a5ac0']) : tint, ra(.7, 1.4)); }
}
