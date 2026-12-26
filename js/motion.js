// Keep the original instancing and cutaway materials. Each family shares one vertex
// program, and the two small uniform values select a motion and its scale.
import { patch } from './core.js';
import { matProp, matBig, matKit, matOut } from './kit.js';

const instruments = [
  ['wFan', `
    if (aJoint > 0.) spinPart(p.xy, objectNormal.xy, vec2(0., .45), -(8. + sin(seed)) * uTime + seed);`],
  ['wClockM fGClock', `
    if (aJoint == 4.) {
      spinPart(p.xy, objectNormal.xy, vec2(0., 1.25), .083 * sin(3.141593 * uTime));
    } else if (aJoint > 0.) {
      float seconds = floor(uTime) + smoothstep(.89, 1., fract(uTime));
      float a = aJoint == 1. ? -1.02 - uTime * .00014544 :
                aJoint == 2. ? .62 - uTime * .00174533 : -.10471976 * seconds;
      spinPart(p.xy, objectNormal.xy, vec2(0., rigScale), a);
    }`, [.2, 1.72]],
  ['gauge switchgear wSwitch', `
    if (rigScale == 2. && aJoint > 0. && aJoint < 10.) {
      float k = aJoint * 2.4 + seed;
      lightGain = .15 + 1.15 * smoothstep(-.4,.15, sin(1.7 * uTime + k) + .4 * cos(4.5 * uTime + k));
    } else if (aJoint > 0.) {
      vec2 pivot = rigScale == 2. ? vec2(-.5 + (aJoint - 11.) * .18, 1.72) :
                   rigScale == 1. ? vec2(-1.3 + (aJoint - 1.) * .37, 1.9) : vec2(0.);
      float k = seed + aJoint * 2.;
      float a = .89 * sin(k) + .24 * sin(1.2 * uTime + k) + .03 * sin(7.5 * uTime + k);
      spinPart(p.xy, objectNormal.xy, pivot, a);
    }`, [0, 1, 2]],
  ['wScreen', `
    if (aJoint > 0.) {
      float k = 1.7 * uTime + seed + .71 * aJoint;
      float v = .81 + .31 * sin(k) + .13 * sin(2.5 * k);
      p.y = .12 + (p.y - .12) * v;
      lightGain = .63 + .43 * v;
    }`],
  ['wHolo', `
    if (aJoint > 0.) spinPart(p.xy, objectNormal.xy, vec2(-.36, .5), uTime * (aJoint == 1. ? 1.94 : .89) + seed);`],
  ['eShoal', `
    float fish = floor((aJoint - 1.) * .5);
    float k = seed + fish * 2.4;
    p.y += .10 * sin(1.52 * uTime + k);
    p.x += .30 * sin(.93 * uTime + seed) + .14 * sin(1.17 * uTime + k);
    p.z += .06 * cos(1.27 * uTime + k) + (mod(aJoint, 2.) < .5 ? .047 : .009) * sin(9. * uTime + k);`]
];

const life = [
  ['tree cypress palmt zApple bush zFlow zReeds zVine', `
    float h = max(0., p.y);
    float k = dot(at.xz, vec2(.31, .17)) + .36 * h + 1.82 * uTime;
    float wind = sin(k) + .35 * sin(1.79 * k + seed) + .15 * sin(2.49 * k + p.x);
    p.xz += h * rigScale * vec2(wind, .4 * cos(k * .77));`, [.015, .019, .019, .02, .04, .073, .085, .006]],
  ['zWash', `
    if (abs(p.x) < 1.62) {
      float hem = max(0., 1.88 - p.y);
      float a = .23 + .20 * sin(uTime * 2.65 + p.x * 2.2 + seed) + .12 * sin(uTime * 4.12 + p.x);
      p.z += hem * sin(a);
      p.y += hem * (1. - cos(a));
    }`],
  ['fCandles wLampO fireplace forge', `
    if (aM.y > .5) {
      float k = seed + p.x * 14. + p.z * 11.;
      float flick = sin(9.3 * uTime + k) + .44 * sin(16.2 * uTime - k);
      lightGain = 1. + .21 * flick;
      p.x += .008 * flick;
      p.y += rigScale * sin(10.3 * uTime + k);
    }`, [.008, .008, .016, .012]],
  ['zCat zDog zCatS', `
    float rest = 2.3 * uTime + seed;
    p.y *= 1. + .022 * sin(rest);
    if (rigScale > 0.) {
      float tail = smoothstep(.14, .35, -p.x / rigScale);
      float look = smoothstep(.10,.22,p.x / rigScale);
      float wag = rigScale > 1. ? 8.6 : 3.2;
      p.z += rigScale * (.096 * tail * sin(uTime * wag + seed) + .03 * look * sin(rest * .62));
      p.y += .011 * look * cos(rest);
    }`, [1, 1.48, 0]],
  ['bdLung', `
    float breath = .5 - .5 * cos(uTime * 1.42);
    float expand = breath * (1. - smoothstep(.2,4.2,p.y));
    p.xz *= 1. + .064 * expand;
    p.y -= .21 * expand;`],
  ['bdHeart', `
    float beat = fract(uTime * 1.18);
    float k = smoothstep(.02,.19,beat) * (1. - smoothstep(.21,.56,beat));
    float low = 1. - smoothstep(3.,5.4,p.y);
    p.xz *= 1. - .104 * low * k;
    p.y += .29 * k * low;
    p.x -= .08 * (1. - low) * sin(6.283 * beat) * (1. - smoothstep(4.,6.,p.y));`],
  ['hbBrood', `
    if (color.r > .9 && color.b > .7) {
      float k = uTime * 3.2 + floor(p.y / .92) * 1.3 + seed;
      p.z += .041 * sin(k + p.x * 1.5);
      p.x += .024 * cos(k + p.x);
    }`],
  ['anGrub anWorm anAph', `
    float k = seed + uTime * 2.45 + p.x * rigScale;
    float wt = smoothstep(.1,.45,p.y);
    p.z += wt * sin(k) * .064;
    p.y += wt * cos(k) * .051;`, [4.1, 1.7, 2.6]]
];

const marine = [
  ['eFish eShark eDolph eWhale', `
    float k = p.x / rigScale;
    float phase = uTime * (rigScale > 5. ? 1.3 : rigScale < .8 ? 8.2 : 4.15) - k * 2.5 + seed;
    float angle = .34 * sin(phase) * smoothstep(.06,1.,-k);
    if (rigScale == 1.5 || rigScale > 5.) spinPart(p.xy, objectNormal.xy, vec2(-rigScale * .24,0.), angle);
    else spinPart(p.xz, objectNormal.xz, vec2(-rigScale * .24,0.), angle);
    if (rigScale != 1.5 && rigScale < 5.) p.x += .27 * sin(uTime * 1.1 + seed);`, [.42, 2.05, 1.5, 8.1]],
  ['eJelly', `
    float k = seed + 2.42 * uTime;
    float stroke = pow(.5 + .5 * sin(k), 3.);
    p.xz *= 1. - .18 * stroke;
    p.x += .062 * max(0., -p.y) * sin(k + 3. * p.y);
    p.y += .14 * sin(k - .65) + .09 * stroke * max(0.,p.y);`],
  ['eTurt', `
    float k = seed + 2.1 * uTime;
    float wing = max(0., abs(p.z) - .38);
    p.y += .44 * wing * sin(k + p.x) + .08 * sin(k - .8);
    p.x += .24 * wing * cos(k) + .22 * sin(.5 * k);`],
  ['eSquid', `
    float k = uTime * 3.1 + seed;
    p.x += .18 * sin(k);
    p.z += .13 * sin(k + p.x * 3.5) * smoothstep(.25,1.3,-p.x);`],
  ['eBuoy ePot eGullW eRow eSail eJetski eIce', `
    float k = uTime * 1.98 + .24 * at.x + .26 * at.z;
    p.y += .074 * sin(k) + .03 * sin(1.67 * k);
    spinPart(p.yz, objectNormal.yz, vec2(0.), rigScale * sin(k + 1.2));
    spinPart(p.xy, objectNormal.xy, vec2(0.), .018 * sin(k + .7));`, [.09,.08,.08,.05,.034,.05,.02]]
];

const rigs = new Map();
for (const [family, entries] of Object.entries({ instruments, life, marine })) {
  const cases = entries.map(([, code], i) => `if (rigId == ${i}) { ${code} }`).join(' else ');
  entries.forEach(([names, , scales], id) => names.split(' ').forEach((name, i) =>
    rigs.set(name, { family, cases, id, scale: scales?.[i] ?? 1 })));
}

function movingMaterial(base, rig) {
  return patch(base.clone(), {
    id: 'moving-' + rig.family, kit: 1, interior: base !== matOut,
    cull: base === matProp, cullR: base === matBig ? 1.2 : 0,
    uniforms: { rigId: { value: rig.id }, rigScale: { value: rig.scale } },
    vHead: `
      ${rig.family === 'instruments' ? 'attribute float aJoint;' : ''}
      uniform int rigId;
      uniform float rigScale;
      void spinPart(inout vec2 p, inout vec2 n, vec2 pivot, float angle) {
        float c = cos(angle), s = sin(angle);
        mat2 r = mat2(c,s,-s,c);
        p = pivot + r * (p - pivot);
        n = r * n;
      }`,
    vNormal: `
      vec3 p = position, objectNormal = normal;
      #ifdef USE_INSTANCING
        vec3 at = instanceMatrix[3].xyz;
      #else
        vec3 at = modelMatrix[3].xyz;
      #endif
      float seed = dot(at,vec3(.415,.67,.91));
      float lightGain = 1.;
      ${rig.cases}`,
    vBegin: 'vec3 transformed = p;',
    vPost: 'vMt.y *= lightGain;'
  });
}

export function animateProps(scene) {
  const materials = new Map();
  for (const mesh of scene.children) {
    const rig = rigs.get(mesh.name), base = mesh.material;
    if (!rig || ![matProp, matBig, matKit, matOut].includes(base)) continue;
    const key = mesh.name + ':' + base.id;
    if (!materials.has(key)) materials.set(key, movingMaterial(base, rig));
    mesh.material = materials.get(key);
    mesh.userData.upgrade = mesh.name;
  }
}
