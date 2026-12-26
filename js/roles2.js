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
