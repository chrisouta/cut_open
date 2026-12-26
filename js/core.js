// Shared engine: the form of the current model, seeded randomness, interior light, and the shader
// patch every material uses.
//
// Units are metres. x runs along the stand (+x = bow, front of the train, Fifth Avenue), y up,
// +z = toward the viewer, where the cut comes from. Ships are modelled "flat"; the vertex shader
// bends them to their sheer (the sweep of the decks up toward bow and stern), so rooms can be boxes.
import * as THREE from 'three';

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;

let seed = 1912;
export const reseed = n => { seed = n; };
export const rnd = () => {            // mulberry32: the ship is identical on every load
  seed |= 0; seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
export const rr = (a, b) => a + rnd() * (b - a);
export const pick = a => a[Math.floor(rnd() * a.length)];

// ---- the current model's form ----
const DEF = {
  id: '', sheer: [0, 0, 100, 2.4], sheerY: [0, 1],           // rise forward, rise aft, half length, exponent; from height, over height
  hb: () => 0, hull: [-140, 140, 0, 24, 22.4],               // half breadth(x, y) and the box it is sampled in, with the height the shell stops at
  lamp: [-140, 140, 0, 32, 8, 2.75, 4], indoors: 'return 1.;', // light map box, pixels per metre, lamp radius, lamp spacing; where lamplight applies
  zone: { top: 1e4, s: 1e3, p: -1e3, span: 9, sCut: 6, pCut: -4.4 }, chunk: [45, 1e4], crowd: [70, 1e4],
  cut: { max: 16, min: -11, def: 3.4, x: [-124.06, 122], open: 46, lifted: 62, seaMin: -13 },
  bounds: { x: 150, y0: -6, y1: 62, z: 40, far: 620, near: 3 }, sun: { l: -150, r: 150, t: 52, b: -42, at: [0, 0, 0] }, target: {}
};
export const M = { ...DEF };
export const hb = (x, y) => M.hb(x, y);
export const sheer = (x, y) => { const [f, a, h, e] = M.sheer, [y0, r] = M.sheerY; return f || a ? (x > 0 ? f : a) * (Math.abs(x) / h) ** e * clamp((y - y0) / r, 0, 1) : 0; };
const patched = [];
export function setModel(form) {
  for (const k in M) delete M[k];
  Object.assign(M, DEF, form); for (const k of ['zone', 'cut', 'bounds', 'sun']) M[k] = { ...DEF[k], ...form[k] };
  seed = form.seed || 1912;
  const I = M.island; U.uIsY.value = I ? I.y : 1e4; if (I) U.uIs.value.set(...I.box);
  U.uSh.value.set(M.sheer[0], M.sheer[1], 1 / M.sheer[2], M.sheer[3]); U.uShY.value.set(M.sheerY[0], 1 / M.sheerY[1]);
  const [x0, x1, y0, y1, S] = M.lamp; U.uLB.value.set(x0, 1 / (x1 - x0), y0, 1 / (y1 - y0));
  for (const c of [lc, fc]) { c.width = Math.min(4096, Math.round((x1 - x0) * S)); c.height = Math.min(4096, Math.round((y1 - y0) * S)); }
  lx.fillStyle = fx.fillStyle = '#000'; for (const g of [lx, fx]) { g.globalCompositeOperation = 'source-over'; g.fillRect(0, 0, lc.width, lc.height); }
  U.tHull.value?.dispose(); U.tHull.value = hullTexture(); const H = M.hull; U.uHB.value.set(H[0], 1 / (H[1] - H[0]), H[2], 1 / (H[3] - H[2])); U.uHT.value = H[4]; U.uSec.value = M.sec || 0; U.uGs.value = [...String(M.id)].reduce((a, c) => (a * 7 + c.charCodeAt(0)) % 61, 3);
  GLSL_COMMON = common(M.indoors); for (const m of patched) m.needsUpdate = true;
}

// ---- shared uniforms ----
const HULL_W = 512, HULL_H = 48;
function hullTexture() {
  const d = new Uint16Array(HULL_W * HULL_H), [x0, x1, y0, y1] = M.hull;
  for (let j = 0; j < HULL_H; j++) for (let i = 0; i < HULL_W; i++)
    d[j * HULL_W + i] = THREE.DataUtils.toHalfFloat(hb(lerp(x0, x1, (i + .5) / HULL_W), lerp(y0, y1, (j + .5) / HULL_H)));
  const t = new THREE.DataTexture(d, HULL_W, HULL_H, THREE.RedFormat, THREE.HalfFloatType);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
const v4 = () => ({ value: new THREE.Vector4() });
export const U = {
  uCut: { value: 3.4 }, uX0: { value: -124 }, uX1: { value: 122 }, uTop: { value: 99 },
  uTime: { value: 0 }, uLamp: { value: 1 }, uCap: { value: 1 },
  tLight: { value: null }, tFire: { value: null }, tHull: { value: null },
  uIs: v4(), uIsY: { value: 1e4 }, uSh: v4(), uSec: { value: 0 }, uGs: { value: 0 }, uShY: { value: new THREE.Vector2(0, 1) }, uLB: v4(), uHB: v4(), uHT: { value: 1 }
};

// ---- interior light, painted into an (x, y) map of the model ----
// Hundreds of real lamps would be far too slow, so each room paints its own colour of light here.
const mk = () => document.createElement('canvas'), lc = mk(), fc = mk();
const lx = lc.getContext('2d'), fx = fc.getContext('2d');
const px = x => (x - M.lamp[0]) / (M.lamp[1] - M.lamp[0]) * lc.width, py = y => lc.height - (y - M.lamp[2]) / (M.lamp[3] - M.lamp[2]) * lc.height;
export function lightRoom(x0, x1, y0, y1, [r, g, b], k = 1, lamps = true) {
  const c = (f) => `rgb(${r * f * k | 0},${g * f * k | 0},${b * f * k | 0})`;
  const gr = lx.createLinearGradient(0, py(y1), 0, py(y0));
  gr.addColorStop(0, c(.95)); gr.addColorStop(.35, c(.72)); gr.addColorStop(1, c(.5));
  lx.fillStyle = gr;
  lx.fillRect(px(x0), py(y1), px(x1) - px(x0), py(y0) - py(y1));
  if (!lamps) return;
  lx.save(); lx.beginPath(); lx.rect(px(x0), py(y1), px(x1) - px(x0), py(y0) - py(y1)); lx.clip();
  lx.globalCompositeOperation = 'lighter';
  const n = Math.max(1, Math.round((x1 - x0) / M.lamp[6]));
  for (let i = 0; i < n; i++) {
    const cx = px(lerp(x0, x1, (i + .5) / n)), cy = py(y1 - .25), R = M.lamp[5] * lc.width / (M.lamp[1] - M.lamp[0]);
    const g2 = lx.createRadialGradient(cx, cy, 0, cx, cy, R);
    g2.addColorStop(0, c(.55)); g2.addColorStop(1, 'rgba(0,0,0,0)');
    lx.fillStyle = g2; lx.fillRect(cx - R, cy - R, R * 2, R * 2);
  }
  lx.restore();
}
export function fireGlow(x, y, rad, k = 1) {
  fx.globalCompositeOperation = 'lighter';
  const R = rad * fc.width / (M.lamp[1] - M.lamp[0]), X = px(x), Yp = py(y);
  const g = fx.createRadialGradient(X, Yp, 0, X, Yp, R);
  g.addColorStop(0, `rgb(${255 * k | 0},${104 * k | 0},${24 * k | 0})`);
  g.addColorStop(.45, `rgb(${120 * k | 0},${38 * k | 0},${6 * k | 0})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  fx.fillStyle = g; fx.fillRect(X - R, Yp - R, R * 2, R * 2);
}
export function finishLight() {
  for (const [k, c] of [['tLight', lc], ['tFire', fc]]) {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false;
    t.minFilter = t.magFilter = THREE.LinearFilter;
    U[k].value?.dispose(); U[k].value = t;
  }
}

// ---- shader patch ----
const common = indoors => /* glsl */`
uniform float uCut,uX0,uX1,uTop,uTime,uLamp,uCap,uHT,uIsY,uSec,uGs;
uniform vec4 uSh,uLB,uHB,uIs; uniform vec2 uShY;
uniform sampler2D tLight,tFire,tHull;
float sheerF(vec3 p){return (p.x>0.?uSh.x:uSh.y)*pow(abs(p.x)*uSh.z+1e-5,uSh.w)*clamp((p.y-uShY.x)*uShY.y,0.,1.);}
vec2 lampUV(vec3 p){return vec2((p.x-uLB.x)*uLB.y,(p.y-uLB.z)*uLB.w);}
float hullHB(float x,float y){return texture2D(tHull,vec2((x-uHB.x)*uHB.y,(clamp(y,uHB.z,uHT)-uHB.z)*uHB.w)).r;}
// how far lamplight applies, 0 outdoors to 1 indoors
float indoors(vec3 p){${indoors}}
bool cutAway(vec3 p){return (p.z>uCut&&p.x>uX0&&p.x<uX1)||p.y>uTop||(p.y>uIsY&&p.x>uIs.x&&p.x<uIs.y&&p.z>uIs.z&&p.z<uIs.w);}
`;
export let GLSL_COMMON = '';

// only compiled into the materials that ask for it: earth and rock faces
const GROUND = /* glsl */`
// big finds in the ground, a few metres across: 0 earth, 1 rock, 2 the Moon
float lb(float v,float w){float f=fwidth(v);return (1.-smoothstep(w,w+f*1.2,abs(fract(v-.5)-.5)))*clamp(1.-f*2.2,0.,1.);}
float sb(float d,float w){return clamp(.5-d/w,0.,1.);}
float sg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,r=b-a;return length(q-r*clamp(dot(q,r)/dot(r,r),0.,1.));}
vec3 big(vec3 c,vec2 P,float kind){
  float w=max(fwidth(P.x),fwidth(P.y));if(w>.62)return c;float K=clamp(1.7-w*2.7,0.,1.);
  vec2 S=vec2(25.,14.),g=floor(P/S);if(dh(g+47.+uGs)>(kind>1.5?.42:.80))return c;
  vec2 e=(fract(P/S)-.5)*S-(vec2(dh(g+43.+uGs),dh(g+44.+uGs))-.5)*vec2(11.,5.);float an=(dh(g+46.+uGs)-.5)*.5;if(dh(g+45.+uGs)>.5)e.x=-e.x;
  bool up=(g.y+.5)*S.y>-15.&&kind<.5;float h=dh(g+41.+uGs),h2=dh(g+42.+uGs);int T=up?(h<.28?0:h<.46?1:h<.62?2:h<.84?3:4):kind>1.5?5:(h<.36?3:h<.56?4:5);
  if(T>=3)e=mat2(cos(an),sin(an),-sin(an),cos(an))*e;if(abs(e.x)>6.6||abs(e.y)>4.)return c;vec3 o=c;
  if(T==0){ // a burrow, somebody asleep in it
    float A=(length(e/vec2(1.25,.62))-1.)*.62,B=(length((e-vec2(2.5,.7))/vec2(.7,.4))-1.)*.4,C=(length((e-vec2(-2.3,-.35))/vec2(.66,.38))-1.)*.38;
    float d=min(min(A,min(B,C)),min(min(sg(e,vec2(.9,.1),vec2(2.2,.6)),sg(e,vec2(-1.,-.1),vec2(-1.9,-.3))),min(sg(e,vec2(2.8,.8),vec2(3.6,2.2)),sg(e,vec2(3.6,2.2),vec2(3.2,3.9))))-.17);
    c*=1.-.35*sb(d-.10,w+.12);vec3 in3=mix(vec3(.17,.11,.07),vec3(.30,.20,.13),clamp(-e.y*1.2+.3,0.,1.));
    in3=mix(in3,vec3(.80,.64,.32)*(.75+.4*dn(vec2(e.x*30.,e.y*9.))),sb(e.y+.34-.04*sin(e.x*9.),w)*step(A,0.));
    vec3 f=h2<.4?vec3(.86,.44,.16):h2<.7?vec3(.50,.50,.52):vec3(.60,.45,.32);float bd=(length((e-vec2(-.05,-.24))/vec2(.50,.27))-1.)*.27;in3=mix(in3,f*(.82+.3*clamp(e.y*2.+.8,0.,1.)),sb(bd,w));
    in3=mix(in3,f*.8,sb(sg(e,vec2(-.42,-.34),vec2(.18,-.42))-.10,w));in3=mix(in3,vec3(.95),sb(sg(e,vec2(.12,-.42),vec2(.24,-.40))-.09,w)*step(h2,.4));
    vec2 q=e-vec2(.38,-.27);in3=mix(in3,f,max(sb(length(q)-.17,w),max(sb(length(q-vec2(-.09,.17))-(h2<.7?.06:.05),w),sb(length(q-vec2(.07,.18))-(h2<.7?.06:.05),w))));if(h2>.4&&h2<.7)in3=mix(in3,vec3(.96),sb(length(q)-.16,w)*step(.045,abs(abs(q.x)-.02)*step(-.1,q.y)));
    in3=mix(in3,vec3(.08),max(sb(sg(q,vec2(-.09,.01),vec2(-.03,.0))-.012,w),sb(sg(q,vec2(.05,.0),vec2(.11,.01))-.012,w))+sb(length(q-vec2(.02,-.08))-.03,w));
    vec2 n=fract((e-vec2(-2.3,-.5))*6.)-.5;in3=mix(in3,vec3(.72,.46,.20),step(C,0.)*step(e.y,-.36)*sb((length(n)-.42)/6.,w));n=fract((e-vec2(2.5,.4))*5.)-.5;in3=mix(in3,vec3(.90,.50,.18),step(B,0.)*step(e.y,.52)*sb((length(n*vec2(.5,1.5))-.36)/5.,w));
    c=mix(c,in3,sb(d,w));}
  else if(T==1){ // a buried vault of old brick with something shiny on the floor
    float r=length(e-vec2(0.,.2)),O=e.y>.2?r-2.2:max(abs(e.x)-2.2,-1.5-e.y),I=e.y>.2?r-1.8:max(abs(e.x)-1.8,-1.15-e.y);vec2 u=e.y>.2?vec2(atan(e.y-.2,e.x)*7.,r*5.):vec2(e.x*3.2,e.y*5.);u.x+=.5*mod(floor(u.y),2.);
    vec3 bk=mix(vec3(.60,.34,.24),vec3(.72,.46,.32),dh(floor(u)+3.));bk=mix(bk,vec3(.80,.74,.62),max(lb(u.x,.05),lb(u.y,.09))*.8);vec3 in3=mix(vec3(.10,.08,.08),vec3(.24,.19,.16),clamp(.4-e.y*.4,0.,1.));
    float hp=-1.15+.55*exp(-pow((e.x+.7)*1.5,2.))+.12*dn(e*3.);in3=mix(in3,mix(vec3(.46,.38,.30),vec3(.60,.52,.42),dh(floor(e*5.))),sb(e.y-hp,w));in3=mix(in3,vec3(.86,.82,.74)*(.8+.2*step(.3,fract(e.x*7.))),sb(max(abs(e.x-.35)-.17,abs(e.y+.45)-.7),w));in3=mix(in3,vec3(.90,.86,.78),sb(max(abs(e.x-.35)-.26,abs(e.y-.28)-.07),w));
    vec2 q=e-vec2(1.1,-.9);in3=mix(in3,vec3(.42,.25,.12)*(1.-.4*lb(q.y*7.,.12)),sb(max(abs(q.x)-.42,abs(q.y)-.25),w));in3=mix(in3,vec3(1.,.80,.28)*(.75+.5*dh(floor(q*24.))),sb(length((q-vec2(0.,.25))*vec2(1.,2.2))-.36,w)*step(.22,q.y));
    c*=1.-.3*sb(O-.12,w+.15);c=mix(c,mix(bk,in3,sb(I,w)),sb(O,w)*(1.-.0));if(dh(g+3.+uGs)>.5&&e.x>1.&&e.y>.4)c=mix(c,o,sb(-(length(e-vec2(1.9,1.7))-.9-.2*dn(e*4.)),w)*0.+sb(length(e-vec2(1.9,1.7))-.8-.3*dn(e*4.),w));}
  else if(T==2){ // a ship laid in the earth long ago
    vec2 q=e-vec2(0.,.4);float H=(length(q/vec2(4.4,1.55))-1.)*1.55,in2=(length(q/vec2(4.1,1.3))-1.)*1.3;float d=max(H,q.y);vec3 pl=vec3(.40,.26,.15)*(.85+.3*dn(vec2(q.x*3.,q.y*22.)));pl*=1.-.4*lb((length(q/vec2(4.4,1.55)))*9.,.10);
    c*=1.-.25*sb(d-.12,w+.15);c=mix(c,mix(pl,o*.72,sb(max(in2,q.y),w)),sb(d,w));c=mix(c,vec3(.36,.23,.13),sb(max(abs(fract(q.x*1.3)-.5)/1.3-.05,max(in2,q.y)),w)*.75);
    float pr=min(sg(q,vec2(4.25,-.1),vec2(4.9,.9)),min(sg(q,vec2(4.9,.9),vec2(4.7,1.5)),sg(q,vec2(4.7,1.5),vec2(4.3,1.4))));c=mix(c,vec3(.40,.26,.15),sb(min(pr,min(sg(q,vec2(-4.25,-.1),vec2(-4.8,.9)),sg(q,vec2(.2,-1.1),vec2(.2,1.3))))-.11,w));
    float sx=clamp(floor(q.x/.72+.5),-4.,4.);vec2 s=q-vec2(sx*.72,-.08);float sr=length(s);vec3 sc=mod(sx,2.)<.5?vec3(.70,.22,.16):vec3(.86,.68,.28);sc=mix(sc,vec3(.88,.84,.74),step(.0,s.x*s.y)*.8);sc=mix(sc,vec3(.62,.64,.64),step(sr,.09));c=mix(c,sc,sb(sr-.31,w));
    vec2 m=q-vec2(-1.2,-.85);c=mix(c,vec3(.98,.80,.30),sb(max(length(m)-.2,-m.y),w)+sb(sg(q,vec2(.8,-1.),vec2(1.9,-.92))-.03,w)+sb(length((m-vec2(3.3,.1))*vec2(1.,1.6))-.14,w));}
  else if(T==3){ // a sea reptile
    float sy=.38*sin(e.x*.5+h2*3.),y=e.y-sy,ax=abs(e.x);float th=.05+.10*exp(-e.x*e.x*.22),v=.75+.25*smoothstep(.1,.2,abs(fract(e.x*4.5)-.5));float d=max(abs(y)-th*v,ax-5.2);
    float L=1.25*sqrt(max(0.,1.-pow((e.x+.05)/1.9,2.))),xx=e.x+.22*y*y;d=min(d,max(max(abs(fract(xx*3.1)-.5)/3.1-.045,y-.02),-y-L));
    for(int i=0;i<4;i++){vec2 a=vec2(i<2?1.55:-1.75,-.15),dr=i==0?vec2(.55,-1.):i==1?vec2(1.,-.55):i==2?vec2(-.5,-1.):vec2(-1.,-.45);vec2 q=vec2(e.x,y)-a;dr=normalize(dr);float u=dot(q,dr),t=dot(q,vec2(-dr.y,dr.x));d=min(d,max(max(abs(u-.35)-.33,abs(t)-.09),0.));float fw2=.30*sqrt(max(0.,1.-pow((u-1.35)/.72,2.)));d=min(d,max(max(abs(t)-fw2,abs(u-1.35)-.70),max(.028-abs(fract(t*7.)-.5)/7.,.028-abs(fract(u*4.+t)-.5)/4.)));}
    vec2 s=vec2(e.x-5.55,y);float sk=max((length(s*vec2(.62,1.55))-.42)*.7,-(length(s-vec2(-.1,.08))-.08));sk=max(sk,.02-abs(s.y+.07+.03*s.x)+.05*step(s.x,-.1));d=min(d,sk);
    c*=1.-.22*K*sb(d-.12,w+.22);c=mix(c,vec3(.93,.88,.76)*(.88+.16*dn(P*9.)),sb(d,w));}
  else if(T==4){ // an ammonite as big as a cartwheel
    float r=length(e),A=atan(e.y,e.x),R=1.15+.6*h2;float sp=fract(A/6.2832+log(max(r,.03))*1.25);vec3 a=mix(vec3(.62,.44,.28),vec3(.84,.70,.50),smoothstep(.0,.5,sp)*smoothstep(1.,.6,sp));a*=1.-.40*smoothstep(.12,.0,min(sp,1.-sp));a*=1.-.22*smoothstep(.25,.5,abs(fract(A*4.6+log(max(r,.03))*4.)-.5));a=mix(a,vec3(.75,.55,.80),.25*h2);c*=1.-.3*sb(r-R-.08,w+.14);c=mix(c,a,sb(r-R,w));}
  else { // a hollow with water in it and crystals growing from the walls
    float R=(length(e/vec2(3.9+h2,1.5))-1.)*1.5+1.1*(dn(e*vec2(.7,.9)+g*3.+uGs)-.5)+.25*(dn(e*2.7+g)-.5);c*=1.-.3*sb(R-.15,w+.2);vec3 cc=kind>1.5?vec3(.62,.86,1.):h2>.6?vec3(.60,.36,.86):h2>.3?vec3(.30,.76,.84):vec3(.95,.72,.34);
    vec3 in3=mix(vec3(.10,.09,.11),vec3(.22,.20,.22),clamp(.5-e.y*.35,0.,1.))+cc*.10;float tp=1.5*sqrt(max(0.,1.-pow(e.x/(3.9+h2),2.))),fx=abs(fract(e.x*1.9+.3*dn(e.xx*.7))-.5)*2.,sl=pow(dh(vec2(floor(e.x*1.9+.3*dn(e.xx*.7)),7.+uGs)),2.6)*1.5;in3=mix(in3,vec3(.52,.47,.41)*(.8+.3*fx)*(kind>1.5?1.3:1.),sb((tp-e.y)-sl*(1.-fx*(1.6+sl)),w));
    float cx=abs(fract(e.x*2.7)-.5)*2.,cl=.12+1.1*pow(dh(vec2(floor(e.x*2.7),3.+uGs)),2.);float cd=(e.y+tp)-cl*(1.-cx);in3=mix(in3,cc*(.65+.7*step(.0,fract(e.x*2.7)-.5)),sb(cd,w)*smoothstep(.8,1.6,abs(e.x)));
    if(kind<1.5){float wl=-.55+.03*sin(e.x*3.+uTime);vec3 wt=mix(vec3(.16,.52,.60),vec3(.05,.22,.32),clamp((wl-e.y)*1.1,0.,1.));in3=mix(in3,wt,sb(e.y-wl,w)*.88);in3+=.35*sb(abs(e.y-wl)-.015,w);vec2 q=e-vec2(1.4*sin(uTime*.12+h*9.),-.95);float fd=cos(uTime*.12+h*9.)>0.?1.:-1.;q.x*=fd;in3=mix(in3,vec3(.95,.86,.84),max(sb(length(q*vec2(.55,1.4))-.11,w),sb(max(abs(q.x+.26)-.07,abs(q.y)-(.02-(q.x+.2)*.6)),w)));}
    c=mix(c,in3,sb(R,w));}
  return mix(o,c,K);}
// solid rock: blocks with fine cracks between them, grain, a vein of quartz, and once in a while a geode
vec3 rk(vec3 c,vec2 p){
  float fw=max(fwidth(p.x),fwidth(p.y)),k1=clamp(1.-fw*1.5,0.,1.),k2=clamp(1.-fw*8.,0.,1.);if(k1<=0.)return big(c,p,1.);
  vec2 w=p+.9*vec2(dn(p*.6),dn(p*.6+9.))-.45;
  for(int s=0;s<2;s++){vec2 q=w*(s==0?vec2(.42,.6):vec2(1.35,1.8)),i=floor(q),f=q-i;float a=9.,b=9.;vec2 id=vec2(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=g+vec2(dh(i+g),dh(i+g+17.))*.86-f;float d=dot(o,o);if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d;}
    float e=sqrt(b)-sqrt(a),k=s==0?k1:clamp(1.-fw*4.,0.,1.);c*=1.+(dh(id+3.)-.5)*(s==0?.20:.13)*k;c*=1.-(s==0?.34:.20)*k*smoothstep(s==0?.05:.07,.0,e);c*=1.+.10*k*smoothstep(.16,.07,e)*step(.07,e);}
  float v=abs(sin(p.x*.19+p.y*.37+4.*dn(p*.12)));c=mix(c,vec3(.90,.88,.83),smoothstep(.028,.010,v)*k1*.55);
  vec2 gq=p/vec2(11.,8.),gi=floor(gq),gf=(gq-gi-.5)*vec2(11.,8.)-(vec2(dh(gi+5.),dh(gi+8.))-.5)*vec2(7.,4.);float r=length(gf*vec2(.8,1.))*(1.+.12*sin(atan(gf.y,gf.x)*5.)),R=.45+.5*dh(gi+2.);
  if(dh(gi)>.74&&r<R){vec3 cr=dh(gi+1.)>.6?vec3(.58,.30,.82):dh(gi+1.)>.3?vec3(.25,.66,.80):vec3(.86,.62,.24);float an=atan(gf.y,gf.x);vec3 g=r>R*.86?c*.55:r>R*.74?vec3(.88,.85,.80):cr*(.55+.75*dh(vec2(floor(an*5.),floor(r*9.))));if(r<R*.26)g=cr*.22;c=mix(c,g,k1);}
  c=big(c,p,1.);c*=1.+(dh(floor(p*34.))-.5)*.26*k2;c*=1.+(dn(p*5.)-.5)*.14*k1;return c;}
`;

const PATTERNS = /* glsl */`
float ln(float v,float w){float f=fwidth(v);float d=abs(fract(v-.5)-.5);return (1.-smoothstep(w,w+f*1.2,d))*clamp(1.-f*2.2,0.,1.);}
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float hs(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);float a=mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);return clamp((a-.5)*1.35+.5,0.,1.);}
// pattern: q = metres across the face, sz = face size, a/b = the two colours
vec3 pattern(float id,vec2 q,vec2 sz,vec3 a,vec3 b){
  float fw=max(fwidth(q.x),fwidth(q.y));
  if(id<.5) return a;
  if(id<1.5){ // planking along x
    vec2 u=vec2(q.x/4.,q.y/.18);float r=floor(u.y);
    float t=h1(vec2(r,floor(u.x+h1(vec2(r,3.)))));
    vec3 c=mix(a,b,t*.55*clamp(1.-fw*5.,0.25,1.));
    return mix(c,b*.45,ln(u.y,.05)*.8);}
  if(id<2.5){ // checker tile
    vec2 u=q/.45;float k=mod(floor(u.x)+floor(u.y),2.);k=mix(k,.5,clamp(fw*3.,0.,1.));
    return mix(a,b,k)*(1.-.35*max(ln(u.x,.02),ln(u.y,.02)));}
  if(id<3.5){ // carved panelling with wainscot
    float y=q.y;vec3 c=a;
    float n=max(1.,floor(sz.x/.85+.5));float px=fract(q.x/sz.x*n);float dx=min(px,1.-px)*sz.x/n;
    float lo=step(y,.95);float dy=lo>.5?min(y-.14,.88-y):min(y-1.04,sz.y-.32-y);
    float d=min(dx-.07,dy);float e=max(fw,.012);
    float inr=smoothstep(0.,e,d);c=mix(a,b,inr*.55);
    c*=1.+.28*(smoothstep(0.,e,d)-smoothstep(.035,.035+e,d))*clamp(1.-fw*9.,0.,1.);
    c=mix(c,b*1.25,smoothstep(e,0.,abs(y-.98)-.02));
    c=mix(c,b*1.3,step(sz.y-.24,y)*(.6+.4*step(.5,fract(q.x*4.))*clamp(1.-fw*8.,0.,1.)));
    return c;}
  if(id<4.5){ // striped wallpaper over a white dado
    float s=step(.5,fract(q.x/.3));s=mix(s,.5,clamp(fw*5.,0.,1.));
    vec3 c=mix(a,b,s*.75);
    vec2 u=vec2(q.x/.3-.25,q.y/.3);vec2 g=fract(u)-.5;c=mix(c,b*.8,smoothstep(.13,.08,length(g))*clamp(1.-fw*12.,0.,1.));
    vec3 w=vec3(.82,.79,.72);
    c=mix(c,w,step(q.y,.85));c=mix(c,w*.7,smoothstep(.03,0.,abs(q.y-.87)));
    c=mix(c,w,step(sz.y-.2,q.y));return c;}
  if(id<5.5){ // riveted steel plate
    vec2 u=vec2(q.x/2.4+.5*mod(floor(q.y/1.25),2.),q.y/1.25);
    vec3 c=a*(.95+.1*h1(floor(u)));
    c=mix(c,b,.55*max(ln(u.x,.006),ln(u.y,.010)));
    vec2 r=vec2(fract(q.x/.14)-.5,(fract(u.y)-.06)*1.25/.14);
    c*=1.-.35*smoothstep(.32,.18,length(r))*clamp(1.-fw*14.,0.,1.);
    float st=h1(vec2(floor(q.x*3.),1.));c*=1.-.12*st*smoothstep(0.,.9,1.-fract(u.y));return c;}
  if(id<6.5){ // glazed tile with a patterned frieze
    vec2 u=q/.16;vec3 c=mix(a,b,.25*h1(floor(u))*clamp(1.-fw*6.,0.,1.));
    c*=1.-.3*max(ln(u.x,.05),ln(u.y,.05));
    float z=step(1.25,q.y)*step(q.y,1.65);
    vec2 g=abs(fract(q/.4)-.5);float m=step(g.x+g.y,.32);m=mix(m,.5,clamp(fw*4.,0.,1.));
    return mix(c,mix(b,vec3(.75,.6,.25),m),z);}
  if(id<7.5){ // carpet
    vec2 u=q/1.1;vec2 g=fract(u)-.5;float r=length(g);float an=atan(g.y,g.x);
    float m=smoothstep(.02,-.02,r-.3-.06*cos(an*8.))-smoothstep(.02,-.02,r-.2-.04*cos(an*8.))+smoothstep(.02,-.02,r-.09);
    vec2 g2=fract(u+.5)-.5;m+=smoothstep(.02,-.02,abs(g2.x)+abs(g2.y)-.14);
    m=mix(m,.3,clamp(fw*2.,0.,1.));
    vec2 e=min(q,sz-q);float bd=step(min(e.x,e.y),.3);
    return mix(mix(a,b,clamp(m,0.,1.)*.8),b,bd*.75*step(1.8,min(sz.x,sz.y)));}
  if(id<8.5){ // linoleum tile, dining saloon
    vec2 u=q/.9;vec2 g=abs(fract(u)-.5);float k=step(max(g.x,g.y),.34);float s=step(g.x+g.y,.3);
    k=mix(k,.5,clamp(fw*1.5,0.,1.));s=mix(s,.3,clamp(fw*1.5,0.,1.));
    vec3 c=mix(a,b,k);return mix(c,vec3(.80,.72,.56),s*.9);}
  if(id<9.5){ // firebrick
    vec2 u=vec2(q.x/.3+.5*mod(floor(q.y/.11),2.),q.y/.11);
    return mix(mix(a,b,h1(floor(u))*.6),a*.35,max(ln(u.x,.04),ln(u.y,.1))*.8);}
  if(id<10.5){ // chequer plate / grating
    vec2 u=q/.12;float k=max(ln(u.x,.18),ln(u.y,.18));return mix(a,b,k*.8);}
  if(id<11.5){ // tongue-and-groove boarding, painted
    vec3 c=mix(a,a*.62,ln(q.x/.16,.05)*.8);c=mix(c,b,step(q.y,1.1)*.8);
    return mix(c,b*.6,smoothstep(.03,0.,abs(q.y-1.12)));}
  if(id<12.5){ // parquet
    vec2 u=q/.5;float k=mod(floor(u.x)+floor(u.y),2.);vec2 f=k>.5?u:u.yx;
    float t=h1(vec2(floor(f.x*5.),floor(f.y)));return mix(mix(a,b,t*.7*clamp(1.-fw*4.,0.2,1.)),b*.5,ln(f.x*5.,.05)*.5);}
  if(id>13.5&&id<14.5){ // coursed stone blocks
    float r=floor(q.y/.42);vec2 u=vec2(q.x/.95+.5*mod(r,2.)+.2*h1(vec2(r,7.)),q.y/.42);vec3 c=mix(a,b,h1(floor(u)));c*=.95+.09*h1(floor(q*4.));return c*(1.-.32*max(ln(u.x,.03),ln(u.y,.06)));}
  if(id>14.5&&id<15.5){ // timber frame with plaster between
    vec2 g=vec2(fract(q.x/1.5+.5)-.5,fract(q.y/1.45+.5)-.5)*vec2(1.5,1.45);float k=step(abs(g.x),.09)+step(abs(g.y),.09);float cel=floor(q.x/1.5+.5)+floor(q.y/1.45+.5);vec2 f=vec2(fract(q.x/1.5),fract(q.y/1.45));float dg=h1(vec2(floor(q.x/1.5),floor(q.y/1.45)));if(dg>.6)k+=step(abs(f.x-(dg>.8?f.y:1.-f.y)),.07);
    return mix(a*(.95+.08*h1(floor(q*5.))),b,clamp(k,0.,1.));}
  if(id>15.5&&id<16.5){ // thatch, shingles or tiles in rows
    float r=floor(q.y/.3);vec2 u=vec2(q.x/.26+.5*mod(r,2.),q.y/.3);vec3 c=mix(a,b,h1(floor(u)));return c*(1.-.4*smoothstep(.75,1.,fract(u.y))-.2*ln(u.x,.05));}
  // girder plate with lightening holes
  vec2 g=vec2((fract(q.x/1.83)-.5)*1.83,q.y-sz.y*.5);float o=smoothstep(1.,.92,length(g/vec2(.55,.42)));
  return mix(a,b,o);
}
`;

// fine grain, wear and relief laid over the flat colours, faded out before it could shimmer
const DETAIL = /* glsl */`
float dh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float dn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(dh(i),dh(i+vec2(1.,0.)),f.x),mix(dh(i+vec2(0.,1.)),dh(i+vec2(1.,1.)),f.x),f.y);}
vec2 dq(vec3 p,vec3 n){vec3 a=abs(n);return a.y>max(a.x,a.z)?p.xz:(a.x>a.z?p.zy:p.xy);}
vec3 kitWear(vec3 c,vec3 p,vec3 n,float mt,float outd){
  vec2 q=dq(p,n);float fw=max(fwidth(q.x),fwidth(q.y)),k1=clamp(1.-fw*9.,0.,1.),k2=clamp(1.-fw*1.1,0.,1.),v=1.;
  if(k2>0.){v+=(dn(q*1.7+3.)*.6+dn(q*.42)*.4-.5)*.17*k2;if(outd>.5&&abs(n.y)<.6)v*=1.-.13*smoothstep(.35,.9,dn(vec2(q.x*2.1,q.y*.13)))*k2;}
  if(k1>0.){float s=max(c.r,max(c.g,c.b))+1e-3,rg=(c.r-c.g)/s,br=smoothstep(.15,.40,(c.r-c.b)/s)*smoothstep(.10,.25,rg)*(1.-smoothstep(.70,.82,rg))*(1.-step(.4,mt));
    float gr=dn(vec2(q.x*2.2,q.y*34.))*.65+dn(vec2(q.x*6.,q.y*95.))*.35;v*=1.+mix((dn(q*30.)-.5)*.10,(gr-.5)*.50,br)*k1;if(mt>.4)v*=1.+(dn(vec2(q.x*3.,q.y*80.))-.5)*.26*k1;}
  return c*v;}
vec3 bump(vec3 N,vec3 P,float h,float k){vec3 sx=dFdx(P),sy=dFdy(P),r1=cross(sy,N),r2=cross(N,sx);float d=dot(sx,r1),ad=abs(d);if(ad<1e-10)return N;vec2 g=clamp(vec2(dFdx(h),dFdy(h)),-.25,.25);vec3 o=(g.x*r1+g.y*r2)*k/ad;float l=length(o);if(l>.9)o*=.9/l;return normalize(N-sign(d)*o);}
`;
// what a wall or floor is made of, seen where the cut goes through it: planks, blocks, plate, or concrete with its bars
const SECTION = /* glsl */`
vec3 section(float id,vec2 p,float th,vec3 a,float k){
  vec3 b=mix(a*.5+.02,vec3(.93,.88,.78),k);float fw=max(fwidth(p.x),fwidth(p.y)),f=clamp(1.-fw*5.,0.,1.),g=clamp(1.-fw*14.,0.,1.);if(th<.12||f<=0.)return b;
  if(uSec>.5){b=mix(b,vec3(.60,.66,.70),.5);vec2 u=vec2(p.x/.16,p.y/.139);vec2 r=vec2(1.,1.732),h=r*.5,x=mod(u,r)-h,y=mod(u-h,r)-h,q=dot(x,x)<dot(y,y)?x:y;float e=.5-max(abs(q.x),dot(abs(q),vec2(.5,.866)));float pipe=smoothstep(.075,.065,length(vec2(fract(p.x/1.3)-.5,0.)*vec2(1.3,1.)+vec2(0.,fract(p.y/.45)*.45-.22)));b*=1.-.40*f*(1.-smoothstep(.03,.10,e));return mix(b,mod(floor(p.x/1.3),2.)>.5?vec3(.16,.45,.62):vec3(.78,.50,.16),pipe*f);}
  if((id>.5&&id<1.5)||(id>2.5&&id<3.5)||(id>10.5&&id<12.5)||(id>14.5&&id<16.5)){vec2 u=vec2(p.x/.34+.5*mod(floor(p.y/.2),2.),p.y/.2);vec2 c=fract(u)-.5;float r=length(c*vec2(.34,.2)+vec2(.03,.12)*(dh(floor(u))-.5)*4.);b=mix(b,vec3(.66,.47,.29),.55)*(.9+.2*dh(floor(u)));b*=1.-.22*g*smoothstep(.3,1.,sin(r*170.)*.5+.5);return b*(1.-.45*f*max(ln(u.x,.03),ln(u.y,.05)));}
  if(id>13.5&&id<14.5||(id>8.5&&id<9.5)){float h=id<10.?.12:.36,w=id<10.?.28:.62;vec2 u=vec2(p.x/w+.5*mod(floor(p.y/h),2.)+.2*dh(vec2(floor(p.y/h),3.)),p.y/h);b*=.84+.24*dh(floor(u));b*=.94+.12*dn(p*17.);return b*(1.-.30*f*max(ln(u.x,.035),ln(u.y,.05)));}
  if((id>4.5&&id<5.5)||(id>9.5&&id<10.5)){return b*(1.-.35*f*ln((p.x+p.y)/.16,.22));}
  float ag=dn(p*11.),sp=step(.80,dh(floor(p*21.)))*smoothstep(.46,.30,length(fract(p*21.)-.5));b*=.93+.12*ag;b=mix(b,b*mix(.72,1.12,dh(floor(p*21.)+5.)),sp*g);
  if(th>.24){vec2 c=vec2(fract(p.x/.5)-.5,fract(p.y/.25)-.5)*vec2(.5,.25);float r=length(c);b=mix(b,vec3(.30,.20,.15),smoothstep(.032,.022,r)*f*.85);b=mix(b,vec3(.62,.44,.32),smoothstep(.016,.008,length(c+vec2(.006,-.006)))*g);}
  return b;}
`;

export function patch(mat, o = {}) {
  mat.side = o.side ?? THREE.DoubleSide;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    let v = s.vertexShader, f = s.fragmentShader;
    v = v.replace('#include <common>', `#include <common>
      ${GLSL_COMMON}
      varying vec3 vF; varying vec3 vN2; varying vec3 vMt;
      ${o.kit ? 'attribute vec3 aM;varying vec3 vLp;varying vec3 vLn;' : ''}
      ${o.surface ? 'attribute vec3 iS;attribute vec3 iA;attribute vec3 iB;attribute vec3 iP;varying vec3 vA;varying vec3 vB;varying vec2 vQ;varying vec2 vSz;varying float vPat;varying float vCapK;varying vec2 vTh;' : ''}
      ${o.kit || o.surface ? '' : 'attribute float aR;'}
      ${o.vHead || ''}`);
    if (o.vNormal) v = v.replace('#include <beginnormal_vertex>', o.vNormal);
    if (o.vBegin) v = v.replace('#include <begin_vertex>', o.vBegin);
    if (o.kit) v = v.replace('#include <color_vertex>', `
      vColor=vec3(1.);
      #ifdef USE_COLOR
        vColor=color;
      #endif
      #ifdef USE_INSTANCING_COLOR
        vColor=mix(vColor,vColor*instanceColor,mod(aM.z,2.));
      #endif`);
    v = v.replace('#include <project_vertex>', `
      vec4 wp4=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wp4=instanceMatrix*wp4;
      #endif
      wp4=modelMatrix*wp4; vF=wp4.xyz;
      vMt=${o.kit ? 'aM' : 'vec3(' + (o.metal ?? 0).toFixed(2) + ',0.,0.)'};
      vN2=objectNormal;
      #ifdef USE_INSTANCING
        vN2=mat3(instanceMatrix)*vN2;
      #endif
      vN2=normalize(mat3(modelMatrix)*vN2);
      ${o.cull ? 'vec3 org=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz; bool gone=cutAway(org+vec3(0.,.12,-.05));' : ''}
      ${o.cullR ? `vec3 org=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz; bool gone=org.z-${o.cullR.toFixed(2)}>uCut&&org.x>uX0&&org.x<uX1;` : ''}
      ${o.surface ? `
        vec3 lp=position*iS; vec3 an=abs(normal);
        if(an.y>.5){vQ=lp.xz+iS.xz*.5;vSz=iS.xz;} else if(an.z>.5){vQ=lp.xy+iS.xy*.5;vSz=iS.xy;} else {vQ=lp.zy+iS.zy*.5;vSz=iS.zy;}
        vA=iA;vB=iB;vPat=iP.x;vCapK=iP.y;vTh=vec2(min(iS.x,min(iS.y,iS.z)),iP.z);` : ''}
      ${o.kit ? 'vLp=transformed;vLn=objectNormal;' : ''}
      ${o.vPost || ''}
      wp4.y+=sheerF(vF);
      vec4 mvPosition=viewMatrix*wp4;
      gl_Position=projectionMatrix*mvPosition;
      {float zr=${o.kit ? 'floor(aM.z*.5)' : o.surface ? '5.+clamp(floor(log2(max(iS.x*iS.y,max(iS.y*iS.z,iS.x*iS.z)))*.5),0.,4.)+.5*step(.5,fract(dot(instanceMatrix[3].xyz,vec3(.713,.377,.531))))' : `${(o.layer ?? 10).toFixed(1)}+aR`};
      ${o.cap === false || o.noclip ? '' : 'if(dot(vN2,wp4.xyz-cameraPosition)>0.)zr-=5.;'}
      gl_Position.z+=zr*4.8e-7*gl_Position.w;}   // which of two surfaces in one plane is in front, see layer() in kit.js; the inside of a cut solid comes before what it touches
      ${o.cull || o.cullR ? 'if(gone) gl_Position=vec4(2.,2.,2.,1.);' : ''}
      ${o.vEnd || ''}`);
    v = v.replace('#include <worldpos_vertex>', `
      #if defined(USE_ENVMAP)||defined(DISTANCE)||defined(USE_SHADOWMAP)||defined(USE_TRANSMISSION)||NUM_SPOT_LIGHT_COORDS>0
        vec4 worldPosition=wp4;
      #endif`);
    f = f.replace('#include <common>', `#include <common>
      ${GLSL_COMMON}
      varying vec3 vF; varying vec3 vN2; varying vec3 vMt;
      ${o.surface ? 'varying vec3 vA;varying vec3 vB;varying vec2 vQ;varying vec2 vSz;varying float vPat;varying float vCapK;varying vec2 vTh;' + PATTERNS + DETAIL + SECTION : ''}
      ${o.hull ? PATTERNS + DETAIL : ''}${o.kit ? 'varying vec3 vLp;varying vec3 vLn;' + DETAIL : ''}
      ${/\b(rk|big)\(/.test((o.fColor || '') + (o.capColor || '')) ? GROUND : ''}
      ${o.fHead || ''}`);
    f = f.replace('#include <clipping_planes_fragment>', `
      ${o.cull || o.noclip ? '' : o.keepX ? `if((cutAway(vF)&&vF.x>${o.keepX[0].toFixed(2)}&&vF.x<${o.keepX[1].toFixed(2)})||vF.y>uTop) discard;` : 'if(cutAway(vF)) discard;'}
      ${o.inHull ? 'if(vF.y<uHT+.1&&abs(vF.z)>hullHB(vF.x,vF.y)-.16) discard;' : ''}`);
    f = f.replace('#include <color_fragment>', `#include <color_fragment>
      ${o.surface ? `diffuseColor.rgb=pattern(vPat,vQ,vSz,vA,vB);float hgt=dot(diffuseColor.rgb,vec3(.33));
        {float fw=max(fwidth(vQ.x),fwidth(vQ.y)),k1=clamp(1.-fw*9.,0.,1.),k2=clamp(1.-fw*1.1,0.,1.);vec3 c=diffuseColor.rgb;c*=1.+(dn(vQ*1.3+vF.y*.7)*.6+dn(vQ*.37+7.)*.4-.5)*.18*k2;if(k1>0.)c*=1.+(dn(vQ*27.)-.5)*.10*k1;
        if(min(vSz.x,vSz.y)>1.4){float ey=min(vQ.y,vSz.y-vQ.y),ex=vTh.y>.5?9.:min(vQ.x,vSz.x-vQ.x);c*=(.76+.24*smoothstep(0.,.7,ey))*(.80+.20*smoothstep(0.,.7,ex));}diffuseColor.rgb=c;}` : ''}
      ${o.kit ? `diffuseColor.rgb=kitWear(diffuseColor.rgb,vLp,normalize(vLn),vMt.x,${o.interior ? '0.' : '1.'});` : ''}
      ${o.fColor || ''}
      ${o.hull && !String(o.id).startsWith('wt') ? '{vec2 q=dq(vF,normalize(vN2));float fw=max(fwidth(q.x),fwidth(q.y));diffuseColor.rgb*=1.+(dn(q*1.9)*.5+dn(q*.33)*.5-.5)*.16*clamp(1.-fw*1.1,0.,1.)+(dn(q*13.)-.5)*.12*clamp(1.-fw*6.,0.,1.);}' : ''}`);
    if (o.surface) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {float fw=max(fwidth(vQ.x),fwidth(vQ.y));if(fw<.06&&vPat>.5)normal=bump(normal,-vViewPosition,hgt,.030*clamp(1.-fw*16.,0.,1.));}`);
    f = f.replace('#include <roughnessmap_fragment>', o.surface ? 'float roughnessFactor=(vPat>1.5&&vPat<2.5)||(vPat>5.5&&vPat<6.5)||(vPat>7.5&&vPat<8.5)?.38:(vPat>.5&&vPat<1.5)||(vPat>11.5&&vPat<12.5)?.55:roughness;' : 'float roughnessFactor=mix(roughness,.34,vMt.x);');
    f = f.replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMt.x*.75;');
    f = f.replace('#include <emissivemap_fragment>', `
      totalEmissiveRadiance+=diffuseColor.rgb*vMt.y;
      ${o.interior ? `{
        vec2 luv=lampUV(vF);
        vec3 lamp=texture2D(tLight,luv).rgb; lamp*=lamp;
        vec3 fr=texture2D(tFire,luv).rgb;
        float fl=.82+.18*sin(uTime*9.+vF.x*1.7)*sin(uTime*5.3+vF.z*2.1);
        float inn=indoors(vF)${o.edge ? '*step(abs(vF.z),hullHB(vF.x,vF.y)-.45)' : ''};
        vec3 nn=${o.surface ? 'inverseTransformDirection(normal,viewMatrix)' : 'normalize(vN2)*(gl_FrontFacing?1.:-1.)'};
        float sh=.58+.30*nn.y+.26*nn.z;
        sh=max(sh,.30);
        vec3 lit=diffuseColor.rgb*(lamp*uLamp*sh*1.9+fr*fl*(.75+.45*abs(nn.x))*1.7);
        float hot=max(lit.r,max(lit.g,lit.b)),ease=smoothstep(.62,1.5,uLamp);
        lit*=mix(1.,1./(1.+max(0.,hot-.42)*1.15),ease);
        totalEmissiveRadiance+=lit*inn;
      }` : ''}
      ${o.fEmit || ''}`);
    if (o.interior) f = f.replace('#include <aomap_fragment>', `{
      vec3 l0=texture2D(tLight,lampUV(vF)).rgb; float ind=step(.12,l0.r)*step(.5,indoors(vF));
      float op=max(smoothstep(8.,0.,uCut-vF.z),smoothstep(3.2,0.,uTop-vF.y));
      reflectedLight.indirectDiffuse*=mix(1.,.22+.78*op,ind); reflectedLight.indirectSpecular*=mix(1.,.25+.6*op,ind); }`);
    f = f.replace('#include <opaque_fragment>', `
      ${o.cap === false ? '' : `if(!gl_FrontFacing){ ${o.surface
        ? '{vec3 ro=cameraPosition,rd=vF-ro;float t=(uCut-ro.z)/(abs(rd.z)>1e-4?rd.z:1e-4);vec3 hp=ro+rd*t;vec2 sp=hp.xy;if(t<0.||t>1.02||hp.y>uTop){float t2=(uTop-ro.y)/(abs(rd.y)>1e-4?rd.y:1e-4);sp=(ro+rd*t2).xz;}outgoingLight=section(vPat,sp,vTh.x,vA,vCapK)*uCap;}'
        : o.capColor ? `outgoingLight=vec3(${o.capColor})*uCap;` : 'outgoingLight=diffuseColor.rgb*.5*uCap+totalEmissiveRadiance*.25;'} }`}
      ${o.fEnd || ''}
      #include <opaque_fragment>`);
    s.vertexShader = v; s.fragmentShader = f;
  };
  const key = JSON.stringify([o.kit, o.surface, o.cull, o.interior, o.inHull, o.noclip, o.cap, o.capColor, o.hull, o.metal, o.id, !!o.vBegin, o.cullR, o.edge, o.keepX, o.fColor?.length, o.fEmit?.length]);
  mat.customProgramCacheKey = () => key + M.indoors;
  patched.push(mat); return mat;
}
export const watch = m => { patched.push(m); return m; };   // recompile this material too when the model changes
