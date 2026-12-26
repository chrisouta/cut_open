// The people of the newer models: label, class, body, hats, extras, coats, legs, hat colours, skin and hair (see people.js).
import { ROLE } from './people.js';
const CN = ['#e3b78c', '#d9a878', '#ecc49c'], CH = ['#17130f', '#1f1814', '#241c18'], MED = ['#e3b390', '#d49f7c', '#c98f6c', '#dba987', '#b57a55', '#8a5a3e'], MEH = ['#2b1d14', '#1b1613', '#4a3018', '#2b1d14', '#777069'];
Object.assign(ROLE, {
  // ---- a round Hakka village house ----
  tlman: ['Villager', 'village', 'man', ['none', 'conical', 'none', 'cap'], '', ['#3a5a8a', '#4a6a5a', '#8a8a86', '#33485a'], ['#33383d', '#3a4a66'], ['#d8c08a', '#33485a'], CN, CH],
  tlwom: ['Villager', 'village', 'woman', ['bun', 'conical', 'scarf'], 'apron2', ['#2f4f8a', '#a83a3a', '#3a6a6a', '#7a4a6a', '#c98a3a'], null, ['#d8c08a', '#a83a3a'], CN, CH],
  tlkid: ['Village child', 'village', 'kid', ['none', 'bun', 'cap'], '', ['#d83a3a', '#e8b83a', '#3a8ac8', '#4aa06a'], ['#33485a', '#5a4a3a'], ['#d83a3a'], CN, CH],
  tlold: ['Grandparent', 'village', 'man', ['none', 'pill', 'bun'], 'vest', ['#5a5a62', '#6a4a4a', '#4a5a6a'], ['#33383d'], ['#23262a'], CN, ['#d8d8d4', '#b8b8b4', '#8a8a86']],
  tlcoo: ['Village cook', 'village', 'man', ['cloth', 'none', 'bun'], 'apron', ['#f1ead8', '#c9d0d2'], ['#33383d'], ['#f1ead8'], CN, CH],
  tltea: ['Tea maker', 'village', 'man', ['conical', 'conical', 'cloth'], 'belt', ['#5a8a4a', '#7a9a5a', '#4a7a6a'], ['#4a4a40', '#33383d'], ['#d8c08a', '#e6d8a8'], CN, CH],
  // ---- an underground city, long ago ----
  ugman: ['City dweller', 'under', 'tunic', ['cloth', 'none', 'hood', 'pill'], '', ['#a86a3a', '#7a7a4a', '#5a6a8a', '#8a4a3a', '#b89a6a'], ['#6a5a42', '#5a4a3a'], ['#d8c8a0', '#8a3a2a'], MED, MEH],
  ugwom: ['City dweller', 'under', 'woman', ['veil', 'scarf'], 'apron2', ['#a83a3a', '#3a6a7a', '#7a5a8a', '#c98a3a', '#5a7a4a'], null, ['#f1ead8', '#d8b88a', '#a83a3a'], MED, MEH],
  ugkid: ['City child', 'under', 'kid', ['none', 'cloth'], '', ['#c96a3a', '#4a8a8a', '#d8b04a'], ['#6a5a42'], ['#d8c8a0'], MED, MEH],
  ugpri: ['Priest', 'under', 'robe', ['hood', 'pill'], 'cord', ['#2b2d33', '#4a2a3a'], ['#2b2d33'], ['#2b2d33'], MED, ['#3a3a3a', '#c9c9c4']],
  ugdig: ['Digger', 'under', 'tunic', ['cloth', 'none'], 'bare', ['#a88a5a', '#8a7452'], ['#6a5a42'], ['#d8c8a0'], MED, MEH],
  ugbal: ['Balloon guest', 'under', 'man', ['cap', 'none', 'bob'], 'scarf', ['#e8743a', '#3a8ac8', '#e8c03a', '#c84a7a'], ['#33485a'], ['#e8743a']],
  // ---- a container port ----
  ptdoc: ['Dock worker', 'port', 'man', ['helmet', 'helmet', 'hard'], 'hivis', ['#ee7a1f', '#c7d42a', '#2f6a9a'], ['#2f3d5a', '#3a3f4a'], ['#f4f1e8', '#e9c63a', '#2f62ad']],
  ptcra: ['Crane driver', 'port', 'man', ['cap', 'none', 'bun'], 'hivis', ['#c7d42a'], ['#2f3d5a'], ['#2f62ad']],
  ptsai: ['Ship’s crew', 'port', 'man', ['none', 'cap', 'bun', 'hard'], 'belt', ['#e8702a', '#2f4f7a', '#e8702a'], ['#e8702a', '#2f3d5a'], ['#f4f1e8']],
  ptcap: ['Captain', 'port', 'man', ['peak'], 'epaul', ['#f4f1e8'], ['#1c2540'], ['#f4f1e8']],
  ptcus: ['Customs officer', 'port', 'man', ['peak', 'bun'], 'belt', ['#2f4a4a'], ['#22303a'], ['#2f4a4a']],
  ptcoo: ['Ship’s cook', 'port', 'man', ['toque', 'none'], 'apron', ['#f4f1e8'], ['#33383d'], ['#fff']],
  ptsto: ['Stowaway', 'port', 'man', ['none', 'cap'], 'pack', ['#8a5a3a', '#5a6a4a'], ['#5a5046'], ['#a83a2a']],
  // ---- a ship canal ----
  pcpil: ['Canal pilot', 'canal', 'man', ['peak', 'cap'], 'shirt', ['#f4f1e8'], ['#1c2540'], ['#f4f1e8']],
  pclin: ['Line handler', 'canal', 'man', ['hard', 'helmet'], 'hivis', ['#e8702a', '#c7d42a'], ['#2f3d5a'], ['#f4f1e8', '#e9c63a'], MED, MEH],
  pcmul: ['Mule driver', 'canal', 'man', ['cap', 'straw'], 'vest', ['#8a9a5a', '#c9b48a'], ['#4a4a3a'], ['#d8c08a'], MED, MEH],
  pctec: ['Lock mechanic', 'canal', 'man', ['hard', 'cap', 'none'], 'belt', ['#3a6a8a', '#6a7a5a'], ['#33404e'], ['#e9c63a'], MED, MEH],
  pctou: ['Tourist', 'canal', 'man', ['straw', 'cap', 'long', 'bob'], '', ['#e85a4a', '#3aa0c0', '#e8c04a', '#6ab06a', '#d86aa0'], ['#c9b48a', '#5a5046'], ['#f1e8d0']],
  pckid: ['Young tourist', 'canal', 'kid', ['cap', 'straw', 'none'], '', ['#e8c04a', '#e85a4a', '#3aa0c0'], ['#33485a'], ['#e85a4a']],
  pcsci: ['Jungle scientist', 'canal', 'man', ['wide', 'none', 'bun'], 'pack', ['#a89a6a', '#7a8a5a'], ['#6a5a42'], ['#c9b48a']],
  // ---- a car factory ----
  cfwor: ['Assembly worker', 'factory', 'man', ['cap', 'none', 'bun'], 'belt', ['#2f6ab0', '#3a7ac0', '#2f6ab0'], ['#33404e'], ['#2f6ab0']],
  cfwel: ['Welder', 'factory', 'man', ['cranial'], 'apron2', ['#6a5a4a', '#5a5f66'], ['#3a3a40'], ['#33383d']],
  cfpai: ['Painter', 'factory', 'man', ['hood', 'cranial'], '', ['#f4f6f6'], ['#f4f6f6'], ['#f4f6f6']],
  cfeng: ['Engineer', 'factory', 'man', ['none', 'bun', 'hard'], 'shirt', ['#dfe6ea', '#c9d8e6'], ['#3a3f4a'], ['#f4f1e8']],
  cfdes: ['Designer', 'factory', 'man', ['none', 'bob', 'flat'], 'scarf', ['#23262a', '#8a3a5a', '#3a4a5a'], ['#23262a', '#5a5046'], ['#23262a']],
  cfdri: ['Test driver', 'factory', 'man', ['helmet'], 'vest', ['#d8262a', '#f1efe8'], ['#d8262a'], ['#f4f1e8', '#d8262a']],
  cfdum: ['Crash-test dummy', 'factory', 'man', ['none'], '', ['#e8c03a'], ['#e8c03a'], ['#23262a'], ['#e8c03a'], ['#e8c03a']],
  cfcus: ['Customer', 'factory', 'man', ['none', 'long', 'cap', 'bob'], '', ['#c25b4e', '#4f7f8f', '#e0b24a', '#6a8a5a'], ['#33485a', '#5a5046'], ['#c25b4e']]
});
// the rest in short form: name, label, body, hats, extra, coats, legs, hat colours, skin, hair
const R = (id, label, body, hats, extra = '', coats = ['#5a6a7a'], legs = ['#33383d'], hc = ['#f4f1e8'], skin = MED, hair = MEH) => { ROLE[id] = [label, id.slice(0, 2), body, hats, extra, coats, body === 'woman' || body === 'dress' ? null : legs, hc, skin, hair]; };
// chocolate factory
R('chcho', 'Chocolate maker', 'man', ['toque', 'cloth', 'bun'], 'apron', ['#f6ead8', '#e8c8a8'], ['#6a4226']); R('chwrk', 'Factory hand', 'man', ['cap', 'cloth', 'none'], 'apron2', ['#c84a6a', '#7a4a8a', '#3a8a8a'], ['#4a3a34'], ['#f6ead8']);
R('chinv', 'Sweet inventor', 'man', ['top', 'none', 'bun'], 'vest', ['#7a3a8a', '#c8387a', '#2f7a6a'], ['#e8d8a8', '#3a2f4a'], ['#4a1f5a']); R('chtas', 'Taster', 'man', ['bowler', 'none', 'bun'], 'shirt', ['#5a4a6a', '#8a5a3a'], ['#33303a'], ['#3a2a1a']);
R('chkid', 'School child', 'kid', ['cap', 'none', 'bun'], 'pack', ['#e84a5a', '#3a8ae0', '#e8c040', '#4ab07a'], ['#33485a'], ['#e84a5a']); R('chvis', 'Visitor', 'man', ['none', 'long', 'cap', 'bob'], '', ['#c25b4e', '#4f7f8f', '#e0b24a', '#6a8a5a'], ['#33485a', '#5a5046'], ['#c25b4e']);
// theme park
R('tpvis', 'Park guest', 'man', ['cap', 'none', 'long', 'bob', 'straw'], '', ['#e8584a', '#3aa0d0', '#f0c040', '#58b070', '#d868a8', '#f1ede2'], ['#33485a', '#c9b48a'], ['#e8584a', '#3aa0d0']); R('tpkid', 'Young guest', 'kid', ['cap', 'none', 'bun', 'crown'], '', ['#f0c040', '#e8584a', '#3aa0d0', '#58b070', '#d868a8'], ['#33485a', '#5a3f6a'], ['#f0c040']);
R('tpops', 'Ride operator', 'man', ['cap', 'straw', 'bun'], 'vest', ['#d8262a', '#2f5fb0'], ['#23262a', '#f1ede2'], ['#f1ede2', '#d8262a']); R('tpmas', 'Mascot', 'man', ['none'], 'bare', ['#e8a03a', '#7ab0e0', '#f0a0c0'], ['#e8a03a'], ['#fff'], ['#e8a03a', '#7ab0e0', '#f0a0c0'], ['#a86a1a']);
R('tpgho', 'Ghost-train ghost', 'robe', ['hood'], '', ['#eef2f4'], ['#eef2f4'], ['#eef2f4'], ['#dfe6ea'], ['#dfe6ea']); R('tpmec', 'Ride mechanic', 'man', ['hard', 'cap'], 'hivis', ['#f07a1a', '#c7d42a'], ['#2f3d5a'], ['#f4f1e8']); R('tpsho', 'Performer', 'dress', ['bun', 'crown'], '', ['#d868a8', '#5a8ae0', '#e8c040'], null, ['#e8c040']); R('tpcoo', 'Candyfloss maker', 'man', ['toque', 'cap', 'bun'], 'apron', ['#f8b8d0', '#b8e0f0'], ['#33485a'], ['#f8b8d0']);
// shipyard
R('sywel', 'Welder', 'man', ['cranial'], 'apron2', ['#5a6a8a', '#6a5a4a'], ['#2f3440'], ['#33383d']); R('syrig', 'Rigger', 'man', ['helmet', 'hard'], 'hivis', ['#f07a1a', '#c7d42a'], ['#2f3d5a'], ['#e9c63a', '#f4f1e8']); R('sypnt', 'Ship painter', 'man', ['cap', 'cloth'], '', ['#f1ede2', '#e8e0d0'], ['#e8e0d0'], ['#d8262a']); R('syeng', 'Naval architect', 'man', ['none', 'bun', 'hard'], 'shirt', ['#dfe6ea', '#b8ccd8'], ['#3a3f4a']);
R('syboi', 'Plater', 'man', ['flat', 'helmet'], 'belt', ['#4a5a6a', '#6a5a4a', '#3a5a5a'], ['#33383d'], ['#e9c63a', '#4a4038']); R('syfor', 'Yard manager', 'man', ['bowler', 'hard'], 'vest', ['#3a3f4a'], ['#23262a'], ['#f4f1e8']); R('syapp', 'Apprentice', 'kid', ['cap', 'hard'], 'hivis', ['#c7d42a'], ['#2f3d5a'], ['#f4f1e8']);
// night express
R('nxpas', 'Sleeping-car guest', 'man', ['none', 'fedora', 'bowler'], 'shirt', ['#3a3f5a', '#5a3a3a', '#3a4a42', '#4a4038'], ['#2a2c34'], ['#33303a', '#5a4a38']); R('nxlad', 'Sleeping-car guest', 'dress', ['bun', 'long', 'bob'], '', ['#7a2a4a', '#2f5a6a', '#b8863a', '#4a3a6a'], null, ['#7a2a4a']); R('nxcon', 'Night conductor', 'man', ['pill', 'peak'], 'brass', ['#2f3f7a'], ['#2f3f7a'], ['#2f3f7a']);
R('nxdet', 'Famous detective', 'man', ['bowler'], 'vest', ['#33363f'], ['#23262a'], ['#23262a']); R('nxcoo', 'Train cook', 'man', ['toque'], 'apron', ['#f4f1e8'], ['#33383d']); R('nxsto', 'Fireman', 'man', ['flat', 'cap'], 'belt', ['#3a4a6a', '#4a4a4a'], ['#23262a'], ['#23262a']); R('nxwai', 'Dining-car waiter', 'man', ['none'], 'apron', ['#1f2126'], ['#1f2126']); R('nxkid', 'Child in pyjamas', 'kid', ['none', 'cloth'], '', ['#a8c8e8', '#f0c8d0', '#e8e0b8'], ['#a8c8e8', '#f0c8d0'], ['#f1ede2']); R('nxvil', 'Villager', 'man', ['cap', 'scarf', 'hood'], 'scarf', ['#a83a3a', '#3a5a4a', '#5a4a6a'], ['#3a3430'], ['#a83a3a', '#f1ede2']);
// skyscraper under construction
R('scirn', 'Ironworker', 'man', ['helmet', 'hard'], 'belt', ['#7a4a3a', '#4a5a7a', '#5a6a4a'], ['#33445a', '#5a4a3a'], ['#e9c63a', '#f4f1e8', '#d8262a']); R('sccon', 'Concrete worker', 'man', ['helmet', 'hard'], 'hivis', ['#f07a1a', '#c7d42a'], ['#5a5f66', '#2f3d5a'], ['#e9c63a', '#2f62ad']); R('sceng', 'Site engineer', 'man', ['hard'], 'hivis', ['#c7d42a', '#f1ede2'], ['#3a3f4a'], ['#f4f1e8']); R('sccra', 'Crane operator', 'man', ['cap', 'hard'], 'vest', ['#3a6a8a'], ['#33404e'], ['#d8262a']); R('scarc', 'Architect', 'man', ['none', 'bun', 'hard'], 'scarf', ['#23262a', '#3a3a44'], ['#23262a'], ['#f4f1e8']); R('scfin', 'Finisher', 'man', ['cap', 'none', 'bun'], 'apron2', ['#f1ede2', '#d8c8a0', '#8ab0c0'], ['#5a6a7a'], ['#f1ede2']); R('sclun', 'Lunch cook', 'man', ['cloth', 'cap'], 'apron', ['#c84a3a'], ['#33383d'], ['#f1ede2']); R('scnei', 'Neighbour', 'man', ['none', 'flat', 'long'], '', ['#8a6a4a', '#5a7a8a', '#a85a6a'], ['#4a4a50'], ['#6a5a4a']);
