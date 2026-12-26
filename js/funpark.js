// "Tumbledown Park", an invented theme park cut down the middle: what the guests see on top, and what makes it work underneath.
import { patch, studio, room, cave, shaft, slope, pool, B, V, G, A, P, X, Mv, one1, D, T, M, H, PI, WD, WD2, DK, seq, rr, pick, lerp, moving, put, water, one, matKit, SOIL, wins, THREE } from './studio.js';
import { storey, hollow, keep, ride, track, spin, tower, wheelOf, truss, matKeep } from './parts.js'; import './deep.js'; import './empire.js'; import './haunted.js'; import './nuclear.js'; import './santa.js'; import './tulou.js'; // props
import './roles2.js';
const C6 = ['#e8584a', '#3aa0d0', '#f0c040', '#58b070', '#d868a8', '#f08a3a'], ME = { metal: .5 };
D('tpStall', b => { b.box(3, 1, 1.4, 0, 0, 0, '#f4ead4'); b.box(3.1, .1, 1.6, 0, 1, 0, WD); for (const x of [-1.4, 1.4]) b.box(.1, 2.6, .1, x, 0, .6, '#f4ead4'); seq(6, i => b.box(.52, .08, 2, -1.3 + i * .52, 2.6, .2, i % 2 ? '#fff' : '#f4ead4', i % 2 ? T : { rx: .16 })); b.box(3.1, .5, .06, 0, 2.3, 1.1, '#fff', T); seq(5, i => b.sph(.16, -1.1 + i * .55, 1.3, -.2, C6[i], { seg: 7 })); });
D('tpFloss', b => { b.cyl(.6, .5, .8, 0, 0, 0, '#f8b8d0', { seg: 14 }); b.cyl(.7, .7, .12, 0, .8, 0, '#c9d2d6', ME); seq(5, i => { b.bar([-.4 + i * .2, .9, 0], [-.4 + i * .2, 1.4, 0], .02, '#f4ead4'); b.sph(.17, -.4 + i * .2, 1.56, 0, i % 2 ? '#f8b8d0' : '#a8d8f0', { seg: 7 }); }); });
D('tpBall', b => { seq(9, i => { const x = Math.cos(i * 2.4) * .5, y = 2.4 + (i % 4) * .34, z = Math.sin(i * 2.4) * .4; b.sph(.26, x, y, z, C6[i % 6], { sy: 1.2, seg: 8 }); b.bar([x, y - .3, z], [0, 1, 0], .008, '#f4ead4', { seg: 3 }); }); b.box(.4, 1, .4, 0, 0, 0, '#f0c040'); });
D('tpHead', b => { b.sph(.44, 0, .5, 0, '#fff', { ...T, seg: 11 }); for (const e of [-.34, .34]) { b.sph(.2, e, .92, 0, '#fff', { ...T, seg: 8 }); b.sph(.1, e * .5, .6, .36, '#fbfaf5', { seg: 6 }); b.sph(.05, e * .5, .6, .45, DK, { seg: 5 }); } b.sph(.09, 0, .46, .44, DK, { seg: 6 }); });
D('tpCostume', b => { b.bar([-1.2, 0, 0], [-1.2, 1.9, 0], .04, '#8f979d'); b.bar([1.2, 0, 0], [1.2, 1.9, 0], .04, '#8f979d'); b.bar([-1.2, 1.9, 0], [1.2, 1.9, 0], .03, '#8f979d'); seq(7, i => b.box(.24, 1.2, .5, -1 + i * .33, .6, 0, C6[i % 6])); });
D('tpHook', b => { b.cyl(.9, .7, .6, 0, 0, 0, '#3aa0d0', { seg: 18 }); b.cyl(.8, .8, .04, 0, .56, 0, '#7ad0e8', { seg: 18, glow: .2 }); seq(6, i => { b.sph(.12, Math.cos(i) * .5, .66, Math.sin(i) * .5, '#f0c040', { seg: 6 }); b.box(.08, .05, .08, Math.cos(i) * .5 + .12, .64, Math.sin(i) * .5, '#e8584a'); }); });
D('tpCannon', b => { b.cyl(.34, .4, 1.8, 0, .9, 0, '#c84a3a', { rz: -.7, mid: 1, seg: 12 }); b.cyl(.5, .5, .2, -.2, .5, .3, WD, { rx: H, mid: 1, seg: 12 }); });
// A shared night treatment for all the rides. Bulbs and painted parts
// stay in the same mesh. Chase the bulbs by polar angle on the wheel and
// carousel, by height on the tower, and by position along the rails.
const marquee = patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78}),{
  kit:1,noclip:1,cap:false,id:'parkLights',
  fEmit:`{
    float night=smoothstep(.66,1.42,uLamp);
    vec3 n=normalize(vN2)*(gl_FrontFacing?1.:-1.);
    float bounce=.25+.19*max(0.,dot(n,vec3(-.25,.78,.55)));
    if(vMt.y>.1){
      float a;
      if(vF.z>2.) a=4.*atan(vF.z-8.6,vF.x+6.);
      else if(vF.x>40. && vF.z>-10.) a=5.*atan(vF.y-15.5,vF.x-55.);
      else if(abs(vF.x-36.)<3. && vF.z>-9.) a=vF.y*1.25;
      else a=vF.x*.42+vF.z*.6;
      float chase=.5+.5*cos(a-uTime*2.35);
      totalEmissiveRadiance=diffuseColor.rgb*vMt.y*(.17+night*(.66+.86*chase*chase));
    }else{
      totalEmissiveRadiance+=night*bounce*diffuseColor.rgb*vec3(1.,.88,.75);
    }
  }`
});
const bulb = {glow:2.5,seg:5}, strip={glow:1.55,seg:6};
const car = c => b => {
  for(const x of [-.67,.67]) for(const z of [-.64,.64]) {
    b.rod(.18,.18,x,.17,z,'z',DK,{seg:9});
    b.rod(.077,.2,x,.17,z,'z','#adb8be',{seg:7});
  } b.box(2, .5, 1.2, 0, .3, 0, c, ME); b.box(.5, .7, 1.1, -.7, .6, 0, c, ME); b.box(.4,.3,1,1,.4,0,'#f0c040',ME);
  for(const z of [-.61,.61]){
    b.box(1.95,.07,.04,0,.5,z,'#ffb840',strip);
    b.sph(.085,1.07,.6,z*.66,'#fff5cd',bulb);
  } for (const e of [-.3, .3]) { b.box(.4, .6, .34, 0, .7, e, C6[(e > 0 ? 1 : 4)]); b.sph(.18, 0, 1.46, e, '#d8a078', { seg: 7 }); b.bar([.06, 1.1, e], [.3, 1.9, e], .05, '#d8a078'); } };
// Integrate travel time over equal arc-length samples just once. The
// chain lifts at constant speed. After the crest, potential energy drives
// the train until the brakes on the long return straight.
function coasterTiming(curve) {
  const N=600, laps=new Float32Array(N+1), ds=curve.getLength()/N;
  for(let i=0;i<N;i++){
    const u=(i+.5)/N, p=curve.getPointAt(u);
    const gravity=Math.sqrt(25+19.6*Math.max(0,33-p.y));
    const lift=THREE.MathUtils.smoothstep(u,.103,.129);
    const brake=THREE.MathUtils.smoothstep(u,.61,.8);
    const speed=lerp(5,gravity,lift*(1-brake));
    laps[i+1]=laps[i]+ds/speed;
  }
  return t=>{
    const v=t%laps[N];
    let lo=0, hi=N;
    while(hi-lo>1){
      const i=(hi+lo)>>1;
      if (laps[i]<=v) lo=i;
      else hi=i;
    }
    return (lo+(v-laps[lo])/(laps[hi]-laps[lo]))/N;
  };
}
function rides(a) {
  const PK = 'The park'; a.group('The park'); const base = 0;
  // the big coaster loops over everything
  const p = [[-84, 3, -20], [-78, 6, -24], [-60, 27, -25], [-50, 33, -23], [-42, 26, -19], [-34, 5, -14], [-26, 4, -12], [-16, 17, -13], [-8, 21, -17], [2, 9, -21], [12, 6, -20], [20, 15, -16], [27, 22, -14], [33, 13, -15], [40, 5, -18], [52, 7, -20], [60, 17, -18], [68, 19, -13], [74, 11, -11], [71, 5, -16], [58, 3, -26], [30, 3, -28], [0, 3, -28], [-40, 3, -29], [-70, 3, -28]];
  let timeAt;
  const coaster = ride(a, [car('#e8584a'), car('#e8584a'), car('#e8584a'), car('#e8584a'), car('#e8584a'), car('#e8584a')], p, { mat:marquee, n: 6, gap: 2.4, speed: t => timeAt(t), dy: .1 });
  timeAt=coasterTiming(coaster.curve);
  keep(a, b => {
    track(b,coaster.curve,{n:330,gauge:1.3,col:'#e8584a',r:.12,post:7,pc:'#f4ead4',floor:0});
    for(let i=0;i<165;i++){
      const p=coaster.curve.getPointAt(i/165);
      b.sph(.105,p.x,p.y-.1,p.z,i%4===0 ? '#ff6383' : '#ffc166',bulb);
    }
  },{mat:marquee});
  spin(a,(m,t)=>{m.rotation.z=t*.12;},b=>{
    wheelOf(13,14,'#f4ead4','#e8584a')(b);
    for(const z of [-1.1,1.1]){
      const e=Math.sign(z);
      b.tor(13,.088,0,0,z+e*.15,'#ffd680',{...strip,seg:84});
      b.tor(10.92,.057,0,0,z+e*.066,'#58d3ff',{...strip,seg:70});
      b.tor(.95,.113,0,0,z+e*.54,'#ffc252',{...strip,seg:28});
      b.rod(.45,.16,0,0,z+e*.54,'z','#ffa855',{...strip,seg:20});
      for(let i=0;i<14;i++){
        const angle=i*PI/7, dx=Math.cos(angle), dy=Math.sin(angle);
        const col=i%2 ? '#f65d89' : '#50d7ff';
        b.bar([dx,dy,z+e*.064],[dx*10.88,dy*10.88,z+e*.064],.052,col,strip);
        for(let j=1;j<=6;j++){
          const a=angle+j*PI/42;
          b.sph(.125,Math.cos(a)*13,Math.sin(a)*13,z+e*.22,'#fff2bc',bulb);
          if(j<6) b.sph(.119,dx*(1.15+j*1.73),dy*(1.15+j*1.73),z+e*.12,col,bulb);
        }
      }
    }
  },{at:[55,15.5,-7],mat:marquee});
  for (let i = 0; i < 14; i++) spin(a, (m, t) => { const q = t * .12 + i * PI / 7; m.position.set(55 + Math.cos(q) * 13, 15.5 + Math.sin(q) * 13, -7);
    m.rotation.z=.021*Math.cos(q)+.036*Math.sin(t*2.35+i*2.2);
  }, b => {
    b.rod(.09,2.38,0,0,0,'z','#415465',{seg:9});
    for(const z of [-1.17,1.17]) b.sph(.135,0,0,z,'#fff1c8',{glow:.74,seg:7});
    b.tor(1.24,.043,0,-.565,0,'#ffd79a',{...strip,rx:H,seg:16});
    for(const z of [-.811,.811]){
      b.box(1.79,.059,.03,0,-1.2,z,'#ffd391',strip);
      for(const x of [-.74,.74]) b.sph(.07,x,-1.82,z,'#fff3c8',bulb);
    }
    b.box(1.8, .9, 1.6, 0, -2, 0, C6[i % 6]); b.cyl(0, 1.3, .7, 0, -.6, 0, C6[(i + 3) % 6], { seg: 8 }); for (const x of [-.7, .7]) b.bar([x, -1.2, .6], [x * .6, -.4, 0], .04, '#f4ead4'); for (const x of [-.4, .4]) { b.box(.3, .5, .3, x, -1.3, 0, C6[(i * 2 + (x > 0 ? 1 : 0)) % 6]); b.sph(.16, x, -.66, 0, '#d8a078', { seg: 6 }); } }, {mat:marquee});
  keep(a, b => { for (const z of [-9.4, -4.6]) for (const e of [-6, 6]) b.bar([55 + e, 0, z], [55, 15.5, z], .3, '#3aa0d0', { seg: 7 }); b.box(16,.4,7,55,0,-7,'#e8dcc4');
    for(const z of [-9.4,-4.6]) for(const e of [-6,6]){
      const z2=z+(z<-7 ? -.29 : .29);
      b.bar([55+e,.45,z2],[55,15.5,z2],.058,'#5ad4ff',strip);
    }
  },{mat:marquee});
  // The poles turn with the deck. Three phase groups slide on the poles.
  spin(a, (m, t) => { m.rotation.y = -t * .34; }, b => { b.cyl(5.4, 5.6, .5, 0, .2, 0, '#f0c040', { seg: 30 }); b.cyl(.9, .9, 5, 0, .7, 0, '#f4ead4', { seg: 12 }); b.cyl(.2, 6, 2, 0, 5.2, 0, '#e8584a', { seg: 16 }); seq(16, i => { const q = i * PI / 8; b.box(.5, .9, .08, Math.sin(q) * 5.9, 4.5, Math.cos(q) * 5.9, i % 2 ? '#f4ead4' : '#3aa0d0', { ry: q }); b.sph(.12, Math.sin(q) * 5.95, 5.4, Math.cos(q) * 5.95, '#ffe9a0', { glow: 1.6, seg: 5 }); });
    for(const [r,h,c] of [[5.56,.36,'#ff9762'],[5.42,.66,'#ffdc86'],[5.95,5.25,'#ffd58b']])
      b.tor(r,.069,0,h,0,c,{...strip,rx:H,seg:64});
    for(let i=0;i<16;i++){
      const q=i*PI/8, x=Math.sin(q), z=Math.cos(q);
      b.bar([x*.13,7.27,z*.13],[x*6.02,5.24,z*6.02],.042,i%2 ? '#ffd777' : '#ff9761',strip);
      for(let j=1;j<=4;j++){
        const r=j*1.25;
        b.sph(.093,x*r,7.34-r*.343,z*r,'#ffdfa2',bulb);
      }
    }
    for(let i=0;i<48;i++){
      const q=i*PI/24;
      b.sph(.089,Math.sin(q)*5.56,.47,Math.cos(q)*5.56,i%2 ? '#fff1aa' : '#ff8655',bulb);
    }
    b.sph(.325,0,7.36,0,'#ffc44c',{...bulb,seg:10});
    seq(12,i=>{
      const q=i*PI/6, r=i%2 ? 4.5 : 3, x=Math.cos(q)*r, z=Math.sin(q)*r;
      b.bar([x,.7,z],[x,5.25,z],.05,'#d8a84a',ME);
      b.cyl(.17,.24,.14,x,.7,z,'#f4ead4',{seg:8});
    });
  }, { at: [-6,0,8.6],mat:marquee });
  seq(3,j=>spin(a,(m,t)=>{
    m.rotation.y=-t*.34;
    m.position.y=1.69+.33*Math.sin(t*2.6+j*2*PI/3);
  },b=>{
    for(let i=j;i<12;i+=3){
      const q=i*PI/6, r=i%2 ? 4.5 : 3, c=Math.cos(q), s=Math.sin(q);
      const at=(d,h,z=0)=>[(r+z)*c-s*d,h,(r+z)*s+c*d];
      const coat=['#f4ead4','#c98a5a','#8a8f98'][j];
      b.sph(.36,...at(0,.27),coat,{ry:-q,sz:1.9,seg:9});
      b.bar(at(.4,.36),at(.68,.89),.19,coat,{seg:8});
      b.sph(.22,...at(.79,.88),coat,{ry:-q,sz:1.48,seg:8});
      b.bar(at(-.54,.38),at(-.92,-.13),.1,WD2,{seg:7});
      for(const e of [-1,1]){
        b.sph(.035,...at(.84,.93,.205*e),DK,{seg:5});
        b.bar(at(.65,1,.1*e),at(.57,1.21,.1*e),.061,coat,{seg:5});
        for(const k of [-1,1]){
          const foot=at(.6*k,-.22+e*k*.12,e*.16);
          b.bar(at(.34*k,.19,e*.16),foot,.083,coat,{seg:6});
          b.sph(.09,...foot,DK,{seg:6});
        }
      }
      b.box(.4,.52,.33,...at(-.19,.55),C6[i%6],{ry:-q});
      b.sph(.17,...at(-.19,1.2),'#d8a078',{seg:7});
    }
  },{at:[-6,0,8.6],mat:marquee}));
  // a drop tower and swinging ship
  keep(a, b => { truss(b, [36, 0, -5], [36, 30, -5], 1.6, 1.6, '#3aa0d0', { r: .12 }); b.cyl(0,1.4,2,36,30,-5,'#f0c040');
    for(const x of [35.1,36.9]) for(const z of [-5.9,-4.1]) {
      b.bar([x,.5,z],[x,30,z],.05,'#55cfff',strip);
      for(let i=1;i<=29;i++) b.sph(.115,x,i,z,i%3 ? '#80e7ff' : '#fff1c1',bulb);
    }
    b.sph(.32,36,32,-5,'#ff6060',bulb);
  },{mat:marquee}); spin(a, (m, t) => {
    const u=t%14, fall=u-9;
    // Two seconds under gravity, then a 6.4 m brake run that starts
    // at the same velocity and finishes at rest on the platform.
    const brake=Math.max(0,1-(fall-2)*19.6/12.8);
    const h=fall<0 ? 1+26*THREE.MathUtils.smoothstep(u,0,7.5)
      : fall<2 ? 27-4.9*fall*fall : 1+6.4*brake*brake;
    m.position.set(36,h,-5);
  }, b => { b.tor(2.06,.08,0,.2,0,'#ff9761',{...strip,rx:H,seg:16}); b.box(3.4, .4, 3.4, 0, 0, 0, '#e8584a'); seq(8, i => { const q = i * PI / 4, x = Math.sin(q) * 2, z = Math.cos(q) * 2; b.box(.7, 1, .5, x, .3, z, '#f0c040', { ry: q }); b.box(.4, .5, .3, x * 1.2, .7, z * 1.2, C6[i % 6]); b.sph(.17, x * 1.2, 1.4, z * 1.2, '#d8a078', { seg: 6 }); }); }, {mat:marquee});
  keep(a, b => { for (const z of [-9, -4]) for (const e of [-4, 4]) b.bar([-26 + e, 0, z], [-26, 11, z], .24, '#f4ead4'); }); spin(a, (m, t) => { m.rotation.z = Math.sin(t * .9) * .9; }, b => { b.bar([0, 0, -2.2], [0, 0, 2.2], .2, '#f0c040'); for (const e of [-3, 3]) b.bar([0, 0, 0], [e, -7.6, 0], .12, '#f4ead4'); b.box(8, .9, 2.4, 0, -8.6, 0, '#7a4a2a'); for (const e of [-1, 1]) { b.bar([e * 3.6, -8.2, 0], [e * 5.4, -6.6, 0], .8, '#7a4a2a', { seg: 6 }); b.sph(.5, e * 5.6, -6.2, 0, '#f0c040', { seg: 7 }); } seq(8, i => { b.box(.4, .6, .4, -2.6 + (i % 4) * 1.7, -7.7, i < 4 ? -.6 : .6, C6[i % 6]); b.sph(.18, -2.6 + (i % 4) * 1.7, -6.9, i < 4 ? -.6 : .6, '#d8a078', { seg: 6 }); }); }, { at: [-26, 11, -6.5],mat:marquee });
  // stalls, castle, trees, crowds
  a.house({ x0: -76, x1: -58, y0: 0, y1: 9, z0: -10, z1: -2, wall: [14, '#f0d8e4', '#dcb8cc'], roof: 'flat', rc: '#c89ab4', trim: '#f0c040', more: b => { for (const [x, z, h, c] of [[-76, -2, 14, '#5a7ad0'], [-58, -2, 14, '#5a7ad0'], [-76, -10, 17, '#8a5ac0'], [-58, -10, 17, '#8a5ac0'], [-67, -6, 22, '#d868a8']]) tower(b, x, z, x === -67 ? 2.6 : 1.8, 0, h, '#f4e4ec', { roof: c, band: '#f0c040', win: '#7ab0d0', nw: 4 }); b.box(4, 5.4, .4, -67, 0, -1.7, '#7a4a5a'); } });
  a.out(() => { a.build(b => { b.box(168, .1, 6, 0, 0, 1.6, '#e8d4b0'); b.box(168, .1, 3, 0, 0, -11, '#e8d4b0'); seq(34, i => { b.cyl(.06, .08, 3.6, -82 + i * 5, 0, 4.9, '#f4ead4'); b.sph(.2, -82 + i * 5, 3.8, 4.9, '#ffe9a0', { glow: 1.4, seg: 7 }); if (i < 33) seq(4, k => b.box(.34, .4, .03, -81 + i * 5 + k, 3.2 - Math.sin((k + 1) / 5 * PI) * .5, 4.9, C6[(i + k) % 6])); }); });
    a.set([-50, -44, -38, -18, 10, 16, 22, 28, 74, 80].map((x, i) => ['tpStall', x, .1, -1.6, 0, C6[i % 6]])); a.set([['tpFloss', -47, .1, -.6], ['tpBall', -20, .1, 1.4], ['tpHook', 13, .1, .6], ['tpBall', 25, .1, .4], ['tpFloss', 77, .1, 0], ['tpCannon', 7.6, .1, 9, .4], ['souvenir', 30, .1, 9], ['zCart', -40, .1, 10]]); a.c.scatter(['tree', 'zHedge', 'zFlow', 'bush', 'zFlow'], [-84, 84], [-32, -9], 0, 70, { tint: ['#5aa04a', '#6ab05a', '#4a9048'], s: [.8, 1.2] }); a.c.scatter(['zFlow', 'zHedge', 'bush'], [-84, 84], [6, 15], (x,z) => Math.hypot(x+6,z-8.6)<6.65 ? null : 0, 36, { tint: ['#5aa04a', '#6ab05a'] }); });
  a.folk(['tpvis', 'tpkid', 'tpvis', 'tpops', 'tpkid', 'tpmas', 'tpcoo', 'tpkid'], [-82, 82], [-.4, 4.4], .1, 74, ['walk', 'walk', 'wave', 'look', 'eat', 'dance'], PK, ['Queue: 90 minutes. Ride: 90 seconds. Again!', 'Tall enough since this morning. Stood very straight.', 'Holds everyone’s bags. It is his favourite ride.', '“Arms up! Hats off! Teeth in!”', 'Third candyfloss. First regret.', 'Inside the bear: a very hot student of law.', 'Spins sugar into clouds. Never sees a real one.', 'Won a goldfish. Named it Prize.', 'Lost her voice on the first drop. It is still up there.', 'Says he was not scared. Has not let go of the bar.', 'Found his mother. She had not noticed.', 'Counts children on, counts children off. Same number. Good.'], { tool: ['', '', 'bag', '', '', '', 'tray', ''] }); a.folk(['tpvis', 'tpkid', 'tpmec'], [-80, 80], [6.4, 13], 0, 20, ['walk', 'sit', 'look'], PK, ['Map upside down. Has found the toilets three times.', 'Picnic. A seagull has joined. Now there is no picnic.', 'Knows every bolt of the coaster. By first name.']); a.zone(PK, -86, 86, 0, 12, -30, 15);
  a.spot(PK, 0, 9, -4, 90, -8, 12, undefined, 'Eleven rides, four thousand screams an hour, one lost shoe a day.'); a.spot('Big coaster', -46, 18, -20, 58, -14, 6, undefined, 'Thirty-three metres up, very quickly not.'); a.spot('Giant wheel', 55, 14, -6, 46, 12, 4, undefined, 'The slowest ride, and the best kisses.'); a.spot('Carousel', -6, 3.4, 8, 24, 0, 10, 17, 'Twelve horses. All of them always win.');
}
function under(a) {
  a.group('Under the park'); const o = { z0: -8.4, z1: 5.2 }, y = -6.8;
  storey(y, 5.6, -84, -14, [['Costume store', 1, 'cream', [V(['tpCostume'], -5.4, 3), V(['tpHead', 'tpHead'], -3, 1.6, { tint: C6 }), B(['clothesrack', 'mirror'], 3), P(['tpmas', 'tpsho', 'tpmas'], 5, ['sit', 'work', 'idle'], ['Has taken off his head. Drinks water through a straw anyway.', 'Sews tail number 40. Children pull.', 'Lunch break of the big blue one. No talking to children until two.'], { z: [-2.4, -.6] })], 'Forty heads on shelves, all smiling.'], ['Ride control', .9, 'steel', [V(['console', 'npanel'], -4.6, 3), B(['wScreen'], 3), P(['tpops', 'tpmec'], 5, ['work', 'type', 'look'], ['One green button, one red button. Never needed the red one. Dusts it daily.', 'Checks the brakes. Checks them again. Then lets the children on.', 'The screen says 4,112 screams. New record.'])], 'Where the scream is measured.'], ['Dressing rooms', .8, 'pink', [B(['dresser', 'mirror', 'dresser'], 2), V(['chair'], -4.6, 2), P(['tpsho', 'tpsho'], 5, ['sit', 'work', 'dance'], ['Princess until six. Then a bus driver’s mum.', 'Practises waving. Elbow, elbow, wrist, wrist.', 'Lost a glass slipper. It is plastic. There are twelve more.'], { z: [-3.6, -.6] })], 'Six princesses, one mirror.'], ['Lost children’s room', .7, 'sky', [V(['xteddy', 'zBall'], -4, 2, { tint: C6 }), A('sofa', 6, -5), P(['tpkid', 'tpkid', 'tpops'], 5, ['play', 'wave', 'sit'], ['Is not lost. Knows exactly where he is. It is the parents who are lost.', 'Has been here an hour. Does not want to be found yet.', 'Reads the names out. Every name. Kindly.'])], 'The parents are the ones who are lost.'], ['Candyfloss kitchen', .7, 'mint', [V(['tpFloss'], -4.6, 2), B(['fSacks', 'shelves'], 2.6), P('tpcoo', 4, ['work', 'work', 'carry'], ['Two tonnes of sugar. Mostly air. Entirely pink.', 'Sticky since April.', 'Beard full of cloud.'], { tool: ['', '', 'tray'] })], 'Mostly air, entirely pink.']], o);
  hollow(y - .6, 7.4, -10, 40, ['#4a4458', '#3e3a4c', '#565066', '#353044'], [['Ghost train', 1, [X((b, r) => { for (const e of [-.5, .5]) b.box(46, .12, .12, 15, r.y + .1, -2.4 + e, '#8a949a', ME); seq(30, i => b.box(.24, .08, 1.6, -8 + i * 1.6, r.y, -2.4, '#4a3a2a')); }), V(['hhtomb', 'hhcof', 'hhtree', 'hhcaul', 'hhghost', 'hhtomb', 'hhpump'], -5.4, 3.4), V(['wWeb', null], -7, 5, { y: 3 }), P(['tpgho', 'tpgho', 'tpmec', 'tpgho'], 7, ['wave', 'idle', 'work', 'look'], ['Ghost, part time. Studies accounting.', 'Says “boo” 800 times a day. Means it about twice.', 'Changes the bulb in the skull’s left eye.', 'Scared of the dark. Is getting help. Is getting paid.'], { z: [-5.4, -3.8] })], 'Four minutes, nine ghosts, all with contracts.']]);
  ride(a, [b => { b.box(1.8, .6, 1.2, 0, .3, 0, '#5a3a7a'); b.box(.4, 1, 1.2, -.8, .5, 0, '#5a3a7a'); b.sph(.4, 1.1, .8, 0, '#f1ede2', { seg: 8 }); for (const e of [-.3, .3]) { b.box(.4, .6, .3, 0, .8, e, e < 0 ? '#e8584a' : '#3aa0d0'); b.sph(.18, 0, 1.6, e, '#d8a078', { seg: 6 }); b.bar([0, 1.2, e], [.3, 1.9, e], .05, '#d8a078'); } }], [[-8, y - .5, -2.4], [38, y - .5, -2.4]], { n: 4, v: 2.4, back: 1, mat: matKit });
  storey(y, 5.6, 43, 84, [['Wheel cellar', .8, 'conc', [X((b, r) => { b.cyl(1.7, 1.7, .5, 48, r.y + 2.2, -4.6, '#8a949a', { ...ME, rx: H, mid: 1, seg: 24 }); b.cyl(.8, .8, .7, 51, r.y + 1.4, -4.6, '#e8b03a', { ...ME, rx: H, mid: 1, seg: 16 }); }), V(['dynamo'], -5.4, 4, { x: [9, 14] }), B(['switchgear', 'wToolB'], 4), P('tpmec', 4, ['work', 'look'], ['Oils the big wheel. It has not squeaked since Tuesday.', 'Somebody dropped a phone from the top. And a shoe. And a sandwich, bitten.'], { tool: ['oilcan', ''] })], 'One motor the size of a pony.'], ['Fireworks magazine', .7, 'brick', [B(['fDrums', 'shelves', 'crate'], 2.4), V(['tlFire'], -4, 2.6), P('tpmec', 3, ['work', 'look', 'carry'], ['For nine o’clock. Not before. He means it.', 'Writes “I love you Marta” in rockets. Hopes there is only one Marta.'])], 'Nine o’clock, not before.'], ['Party room', .9, 'red', [V(['dtable'], -4, 4), G(['cGarl'], -4, 3), A('tpBall', 2, -6), P(['tpkid', 'tpkid', 'tpmas', 'tpkid', 'tpvis'], 9, ['eat', 'wave', 'dance', 'play'], ['Is seven today. Tells everybody. Twice.', 'Under the table with the cake.', 'Bear number two. Dances like his rent depends on it.', 'Popped the big balloon. On purpose. Glorious.', 'Father. Counting minutes. Eleven left.'])], 'Eleven children, one cake, no survivors.']], o);
}
function flume(a) {
  a.group('Deep down'); const y = -16.6, cols = ['#5a7a6a', '#4e6c5e', '#688a78', '#456050'];
  hollow(y, 7.4, -84, -20, cols, [['Pirate boat ride', 1, [pool(2, -2, .5, [.18, .56, .60], [.05, .26, .32]), X((b, r) => { b.box(12, 1.1, 5, -72, r.y, -6, '#c8a870'); b.box(10, 1.4, 4, -34, r.y, -6.4, '#c8a870'); }), A('fChestM', 13, -4.4, { y: 1.1 }), A('dppalm', 9, -7, { y: 1 }), A('dppalm', 50, -7, { y: 1.3 }), A('tpCannon', 52, -5, { y: 1.4 }), P(['tpmec', 'tpmas'], 4, ['work', 'look', 'wave'], ['Screws the parrot back on. It says “Tuesday” again.', 'Pirate number four is out of order. He keeps saying thank you.'], { x: [8, 17], z: [-5.8, -4.2], y: 1.1 }), P(['tpops', 'tpmec'], 3, ['work', 'wave'], ['Fishes hats out of the water. 212 this season.', 'Wades in with a torch. The skeleton asks for a selfie.'], { x: [46, 55], z: [-6, -4.6], y: 1.4 })], 'Twelve pirates, one parrot, all on batteries.']]);
  ride(a, C6.slice(0, 4).map((c, i) => b => { b.box(3.4, .7, 1.7, 0, .1, 0, '#7a4a2a'); b.box(3.5, .12, 1.8, 0, .74, 0, '#f0c040'); seq(4, k => { b.box(.4, .6, .4, -1 + (k % 2) * 1.6, .7, k < 2 ? -.4 : .4, C6[(k + i) % 6]); b.sph(.18, -1 + (k % 2) * 1.6, 1.5, k < 2 ? -.4 : .4, '#d8a078', { seg: 6 }); }); }), [[-80, y + .3, -1.6], [-54, y + .3, -2.6], [-26, y + .3, -1.6], [-28, y + .3, -3], [-54, y + .3, -3.8], [-79, y + .3, -3]], { n: 4, v: 1.6, mat: matKit });
  storey(y + .4, 5.6, -15, 84, [['Pump hall', 1, 'steel', [V(['pump', 'tank', 'wtboiler'], -5, 3.4), B(['switchgear', 'gauge'], 3.6), P('tpmec', 5, ['work', 'look'], ['Pumps the lake to the top so that children can fall down it.', 'Found 41 euros in coins. The wishes are not refundable.'], { tool: 'wrench' })], 'Up goes the water, down come the children.'], ['Mascot school', 1, 'green', [B(['wWhite', 'wPoster'], 3), V(['tpHead'], -6, 2, { tint: C6, y: 1.2 }), P(['tpmas', 'tpmas', 'tpops', 'tpmas'], 8, ['dance', 'wave', 'look'], ['Lesson four: hugging without falling over.', 'Has failed waving. Too much hand.', '“Bigger! You are a rabbit, not an accountant!”', 'Was an accountant.'])], 'Hugging, waving, and not falling over.'], ['Prize store', .9, 'plaster', [V(['xteddy', 'tpHead', 'xpile', 'xteddy'], -6, 1.7, { tint: C6 }), B(['shelves', 'fShelfBox'], 3), V(['xteddy', 'zBall'], -3, 2.4, { tint: C6 }), P(['tpops', 'tpvis'], 4, ['carry', 'work'], ['9,000 teddies. All of them watching.', 'Hides the really big one at the back. Nobody has ever won it. He is a little ashamed.'])], 'Nine thousand teddies, watching.'], ['Staff canteen', 1, 'tile', [B(['serving', 'cooler', 'coffeebar'], 3.4), V(['messtable'], -3.4, 3.6), P(['tpmas', 'tpsho', 'tpgho', 'tpops', 'tpmec'], 11, 'eat', ['A bear, a princess and a ghost share the chips.', 'Eats with gloves on. Three fingers. It takes practice.', 'The ghost asks for something light.', 'Table of screams: 4,112 today. Someone brings cake.'], { z: [-2.9, -2.6], yaw: PI })], 'A bear, a princess and a ghost share the chips.'], ['Workshop', 1, 'conc', [V(['workbench', 'lathe', 'dgCart', 'workbench'], -5, 3), B(['wToolB', 'rack', 'ladderw'], 3), P('tpmec', 6, ['work', 'work', 'haul'], ['Every horse gets new paint in winter. This one bites. It is wood.', 'Wheel off, wheel on. 60 cars. Then again from the start.', 'Test rides are part of the job. Nobody believes that he hates it.'], { tool: ['wrench', 'hammer', ''] })], 'All winter, everything is taken apart. All spring, it is worked out where the last screw goes.']], { z0: -8.4, z1: 5.2 });
  shaft(41.6, y + .4, 0, { w: .9, cage: '#f0c040', name: 'Staff lift' });
}
export default studio({
  id: 'funpark', seed: 1955, box: { X: 88, ZF: 18, ZB: -34, YB: -20, YT: 36 }, title: 'Theme park cutaway', whole: 'Whole park', hint: '“mascot”, “ghost” or “operator”', aboard: 'in the park', cutLabel: 'Cut through the park',
  sub: n => `Tumbledown Park, invented, with everything the guests see on top and everything they should not see underneath, and ${n} people.`, plate: 'TUMBLEDOWN PARK   ·   THEME PARK   ·   INVENTED', start: 'Testing the brakes',
  staff: 'tpops', dress: { style: 'modern' }, view: { t: [0, 7, 0], span: 196, h: 80, az: 6, el: 8, narrow: { t: [0, 7, 0], d: 150, az: 9, el: 8 } },
  tour: ['The park', 'Big coaster', 'Carousel', 'Giant wheel', 'Costume store', 'Ride control', 'Lost children’s room', 'Ghost train', 'Party room', 'Pirate boat ride', 'Mascot school', 'Prize store', 'Staff canteen'],
  decks: [['The park', 0, 9, 110], ['Under the park', 0, -4, 100], ['Deep down', 0, -13, 100]], world: { gulls: [[-60, 60, 30, 44, 8]], smoke: [] },
  steps: [['Bolting the coaster together', rides], ['Brushing the mascots', under], ['Filling the pirate lake', flume]]
});
