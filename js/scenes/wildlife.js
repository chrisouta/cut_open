// Animal encounters. Every joint is sampled directly from scene time so pausing or
// revisiting a model doesn't change its choreography.
import { mount, part, copies, tau, sides, ivory, series, smooth } from './rig.js';

export const WILDLIFE = {
  kowloon: { name: 'Above the laundry', note: 'A butterfly flits past a rooftop cat. Watch the whiskers turn before the paw goes up.', camera: [35.5, 40.84, 6.82, 3.08, 24, 11, 9] },
  santa: { name: 'A bite before takeoff', note: 'Between mouthfuls of hay, the young reindeer lifts its head and shakes its bells.', camera: [-31.5, 1.35, 10.64, 6.82, 17, 10, 13.7] },
  wizard: { name: 'Special delivery', note: 'A tawny owl lands outside the tower with a little scroll tied in red.', camera: [-60, 23.64, 3.48, 5.26, 17, 9, 6] },
  farm: { name: 'Little wakes', note: 'Three ducklings paddle in the wake of a mallard. Watch the last one hurry to catch up.', camera: [-67, .44, -3.1, 6.8, 8, 24, 1] },
  ants: { name: 'The leaf brigade', note: 'Three pairs of legs move in two alternating groups as each ant balances its leaf.', camera: [-38, 2.62, 3, 11.8, 8, 19, 8] },
  beehive: { name: 'Pollen baskets', note: 'Look for the golden loads on the hind legs as the bee settles on the flower.', camera: [-40, 6.43, 7.7, 10.1, 16, 20, 11] },
  zoo: { name: 'A flying swimmer', note: 'The penguin sweeps its flippers back and shoots clear of the water.', camera: [27, .24, .2, 10, 9, 16, 5.8] },
  treetown: { name: 'Drumming on the oak', note: 'The woodpecker taps in short bursts, then pauses to look around.', camera: [8.36, 15.74, 3.9, 7.2, 28, 8, 7.1] },
  dragon: { name: 'The first spark', note: 'A hatchling peeks out of a cracked shell and tries a very small breath of fire.', camera: [8, 37.91, 6.2, 9.5, -23, 16, 10] }
};

export function buildWildlife(scene, id) {
  const build = { farm, ants, beehive, zoo, treetown, dragon, kowloon, santa, wizard }[id];
  if (!build) return;
  const [x,,z] = WILDLIFE[id].camera, root = mount(scene, x, 0, z);
  root.name = 'Wildlife ' + id;
  return build(root);
}

const ink = '#201c24', snow = '#fffcf0', orange = '#f79424', lake = '#a0e3e3';
const { sin, cos, PI } = Math;

function eye(b, x, y, z, r) {
  b.sph(r, x, y, z, ink, { seg: 10 });
  b.sph(.27 * r, x + .47 * r, y + .51 * r, z + Math.sign(z) * .63 * r, snow, { seg: 6 });
}

function farm(root) {
  part(root,b=>{
    for(const [x,z,r] of [[-2.27,-.51,.37],[-2.65,-.19,.25],[-1.88,-1.03,.22],[1.84,-1.29,.29],[2.25,-1.07,.2]]) {
      b.cyl(r,r,.017,x,.123,z,'#679349',{seg:13});
    }
    series(9,(_,q)=>b.sph(.063,-2.27+.11*cos(q),.191,-.51+.11*sin(q),'#ffc6d1',{sx:1.9,sy:.48,ry:-q,rz:.49}));
    b.sph(.09,-2.27,.196,-.51,'#f3bf37',{sy:.7});
  });
  const flock = series(4, i => {
    const duck = mount(root, 0, 0, 0, i ? .54 : 1);
    part(duck, b => {
      b.sph(.31, -.04, 0, 0, i ? '#ffcc48' : '#cdb199', { sx: 1.48, sy: .85, seg: 14 });
      b.sph(.21, .22, .102, 0, i ? '#ffe367' : '#8a4c34', { sy: 1.18, seg: 12 });
      b.sph(.19, -.4, .116, 0, i ? '#df932b' : '#473732', { sx: 1.22, sz: .68, sy: .5, rz: -.4 });
      for (const s of sides) {
        b.sph(.175, -.12, .085, .2*s, i ? '#e79f2c' : '#786857', { sx: 1.73, sz: .41, sy: .82, rz: -.21, seg: 12 });
        b.sph(.095, -.22, .077, .251*s, i ? '#ffd664' : '#425484', { sx: 1.38, sz: .27, sy: .59, rz: -.12 });
      }
      for (const s of sides) b.bar([.26, .018, .195*s], [-.72, .018, .39*s], .016, lake);
      b.tor(.35, .012, -.15, .018, 0, lake, { rx: PI/2, sx: 1.49, seg: 22 });
    });
    const head = part(duck, b => {
      if (!i) b.cyl(.156, .17, .044, 0, -.006, 0, snow, {seg: 14});
      b.sph(.21, .035, .182, 0, i ? '#ffdb50' : '#167664', { sx: 1.05, seg: 14 });
      b.sph(.122, .255, .13, 0, i ? orange : '#f6c232', { sx: 1.33, sy: .38, sz: .76, seg: 12 });
      for (const s of sides) {
        if (i) b.sph(.047, .05, .203, .197*s, '#956436', { sx: 2.1, sz: .34 });
        eye(b, .095, .219, .194*s, .034);
        b.sph(.009, .268, .17, .035*s, '#a1582e');
      }
    }, .238, .232, 0);
    return t => {
      const q = t*.654 - i*.618 - (i ? .23 : 0) + (i===3 ? .13*sin(1.7*t) : 0), bob = sin(t*(4+i)+i);
      duck.position.set(1.84*sin(q), .12 + bob*.009, 1.14*cos(q));
      duck.rotation.y = Math.atan2(1.14*sin(q), 1.84*cos(q));
      head.rotation.z = .08*bob - .88*Math.pow(.5+.5*sin(q*3+i), 18);
    };
  });
  return t => { for (const move of flock) move(t); };
}

function ants(root) {
  // A level cut stump above the sloping grass gives the feet a shared surface.
  const floor = 1.43;
  part(root, b => {
    b.cyl(3.77, 3.92, 3.2, 0, floor-3.23, 0, '#804627', {seg: 23});
    b.cyl(3.52, 3.55, .08, 0, floor-.08, 0, '#cf9761', {seg: 32});
    series(5, i => b.tor(.38+i*.63, .024, 0, floor, 0, '#a77348', {rx: PI/2, seg: 30}));
    series(30, (i,q) => b.cyl(.16, .31, 2.92, 3.73*cos(q), floor-3, 3.73*sin(q), i%3 ? '#794222' : '#9a582e'));
    for (const [x,y,z] of [[-.58,.52,.06],[.35,.8,-.4],[.88,.29,.12]]) {
      b.cyl(.08, .16, y, x, floor, z, ivory);
      b.sph(y*.67, x, floor+y, z, '#d94728', {sy: .62, half: 1, seg: 13});
      series(6, (_,q) => b.sph(y*.076, x+y*.44*cos(q), floor+y*1.294, z+y*.44*sin(q), snow));
    }
  });
  const shell = '#9b3720', leg = '#65291e';
  // The six workers share their body, each tripod of legs and two leaf colours.
  // Position their local pivots on the same circular track before turning the part.
  const place = (node, i, t, x=0, y=0, tilt=0) => {
    const q=t*.47+i*tau/6, k=.88;
    node.position.set(2.53*sin(q)+k*x*cos(q), floor+y*k, 2.53*cos(q)-k*x*sin(q));
    node.rotation.set(0,q,tilt,'YXZ');
    node.scale.setScalar(k);
  };
  const bodies = copies(root,6,b=>{
    for (const [x,y,r,sx,col] of [[-.63,.55,.31,1.52,'#502025'],[-.08,.54,.24,1.22,shell],[.42,.59,.348,1.09,shell]]) b.sph(r,x,y,0,col,{sx,seg:12});
    for (const s of sides) {
      eye(b,.53,.65,s*.29,.101);
      b.bar([.51,.77,s*.12],[.72,1.08,s*.22],.026,leg);
      b.bar([.72,1.08,s*.22],[1.02,1.15,s*.38],.021,leg);
      b.sph(.055,1.02,1.15,s*.38,leg);
      b.bar([.7,.54,s*.13],[.92,.51,s*.04],.052,leg);
    }
  },place);
  const leaves = series(2,k=>copies(root,3,b=>{
    b.sph(.56,-.1,1.19,0,k ? '#9cc52d' : '#68ad35',{sy:1.55,sz:.117,rz:.24,seg:13});
    b.bar([0,0,0],[-.275,1.96,0],.028,'#d7e76f');
    for(const s of sides) for(const d of sides) for(const y of [.68,.96,1.24]){
      b.bar([-.14*y,y,s*.061],[-.16*y + d*.36,y+.35,s*.033],.014,'#c6da62');
    }
  },(node,j,t)=>{
    const i=j*2+k;
    place(node,i,t,.89,.525,.29+.19*sin((t*12+i)*.5));
  }));
  const feet = sides.map(s=>copies(root,6,b=>{
    for (const i of [-1,0,1]) {
      const d = i ? s : -s, knee = [i*.4,.04,d*.39];
      b.bar([i*.18,0,0],knee,.054,leg);
      b.bar(knee,[i*.57,-.49,d*.61],.035,leg);
      b.sph(.056,i*.57,-.49,d*.61,leg,{sx:1.63});
    }
  },(node,i,t)=>{
    const w=t*12+i;
    place(node,i,t,-.06+s*.106*cos(w),.54+.104*Math.max(0,-s*sin(w)));
  }));
  const march = [bodies,...leaves,...feet];
  return t => { for(const step of march) step(t); };
}

function beehive(root) {
  const blossom = 5.13, gold = '#eda31a', coal = '#392324';
  part(root,b=>{
    b.cyl(.086,.162,blossom,0,0,0,'#548c39');
    for (const s of sides) {
      b.sph(.63,1.03*s,2.35+s*.61,0,'#67ac35',{sx:1.88,sy:.2,rz:s*.61,seg:12});
      b.bar([0,1.65+s*.61,0],[1.92*s,3+s*.61,0],.054,'#8dc43d');
    }
    series(14,(i,q)=>b.sph(.56,1.36*cos(q),blossom,1.36*sin(q),i%2 ? '#ff97a8' : '#eb638b',{sx:1.74,sy:.28,sz:.76,ry:-q,rz:.21,seg:14}));
    b.sph(1,0,blossom+.1,0,'#e28d20',{sy:.37,seg:18});
    series(68,(i,q)=>{
      const r=.925*Math.sqrt(i/68);
      b.sph(.092,r*cos(q*26),blossom+.13+.37*Math.sqrt(1-r*r),r*sin(q*26),i%3 ? '#ffd443' : '#f4ad21');
    });
  });
  const bee = mount(root,0,0,0);
  part(bee,b=>{
    b.sph(.535,-.46,0,0,gold,{sx:1.52,seg:16});
    for(const x of [-.77,-.27]){
      b.rod(.53,.185,x,0,0,'x',coal,{seg:16});
    }
    b.sph(.44,.19,.018,0,coal,{seg:14});
    b.sph(.427,.668,.05,0,gold,{seg:14});
    b.bar([.86,-.11,0],[1.08,-.51,0],.046,coal);
    for(const s of sides){
      eye(b,.809,.13,s*.315,.159);
      b.bar([.78,.32,s*.16],[.955,.617,s*.2],.03,coal);
      b.sph(.052,.955,.617,s*.2,coal);
      for(const x of [-.46,.11,.5]){
        b.bar([x,-.18,s*.24],[x-.03,-.39,s*.54],.046,coal);
        b.bar([x-.03,-.39,s*.54],[x+.146,-.655,s*.61],.042,coal);
        if(x<0)b.sph(.162,x,-.469,s*.57,'#ffb416',{sy:1.2,seg:11});
      }
    }
  });
  const wings = sides.map(s=>part(bee,b=>{
    for(const i of [0,1]){
      const x=-.13-i*.48;
      b.sph(.36,x,.11,s*.75,'#e0f6ff',{sx:1.08,sy:.143,sz:2.34,ry:-s*(.23+i*.48),seg:14});
      b.bar([0,.146,0],[x*1.62,.147,s*1.19],.018,'#9cc8da');
    }
  },.05,.29,s*.255));
  return t=>{
    const q=t*.97, hover=smooth(.82+1.12*sin(q));
    bee.position.set(-.47-1.42*hover,blossom+1.03+hover*(1.29+.13*sin(8*t)),.1+.63*hover*cos(q));
    bee.rotation.set(.11*hover*sin(t),.27*cos(q),-.166+.2*hover);
    wings.forEach((wing,i)=>wing.rotation.x=-sides[i]*(.23+.57*hover*sin(37*t)));
  };
}

function zoo(root) {
  const bird = mount(root,0,0,0), black='#1c293c';
  part(bird,b=>{
    const half = { sx: 1.55, sz: .82, seg: 18, half: 1 };
    b.sph(.45,0,-.071,0,black,{...half,sy:1.13});
    b.sph(.45,0,-.071,0,snow,{...half,sy:.899,rx:PI});
    b.sph(.321,.584,.092,0,black,{sx:1.1,seg:14});
    b.sph(.112,.919,.037,0,orange,{sx:1.95,sy:.58});
    for (const s of sides){
      b.sph(.17,.595,.062,s*.247,snow,{sx:1.15,sy:1.32,sz:.58,seg:10});
      eye(b,.66,.114,s*.327,.055);
      b.sph(.116,-.71,-.063,s*.119,orange,{sx:1.48,sy:.29});
    }
  });
  const fins = sides.map(s=>part(bird,b=>b.sph(.177,-.16,0,s*.326,black,{sx:1.12,sy:.33,sz:2.43,ry:-s*.39,seg:12}),.17,.02,s*.269));
  const splashes = copies(root,34,b=>b.sph(.054,0,0,0,'#defcff',{sy:1.68}), (o,i,t)=>{
    // Release a short spray at the points where the bird leaves and re-enters.
    const e=i%2 ? 1 : -1, u=((t+16-e*.69-.164*(i%5)/4)%3.2)/.83;
    o.scale.setScalar(u<1 ? .96-u*.87 : .00001);
    o.position.set(e*2.15+cos(i*13.4)*u, -.49+(2.87+i%3)*u*(1-u),.216+sin(i*13.4)*u);
    o.rotation.z=cos(i*13.4)*u;
  });
  return t=>{
    t+=1.6;
    const a=t*tau/3.2, air=Math.max(0,cos(a)), stream=sin(a);
    bird.position.set(2.27*stream,-.672+1.94*air,.92*cos(a));
    bird.rotation.set(0, Math.atan2(.92*stream,2.27*cos(a)), Math.atan2(-1.94*stream*smooth(air*4),Math.hypot(.92*stream,2.27*cos(a))), 'YXZ');
    fins.forEach((f,i)=>{
      f.rotation.x=sides[i]*(.11+sin(11*t)*(1-air)*.85);
      f.rotation.y=-sides[i]*air*.72;
    });
    splashes(t);
  };
}

function treetown(root) {
  const bark='#805331', coal='#21212b', red='#dd3425';
  root.position.y = 16;
  part(root,b=>{
    b.cyl(.46,.51,3.8,-1.02,-1.89,0,bark,{seg:13});
    b.sph(.177,-.555,.335,0,'#402918',{sx:.15,sy:1.18});
    for (const s of sides) {
      b.bar([-1,-1.55,s*.07],[-.48,-.58,s*.54],.116,'#744326');
      b.sph(.2,-.32,-.53,s*.62,'#78a63a',{sx:1.71,sy:.23,rz:.33});
      b.bar([.32,-.57,s*.123],[-.516,-.6,s*.17],.049,'#584134');
      b.bar([-.54,-.74,s*.108],[-.54,-.56,s*.26],.03,'#584134');
    }
  });
  const body=part(root,b=>{
    b.sph(.439,.09,.015,0,ivory,{sy:1.53,sz:.87,rz:-.21,seg:14});
    b.sph(.387,.216,.019,0,coal,{sy:1.57,rz:-.21,seg:14});
    b.sph(.2,-.116,-.497,0,red,{sy:1.16});
    b.sph(.182,-.155,-.91,0,coal,{sy:4.08,sz:.67,rz:-.79,seg:13});
    for (const s of sides) {
      b.sph(.322,.247,-.13,s*.284,coal,{sy:1.49,sz:.36,rz:-.21,seg:13});
      b.sph(.149,.242,.031,s*.39,snow,{sy:1.18,sz:.168});
      for(let k=0;k<3;k++) b.sph(.043,.106+k*.115,-.207-k*.066,s*.386,snow,{sz:.45,sy:.81});
    }
  },.234,-.265,0);
  const head=part(body,b=>{
    b.sph(.409,0,0,0,coal,{seg:16});
    b.sph(.27,.055,.274,0,red,{sx:1.35,sy:.58,seg:13});
    b.cyl(.005,.135,.574,-.563,0,0,'#434047',{rz:PI/2,mid:true});
    for (const s of sides) {
      b.sph(.217,-.082,-.008,s*.299,ivory,{sx:1.35,sz:.474,seg:12});
      eye(b,-.133,.029,s*.395,.074);
    }
  },.065,.613,0);
  return t=>{
    const q=t%3.6, drill=smooth(q*5)*(1-smooth((q-1.42)*4)), hit=drill*(.5+.5*cos(t*30));
    body.rotation.z=-.12+.127*hit;
    head.rotation.z=-.32+.315*hit+.12*(1-drill)*sin(q*3.1);
    head.rotation.y=.6*(1-drill)*sin(q*3.48);
  };
}

function dragon(root) {
  root.position.y=36.51;
  const jade='#259880', cream='#ffdf95', scale='#3bc7a2';
  part(root,b=>{
    b.cyl(1.87,1.68,1.73,0,-1.66,0,'#794830',{seg:23});
    series(14,(i,q)=>b.sph(.481,1.55*cos(q),-.286,1.55*sin(q),snow,{sy:.739,seg:10}));
    series(26,(i,q)=>b.bar([1.66*cos(q),.12+.15*(i%2),1.66*sin(q)],[1.82*cos(q+.89),.37,1.82*sin(q+.89)],.114,i%3 ? '#995b32' : '#c48239'));
    for (const s of sides) {
      b.sph(.51,s*1.04,.717,-.81,'#7db6b4',{sy:1.42,rz:-s*.28,seg:15});
      for (let k=0;k<4;k++) b.sph(.065,s*(1.07+.24*cos(k*2)),.684+k*.132,-.386,'#547579');
    }
    b.lathe([[.005,.028],[.593,.167],[.868,.66],[.89,1.05],[.79,1.05],[.753,.7],[.52,.265],[.005,.153]],0,0,.26,'#ffeecc',{seg:24});
    series(14,(i,q)=>b.cyl(.008,.225,.21+i%3*.107,.801*cos(q),.938,.26+.801*sin(q),ivory,{seg:5}));
  });
  const baby=mount(root,0,0,.25);
  part(baby,b=>{
    b.sph(.56,0,-.644,0,jade,{sy:1.45,seg:14});
    b.sph(.42,0,-.734,.205,cream,{sy:1.49,seg:12});
    for(const s of sides) {
      b.sph(.156,s*.39,-.605,.35,scale,{sy:1.52,rz:s*.47});
    }
  });
  const wings=sides.map(s=>part(baby,b=>{
    for (let k=0;k<3;k++) {
      const x=s*(.143+k*.19), y=.11+k*.102;
      b.sph(.211,x,y,-.04,'#81ce84',{sx:.68,sy:1.53,sz:.24,rz:-s*.42,seg:11});
      b.bar([0,0,0],[x+s*.131,y+.236,-.02],.041,jade);
    }
    b.bar([0,0,0],[s*.496,.69,0],.066,jade);
    b.sph(.081,s*.496,.69,0,cream);
  },s*.302,-.8,-.292));
  const head=part(baby,b=>{
    b.sph(.631,0,0,0,jade,{sx:1.12,sy:.92,seg:18});
    b.sph(.405,0,-.117,.453,scale,{sx:1.16,sy:.67,seg:15});
    for (const s of sides) {
      b.sph(.18,s*.664,.194,-.08,scale,{sx:1.85,sy:.75,rz:s*.74,seg:12});
      b.cyl(.008,.146,.493,s*.424,.56,-.107,cream,{mid:true,rz:-s*.46,seg:11});
      b.sph(.151,s*.344,.07,.485,'#ffb32a',{sy:1.16});
      eye(b,s*.35,.08,.56,.117);
      b.sph(.049,s*.165,-.026,.793,ink,{sx:.82});
      for(let i=0;i<3;i++)b.sph(.034,s*(.528+i*.044),-.129+.034*(i%2),.341-i*.068,'#8bd050');
    }
    b.sph(.4,0,-.307,.46,'#692529',{sy:.23});
  });
  const jaw=part(head,b=>b.sph(.418,0,0,.209,cream,{sy:.31,seg:12}),0,-.342,.214);
  const sparks=copies(head,29,b=>b.sph(.127,0,0,0,'#ff9829',{glow:1.76,sz:1.32}), (o,i,t)=>{
    const u=((t+5-i*.029)%5)/.746, flare=.079+.35*u;
    o.position.set(flare*sin(i*7.7),-.369+u*u*.674+cos(i*7.7)*flare,.68+1.74*u);
    o.scale.setScalar(Math.max(.00001,(1-u)*(i%3 ? 1.22 : 1.73)));
  });
  return t=>{
    t+=.713;
    const q=t%5, blow=smooth((q-.11)*5)*(1-smooth((q-1.37)*3.2));
    baby.position.y=2.174+.084*sin(4*t)-.87*smooth((q-2)*1.76)*(1-smooth((q-3.63)*2.1));
    wings.forEach((wing,i)=>{
      const s=sides[i], up=smooth((baby.position.y-1.42)*1.6);
      wing.rotation.set(-.31,-s*(.47+.405*sin(t*9)),s*(.919*(1-up)+up*(.17+.115*sin(t*9))));
      wing.scale.setScalar(.43+.57*up);
    });
    head.rotation.set(.086-.22*blow,.315+.4*sin(2*t)*(1-blow),.097*cos(3*t));
    jaw.rotation.x=.516*blow+.08;
    sparks(t);
  };
}

function kowloon(root) {
  // The roof is thirteen 2.78-metre floors above the shop.
  root.position.y = 39.74;
  const ginger = '#d77f32', stripe = '#9b431e', pink = '#ef967d', steel = '#828384';
  part(root,b=>{
    b.box(1.48,.802,.72,0,0,0,'#adafa3');
    b.box(1.53,.036,.77,0,.802,0,'#dddad1');
    b.box(1.16,.532,.034,-.047,.098,.363,'#394143');
    series(11,i=>b.box(1.21,.021,.047,-.047,.123+i*.046,.389,steel,{rx:.46}));
    b.box(.323,.071,.016,-.462,.689,.37,'#627983');
    b.cyl(.17,.123,.241,-.49,.839,-.061,'#9b533b',{seg:13});
    series(11,(i,a)=>b.sph(.081,-.49+.107*sin(a),1.134+i%3*.037,-.061+.11*cos(a),i%2 ? '#528338' : '#75983e',{sy:1.75,sz:.47,ry:a,rx:.66}));
  });
  const cat = mount(root,0,.838,0);
  part(cat,b=>{
    b.sph(.168,-.064,.185,0,ginger,{sy:1.147,seg:13});
    b.sph(.131,.051,.259,0,ivory,{sy:1.45,rz:-.23,seg:12});
    for(const s of sides) {
      b.sph(.098,-.086,.1,s*.112,ginger,{sx:1.21,sz:.7});
      b.sph(.061,.035,.038,s*.136,ivory,{sx:1.56,sy:.65,sz:.82});
      for(let i=0;i<3;i++)b.sph(.036,-.129+i*.048,.242,s*.15,stripe,{sx:.37,sy:1.74,sz:.4,rz:-.34});
    }
    b.sph(.053,.151,.172,-.078,ginger,{sy:2.81,rz:.24});
    b.sph(.057,.199,.043,-.078,ivory,{sy:.78});
  });
  const paw=part(cat,b=>{
    b.sph(.049,.031,-.117,0,ginger,{sy:2.86,rz:.258});
    b.sph(.058,.096,-.222,0,ivory,{sy:.82});
    b.sph(.022,.115,-.262,0,'#db957b',{sy:.41});
  },.116,.27,.078);
  const tail=part(cat,b=>{
    let p=[0,0,0];
    series(12,i=>{
      const q=[-.268*sin(i*.245+.29),.061-.059*Math.max(0,i-4),.072*Math.min(4.44,i)+.014*i];
      const c=i<10 ? i%4<2 ? ginger : stripe : ivory;
      b.bar(p,q,.038,c,{seg:8});
      b.sph(.038,q[0],q[1],q[2],c);
      p=q;
    });
  },-.165,.081,.11);
  const head=part(cat,b=>{
    b.sph(.181,0,0,0,ginger,{sx:1.04,sy:.913,seg:16});
    for(const s of sides) {
      b.cyl(.009,.079,.151,-.039,.156,s*.103,ginger,{mid:true,rx:s*.39,seg:9});
      b.cyl(.006,.045,.089,.012,.16,s*.102,pink,{mid:true,rx:s*.39,seg:8});
      b.sph(.061,.147,-.041,s*.045,ivory,{sz:1.16,sy:.81,seg:11});
      b.sph(.042,.146,.027,s*.095,'#c6b950',{sy:1.12});
      eye(b,.17,.029,s*.106,.029);
      for(let k=0;k<3;k++) b.bar([.176,-.039-k*.006,s*.082],[.157,.006-k*.042,s*.225],.0025,ivory);
    }
    b.sph(.022,.208,-.024,0,'#724141',{sy:.77,sz:1.19});
    for(let i=-1;i<=1;i++) b.sph(.017,.124,.114,i*.046,stripe,{sx:1.3,sy:2.74,rz:.965});
  },.093,.439,0);
  const butterfly=mount(root,0,0,0);
  const wings=sides.map(s=>part(butterfly,b=>{
    b.sph(.057,s*.05,0,-.021,'#39aaea',{sy:.128,sz:1.27,ry:s*.2,glow:.27});
    b.sph(.029,s*.043,0,.047,'#3865bb',{sy:.148});
    b.sph(.017,s*.073,.008,-.036,ivory,{sy:.25});
    b.rod(.007,.112,0,0,0,'z',ink);
  }));
  return t=>{
    const q=t*1.72, reach=smooth(1.02*cos(q-.227)+.084);
    butterfly.position.set(.695-.264*cos(q),1.364+.102*sin(q*2),.12+.236*sin(q));
    wings.forEach((wing,i)=>wing.rotation.z=sides[i]*(.524+.71*sin(31*t)));
    head.rotation.set(0,-.26-.315*sin(q),.156+.244*sin(q*2-.25),'YZX');
    tail.rotation.x=.071*sin(q*2);
    tail.rotation.y=.138*sin(q);
    paw.rotation.z=1.62*reach;
  };
}

function santa(root) {
  const hide='#b36b3a', tan='#e7b072', horn='#eed2a2', boot='#553628', red='#ac2638', gold='#efb339';
  part(root,b=>{
    // A manger just outside the stable.
    for(const s of sides){
      b.box(.73,.45,.077,1.58,.32,s*.426,'#996238');
      b.box(.075,.45,.917,1.58+s*.35,.32,0,'#805134');
      for(const d of sides)b.box(.08,.72,.08,1.58+s*.346,-.04,d*.416,'#523826');
    }
    b.sph(.373,1.58,.691,0,'#da9a42',{sy:.55,sz:1.22,seg:14});
    series(33,(i,a)=>b.bar([1.54+.269*cos(a),.657,.358*sin(a)],[1.54+.37*cos(a),.842+.112*sin(a*7),.43*sin(a)],.021,i%2 ? '#ddab47' : '#ffd581'));
    // A lantern on the far post, with the light baked below into this assembly only.
    b.cyl(.052,.053,1.071,1.878,.42,-.45,boot);
    b.cyl(.113,.131,.358,1.878,1.415,-.45,'#ffd276',{glow:1.47,seg:10});
    b.cyl(.026,.174,.165,1.878,1.756,-.45,red);
    b.cyl(.126,.106,.066,1.878,1.36,-.45,gold,{metal:.75});
    b.sph(.46,-.14,1.037,0,hide,{sx:1.533,sy:.96,sz:.73,seg:17});
    b.sph(.116,-.839,1.154,0,ivory,{sx:1.36,sz:.92,rz:-.58});
    for(const s of sides) for(const d of sides) {
      const x=-.164+s*.432, z=d*.202;
      b.sph(.176,x,.835,z,hide,{sy:1.75,sz:.72,rz:-s*.24,seg:11});
      b.cyl(.099,.064,.576,x,.12,z,hide);
      b.sph(.101,x,.194,z,tan,{sy:1.45,sz:.84});
      b.cyl(.077,.097,.14,x,-.036,z,boot);
    }
    for(const x of [-.51,-.092]){
      b.rod(x<-.3 ? .405 : .451,.09,x,1.037,0,'x',red,{sx:.985,sz:.754,seg:17});
    }
  });
  const neck=mount(root,.35,1.17,0);
  part(neck,b=>{
    b.sph(.251,.171,.312,0,hide,{sy:1.96,rz:-.44,seg:14});
    b.sph(.215,.204,.259,0,ivory,{sy:1.73,rz:-.59,seg:12});
    b.cyl(.251,.266,.091,.143,.247,0,red,{rz:-.42,mid:true,seg:16});
    for(const s of sides)b.sph(.056,.136,.224,s*.248,gold,{metal:.62,glow:.24,seg:11});
  });
  const bell=part(neck,b=>{
    b.cyl(.055,.105,.127,0,-.129,0,gold,{metal:.64,glow:.28,seg:12});
    b.sph(.048,0,-.15,0,boot);
  },.367,.139,0);
  const head=part(neck,b=>{
    b.sph(.273,0,0,0,hide,{sx:1.29,sz:.873,seg:16});
    b.sph(.174,.263,-.079,0,tan,{sx:1.33,sy:.779,seg:12});
    b.sph(.115,.427,-.048,0,'#3f2a28',{sy:.72,sz:1.16,seg:13});
    for (const s of sides){
      b.sph(.114,-.146,.146,s*.248,hide,{sx:1.59,sy:.668,rz:-.43,ry:s*.42});
      b.sph(.078,-.134,.136,s*.307,tan,{sx:1.55,sy:.553,rz:-.34,ry:s*.42});
      eye(b,.073,.035,s*.224,.055);
      b.bar([-.088,.173,s*.12],[-.253,.494,s*.197],.041,horn);
      b.bar([-.253,.494,s*.197],[-.594,.617,s*.346],.037,horn);
      for(let i=0;i<3;i++){
        const x=-.251-i*.151, y=.497+i*.056,z=s*(.198+i*.069);
        b.bar([x,y,z],[x+.017,y+.192,z],.028,horn);
        b.sph(.028,x+.017,y+.192,z,horn);
      }
    }
  },.31,.687,0);
  const jaw=part(head,b=>b.sph(.146,.119,0,0,ivory,{sx:1.329,sy:.485}),.112,-.174,0);
  root.traverse(node=>{
    if(!node.isMesh)return;
    const {normal, aM} = node.geometry.attributes;
    for(let i=0;i<normal.count;i++){
      const light = normal.getX(i)*.78 + normal.getY(i)*.58 - normal.getZ(i)*.13;
      aM.setY(i,aM.getY(i)+.126+.46*Math.max(0,light));
    }
  });
  return t=>{
    const q=t*1.463, bow=smooth(.3+.851*sin(q)), shake=.167*sin(t*16)*(1-bow);
    neck.rotation.z=-1.195*bow;
    head.rotation.set(shake,-.27+.193*bow+shake,.081+.44*bow);
    jaw.rotation.z=-.109-.114*sin(13*t);
    bell.rotation.z=-neck.rotation.z+.57*cos(t*13)*(1-bow);
  };
}

function wizard(root) {
  const plumage='#8e552f', feather='#673d2c', glint='#e8931f', trim='#dbac58';
  root.position.y=22.7;
  part(root,b=>{
    b.box(3.21,.13,2.13,0,-.139,-.651,'#785138');
    for(const s of sides) {
      b.bar([s*1.12,-1.27,-1.46],[s*1.12,-.128,.184],.083,'#593f43');
      b.cyl(.093,.095,.64,s*1.39,-.06,.107,trim);
      b.sph(.152,s*1.39,.589,.107,'#88dcfa',{glow:1.04,seg:12});
      b.tor(.209,.017,s*1.39,.589,.107,trim,{rx:PI*.5});
    }
    b.rod(.065,2.75,0,.073,.086,'x','#543b33');
  });
  const owl=mount(root,0,.113,.086);
  part(owl,b=>{
    const half = { sx: 1, sz: 1.153, seg:16, half:1 };
    b.sph(.36,0,.456,.055,plumage,{...half,sy:1.029,rx:-PI/2});
    b.sph(.36,0,.456,.055,ivory,{...half,sy:.767,rx:PI/2});
    for(const s of sides) for(let j=0;j<3;j++){
      b.sph(.034,s*(.048+j*.05),.391+.035*cos(j*4),.334-j*.016,'#b48453',{sx:1.01,sy:.67,sz:.43,rz:s*.41});
      b.sph(.033,s*(.066+j*.053),.051,.004,glint,{sy:1.39,sz:2.16});
    }
    b.sph(.153,0,.177,-.253,feather,{sy:.43,sz:1.73,rx:-.349});
  });
  const head=part(owl,b=>{
    b.sph(.437,0,0,0,plumage,{sy:.803,sz:.764,seg:16});
    for(const s of sides){
      b.sph(.208,s*.15,.009,.222,ivory,{sz:.57,sy:1.17,seg:15});
      b.sph(.134,s*.161,.023,.326,'#f8b439',{sz:.48,seg:14});
      eye(b,s*.161,.024,.363,.096);
      b.sph(.078,s*.258,.246,.05,feather,{sy:1.88,rz:-s*.648,seg:11});
      b.sph(.048,s*.162,.183,.309,'#a66e44',{sx:2.874,sy:.484,rz:s*.245,seg:11});
    }
    b.cyl(.067,.009,.18,0,-.181,.377,glint,{rx:-.334});
    b.rod(.063,.572,0,-.168,.428,'x',ivory,{seg:13});
    b.rod(.071,.064,0,-.168,.428,'x','#af2e38',{seg:13});
    b.sph(.047,0,-.168,.498,'#b8372d',{sz:.339});
  },0,.844,.03);
  const wings=sides.map(s=>part(owl,b=>{
    b.sph(.21,s*.219,0,0,plumage,{sx:1.69,sy:.443,sz:1.29,seg:12});
    for(let i=0;i<5;i++){
      const dz=.181-.109*i;
      b.sph(.097,s*(.416-.015*i),-.052,dz,i%2 ? '#855032' : feather,{sx:3.47,sy:.56,ry:s*.095*i,seg:12});
      b.sph(.046,s*(.36-.018*i),.034,dz,'#e9b882',{sx:1.43,sy:.39,seg:8});
    }
  },s*.221,.576,0));
  return t=>{
    const q=t*1.4, flight=smooth(.108+.939*sin(q));
    owl.position.set(.147*flight*cos(q),.113+.672*flight,.086+.32*flight);
    owl.rotation.x=flight*.239;
    head.rotation.set(.071*cos(t*4.62),.674*sin(q*1.62)*(1-flight),.087*cos(t*3));
    wings.forEach((wing,i)=>{
      wing.rotation.z=sides[i]*(-1.32+flight*(1.34+.774*sin(17*t)));
      wing.scale.x=.771+flight*.229;
    });
  };
}
