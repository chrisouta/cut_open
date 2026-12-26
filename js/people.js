// The people. Each one is a jointed figure about 1.75 m tall, dressed for their job, and animated
// entirely in the vertex shader: the CPU only sends a position, a costume and an action.
import * as THREE from 'three';
import { B } from './kit.js';
import { portrait, jacket, sleeves, legs, silhouette, headwear, creature } from './portrait.js';
import { patch, rnd, rr, pick, sheer, U, hb, M } from './core.js';

export const ACT = { idle: 0, walk: 1, sit: 2, shovel: 3, work: 4, eat: 5, carry: 6, swim: 7, sleep: 8, dance: 9,
  fiddle: 10, row: 11, climb: 12, scrub: 13, wave: 14, push: 15, look: 16, ride: 17, lift: 18, play: 19, haul: 20, racket: 21, type: 22, esc: 23, float: 24 };

const DARK = ['#22252b', '#2d2a28', '#31363d', '#3b332c', '#262b36', '#40382f'];
const LADY = ['#b9a4c9', '#c7788a', '#7ba3b5', '#e6d8b8', '#8c3f4d', '#5b7d6d', '#d9a86a', '#f0ece0', '#6a5a8c', '#3e6a86'];
const PLAIN = ['#6d5a45', '#5a6270', '#7d6b52', '#545c4a', '#7a4d3d', '#4b4a55', '#8a7a5e', '#41505c'];
const TROUS = ['#33302e', '#3d3b38', '#2a2d33', '#4a4338'];
const KWS = ['#e3b78c', '#d9a878', '#ecc49c'], KWH = ['#17130f', '#1f1814', '#241c18'];
const EGY = ['#a5693f', '#8a5433', '#b57a4a', '#74452a'], EGH = ['#17120e', '#221a14'];
const MED = ['#e3b390', '#d49f7c', '#c98f6c', '#dba987', '#b57a55', '#8a5a3e'], MEDH = ['#2b1d14', '#1b1613', '#4a3018', '#2b1d14', '#777069'];
// label, class, body, hat, extras, coat, legs, hat colours, and optionally skin and hair colours
export const ROLE = {
  gent: ['First-class passenger', 'first', 'man', ['top', 'bowler', 'none', 'bowler'], 'shirt', DARK, TROUS, ['#17181b', '#2b2622']],
  lady: ['First-class passenger', 'first', 'woman', ['wide', 'wide', 'bun'], '', LADY, null, ['#f0e6d2', '#5d3b52', '#2f3f4d', '#b0566a', '#e2c77d']],
  child1: ['First-class child', 'first', 'kid', ['straw', 'none'], '', ['#f0ece0', '#7ba3b5', '#c7788a', '#2f4a6d'], ['#e6e0d0', '#3a4350'], ['#e2c98f']],
  gent2: ['Second-class passenger', 'second', 'man', ['bowler', 'none', 'straw'], 'shirt', ['#4a4238', '#3e4650', '#584b3a', '#4d5443'], TROUS, ['#3a2f26', '#d9c08a']],
  lady2: ['Second-class passenger', 'second', 'woman', ['bun', 'wide', 'bun'], '', ['#8a6f7d', '#5f7d8c', '#a3835f', '#6d7a56', '#94616a'], null, ['#6a5140', '#a88e62']],
  child2: ['Second-class child', 'second', 'kid', ['none', 'straw'], '', PLAIN, TROUS, ['#d9c08a']],
  man3: ['Third-class passenger', 'third', 'man', ['flat', 'flat', 'none', 'bowler'], '', PLAIN, ['#3d352c', '#4a4034', '#36383b'], ['#5b4a38', '#3f4247', '#6d6552']],
  woman3: ['Third-class passenger', 'third', 'woman', ['scarf', 'bun', 'scarf'], 'apron2', PLAIN, null, ['#a5463c', '#d8cba8', '#54708a', '#7d8c4a']],
  child3: ['Third-class child', 'third', 'kid', ['flat', 'none', 'none'], '', PLAIN, ['#4a4034', '#36383b'], ['#5b4a38']],
  captain: ['Captain', 'crew', 'man', ['peak'], 'beard', ['#1a2238'], ['#1a2238'], ['#f4f1e8']],
  officer: ['Deck officer', 'crew', 'man', ['peak'], 'brass', ['#1a2238'], ['#1a2238'], ['#1a2238']],
  seaman: ['Able seaman', 'crew', 'man', ['sailor'], '', ['#27375a'], ['#27375a', '#2d3036'], ['#20293d']],
  lookout: ['Lookout', 'crew', 'man', ['sailor'], 'scarf', ['#2b3346'], ['#27375a'], ['#20293d']],
  stoker: ['Fireman', 'crew', 'man', ['none', 'flat', 'none'], 'belt', ['#b98363', '#a87455', '#8f6048', '#6f6a62'], ['#33343a', '#2a2b30', '#3f3d3a'], ['#3b3833']],
  trimmer: ['Trimmer', 'crew', 'man', ['flat', 'none'], 'belt', ['#5d5a54', '#77604e', '#494a4c'], ['#2f2f33', '#3a3733'], ['#2b2927']],
  greaser: ['Greaser', 'crew', 'man', ['flat', 'none'], 'belt', ['#4b5a68', '#56606a', '#3f4d5a'], ['#33404c', '#2d3740'], ['#2c3138']],
  engineer: ['Engineer officer', 'crew', 'man', ['peak'], 'brass', ['#ece8dc', '#1e2740'], ['#20283c'], ['#1a2238']],
  electrician: ['Electrician', 'crew', 'man', ['none', 'peak'], 'shirt', ['#3a4456'], ['#2a313f'], ['#1a2238']],
  steward: ['Steward', 'crew', 'man', ['none'], 'shirt', ['#f3f0e6', '#f3f0e6', '#23262c'], ['#1f2126'], ['#1a1a1a']],
  waiter: ['Saloon steward', 'crew', 'man', ['none'], 'shirt', ['#1f2126', '#f3f0e6'], ['#1f2126'], ['#1a1a1a']],
  stewardess: ['Stewardess', 'crew', 'woman', ['maid'], 'apron', ['#23262e'], null, ['#fbf9f2']],
  chef: ['Cook', 'crew', 'man', ['toque'], 'apron', ['#f6f4ec'], ['#8b929a', '#5e6670'], ['#fbfaf5']],
  baker: ['Baker', 'crew', 'man', ['toque', 'none'], 'apron', ['#efe9da'], ['#9a9488'], ['#fbfaf5']],
  porter: ['Kitchen porter', 'crew', 'man', ['none', 'flat'], 'apron', ['#8c97a0', '#a39a86'], ['#4a4b4d'], ['#5a5a55']],
  butcher: ['Butcher', 'crew', 'man', ['straw'], 'apron', ['#5b86a5'], ['#33383f'], ['#e2c98f']],
  postal: ['Postal clerk', 'crew', 'man', ['peak', 'none'], 'shirt', ['#2c3a52'], ['#242b38'], ['#1f2838']],
  bellboy: ['Bell boy', 'crew', 'man', ['pill'], 'brass', ['#7d2a2a', '#22304e'], ['#22283a'], ['#22304e']],
  liftboy: ['Lift attendant', 'crew', 'man', ['pill'], 'brass', ['#7d2a2a'], ['#22283a'], ['#7d2a2a']],
  musician: ['Musician', 'crew', 'man', ['none'], 'shirt', ['#1c1e24'], ['#1c1e24'], ['#1a1a1a']],
  barber: ['Barber', 'crew', 'man', ['none'], 'shirt', ['#f6f4ec'], ['#2a2d33'], ['#1a1a1a']],
  marconi: ['Marconi operator', 'crew', 'man', ['none', 'peak'], 'brass', ['#1f2a44'], ['#1f2a44'], ['#1a2238']],
  attendant: ['Bath attendant', 'crew', 'man', ['none'], '', ['#f6f4ec'], ['#f0ecdf'], ['#1a1a1a']],
  instructor: ['Gymnasium instructor', 'crew', 'man', ['none'], '', ['#f6f4ec'], ['#f4f0e4'], ['#1a1a1a']],
  carpenter: ['Ship’s carpenter', 'crew', 'man', ['flat'], 'apron2', ['#7a6246'], ['#3f3a33'], ['#4d4235']],
  storekeeper: ['Storekeeper', 'crew', 'man', ['none', 'flat'], 'shirt', ['#6e6a5a'], ['#3a3833'], ['#4d4a42']],
  swimmer: ['First-class swimmer', 'first', 'man', ['none'], 'bather', ['#2f4a6d', '#8c3f4d'], ['#2f4a6d'], ['#1a1a1a']],
  player: ['Squash player', 'first', 'man', ['none'], '', ['#f6f4ec'], ['#f4f0e4'], ['#1a1a1a']],
  // ---- US Navy, 1945 ----
  gob: ['Seaman', 'crew', 'man', ['dixie', 'dixie', 'none'], '', ['#5f7ea3', '#6f8fb3', '#547294'], ['#2b3550', '#303b58'], ['#f4f1e8']],
  usgun: ['Gunner’s mate', 'crew', 'man', ['helmet'], 'vest', ['#5f7ea3', '#547294'], ['#2b3550'], ['#76808a', '#6a747e']],
  usmm: ['Machinist’s mate', 'crew', 'man', ['none', 'dixie', 'none'], 'belt', ['#7f97b0', '#c9c8c0', '#5f7ea3'], ['#2b3550', '#3a4256'], ['#dedbd0']],
  usoff: ['Officer', 'crew', 'man', ['peak'], '', ['#b8a273', '#ae986a'], ['#b8a273', '#ae986a'], ['#c2ad80']],
  uscook: ['Ship’s cook', 'crew', 'man', ['dixie', 'toque'], 'apron', ['#f6f4ec'], ['#e6e3d8'], ['#fbfaf5']],
  usmed: ['Pharmacist’s mate', 'crew', 'man', ['none', 'dixie'], 'apron', ['#f6f4ec'], ['#f0ecdf'], ['#f6f4ec']],
  ijnmed: ['Medical orderly', 'crew', 'man', ['none'], 'apron', ['#f6f4ec'], ['#e6e0cd'], ['#f6f4ec']],
  usmc: ['Marine', 'crew', 'man', ['peak'], 'belt', ['#5c6048'], ['#5c6048'], ['#5c6048']],
  // ---- Imperial Japanese Navy, 1945 ----
  ijn: ['Sailor', 'crew', 'man', ['sailor', 'sailor', 'none'], 'collar', ['#efeadb', '#e6e0cd'], ['#efeadb', '#e6e0cd'], ['#20283c']],
  ijngun: ['Gunner', 'crew', 'man', ['helmet'], 'belt', ['#cfc7a6', '#c2b994', '#e6e0cd'], ['#cfc7a6', '#c2b994'], ['#59604a', '#6a6a4c']],
  ijneng: ['Engine-room hand', 'crew', 'man', ['flat', 'none', 'none'], 'belt', ['#a7a088', '#b98363', '#8f8a74', '#c9a07c'], ['#8f8a74', '#6f6b5a'], ['#7b765f']],
  ijnoff: ['Officer', 'crew', 'man', ['peak'], 'brass', ['#1c2234', '#f3f0e6'], ['#1c2234', '#f3f0e6'], ['#1c2234', '#f3f0e6']],
  ijncook: ['Cook', 'crew', 'man', ['none', 'sailor'], 'apron', ['#f3f0e6'], ['#d9d4c2'], ['#f3f0e6']],
  // ---- a modern carrier: the jersey colour says what the job is ----
  yellow: ['Aircraft director', 'crew', 'man', ['cranial'], 'vest', ['#e6b81f'], ['#3a4252'], ['#e6b81f']],
  green: ['Catapult and arresting gear crew', 'crew', 'man', ['cranial'], 'vest', ['#3f8a4c'], ['#3a4252'], ['#3f8a4c']],
  brown: ['Plane captain', 'crew', 'man', ['cranial'], 'vest', ['#7d5836'], ['#3a4252'], ['#7d5836']],
  red: ['Ordnance handler', 'crew', 'man', ['cranial'], 'vest', ['#c1332b'], ['#3a4252'], ['#c1332b']],
  purple: ['Fuel handler', 'crew', 'man', ['cranial'], 'vest', ['#7a4a9c'], ['#3a4252'], ['#7a4a9c']],
  blue: ['Plane handler', 'crew', 'man', ['cranial'], 'vest', ['#2f62ad'], ['#3a4252'], ['#2f62ad']],
  white: ['Safety and medical', 'crew', 'man', ['cranial'], 'vest', ['#f0eee6'], ['#3a4252'], ['#f0eee6']],
  pilot: ['Aviator', 'crew', 'man', ['none', 'bun', 'none'], 'belt', ['#5f6b4c', '#667253'], ['#5f6b4c'], ['#2b2f26']],
  jack: ['Sailor', 'crew', 'man', ['cap', 'none', 'cap', 'bun'], 'belt', ['#2f3d5a', '#344463', '#2a3650'], ['#2f3d5a', '#2a3650'], ['#1f2a40']],
  tech: ['Aviation mechanic', 'crew', 'man', ['cranial', 'cap', 'none'], '', ['#3f8a4c', '#4a6f52', '#2f3d5a'], ['#3a4252'], ['#3f8a4c']],
  nuke: ['Reactor operator', 'crew', 'man', ['none', 'bun', 'cap'], 'belt', ['#2f3d5a', '#4b5a78'], ['#2f3d5a'], ['#1f2a40']],
  khaki: ['Officer', 'crew', 'man', ['cap', 'none', 'bun'], 'belt', ['#b8a273'], ['#b8a273'], ['#1f2a40']],
  mess: ['Culinary specialist', 'crew', 'man', ['cap', 'toque', 'bun'], 'apron', ['#f3f1ea'], ['#3a4252'], ['#f3f1ea']],
  medic: ['Hospital corpsman', 'crew', 'man', ['none', 'bun', 'cap'], '', ['#5f9a9a', '#4f8686'], ['#5f9a9a'], ['#5f9a9a']],
  // ---- a castle, about 1350 ----
  lord: ['Lord of the castle', 'castle', 'robe', ['crown'], 'collarg', ['#8a2a34', '#2f3f7a'], ['#e6b84a'], ['#e6b84a']],
  ladym: ['Lady', 'castle', 'woman', ['veil', 'veil', 'crown'], '', ['#2f5f8f', '#8a2a4a', '#3f7a4f', '#c9973a', '#6a3f7a'], null, ['#f6f1e2', '#efe2c4', '#e6b84a']],
  squire: ['Squire', 'castle', 'tunic', ['none', 'none', 'flat'], '', ['#2f5f8f', '#a8322a', '#3f7a4f', '#c9973a'], ['#6a2f3a', '#2f3f5a', '#7a6a42'], ['#a8322a', '#2f3f5a']],
  knightm: ['Knight', 'castle', 'tunic', ['helm', 'none', 'helm'], 'mail', ['#2f4f8f', '#a8322a', '#e6c33a'], ['#8d959a'], ['#b9c0c4']],
  manat: ['Man-at-arms', 'castle', 'tunic', ['kettle'], 'mail', ['#a8322a', '#8a2a24'], ['#5d4f3c', '#6a5a42'], ['#a9b1b5']],
  archer: ['Archer', 'castle', 'tunic', ['hood', 'hood', 'kettle'], '', ['#4a6a3a', '#5a5f3a', '#6a4f34'], ['#6a5a3c', '#4a4034'], ['#4a6a3a', '#7a4a2a']],
  priest: ['Chaplain', 'castle', 'robe', ['none'], 'sash', ['#f3eddc', '#23262c'], ['#c9973a'], ['#fff']],
  monk: ['Friar', 'castle', 'robe', ['hood', 'none'], 'cord', ['#5d4632', '#6a5038'], ['#5d4632'], ['#5d4632']],
  serf: ['Servant', 'castle', 'tunic', ['none', 'hood', 'flat', 'cloth'], ['', 'apron2', ''], ['#8a7452', '#6f7a5a', '#8a5f4a', '#a08a62', '#5f6f7a'], ['#6a5a42', '#5a4a3a', '#7a6a52'], ['#7a4a2a', '#4f5f3a', '#d8cfb8']],
  maidm: ['Maidservant', 'castle', 'woman', ['scarf', 'veil', 'scarf'], 'apron2', ['#8a5f4a', '#6f7a5a', '#5f6f8a', '#a07a4a'], null, ['#efe6d0', '#d8cfb8', '#b56a4a']],
  cookm: ['Castle cook', 'castle', 'tunic', ['cloth', 'none'], 'apron', ['#a08a62', '#b09a72', '#8a7452'], ['#6a5a42', '#7a6a52'], ['#f1ead8']],
  smith: ['Blacksmith', 'castle', 'tunic', ['none', 'cloth'], 'bare', ['#5d4a38', '#4a3a2c'], ['#4a3a2c'], ['#7a4a2a']],
  jester: ['Jester', 'castle', 'tunic', ['hood'], '', ['#e0b21f'], ['#a8322a'], ['#a8322a']],
  minstrel: ['Minstrel', 'castle', 'tunic', ['flat'], '', ['#6a3f7a', '#2f5f8f'], ['#a8322a', '#c9973a'], ['#a8322a', '#3f7a4f']],
  captive: ['Prisoner', 'castle', 'tunic', ['none'], 'bare', ['#8a8272', '#7a705c'], ['#8a8272'], ['#fff']],
  peas: ['Peasant', 'castle', 'tunic', ['hood', 'straw', 'flat'], '', ['#8a7452', '#6f6a4a', '#7a5a3c', '#8f8a62'], ['#6a5a42', '#5a4a3a'], ['#6f5a34', '#c9b06a', '#5a4a34']],
  peasw: ['Peasant', 'castle', 'woman', ['scarf', 'veil'], 'apron2', ['#7a5a3c', '#6f7a5a', '#8a4f42', '#5f6f7a'], null, ['#d8cfb8', '#b08a5a']],
  kidm: ['Child', 'castle', 'kid', ['none', 'flat'], '', ['#a8322a', '#2f5f8f', '#8a7452', '#3f7a4f'], ['#6a5a42', '#5a4a3a'], ['#7a4a2a']],
  // ---- a volcano lair, any year now ----
  hench: ['Henchman', 'lair', 'man', ['hard', 'hard', 'none', 'cap'], 'belt', ['#e8762a', '#e8762a', '#e0b02f'], ['#e8762a', '#e0b02f'], ['#f1efe8', '#e0b02f']],
  henchg: ['Lair guard', 'lair', 'man', ['cap', 'cranial'], 'belt', ['#23262e', '#3a2a4a'], ['#23262e'], ['#c1202c', '#23262e']],
  scient: ['Mad scientist', 'lair', 'man', ['none', 'long', 'bun'], '', ['#f6f6f2'], ['#f6f6f2', '#5a5f66'], ['#fff'], ['#e8c0a0', '#8a5a3f', '#c98f6c'], ['#e6e6e6', '#f6f4ee', '#4a2a1a']],
  boss: ['The Boss', 'lair', 'man', ['none'], 'vest', ['#5a6a7a'], ['#5a6a7a'], ['#fff'], ['#e8c0a0'], ['#c9ccd0']],
  agentl: ['The secret agent', 'lair', 'man', ['none'], 'shirt', ['#1a1a20'], ['#1a1a20'], ['#fff']],
  // ---- an invented starship that travels for centuries ----
  lhcit: ['Traveller', 'starship', 'man', ['none', 'bob', 'none', 'bun', 'cap'], '', ['#e8a04a', '#5ab0a0', '#c86a8a', '#7a8ae0', '#a8c05a', '#e86a5a'], ['#3a3f55', '#4f4660', '#3f554a'], ['#e8a04a', '#7a8ae0']],
  lhkid: ['Ship-born child', 'starship', 'kid', ['none', 'bob', 'cap'], '', ['#f0c040', '#e85a7a', '#5ac8e8', '#8ad05a'], ['#3a3f55'], ['#f0c040']],
  lhcrw: ['Crew member', 'starship', 'man', ['none', 'bun', 'cap'], 'belt', ['#2f6a8a', '#3a5a9a'], ['#23304a'], ['#f0a03a']],
  lheng: ['Star-drive engineer', 'starship', 'man', ['hard', 'none', 'hard'], 'hivis', ['#e8702a', '#d8a02a'], ['#3a3f4a'], ['#f4f1e8', '#e8702a']],
  lhcap: ['Captain', 'starship', 'man', ['peak'], 'epaul', ['#f1eee4'], ['#23304a'], ['#23304a']],
  lhfar: ['Farmer', 'starship', 'man', ['straw', 'wide', 'none'], 'apron', ['#7aa84a', '#a8803a'], ['#5a4a3a'], ['#e8d08a']],
  lhcoo: ['Cook', 'starship', 'man', ['toque'], 'apron', ['#f4f1e8'], ['#4a5058'], ['#fff']],
  lhdoc: ['Doctor', 'starship', 'man', ['none', 'bun'], '', ['#dff0f0', '#f4f4f4'], ['#3a6a7a'], ['#fff']],
  // ---- an invented town on the sea floor ----
  dpres: ['Sea-floor resident', 'deep', 'man', ['none', 'cap', 'bob', 'bun'], '', ['#f08a5a', '#5ac8b8', '#e8c84a', '#8a8ae0', '#e87a9a'], ['#2f4a5a', '#3f5a5a'], ['#f4f1e8', '#5ac8b8']],
  dpkid: ['Sea-floor child', 'deep', 'kid', ['none', 'cap', 'bob'], '', ['#f0c040', '#f07a5a', '#5ac8e8'], ['#2f4a5a'], ['#f07a5a']],
  dpdiv: ['Diver', 'deep', 'man', ['helmet'], 'pack', ['#e8a83a', '#e8703a'], ['#c88a2a', '#b85a2a'], ['#d8b06a', '#f4f1e8']],
  dpsci: ['Sea scientist', 'deep', 'man', ['none', 'bun', 'bob'], '', ['#f1f4f2', '#dceef0'], ['#2f4a5a'], ['#fff']],
  dpeng: ['Pressure engineer', 'deep', 'man', ['hard', 'cap'], 'hivis', ['#e8702a', '#2f8a9a'], ['#33404e'], ['#f0c040']],
  dpcap: ['Captain', 'deep', 'man', ['peak'], 'epaul', ['#23405a'], ['#1d2a38'], ['#f4f1e8']],
  dpcok: ['Cook', 'deep', 'man', ['toque'], 'apron', ['#e6f2f2'], ['#4a5a66'], ['#fff']],
  dpgar: ['Gardener', 'deep', 'man', ['straw', 'wide'], 'apron', ['#6aa85a', '#8ab04a'], ['#5a4a3a'], ['#e8d08a']],
  // ---- an invented natural history museum ----
  muvis: ['Visitor', 'museum', 'man', ['none', 'cap', 'bob', 'none', 'long'], '', ['#d8743a', '#5a9ac8', '#b8c86a', '#c86a9a', '#e8c04a', '#6aa88a'], ['#5a5046', '#33485a', '#3a3f4a'], ['#d8743a', '#33485a']],
  mukid: ['School child', 'museum', 'kid', ['cap', 'none', 'bob', 'cap'], 'pack', ['#e84a5a', '#4a8ae0', '#e0c040', '#4ab07a'], ['#33485a', '#5a3f6a'], ['#f0c040', '#e84a5a']],
  mugua: ['Museum guard', 'museum', 'man', ['peak'], 'belt', ['#2b3550'], ['#1f2636'], ['#2b3550']],
  mugui: ['Guide', 'museum', 'man', ['none', 'bun'], 'vest', ['#8a2f3a'], ['#2f3540'], ['#fff']],
  mupal: ['Bone scientist', 'museum', 'man', ['wide', 'none', 'bun'], 'vest', ['#a88a5a', '#7a8a5a'], ['#6a5a42', '#5a4f40'], ['#c9a86a']],
  mucon: ['Conservator', 'museum', 'man', ['none', 'bun', 'none'], '', ['#f1f4f2', '#e6ecea'], ['#4a5a6a'], ['#fff']],
  mupre: ['Exhibit maker', 'museum', 'man', ['cap', 'none', 'bun'], 'apron', ['#5a7a9a', '#9a6a4a'], ['#4a5058'], ['#e8a83a']],
  // ---- an invented ski mountain ----
  skski: ['Skier', 'snow', 'man', ['helmet', 'pill', 'hood', 'helmet'], '', ['#e84a4a', '#3a8ad8', '#e8b83a', '#4ab07a', '#b85ac0', '#f08a3a'], ['#2f3d5a', '#3a3f4a', '#e8e4da', '#5a3f6a'], ['#e84a4a', '#3a8ad8', '#f4f1e8', '#e8b83a']],
  skkid: ['Ski school child', 'snow', 'kid', ['helmet', 'pill'], 'hivis', ['#f08a3a', '#e8d03a'], ['#3a5f9a', '#c84a7a'], ['#e84a4a', '#3a8ad8', '#4ab07a']],
  skins: ['Ski instructor', 'snow', 'man', ['pill', 'none'], 'belt', ['#d8262a'], ['#1f2430'], ['#d8262a', '#f4f1e8']],
  skpat: ['Ski patrol', 'snow', 'man', ['helmet'], 'pack', ['#f0a81e'], ['#1f2430'], ['#f0a81e']],
  skbob: ['Spa guest', 'snow', 'robe', ['turban', 'none', 'none'], 'sash', ['#f6f4ee', '#e6eef4'], ['#f6f4ee'], ['#f6f4ee']],
  skwai: ['Mountain waiter', 'snow', 'man', ['none', 'bun'], 'vest', ['#3f6a4a', '#8a2f2f'], ['#3a2f28'], ['#fff']],
  skcoo: ['Hut cook', 'snow', 'man', ['toque'], '', ['#fff', '#eef0ea'], ['#4a5058'], ['#fff']],
  sktec: ['Lift technician', 'snow', 'man', ['hard', 'pill'], 'hivis', ['#3a7ab8', '#e8702a'], ['#33404e'], ['#f4f1e8', '#e8702a']],
  skfac: ['Snowflake maker', 'snow', 'man', ['pill', 'bun', 'pill'], 'vest', ['#8ac8e8', '#e6f2f8'], ['#4a6a8a'], ['#fff', '#8ac8e8']],
  // ---- an invented haunted hotel ----
  hhgho: ['Ghost', 'spook', 'robe', ['none', 'none', 'long', 'pill'], '', ['#cfe9f2', '#bfe0ee', '#dcd6f2'], ['#cfe9f2'], ['#e6f4fa'], ['#e2f3fa', '#d6ecf6'], ['#eef8fc']],
  hhske: ['Skeleton', 'spook', 'man', ['none', 'none', 'fedora', 'pill'], '', ['#efe9d8'], ['#efe9d8'], ['#23262a', '#7a2a4a'], ['#f6f1e2'], ['#f6f1e2']],
  hhwit: ['Witch', 'spook', 'woman', ['cone'], 'sash', ['#3a2a4a', '#2a3a3a', '#4a2a3a'], null, ['#2a2030', '#3a2a4a'], ['#a8c890', '#c9d8a8', '#e0b898']],
  hhvam: ['Vampire', 'spook', 'man', ['none', 'none', 'pill'], 'vest', ['#23202a', '#3a1f2a'], ['#1d1b22'], ['#8a1f2f'], ['#e6e2ea', '#dcd8e4'], ['#1a181f']],
  hhbut: ['Butler', 'spook', 'man', ['none'], 'vest', ['#2a2830'], ['#1d1b22'], ['#fff'], ['#cdd6c4'], ['#8a8a90']],
  hhhun: ['Ghost hunter', 'spook', 'man', ['cap', 'none', 'bun'], 'pack', ['#d8a03a', '#4a7a6a'], ['#5a5046', '#33485a'], ['#d8a03a']],
  hhgue: ['Hotel guest', 'spook', 'man', ['none', 'bob', 'cap', 'long'], '', ['#c85a4a', '#4a8ab0', '#d8b04a', '#7aa85a'], ['#33485a', '#5a5046'], ['#c85a4a']],
  hhkid: ['Brave child', 'spook', 'kid', ['none', 'cap', 'bob'], '', ['#d84a5a', '#4ab0a0', '#e0b83a'], ['#33485a'], ['#d84a5a']],
  // ---- an island abbey, about 1400 ----
  benm: ['Benedictine monk', 'abbey', 'robe', ['hood', 'none', 'none'], 'cord', ['#23262c', '#2b2d33'], ['#23262c'], ['#23262c']],
  bench: ['Lay brother', 'abbey', 'robe', ['none', 'hood'], 'cord', ['#5a5248', '#6a5f4f'], ['#5a5248'], ['#5a5248']],
  abbot: ['Abbot', 'abbey', 'robe', ['none'], 'sash', ['#23262c'], ['#d9b45a'], ['#fff']],
  pilg: ['Pilgrim', 'abbey', 'tunic', ['wide', 'wide', 'hood'], 'pack', ['#8a7452', '#6f7a5a', '#7a5a4a', '#5f6f8a'], ['#6a5a42', '#5a4a3a'], ['#8a7452', '#5a4a3a']],
  pilgw: ['Pilgrim', 'abbey', 'woman', ['veil', 'wide'], '', ['#8a5f4a', '#5f7a6a', '#7a6a8a'], null, ['#efe6d0', '#c9b48a']],
  // ---- an invented particle collider ----
  clphy: ['Physicist', 'lab', 'man', ['none', 'bun', 'none', 'bob'], 'shirt', ['#5a7a9a', '#8a5a7a', '#d8d0bc', '#4a6a5a', '#c98a3a'], ['#33485a', '#5a5046', '#3a3f4a'], ['#fff']],
  cltec: ['Detector technician', 'lab', 'man', ['helmet', 'helmet', 'hard'], 'hivis', ['#e88a2a', '#c8d42a'], ['#2f3d5a', '#3a3f4a'], ['#f4f1e8', '#5ab0e8', '#e9c63a']],
  clstu: ['Student', 'lab', 'man', ['none', 'cap', 'long', 'bun'], 'pack', ['#c84a5a', '#4a9a8a', '#7a5ab0', '#e0b040'], ['#33485a', '#4a4a50'], ['#33485a']],
  clvis: ['Visitor', 'lab', 'man', ['none', 'cap', 'long', 'helmet'], '', ['#d8743a', '#5aa0c8', '#b8c86a', '#c86a9a'], ['#5a5046', '#33485a'], ['#f4f1e8']],
  clkid: ['Young visitor', 'lab', 'kid', ['cap', 'none', 'helmet'], '', ['#e84a5a', '#4a8ae0', '#e0c040'], ['#33485a'], ['#f4f1e8']],
  clcoo: ['Canteen cook', 'lab', 'man', ['toque', 'none'], 'apron', ['#f6f4ea'], ['#33383d'], ['#fff']],
  // ---- a Ming treasure ship, about 1420 ----
  tssail: ['Sailor', 'ming', 'man', ['cloth', 'none', 'straw'], 'sash', ['#4a6a8a', '#8a7a5a', '#6a5a4a', '#c9b48a'], ['#c9b48a', '#4a4a48'], ['#23262a', '#a83a2a', '#d8c08a']],
  tsoff: ['Ship’s officer', 'ming', 'robe', ['pill', 'wide'], 'belt', ['#2f4a7a', '#2f6a5a', '#7a2a2a'], null, ['#1d1f22']],
  tsadm: ['Admiral', 'ming', 'robe', ['pill'], 'belt', ['#b0241c'], null, ['#1d1f22']],
  tssold: ['Marine', 'ming', 'man', ['helmet'], 'plate', ['#a83a2a', '#7a2a24'], ['#4a3a30'], ['#8d959a', '#c1302a']],
  tscook: ['Ship’s cook', 'ming', 'man', ['cloth', 'none'], 'apron', ['#e6dcc4', '#c9b48a'], ['#5a4a38'], ['#e6dcc4']],
  tsdoc: ['Doctor', 'ming', 'robe', ['pill', 'none'], 'beard', ['#e6dcc4', '#8a9a7a'], null, ['#23262a']],
  tsstar: ['Navigator', 'ming', 'robe', ['pill', 'none'], '', ['#3a3a6a', '#5a4a7a'], null, ['#23262a']],
  tstrad: ['Interpreter', 'ming', 'robe', ['cloth', 'pill', 'none'], 'beard', ['#c98a3a', '#3f7a6a', '#8a4a6a'], null, ['#f1ead8', '#a83a2a']],
  tscarp: ['Ship’s carpenter', 'ming', 'man', ['cloth', 'none'], 'apron', ['#8a6a4a', '#6a5a4a'], ['#4a4a48'], ['#23262a']],
  // ---- a football stadium ----
  fbfanh: ['Home supporter', 'match', 'man', ['none', 'cap', 'long', 'bob', 'flat'], 'scarf', ['#b03a80', '#f1ead8', '#c85a98', '#8a2f66'], ['#33485a', '#3a3a40', '#5a5a6a'], ['#b03a80', '#f1ead8']],
  fbfana: ['Away supporter', 'match', 'man', ['none', 'cap', 'long', 'bob'], 'scarf', ['#2f7a5a', '#e8c04a', '#3f9a72'], ['#33485a', '#3a3a40'], ['#2f7a5a', '#e8c04a']],
  fbkid: ['Young supporter', 'match', 'kid', ['cap', 'none', 'bob'], 'scarf', ['#b03a80', '#f1ead8'], ['#33485a'], ['#b03a80']],
  fbplh: ['Home player', 'match', 'man', ['none', 'none', 'bun'], '', ['#b03a80'], ['#f1ead8'], ['#b03a80']],
  fbpla: ['Away player', 'match', 'man', ['none', 'none', 'bun'], '', ['#e8c04a'], ['#2f7a5a'], ['#2f7a5a']],
  fbref: ['Referee', 'match', 'man', ['none'], '', ['#5ab0e8'], ['#23262a'], ['#23262a']],
  fbcoach: ['Coach', 'match', 'man', ['none', 'cap'], 'scarf', ['#33303a', '#5a5a62'], ['#33303a'], ['#23262a']],
  fbstew: ['Steward', 'match', 'man', ['none', 'cap', 'bun'], 'hivis', ['#e88a2a'], ['#33383d'], ['#e88a2a']],
  fbmed: ['Team physio', 'match', 'man', ['none', 'bun'], '', ['#d8443a', '#f6f7f4'], ['#33383d'], ['#fff']],
  fbtv: ['Television crew', 'match', 'man', ['none', 'cap', 'bun'], '', ['#3a4a5a', '#5a4a6a'], ['#33383d'], ['#23262a']],
  fbgard: ['Groundskeeper', 'match', 'man', ['cap', 'straw', 'none'], 'apron', ['#4a7a3a', '#6a8a4a'], ['#5a4a38'], ['#4a7a3a']],
  fbcook: ['Pie maker', 'match', 'man', ['toque', 'cap'], 'apron', ['#f6f4ea'], ['#33383d'], ['#fff', '#b03a80']],
  // ---- an invented moon base ----
  mnkid: ['Moon-born child', 'space', 'kid', ['none', 'bob', 'cap'], '', ['#5ad0c8', '#e8a83a', '#c86ad8', '#6a9ae8'], ['#33485a', '#5a4a6a'], ['#e8a83a']],
  mnmin: ['Ice miner', 'space', 'man', ['hard', 'helmet'], 'pack', ['#e8e4da', '#5a9ab8'], ['#4a5a66', '#e8e4da'], ['#5ad0c8', '#e8a83a']],
  mnpil: ['Lander pilot', 'space', 'man', ['cranial', 'cap'], 'belt', ['#3a4a7a', '#2f3a5a'], ['#2f3a5a'], ['#e8a83a', '#fff']],
  mncook: ['Village cook', 'space', 'man', ['toque', 'bun'], 'apron', ['#f6f4ea', '#5ad0c8'], ['#3a3f4a'], ['#fff']],
  mndoc: ['Base doctor', 'space', 'man', ['none', 'bun'], 'shirt', ['#f6f7f4'], ['#3a6a7a'], ['#fff']],
  // ---- a railway terminal, 1936 ----
  rtgent: ['Traveller', 'rail', 'man', ['fedora', 'fedora', 'flat', 'none'], 'shirt', ['#5a5a62', '#6a4a3a', '#33485a', '#8a7a5a', '#4a5a44'], ['#3a3a40', '#5a4a3a', '#2a3440'], ['#4a4038', '#33383d', '#6a5a48']],
  rtlady: ['Traveller', 'rail', 'woman', ['pill', 'bob', 'bun', 'wide'], 'scarf', ['#a83a4a', '#3a6a8a', '#c98a3a', '#5a7a4a', '#7a4a7a', '#d8c8a8'], null, ['#a83a4a', '#23262a', '#3a5a6a']],
  rtkid: ['Child', 'rail', 'kid', ['flat', 'none', 'bob'], '', ['#3a6a8a', '#a83a3a', '#5a7a4a', '#d8a83a'], ['#4a4038', '#33485a'], ['#6a5a48']],
  rtport: ['Porter', 'rail', 'man', ['pill'], 'brass', ['#8a2f3a'], ['#2a2430'], ['#8a2f3a']],
  rtcond: ['Conductor', 'rail', 'man', ['peak'], 'brass', ['#1f3f4a'], ['#1f3f4a'], ['#1f3f4a']],
  rtdrv: ['Engine driver', 'rail', 'man', ['flat', 'peak'], 'scarf', ['#4a6a8a'], ['#3a5a7a'], ['#33485a']],
  rtclk: ['Station clerk', 'rail', 'man', ['none', 'bun', 'none'], 'vest', ['#33303a', '#3a4a5a'], ['#33303a'], ['#fff']],
  rtmaid: ['Hotel maid', 'rail', 'woman', ['cloth', 'bun'], 'apron', ['#2f4a5a'], null, ['#fff']],
  rtwait: ['Waiter', 'rail', 'man', ['none'], 'apron', ['#f6f4ee'], ['#23262a'], ['#fff']],
  rtmech: ['Railway mechanic', 'rail', 'man', ['flat', 'none'], 'belt', ['#4a5f7a', '#6a5a4a'], ['#33485a'], ['#33383d']],
  rtpost: ['Mail sorter', 'rail', 'man', ['peak', 'none'], 'vest', ['#5a6a44'], ['#3a3f33'], ['#3a4a33']],
  // ---- a river steamer, about 1882 ----
  rspil: ['River pilot', 'river', 'man', ['flat', 'fedora'], 'vest', ['#2a3040', '#4a3a30'], ['#33302e'], ['#23262a']],
  rshand: ['Deckhand', 'river', 'man', ['flat', 'straw', 'none'], '', ['#8a4a3a', '#c9b48a', '#4a6a8a', '#6a6a5a'], ['#3a4a6a', '#5a4a38'], ['#5a4a3a', '#c9a86a']],
  rsstk: ['Fireman', 'river', 'man', ['none', 'cloth'], 'bare', ['#8a6a54'], ['#33302e', '#4a3a30'], ['#a8402a']],
  rseng: ['Steamboat engineer', 'river', 'man', ['peak', 'flat'], 'apron', ['#4a5a6a'], ['#33383d'], ['#23262a']],
  rsgent: ['Gentleman passenger', 'river', 'man', ['fedora', 'pill', 'wide'], 'vest', ['#33302e', '#5a4a6a', '#6a5a3a', '#2f4a5a'], ['#33302e', '#8a8070'], ['#23262a', '#e6dcc4']],
  rslady: ['Lady passenger', 'river', 'woman', ['bun', 'straw', 'wide'], 'sash', ['#c1506a', '#5a8ab0', '#d8b04a', '#7a5a9a', '#4a8a6a', '#e6d8c4'], null, ['#e6cf8a', '#f1e8d8']],
  rskid: ['Young passenger', 'river', 'kid', ['straw', 'none', 'flat'], '', ['#4a7ab0', '#c1503a', '#e6d8c4'], ['#5a4a38'], ['#e6cf8a']],
  rswait: ['Saloon waiter', 'river', 'man', ['none'], 'apron', ['#f1efe8'], ['#23262a'], ['#fff']],
  rscook: ['Boat cook', 'river', 'man', ['toque'], 'apron', ['#f1efe8'], ['#5a5046'], ['#fff']],
  rsmus: ['Musician', 'river', 'man', ['fedora', 'none'], 'vest', ['#a83a3a'], ['#23262a'], ['#23262a']],
  // ---- an invented space station ----
  sscrew: ['Station crew', 'space', 'man', ['none', 'bun', 'none', 'cap'], 'belt', ['#e8892a', '#f1ead8', '#2f8a8a'], ['#e8892a', '#d8d0bc', '#2f6a6a'], ['#e8892a']],
  sssci: ['Station scientist', 'space', 'man', ['none', 'bun'], 'shirt', ['#f6f7f4', '#cfe6e2'], ['#2f6a6a', '#5a5a6a'], ['#fff']],
  sswalk: ['Spacewalker', 'space', 'man', ['helmet'], 'pack', ['#f6f6f2'], ['#f6f6f2'], ['#f6f6f2', '#f0b43a']],
  ssgard: ['Space gardener', 'space', 'man', ['bun', 'wide', 'none'], 'apron', ['#4a9a5a', '#7aa84a'], ['#5a4a3a'], ['#e6cf8a']],
  sstour: ['Space tourist', 'space', 'man', ['none', 'long', 'cap'], '', ['#e84a7a', '#4a7ae0', '#e0c040', '#8a5ad0'], ['#33485a', '#e6e0d0'], ['#e84a5a']],
  // ---- a public aquarium today ----
  aqkeep: ['Aquarist', 'aqua', 'man', ['cap', 'bun', 'none'], 'shirt', ['#1f7a9a', '#2a8f8f'], ['#33485a', '#c9b48a'], ['#1f7a9a']],
  aqdiv: ['Diver', 'aqua', 'man', ['hood'], 'pack', ['#1d2530', '#23405a'], ['#1d2530'], ['#1d2530']],
  aqvet: ['Animal doctor', 'aqua', 'man', ['none', 'bun'], 'apron', ['#f6f7f4', '#8fd0c0'], ['#33485a'], ['#fff']],
  aqtec: ['Pump technician', 'aqua', 'man', ['helmet', 'cap'], 'belt', ['#3a5f7a', '#4a6a5a'], ['#2f3d5a'], ['#e6b81f']],
  // ---- a hospital today ----
  hnurse: ['Nurse', 'hosp', 'man', ['bun', 'none', 'bob'], 'shirt', ['#2f7f9a', '#3f9a8a', '#5a7ac0'], ['#2f7f9a', '#3f9a8a', '#5a7ac0'], ['#fff']],
  hdoc: ['Doctor', 'hosp', 'man', ['none', 'bun', 'none'], 'shirt', ['#f6f7f4'], ['#33485a', '#4a4a52'], ['#fff']],
  hsurg: ['Surgeon', 'hosp', 'man', ['cloth'], 'apron', ['#3f9a7a', '#4aa88a'], ['#3f9a7a'], ['#3f9a7a', '#4aa88a']],
  hpat: ['Patient', 'hosp', 'robe', ['none', 'bun', 'long'], '', ['#b8d4e4', '#dfe8c8', '#e8d0d8'], null, ['#fff']],
  hpatk: ['Young patient', 'hosp', 'kid', ['none', 'bun'], '', ['#b8d4e4', '#f0d070'], ['#b8d4e4'], ['#fff']],
  hpor: ['Porter', 'hosp', 'man', ['none', 'cap'], 'shirt', ['#7a5aa0', '#5a6a7a'], ['#33383d'], ['#5a6a7a']],
  hpara: ['Paramedic', 'hosp', 'man', ['none', 'cap'], 'hivis', ['#2f6a4a', '#2f6a4a'], ['#23402f'], ['#23402f']],
  hlab: ['Laboratory scientist', 'hosp', 'man', ['none', 'bun'], 'shirt', ['#f6f7f4', '#e6eef0'], ['#5a6a8a'], ['#fff']],
  // ---- a deep gold mine today ----
  gmin: ['Miner', 'mine', 'man', ['helmet'], 'hivis', ['#e0702a', '#d8e02a', '#2f4f7a'], ['#2f3d5a', '#e0702a'], ['#f1efe8', '#e6b81f', '#d8432a', '#2f74c0']],
  gdrl: ['Drill operator', 'mine', 'man', ['helmet'], 'xbelt', ['#4a5f7a', '#e0702a'], ['#2f3d5a'], ['#e6b81f']],
  gelec: ['Mine electrician', 'mine', 'man', ['helmet'], 'belt', ['#2f62ad'], ['#23304a'], ['#2f74c0']],
  geol: ['Geologist', 'mine', 'man', ['helmet'], 'pack', ['#8a7a4a', '#5a7a4a'], ['#6a5a3a'], ['#3f9a4a']],
  gmgr: ['Mine manager', 'mine', 'man', ['helmet'], 'shirt', ['#f1efe8'], ['#33383d'], ['#fff']],
  gresc: ['Mine rescue', 'mine', 'man', ['helmet'], 'pack', ['#c1202c'], ['#c1202c'], ['#c1202c']],
  gold9: ['Miner of 1890', 'mine', 'man', ['wide', 'flat'], 'beard', ['#7a4a34', '#6a6a5a', '#8a7a5a'], ['#3a4a6a', '#5a4a38'], ['#5a4030', '#4a4238']],
  // ---- a Japanese castle, about 1610 ----
  daim: ['Lord of the castle', 'jcastle', 'robe', ['bun'], 'sash', ['#3a2f6a'], null, ['#17130f'], KWS, KWH],
  ladyj: ['Lady of the court', 'jcastle', 'robe', ['long', 'bun'], 'sash', ['#c1304a', '#e8b0c0', '#6a4f9a', '#3f8a7a', '#e6c04a'], null, ['#17130f'], KWS, KWH],
  samu: ['Samurai', 'jcastle', 'robe', ['bun'], 'belt', ['#23304a', '#4a4a52', '#5a3a2a', '#3a4a3a'], null, ['#17130f'], KWS, KWH],
  samua: ['Samurai in armour', 'jcastle', 'kilt', ['kettle'], 'plate', ['#7a1f24', '#1f2a44', '#23262a'], ['#33302e'], ['#2a2422', '#7a1f24'], KWS, KWH],
  ashi: ['Foot soldier', 'jcastle', 'kilt', ['wide'], 'plate', ['#3a3a40', '#5a2a24'], ['#5a5046'], ['#3a332c', '#8a3a2a'], KWS, KWH],
  maidj: ['Servant', 'jcastle', 'robe', ['bun', 'cloth'], 'sash', ['#7a8a9a', '#a89a7a', '#8a6a5a'], null, ['#f1efe8'], KWS, KWH],
  cookj: ['Castle cook', 'jcastle', 'tunic', ['cloth'], 'apron', ['#4a5a7a', '#e6e0d0'], ['#4a4034'], ['#f1efe8'], KWS, KWH],
  peasj: ['Townsman', 'jcastle', 'tunic', ['wide', 'bun', 'cloth'], '', ['#4a5f7a', '#6a5a48', '#7a6a50', '#5a6a5a'], ['#c9a37a', '#4a4034'], ['#c9a86a', '#f1efe8'], KWS, KWH],
  womj: ['Townswoman', 'jcastle', 'robe', ['bun', 'cloth'], 'sash', ['#8a4a5a', '#4a6a8a', '#a87a4a', '#5a7a5a'], null, ['#f1efe8'], KWS, KWH],
  kidj: ['Child', 'jcastle', 'kid', ['bun', 'none'], '', ['#c1503a', '#3f6a9a', '#d8a83a'], ['#c9a37a'], ['#fff'], KWS, KWH],
  monkj: ['Monk', 'jcastle', 'robe', ['none', 'wide'], 'sash', ['#c9772f', '#4a4238'], null, ['#c9a86a'], KWS, KWS],
  ninj: ['Ninja', 'jcastle', 'man', ['hood'], '', ['#1a1c24'], ['#1a1c24'], ['#1a1c24'], KWS, KWH],
  // ---- a nuclear power station today ----
  nptech: ['Plant technician', 'staff', 'man', ['helmet', 'helmet', 'cap'], 'hivis', ['#2f5a8a', '#3a6a5a', '#c9ccd0'], ['#2f3d5a', '#3a3f46'], ['#f1efe8', '#e6b81f', '#2f62ad']],
  npop: ['Reactor operator', 'staff', 'man', ['none', 'bun', 'none'], 'shirt', ['#8fb0c8', '#e6e2d6', '#5a7a9a'], ['#2f3d5a', '#33383d'], ['#fff']],
  npsuit: ['Radiation worker', 'staff', 'man', ['hood', 'helmet'], '', ['#f6f4ea', '#f0d85a'], ['#f6f4ea', '#f0d85a'], ['#f6f4ea', '#f0d85a']],
  npsec: ['Security guard', 'staff', 'man', ['cap'], 'belt', ['#23304a'], ['#1c2230'], ['#1c2230']],
  // ---- an airport today ----
  apsec: ['Security officer', 'staff', 'man', ['none', 'bun', 'cap'], 'belt', ['#2a3f66', '#f1efe8'], ['#1c2540'], ['#1c2540']],
  apchk: ['Check-in agent', 'staff', 'man', ['bun', 'none', 'bob'], 'scarf', ['#1f4a8a', '#a8203a'], ['#1c2540'], ['#fff']],
  atc: ['Air traffic controller', 'staff', 'man', ['none', 'bun', 'none'], 'shirt', ['#e6e2d6', '#8fa8b8', '#5a6a7a'], ['#33383d', '#5a5348'], ['#fff']],
  greet: ['Driver with a sign', 'pax', 'man', ['none', 'peak'], '', ['#1c1c22', '#2f3338'], ['#1c1c22'], ['#1c1c22']],
  // ---- a cruise ship today ----
  crofs: ['Ship’s officer', 'staff', 'man', ['peak', 'none', 'bun'], 'brass', ['#f6f4ee'], ['#f6f4ee', '#1c2540'], ['#f6f4ee']],
  crstew: ['Cabin steward', 'staff', 'man', ['none', 'bun', 'none'], 'shirt', ['#3f6a8a', '#8a3f4a'], ['#1c2540'], ['#fff']],
  crwait: ['Waiter', 'staff', 'man', ['none', 'bun'], 'apron', ['#f6f4ee', '#2a2c31'], ['#1c1c20'], ['#fff']],
  crchef: ['Cook', 'staff', 'man', ['toque'], 'apron', ['#f6f4ee'], ['#5a5f66', '#2a2c31'], ['#f8f7f2']],
  crhand: ['Deckhand', 'staff', 'man', ['cap', 'none'], '', ['#e07a2f', '#1c2540'], ['#1c2540'], ['#1c2540']],
  creng: ['Ship’s engineer', 'staff', 'man', ['hard'], '', ['#f1efe8', '#2f4f8f'], ['#f1efe8', '#2f4f8f'], ['#f6f4ee', '#e0b02f']],
  crlife: ['Lifeguard', 'staff', 'man', ['cap', 'none'], 'bare', ['#d8322a'], ['#d8322a'], ['#d8322a']],
  sunm: ['Guest at the pool', 'pax', 'man', ['none', 'cap', 'none'], 'bare', ['#3f8fd0', '#e0a02f', '#3fa88a', '#d85a4a', '#f1efe8'], ['#c98f6c', '#8a5a3f', '#e0b090', '#5d3a26'], ['#f1efe8', '#2f4f8f']],
  sunw: ['Guest at the pool', 'pax', 'man', ['long', 'bun', 'bob'], 'bare', ['#e0508a', '#3fa8a8', '#f0c02f', '#7a4f9a', '#f1efe8', '#d8322a'], ['#c98f6c', '#8a5a3f', '#e0b090', '#5d3a26'], ['#f1efe8']],
  sunk: ['Young guest', 'pax', 'kid', ['none', 'cap'], 'bare', ['#f0c02f', '#3f8fd0', '#e0508a', '#5fae6a'], ['#c98f6c', '#8a5a3f', '#e0b090'], ['#d8322a', '#3f8fd0']],
  gala: ['Guest', 'pax', 'man', ['none'], ['shirt', 'vest', ''], ['#1c1c22', '#2a3552', '#f1efe8', '#5a2a3a'], ['#1c1c22', '#2a2c31'], ['#fff']],
  galaw: ['Guest', 'pax', 'woman', ['long', 'bun', 'bob'], '', ['#c1202c', '#2f5a8a', '#e6c04a', '#3f8a6a', '#7a3f8a', '#1c1c22', '#e86a9a'], null, ['#33211a', '#5a3a22', '#c79a54']],
  showg: ['Dancer', 'staff', 'man', ['bun', 'long', 'none'], 'bare', ['#e6b82f', '#d8322a', '#3fa8d0'], ['#e6b82f', '#d8322a', '#3fa8d0'], ['#fff']],
  croup: ['Croupier', 'staff', 'man', ['none', 'bun'], 'vest', ['#5a1a24'], ['#1c1c22'], ['#fff']],
  // ---- the North Pole, 24 December ----
  santa: ['Santa Claus', 'elf', 'man', ['elf'], 'santa', ['#c1202c'], ['#c1202c'], ['#c1202c'], ['#f0c0a8'], ['#f6f4ee']],
  mclaus: ['Mrs Claus', 'elf', 'woman', ['bun'], 'apron', ['#b0202c'], null, ['#f0ece4'], ['#f0c8b0'], ['#f0ece4']],
  elf: ['Elf', 'elf', 'tunic', ['elf'], '', ['#c1202c', '#2f8a4a', '#2f6fae', '#e0a020', '#8a3f9a', '#2f8a4a', '#c1202c'], ['#f3ece0', '#3f7a4f', '#a8242c', '#e6b81f'], ['#c1202c', '#2f8a4a', '#2f6fae', '#e0a020']],
  elfb: ['Baker elf', 'elf', 'tunic', ['toque', 'elf'], 'apron', ['#f3ece0', '#e6b8c0'], ['#c1202c', '#2f8a4a'], ['#fbf9f2']],
  elfp: ['Flight elf', 'elf', 'tunic', ['cranial'], 'scarf', ['#7a5a3a', '#2f4a7a'], ['#4a3a2a'], ['#e0a020', '#7a5a3a']],
  elfe: ['Engineer elf', 'elf', 'tunic', ['helmet', 'elf'], 'belt', ['#e0a020', '#d8702a'], ['#3f4a5a'], ['#e6c33a', '#2f8a4a']],
  // ---- under London, 2015 ----
  tubest: ['Station staff', 'staff', 'man', ['none', 'peak', 'bun'], 'hivis', ['#ee7a1f'], ['#22304e'], ['#22304e']],
  tunl: ['Tunnel miner', 'staff', 'man', ['helmet'], 'hivis', ['#ee7a1f'], ['#ee7a1f'], ['#f4f1e8', '#f4f1e8', '#2f62ad']],
  sewer: ['Sewer worker', 'staff', 'man', ['helmet'], 'belt', ['#f4f2ea', '#e9e6dc'], ['#3a4a3a'], ['#2f62ad', '#f4f1e8']],
  busk: ['Busker', 'pax', 'man', ['fedora', 'cap', 'long'], '', ['#7a3f5a', '#3f6f5a'], ['#2a2c31'], ['#4a3a2c']],
  offm: ['Office worker', 'staff', 'man', ['none', 'none', 'bob', 'long', 'bun'], 'shirt', ['#dfe6ea', '#f3f0e6', '#8fa6bd', '#3a4a5a', '#c98a8a'], ['#33363e', '#2a2c31'], ['#4a4238']],
  farmt: ['Underground farmer', 'staff', 'man', ['none', 'toque', 'bun'], 'apron', ['#f3f0e6'], ['#3a4a3a'], ['#f3f0e6']],
  // ---- a cathedral building site, about 1245 ----
  mast: ['Master mason', 'site', 'robe', ['flat'], 'cord', ['#3f5a8a', '#7a2a34'], ['#c9973a'], ['#23262c']],
  masc: ['Mason', 'site', 'tunic', ['cloth', 'flat', 'none'], 'apron2', ['#b0a182', '#8f8a78', '#a07a5a', '#7f8f94'], ['#6a5a42', '#5a4a3a'], ['#e6dcc2', '#b08a5a']],
  carpc: ['Carpenter', 'site', 'tunic', ['straw', 'flat', 'none'], '', ['#6f8a5a', '#a06a3f', '#5f7a8a'], ['#6a5a42', '#4a3f34'], ['#c9b06a', '#5a4a34']],
  labc: ['Labourer', 'site', 'tunic', ['none', 'hood', 'cloth'], '', ['#8a7452', '#7a6a5a', '#8f8468'], ['#5a4a3a', '#6a5a42'], ['#8f7a5a']],
  smic: ['Blacksmith', 'site', 'tunic', ['cloth', 'none'], 'apron2', ['#5f4a3f', '#6a5a50'], ['#3f3a33'], ['#5a4a3a']],
  glac: ['Glassmaker', 'site', 'tunic', ['flat', 'none'], 'apron2', ['#3f7a7a', '#8a4f6a'], ['#4a4438'], ['#23262c']],
  townm: ['Townsman', 'town', 'tunic', ['flat', 'hood', 'none', 'straw'], '', ['#a8483f', '#3f6f8f', '#c9973a', '#5f7f4a', '#7a4a7a', '#8a7452'], ['#5a4a3a', '#3f4a5a', '#6a3f3f'], ['#7a2a34', '#2f4f3f', '#c9b06a']],
  townw: ['Townswoman', 'town', 'woman', ['veil', 'scarf', 'veil'], '', ['#a8483f', '#3f6f8f', '#b8863a', '#5f7f4a', '#7a4a7a', '#8f6a5a'], null, ['#f3eddc', '#e0d0a8']],
  pilg: ['Pilgrim', 'town', 'robe', ['straw', 'hood'], 'cord', ['#7a6a52', '#6a5a4a', '#8a7a5f'], ['#5d4632'], ['#6f5a34']],
  canon: ['Canon', 'church', 'robe', ['none', 'none'], 'sash', ['#f3eddc', '#fbf8ef'], ['#8a2a34', '#c9973a'], ['#fff']],
  bish: ['Bishop', 'church', 'robe', ['crown'], 'collarg', ['#c9973a', '#8a2a5a'], ['#fbf8ef'], ['#fbf8ef']],
  // ---- Kowloon Walled City, 1987 ----
  kwman: ['Resident', 'home', 'man', ['none'], '', ['#f1efe8', '#7fa3bf', '#c98f5a', '#5f8f7a', '#a8483f', '#d8c98a', '#3f4f6a'], ['#3a4250', '#5a5448', '#2b2f36', '#6a7484'], ['#fff'], KWS, KWH],
  kwwom: ['Resident', 'home', 'man', ['bob', 'bun', 'long', 'bob'], '', ['#e08fa0', '#f1efe8', '#7fb0a8', '#c9a24a', '#a86a9a', '#d8574a', '#8fa6d0'], ['#3a4250', '#6a5a6a', '#2b2f36', '#8a7a5a'], ['#17130f', '#2a1f18'], KWS, KWH],
  kwold: ['Grandparent', 'home', 'man', ['none', 'bun'], '', ['#8a94a0', '#a59a84', '#6a7a8a', '#b0a0a0'], ['#3f454e', '#5a5448'], ['#a9a9a9'], KWS, ['#c9c9c4', '#a9a9a6', '#8d8d8a']],
  kwkid: ['Child', 'home', 'kid', ['none', 'none'], '', ['#e0402f', '#f0c02f', '#3f8fd0', '#f1efe8', '#5fae6a'], ['#2f4f8f', '#5a5448'], ['#fff'], KWS, KWH],
  kwcook: ['Food maker', 'trade', 'man', ['none', 'cloth'], 'apron', ['#f1efe8', '#e6e2d6'], ['#3a4250', '#5a5448'], ['#f1efe8'], KWS, KWH],
  kwdent: ['Dentist', 'trade', 'man', ['none'], 'apron', ['#f6f6f2'], ['#3a4250'], ['#fff'], KWS, KWH],
  kwwork: ['Factory worker', 'trade', 'man', ['none', 'none', 'bob'], '', ['#8fa6bd', '#b0a48a', '#f1efe8', '#6a7a8a'], ['#3a4250', '#4a4438'], ['#17130f'], KWS, KWH],
  kwteach: ['Teacher', 'trade', 'man', ['bob', 'none'], '', ['#f1efe8', '#c9d4e0'], ['#2b2f36'], ['#17130f'], KWS, KWH],
  kwpost: ['Postman', 'trade', 'man', ['peak'], '', ['#4f7a5a'], ['#33503d'], ['#33503d'], KWS, KWH],
  // ---- the Paris opera, about 1880 ----
  gento: ['Opera-goer', 'crowd', 'man', ['top', 'none', 'none'], '', ['#17171b', '#1d1d22'], ['#17171b'], ['#111114']],
  dameo: ['Opera-goer', 'crowd', 'woman', ['bun', 'bun', 'maid'], 'collarg', ['#f0d9dc', '#e6cf9a', '#b8d0dc', '#8f2a4a', '#f3ece0', '#5f7f6a', '#c98fa8', '#2f4a7a'], null, ['#33211a', '#6a4322', '#c79a54']],
  ballet: ['Dancer', 'show', 'woman', ['bun'], '', ['#fbf4f6', '#f7e9ee', '#f3f1fa'], null, ['#33211a', '#5a3a22', '#c79a54']],
  ratop: ['Ballet pupil', 'show', 'kid', ['none'], '', ['#fbf4f6', '#f7e9ee'], ['#f3d9d4'], ['#fff']],
  danseur: ['Dancer', 'show', 'tunic', ['none'], '', ['#3a5f9a', '#6a2f5a', '#c9a24a'], ['#f3ece0', '#d8cfe0'], ['#fff']],
  singo: ['Singer', 'show', 'robe', ['crown', 'veil', 'none'], 'sash', ['#8a2a34', '#2f3f7a', '#5a3a6a'], ['#e6b84a'], ['#e6b84a']],
  muso: ['Musician', 'show', 'man', ['none'], '', ['#17171b', '#1d1d22'], ['#17171b'], ['#fff']],
  machin: ['Stagehand', 'show', 'man', ['flat', 'none', 'flat'], '', ['#4f6a8f', '#5f7ea3', '#3f5a7a'], ['#3a3f4a', '#5a4f42'], ['#2f3338', '#5a4a34']],
  pompier: ['Fireman', 'show', 'man', ['helmet'], 'belt', ['#22283a'], ['#22283a'], ['#d9a93a']],
  ouvreuse: ['Usherette', 'staff', 'woman', ['maid'], 'apron2', ['#23242a'], null, ['#f6f2ea']],
  costum: ['Dressmaker', 'staff', 'woman', ['bun'], 'apron2', ['#5f6f8a', '#8a5f6a', '#6a7a5a'], null, ['#33211a', '#6a4322']],
  cocher: ['Coachman', 'staff', 'man', ['top'], '', ['#5d4632', '#23382f'], ['#2b2b2e'], ['#1b1b1d']],
  chauffo: ['Stoker', 'staff', 'man', ['flat', 'none'], '', ['#d9a987', '#8a8272'], ['#3a3634'], ['#2f2a26']],
  fantome: ['The Phantom', 'show', 'man', ['wide'], '', ['#101013'], ['#101013'], ['#101013']],
  // ---- HMS Victory, 1805 ----
  tar: ['Seaman', 'crew', 'man', ['none', 'scarf', 'flat', 'none'], '', ['#f3efe4', '#c9d4e0', '#b8483a', '#e6dcc2', '#5f7ea3', '#8fa6bd'], ['#efe9da', '#e6dfcc', '#2f3f5a', '#d8cfb4'], ['#2f4f8f', '#23262c', '#a8322a']],
  gunv: ['Gunner', 'crew', 'man', ['scarf', 'none', 'scarf'], '', ['#d9a987', '#c98f6c', '#f3efe4', '#c9d4e0', '#b57a55'], ['#efe9da', '#e6dfcc', '#2f3f5a'], ['#a8322a', '#2f4f8f', '#e6dcc2']],
  boyv: ['Powder boy', 'crew', 'man', ['none', 'flat'], '', ['#c9d4e0', '#f3efe4', '#b8483a'], ['#efe9da', '#d8cfb4'], ['#23262c']],
  rmv: ['Royal Marine', 'crew', 'man', ['top'], 'xbelt', ['#b8322a'], ['#f3efe4'], ['#1d1f23']],
  offv: ['Officer', 'crew', 'man', ['bicorne'], '', ['#26345c'], ['#f3efe4'], ['#1d1f23']],
  midv: ['Midshipman', 'crew', 'man', ['none', 'bicorne'], '', ['#2f3f6e'], ['#f3efe4'], ['#1d1f23']],
  surgv: ['Surgeon', 'crew', 'man', ['none'], 'apron', ['#3a3f4a', '#4a4038'], ['#d8cfb4'], ['#fff']],
  cookv: ['Ship’s cook', 'crew', 'man', ['scarf', 'none'], 'apron', ['#e6dcc2', '#b0a48a'], ['#8a7f68'], ['#a8322a']],
  stewv: ['Servant', 'crew', 'man', ['none'], '', ['#5d4a38', '#7a2f2a'], ['#f3efe4'], ['#fff']],
  carpv: ['Carpenter', 'crew', 'man', ['flat', 'none'], 'apron', ['#8a7a5a', '#a08a62'], ['#6a5a42'], ['#4a3a2c']],
  bandv: ['Bandsman', 'crew', 'man', ['top'], 'xbelt', ['#f3efe4'], ['#f3efe4'], ['#1d1f23']],
  // ---- Egypt, about 2560 BC ----
  hauler: ['Hauler', 'pyramid', 'kilt', ['none', 'none', 'cloth'], '', ['#efe8d6', '#e2d6ba', '#d8c9a4'], ['#a5693f'], ['#f1ead8'], EGY, EGH],
  masonE: ['Stonemason', 'pyramid', 'kilt', ['cloth', 'none'], '', ['#e2d6ba', '#c9b48a'], ['#a5693f'], ['#f1ead8', '#d8c9a4'], EGY, EGH],
  overs: ['Overseer', 'pyramid', 'kilt', ['cloth'], 'collarg', ['#f6f1e2'], ['#a5693f'], ['#3f7a94'], EGY, EGH],
  scribeE: ['Scribe', 'pyramid', 'kilt', ['none'], 'sash', ['#f6f1e2'], ['#e6dcc6'], ['#fff'], EGY, EGH],
  pharaoh: ['King', 'pyramid', 'kilt', ['nemes'], 'collarg', ['#e6c25a'], ['#a5693f'], ['#e6b84a'], EGY, EGH],
  priestE: ['Priest', 'pyramid', 'robe', ['none'], 'sash', ['#fbf8ef'], ['#c9973a'], ['#fff'], EGY, ['#a5693f']],
  egw: ['Townswoman', 'pyramid', 'woman', ['bun', 'veil', 'scarf'], 'collarg', ['#f6f1e2', '#efe6d0', '#e6dcc0'], null, ['#17120e', '#f1ead8'], EGY, EGH],
  boatE: ['Boatman', 'pyramid', 'kilt', ['none', 'cloth'], '', ['#d8c9a4', '#e2d6ba'], ['#a5693f'], ['#f1ead8'], EGY, EGH],
  bakerE: ['Baker', 'pyramid', 'kilt', ['cloth'], 'apron', ['#f1ead8'], ['#a5693f'], ['#f1ead8'], EGY, EGH],
  kidE: ['Child', 'pyramid', 'kid', ['none'], 'bare', ['#e2d6ba'], ['#a5693f'], ['#fff'], EGY, EGH],
  // ---- Rome, AD 80 ----
  plebs: ['Spectator', 'crowd', 'tunic', ['none'], ['', '', 'bare'], ['#e6dcc6', '#c9a26a', '#b56a4a', '#7f8f6a', '#8a6f8a', '#d8c9a0', '#a3553f', '#6f8a9a'], ['#d9a27a', '#c98f6c', '#b57a55'], ['#fff'], MED, MEDH],
  pleba: ['Spectator', 'crowd', 'woman', ['bun', 'veil', 'bun'], '', ['#e6dcc6', '#d08a5a', '#a8483f', '#8fa07a', '#7a86a8', '#e0c06a', '#b98aa8'], null, ['#efe6d0', '#c98a6a', '#8fa0b0'], MED, MEDH],
  toga: ['Senator', 'crowd', 'robe', ['none'], 'sash', ['#f6f2e6', '#f1ebdb'], ['#7a2348'], ['#fff'], MED, ['#777069', '#2b1d14', '#b9b2a6', '#4a3018']],
  knight: ['Roman knight', 'crowd', 'robe', ['none'], ['sash', ''], ['#f3eddd', '#e9e2cf'], ['#e9e2cf', '#a8483f'], ['#fff'], MED, MEDH],
  vestal: ['Vestal Virgin', 'crowd', 'woman', ['veil'], '', ['#fbf8ef'], null, ['#fbf8ef'], MED, MEDH],
  emperor: ['Emperor', 'crowd', 'robe', ['crown'], 'sash', ['#6a1f4a'], ['#e6b84a'], ['#e6b84a'], MED, ['#4a3018']],
  glad: ['Gladiator', 'arena', 'kilt', ['galea', 'galea', 'none'], '', ['#a8322a', '#2f4f7a', '#c9a24a', '#e6dcc6'], ['#a8322a'], ['#c9a24a', '#b9c0c4'], MED, MEDH],
  hunter: ['Beast fighter', 'arena', 'tunic', ['none'], '', ['#c9772f', '#8a4a2a', '#d8c9a0'], ['#8a6a42', '#c98f6c'], ['#fff'], MED, MEDH],
  arenah: ['Arena hand', 'arena', 'tunic', ['none', 'cloth'], 'bare', ['#a8946a', '#8a7a5a', '#b56a4a'], ['#c98f6c', '#b57a55'], ['#e6dcc6'], MED, MEDH],
  legion: ['Praetorian guard', 'arena', 'tunic', ['legion'], 'plate', ['#a8322a'], ['#c98f6c'], ['#c9a24a'], MED, MEDH],
  vendor: ['Food seller', 'arena', 'tunic', ['none', 'cloth'], 'apron2', ['#d8c9a0', '#c98a5a', '#8f9a6a'], ['#c98f6c'], ['#e6dcc6'], MED, MEDH],
  hornist: ['Horn player', 'arena', 'tunic', ['none'], '', ['#e6dcc6', '#a8322a'], ['#c98f6c'], ['#fff'], MED, MEDH],
  sailr: ['Sailor of the fleet', 'arena', 'tunic', ['none', 'cloth'], 'bare', ['#5f7f9a', '#4f6a86'], ['#c98f6c', '#b57a55'], ['#e6dcc6'], MED, MEDH],
  // ---- an oil platform ----
  platcook: ['Platform cook', 'crew', 'man', ['dixie', 'toque'], 'apron', ['#f6f4ec'], ['#e6e3d8'], ['#fbfaf5']],
  oilrest: ['Off shift', 'crew', 'man', ['none', 'none', 'bun', 'cap'], 'shirt', ['#6f8fb3', '#b0493e', '#dfe3e2', '#5f7a4c', '#3f4a5a', '#c9a24a'], ['#33456b', '#3f4a5a', '#4a4034'], ['#33456b', '#7d2f38']],
  oilman: ['Platform technician', 'crew', 'man', ['helmet', 'helmet', 'cap'], 'hivis', ['#e6701f', '#d8622a', '#2f4f7a'], ['#d8622a', '#2f3d5a'], ['#ece9e2', '#e6b81f']],
  driller: ['Driller', 'crew', 'man', ['helmet'], 'hivis', ['#c1332b', '#a82a24'], ['#a82a24', '#7d2420'], ['#e6b81f', '#c1332b']],
  oilboss: ['Platform engineer', 'crew', 'man', ['helmet', 'none', 'bun'], 'shirt', ['#6f8fb3', '#dfe3e2', '#8aa07a'], ['#33456b', '#4a4034'], ['#ece9e2']],
  helid: ['Helideck crew', 'crew', 'man', ['cranial'], 'hivis', ['#e6b81f', '#3f8a4c'], ['#2f3d5a'], ['#ece9e2']],
  // ---- a dam with its power station ----
  oper: ['Power plant operator', 'staff', 'man', ['helmet', 'none', 'bun'], 'brass', ['#2f4f7a', '#dfe3e2', '#6f8fb3'], ['#2f3d5a'], ['#ece9e2', '#2f62ad']],
  mechd: ['Dam mechanic', 'staff', 'man', ['helmet', 'helmet', 'cap'], 'hivis', ['#33456b', '#6d5a42', '#4a5a4c'], ['#2f3d5a', '#4a4034'], ['#e6b81f', '#c1332b']],
  insp: ['Dam inspector', 'staff', 'man', ['helmet'], 'hivis', ['#ee7a1f', '#c7d42a'], ['#33456b', '#4a4034'], ['#ece9e2', '#e6b81f']],
  guide: ['Tour guide', 'staff', 'man', ['cap', 'bun'], 'shirt', ['#c9a27a'], ['#4a4034'], ['#4a4034']],
  vis: ['Visitor', 'visitor', 'man', ['none', 'none', 'none', 'cap'], ['', 'pack', '', 'shirt'], ['#3e5a74', '#6b7a52', '#a34a3a', '#2f3338', '#c9b48a', '#7a6a8a', '#47796f', '#d8d5cc'], ['#33435e', '#2a2c31', '#5a5348', '#3f5170'], ['#2f3f5a', '#a34a3a', '#2a2c31']],
  visw: ['Visitor', 'visitor', 'man', ['long', 'bob', 'bun', 'long'], ['', '', 'pack'], ['#c25b4e', '#e0b24a', '#4f7f8f', '#e8e2d4', '#7a4f78', '#3d6b58', '#2f3338', '#d58a7a'], ['#33435e', '#2a2c31', '#6a5a50', '#8a96a8'], ['#a34a3a', '#2f6a74', '#c9a24a']],
  visk: ['Young visitor', 'visitor', 'kid', ['none', 'cap'], ['', 'pack'], ['#e0b24a', '#c25b4e', '#4f8fa8', '#6aa06a', '#d98aa0'], ['#33435e', '#5a5348'], ['#c25b4e', '#2f6a94']],
  // ---- a Navy airship, 1932 ----
  aero: ['Airship rigger', 'crew', 'man', ['dixie', 'cap', 'none'], 'belt', ['#5f7ea3', '#7f8a6a', '#6f8fb3'], ['#2b3550', '#5c6048'], ['#f4f1e8', '#2b3550']],
  aeroe: ['Airship mechanic', 'crew', 'man', ['cap', 'none'], 'belt', ['#7f8a6a', '#8a7a5a', '#5f7ea3'], ['#5c6048', '#2b3550'], ['#5c6048']],
  aerop: ['Fighter pilot', 'crew', 'man', ['cranial'], 'scarf', ['#7a5a3a', '#6b4d32'], ['#8a7a5a'], ['#6b4d32']],
  // ---- a missile submarine, today ----
  sub: ['Submariner', 'crew', 'man', ['none', 'cap', 'bun', 'none'], 'belt', ['#33456b', '#2c3d60', '#3b4d74'], ['#33456b', '#2c3d60'], ['#1f2a40']],
  subo: ['Submarine officer', 'crew', 'man', ['none', 'cap', 'bun'], 'belt', ['#b8a273', '#33456b'], ['#b8a273'], ['#1f2a40']],
  diver: ['Navy diver', 'yard', 'man', ['none', 'cap'], 'belt', ['#23282e'], ['#23282e'], ['#e6b81f']],
  rigger: ['Dock rigger', 'yard', 'man', ['helmet'], 'hivis', ['#ee7a1f', '#c7d42a'], ['#2f3d5a'], ['#f4f1e8', '#e9c63a', '#2f62ad']],
  // ---- the Moon rocket, 1969 ----
  padtech: ['Pad technician', 'pad', 'man', ['helmet'], 'belt', ['#f4f2ea', '#e9e6dc', '#dfe4e6'], ['#f4f2ea', '#e9e6dc'], ['#f4f1e8', '#2f62ad', '#e9c63a', '#c1332b']],
  cons: ['Launch engineer', 'pad', 'man', ['none'], 'shirt', ['#f3f0e6', '#dfe6ea', '#efe6cf'], ['#3a3f4a', '#5a5248', '#2c3444'], ['#4a4238']],
  astro: ['Astronaut', 'astro', 'man', ['cranial'], '', ['#f0f1ee'], ['#f0f1ee'], ['#f0f1ee']],
  rescue: ['Pad rescue crew', 'pad', 'man', ['helmet'], 'belt', ['#c3c9ca', '#b4bcbe'], ['#c3c9ca'], ['#c1332b']],
  // ---- an airliner at the gate ----
  cabin: ['Cabin crew', 'staff', 'man', ['bun', 'none', 'bun', 'pill'], 'shirt', ['#1f3a63', '#1f3a63', '#7d1f2a'], ['#1f2a44'], ['#7d1f2a']],
  pilotc: ['Pilot', 'staff', 'man', ['none', 'peak', 'bun'], 'brass', ['#f3f1ea', '#1c2540'], ['#1c2540'], ['#1c2540']],
  ramp: ['Ramp agent', 'staff', 'man', ['cap', 'cranial', 'none'], 'hivis', ['#c7d42a', '#ee7a1f'], ['#2f3d5a'], ['#2f62ad', '#e9c63a']],
  mech: ['Aircraft mechanic', 'staff', 'man', ['cap', 'none', 'bun'], 'hivis', ['#2f4f7a', '#33456b'], ['#2f3d5a'], ['#2f3d5a']],
  // ---- a railway station today ----
  trav: ['Passenger', 'pax', 'man', ['none', 'none', 'none', 'cap'], ['', 'pack', '', 'shirt'], ['#3e5a74', '#6b7a52', '#a34a3a', '#2f3338', '#c9b48a', '#7a6a8a', '#47796f', '#d8d5cc'], ['#33435e', '#2a2c31', '#5a5348', '#3f5170'], ['#2f3f5a', '#a34a3a', '#2a2c31']],
  travw: ['Passenger', 'pax', 'man', ['long', 'bob', 'bun', 'long'], ['', '', 'pack'], ['#c25b4e', '#e0b24a', '#4f7f8f', '#e8e2d4', '#7a4f78', '#3d6b58', '#2f3338', '#d58a7a'], ['#33435e', '#2a2c31', '#6a5a50', '#8a96a8'], ['#a34a3a', '#2f6a74', '#c9a24a']],
  travd: ['Passenger', 'pax', 'dress', ['long', 'bob', 'bun'], '', ['#b8433c', '#33567a', '#d7a53f', '#5c7f62', '#2c2e36'], ['#b8433c', '#33567a', '#d7a53f', '#5c7f62', '#2c2e36'], ['#a34a3a']],
  biz: ['Business traveller', 'pax', 'man', ['none', 'none', 'bun'], 'shirt', ['#2b3240', '#3b3f47', '#4a4238'], ['#2b3240', '#33363d'], ['#222222']],
  kid: ['Child', 'pax', 'kid', ['none', 'cap'], ['', 'pack'], ['#e0b24a', '#c25b4e', '#4f8fa8', '#6aa06a', '#d98aa0'], ['#33435e', '#5a5348'], ['#c25b4e', '#2f6a94']],
  guard: ['Train manager', 'staff', 'man', ['peak', 'none', 'bun'], 'shirt', ['#1f2a44'], ['#1f2a44'], ['#a3202a']],
  driver: ['Train driver', 'staff', 'man', ['none'], 'shirt', ['#24304a'], ['#24304a'], ['#1f2a44']],
  bistro: ['Restaurant-car crew', 'staff', 'man', ['none', 'bun', 'bob'], 'apron', ['#7d1f2a', '#2a2c31'], ['#2a2c31'], ['#2a2c31']],
  sales: ['Shop assistant', 'staff', 'man', ['none', 'long', 'bob', 'cap'], 'apron', ['#47796f', '#a34a3a', '#e8e2d4'], ['#2a2c31', '#33435e'], ['#a34a3a']],
  track: ['Track worker', 'staff', 'man', ['helmet'], 'hivis', ['#ee7a1f'], ['#ee7a1f'], ['#f4f1e8', '#e9c63a']],
  fitter: ['Rolling-stock technician', 'staff', 'man', ['helmet', 'cap'], 'hivis', ['#e4882f', '#2f4f7a'], ['#2f3d5a'], ['#2f62ad', '#e9c63a']],
  cleaner: ['Cleaner', 'staff', 'man', ['none', 'bun', 'cap'], 'hivis', ['#2f6f9a'], ['#2f3d5a'], ['#2f6f9a']],
  police: ['Federal police officer', 'staff', 'man', ['peak'], 'belt', ['#22304e'], ['#22304e'], ['#22304e']],
  // ---- New York, 1955 ----
  exec: ['Businessman', 'office', 'man', ['none', 'none', 'fedora'], 'shirt', ['#3a3f4a', '#4a4540', '#2c3444', '#5a5248', '#6b6456'], ['#33363e', '#45403a'], ['#4a4238', '#3a3f4a', '#6b5a44']],
  clerk: ['Clerk', 'office', 'man', ['none'], 'shirt', ['#f3f0e6', '#d7e0e8', '#efe6cf'], ['#3a3f4a', '#5a5248', '#2c3444'], ['#4a4238']],
  typist: ['Secretary', 'office', 'dress', ['bob', 'bun', 'long'], '', ['#b84a4a', '#3f6f86', '#d9a14a', '#5f7f5c', '#e6d8c0', '#7a5a86', '#c98a8a'], ['#2f3440', '#5a4a44', '#b84a4a', '#3f6f86', '#4a5a4a'], ['#a34a3a']],
  walker: ['Passer-by', 'visitor', 'man', ['fedora', 'fedora', 'none', 'flat'], 'shirt', ['#5a5248', '#3a3f4a', '#7a6a50', '#4a5560'], ['#33363e', '#45403a'], ['#4a4238', '#3a3f4a', '#7a6a50']],
  walkerw: ['Passer-by', 'visitor', 'dress', ['bob', 'pill', 'bun'], '', ['#b84a4a', '#3f6f86', '#d9a14a', '#2f4a40', '#7a5a86'], ['#2f3440', '#b84a4a', '#3f6f86'], ['#b84a4a', '#2f3440']],
  sight: ['Sightseer', 'visitor', 'man', ['none', 'fedora', 'straw'], '', ['#c9a86a', '#7f9fb0', '#a8584a', '#6f8a5c'], ['#5a5248', '#3a3f4a'], ['#7a6a50', '#e2c98f']],
  sightw: ['Sightseer', 'visitor', 'dress', ['bob', 'long', 'straw'], '', ['#d98a5a', '#4f8f9a', '#e6c860', '#c25b6a'], ['#d98a5a', '#4f8f9a', '#f0e8d8'], ['#e2c98f']],
  kid50: ['Young sightseer', 'visitor', 'kid', ['cap', 'none', 'bob'], '', ['#c25b4e', '#4f8fa8', '#e0b24a'], ['#3a4a6a', '#5a5248'], ['#2f3f6a', '#a34a3a']],
  opera: ['Elevator operator', 'staff', 'man', ['pill', 'pill', 'bun'], 'brass', ['#7a2a30'], ['#2a2028'], ['#7a2a30']],
  janitor: ['Porter', 'staff', 'man', ['flat', 'none'], 'belt', ['#8a8f8a', '#6f7a80'], ['#5a6064'], ['#5a6064']],
  handyman: ['Building engineer', 'staff', 'man', ['flat', 'none', 'cap'], 'belt', ['#4f6680', '#6a6a5c'], ['#3a4a60', '#4a4a42'], ['#4a4a42']],
  waitress: ['Waitress', 'staff', 'dress', ['maid'], 'apron', ['#6fa39a', '#d98a8a'], ['#6fa39a', '#d98a8a'], ['#fbf9f2']],
  cop: ['Patrolman', 'staff', 'man', ['peak'], 'brass', ['#22304e'], ['#22304e'], ['#22304e']],
  announcer: ['Broadcaster', 'office', 'man', ['none'], 'shirt', ['#4a4540', '#2c3444'], ['#33363e'], ['#4a4238']],
  rigger: ['Antenna rigger', 'staff', 'man', ['helmet'], 'belt', ['#a8584a', '#4f6680'], ['#3a4a60'], ['#e9c63a']]
};
const SKIN = ['#e8bd9c', '#dba987', '#f0cbae', '#c98f6c', '#e3b390', '#d49f7c', '#8a5a3e'];
const HAIR = ['#2b1d14', '#4a3018', '#6d4a26', '#1b1613', '#8c6a3c', '#777069', '#a5563a'];

// The same instrument frame locates the carved body, the bridge, the bow
// and the hands in the shader. Local +Y points up the neck, +Z out of the top.
function instrumentFrame(cello, origin, side, axis) {
  const centre = new THREE.Vector3(...origin), neck = new THREE.Vector3(...axis).normalize();
  const front = new THREE.Vector3(...side).cross(neck).normalize(), across = neck.clone().cross(front);
  const frame = new THREE.Matrix4().makeBasis(across, neck, front).setPosition(centre);
  const place = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(frame).toArray();
  const scale = cello ? 1 : .5;
  return { cello, frame, place, scale, bow: across.multiplyScalar(cello ? 1 : -1).toArray(),
    contact: place(0, -.024 * scale, .119 * scale), stop: place(-.028 * scale, .438 * scale, .066 * scale), neck: neck.toArray() };
}
const VIOLIN = instrumentFrame(false, [-.143, 1.453, .219], [-.576, .563, -.594], [-.69, .06, .721]);
const CELLO = instrumentFrame(true, [0, .548, .347], [.98, .19, 0], [-.19, .964, -.238]);
const glVec = xyz => 'vec3(' + xyz.map(x => x.toFixed(7)).join(',') + ')';
const instrumentBodies = new Map();
function stringInstrument(b, P, fine, { cello, frame, place, scale, contact, bow }) {
  // Symmetric upper and lower bouts with a narrow waist. The edge follows
  // the same contour as the top plate so it stays aligned at either scale.
  if (!instrumentBodies.has(fine)) {
    const s = new THREE.Shape();
    s.moveTo(0, -.356);
    for (const sign of [1, -1]) {
      const curve = (...points) => s.bezierCurveTo(...points.map((a, i) => i % 2 ? a : a * sign));
      if (sign > 0) {
        curve(.186, -.356, .257, -.216, .184, -.087);
        curve(.099, -.038, .103, .066, .159, .118);
        curve(.206, .249, .137, .348, 0, .352);
      } else {
        curve(.137, .348, .206, .249, .159, .118);
        curve(.103, .066, .099, -.038, .184, -.087);
        curve(.257, -.216, .186, -.356, 0, -.356);
      }
    }
    const curveSegments = fine ? 8 : 4;
    const body = new THREE.ExtrudeGeometry(s, { curveSegments, depth: .119, bevelEnabled: false });
    body.translate(0, 0, -.0595);
    // A gently arched, bookmatched spruce plate. Darker edges fade into
    // amber around the bridge. Bake the finish into this small mesh once.
    const sides = s.getPoints(curveSegments), rows = 3 * curveSegments, cols = fine ? 18 : 8;
    const top = new THREE.PlaneGeometry(1, 1, cols, rows);
    const edge = new THREE.Color('#63200f'), heart = new THREE.Color('#d27b32');
    const tints = [];
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const u = i * 2 / cols - 1, point = sides[rows - j], x = point.x * u, y = point.y;
      const arch = Math.max(0, (1 - u * u) * (1 - y * y / .127));
      top.attributes.position.setXYZ(j * (cols + 1) + i, .977 * x, .977 * y, .067 + .011 * arch);
      const tint = edge.clone().lerp(heart, Math.pow(arch, .66));
      tint.multiplyScalar(1 + .075 * Math.cos(x * 670) + .042 * Math.sin(x * 435));
      tints.push(tint.r, tint.g, tint.b);
    }
    top.computeVertexNormals();
    for (const j of [0, rows]) for (let i = 0; i <= cols; i++) top.attributes.normal.setXYZ(j * (cols + 1) + i, 0, 0, 1);
    instrumentBodies.set(fine, { body, top, tints });
  }
  const { body, top, tints } = instrumentBodies.get(fine);
  const plate = (depth, width, thickness, col) => {
    const matrix = frame.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, depth * scale));
    b.addM(body, col, matrix.scale(new THREE.Vector3(width, width, thickness).multiplyScalar(scale)));
  };
  const at = (x, y, z) => place(x * scale, y * scale, z * scale);
  const bar = (a, c, r, color, seg = 5) => b.bar(at(...a), at(...c), r * scale, color, { seg });
  const ebony = '#251817', maple = '#a64c1d';
  P(cello ? 14 : 13, 4, () => {
    plate(0, 1, 1, '#723116');
    plate(.061, 1.016, .074, '#e8a355');
    const start = b.c.length;
    b.addM(top, '#fff', frame.clone().scale(new THREE.Vector3(scale, scale, scale)));
    for (let i = 0; i < tints.length; i++) b.c[start + i] = tints[i];
    if (fine) plate(-.061, 1.018, .075, '#c26c31');
    bar([0, .242, .028], [0, .72, .03], .031, '#723116');
    bar([0, .066, .071], [0, .68, .067], .03, ebony, 8);
    bar([0, -.321, .073], [0, -.19, .092], .029, ebony);
    bar([-.047, -.075, .093], [.047, -.075, .093], .019, '#edc184');
    b.sph(.041 * scale, ...at(0, .736, .023), maple, { seg: 7 });
    for (const side of [-1, 1]) {
      for (const y of [.647, .696]) bar([0, y, .032], [.066 * side, y, .032], .012, ebony);
      const f = [[.074, -.144], [.09, -.12], [.075, -.026], [.095, .005]];
      for (let i = 1; i < f.length; i++) bar([f[i - 1][0] * side, f[i - 1][1], .077], [f[i][0] * side, f[i][1], .077], .0065, ebony);
      if (fine) {
        for (const [x, y] of [f[0], f[3]]) b.sph(.011 * scale, ...at(x * side, y, .077), ebony, { seg: 5 });
        bar([.066 * side, -.079, .077], [.093 * side, -.082, .077], .004, ebony);
      }
    }
    for (const x of (fine ? [-.022, -.007, .007, .022] : [-.014, .014])) {
      bar([x, -.214, .102], [x, -.075, .113], .0024, '#dfcba6', 3);
      bar([x, -.075, .113], [x * .66, .64, .095], .0024, '#ebd6b1', 3);
    }
    if (cello) {
      const foot = at(0, -.33, 0);
      b.bar(foot, [foot[0], .006, foot[2]], .009, '#584d43');
      b.sph(.015, foot[0], .013, foot[2], ebony, { seg: 5 });
    } else b.sph(.037, ...at(-.108, -.263, .075), ebony, { sy: .5, seg: 7 });
  });
  // The horsehair slides through the contact point. The frog and the right
  // hand both follow the origin of the bow, independently of elbow flexion.
  P(cello ? 22 : 21, 4, () => {
    const along = (u, lift = 0) => contact.map((v, i) => v + bow[i] * u + frame.elements[8 + i] * lift);
    b.bar(along(-.645), along(.028), .0045, '#f4dfb8', { seg: 4 });
    b.bar(along(-.65, .018), along(.074, .018), .006, '#532918');
    b.bar(along(-.645), along(-.645, .018), .0065, '#90522b');
    b.bar(along(-.016, .009), along(.039, .009), .015, ebony);
  });
}

function figure(body, hat, extra, tool, fine) { tool = { fiddle: 'violin', lantern: 'lamp' }[tool] || tool;
  const b = new B(), sk = body === 'dress', w = body === 'woman' || sk, robe = body === 'robe', tun = body === 'tunic', kilt = body === 'kilt', up = kilt ? 2 : 0;
  const P = (part, slot, f) => { b.extra = [part, slot]; f(); };
  const c4 = 4, beast = BEAST.has(hat);
  const design = { w, sk, robe, tun, kilt, fine, beast, grip: grips[tool] || 0, tool };
  portrait(b, P, hat, extra, design);
  if (fine) b.q = 1.35;
  headwear(b, P, hat, extra, fine);
  P(1, 3, () => {
    if (hat === 'top') { b.cyl(.105, .1, .19, 0, 1.69, 0, '#fff', { seg: 9 }); b.cyl(.165, .165, .015, 0, 1.685, 0, '#fff', { seg: 10 }); }
    if (hat === 'bowler') { b.sph(.115, 0, 1.69, 0, '#fff', { seg: 8, half: 1, sy: 1.05 }); b.cyl(.16, .16, .015, 0, 1.685, 0, '#fff', { seg: 10 }); }
    if (hat === 'flat') { b.cyl(.12, .115, .05, 0, 1.69, .01, '#fff', { seg: 8, rx: .1 }); }
    if (hat === 'peak') { b.cyl(.135, .11, .07, 0, 1.69, 0, '#fff', { seg: 9 }); }
    if (hat === 'sailor') { b.cyl(.13, .12, .045, 0, 1.7, 0, '#fff', { seg: 9 }); b.cyl(.11, .11, .04, 0, 1.67, 0, '#fff', { seg: 8 }); }
    if (hat === 'toque') { if (!fine) b.cyl(.13, .1, .15, 0, 1.74, 0, '#fff', { seg: 8 }); b.cyl(.105, .105, .08, 0, 1.66, 0, '#fff', { seg: 8 }); }
    if (hat === 'wide') { b.cyl(.25, .25, .02, 0, 1.71, -.01, '#fff', { seg: 12, rx: .08 }); b.cyl(.12, .14, .09, 0, 1.72, -.01, '#fff', { seg: 8 }); }
    if (hat === 'straw') { b.cyl(.185, .185, .014, 0, 1.69, 0, '#fff', { seg: 10 }); b.cyl(.11, .11, .08, 0, 1.695, 0, '#fff', { seg: 9 }); }
    if (hat === 'maid') { b.cyl(.1, .12, .05, 0, 1.71, .01, '#fff', { seg: 8 }); }
    if (hat === 'scarf') { b.sph(.122, 0, 1.625, -.02, '#fff', { seg: 7 }); b.box(.1, .12, .05, 0, 1.44, -.09, '#fff'); }
    if (hat === 'helmet' || hat === 'hard') { b.sph(.135, 0, 1.667, 0, '#fff', { seg: 9, half: 1, sy: .94 }); b.cyl(.152, .152, .015, 0, 1.661, 0, '#fff', { seg: 10 }); }
    if (hat === 'cranial') { b.sph(.128, 0, 1.63, -.01, '#fff', { seg: 8, half: 1, sy: 1.08 }); for (const s of [-1, 1]) b.cyl(.05, .05, .05, s * .12, 1.6, 0, '#fff', { seg: 7, rz: Math.PI / 2, mid: 1 }); }
    if (hat === 'dixie') { b.cyl(.125, .115, .055, 0, 1.69, 0, '#fff', { seg: 9 }); b.sph(.1, 0, 1.73, 0, '#fff', { seg: 7, half: 1, sy: .5 }); }
    if (hat === 'fedora') { b.cyl(.175, .175, .014, 0, 1.69, .005, '#fff', { seg: 11 }); b.cyl(.09, .115, .1, 0, 1.7, 0, '#fff', { seg: 9 }); }
    if (hat === 'cap') { b.sph(.116, 0, 1.655, 0, '#fff', { seg: 8, half: 1 }); }
    if (hat === 'galea') { b.sph(.128, 0, 1.651, -.005, '#fff', { seg: 9, half: 1, sy: 1.1 }); b.cyl(.15, .17, .02, 0, 1.6, -.01, '#fff', { seg: 10 }); b.box(.16, .16, .02, 0, 1.5, .105, '#fff'); b.box(.03, .13, .28, 0, 1.75, -.01, '#fff'); }
    if (hat === 'legion') { b.sph(.128, 0, 1.651, -.005, '#fff', { seg: 9, half: 1, sy: 1.1 }); b.box(.26, .02, .1, 0, 1.6, -.12, '#fff'); for (const s of [-1, 1]) b.box(.02, .13, .08, s * .115, 1.5, .03, '#fff'); }
    if (hat === 'kettle') { b.sph(.125, 0, 1.65, 0, '#fff', { seg: 9, half: 1, sy: .95 }); b.cyl(.13, .21, .035, 0, 1.63, 0, '#fff', { seg: 12 }); }
    if (hat === 'hood') { b.sph(.128, 0, 1.63, -.025, '#fff', { seg: 8 }); b.cyl(.1, .19, .1, 0, 1.4, 0, '#fff', { seg: 9, sz: .8 }); b.cyl(.01, .06, .2, 0, 1.62, -.17, '#fff', { seg: 6, rx: -2.2 }); }
    if (hat === 'crown') { b.cyl(.118, .112, .05, 0, 1.68, 0, '#fff', { seg: 10, metal: .8 }); for (let i = 0; i < 6; i++) b.cyl(0, .022, .07, Math.cos(i * 1.047) * .11, 1.73, Math.sin(i * 1.047) * .11, '#fff', { seg: 4, metal: .8 }); }
    if (hat === 'nemes') { b.sph(.125, 0, 1.662, -.015, '#fff', { seg: 8, half: 1, sy: 1.1 }); b.box(.27, .24, .06, 0, 1.42, -.06, '#fff'); }
    if (hat === 'cloth') { b.sph(.12, 0, 1.635, -.015, '#fff', { seg: 8, half: 1, sy: 1.08 }); b.box(.16, .1, .03, 0, 1.54, -.105, '#fff'); }
    if (hat === 'turban') { b.sph(.135, 0, 1.69, -.01, '#fff', { seg: 8, sy: .7 }); }
    if (hat === 'bicorne') { b.box(.44, .1, .1, 0, 1.68, 0, '#fff'); b.sph(.125, 0, 1.68, 0, '#fff', { seg: 8, half: 1, sy: 1.2 }); }
    if (hat === 'conical') b.cyl(.012, .26, .15, 0, 1.66, 0, '#fff', { seg: 12 });
    if (hat === 'veil') { b.sph(.124, 0, 1.63, -.03, '#fff', { seg: 8 }); b.box(.25, .32, .06, 0, 1.28, -.1, '#fff'); b.cyl(.09, .12, .07, 0, 1.42, .0, '#fff', { seg: 8, sz: .8 }); }
    if (hat === 'helm') { b.cyl(.13, .125, .26, 0, 1.49, 0, '#fff', { seg: 9, metal: .9 }); b.cyl(.09, .13, .04, 0, 1.75, 0, '#fff', { seg: 9, metal: .9 }); }
    if (hat === 'pill') b.cyl(.085, .09, .06, 0, 1.71, 0, '#fff', { seg: 8 });
    if (hat === 'elf') { b.cyl(.06, .125, .17, 0, 1.66, -.01, '#fff', { seg: 8 }); b.bar([0, 1.81, -.02], [.05, 1.95, -.12], .05, '#fff', { seg: 6 }); }
  });
  // creatures: heads (and what trails behind) for ants, bees, robots, bears and blood cells
  if (hat === 'ant' || hat === 'bee') { P(1, 3, () => { b.sph(.17, 0, 1.66, .02, '#fff', { seg: 9, sz: 1.2 }); }); P(1, c4, () => { for (const e of [-1, 1]) { b.sph(.055, e * .12, 1.7, .13, '#14100e', { seg: 6 }); if (fine) b.sph(.013, e * .13, 1.72, .179, '#f4f9ff', { seg: 4, glow: .24 }); b.bar([e * .06, 1.8, .06], [e * .16, 1.98, .16], .012, '#14100e', { seg: 4 }); b.bar([e * .16, 1.98, .16], [e * .2, 1.94, .3], .01, '#14100e', { seg: 4 }); b.bar([e * .05, 1.55, .19], [e * .015, 1.52, .25], .018, '#14100e', { seg: 4 }); } }); P(13, 0, () => { b.sph(.25, 0, .98, -.42, '#fff', { seg: 9, sz: 1.5, sy: .95 }); b.cyl(.05, .05, .16, 0, 1.05, -.14, '#fff', { seg: 5, rx: Math.PI / 2, mid: 1 }); }); if (hat === 'bee') {
    P(13, c4, () => { for (const z of [-.3, -.5, -.68]) b.cyl(z < -.6 ? .18 : .25, z < -.6 ? .18 : .25, .07, 0, .98, z, '#2a1c10', { seg: 12, rx: Math.PI / 2, mid: 1 }); });
    P(13, 0, () => b.bar([0, 1.24, -.064], [0, 1.26, -.243], .056, '#fff'));
    P(18, c4, () => { for (const e of [-1, 1]) {
      b.bar([e * .022, 1.265, -.237], [e * .244, 1.392, -.24], .015, '#ccdae3', { seg: 4 });
      b.sph(.3, e * .3, 1.42, -.24, '#e8f4fa', { seg: 7, sy: .08, sz: .5, rz: e * .5 });
      if (fine) b.sph(.183, e * .228, 1.376, -.397, '#d4e4eb', { seg: 6, sy: .08, sz: .6, rz: e * .5 });
    } });
  } else P(13, c4, () => { for (const e of [-1, 1]) for (const z of [-.02, .06]) { b.bar([e * .16, 1.05, z], [e * .42, .8, z - .06], .022, '#3a1c12', { seg: 4 }); b.bar([e * .42, .8, z - .06], [e * .46, .5, z], .018, '#3a1c12', { seg: 4 }); } }); }
  if (hat === 'bot') { P(1, 3, () => { b.box(.32, .27, .28, 0, 1.52, 0, '#fff', { metal: .5 }); b.box(.44, .09, .1, 0, 1.6, 0, '#fff', { metal: .5 }); }); P(1, c4, () => { b.box(.24, .12, .02, 0, 1.61, .142, '#10181e'); for (const e of [-.06, .06]) b.sph(.032, e, 1.67, .155, '#5ad8ff', { seg: 6 }); b.bar([0, 1.79, 0], [0, 1.94, 0], .01, '#8a949a', { seg: 4 }); b.sph(.03, 0, 1.96, 0, '#f05a4a', { seg: 6 }); }); P(13, c4, () => { b.box(.2, .14, .03, 0, 1.08, .15, '#10181e'); for (let i = 0; i < 3; i++) b.sph(.018, -.05 + i * .05, 1.16, .17, ['#f05a4a', '#f0c040', '#5af08a'][i], { seg: 5 }); }); }
  if (hat === 'bear') { P(1, 3, () => { b.sph(.25, 0, 1.68, 0, '#fff', { seg: 10 }); for (const e of [-1, 1]) b.sph(.095, e * .18, 1.88, 0, '#fff', { seg: 7 }); }); P(1, c4, () => { b.sph(.1, 0, 1.63, .19, '#f6efe0', { seg: 7 }); b.sph(.035, 0, 1.66, .28, '#1a1512', { seg: 5 }); for (const e of [-.09, .09]) b.sph(.028, e, 1.75, .215, '#1a1512', { seg: 5 }); }); }
  if (hat === 'fox' || hat === 'cat') { const f = hat === 'fox'; P(1, 3, () => { b.sph(.21, 0, 1.66, 0, '#fff', { seg: 10 }); for (const e of [-1, 1]) b.cyl(0, .09, f ? .24 : .17, e * .12, 1.82, 0, '#fff', { seg: 5, rz: -e * .2 }); if (f) b.cyl(.035, .12, .22, 0, 1.6, .22, '#fff', { seg: 7, rx: Math.PI / 2, mid: 1 }); }); P(1, c4, () => { b.sph(f ? .035 : .028, 0, f ? 1.61 : 1.63, f ? .34 : .21, '#1a1512', { seg: 5 }); if (!f) for (const e of [-1, 1]) for (const y of [0, .04]) b.bar([e * .04, 1.61 + y * .5, .2], [e * .2, 1.6 + y, .2], .006, '#f4f0e8', { seg: 3 }); for (const e of [-.085, .085]) {
      b.sph(.032, e, 1.71, .175, f ? '#1a1512' : '#d8c84a', { seg: 5 });
      if (!f) b.sph(.012, e, 1.71, .204, '#23201d', { seg: 4, sy: 1.65 });
      if (fine) b.sph(.009, e + .006, 1.721, .206, '#fff', { seg: 4, glow: .24 });
    } }); P(19, 3, () => { b.bar([0, .8, -.12], [.1, .6, -.42], f ? .08 : .04, '#fff', { seg: 6 }); if (f) b.sph(.12, .14, .62, -.5, '#fff', { sz: 1.5, seg: 7 }); }); }
  if (hat === 'frog') { P(1, 3, () => { b.sph(.23, 0, 1.63, .02, '#fff', { seg: 10, sy: .8, sx: 1.15 }); for (const e of [-1, 1]) b.sph(.085, e * .13, 1.8, .06, '#fff', { seg: 7 }); }); P(1, c4, () => { for (const e of [-1, 1]) { b.sph(.05, e * .13, 1.82, .115, '#f6e27a', { seg: 6 }); b.sph(.024, e * .13, 1.82, .16, '#14100e', { seg: 5 }); } b.box(.26, .014, .02, 0, 1.58, .235, '#2a3a1c'); }); }
  if (hat === 'owl') { P(1, 3, () => { b.sph(.24, 0, 1.66, 0, '#fff', { seg: 10 }); for (const e of [-1, 1]) b.cyl(0, .06, .16, e * .14, 1.82, .02, '#fff', { seg: 4, rz: -e * .4 }); }); P(1, c4, () => { for (const e of [-1, 1]) { b.cyl(.09, .09, .02, e * .09, 1.68, .205, '#f6ecd4', { seg: 12, rx: Math.PI / 2, mid: 1 }); b.sph(.045, e * .09, 1.68, .22, '#e8a02a', { seg: 6 }); b.sph(.024, e * .09, 1.68, .255, '#14100e', { seg: 5 }); } b.cyl(0, .035, .1, 0, 1.58, .24, '#d8a03a', { seg: 4, rx: 2.4 }); }); }
  if (hat === 'drake') {
    P(1, 3, () => {
      b.sph(.21, 0, 1.68, -.02, '#fff', { seg: 9 });
      b.box(.2, .14, .3, 0, 1.56, .2, '#fff');
    });
    P(1, c4, () => {
      for (const e of [-1, 1]) {
        b.cyl(0, .05, .24, e * .1, 1.765, -.08, '#f0e4c4', { seg: 5, rx: -.5 });
        b.sph(.036, e * .1, 1.75, .15, '#f8d84a', { seg: 5 });
        b.sph(.018, e * .1, 1.75, .182, '#31211c', { seg: 5, sy: 1.25 });
        b.sph(.018, e * .05, 1.68, .35, '#2a1a14', { seg: 4 });
      }
      b.box(.203, .007, .112, 0, 1.605, .298, '#733826');
      for (let i = 0; i < 3; i++) b.cyl(0, .05, .12, 0, 1.835 - i * .112, -.131 - i * .05, '#e8a03a', { seg: 4, rx: -.92 - .38 * i });
    });
    P(13, 3, () => b.bar([0, 1.24, -.06], [0, 1.24, -.263], .068, '#fff'));
    P(19, 3, () => {
      b.bar([0, .8, -.12], [.05, .3, -.6], .09, '#fff', { seg: 6 });
      b.sph(.088, .05, .3, -.6, '#fff', { seg: 6 });
      b.bar([.05, .3, -.6], [0, .2, -.95], .05, '#fff', { seg: 5 });
    });
    P(20, 3, () => { for (const e of [-1, 1]) {
      b.sph(.32, e * .32, 1.3, -.26, '#fff', { seg: 6, sy: .9, sz: .08, rz: e * .4 });
      b.bar([e * .036, 1.24, -.26], [e * .154, 1.23, -.26], .03, '#fff', { seg: 4 });
    } });
    if (fine) P(20, c4, () => { for (const e of [-1, 1]) {
      for (const h of [1.12, 1.33, 1.49]) b.bar([e * .09, 1.18, -.242], [e * .51, h, -.24], .011, '#bd8b54', { seg: 4 });
    } });
  }
  if (hat === 'cell') { P(1, 3, () => { b.sph(.36, 0, 1.6, -.02, '#fff', { seg: 12, sz: .5 }); }); P(1, c4, () => { for (const e of [-.1, .1]) { b.sph(.05, e, 1.66, .15, '#fbfaf5', { seg: 6 }); b.sph(.024, e, 1.66, .195, '#14100e', { seg: 5 }); } b.box(.12, .02, .02, 0, 1.53, .165, '#6a1a1a'); }); }
  if (hat === 'galea' || hat === 'legion') P(1, c4, () => { b.box(.035, .112, .3, 0, 1.765, -.02, hat === 'galea' ? '#c1332b' : '#b3241f'); });
  if (hat === 'helm') P(1, c4, () => { b.box(.17, .018, .02, 0, 1.63, .125, '#17181a'); b.box(.02, .16, .02, 0, 1.52, .127, '#c9a24a'); });
  if (hat === 'nemes') P(1, c4, () => { b.box(.2, .03, .02, 0, 1.68, .115, '#d8a83a', { metal: .6 }); });
  if (hat === 'elf') P(1, c4, () => { b.cyl(.128, .13, .045, 0, 1.655, -.01, '#f6f4ee', { seg: 9 }); b.sph(.048, .06, 1.97, -.14, '#f6f4ee', { seg: 6 }); });
  if (hat === 'pill') P(1, c4, () => b.sph(.017, 0, 1.737, .092, '#e2b34c', { seg: 6, metal: .8 }));
  if (hat === 'cranial') P(1, c4, () => { b.box(.17, .055, .03, 0, 1.655, .098, '#23262b'); });
  if (hat === 'fedora') P(1, c4, () => b.cyl(.117, .117, .028, 0, 1.705, 0, '#20222a', { seg: 9 }));
  if (hat === 'straw' || hat === 'top') P(1, c4, () => b.cyl(.113, .113, .03, 0, 1.7, 0, '#20222a', { seg: 9 }));
  b.q = 0;
  jacket(b, P, hat, extra, design);
  if (beast) creature(b, P, hat, fine);
  P(0, c4, () => {
    if (extra === 'santa') { b.sph(.165, 0, 1.08, .045, '#c1202c', { seg: 9 }); b.box(.07, .44, .03, 0, .98, .2, '#f6f4ee', { rx: -.05 }); b.cyl(.2, .2, .05, 0, .97, .02, '#1b1b1d', { seg: 10, sz: .9 }); b.box(.09, .07, .03, 0, .96, .205, '#e6b84a', { metal: .7 }); b.sph(.1, 0, 1.5, .06, '#f6f4ee', { seg: 7, sy: 1.25 }); }
    if (extra === 'scarf') b.cyl(.09, .11, .08, 0, 1.42, 0, '#b0412f', { seg: 7 });
  });
  if (extra === 'pack') P(0, 3, () => { b.box(.28, .38, .16, 0, 1.0, -.19, '#fff'); });
  sleeves(b, P, hat, extra, design);
  legs(b, P, extra, design);
  if (robe && extra === 'cord') {
    P(0, c4, () => b.cyl(.17, .17, .035, 0, .95, 0, '#e6dcc0', { seg: 10, sz: .76 }));
    P(8, c4, () => b.box(.025, .4, .02, .07, .52, .165, '#e6dcc0'));
  }
  if (tun && extra !== 'mail') P(0, c4, () => b.cyl(.174, .174, .04, 0, .94, 0, '#4a2f1d', { seg: 10, sz: .75 }));
  // Part 11 follows the forearm, 13 rides on the torso, 14 stays on the floor, 17 pivots at the wrist.
  const hx = w ? .175 : .215;
  if (tool === 'spoon') P(11, c4, () => {
    b.bar([hx - .009,.886,.005],[hx - .02,.757,.019],.005,'#a8b5bd',{ seg: 5, metal: .85 });
    b.sph(.017,hx - .02,.745,.02,'#c7d0d5',{seg:fine?9:5,sy:1.55,sz:.37,metal:.85});
  });
  if (tool === 'shovel') P(13, c4, () => { b.bar([-.18, 1.16, .3], [.1, .5, .92], .018, '#a07a48'); b.box(.26, .03, .32, .14, .4, 1.04, '#8a9196', { rx: .5, metal: .8 }); b.rock(.09, .14, .47, 1.04, '#121214'); });
  if (tool === 'tray') P(13, c4, () => { b.cyl(.24, .24, .02, .02, 1.12, .42, '#c9d0d2', { seg: 10, metal: .8 }); b.cyl(.04, .03, .12, -.06, 1.14, .42, '#d6e6ea', { seg: 5 }); b.sph(.07, .1, 1.17, .4, '#f5f2ea', { seg: 6 }); b.cyl(.04, .03, .06, .02, 1.14, .52, '#fff', { seg: 5 }); });
  if (tool === 'broom') P(13, c4, () => { b.bar([-.12, 1.3, .25], [.16, .1, .75], .016, '#a07a48'); b.box(.34, .09, .1, .16, .0, .76, '#c9a55a'); });
  if (tool === 'violin' || tool === 'cello') stringInstrument(b, P, fine, tool === 'cello' ? CELLO : VIOLIN);
  if (tool === 'oilcan') P(11, c4, () => { b.cyl(.03, .07, .1, hx, .72, .02, '#c0713f', { seg: 6, metal: .8 }); b.bar([hx, .8, .02], [hx, .84, .2], .01, '#c0713f'); });
  if (tool === 'book') P(13, c4, () => {
    for (const s of [-1, 1]) {
      b.box(.153, .014, .2, s * .073, 1.086, .298, '#724533', { rz: -s * .2, rx: -.5 });
      if (fine) for (let i = -2; i <= 2; i++) b.box(i === 2 ? .066 : .1, .003, .005, s * .07, 1.117 + .012 * i, .29 + .022 * i, '#967f69', { rz: -s * .2, rx: -.5 });
    }
     b.box(.14, .015, .19, -.07, 1.1, .3, '#fbf6e6', { rz: .2, rx: -.5 }); b.box(.14, .015, .19, .07, 1.1, .3, '#fbf6e6', { rz: -.2, rx: -.5 }); });
  if (tool === 'cane') P(17, c4, () => b.bar([hx, .88, .03], [hx, .02, .06], .013, '#2a1c14'));
  if (tool === 'parasol') P(13, c4, () => { b.bar([.18, 1.0, .1], [.2, 2.0, .02], .011, '#6b4a2a'); b.cyl(.02, .5, .2, .2, 1.9, .02, '#f3e4c8', { seg: 9, open: 1 }); });
  if (tool === 'glass') P(17, c4, () => b.cyl(.03, .02, .11, hx, .82, .05, '#e6c86a', { seg: 5 }));
  if (tool === 'racket') P(11, c4, () => { b.bar([hx, .86, 0], [hx, .56, .12], .012, '#8a4a1c'); b.tor(.11, .012, hx, .46, .16, '#8a4a1c', { seg: 9, ry: Math.PI / 2 }); });
  if (tool === 'bag') P(17, c4, () => { b.box(.12, .3, .44, hx, .5, 0, '#6d3f22'); b.box(.13, .03, .45, hx, .6, 0, '#33231a'); });
  if (tool === 'mailbag') P(13, c4, () => { b.sph(.24, .1, 1.45, -.24, '#e4d8ba', { seg: 7, sy: 1.3 }); });
  if (tool === 'glasses') P(1, c4, () => {
    b.box(.09, .018, .035, 0, 1.618, .184, '#403b36');
    for (const s of [-.04, .04]) {
      b.cyl(.034, .022, .14, s, 1.625, .17, '#17181a', { seg: 8, rx: Math.PI / 2, mid: 1 });
      b.rod(.028, .005, s, 1.625, .241, 'z', '#537b89', { seg: 8, metal: .65 });
      if (fine) b.rod(.035, .01, s, 1.625, .233, 'z', '#b99553', { seg: 8, metal: .5 });
    }
  });
  if (tool === 'wrench') P(11, c4, () => { b.bar([hx, .86, 0], [hx, .86, .38], .016, '#9aa2a6', { metal: .9 }); b.box(.05, .08, .07, hx, .82, .4, '#9aa2a6', { metal: .9 }); });
  if (tool === 'barrow') P(14, c4, () => {
    b.box(.52, .3, .66, 0, .38, .85, '#4a4f52');
    for (let i = 0; i < 5; i++) b.rock(.15, -.14 + (i % 3) * .14, .72 + (i % 2) * .06, .65 + i * .09, '#141416');
    b.tor(.17, .032, 0, .202, 1.22, '#2f3336', { seg: fine ? 16 : 9, ry: Math.PI / 2 });
    b.rod(.028, .21, 0, .202, 1.22, 'x', '#80888c', { metal: .58 });
    for (let i = 0; i < 4; i++) {
      const dy = .158 * Math.sin(i * Math.PI / 4), dz = .158 * Math.cos(i * Math.PI / 4);
      b.bar([0, .202 - dy, 1.22 - dz], [0, .202 + dy, 1.22 + dz], .009, '#676f74', { seg: 4, metal: .45 });
    }
    for (const s of [-1, 1]) {
      b.bar([s * .2, .4, .6], [s * .21, .84, .1], .02, '#7a5a34');
      b.bar([s * .2, .4, .6], [s * .08, .202, 1.22], .019, '#634328');
      b.bar([s * .15, .41, 1.07], [s * .08, .202, 1.22], .013, '#4a4f52');
    }
  });
  if (tool === 'trolley') P(14, c4, () => {
    b.box(.5, .04, .75, 0, .8, .7, '#7a4e2c'); b.box(.5, .04, .75, 0, .35, .7, '#7a4e2c');
    b.rod(.019, .5, 0, .84, .36, 'x', '#cfa24a', { metal: .7 });
    for (const s of [-.23, .23]) for (const q of [.36, 1.04]) {
      b.box(.03, .79, .03, s, .056, q, '#cfa24a', { metal: .6 });
      b.rod(.056, .038, s, .056, q, 'x', '#343039', { seg: fine ? 10 : 6 });
      if (fine) b.rod(.024, .044, s, .056, q, 'x', '#cfa24a', { metal: .7 });
    }
    for (let i = 0; i < 5; i++) b.sph(.06, -.15 + (i % 3) * .15, .88, .5 + i * .1, ['#d86a5a', '#e9d8a6', '#c08a4a'][i % 3], { seg: 5 });
  });
  if (tool === 'bucket') P(14, c4, () => { b.cyl(.14, .11, .24, .4, 0, .3, '#8a9196', { seg: 8, metal: .6 }); b.box(.22, .08, .12, -.05, .02, .62, '#c9a55a'); });
  if (tool === 'pan') P(17, c4, () => { b.cyl(.13, .1, .06, hx, .82, .24, '#c0713f', { seg: 8, metal: .8 }); b.bar([hx, .86, .02], [hx, .86, .14], .013, '#33231a'); });
  if (tool === 'letter') P(13, c4, () => { b.box(.15, .1, .02, -.05, 1.12, .32, '#fbf6e6', { rx: -.7 }); });
  if (tool === 'towel') P(13, c4, () => b.box(.34, .1, .2, 0, 1.06, .3, '#fbf9f2'));
  if (tool === 'ball') P(14, c4, () => b.sph(.13, .1, .13, .6, '#c23b34', { seg: 8 }));
  if (tool === 'hoop') P(14, c4, () => b.tor(.32, .015, .28, .34, .2, '#c98d45', { seg: 16, ry: Math.PI / 2 }));
  if (tool === 'pipe') P(1, c4, () => { b.bar([.03, 1.57, .1], [.06, 1.54, .2], .01, '#33231a'); b.cyl(.02, .015, .04, .06, 1.54, .2, '#5d2c1b', { seg: 5 }); });
  if (tool === 'accordion') {
    P(24, c4, () => {
      b.box(.34, .24, .16, 0, 1.02, .2, '#8f2b26');
      for (let i = -6; i <= 6; i++) b.box(.009, .246, .17, i * .023, 1.017, .2, '#521e1b');
    });
    P(23, c4, () => {
      for (const s of [-1, 1]) b.box(.069, .26, .176, .18 * s, 1.01, .2, '#1c1d1f');
      for (let i = 0; i < 10; i++) {
        b.box(.052, .02, .012, .18, 1.027 + i * .023, .294, '#ede8d6');
        if (i % 7 !== 2 && i % 7 !== 6) b.box(.028, .009, .014, .166, 1.044 + i * .023, .303, '#282421');
        if (fine) b.sph(.006, -.18, 1.037 + i * .023, .29, '#ede8d6', { seg: 4 });
      }
    });
  }
  if (tool === 'suitcase') P(14, c4, () => {
    for (const x of [.21, .47]) {
      b.cyl(.034, .034, .045, x, .034, -.18, '#242126', { seg: 7, rz: Math.PI / 2, mid: 1 });
      b.box(.022, .52, .23, x, .06, -.18, '#612833');
    }
     b.box(.36, .52, .22, .34, .06, -.18, '#7d2f38'); b.box(.02, .33, .02, .24, .58, -.18, '#3a3d42'); b.box(.02, .33, .02, .44, .58, -.18, '#3a3d42'); b.box(.22, .023, .025, .34, .9, -.18, '#3a3d42'); });
  if (tool === 'case') P(17, c4, () => {
    b.box(.09, .3, .4, hx, .5, 0, '#4a2f1d');
    b.box(.095, .014, .406, hx, .693, 0, '#372318');
    for (const z of [-.137, .137]) b.box(.103, .052, .032, hx, .67, z, '#d3a25d', { metal: .65 });
  });
  if (tool === 'case' || tool === 'bag') P(17, c4, () => {
    for (const z of [-.073, .073]) b.box(.02, .066, .018, hx, .795, z, '#3a2920');
    b.box(.021, .018, .162, hx, .85, 0, '#372318');
  });
  if (tool === 'mobile') P(17, c4, () => b.box(.07, .015, .14, hx, .82, .04, '#1b1d22')); if (tool === 'mobile') P(17, c4, () => b.box(.055, .017, .12, hx, .82, .04, '#a8d8f0', { glow: .8 }));
  if (tool === 'laptop') P(13, c4, () => {
    if (fine) for (let i = 0; i < 5; i++) b.box(.263, .004, .018, 0, 1.06, .313 + i * .027, '#3f454b');
     b.box(.32, .02, .22, 0, 1.04, .36, '#9aa0a6'); b.box(.32, .21, .015, 0, 1.05, .47, '#9aa0a6', { rx: .2 }); b.box(.29, .18, .017, 0, 1.065, .462, '#bcd9ea', { rx: .2, glow: .7 }); });
  if (tool === 'wands') for (const [q, s] of [[10, -1], [11, 1]]) P(q, c4, () => b.bar([s * .215, .86, 0], [s * .215, .5, .04], .022, '#ffb020', { glow: 1.6 }));
  if (tool === 'camera') P(13, c4, () => {
    b.box(.148, .02, .08, 0, 1.257, .17, '#847565', { metal: .55 });
    b.rod(.029, .008, 0, 1.22, .262, 'z', '#344a57', { seg: 8, metal: .5 });
    b.box(.035, .016, .027, -.04, 1.274, .175, '#403b36');
     b.box(.15, .1, .08, 0, 1.17, .17, '#2a2420'); b.cyl(.035, .035, .06, 0, 1.22, .23, '#8a8f94', { seg: 8, rx: Math.PI / 2, mid: 1, metal: .8 }); });
  if (tool === 'paper') P(13, c4, () => { b.box(.46, .34, .01, 0, 1.12, .34, '#ece8da', { rx: -.35 }); b.box(.36, .05, .012, 0, 1.38, .25, '#3a3a3a', { rx: -.35 }); });
  if (tool === 'headset') P(1, c4, () => { b.tor(.115, .012, 0, 1.63, 0, '#1c1e22', { seg: 10, arc: Math.PI }); for (const s of [-1, 1]) b.cyl(.04, .04, .035, s * .115, 1.61, 0, '#1c1e22', { seg: 7, rz: Math.PI / 2, mid: 1 }); });
  if (tool === 'shell') P(13, c4, () => { b.rod(.075, .62, 0, 1.12, .3, 'x', '#c89a3c', { metal: .8, seg: 8 }); b.cyl(.0, .075, .2, .41, 1.12, .3, '#7a8288', { rz: -Math.PI / 2, mid: 1, seg: 8, metal: .6 }); });
  if (tool === 'chock') P(14, c4, () => { for (const s of [-1, 1]) b.box(.34, .16, .12, s * .42, .3, .1, '#e6b81f'); });
  if (tool === 'hose') P(14, c4, () => { b.bar([.1, .95, .35], [.3, .05, .9], .035, '#23262b'); b.bar([.3, .05, .9], [1.3, .05, 1.2], .035, '#23262b'); });
  if (tool === 'spear') P(17, c4, () => { b.bar([hx, .05, .05], [hx, 2.35, .05], .016, '#7a5a34'); b.cyl(0, .04, .22, hx, 2.33, .05, '#b9c0c4', { seg: 4, metal: .8 }); });
  if (tool === 'halberd') P(17, c4, () => { b.bar([hx, .05, .05], [hx, 2.3, .05], .017, '#5d4226'); b.box(.02, .26, .2, hx, 1.95, .14, '#b9c0c4', { metal: .8 }); b.cyl(0, .03, .22, hx, 2.3, .05, '#b9c0c4', { seg: 4, metal: .8 }); });
  if (tool === 'sword' || tool === 'gladius') P(11, c4, () => { const L = tool === 'sword' ? .8 : .5; b.box(.03, .03, .15, hx, .85, .0, '#c9a24a'); b.box(.045, .012, L, hx, .86, .08 + L / 2, '#cfd6da', { metal: .9 }); });
  if (tool === 'gladius' || tool === 'shield') P(10, c4, () => { b.box(.04, .72, .46, -hx - .09, .55, .06, tool === 'shield' ? '#2f4f8f' : '#a8322a'); b.sph(.07, -hx - .12, .92, .06, '#d8a83a', { seg: 7, metal: .7 }); b.box(.045, .04, .46, -hx - .091, .9, .06, '#e6c33a'); });
  if (tool === 'trident') P(17, c4, () => { b.bar([hx, .1, .05], [hx, 1.95, .05], .016, '#7a5a34'); for (const d of [-.09, 0, .09]) b.bar([hx + d, 1.95, .05], [hx + d, 2.2, .05], .01, '#cfd6da', { metal: .8 }); b.box(.2, .02, .02, hx, 1.94, .05, '#cfd6da', { metal: .8 }); });
  if (tool === 'bow') P(10, c4, () => { b.tor(.55, .014, -hx, .86, -.3, '#7a5a34', { seg: 14, arc: 2.2, rz: 0, ry: Math.PI / 2, rx: 0 }); });
  if (tool === 'mallet') P(11, c4, () => { b.bar([hx, .86, -.02], [hx, .86, .3], .016, '#a07a48'); b.cyl(.05, .05, .15, hx, .86, .32, '#8a6a42', { seg: 7, mid: 1 }); });
  if (tool === 'basket') P(13, c4, () => { b.cyl(.2, .14, .2, 0, 1.0, .33, '#b08a4c', { seg: 9 }); for (let i = 0; i < 6; i++) b.sph(.065, Math.cos(i) * .1, 1.2, .33 + Math.sin(i) * .1, ['#c1332b', '#e0b24a', '#6f8f3a'][i % 3], { seg: 5 }); });
  if (tool === 'load') P(13, c4, () => { b.cyl(.2, .15, .22, .02, 1.72, 0, '#a5804a', { seg: 9 }); b.sph(.17, .02, 1.92, 0, '#8d7a5a', { seg: 7, sy: .5 }); });
  if (tool === 'jar') P(13, c4, () => { b.sph(.14, .16, 1.6, -.04, '#b8693a', { seg: 8, sy: 1.35 }); b.cyl(.05, .045, .12, .16, 1.76, -.04, '#b8693a', { seg: 7 }); });
  if (tool === 'rope') P(13, c4, () => { b.bar([.1, 1.08, .34], [.14, .95, 1.7], .02, '#c9b284'); b.bar([.1, 1.08, .34], [.18, 1.0, -.7], .02, '#c9b284'); });
  if (tool === 'torch') P(11, c4, () => { b.bar([hx, .8, .02], [hx, 1.12, .1], .018, '#5d4226'); b.sph(.055, hx, 1.2, .12, '#ffb04a', { seg: 6, sy: 1.6, glow: 2.4 }); });
  if (tool === 'horn') P(13, c4, () => { b.tor(.3, .022, .12, 1.7, .1, '#d8a83a', { seg: 14, arc: 4.6, ry: Math.PI / 2, metal: .8 }); b.cyl(.1, .03, .18, .12, 2.0, .2, '#d8a83a', { seg: 9, rx: 1.4, metal: .8 }); });
  if (tool === 'trumpet') P(13, c4, () => {
    for (let i = 0; i < 3; i++) {
      b.cyl(.014, .014, .122, 0, 1.504 + .005 * i, .302 + .039 * i, '#c49741', { seg: 6, metal: .65 });
      b.cyl(.017, .017, .009, 0, 1.629 + .005 * i, .302 + .039 * i, '#f7e5b3', { seg: 6, metal: .55 });
    }
    b.bar([0, 1.514, .286], [0, 1.574, .796], .013, '#e1ae4e', { metal: .65 });
    b.bar([0, 1.574, .796], [0, 1.645, .824], .013, '#e1ae4e', { metal: .65 });
     b.bar([0, 1.56, .12], [0, 1.66, .95], .016, '#d8a83a', { metal: .8 }); b.cyl(.09, .02, .16, 0, 1.67, 1.0, '#d8a83a', { seg: 9, rx: 1.45, mid: 1, metal: .8 }); });
  if (tool === 'musket') P(13, c4, () => { b.bar([-.16, 1.0, .2], [.22, 1.5, .42], .02, '#5d3a20'); b.bar([.0, 1.22, .3], [.4, 1.74, .55], .013, '#3a3d42', { metal: .8 }); });
  if (tool === 'fan') P(13, c4, () => { b.bar([.05, 1.0, .3], [.05, 2.5, .5], .016, '#7a5a34'); b.cyl(.34, .34, .02, .05, 2.65, .52, '#e6dcc0', { seg: 10, rx: Math.PI / 2 - .1, mid: 1 }); });
  if (tool === 'yoke') P(13, c4, () => { b.bar([-.62, 1.46, -.02], [.62, 1.46, -.02], .022, '#7a5a34'); for (const s of [-1, 1]) { b.bar([s * .58, 1.46, -.02], [s * .58, .8, -.02], .006, '#33231a'); b.cyl(.13, .1, .24, s * .58, .56, -.02, '#8a6a42', { seg: 9 }); } });
  if (tool === 'pick') P(11, c4, () => { b.bar([hx, .86, -.05], [hx, .86, .62], .016, '#a07a48'); b.box(.03, .42, .05, hx, .65, .6, '#7d868a', { metal: .7 }); });
  if (tool === 'flag') P(17, c4, () => { b.bar([hx, .2, .05], [hx, 2.9, .05], .016, '#7a5a34'); b.box(.02, .5, .75, hx, 2.35, -.35, '#c1332b'); });
  if (tool === 'quill') P(13, c4, () => { b.box(.24, .015, .3, 0, 1.08, .32, '#f3e9cf', { rx: -.35 }); b.bar([.09, 1.12, .3], [.16, 1.3, .24], .008, '#fff'); });
  if (tool === 'lamp') P(17, c4, () => { b.tor(.05, .007, hx, .8, .03, '#3a3d42', { seg: 8, ts: 3 }); b.cyl(.05, .055, .03, hx, .72, .03, '#3a3d42', { seg: 7 }); b.cyl(.04, .04, .1, hx, .62, .03, '#ffe2a0', { seg: 7, glow: 2.2 }); b.cyl(.055, .055, .03, hx, .59, .03, '#b8862c', { seg: 7, metal: .7 }); });
  if (tool === 'mug') P(17, c4, () => { b.cyl(.038, .034, .085, hx, .82, .06, '#e8e4da', { seg: 8 }); b.cyl(.033, .033, .004, hx, .902, .06, '#5a3a22', { seg: 8 }); b.tor(.024, .006, hx, .865, .105, '#e8e4da', { seg: 7, ts: 3, ry: Math.PI / 2 }); });
  if (tool === 'brush') P(11, c4, () => { b.bar([hx, .86, -.04], [hx, .86, .17], .013, '#a07a48'); b.box(.1, .03, .06, hx, .845, .19, '#8a9196', { metal: .6 }); b.box(.095, .03, .1, hx, .845, .26, '#d8c9a0'); });
  if (tool === 'mop') P(13, c4, () => { b.bar([-.12, 1.35, .22], [.16, .12, .72], .015, '#a07a48'); for (let i = 0; i < 6; i++) b.bar([.16, .14, .72], [.16 + Math.cos(i * 1.05) * .15, .015, .72 + Math.sin(i * 1.05) * .13], .024, '#e4dfd0'); });
  if (tool === 'balloon') P(17, c4, () => { b.bar([hx, .86, .03], [hx + .06, 1.95, .05], .004, '#e8e4da'); b.sph(.17, hx + .06, 2.14, .05, ['#d8302a', '#2f7fd0', '#f0b82a'][hat.length % 3], { seg: 9, sy: 1.2 }); });
  if (tool === 'sack') P(13, c4, () => { b.sph(.2, .1, 1.42, -.22, '#a5804a', { seg: 8, sy: 1.25 }); b.cyl(.05, .09, .1, .14, 1.62, -.16, '#8d6c3c', { seg: 6 }); });
  if (tool === 'staff') P(17, c4, () => { b.bar([hx, .02, .05], [hx, 1.72, .05], .016, '#6b4a2a'); b.sph(.03, hx, 1.74, .05, '#8a6a42', { seg: 6 }); });
  if (tool === 'poles') for (const [q, d] of [[10, -1], [11, 1]]) P(q, c4, () => { b.bar([d * hx, .9, .04], [d * (hx + .05), .02, -.12], .009, '#3a3d42'); b.tor(.045, .007, d * (hx + .045), .1, -.105, '#d8302a', { seg: 8, ts: 3, rx: Math.PI / 2 }); });
  if (tool === 'hammer') P(11, c4, () => { b.bar([hx, .86, -.03], [hx, .86, .24], .013, '#a07a48'); b.box(.04, .13, .045, hx, .8, .25, '#6d767b', { metal: .8 }); });
  if (tool === 'trowel') P(11, c4, () => { b.bar([hx, .86, -.02], [hx, .86, .1], .014, '#a07a48'); b.box(.09, .008, .17, hx, .85, .19, '#b9c0c4', { metal: .8 }); });
  if (tool === 'clipboard') P(13, c4, () => { b.box(.21, .015, .29, -.02, 1.09, .32, '#8a5a30', { rx: -.5 }); b.box(.18, .017, .24, -.02, 1.095, .325, '#fbf6e6', { rx: -.5 }); b.box(.07, .025, .03, -.02, 1.16, .43, '#9aa2a6', { rx: -.5, metal: .7 }); });
  if (tool === 'saw') P(11, c4, () => { b.box(.03, .1, .1, hx, .81, .03, '#8a5a30'); b.box(.006, .09, .42, hx, .81, .28, '#cfd6da', { metal: .8 }); });
  if (tool === 'net') P(11, c4, () => { b.bar([hx, .7, -.1], [hx, 1.35, .75], .012, '#a07a48'); b.tor(.15, .01, hx, 1.47, .9, '#8a9196', { seg: 11, ts: 3, rx: -.7 }); b.cyl(.14, .02, .26, hx, 1.2, .95, '#e8e4da', { seg: 8, open: 1 }); });
  if (tool === 'crate') P(13, c4, () => { b.box(.42, .27, .3, 0, .96, .34, '#b98d55'); b.box(.43, .035, .31, 0, 1.0, .34, '#9a7240'); b.box(.43, .035, .31, 0, 1.15, .34, '#9a7240'); });
  if (tool === 'dogs') P(14, c4, () => { for (const [x, z, c] of [[.5, .7, '#6d4a2a'], [.15, 1.0, '#e9e2d2']]) { b.box(.13, .15, .38, x, .2, z, c); b.box(.11, .13, .15, x, .34, z + .24, c); for (const q of [-.13, .13]) b.box(.12, .22, .04, x, 0, z + q, c); b.bar([x, .4, z + .15], [.2, .88, .15], .006, '#33231a'); } });
  if (!extra && ['none', 'bun', 'long', 'bob', 'flat', 'fedora', 'straw'].includes(hat) && !robe) for (let i = 0; i < b.x.length / 2; i++) if (b.x[i * 2 + 1] === 0) b.m[i * 3 + 2] += 1 - b.m[i * 3 + 2] % 2;
  return b.geo();
}
// the same person seen from far away: simple silhouettes, same costume colours, same movements
function figureLow(body, hat) {
  return silhouette(new B(), body, hat, BEAST.has(hat));
}

// ---- pose shader ----
const HEAD = /* glsl */`
attribute vec2 aP; attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; attribute vec4 iMotion; attribute vec3 iC0; attribute vec3 iC1; attribute vec3 iC2; attribute vec3 iC3; attribute vec3 iC4;
attribute vec3 aM;
vec2 rot2(vec2 q,float a){float c=cos(a),s=sin(a);return vec2(q.x*c+q.y*s,-q.x*s+q.y*c);} // (y,z), + swings a hanging limb forward
void joint(inout vec3 p,inout vec3 n,vec2 piv,float a){vec2 q=rot2(p.yz-piv,a);p.yz=q+piv;n.yz=rot2(n.yz,a);}
void yawR(inout vec3 p,float a){float c=cos(a),s=sin(a);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}
float liftY(float t,float ph,float T){float k=fract(t/T+ph);k=k<.5?k*2.:2.-2.*k;return smoothstep(0.,1.,clamp(k*1.5-.25,0.,1.));}
// The planted foot travels backwards at route speed. Solve a two-link leg
// toward this ankle, unrolling the toe only during the return swing.
void walkLeg(inout vec3 p,inout vec3 n,float part,float gait,float moving,float dy,float pivot){
  bool right=part==5.||part==7.||part==16.;
  float u=fract(gait+(right?.5:0.));
  float swing=max(0.,2.*u-1.),up=sin(3.141593*swing)*moving;
  float z=iMotion.y*(.25-u+smoothstep(0.,1.,swing))*moving;
  float stepAround=right?max(0.,pivot):max(0.,-pivot);
  z+=.051*stepAround;
  float pitch=up*(swing-.62)*1.25;
  float height=.87+dy-.11*up*up-.14*abs(pitch)-.063*stepAround;
  float knee=acos(clamp((height*height+z*z-.45*.45-.42*.42)/(.9*.42),-1.,1.));
  float hip=atan(z,height)+knee*.48;
  if(part>=15.)joint(p,n,vec2(.06,0.),knee-hip+pitch);
  if(part>=6.)joint(p,n,vec2(.48,0.),-knee);
  joint(p,n,vec2(.93,0.),hip);
}
// Four beats delimit a movement: anticipate, arrive, hold and return.
float phrase(float t,vec4 beats){
  return smoothstep(beats.x,beats.y,t)-smoothstep(beats.z,beats.w,t);
}
// Frames from a downward rest axis. A soft pole below and outside the ribs
// keeps the elbow away from the torso as the hand crosses the chest.
mat3 limbFrame(vec3 axis){
  vec3 down=normalize(axis);
  vec3 front=normalize(vec3(.00001,down.z,-down.y));
  return mat3(cross(front,down),-down,front);
}
void reachArm(inout vec3 p,inout vec3 n,float part,float side,float hx,vec3 goal,float wristPitch){
  vec3 root=vec3(hx,1.42,0.),d=goal-root;
  float span=max(.0001,length(d));
  vec3 axis=d/span;
  d=axis*min(.558,span);
  float high=smoothstep(1.364,1.625,goal.y)*(1.-smoothstep(.162,.359,abs(goal.x)));
  vec3 pole=vec3(side*(.46+1.67*high),-1.,-.53+1.23*high);
  vec3 outward=normalize(pole-axis*dot(axis,pole)+vec3(.0001,0.,0.));
  vec3 elbow=.5*d+outward*sqrt(max(0.,.0784-.25*dot(d,d)));
  if(wristPitch>0.&&part==11.&&position.y<.89){
    joint(p,n,vec2(.86,0.),wristPitch);
    p+=root+d-vec3(hx,.86,0.);
  }else if(part==10.||part==11.){
    mat3 fore=limbFrame(d-elbow);
    p=fore*(p-vec3(hx,1.14,0.))+root+elbow;n=fore*n;
  }else{
    mat3 arm=limbFrame(elbow);
    p=arm*(p-root)+root;n=arm*n;
  }
}
// Translate a fixed contact back to shoulder space. Used for tools whose
// working end stays planted on the deck while the worker moves around it.
vec3 toTorso(vec3 q,vec2 weight,float dy,float bend,float twist,float roll){
  q-=vec3(weight.x,.93+dy,weight.y);
  q.xy=rot2(q.xy,-roll);yawR(q,-twist);
  q.yz=rot2(q.yz,bend);
  q.y+=.93;return q;
}
// A stance has a small stagger, locked soles and a pelvis free to shift.
void plantLeg(inout vec3 p,inout vec3 n,float part,float dy,float offset){
  float height=.87+dy;
  float knee=acos(clamp((height*height+offset*offset-.45*.45-.42*.42)/(.9*.42),-1.,1.));
  float hip=atan(offset,height)+.482*knee;
  if(part>=15.)joint(p,n,vec2(.06,0.),knee-hip);
  if(part>=6.)joint(p,n,vec2(.48,0.),-knee);
  joint(p,n,vec2(.93,0.),hip);
}
void poseP(inout vec3 p,inout vec3 n){
  // iMotion = turn interval, stride, cycles per leg of the route, grip.
  // A quarter in the last component selects the narrower shoulder pivots.
  float act=iC.x,part=aP.x,t=uTime,ph=iC.y*6.2831853,v=.85+.3*iC.w;
  float grip=floor(iMotion.w),s1=sin(t*1.3*v+ph),breath=sin(t*1.67*v+ph);
  float glance=sin(t*.54*v+ph*2.)+.36*sin(t*1.17*v+ph);
  float hL=0.,hR=0.,kL=0.,kR=0.,sL=-.08,sR=-.08,eL=.22,eR=.22;
  float bend=.015+.009*breath,nod=.036*s1,turn=.29*glance,dy=0.,out_=.055,twist=.04*s1,flat_=0.;
  float roll=0.,yaw=iA.w,moving=0.,gait=0.,sw=0.;
  vec3 pos=iA.xyz;
  bool mv=act==1.||act==6.||act==15.;
  bool seated=act==2.||act==5.||act==17.||act==19.||act==22.;
  bool al=part==2.||part==10.,ar=part==3.||part==11.||part==17.;
  float side=al?-1.:1.,hand=fract(iC.w*7.13)<.5?-1.:1.;
  float hx=fract(iMotion.w)>.1?.175:.215;
  float style=(mv||act==7.||grip==21.)?0.:iMotion.y;
  float clock=t*(style==1.?.125:(.84+.32*iC.w)*.125)+(style==1.?iMotion.z:iC.y);
  float u=fract(clock),variation=fract(floor(clock)*.618034+iC.w);
  float energy=.78+.22*variation;
  float speaking=0.,brow=0.,smile=.3,wristPitch=0.,propTilt=0.;
  float leading=0.,stagger=0.,pivot=0.;
  vec3 goal=vec3(0.);
  vec2 weight=vec2(0.);
  bool freeHand=grip==0.||grip==29.;
  bool planted=act==0.||act==3.||act==4.||act==14.||act==16.||act==20.;
  if(planted){
    stagger=.045*hand;
    weight.x=.034*sin(t*.71*v+ph)+.016*s1;
    dy=-.012-.006*breath;
    roll=-weight.x*.57;
  }
  if(seated){
    hL=1.5;hR=1.5;kL=1.52;kR=1.48;dy=-.42;
    sL=.19;sR=.19;eL=.86;eR=.86+.06*s1;
    bend-=.075*iC.w;roll=.025*glance;out_=-.07;
  }
  if(act==0.||act==2.||act==16.){
    // Gaze leads the hands. The second gesture is shorter and changes in
    // amplitude on each phrase. A partner's clock is exactly half a beat off.
    float settle=phrase(u,vec4(.02,.18,.61,.89));
    float echo=phrase(u,vec4(.65,.75,.81,.95));
    vec3 rest=seated?vec3(side*.16,1.091,.275):vec3(side*.25,.887,.052);
    goal=rest;
    if(style==1.){
      float talking=phrase(u,vec4(.04,.14,.4,.49));
      float listen=phrase(u,vec4(.52,.61,.88,.97));
      float explain=phrase(u,vec4(.075,.2,.29,.45))*energy;
      float reply=phrase(u,vec4(.23,.32,.38,.48))*(.45+.45*variation);
      float reach=side==hand?explain:reply;
      goal=mix(rest,vec3(side*(.23+.082*s1),1.37+.079*s1,.412),reach);
      float agree=phrase(u,vec4(.59,.65,.66,.72))+.7*phrase(u,vec4(.72,.76,.77,.82));
      twist=.4*iMotion.x+.12*hand*(explain-reply);
      turn=.56*iMotion.x-.055*glance;
      bend=.024+.145*listen+.058*reply;
      nod=.043*s1-.211*agree+.057*talking;
      roll=.063*hand*(talking-listen);
      if(!seated)weight+=vec2(.044*hand*(talking-listen),.037*listen);
      speaking=talking;brow=reply+.39*listen;smile=.62+.35*agree;
    }else if(style==2.){
      float gather=phrase(u,vec4(.02,.128,.145,.22));
      float open=phrase(u,vec4(.126,.315,.476,.676));
      float arc=phrase(u,vec4(.18,.266,.512,.637));
      float unwind=phrase(u,vec4(.61,.71,.76,.93));
      goal=mix(rest,vec3(side*.3,1.115,.28),gather+unwind);
      goal=mix(goal,vec3(side*(.351+.079*breath),1.885,.13),open);
      goal.z+=.15*(arc-open);
      bend=.116*gather-.155*open+.096*unwind;
      roll+=.126*hand*arc;turn*=1.-.78*open;nod=.26*open-.139*gather;
      dy-=.048*gather+.026*unwind;weight.x-=.06*arc*hand;
      brow=.5*open;
    }else if(style==3.){
      float check=phrase(u,vec4(.055,.21,.462,.622));
      float smoothCuff=phrase(u,vec4(.159,.3,.331,.535));
      float slide=.075*energy*sin(2.*ph+13.*t)*smoothCuff;
      goal=mix(rest,side==hand?vec3(-hand*.08,1.224+slide,.312):vec3(-hand*.115,1.24,.343),side==hand?smoothCuff:check);
      turn=-.39*hand*check+.22*glance*echo;nod=-.402*check+.095*echo;
      twist=-.207*hand*check;weight.x+=.04*hand*check;bend=.076*check;
    }else if(style==4.||style==5.||style==6.){
      float high=phrase(u,vec4(.083,.225,.53,.675));
      float scan=phrase(u,vec4(.266,.464,.68,.886));
      float indicate=style==6.?1.:0.;
      float salute=style==4.?1.:0.;
      float sideLook=hand*(.32-.76*scan+.28*echo)*(1.-salute);
      vec3 raised=indicate>.5?vec3(hand*.314,1.576+.086*scan,.505):vec3(hand*.153,1.596,.132);
      if(side==hand)goal=mix(rest,raised,high);
      twist=.43*sideLook+.07*salute;turn=.58*sideLook;
      nod=.112*high-.146*salute*scan+.09*echo;roll+=.053*hand*high;
      bend=.078*indicate*high;weight.y+=.048*indicate*high;brow=.78*high;
    }else if(style==7.){
      float think=phrase(u,vec4(.084,.264,.571,.789));
      if(side==hand)goal=mix(rest,vec3(hand*.089,1.449,.134),think);
      bend=.274*think-.14*echo;turn=.134*glance-.107*hand*think;
      roll=.096*hand*think;nod=-.142*think+.173*echo;
      kR-=.145*think;kL+=.131*think;
    }else if(style==8.){
      float crossArms=side==hand?phrase(u,vec4(.16,.3,.589,.721)):phrase(u,vec4(.069,.201,.725,.873));
      goal=mix(rest,vec3(-side*.147,side==hand?1.29:1.196,side==hand?.186:.159),crossArms);
      bend=-.085*settle+.138*echo;twist=.26*hand*settle-.135*echo;
      nod=-.116*echo;turn+=.215*hand*settle;
      if(!seated)weight.x-=.076*hand*settle;
    }else if(style==9.){
      float rise=phrase(u,vec4(.19,.28,.326,.426));
      float brace=phrase(u,vec4(.055,.196,.396,.532));
      float recline=phrase(u,vec4(.46,.621,.844,.984));
      goal=mix(rest,vec3(side*.219,.995,.108),brace);
      dy+=.056*rise;bend=.329*brace-.169*recline;roll=-.086*hand*rise;
      turn=.51*hand*recline;twist=.169*hand*recline;nod=-.189*brace;
      kL+=.147*brace-.24*recline;kR+=.125*brace;
    }else{
      goal=vec3(0.);
      turn+=.243*hand*settle;twist=.103*glance;
    }
  }
  // Mirror travel() in the CPU picker. Do not orient stationary extras from
  // a zero length direction. Ease through the turn in the stopped interval.
  if(mv||act==7.){
    vec3 d=iB.xyz-iA.xyz;
    float q=fract(t/iB.w+iC.y),leg=1.-abs(2.*q-1.),edge=min(leg,1.-leg);
    float h=iMotion.x,run=max(0.,edge-h);
    float dist=(run<h?.5*run*run/h:run-.5*h)/(1.-3.*h);
    float e=leg>.5?1.-dist:dist;
    pos=mix(iA.xyz,iB.xyz,e);
    float face=.5+(q>=.5?.5:-.5)*smoothstep(0.,h,edge);
    if(iMotion.z>0.){
      yaw=atan(d.x,d.z)+face*(iC.w>.5?3.141593:-3.141593);
      moving=smoothstep(h,2.*h,edge);
      pivot=sin(6.2831853*face);
      leading=(iC.w>.5?1.:-1.)*(leg>.5?1.:-1.)*(1.-smoothstep(.0,1.52*h,edge));
    }
    gait=(q<.5?e:2.-e)*iMotion.z+iC.y;
  }
  if(mv){
    sw=cos(gait*6.2831853)*moving;
    float shift=sin(gait*6.2831853)*moving;
    float pace=clamp(iMotion.y-.7,.0,.68);
    dy=-.009*moving-.036*iMotion.y*iMotion.y*sw*sw;
    weight.x=-.044*shift-.052*pivot;
    float swing=.22+.24*pace;
    sL-=swing*sw;sR+=swing*sw;
    eL+=.168*(moving-sw);eR+=.168*(moving+sw);
    twist=-.144*sw+.21*leading;turn=.19*glance+.39*leading;
    bend+=(.026+.068*pace)*moving;
    roll=.049*shift;
    if(act==6.){sL=.29;sR=.29;eL=1.1;eR=1.1;out_=-.03;twist*=.35;}
    if(act==15.){sL=.25;sR=.25;eL=.72;eR=.72;bend=.18;twist*=.2;}
  }
  if(act==5.){
    // Prepare a spoonful, lift, take a bite, return to the plate, chew
    // and look up. Only one hand approaches the mouth.
    float scoop=phrase(u,vec4(.022,.148,.208,.313));
    float bite=phrase(u,vec4(.208,.404,.483,.664));
    float chew=phrase(u,vec4(.464,.559,.722,.817));
    float glanceUp=phrase(u,vec4(.63,.746,.839,.976));
    vec3 plate=vec3(.179,1.259,.316);
    vec3 mouth=vec3(.021,1.433,.202);
    if(fract(iMotion.w*4.)>.1)mouth.yz+=vec2(.01,.019);
    if(ar){
      goal=mix(mix(plate,vec3(.052,1.317,.356),scoop),mouth,bite);
      wristPitch=.84-.388*scoop+2.754*bite;
    }else goal=vec3(-.2,1.188+.04*glanceUp,.317);
    nod=-.24*scoop-.083*bite+.091*glanceUp;
    bend=.107+.116*scoop+.057*bite-.158*glanceUp;
    turn=hand*(.224+.469*variation)*glanceUp-.107*scoop;
    twist=-.084*scoop+.141*hand*glanceUp;roll=.052*hand*glanceUp;
    speaking=.51*chew+.95*bite;brow=.66*glanceUp;smile=.25+.63*glanceUp;
  }
  if(act==17.){float stepY=t*4.+ph;dy=.085*sin(stepY);bend=.12*sin(stepY+1.);sL=1.;sR=1.;eL=.35;eR=.35;}
  if(act==22.||act==19.){
    float beat=t*v,activeKeys=act==19.?1.:phrase(u,vec4(.02,.086,.546,.65))+.8*phrase(u,vec4(.776,.832,.934,.999));
    float l=activeKeys*sin(beat*10.+ph),r=activeKeys*sin(beat*13.+ph+2.);
    sL=.56+.07*l;sR=.56+.07*r;eL=.84+.04*l;eR=.84+.04*r;
    bend=.09+.023*s1;nod=-.12-.13*activeKeys+.05*s1;turn*=.29;out_=-.16;
    if(act==19.){twist+=.13*glance;roll=.07*s1;}
    if(act==22.&&(grip==0.||grip==29.)){
      float verify=phrase(u,vec4(.484,.599,.753,.862));
      float listen=phrase(u,vec4(.521,.662,.749,.832));
      goal=vec3(side*(.115+.043*activeKeys*sin(beat*3.+side)),1.146+.027*(al?l:r),.395);
      if(side==hand)goal=mix(goal,grip==29.?vec3(hand*.153,1.612,.032):vec3(hand*.264,1.222,.457),listen);
      bend=.183*activeKeys-.062*verify;roll=.072*hand*verify;turn=.245*hand*verify+.063*glance;
      nod=.076*verify-.243*activeKeys;twist=.117*hand*verify;brow=.713*verify;
      speaking=grip==29.?listen:0.;
    }
  }
  if(act==3.||grip==13.){
    float dig=fract(u*2.),scoop=phrase(dig,vec4(.014,.194,.273,.51));
    float throwLoad=phrase(dig,vec4(.358,.56,.64,.894));
    float check=phrase(dig,vec4(.631,.733,.77,.937));
    bend=.072+.106*scoop-.136*throwLoad;
    twist=-.719+.978*throwLoad;turn=.302*throwLoad-.201*scoop;nod=-.29*scoop+.081*check;
    stagger=.172;dy=-.049-.06*scoop;
    weight=vec2(.085*throwLoad-.05*scoop,.117*scoop-.067*throwLoad);
    sL=.72+.35*throwLoad;sR=.45+.45*throwLoad;eL=.35;eR=.85-.4*throwLoad;
  }
  if(act==4.){
    float reach=phrase(u,vec4(.02,.165,.265,.37));
    float move=phrase(u,vec4(.173,.297,.549,.681));
    float put=phrase(u,vec4(.33,.465,.511,.643));
    float check=phrase(u,vec4(.607,.743,.821,.973));
    float cycle=sin(t*3.4*v+ph);
    float effort=reach+put;
    vec3 ready=vec3(side*.192,1.064,.275);
    goal=ready;stagger=.113*hand;
    weight=vec2(hand*.082*(put-reach),.058*effort);
    bend=.074+.225*effort+.154*check;nod=-.167-.128*effort;
    turn=hand*(.19*put-.256*reach+.29*check);
    dy-=.057*effort;twist=.238*hand*(put-reach);
    if(style==10.){
      // Take from one side, lift together, set down and re-check.
      goal.x+=hand*(.225*put-.242*reach+.09*check);
      goal.y+=.264*move-.183*put+.103*check;
      goal.z+=.158*effort+.068*move;
      nod+=.126*move;roll=.084*hand*(put-reach);
    }else if(style==11.){
      float change=phrase(u,vec4(.214,.373,.416,.537));
      float high=phrase(u,vec4(.39,.536,.655,.791));
      float tap=side==hand?change+high:reach+.66*check;
      goal=mix(ready,vec3(side*(.171+.081*cycle),1.37+.245*high,.423+.052*cycle),min(1.,tap));
      turn=hand*(.365*high-.264*reach);
      nod=.235*high-.193*reach;bend=.041+.128*change;twist=-.171*hand*high+.123*reach;
      weight.x+=.052*high*hand;brow=.5*check;
    }else if(style==12.){
      float inspect=phrase(u,vec4(.113,.31,.61,.774));
      goal=mix(ready,vec3(side*.079,1.314+.04*cycle,.319),inspect);
      goal.x+=side==hand?.061*check:0.;
      bend=.062+.216*inspect;nod=-.416*inspect+.089*check;
      turn=.186*hand*(check-inspect);brow=.73*check;
      if(side==hand)goal=mix(goal,vec3(hand*.061,1.446,.166),check);
    }else if(grip==11.){
      // Two quick strikes, measure, then a slower finishing stroke.
      float k=fract(u*4.);
      float intensity=1.-.763*phrase(u,vec4(.448,.511,.705,.766));
      float lift=phrase(k,vec4(.014,.443,.542,.78))*intensity;
      float strike=phrase(k,vec4(.61,.787,.81,.986))*intensity;
      sR=.146+.63*lift;eR=.395+1.23*lift;
      sL=.271;eL=1.044;bend=.237-.253*lift+.163*strike;
      twist=.193-.362*lift;dy=-.041-.068*strike;weight=vec2(.056*strike,.088*strike-.069*lift);
      nod=-.192-.106*strike;turn=.159;roll=.065*strike;
    }else if(grip==14.||grip==30.||grip==31.){
      float drive=phrase(u,vec4(.061,.144,.49,.597))+.67*phrase(u,vec4(.639,.72,.794,.93));
      float stroke=drive*sin(t*4.86*v+ph);
      bool push=grip!=14.;
      sR=(push?.341:.464)+(push?.19:.075)*stroke;
      eR=(push?.054:.447)+(push?.112:.347)*stroke;
      sL=.417;eL=.797+.172*drive;
      twist=.153*stroke;weight.y+=.072*stroke;
      bend=.237+.088*drive+.063*stroke;turn=.168-.104*drive;nod=-.164-.16*drive;
    }else{
      sL=.41+.14*cycle;sR=.53+.22*cycle;eL=.82;eR=.93+.21*cycle;
    }
  }
  if(act==7.){
    flat_=1.;float k=t*2.6*v+ph;
    sL=k;sR=k+3.141593;eL=.5+.3*sin(k);eR=1.-eL;
    hL=.19*sin(t*8.*v+ph);hR=-hL;kL=.16+hL*.65;kR=.16-hL*.65;
    nod=.45;turn=.72*sin(k);twist=.21*sin(k);
  }
  if(act==8.){
    float settle=phrase(u,vec4(.051,.253,.66,.959));
    flat_=-1.;sL=.035;sR=.07;eL=.16;eR=.16+.5*iC.w;
    turn=.34*sin(ph*9.)+.179*settle*hand;nod=0.;twist=0.;bend=.018*breath;
    if(side==hand&&freeHand)goal=mix(vec3(side*.23,.893,.018),vec3(side*.062,1.088,.177),settle);
    kL=.159*settle;hL=.081*settle;
  }
  if(act==9.){float w=t*4.2+ph;yaw+=t*.8+ph;pos.xz+=.35*vec2(cos(t*.8+ph),sin(t*.8+ph));hL=.35*sin(w);hR=-hL;kL=.5*max(0.,sin(w));kR=.5*max(0.,-sin(w));sL=1.1;sR=1.1;eL=.5;eR=.5;dy=.05*abs(sin(w));out_=.35;}
  if(act==10.){sL=1.35;eL=.75;sR=.95+.12*sin(t*3.6*v+ph);eR=1.35+.4*sin(t*3.6*v+ph);twist=.08*s1;nod=-.12;turn=-.25;}
  if(act==11.){float k=sin(t*2.+ph);hL=1.3+.3*k;hR=hL;kL=1.1+.9*k;kR=kL;dy=-.66;bend=.35*k;sL=1.1+.3*k;sR=sL;eL=.6-.5*k;eR=eL;pos+=vec3(sin(yaw),0.,cos(yaw))*(-.18+.18*k);}
  if(act==12.){float k=liftY(t,iC.y,iB.w);pos=mix(iA.xyz,iB.xyz,k);float w=k*length(iB.xyz-iA.xyz)*6.;sL=2.1+.5*sin(w);sR=2.1-.5*sin(w);eL=.5;eR=.5;hL=.6-.5*sin(w);hR=.6+.5*sin(w);kL=1.1-.6*sin(w);kR=1.1+.6*sin(w);}
  if(act==13.){
    // Kneel on the padded knees, toes down behind. The working palm sweeps
    // a patch of floor while the other hand braces, then both rise to rest.
    float rest=phrase(u,vec4(.47,.586,.681,.763));
    float sweep=sin(t*4.68*v+ph)*(1.-rest);
    hL=.218;hR=.218;kL=2.002;kR=2.002;dy=-.415;
    bend=1.393+.051*sweep-.548*rest;
    twist=.102*sweep;turn=.154*glance;nod=.286+.23*rest;
    if(freeHand||grip==31.){
      freeHand=true;
      vec3 palm=al?vec3(-.226,.086,.477):vec3(.195+.073*s1,grip==31.?.157:.089,.504+.158*sweep);
      palm.y+=.339*rest;palm.z-=.057*rest;
      goal=toTorso(palm,vec2(0.),dy,bend,twist,0.);
      wristPitch=bend-(grip==31.?.429:.09)+.25*rest;
    }else{
      bend=.78-.256*rest;sL=.9;eL=.1;sR=1.1+.35*sweep;eR=.25-.2*sweep;
    }
  }
  if(act==14.){
    float raise=phrase(u,vec4(.037,.184,.517,.703));
    float answer=phrase(u,vec4(.681,.77,.841,.982));
    float flutter=sin(t*8.15*v+ph);
    float wave=energy*raise+.64*answer;
    goal=mix(vec3(side*.239,.884,.075),vec3(side*(.297+.173*flutter),1.795+.056*s1,.151),side==hand?wave:.274*answer);
    sR+=2.43*raise;eR+=raise*(.37+.2*s1);
    roll=.125*hand*raise;turn+=.11*raise;
    weight.x-=hand*.068*raise;nod=.173*answer-.083*raise;smile=.95;brow=.78*raise;
  }
  if(act==18.){pos=mix(iA.xyz,iB.xyz,liftY(t,iC.y,iB.w));}
  if(act==23.){pos=mix(iA.xyz,iB.xyz,fract(t/iB.w+iC.y));sR=.75;eR=.5;}
  if(act==24.){hL=.55+.1*s1;hR=.35-.1*s1;kL=.8;kR=.6-.1*s1;sL=.9+.2*s1;sR=1.-.2*sin(t*.9+ph);eL=.7;eR=.8;out_=.22;pos+=.07*vec3(sin(t*.37+ph),1.3*sin(t*.51+ph*2.),sin(t*.29+ph));}
  if(act==20.){
    float pull=fract(u*3.),strain=phrase(pull,vec4(.177,.488,.57,.86));
    float grab=phrase(pull,vec4(.012,.139,.264,.478));
    float front=side==hand?1.-strain:strain;
    goal=vec3(side*.121,1.125+.127*strain,.161+.292*front);
    bend=.318+.135*grab-.413*strain;
    turn=.112*hand*grab;nod=-.19*grab+.105*strain;
    weight=vec2(hand*(strain-.5)*.136,.072*grab-.12*strain);
    stagger=.178*hand;dy=-.061-.068*grab;
    twist=hand*(.183-.368*strain);sL=.85+.3*strain;sR=.95-.3*strain;eL=.4;eR=.4;
  }
  if(act==21.){float w=t*1.1*v+ph;pos.xz+=vec2(sin(w)*1.6,cos(w*1.37)*1.1);yaw+=.7*sin(w*1.1);float h=pow(max(0.,sin(t*2.3+ph)),6.);sR=.6+1.7*h;eR=.7;hL=.4*sin(t*6.+ph);hR=-hL;kL=.4;kR=.4;bend=.2;dy=-.04+.05*h;}
  // Match hand positions to objects authored in torso space. Targets are
  // wrist centres. The elbow flexes before the shoulder rotates into place.
  vec3 target=vec3(0.);
  if(grip==1.||grip==2.||grip==3.||grip==23.){
    target=vec3(.196,1.083,.315);
    if(grip==2.){
      float read=phrase(u,vec4(.045,.15,.652,.789));
      float trace=phrase(u,vec4(.284,.42,.497,.58));
      vec3 lift=vec3(0.,.142*read,.032*read);
      if(part==13.)p+=lift;
      target=vec3(.134,1.11,.302)+lift;
      if(ar){target.x-=.132*trace;target.y+=.058*trace;}
      nod=-.167-.279*read+.035*s1;turn=.285*hand*(1.-read)+.071*sin(8.*u*6.2831853);
      twist*=.43;brow=.51*trace;
    }
    if(grip==3.){
      target=vec3(.172,1.091,.39);bend*=.13;roll*=.16;
      float level=dy*.65;
      target.y-=level;if(part==13.)p.y-=level;
    }
    if(grip==23.&&act==4.){
      float swipe=sin(t*3.91*v+ph)*phrase(u,vec4(.023,.132,.649,.78));
      vec3 scrub=vec3(.195*swipe,-.061,.053*swipe);
      if(part==13.)p+=scrub;
      target=vec3(side*.119,1.144,.308)+scrub;
      twist=.182*swipe;weight.x=.056*swipe;bend=.235;nod=-.23;
    }
    twist*=.5;
  }else if(grip==4.){
    float read=phrase(u,vec4(.03,.176,.546,.678));
    float tap=phrase(u,vec4(.213,.348,.439,.534));
    if(ar)target=vec3(.097,1.139+.221*read,.294);
    if(al)target=mix(vec3(-.212,.901,.051),vec3(.073,1.374,.332+.014*sin(t*14.)),tap);
    nod=mix(nod,-.39,read);turn=mix(turn,.17,read);
  }else if(grip==5.||grip==15.){
    sR=-.12+.115*sw;eR=.22;
  }else if(grip==6.){
    if(ar)target=vec3(.303-weight.x,.903-dy,-.18-weight.y);
    twist=0.;roll=0.;bend=0.;
  }else if(grip==7.||grip==8.){
    if(ar||grip==7.)target=grip==7.?vec3(.2,1.798,.046):vec3(.286,1.59,.015);
    turn*=.37;nod*=.26;twist*=.4;bend*=.22;
  }else if(grip==9.||grip==10.){
    float raise=grip==10.?1.:phrase(u,vec4(.14,.293,.578,.72));
    if(part==13.)p.yz+=vec2(.367*raise,.052*raise);
    target=grip==10.?vec3(.078,1.608,.186):vec3(.095,1.208+.367*raise,.177+.052*raise);
    nod=mix(-.27,0.,raise);twist=.32*glance;turn=.045*glance;
    brow=.48*raise;
  }else if(grip==12.){
    // Pivot through a pair of overlapping sweeps. The brush stays on the
    // floor while the hands follow two actual points on its handle.
    float brush=sin(t*2.7*v+ph)*(.59+.41*phrase(u,vec4(.012,.108,.586,.82)));
    float yawBrush=.551*brush;
    vec3 offset=vec3(.043*brush,.01,.042*s1);
    twist=.231*brush;bend=.108+.065*s1;roll=.047*brush;
    weight.x=.085*brush;dy=-.056;nod=-.271;
    vec3 contact=al?vec3(-.091,1.168,.301):vec3(-.053,1.021,.358);
    yawR(contact,yawBrush);
    target=toTorso(contact+offset,weight,dy,bend,twist,roll);
    if(part==13.){yawR(p,yawBrush);yawR(n,yawBrush);p+=offset;part=14.;}
  }else if(grip==13.){
    target=al?vec3(-.173,1.15,.282):vec3(-.104,.997,.375);
  }else if(grip==16.&&ar){
    float sip=phrase(u,vec4(.206,.392,.512,.707));
    target=mix(vec3(.207,1.095+.025*s1,.31),vec3(.017,1.491,.115),sip);
    propTilt=.57*sip;
  }else if(grip==24.&&ar){
    float toss=phrase(fract(u*4.),vec4(.125,.356,.418,.769))*energy;
    target=vec3(.164,1.084+.139*toss,.282+.086*toss);
    propTilt=-.093+.426*toss;
  }else if(grip==25.||grip==26.){
    vec3 bar=grip==25.?vec3(side*.229,.843,.36):vec3(side*.206,.837,.114);
    bend=grip==25.?.393:.361;twist=0.;roll*=.38;dy-=.017;
    target=toTorso(bar,weight,dy,bend,twist,roll);
  }else if(grip==27.){
    float handOver=sin(18.849556*u+(al?0.:3.141593));
    vec3 pull=vec3(.195,1.069,al?.306+.102*handOver:.438+.099*handOver);
    if(part==13.){p.x+=.097;part=14.;}
    target=toTorso(pull,weight,dy,bend,twist,roll);
  }
  if(grip==16.){
    float sip=phrase(u,vec4(.206,.392,.512,.707));
    nod=mix(nod,.073,sip);turn*=1.-sip;
  }
  if(grip==17.||grip==18.){
    bool cello=grip==18.;
    float beat=t*3.62*v+ph,stroke=sin(beat+.31*sin(beat*.5));
    float stop=.029*sin(beat*.7)+.008*sin(beat*4.3);
    vec3 travelBow=cello?${glVec(CELLO.bow)}*(.282+.142*stroke):${glVec(VIOLIN.bow)}*(.335+.121*stroke);
    if(part==21.||part==22.){p+=travelBow;part=cello?14.:13.;}
    vec3 bridge=cello?${glVec(CELLO.contact)}:${glVec(VIOLIN.contact)};
    vec3 finger=cello?${glVec(CELLO.stop)}:${glVec(VIOLIN.stop)};
    vec3 axis=cello?${glVec(CELLO.neck)}:${glVec(VIOLIN.neck)};
    target=al?finger+axis*stop:bridge+travelBow;
    turn=-.23+.065*s1;nod=-.19+.048*sin(beat*.5);
    if(cello){
      // Keep the endpin on the floor, open the knees around the lower bout,
      // and bring the wrist targets back into the leaning player's frame.
      twist=0.;roll=0.;bend=.216+.03*s1;
      target.y-=dy;target.yz=rot2(target.yz-vec2(.93,0.),bend)+vec2(.93,0.);
    }else{
      twist=.105*s1;roll=.046*sin(beat*.5);bend=.029+.018*stroke;
    }
  }else if(grip==19.){
    float expand=.035*sin(t*3.*v+ph);
    target=vec3(.204+expand,1.15,.22);
    if(part==23.){p.x+=expand*sign(p.x);part=13.;}
    if(part==24.){p.x*=1.+expand/.17;part=13.;}
    turn*=.36;nod=-.16+.06*s1;
  }else if(grip==20.){
    target=al?vec3(-.052,1.574,.426):vec3(.057,1.565,.348);
    nod=.014;turn=0.;twist=.12*s1;
  }else if(grip==21.||grip==22.){
    float beat=t*v,play=sin(beat*(al?9.:13.)+ph);
    if(grip==21.){
      // A seated pianist faces a fixed instrument. iMotion.xyz contains
      // the keyboard centre in the player's root frame instead of a stride.
      target=iMotion.xyz+vec3((al?-1.:1.)*(.175+.079*sin(beat*1.35+ph+(al?0.:1.8))),.026-dy+.009*play,-.071);
      bend=.107+.028*s1;twist=0.;roll=0.;
      target.yz=rot2(target.yz-vec2(.93,0.),bend)+vec2(.93,0.);
    }else{
      target=vec3(.09,1.081+.008*play,.268);nod=-.31+.054*s1;turn*=.28;
    }
  }else if(act==19.&&grip==0.){
    float beat=t*v,play=sin(beat*(al?9.:13.)+ph);
    target=vec3(.155+.072*sin(beat*1.3+ph+(al?0.:1.8)),1.294+.022*play,.458);
    twist=.046*glance;roll=.022*s1;
  }
  if((act==2.||act==5.)&&((part>=4.&&part<=9.)||part==15.||part==16.)){
    // A seat shift changes the thigh angle while the feet remain planted.
    float ankleL=hL-kL,ankleR=hR-kR;
    hL=acos(clamp((.87+dy-.42*cos(ankleL))/.45,-1.,1.));kL=hL-ankleL;
    hR=acos(clamp((.87+dy-.42*cos(ankleR))/.45,-1.,1.));kR=hR-ankleR;
  }
  if(mv){
    if((part>=4.&&part<=7.)||part==15.||part==16.)walkLeg(p,n,part,gait,moving,dy,pivot);
    if(part==8.||part==9.){
      float hem=clamp(1.-p.y/.93,0.,1.);
      p.x+=.028*hem*sw;p.y-=dy*hem;
      p.z+=.04*hem*sin(gait*6.2831853)*moving;
    }
  }else if(planted){
    if((part>=4.&&part<=7.)||part==15.||part==16.){
      bool right=part==5.||part==7.||part==16.;
      plantLeg(p,n,part,dy,(right?stagger:-stagger)-weight.y);
    }
    if(part==8.||part==9.)p.y-=dy*clamp(1.-p.y/.93,0.,1.);
  }else{
    if(part==15.||part==16.){
      if(act==7.)joint(p,n,vec2(.068,0.),-1.08);
      if(act==13.)joint(p,n,vec2(.06,0.),.213);
      if(seated&&act!=17.)joint(p,n,vec2(.06,0.),part==15.?kL-hL:kR-hR);
      part-=9.;
    }
    if(part==6.)joint(p,n,vec2(.48,0.),-kL); if(part==7.)joint(p,n,vec2(.48,0.),-kR);
    if(part==4.||part==6.)joint(p,n,vec2(.93,0.),hL); if(part==5.||part==7.)joint(p,n,vec2(.93,0.),hR);
    float hA=(hL+hR)*.5,kA=(kL+kR)*.5;
    if(act==9.){hA=0.;kA=0.;if(part==9.)p.z+=.05*hL*(1.-p.y*2.);}
    if(part==9.)joint(p,n,vec2(.48,0.),-kA); if(part==8.||part==9.)joint(p,n,vec2(.93,0.),hA);
    if(act==13.&&(part==8.||part==9.))p.y=max(p.y,.009-dy);
  }
  if(grip==18.&&part>=4.&&part<=7.){
    float legs=clamp((.93-position.y)/.45,0.,1.);
    p.x+=sign(position.x)*.209*legs;p.z-=.086*legs;
  }
  if((al||ar)&&freeHand&&goal.y>0.){
    reachArm(p,n,part,side,side*hx,goal,wristPitch);
  }else if(al||ar){
    float shoulder=al?sL:sR,elbow=al?eL:eR;
    float spread=side*out_*.56;
    if(target.y>0.){
      vec2 reach=vec2(1.42-target.y,target.z);
      elbow=2.*acos(clamp(length(reach)/.56,.31,1.));
      shoulder=atan(reach.y,reach.x)-.5*elbow;
      spread=(al&&grip!=21.&&grip!=12.&&grip!=23.&&grip!=27.&&grip!=4.?-abs(target.x):target.x)-side*hx;
    }else if(ar&&(grip==5.||grip==15.))spread=.083;
    if((grip==21.||grip==22.)&&(part==10.||part==11.)&&position.y<.89){
      p.x-=side*hx;yawR(p,-side*1.57);yawR(n,-side*1.57);p.x+=side*hx;
      float press=.5+.5*sin(t*12.*v+ph+position.z*134.);
      p.z-=.011*press*(1.-smoothstep(.76,.828,position.y));
      joint(p,n,vec2(.86,0.),1.586+(grip==21.?bend:0.)-shoulder-elbow);
    }
    if(part==17.){
      joint(p,n,vec2(.86,0.),bend-shoulder-elbow+(grip==4.?.71:propTilt));
      part=11.;p.x+=spread;
    }else p.x+=spread*clamp((1.42-position.y)/.56,0.,1.);
    if(part==10.||part==11.)joint(p,n,vec2(1.14,0.),elbow);
    joint(p,n,vec2(1.42,0.),shoulder);
  }
  // Wings hinge at the back. Tails rotate about their base at the hips.
  if(part==18.){
    float wing=.47*sin(t*18.*v+ph)*sign(position.x);
    vec2 root=vec2(0.,1.26);p.xy=rot2(p.xy-root,wing)+root;n.xy=rot2(n.xy,wing);part=13.;
  }else if(part==19.){
    float wag=.41*sin(t*3.25*v+ph);
    p.z+=.12;yawR(p,wag);yawR(n,wag);p.z-=.12;part=13.;
  }else if(part==20.){
    float flap=.38*sin(t*3.55*v+ph)*sign(position.x);
    p.z+=.26;yawR(p,flap);yawR(n,flap);p.z-=.26;part=13.;
  }
  if(part==25.){
    p.y+=(.005*brow+.0014*s1)*(fract(iMotion.w*4.)>.1?1.17:1.);part=1.;
  }else if(part==26.){
    float talk=speaking*(.48+.52*sin(16.7*t*v+ph));
    p.y+=(.004*smile*min(1.,abs(position.x)*40.)-.004*talk)*(fract(iMotion.w*4.)>.1?1.17:1.);
    p.y+=clamp(position.y-1.562,-.006,.006)*.78*talk;
    part=1.;
  }
  if(part==12.){
    float blink=act==8.?0.:smoothstep(.005,.033,abs(fract(t*.27*v+iC.y)-.5));
    float eye=fract(iMotion.w*4.)>.1?1.64976:1.628;
    p.y=eye+(p.y-eye)*mix(.09,1.,blink);
    p.x+=.0022*glance*blink;part=1.;
  }
  if(part==1.){
    yawR(p,turn);yawR(n,turn);joint(p,n,vec2(1.5,0.),nod);
  }
  if(part<4.||part==10.||part==11.||part==13.){
    p.y+=.0055*breath*smoothstep(.94,1.35,p.y);
    joint(p,n,vec2(.93,0.),-bend);yawR(p,twist);yawR(n,twist);
    p.xy=rot2(p.xy-vec2(0.,.93),roll)+vec2(0.,.93);n.xy=rot2(n.xy,roll);
  }
  if(part!=14.){
    p.y+=dy;
    if(mv||planted){
      bool support=(part>=4.&&part<=9.)||part==15.||part==16.;
      p.x+=weight.x*(support?smoothstep(.094,.93,position.y):1.);
      p.z+=weight.y;
    }
  }
  if(flat_>.5){p=vec3(p.x,-p.z*1.,p.y-1.);n=vec3(n.x,-n.z,n.y);}      // swimming, face down
  if(flat_<-.5){p=vec3(p.x,p.z,-p.y+.9);n=vec3(n.x,n.z,-n.y);}        // lying on the back
  if(act==24.){float r=iC.w*6.2831853+.12*s1,c=cos(r),q=sin(r);vec2 w=vec2(p.x,p.y-.95);p.xy=vec2(w.x*c-w.y*q,w.x*q+w.y*c)+vec2(0.,.95);n.xy=vec2(n.x*c-n.y*q,n.x*q+n.y*c);}
  p*=iC.z;yawR(p,yaw);yawR(n,yaw);p+=pos;
  // Remove a whole foreground figure when the portrait plane would cut through it.
  bool foreground=false;
  if(uPortraitDepth>0.){
    vec3 centre=pos+vec3(0.,sheerF(pos)+(abs(flat_)>.5?.14:.88)*iC.z,0.);
    foreground=-(viewMatrix*vec4(centre,1.)).z<uPortraitDepth;
  }
  if(foreground||cutAway(pos+vec3(0.,.15,-.05)))p=vec3(0.,-999.,0.);
}`;

export const portraitDepth = { value: 0 };
const matMan = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), {
  id: 'man', interior: 1, noclip: 1, cap: false, side: THREE.FrontSide, metal: 0,
  vHead: 'uniform float uPortraitDepth;\n' + HEAD + 'varying vec3 vRp;varying vec4 vCl;',
  vNormal: `vec3 objectNormal=vec3(normal); vec3 pp=position;
    bool child=fract(iMotion.w*4.)>.1;
    if(aP.x==1.||aP.x==12.||aP.x==25.||aP.x==26.){
      // Vary jaw width, cheek fullness and profile with the original instance seed.
      float chin=1.-smoothstep(1.51,1.61,position.y);
      pp.x*=1.+.085*(iC.w-.5)+.12*chin*(fract(iC.w*11.3)-.5);
      pp.z*=1.+.074*(fract(iC.w*8.15)-.5);
    }
    if(child&&(aP.x==1.||aP.x==12.||aP.x==25.||aP.x==26.)){
      vec3 anchor=vec3(0.,1.5,0.);
      pp=anchor+(pp-anchor)*1.17;
    }
    poseP(pp,objectNormal);
    { float s=floor(aP.y+.5); vColor=color*(s<.5?iC0:s<1.5?iC1:s<2.5?iC2:s<3.5?iC3:s<4.5?vec3(1.):iC4); }`,
  vBegin: 'vec3 transformed=pp;',
  // Only bit zero of aM.z belongs to the outfit. The kit packs other data above it.
  vPost: 'vMt=vec3(aM.x,aM.y,0.);vRp=position;vCl=vec4(aP.y,mod(aM.z,2.),iC.w,child?2.:step(.1,fract(iMotion.w)));',
  fHead: `varying vec3 vRp;varying vec4 vCl;
    float hm(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float nm(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(hm(i),hm(i+vec2(1.,0.)),f.x),mix(hm(i+vec2(0.,1.)),hm(i+vec2(1.,1.)),f.x),f.y);}`,
  // cloth: soft creases and a weave; some plain clothes are striped, checked or spotted
  fColor: `{
    vec3 fw3=fwidth(vRp);
    float fw=max(max(fw3.y,fw3.x),fw3.z),kp=1.-smoothstep(.007,.033,fw);
    if(vCl.x<1.5&&kp>0.){
      float cr=nm(vec2(vRp.x*13.+vRp.z*9.,vRp.y*21.+vCl.z*40.));
      diffuseColor.rgb*=1.+(cr-.5)*.24*kp;
      if(fw<.005){
        float along=vRp.x*480.+vRp.z*370.;
        diffuseColor.rgb*=1.+.08*(1.-smoothstep(.001,.005,fw))*sin(along)*sin(vRp.y*550.);
      }
      if(vCl.y>.5){
        float s=vCl.z,sx=vRp.x*sign(vRp.z+.0001),w=max(.0001,fw*.65),m=0.;
        vec3 lt=diffuseColor.rgb*1.16+vec3(.081,.071,.061);
        if(s<.16)m=1.-smoothstep(.0065-w,.0065+w,abs(fract(vRp.y/.045)-.5)*.045);
        else if(s<.28)m=.7*(1.-smoothstep(.002-w,.002+w,abs(fract(sx/.024)-.5)*.024));
        else if(s<.40){
          vec2 crossLines=abs(fract(vec2(sx,vRp.y)/.05)-.5)*.05;
          m=.1+.4*dot(smoothstep(.0125-w,.0125+w,crossLines),vec2(1.));
        }else if(s<.50){
          vec2 g=vec2(sx,vRp.y)/.04;g.x+=.5*mod(floor(g.y),2.);
          m=1.-smoothstep(.145-w*25.,.145+w*25.,length(fract(g)-.5));
        }
        diffuseColor.rgb=mix(diffuseColor.rgb,lt,m*kp);
      }
    }
    if(vCl.x>4.5&&kp>0.){
      vec2 lock=vec2(vRp.x*148.+vRp.y*32.+vRp.z*37.,vRp.y*22.);
      float fibre=nm(lock+nm(lock*.27)*2.);
      diffuseColor.rgb*=1.+(fibre-.48)*.53*kp;
    }
    if(vCl.x>1.5&&vCl.x<2.5&&kp>0.&&vRp.y>1.47){
      vec2 q=vec2(abs(vRp.x),vRp.y);
      float warmth=(1.-smoothstep(.009,.036,length(q-vec2(.055,1.594))))*smoothstep(.045,.085,vRp.z);
      float eye=(1.-smoothstep(.004,.024,length(q-vec2(.039,1.631))))*step(.06,vRp.z);
      vec3 skin=diffuseColor.rgb;
      skin*=1.+vec3(.15,-.21,-.18)*warmth*kp;
      skin*=1.-.18*eye*kp;
      skin*=.84+.16*smoothstep(1.48,1.544,vRp.y);
      if(vCl.w>1.5&&fw<.004){
        vec2 g=vRp.xy*vec2(123.,164.)+vCl.z*57.;
        float freckle=smoothstep(.72,.83,hm(floor(g)))*(1.-smoothstep(.10,.31,length(fract(g)-.5)));
        skin*=1.-.43*freckle*warmth*(1.-smoothstep(.001,.004,fw));
      }
      diffuseColor.rgb=skin;
    }
  }`, fEmit: 'totalEmissiveRadiance+=diffuseColor.rgb*.05;',
  uniforms: { uPortraitDepth: portraitDepth }
});
matMan.side = THREE.FrontSide;

// ---- registry ----
export const people = [];
export const count = {};
const kidScale = () => rr(.58, .78);

const BEAST = new Set(['ant', 'bee', 'bot', 'bear', 'fox', 'cat', 'frog', 'owl', 'drake', 'cell']);
export function person(role, x, y, z, o = {}) {
  const R = ROLE[role]; if (!R) throw new Error('no role ' + role);
  const act = ACT[o.act || 'idle'];
  const beast = BEAST.has(R[3][0]), kid = R[2] === 'kid', girl = kid && rnd() < .5 && !beast;
  const p = {
    role, x, y, z, yaw: o.yaw ?? rr(-3.1, 3.1), act, phase: o.phase ?? rnd(), seed: o.seed ?? rnd(),
    to: o.to || [x, y, z], T: o.T || 1, scale: (kid ? kidScale() : rr(.95, 1.05)) * (o.scale || 1),
    body: kid ? (girl ? 'woman' : 'man') : R[2], hat: o.hat || pick(R[3]), extra: Array.isArray(R[4]) ? pick(R[4]) : R[4], tool: o.tool || '',
    name: o.name, note: o.note, where: o.where || ''
  };
  if (kid && girl) p.hat = pick(['kid', 'visk', 'kwkid'].includes(role) ? ['bun', 'long', 'bob'] : ['bun', 'straw']);
  if (act === ACT.walk || act === ACT.carry || act === ACT.push || act === ACT.swim) {
    const L = Math.hypot(p.to[0] - x, p.to[2] - z);
    p.T = o.T || Math.max(3, 2 * L / ((act === ACT.swim ? .7 : .85) * rr(.8, 1.25)));
  }
  if (act === ACT.sleep && !beast) p.hat = R[2] === 'woman' ? 'bun' : 'none';
  p.c = [pick(R[5]), pick(R[6] || R[5]), pick(R[8] || SKIN), pick(R[7]), pick(R[9] || HAIR)];
  if (o.coat) p.c[0] = o.coat;
  if (role === 'swimmer') p.c[1] = p.c[2];
  // who gets a place first if there are more jobs and seats than people: named, then on show, then the rest
  p.rank = -(o.pri || 0) + (o.must || o.name ? 0 : fillingUp ? 4 : M.id === 'titanic' && z > 3.4 && y < 28 ? 3 : M.id === 'titanic' && z < -6.3 && y < 28 && p.act !== ACT.swim ? 2.4 + rnd() : 1 + rnd() * 1.6);
  wait.push(p);
  return p;
}
const wait = []; let fillingUp = false;
export const filling = v => { fillingUp = v; };
export function resetPeople() { people.length = wait.length = 0; for (const k in count) delete count[k]; }
export function settle() {
  const c = count, T = M.target; wait.sort((a, b) => a.rank - b.rank);
  for (const p of wait) { const k = ROLE[p.role][1]; c[k] ??= 0; if (c[k] < (T[k] ?? 1e6)) { c[k]++; p.i = people.length; people.push(p); } }
  wait.length = 0;
}

// The CPU and shader use the same normalized turn time. The body stops briefly
// at either end, then accelerates to a constant walking speed. Keep each route's
// original endpoints and period; ladders and lifts have their own timing.
const turnTime = T => Math.min(.14, .56 / T);
function travel(t, p) {
  const phase = t / p.T + p.phase, leg = 1 - Math.abs(2 * (phase - Math.floor(phase)) - 1);
  const h = turnTime(p.T), run = Math.max(0, Math.min(leg, 1 - leg) - h);
  const d = (run < h ? .5 * run * run / h : run - .5 * h) / (1 - 3 * h);
  return leg > .5 ? 1 - d : d;
}

// One grip per tool. Motion parameters are calculated once for each person
// and shared by all three LODs, without consuming any scene randomness.
import { fitEquipment, pairSpeakers, recordMotion } from './performance.js';
export { actionDetail, actionSample } from './performance.js';
const grips = {
  basket: 1, crate: 1, towel: 23, shell: 1, musket: 1, fan: 1, rope: 27,
  book: 2, paper: 2, letter: 2, clipboard: 2, quill: 2, laptop: 22,
  tray: 3, mobile: 4, bag: 5, case: 5, lamp: 5, lantern: 5, suitcase: 6,
  load: 7, jar: 8, camera: 9, glasses: 10, hammer: 11, mallet: 11, pick: 11,
  broom: 12, mop: 12, shovel: 13, wrench: 14, brush: 31, saw: 30, trowel: 14,
  cane: 15, spear: 15, trident: 15, flag: 15, halberd: 15, staff: 15, balloon: 15,
  glass: 16, mug: 16, pan: 24, violin: 17, fiddle: 17, cello: 18, accordion: 19, trumpet: 20,
  trolley: 25, barrow: 26, headset: 29
};
// Furniture has already been instanced. Read the actual keyboard heights and
// offsets so the same animation also fits scaled upright pianos on other decks.
function keyboardCentres(scene) {
  const keys = [], matrix = new THREE.Matrix4();
  for (const mesh of scene.children) {
    if (!mesh.isInstancedMesh || (mesh.name !== 'grand' && mesh.name !== 'piano')) continue;
    const grand = mesh.name === 'grand';
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, matrix);
      keys.push(new THREE.Vector3(0, grand ? .88 : .74, grand ? .78 : .32).applyMatrix4(matrix));
    }
  }
  keys.partners = pairSpeakers(people, ACT);
  return keys;
}
function motionParams(p, out, keyboards = []) {
  const narrow = (p.body === 'woman' || p.body === 'dress' ? .25 : 0) + (ROLE[p.role]?.[2] === 'kid' ? .0625 : 0);
  if (p.act === ACT.play && !p.tool) for (const key of keyboards) {
    const x = key.x - p.x, z = key.z - p.z, c = Math.cos(p.yaw), s = Math.sin(p.yaw);
    const depth = (x * s + z * c) / p.scale, side = (x * c - z * s) / p.scale, height = (key.y - p.y) / p.scale;
    if (depth > .27 && depth < .75 && Math.abs(side) < .33 && height > .5 && height < 1.07) {
      recordMotion(p, ACT, null, null, 0, true);
      out.push(side, height, depth, 21 + narrow);
      return;
    }
  }
  const h = turnTime(p.T), length = Math.hypot(p.to[0] - p.x, p.to[2] - p.z) / p.scale;
  const speed = 2 * length / (p.T * (1 - 3 * h));
  const stride = Math.min(1.33, .6 + .51 * speed);
  const route = [h, stride, Math.min(length / stride, .72 * p.T * (1 - 3 * h))];
  recordMotion(p, ACT, keyboards.partners?.get(p), route, speed);
  out.push(...route, (grips[p.tool] || 0) + narrow);
}
const geos = {}, p0 = l => l[0];
export function buildPeople(scene) {
  for (const p of people) fitEquipment(p, ACT);
  const B2 = new Map(), keyboards = keyboardCentres(scene);
  for (const p of people) {
    // Isolate keyboard players from the larger crowd with the same outfit,
    // so the nearby hands can resolve to fingers when the piano is in view.
    const pianist = p.act === ACT.play && !p.tool;
    const cx = (p.x + p.to[0]) / 2, cy = (p.y + p.to[1]) / 2, k = `${p.body}|${p.hat}|${p.extra}|${p.tool || (p.act === ACT.eat ? 'spoon' : '')}|${Math.floor((cx + 1000) / M.crowd[0])},${Math.floor((cy + 1000) / M.crowd[1])}${Math.min(p.z, p.to[2]) > M.cut.def + 1.2 ? 'F' : ''}${pianist ? 'K' : ''}`;
    if (!B2.has(k)) B2.set(k, []);
    B2.get(k).push(p);
  }
  const col = new THREE.Color(), out = [];
  for (const [k, list] of B2) {
    const gk = k.split('|').slice(0, 4).join('|');
    const src = geos[gk] || (geos[gk] = figure(...gk.split('|')));
    const g = new THREE.InstancedBufferGeometry();
    for (const a of ['position', 'normal', 'color', 'aM', 'aP']) g.setAttribute(a, src.attributes[a]);
    g.setIndex(src.index); g.instanceCount = list.length;
    const A = [], Bb = [], Cc = [], motion = [], K = [[], [], [], [], []], box = new THREE.Box3();
    for (const p of list) {
      A.push(p.x, p.y, p.z, p.yaw); Bb.push(...p.to, p.T); Cc.push(p.act, p.phase, p.scale, p.seed);
      motionParams(p, motion, keyboards);
      p.c.forEach((c, i) => { col.set(c); K[i].push(col.r, col.g, col.b); });
      box.expandByPoint(new THREE.Vector3(p.x, p.y, p.z)); box.expandByPoint(new THREE.Vector3(...p.to));
    }
    const at = (n, a, s) => g.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(a), s));
    at('iA', A, 4); at('iB', Bb, 4); at('iC', Cc, 4); at('iMotion', motion, 4); K.forEach((a, i) => at('iC' + i, a, 3));
    g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 6;
    const m = new THREE.Mesh(g, matMan); m.receiveShadow = true;
    // a far-off stand-in sharing the same per-person data
    const lk = 'far|' + p0(list).body + '|' + (['none', 'bun', 'long', 'bob', 'wide', ...BEAST, 'top', 'toque', 'helm', 'helmet', 'cap', 'peak', 'crown', 'elf', 'conical', 'hard', 'cone'].includes(p0(list).hat) ? p0(list).hat : 'hat'), ls = geos[lk] || (geos[lk] = figureLow(...lk.split('|').slice(1)));
    const f = new THREE.InstancedBufferGeometry(); for (const a of ['position', 'normal', 'color', 'aM', 'aP']) f.setAttribute(a, ls.attributes[a]); for (const a in g.attributes) if (a[0] === 'i') f.setAttribute(a, g.attributes[a]);
    f.setIndex(ls.index); f.instanceCount = list.length; f.boundingSphere = g.boundingSphere; const lo = new THREE.Mesh(f, matMan); lo.receiveShadow = true; lo.visible = false;
    // and a close-up one, cut out only when somebody comes that near
    const near = () => { const nk = 'near|' + gk, ns = geos[nk] || (geos[nk] = figure(...gk.split('|'), 1)), n = new THREE.InstancedBufferGeometry(); for (const a of ['position', 'normal', 'color', 'aM', 'aP']) n.setAttribute(a, ns.attributes[a]); for (const a in g.attributes) if (a[0] === 'i') n.setAttribute(a, g.attributes[a]); n.setIndex(ns.index); n.instanceCount = list.length; n.boundingSphere = g.boundingSphere; const u = new THREE.Mesh(n, matMan); u.receiveShadow = true; scene.add(u); return u; };
    scene.add(m, lo); out.push({ hi: m, lo, near, list, s: g.boundingSphere, z0: box.min.z - 1, x0: box.min.x - 1, x1: box.max.x + 1 });
  }
  return { meshes: out, kinds: Object.keys(geos).length };
}

// where someone is right now, mirroring the shader, for picking and following
export function posOf(p, t, out = new THREE.Vector3()) {
  let k = 0;
  if (p.act === ACT.walk || p.act === ACT.carry || p.act === ACT.push || p.act === ACT.swim) k = travel(t, p);
  else if (p.act === ACT.lift || p.act === ACT.climb) k = liftK(t, p.phase, p.T);
  else if (p.act === ACT.esc) { k = t / p.T + p.phase; k -= Math.floor(k); }
  out.set(p.x + (p.to[0] - p.x) * k, p.y + (p.to[1] - p.y) * k, p.z + (p.to[2] - p.z) * k);
  const ph = p.phase * 6.2831853;
  if (p.act === ACT.dance) {
    const w = t * .8 + ph;
    out.x += .35 * Math.cos(w); out.z += .35 * Math.sin(w);
  } else if (p.act === ACT.row) {
    const z = -.18 + .18 * Math.sin(t * 2 + ph);
    out.x += z * Math.sin(p.yaw); out.z += z * Math.cos(p.yaw);
  } else if (p.act === ACT.float) {
    out.x += .07 * Math.sin(t * .37 + ph);
    out.y += .091 * Math.sin(t * .51 + ph * 2);
    out.z += .07 * Math.sin(t * .29 + ph);
  } else if (p.act === ACT.racket) { const w = t * 1.1 * (.85 + .3 * p.seed) + ph; out.x += Math.sin(w) * 1.6; out.z += Math.cos(w * 1.37) * 1.1; }
  return out;
}
export function liftK(t, ph, T) { let k = t / T + ph; k -= Math.floor(k); k = k < .5 ? k * 2 : 2 - 2 * k; k = Math.min(1, Math.max(0, k * 1.5 - .25)); return k * k * (3 - 2 * k); }
export { hb, sheer, U };
