// Standalone scenes have their own cameras and share the model's playback clock.
import { INSTRUMENTS } from './scenes/instruments.js';
import { INDUSTRY } from './scenes/industry.js';
import { OCEAN } from './scenes/ocean.js';
import { FESTIVAL } from './scenes/festival.js';
import { DOCKS } from './scenes/docks.js';
import { VOYAGES } from './scenes/voyages.js';
import { WILDLIFE, buildWildlife } from './scenes/wildlife.js';
import { SCIENCE, buildScience } from './scenes/science.js';
import { STAGE, buildStage } from './scenes/stage.js';
import { HERITAGE, buildHeritage } from './heritage.js';
import { bottling, inspection, mint } from './scenes/workshop.js';
import { harbour, submersible } from './scenes/harbour.js';

import { fountain } from './scenes/water.js';
import { relay, descent } from './scenes/orbit.js';

import { helicopter, balloon, aerostat } from './scenes/flight.js';

import { signal, winch, clock, tape } from './scenes/devices.js';

const shows = {};
function show(builder, name, note, sites) {
  for (const [id, camera, ...args] of sites) shows[id] = { builder, name, note, camera, args };
}

show(bottling, 'Under the capping wheel', 'The turntable stops, lifts ten bottles to the brass heads and advances one place.', [
  ['brewery', [15.1, 2.25, -4, 10.8, 24, 12, -2.04]]
]);
show(mint, 'The mint in the cellar', 'Each turn of the flywheel gives the die time to rise before the next coin slips under it.', [
  ['bank', [24.3,-7.59,-4.3,8.2,12,10,-3.3]]
]);
show(inspection, 'One last check', 'Follow the moving gauge. The little green lamp comes on as it reaches the goods below.', [
  ['robot', [-11,2.52,-6.4,14,-21,8,-4.55]],
  ['carworks', [46,2.18,-4.2,13,22,10,-1.92]],
  ['recycle', [-39,8.79,-3.6,13,-21,9,-2.14]],
  ['steel', [40,2.53,-7,15,19,10,-4.5]]
]);
show(inspection, 'Under the chocolate hopper', 'Find the three little brass nozzles dipping over the moulds.', [
  ['choco', [32,2.26,-4,10,19,12,-2.85]]
]);
show(inspection, 'Counting the morning edition', 'The counter keeps up with the bundles of newsprint racing off the press.', [
  ['newspaper', [10,2.82,-6,9,23,11,-4.1]]
]);

show(harbour, 'A steam launch alongside', 'Smoke curls off the funnel. Follow the little pennant down to the moving ribbons of foam.', [
  ['akron', [-73,1.96,-8,22,18,10,.5], 'steam',1,'#297484'],
  ['titanic', [-89,12.17,20,24,28,12,16], 'steam',1.2,'#174559'],
  ['river', [57,2.86,-5,21,22,10,8.5], 'steam',1,'#963e28'],
  ['yamato', [-80,11.76,19,23,-22,13,21.5], 'steam',1,'#45636c'],
  ['iowa', [87,12.36,20,22,21,10,18.5], 'steam',1,'#1c5162']
]);
show(harbour, 'The harbour launch', 'Fenders hang along the gunwale as the little launch rises and falls in the swell.', [
  ['ohio', [-37,12.12,12,18,14,12,9.4], 'motor',.9,'#cd532c'],
  ['nimitz', [120,12.93,32,24,-10,12,42], 'motor',1.2,'#cb4427'],
  ['cruise', [-107,11.3,30,28,21,10,27], 'motor',1.4,'#0e8078'],
  ['port', [83,.23,-3,23,23,10,6], 'motor',1.2,'#da6429'],
  ['fishmarket', [35,-.12,-4.98,14,-4,13,-2.5], 'motor',.72,'#135278'],
  ['lighthouse', [-48,1.1,-6,23,21,10,.3], 'motor',1.1,'#c74321']
]);
show(harbour, 'The striped sail', 'Watch the pennant flick in the wind above the cargo of clay jars.', [
  ['victory', [15,10.45,10,22,22,10,9.2], 'sail',1,'#b04431'],
  ['junk', [21,7.45,10,22,17,11,10], 'sail',1,'#a93727'],
  ['pharos', [-45,1.54,-5,24,14,9,.3], 'sail',1.2,'#24538c'],
  ['pirate', [-19,1.6,-18,18,-12,9,-9], 'sail',.9,'#b52f24'],
  ['bridge', [61,2.01,-4,17,9,10,.3], 'sail',.82,'#c44628']
]);
show(submersible, 'A pair of mechanical pincers', 'Twin propellers turn in opposite directions while the little survey sub opens and closes its claw.', [
  ['oil-platform', [52,-85,-9,19,-28,8,13],1.6,'#ffc038'],
  ['deep', [40,20,-7,16,-18,8,.3],1.25,'#ffc038'],
  ['mechwhale', [-42,-13,-5,15,-18,8,.3],1.2,'#ea6536'],
  ['icebreaker', [45,-11,-4.6,15,13,6,.3],1.1,'#ffc537'],
  ['seatunnel', [45,-5.7,-5,13,-16,11,-1.7],1,'#df5f28'],
  ['aquarium', [-9,6.6,-4,12,-17,9,.3],.85,'#ffc137']
]);

show(fountain, 'The garden of water', 'Four jets spill over the rim of a bronze and marble fountain. Look for each ring spreading across the pool.', [
  ['hospital',[76,1.4,-6,15,12,14,.3]],
  ['baths',[0,2.81,-8.6,14,-18,12,-4.25]]
]);
show(fountain, 'The bamboo spout', 'A stream from the bamboo pipe dimples the water beside the bathers.', [
  ['onsen',[6,1.99,-8.44,9.5,17,14,-4]]
]);
show(fountain, 'Hose drill', 'The crew has aimed the water cannon at the smoke in the training room.', [
  ['firehouse',[-28.8,16.22,-6.2,12,-16,11,-4.5]]
]);
show(relay, 'A call from orbit', 'The dish searches for a signal while the hinged solar wings track the light.', [
  ['station',[17,30,-5,25,11,8,.3],1.22,'#cd6326'],
  ['starship',[-46,24,-10,28,-14,8,.3],1.55,'#4499ba'],
  ['skylift',[-36,146,-6,26,27,11,.3],1.4,'#e95128']
]);
show(descent, 'The string crew', 'The engines flare on cue. Above the capsule, four wires give the trick away.', [
  ['filmlot',[-14,4.61,-5,23,10,6,-.6],1.08,.56,4.8]
]);
show(descent, 'Landing on four feet', 'Watch the last burst of the engine as the four landing pads settle onto the ground.', [
  ['moonbase',[33,4.1,-3,24,-12,11,.3],1.24,.12,3],
  ['marscol',[-46,4.9,-3,27,19,8,.3],1.5,.12,3.4]
]);

show(helicopter, 'A stretcher in the sky', 'As the winch reels in the stretcher, watch the cable swing beneath the rescue helicopter.', [
  ['ski',[-2,52,-9,30,-55,19,.3],1.09,'#db3c2b','rescue'],
  ['polar',[51,12,-9,29,39,22,.3],1.02,'#ef4e23','rescue'],
  ['volcano',[78,20,-7,30,40,20,.3],1.1,'#da8422','rescue']
]);
show(helicopter, 'A delivery by air', 'Four straps keep the crate level as the winch lowers it from the helicopter.', [
  ['shipyard',[-27,35,-8,34,-23,25,.3],1.17,'#e58e1d','cargo'],
  ['canal',[-59,23,-9,32,-35,22,.3],1.15,'#cf4432','cargo']
]);
show(helicopter, 'An eye in the sky', 'The camera swings below the cockpit for a sweeping view of the works.', [
  ['hoover-dam',[-39,154,-9,34,32,12,.3],1.5,'#c63e2f','camera'],
  ['saturn-v',[34,57,-7,38,33,12,.3],1.24,'#1c798b','camera'],
  ['nuclear',[-42,74,-10,37,-35,26,.3],1.29,'#dd9b27','camera']
]);
show(aerostat, 'Watch the two propellers', 'A little passenger cabin hangs between the engines of this sightseeing airship.', [
  ['empire-state',[-44,320,-7,50,-54,10,.6],1.85,'#b5382a','#335373'],
  ['irontower',[23,92,-7,35,47,9,.3],1.44,'#364c82','#bd452c'],
  ['stadium',[-34,47,-25,40,-18,18,.3],1.76,'#207485','#e55726']
]);
show(balloon, 'Fire below the silk', 'The burner flares just before the basket starts its climb. Count the sandbags as the balloon turns.', [
  ['funpark',[-60,40,-7,32,-26,20,.3],1.07,'#da422d','#de9526'],
  ['undercity',[-15,28,-7,35,23,11,.3],1.23,'#bc3925','#26928b'],
  ['weather',[47,49,-7,35,45,21,.3],1.22,'#1f858b','#f69536'],
  ['cloudcastle',[-48,73,-8,38,-27,13,.3],1.24,'#8f4271','#d29332'],
  ['dreams',[45,58,-9,37,48,20,.3],1.28,'#b45ba7','#2f66a9'],
  ['walkhouse',[-57,53,-7,36,-48,23,.3],1.18,'#237666','#e18c23']
]);

show(signal, 'Clear for departure', 'Watch the red light, the lever and the signal arm. Which moves first?', [
  ['nightex',[84.6,20.8,-2.62,13,16,9,15],1,18],
  ['terminal',[67,-4.38,-4.26,13,-12,9,-3.3],.94,-6.9]
]);
show(signal, 'Platform signal', 'The indicator follows the change from red to green on the platform.', [
  ['ice',[71,3.54,-3.67,13,-5,9,-2.3],.91,.76]
]);
show(winch, 'Working the gantry', 'The trolley crosses the beam only after the twin hoist ropes have lifted the load.', [
  ['skyrise',[-31.6,4.52,-5,24,-14,12,.3],1,0],
  ['mine',[29,4.36,11.3,22,-9,12,16],1,0],
  ['tube',[-87.6,4.13,-6,20,13,10,.3],.92,0]
]);
show(tape, 'The tape archive', 'The two reels slow down and reverse together, above a row of tiny pilot lights.', [
  ['datacentre',[53.5,-6.36,-5,8,19,7,-3.39],1,-8],
  ['collider',[35,8.12,-4.7,8,15,7,-3.6],1,6.6]
]);
show(clock, 'A guest behind the clock face', 'Two little wooden doors open to let the cuckoo out. Underneath, the pendulum keeps swinging.', [
  ['clocktower',[-2.8,17.74,-6.53,11,14,7,-5.31],.89,15.6],
  ['timeagency',[3.5,2.4,10,12,16,8,17],1,0]
]);
show(inspection, 'A sweep over the suitcases', 'The gauge slides down its guides to check the height of the luggage on the belt.', [
  ['airport',[11,-6.53,-4.4,10,17,9,-3]],
  ['jumbo',[12,1.8,-42.4,10,20,7,-3.1]]
]);

function originalSpotlight(scene, id) {
  const spot = shows[id] || HERITAGE[id] || STAGE[id] || SCIENCE[id] || WILDLIFE[id];
  if (!spot) return;
  const { name, note, camera, builder, args } = spot;
  const tick = builder ? builder(scene, id, camera, args)
    : buildHeritage(scene, id) || buildStage(scene, id) || buildScience(scene, id) || buildWildlife(scene, id);
  if (!tick) return;
  const [x, y, z, d, az, el, cut] = camera;
  return { name, note, camera, x, y, z, d, az, el, cut, g: 'Spotlight', tick, flat: builder === harbour };
}

// The gallery can list the new exhibits without constructing any of their meshes.
export function highlights(id) {
  const entry = INSTRUMENTS[id] || INDUSTRY[id] || OCEAN[id] || FESTIVAL[id] || DOCKS[id] || VOYAGES[id];
  return entry ? (Array.isArray(entry) ? entry : [entry]) : [];
}

export function buildSpotlights(scene, id) {
  const original = originalSpotlight(scene, id);
  const spots = highlights(id).map(item => {
    const { name, note, camera, flat } = item;
    const [x, y, z, d, az, el, cut] = camera;
    return { name, note, camera, x, y, z, d, az, el, cut, flat, g: 'Spotlight', tick: item.build(scene) };
  });
  if (original) spots.push(original);
  return spots;
}
