import { treasure, scales, sphere, carp } from './quays.js';
import { postOffice, radio, tea, sweets, soda, whistles, fountainShow, compass, armillary } from './cabins.js';

export const VOYAGES = {
  palace: { name: 'The oldest carp in the palace', note: 'An orange and white carp surfaces among the lotus flowers, leaving rings in its wake.', camera: [19.1,-14.24,-4.88,9.74,-28,28,-2.72], build: carp },
  victory: { name: 'The rolling compass', note: 'The brass ring rocks around the compass bowl. Watch the red end of the needle.', camera: [-28.4,13.906,-.8,1.31,9,32,-.39], build: compass },
  junk: { name: 'Rings of the night sky', note: 'A moving model of the heavens sits on the navigators’ desk. Look for the two little beads on the tilted ring.', camera: [-31.06,9.34,-2.8,3.8,16,7,-2.17], build: armillary },
  river: { name: 'Thirteen little whistles', note: 'The brass buttons move in sequence. Follow the curls of steam from one pipe to the next.', camera: [-40,14.1,-2.52,9.65,28,8,.35], build: whistles },
  cruise: { name: 'A curtain of light', note: 'Two fans of coloured water cross paths behind the swimmers between the diving towers.', camera: [-149,21.32,-5.7,22.9,-12,9,.34], build: fountainShow },
  pirate: { name: 'Under the brass lock', note: 'When the lid opens, look for a string of pearls tumbling over the coins.', camera: [14.18,2.38,-3.39,6.32,14,16,-2.14], build: treasure },
  fishmarket: { name: 'The catch that will not sit still', note: 'A fish jumps on the scales in the cats’ parliament. Watch the needle above the brass pans.', camera: [-10.07,-14.44,-3.29,7.89,12,9,-2.06], build: scales },
  pharos: { name: 'Two jets and a spinning sphere', note: 'The builder’s steam toy spins as vapour escapes through the two bent pipes.', camera: [-.39,59.67,-3.18,8.52,-23,10,-.72], build: sphere },
  titanic: [
    { name: 'Letters at sea', note: 'Follow an envelope through the brass press. Look for the round mark by the stamp as it comes out.', camera: [88.4,10.72,2.1,3.54,-8,14,2.43], build: postOffice },
    { name: 'The wireless desk', note: 'Watch the needles above the copper coils. The lamps follow the little brass key.', camera: [50.4,29.52,-.37,3.53,3,7,.37], build: radio },
    { name: 'Afternoon tea in the café', note: 'Steam curls from the cups in the Café Parisien. Count the tiers of little cakes.', camera: [-57.6,23.45,11.2,3.55,9,9,11.98], build: tea }
  ],
  iowa: { name: 'Sundaes for the queue', note: 'The two shelves turn together. Find a cherry, a wafer and three scoops in one cup.', camera: [25.49,14.18,-5.8,3.5,-11,11,-5.36], build: sweets },
  yamato: { name: 'Lemonade on tap', note: 'Three little taps take it in turns to fill the glasses at the canteen.', camera: [-30.13,17.92,-6.3,3.5,8,7,-5.95], build: soda }
};
