// Moving exhibits are built once per scene and run on the simulation clock.
import * as THREE from 'three';
import { one, matKit, matOut } from './kit.js';
import { patch } from './core.js';
import { poly } from './shape.js';

const { PI, sin, cos, atan2, hypot }=Math, TAU=2*PI, H=PI/2;
const { lerp, smoothstep }=THREE.MathUtils;
const wood='#996136', oak='#603c24', iron='#424451', rope='#e0b372', gold='#e8a72e', linen='#f8eed5', red='#c93623', blue='#28548a', jade='#178f80';
const metal={metal:.58,seg:10};

export const HERITAGE = {
  pyramid: {"name": "Stone from the Nile", "note": "The dock crew swings a sling of granite from the water to the quay.", "camera": [-139, 4.27, -20, 26, 12, 14, -16.3]},
  colosseum: {"name": "The lion trapdoor", "note": "A winch raises the cage as the two halves of the arena floor swing open.", "camera": [-30.25, -2.36, -2.25, 17, 7, 9, 0.3]},
  castle: {"name": "The spinning shield", "note": "The rider lowers his lance. Watch the painted shield spin as he passes.", "camera": [-35.65, 1.63, -18.4, 22.8, -24, 15, -9]},
  cathedral: {"name": "Stone above the choir", "note": "Two builders walk inside the wheel to wind up a sling of cut stone.", "camera": [15.3, 47.35, -2, 23, -8, 8, 0.3]},
  mont: {"name": "Supper on a rope", "note": "Follow the rope from the great wheel to a basket of provisions.", "camera": [27.9, 27.1, -2.5, 20.7, -4, 9, 0.3]},
  himeji: {"name": "The tipping bamboo", "note": "Water fills a bamboo tube until it tips and taps the stone beside the carp.", "camera": [77.4, 6.8, -3.3, 14, 7, 15, 0.3]},
  maya: {"name": "A shot at the stone ring", "note": "The players trade a rubber ball and send it high toward the stone ring.", "camera": [13, 3.2, -6.8, 29, 1, 13, 0.3]},
  greatwall: {"name": "A signal across the pass", "note": "The watch raises the signal pennants as the next tower answers.", "camera": [-47.5, 30.7, 0.3, 22, 14, 12, 17]},
  palace: {"name": "The dragon chases the pearl", "note": "A gold pearl leads the dragon around the courtyard as the dancers lift its scales in a wave.", "camera": [0, 2.55, 11.4, 36, -8, 14, 17]},
  tulou: {"name": "The lion and the drum", "note": "A pair of dancers makes the lion bow and spring up to the drumbeat.", "camera": [12, 1.87, -8.2, 15, -9, 12, 0.3]},
  viking: {"name": "The Sea Goose takes a stroke", "note": "The crew dips the oars in unison as the striped sail catches the wind.", "camera": [50, 1.2, -4.6, 31, 23, 11, 0.3]},
  rockcity: {"name": "Spices by weight", "note": "The trader slides a weight along the beam until the fragrant cargo balances.", "camera": [-28.6, 1.58, 11.25, 12.6, -8, 29, 17]},
};

// A little reflected light keeps the working faces legible outdoors at
// night. Share one material across scenes and leave daylight unchanged.
const evening = patch(matOut.clone(), {
  kit: 1, id: 'heritage',
  fEmit: `{
    float dusk = smoothstep(.62, 1.5, uLamp);
    float face = max(0., dot(normalize(vN2), vec3(.32, .62, .715)));
    totalEmissiveRadiance += diffuseColor.rgb * vec3(1.,.87,.74) * dusk * (.083 + .225 * face);
  }`
});

const scenes={ pyramid, castle, colosseum, cathedral, mont, himeji, maya, greatwall, palace, tulou, viking, rockcity };

export function buildHeritage(scene,id) {
  const build=scenes[id];
  if(!build)return;
  const ticks=[];
  const on=f=>ticks.push(f);
  const position=(host,obj,p)=>{
    if(p)obj.position.set(...p);
    host.add(obj);
    return obj;
  };
  const root=position(scene,new THREE.Group());
  const group=p=>position(root,new THREE.Group(),p);
  root.name='Heritage '+id;
  const mat=['colosseum','mont'].includes(id)?matKit:evening;
  const part=(f,p,host=root,material=mat)=>position(host,one(null,f,{mat:material}),p);
  // A line has two moving endpoints. Stretch it only along the local Y axis.
  const cable=(radius=.03,col=rope,host=root)=>{
    const line=part(b=>b.cyl(radius,radius,1,0,0,0,col,{seg:6}),null,host);
    line.castShadow=false;
    const axis=new THREE.Vector3(0,1,0), v=new THREE.Vector3();
    return (x,y,z,tx,ty,tz)=>{
      v.set(tx-x,ty-y,tz-z);
      line.position.set(x,y,z);
      line.scale.y=Math.max(.001,v.length());
      line.quaternion.setFromUnitVectors(axis,v.normalize());
    };
  };
  build({part,on,cable,group});
  return t=>{for(const update of ticks) update(t);};
}

// Repeated wooden sheave with a brass boss and a rope groove.
function sheave(b,x,y,z,r){
  for(const e of [-1,1]) b.rod(r,r*.16,x,y,z+e*r*.24,'z',oak,{seg:16});
  b.rod(r*.84,r*.42,x,y,z,'z',rope,{seg:16});
  b.rod(r*.28,r*.83,x,y,z,'z',gold,metal);
  for(let i=0;i<5;i++){
    const a=TAU*i/5;
    b.rod(.085*r,.76*r,x+cos(a)*r*.69,y+sin(a)*r*.69,z,'z',rope,{seg:5});
  }
}

function fireBowl(b,x,y,z,k=1){
  b.cyl(.16*k,.21*k,.41*k,x,y,z,oak,{seg:8});
  b.cyl(.34*k,.19*k,.18*k,x,y+.41*k,z,iron,{seg:9});
  b.sph(.154*k,x,y+.68*k,z,'#ffb83d',{sy:1.55,glow:1.66,seg:7});
  b.cyl(.012*k,.136*k,.43*k,x,y+.72*k,z,'#ffe6a1',{seg:7,glow:1.9,rz:-.137});
}

function pyramid({part,on,cable}){
  // The boom pivots around the upright. Raise first, traverse above the
  // parapet and then lower onto the skids. Reverse to collect the next load.
  const wharves=[-20,-52,-78,58];
  part(b=>{
    for(const z of wharves){
      fireBowl(b,-137.9,1.84,z+3.1,.94);
      for(const dz of [-1.6,1.6]){
        b.bar([-137.4,.1,z+dz],[-139.3,5.25,z],.145,wood);
        b.box(3.2,.23,.26,-136.1,.02,z+dz*.46,oak);
      }
      b.cyl(.19,.27,6.35,-139.3,0,z,oak,{seg:10});
      for(let j=0;j<7;j++) b.cyl(.255,.255,.063,-139.3,4.82+j*.11,z,rope,{seg:10});
      b.cyl(.39,.39,.2,-139.3,6.12,z,'#aa7b3d',{seg:9});
      for(let k=0;k<8;k++) b.rod(.13,2.1,-137.5+k*.37,.21,z,'z',wood,{seg:8});
      for(const e of [-1,1]) for(let i=0;i<3;i++){
        b.box(1.63,.88,1.17,-137.9+(i%2)*1.76,.04+(i>>1)*.92,z+e*3.1,i%2?'#b87e6b':'#d09176');
        b.box(.07,.53,.04,-138+(i%2)*1.76,.25+(i>>1)*.92,z+e*3.1+.59,'#863d2a');
      }
    }
  });
  wharves.forEach((z,i)=>{
    const x=-139.3;
    const boom=part(b=>{
      for(const dz of [-.24,.24]){
        b.bar([-2.7,.1,dz],[4.4,.1,dz],.155,wood,{seg:8});
        b.bar([0,2.4,0],[4.13,.14,dz],.044,rope);
        b.bar([0,2.4,0],[-2.24,.14,dz],.044,rope);
      }
      b.cyl(.12,.22,2.7,0,0,0,oak,{seg:8});
      for(const d of [-2.4,0,3.8]) for(let j=0;j<4;j++) b.rod(.2,.07,d+j*.095,.1,0,'x',rope,{seg:9,sz:2});
      b.box(1.75,1.04,1.02,-1.72,-.83,0,'#aa6e57');
      for(const d of [-2.31,-1.1]) b.box(.08,1.15,1.08,d,-.88,0,oak);
      sheave(b,4.23,0,0,.4);
      b.box(1.26,.68,.06, .69,1.81,0,i%2?red:blue);
      b.sph(.2,.63,2.16,.03,gold,{sz:.14,seg:9});
    },[x,6.32,z]);
    const load=part(b=>{
      for(const dx of [-.91,.91]){
        b.box(.17,.18,2,dx,0,0,oak);
        for(const e of [-1,1]) b.bar([dx,.08,e*.89],[0,2.3,0],.062,rope);
      }
      b.box(2.53,1.4,1.54,0,.18,0,i%2?'#e4ce99':'#b57663');
      for(const dx of [-.91,.91]) b.box(.07,1.45,1.58,dx,.16,0,rope);
      b.tor(.17,.055,0,2.34,0,oak,{seg:10});
      for(const e of [-1,1]) for(let k=0;k<=i;k++) b.box(.07,.48,.035,k*.18-.25,.65,e*.78,'#833724',{rz:-.28});
    });
    const drop=cable(.061), haul=cable(.046);
    on(t=>{
      const q=(t+i*5.7)%25, stroke=12.5-Math.abs(q-12.5);
      const turn=smoothstep(stroke,3.6,9.1);
      const lift=smoothstep(stroke,.5,3.7)-smoothstep(stroke,9,12.2);
      const angle=PI*(1-turn), y=lerp(lerp(-1.28,.34,turn),3.12,lift);
      const tx=x+4.23*cos(angle),tz=z-4.23*sin(angle);
      boom.rotation.y=angle;
      load.position.set(tx,y,tz);
      load.rotation.y=.12*sin(angle*2);
      drop(tx,6.39,tz,tx,y+2.46,tz);
      haul(x,6.5,z,-134.6,1.1,z);
    });
  });
}

function castle({part,group,on,cable}){
  const rider=group(), hide='#744329', mane='#382423', steel='#b9c9d6';
  part(b=>{
    b.sph(.411,-.04,1.176,0,hide,{sx:2.17,sz:.83,seg:14});
    b.bar([.57,1.17,0],[.99,1.78,0],.208,hide,{seg:9});
    b.bar([.43,1.41,0],[.93,1.98,0],.099,mane);
    b.sph(.219,1.2,1.784,0,hide,{sx:1.75,sy:.86,sz:.83,rz:-.48,seg:12});
    b.sph(.151,1.464,1.659,0,'#a57354');
    b.bar([-.8,1.22,0],[-1.171,.55,0],.113,mane);
    b.box(.936,.575,.701,-.099,.945,0,red);
    b.box(.955,.046,.73,-.099,.95,0,gold);
    b.sph(.222,0,1.802,0,blue,{sy:1.45});
    b.cyl(.17,.198,.29,0,2.035,0,steel,metal);
    b.sph(.177,0,2.296,0,steel,{sy:.51,...metal});
    b.box(.06,.046,.296,.147,2.2,0,'#17181a');
    b.sph(.120,-.098,2.447,0,red,{sx:2,ry:.17,rz:-.39});
    for(const e of [-1,1]){
      b.box(.28,.28,.044,-.326,1.098,.361*e,blue,{rz:PI/4});
      b.cyl(.01,.064,.175,1.02,1.923,.101*e,hide,{seg:5});
      b.sph(.045,1.213,1.842,e*.153,'#281906',{seg:7});
      b.bar([.36,1.72,.27*e],[1.317,1.738,e*.158],.021,rope);
      b.bar([0,1.994,e*.172],[.317,1.687,e*.315],.092,steel,metal);
      b.sph(.116,.317,1.687,e*.315,iron);
      b.bar([0,1.53,e*.24],[.178,.883,e*.42],.105,steel,metal);
      b.box(.262,.149,.158,.219,.819,e*.434,iron);
    }
  },null,rider);
  const lance=part(b=>{
    b.rod(.048,3.98,1.407,0,0,'x',wood,{seg:8});
    for(let i=0;i<14;i++) b.rod(.054,.117,.099+i*.232,0,0,'x',i%2?linen:red,{seg:6});
    b.rod(.121,.13,.166,0,0,'x',gold,metal);
    b.sph(.081,3.41,0,0,steel,{sx:1.52,seg:8,...metal});
  },[.317,1.687,.352],rider);
  const legs=[];
  for(const x of [-.54,.54]) for(const z of [-.19,.19]){
    const leg=part(b=>{
      b.bar([0,0,0],[.085,-.451,0],.108,hide,{seg:8});
      b.sph(.101,.085,-.451,0,hide);
    },[x,1.097,z],rider);
    const hoof=part(b=>{
      b.bar([0,0,0],[-.086,-.548,0],.067,hide,{seg:7});
      b.box(.213,.147,.152,-.063,-.649,0,mane,{rz:.09});
    },[.085,-.451,0],leg);
    legs.push({leg,hoof,phase:x*z>0?0:PI});
  }
  part(b=>{
    b.cyl(.14,.21,2.35,-34,.02,-18.65,oak,{seg:10});
    b.cyl(.08,.14,1.25,-34,2.15,-18.65,wood,{seg:8});
    b.sph(.21,-34,3.45,-18.65,gold,{seg:8});
    for(const x of [-41.72,-26.28]) fireBowl(b,x,1.4,-18.65,.85);
    for(let i=0;i<8;i++){
      const x=-41.72+i*1.93;
      poly(b,[[x,1.29,-18.566],[x+1.6,1.29,-18.566],[x+.8,.55,-18.566]],i%2?red:blue,[x,.4,-20]);
    }
    for(const x of [-47,-21]) for(const z of [-14.45,-21.55]){
      b.cyl(.062,.085,3.42,x,0,z,oak,{seg:7});
      b.box(.85,1.2,.08,x+.43,2.2,z,blue);
      poly(b,[[x,2.2,z],[x+.85,2.2,z],[x+.42,1.68,z]],red,[x,2,z-1]);
      b.box(.37,.37,.11,x+.42,2.59,z,gold,{rz:PI/4});
    }
  });
  const target=part(b=>{
    b.rod(.102,5.6,0,0,0,'z',oak,{seg:9});
    b.cyl(.26,.26,.4,0,-.2,0,gold,metal);
    for(const e of [-1,1]){
      const z=2.69*e;
      for(const [r,w,col] of [[.64,.12,oak],[.58,.15,red],[.44,.17,linen],[.31,.2,blue],[.16,.23,gold]]) b.rod(r,w,0,-.29,z,'x',col,{seg:18});
      for(let i=0;i<8;i++) b.rod(.034,.18,0,sin(i*PI/4)*.5-.29,z+cos(i*PI/4)*.5,'x',gold,{seg:5});
    }
  },[-34,2.27,-18.65]);
  on(t=>{
    const a=(t-40)*.34-.38;
    const x=-34+9.4*sin(a),z=-18.65+2.4*cos(a);
    const stride=7.65*t;
    rider.position.set(x,.018+.054*sin(stride)**2,z);
    for(const {leg,hoof,phase} of legs){
      leg.rotation.z=.461*sin(stride+phase);
      hoof.rotation.z=-.66*Math.max(0,cos(stride+phase));
    }
    rider.rotation.y=atan2(2.4*sin(a),9.4*cos(a));
    // Both passes impart torque in the same direction. Keep the lance
    // above the rail on the bends, then level it for the next strike.
    const q=((a+.397)%PI+PI)%PI;
    lance.rotation.z=.083+.69*(smoothstep(q,.18,.91)-smoothstep(q,2.21,3.03));
    target.rotation.y=TAU*(1-Math.max(0,1-q/1.26)**3);
  });
  // Keep the drawbridge stays connected to the lifting tip.
  for(const z of [-2.1,2.1]){
    const stay=cable(.053,iron);
    on(t=>{
      const a=.5*smoothstep(sin(t*.05+2.6),5/6,1);
      stay(-72,9.4,z,-72-10*cos(a)+.4*sin(a),10*sin(a)+.4*cos(a),z);
    });
  }
}

function colosseum({part,on}){
  const traps=[-30.25,-19.25,-8.25,13.75,24.75,35.75];
  for(let i=0;i<traps.length;i++){
    const x=traps[i];
    for(const side of [-1,1]){
      const door=part(b=>{
        for(let j=0;j<5;j++) b.box(.251,.133,1.82,-side*(.13+j*.256),-.14,0,j%2?'#b48655':'#bc9054');
        for(const z of [-.6,.6]){
          b.box(1.27,.048,.095,-side*.64,-.17,z,iron);
          b.rod(.094,.32,0,-.04,z,'z',iron,metal);
          for(const d of [.27,.9]) b.sph(.045,-side*d,-.18,z,rope,{seg:5});
        }
      },[x+side*1.3,0,-2.65]);
      on(t=>{
        const q=((t+6.6+(i+1)*3.7)%21)/21;
        door.rotation.z=-side*1.71*(smoothstep(q,.308,.402)-smoothstep(q,.824,.917));
      });
    }
    if(i>0 && i<5) continue;
    const wheel=part(b=>{
      sheave(b,0,0,0,.67);
      for(let j=0;j<4;j++) b.box(1.88,.085,.1,0,-.042,.32,wood,{rz:j*PI/4});
      b.rod(.28,1.14,0,0,-.6,'z',wood,{seg:10});
    },[x+1.93,-5.19,-1.93]);
    part(b=>{
      for(const z of [-1.93,-2.97]){
        for(const d of [-.52,.52]) b.bar([x+1.93+d,-6.59,z],[x+1.93,-5.19,z],.088,oak);
      }
      for(const d of [-1.32,1.32]){
        sheave(b,x+d,-.53,-1.76,.21);
        b.bar([x+d,-.53,-1.76],[x+1.93,-.62,-1.76],.03,rope);
      }
      b.bar([x+1.93,-.56,-1.76],[x+2.09,-5.2,-2.52],.04,rope);
      for(const d of [-1,1]) b.box(.15,5.8,.18,x+1.51*d,-6.5,-1.59,wood);
      b.box(3.5,.18,.28,x,-.36,-1.51,oak);
    });
    on(t=>{
      const q=((t+6.6+(i+1)*3.7)%21)/21;
      wheel.rotation.z=-20*(smoothstep(q,.3,.5)-smoothstep(q,.72,.90));
    });
  }
}
function cathedral({part,on,cable}){
  // The axis of the treadwheel is the windlass shaft. Feed the rope over
  // a fixed sheave at the end of the crane and down to a four-leg sling.
  for(const [x,y,z,hx,bottom,phase] of [[12,43.1,-2,17.9,1,2.09],[39.5,25.95,-3.6,45.6,.5,2]]){
    const axle=y+2.5;
    part(b=>{
      for(const dz of [-1.12,1.12]){
        for(const e of [-1,1]) b.bar([x+e*1.76,y,z+dz],[x,axle,z+dz],.134,oak);
        b.box(.54,.42,.32,x,axle-.21,z+dz,wood);
      }
      fireBowl(b,x-2.7,y+.1,z,.88);
      b.bar([x,axle,z+.95],[x+1.9,y+7.61,z],.05,rope);
      b.bar([x+1.9,y+7.61,z],[hx,y+9.97,z],.05,rope);
      for(const e of [-1,1]){
        b.box(1.6,.1,.76,hx+e*2.15,y+.035,z,wood);
        for(let i=0;i<4;i++) b.box(.9,.22,.46,hx+e*2.12,y+.14+.22*i,z,i%2?oak:wood);
      }
      for(let j=0;j<9;j++) b.rod(.045,1.05,x+1.84,y+2+j*.51,z-.48,'z',linen,{seg:6});
    });
    const wheel=part(b=>{
      for(const dz of [-.69,.69]){
        b.tor(2.18,.12,0,0,dz,wood,{seg:36,ts:7});
        b.tor(2.02,.049,0,0,dz,rope,{seg:36,ts:5});
        for(let j=0;j<10;j++){
          const a=j*TAU/10;
          b.bar([0,0,dz],[2.18*cos(a),2.18*sin(a),dz],.076,oak);
          b.rod(.095,.33,2.14*cos(a),2.14*sin(a),dz,'z',j%3?iron:gold,metal);
        }
      }
      for(let j=0;j<36;j++){
        const a=j*TAU/36;
        b.box(.316,.108,1.46,2.139*cos(a),2.139*sin(a)-.054,0,j%2?'#bb8551':wood,{rz:a+H});
      }
      b.rod(.234,2.93,0,0,0,'z',iron,metal);
      for(let j=0;j<5;j++) b.rod(.46,.104,0,0,.74+j*.108,'z',j%2?'#ba8846':rope,{seg:12});
      b.box(.52,.136,.11,.08,-.068,1.46,gold);
    },[x,axle,z]);
    const pulley=part(b=>sheave(b,0,0,0,.36),[hx,y+9.6,z]);
    const lift=part(b=>{
      b.box(2.25,1.38,1.46,0,.16,0,'#e4d7b8');
      b.box(1.82,.16,1.62,0,0,0,wood);
      for(const e of [-1,1]) for(const d of [-1,1]){
        b.bar([e*.71,.06,d*.79],[e*.71,1.58,d*.79],.05,rope);
        b.bar([e*.71,1.58,d*.79],[0,2.5,0],.05,rope);
      }
      b.tor(.16,.047,0,2.52,0,iron,{seg:12});
      b.box(.084,.5,.026,-.058,.62,.75,'#9b5130',{rz:-.4});
      b.box(.084,.5,.026,.13,.62,.75,'#9b5130',{rz:.4});
    });
    const fall=cable(.05);
    on(t=>{
      const q=t*.16+phase;
      const progress=smoothstep(.5-.5*cos(q),.015,.82);
      const h=lerp(bottom,y+5.4,progress);
      const sway=sin(t*1.24+phase)*.078*(1-progress);
      wheel.rotation.z=(h-bottom)/.46;
      pulley.rotation.z=(h-bottom)/.36;
      lift.position.set(hx+.35+sway,h,z);
      fall(hx+.35,y+9.63,z,hx+.35+sway,h+2.64,z);
    });
  }
}

function mont({part,on,cable}){
  const pulley=part(b=>sheave(b,0,0,0,.43),[29.26,31.12,-2.4]);
  const drum=part(b=>{
    for(const z of [-.57,.57]) b.rod(.47,.1,0,0,z,'z',oak,{seg:16});
    for(let i=0;i<11;i++) b.rod(.35,.098,0,0,i*.1-.5,'z',i%2?rope:'#bf9054',{seg:13});
    b.box(.74,.11,.16,0,-.055,.61,iron);
  },[25.4,26.2,-1.2]);
  part(b=>{
    for(const z of [-3.34,-1.46]){
      b.box(.25,8.98,.25,28.12,23.04,z,oak);
      b.bar([28.12,27.8,z],[30.27,31.15,z],.119,wood);
      b.box(3.2,.26,.25,28.83,31.04,z,wood);
    }
    b.rod(.12,2.16,29.26,31.12,-2.4,'z',iron,metal);
    b.box(3.6,.15,2.35,28.82,23.03,-2.4,wood);
    for(let i=0;i<5;i++){
      b.sph(.24,22.18+(i%3)*.51,23.21+(i>>2)*.34,-1.91,linen,{sy:1.04,seg:8});
      b.cyl(.084,.049,.12,22.18+(i%3)*.51,23.4+(i>>2)*.34,-1.91,rope,{seg:6});
    }
  });
  const rig=cable(.047);
  const hamper=part(b=>{
    for(const d of [-.86,.86]) for(const e of [-.62,.62]) b.bar([d,0,e],[0,1.73,0],.032,rope);
    for(let j=0;j<4;j++) b.box(1.68,.163,1.2,0,j*.174,0,j%2?wood:'#b48e59');
    for(const x of [-.65,.65]) b.box(.094,.74,1.24,x,-.03,0,oak);
    for(let i=0;i<12;i++){
      const c=['#c45531','#93b23a','#eee5d9','#dbad51'][i%4];
      b.sph(.219,(i%4-1.5)*.367,.73+.075*sin(i*2),((i/4|0)-1)*.34,c,{seg:7});
    }
    b.tor(.143,.04,0,1.75,0,iron,{seg:10});
  });
  on(t=>{
    const h=abbeyLift(t);
    const x=29.66+.108*sin(t*1.9)*sin((h-23.22)*PI/5.69);
    hamper.position.set(x,h,-2.4);
    rig(x,h+1.81,-2.4,29.65,31.14,-2.4);
    pulley.rotation.z=(h-23.22)/.43;
    drum.rotation.z=(h-23.22)/.35;
  });
}
export function abbeyLift(t){
  return 23.22+5.69*smoothstep(.5-.5*cos(t*.244+1.22),.03,.96);
}

function himeji({part,on,cable}){
  // A bamboo deer scarer. The inlet stays fixed while the full lower
  // tube tips, spills into the pond and rocks back against the stone.
  const x=78.1,y=7.39,z=-2.38;
  const bamboo='#869a46',node='#b4c269', water='#98e2ef';
  part(b=>{
    for(const e of [-1,1]){
      b.rod(.098,1.96,x,y-.76,z+.31*e,'y',bamboo,{seg:9});
      for(let j=0;j<4;j++) b.rod(.116,.059,x,y+.17-j*.44,z+.31*e,'y',node,{seg:9});
    }
    b.rod(.073,.94,x,y,z,'z',oak);
    b.rod(.143,2.77,x+1.54,y-.19,z,'y',bamboo,{seg:10});
    b.rod(.117,2.36,x+.62,y+1.07,z,'x',bamboo,{seg:10});
    for(let i=0;i<6;i++) b.rod(.155,.055,x+1.54,y+.95-.42*i,z,'y',node,{seg:10});
    for(let i=0;i<4;i++) b.rod(.128,.047,x+.088+i*.46,y+1.07,z,'x',node,{seg:10});
    b.rod(.08,.02,x-.57,y+1.07,z,'x',oak);
    b.sph(.425,x+.92,y-.75,z,'#827f72',{sx:1.28,sy:1.24,seg:8});
    const lx=x+2.55, lz=z-.94;
    b.cyl(.46,.69,.32,lx,6.05,lz,'#726e65',{seg:8});
    b.cyl(.2,.3,.95,lx,6.3,lz,'#9b9886',{seg:8});
    b.cyl(.57,.4,.18,lx,7.24,lz,'#827f75',{seg:8});
    b.box(.55,.53,.55,lx,7.41,lz,'#ffe7a7',{glow:1.6});
    for(const a of [-.32,.32]) for(const d of [-.32,.32]) b.box(.095,.63,.095,lx+a,7.37,lz+d,'#918d7b');
    b.cyl(.12,.86,.54,lx,7.97,lz,'#716f65',{seg:8});
    b.sph(.15,lx,8.58,lz,'#998f7b',{seg:8});
  });
  const tube=part(b=>{
    b.rod(.193,2.81,-.32,0,0,'x','#92a64e',{seg:14});
    for(let i=0;i<5;i++) b.rod(.205,.063,-1.47+.57*i,0,0,'x','#ced46e',{seg:14});
    b.rod(.156,.025,-1.729,0,0,'x','#63532f',{seg:12});
    for(let i=0;i<4;i++) b.rod(.214,.046,-.13+i*.071,0,0,'x',rope,{seg:10});
  },[x,y,z]);
  const feed=cable(.032,water), splash=cable(.063,water);
  const rings=part(b=>{
    for(const r of [.32,.58,.86]) b.tor(r,.021,0,0,0,'#ddf5f4',{rx:H,seg:24,glow:.55});
  });
  on(t=>{
    const u=t%5, tip=smoothstep(u,3.54,3.98)-smoothstep(u,4.42,4.87);
    const a=lerp(-.34,.77,tip)+.07*sin(33*(u-4.85))*smoothstep(u,4.83,4.88)*(1-smoothstep(u,4.88,5));
    tube.rotation.z=a;
    feed(x-.56,y+1.04,z,x-.56,y-.56*Math.tan(a)+.13,z);
    const tx=x-1.72*cos(a), ty=y-1.72*sin(a);
    const spill=smoothstep(u,3.82,4.07)-smoothstep(u,4.25,4.53);
    splash(tx,ty,z,tx-.37*spill,lerp(ty,5.82,spill),z);
    const r=(u-3.98+5)%5;
    rings.position.set(x-1.71,5.824,z);
    rings.visible=r<1.12;
    rings.scale.set(.11+r*.86,1,.11+r*.86);
  });
}

function maya({part,on}){
  part(b=>{
    // Jade plaques and corbelled steps frame the hoop.
    for(const e of [-1,1]){
      fireBowl(b,13+e*5.4,6.56,-13.1);
      for(let j=0;j<3;j++) b.box(3.1-j*.48,.4,1.72,13+e*5.4,5.38+.39*j,-13.1,j%2?jade:red);
      for(let i=0;i<5;i++){
        const x=13+e*(2.25+i*1.72);
        b.box(1.43,1.41,.224,x,3.28,-12.33,i%2?red:jade);
        b.box(.93,.93,.12,x,3.55,-12.16,'#e0ad5a',{rz:PI/4});
        b.rod(.32,.08,x,4.02,-12.07,'z',i%2?jade:red,{seg:8});
        b.rod(.15,.115,x,4.02,-12.045,'z',linen,{seg:6});
      }
      for(let j=0;j<4;j++){
        const x=13+e*(2.25+j*1.81);
        b.box(1.35,.04,4.95,x,1.48,-10.26,j%2?'#b8573e':'#d99b58',{rx:.59});
      }
    }
    b.tor(1.083,.084,13,4.2,-11.89,jade,{seg:28});
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      b.sph(.104,13+cos(a)*.87,4.2+sin(a)*.87,-11.7,i%2?red:gold,{seg:6});
    }
    for(const x of [9.07,16.93]){
      b.tor(.86,.053,x,.062,-5.7,red,{rx:H,seg:24});
      b.tor(.69,.025,x,.066,-5.7,linen,{rx:H,seg:24});
    }
  });
  const ball=part(b=>{
    b.sph(.316,0,0,0,'#2c201d',{seg:13});
    b.tor(.308,.024,0,0,0,'#cf9455',{seg:18});
    b.tor(.308,.019,0,0,0,'#cf9455',{seg:18,rx:H});
  });
  const l=[9.4,.94,-5.73],r=[16.6,.94,-5.73],hoop=[13,4.2,-12.15];
  const shots=[l,r,[13,.333,-4.55],l,r,hoop,l], durations=[1.41,.66,.68,1.4,1.16,1.15];
  const total=durations.reduce((a,b)=>a+b,0);
  on(t=>{
    let u=t%total,k=0;
    while(u>durations[k] && k<durations.length-1)u-=durations[k++];
    const a=shots[k],b=shots[k+1],f=u/durations[k];
    ball.position.set(lerp(a[0],b[0],f),lerp(a[1],b[1],f)+4.905*u*(durations[k]-u),lerp(a[2],b[2],f));
    ball.rotation.set(t*3,t*2.7,-t*5);
  });
}

function greatwall({part,on}){
  // Each tower hoists its own pair of pennants in response. The signal
  // stays up long enough for the lookout on the opposite ridge to see it.
  for(const [x,y,delay] of [[-47,27.6,0],[48,31.6,5.8]]){
    const z=2.06, mast=x-2.15;
    part(b=>{
      b.rod(.127,6.63,mast,y+3.32,z,'y',oak,{seg:9});
      b.rod(.1,2.34,mast+.39,y+6.46,z,'x',wood,{seg:8});
      b.sph(.175,mast,y+6.7,z,gold,{seg:9});
      for(const d of [-.62,1.36]) {
        sheave(b,mast+d,y+6.4,z,.18);
        b.rod(.036,5.38,mast+d,y+3.7,z+.04,'y',rope);
      }
      b.rod(.042,1.93,mast+.36,y+6.54,z,'x',rope);
      for(const d of [-.7,.7]){
        b.bar([mast+d,y,z+.45],[mast,y+2,z],.086,wood);
        b.bar([mast+d,y,z-.45],[mast,y+2,z],.086,wood);
      }
      for(let i=0;i<9;i++){
        const a=i*TAU/9;
        b.rod(.055,1.17,x+.98*cos(a),y+1.18,z-.46+.98*sin(a),'y',iron);
      }
      b.tor(1,.057,x,y+1.55,z-.46,iron,{rx:H,seg:18});
      for(let i=0;i<6;i++) b.rod(.115,1.47,x,y+1.05+i*.112,z-.46,'x',oak,{ry:i*.9});
    });
    const crank=part(b=>{
      sheave(b,0,0,0,.39);
      b.box(1.24,.098,.1,0,-.045,.22,oak);
      b.rod(.08,.37,.55,0,.37,'z',wood,{seg:7});
    },[mast,y+1.38,z+.17]);
    const flags=[];
    for(const i of [0,1]){
      flags.push(part(b=>{
        const c=i?red:'#efc039';
        poly(b,[[0,0,0],[2.19,-.66,0],[0,-1.34,0]],c,[0,0,-1]);
        poly(b,[[.13,-.17,.02],[1.68,-.66,.02],[.13,-1.16,.02]],i?gold:red,[0,0,-1]);
        b.rod(.21,.054,.57,-.66,.027,'z',c,{seg:12});
        b.rod(.064,1.43,0,-.65,0,'y',oak,{seg:7});
        for(const y of [.04,-1.35]) b.rod(.079,.094,0,y,0,'y',gold);
      }));
    }
    const fire=part(b=>{
      for(let j=0;j<8;j++){
        const a=j*TAU/8;
        b.cyl(.012,.39,1.4+.68*sin(j*4),.52*cos(a),0,.52*sin(a),j%2?'#ff8c17':'#ed4514',{seg:6,glow:1.5,rz:.24*sin(a)});
      }
      b.sph(.66,0,.49,0,'#ffe976',{sy:1.3,seg:7,glow:2});
    },[x,y+1,z-.46]);
    on(t=>{
      const q=(t+4+20-delay)%18;
      const signal=smoothstep(q,.4,4.25)-smoothstep(q,11.5,15.2);
      crank.rotation.z=-signal*6.43;
      flags.forEach((f,i)=>{
        f.position.set(mast+1.36,y+3.53+signal*2.55-1.62*i,z+.04);
        f.rotation.y=.27*sin(t*2.8+1.22*i);
        f.rotation.z=.095*sin(t*4.9+i);
      });
      fire.scale.y=(.46+.76*signal)*(1+.12*sin(7*t+delay)+.07*sin(13*t));
      fire.rotation.y=t*.62;
    });
  }
}
// A continuous closed route lets the tail follow the same bends as the
// head, instead of flipping all the carriers around at the end of a pass.
function palace({part,on,group}){
  const route=new THREE.CatmullRomCurve3([
    [-12,0,13.4],[-7,0,13.85],[0,0,13.46],[7,0,13.8],[12,0,13.5],[14.5,0,11],
    [12,0,8.35],[7,0,8.18],[0,0,8.46],[-7,0,8.16],[-12,0,8.35],[-14.5,0,11]
  ].map(p=>new THREE.Vector3(...p)),true);
  const L=route.getLength(), p=new THREE.Vector3(), next=new THREE.Vector3();
  const red='#e34422', trim='#ffcd48', jade='#0d8377';
  for(let i=-1;i<15;i++){
    const train=group(), head=i===0, pearl=i<0;
    const puppet=part(b=>{
      if(pearl){
        b.sph(.46,0,0,0,trim,{seg:16,metal:.45,glow:.63});
        for(const y of [-.23,0,.23]) b.tor(y===0?.47:.414,.033,0,y,0,red,{rx:H,seg:16});
        b.sph(.093,0,.48,0,linen,{glow:1,seg:8});
      } else if(head){
        b.sph(.81,0,.14,0,red,{sx:1.26,seg:14});
        b.sph(.48,.81,.05,0,trim,{sx:1.34,sy:.65,sz:1.29,seg:12});
        b.sph(.42,.91,-.35,0,red,{sx:1.32,sy:.25,sz:1.3,seg:9});
        b.sph(.28,.99,-.22,0,'#8a2222',{sx:1.39,sy:.36,sz:1.62,seg:8});
        for(const e of [-1,1]){
          b.sph(.29,.43,.48,e*.54,linen,{seg:11});
          b.sph(.155,.56,.47,e*.743,'#27313b',{seg:9});
          b.sph(.054,.64,.54,e*.853,linen,{seg:6,glow:.3});
          b.bar([.68,.78,e*.46],[-.04,.89,e*.64],.113,jade);
          b.bar([-.29,.54,e*.37],[-.85,1.35,e*.58],.107,trim,{seg:8});
          b.bar([-.61,1.03,e*.5],[-.42,1.37,e*.52],.068,trim);
          b.bar([-.71,1.14,e*.56],[-1.28,1.18,e*.6],.067,trim);
          b.sph(.104,1.16,.298,e*.26,'#7a281c',{seg:7});
          b.bar([1.13,.02,e*.36],[1.84,.12,e*.6],.042,linen);
          b.bar([1.84,.12,e*.6],[2.12,.41,e*.74],.035,linen);
          for(let j=0;j<4;j++){
            b.cyl(.093,.01,.25,.68+.19*j,-.28,e*.426,linen,{seg:6});
            b.sph(.19,-.6,.64-j*.29,e*.54,j%2?jade:trim,{sx:2,seg:7});
          }
        }
        for(let j=-3;j<=3;j++) b.bar([1,-.38,j*.123],[.85,-.85+.053*Math.abs(j),j*.153],.047,trim);
      } else {
        const r=.642*(i<12?1:1-(i-11)*.16);
        b.sph(r,0,0,0,red,{sx:.89/r,seg:10});
        b.tor(r,.069,0,0,0,trim,{ry:H,seg:14});
        for(const e of [-1,1]){
          b.sph(.113,.31,-.02,e*r*.91,trim,{seg:6,sy:1.5});
          b.sph(.084,-.28,.19,e*r*.89,jade,{seg:6});
          b.bar([0,-r*.62,e*r*.75],[-.14,-r*1.17,e*r*.79],.038,trim);
        }
        poly(b,[[.25,r*.87,0],[-.52,r+ .45,0],[-.46,r*.65,0]],jade,[0,0,-1]);
        if(i===14) for(let j=-1;j<=1;j++) b.bar([-.46,0,0],[-1.61,.26*j,.29*j],.11,j===0?red:trim);
      }
    },null,train);
    let staff;
    if(i%2===0 || pearl){
      const bearer=part(b=>{
        b.cyl(.22,.235,.65,0,.654,0,i%4?red:jade,{seg:8});
        b.cyl(.236,.247,.089,0,.84,0,trim,{seg:8});
        b.sph(.18,0,1.44,.024,'#be885c',{seg:8});
        b.sph(.187,0,1.52,0,'#28201d',{sy:.71,seg:8});
        b.rod(.17,.067,0,1.634,0,'y',red,{seg:8});
        for(const e of [-1,1]){
          b.bar([0,1.23,e*.21],[.33,1.33,e*.048],.084,red);
          b.bar([0,.66,e*.124],[e*.17,.14,e*.124],.095,'#403341');
          b.box(.28,.13,.2,.08+e*.17,0,e*.124,iron);
        }
      },[-.31,0,0],train);
      staff=part(b=>b.rod(.046,1,0,.5,0,'y',wood),[0,1.03,0],train);
      on(t=>{
        bearer.rotation.z=.041*sin(6*t-i*.52);
      });
    }
    on(t=>{
      const s=(t-40)*1.95+17-(pearl?-3.2:i*1.14), u=(s%L+L)%L/L;
      route.getPointAt(u,p);
      route.getPointAt((u+.002)%1,next);
      train.position.copy(p);
      train.rotation.y=atan2(p.z-next.z,next.x-p.x);
      const wave=t*2.35-i*.63;
      puppet.position.y=(pearl?3.16:2.55)+.42*sin(wave)+.08*cos(t*4);
      if(staff) staff.scale.y=puppet.position.y-1.11;
      puppet.rotation.z=.19*cos(wave);
      if(head) puppet.rotation.y=.18*cos(wave*.79);
    });
  }
}

function tulou({part,on,group}){
  const lion=group(), cream='#ffeccc';
  const face=part(b=>{
    b.sph(.649,0,.04,0,red,{seg:13});
    b.sph(.45,.458,-.096,0,gold,{sx:1.16,sz:1.12,sy:.61,seg:10});
    b.sph(.196,.82,.057,0,'#39302c',{sz:1.45,sy:.79,seg:8});
    b.cyl(.044,.144,.45,-.056,.627,0,gold,{seg:7});
    for(const e of [-1,1]){
      b.sph(.294,.411,.27,.374*e,cream,{seg:10});
      b.sph(.211,.55,.301,.506*e,jade,{seg:10});
      b.sph(.132,.624,.316,.617*e,'#2d2429',{seg:8});
      b.sph(.044,.69,.384,.682*e,linen,{glow:.6,seg:6});
      b.sph(.216,-.26,.49,e*.514,gold,{sy:1.42,seg:8});
      for(let j=0;j<6;j++) b.sph(.136,.22-.118*j,.58-.072*j,e*.436,j%2?gold:cream,{seg:6});
      for(let j=0;j<4;j++) b.bar([.357,-.12,e*.475],[.252-.082*j,-.594,e*.6],.056,cream);
    }
    for(let i=-2;i<=2;i++) b.box(.096,.117,.134,.776,-.344,.135*i,linen);
  },null,lion);
  const jaw=part(b=>{
    b.sph(.36,.26,0,0,red,{sx:1.17,sz:1.17,sy:.31,seg:9});
    for(let j=-3;j<=3;j++) b.bar([.48,-.02,j*.098],[.37,-.33,j*.091],.042,cream);
  },[.206,-.357,0],face);
  const torso=part(b=>{
    b.sph(.48,0,0,0,red,{sx:2.21,seg:13});
    for(let j=0;j<5;j++){
      const x=-.68+.34*j;
      b.tor(.48-.05*Math.abs(j-2),.067,x,0,0,j%2?gold:cream,{ry:H,seg:11});
    }
    b.bar([-.89,.17,0],[-1.25,.5,0],.131,gold);
    b.sph(.21,-1.27,.55,0,cream,{seg:8});
  },null,lion);
  const feet=[];
  for(const x of [-.73,.63]) for(const e of [-1,1]){
    feet.push(part(b=>{
      b.rod(.143,.78,0,.459,0,'y',red,{seg:8});
      for(const y of [.29,.52,.76]) b.rod(.16,.095,0,y,0,'y',gold,{seg:8});
      b.sph(.196,.056,.14,0,cream,{sx:1.23,sy:.65,seg:8});
    },[x,0,e*.277],lion));
  }
  const beaters=[-1,1].map(e=>part(b=>{
    b.rod(.031,.72,0,0,-.36,'z',wood,{seg:6});
    b.sph(.093,0,0,-.72,red,{seg:7});
  },[9.8+e*.24,1.18,-10.25]));
  part(b=>{
    for(let i=0;i<20;i++) b.sph(.051,9.8+.61*cos(i*TAU/20),1.25+.61*sin(i*TAU/20),-10.95,gold,{seg:5});
    b.rod(.197,.052,9.8,1.25,-10.95,'z',red,{seg:14});
  });
  on(t=>{
    const beat=TAU*t*.71, jump=Math.max(0,sin(.5*beat))**4;
    lion.position.set(13.13+.66*sin(t*1.03),.055+.414*jump,-7.76+.27*cos(.63*t));
    lion.rotation.y=PI+.69+.28*cos(.72*t);
    const bow=.17*sin(beat)+.243*jump;
    face.position.set(.66,1.52+bow,0);
    face.rotation.set(.138*sin(t*2),.315*cos(t*2.3),.15+.266*cos(beat));
    jaw.rotation.z=-.25-.226*sin(beat*2);
    torso.position.y=1.13+bow*.37;
    torso.rotation.z=bow*.55;
    feet.forEach((foot,i)=>{
      const step=sin(beat+(i===0||i===3?0:PI));
      foot.position.y=.115*Math.max(0,step);
      foot.rotation.z=.224*step;
      foot.scale.y=1+bow*(i>1?.92:.28);
    });
    beaters.forEach((m,i)=>{m.rotation.x=.37+.33*sin(beat+(i?PI:0));});
  });
}

// Flexible striped canvas on the yard. Top edge and lower corners are
// tied off. Air fills the middle while the lower edge flutters.
function viking({part,on,group}){
  const ship=group([50,-1.9,-4.6]);
  ship.rotation.y=.06;
  const cols=24,rows=12;
  const sail=part(b=>{
    for(let i=0;i<cols;i++){
      const plane=new THREE.PlaneGeometry(6.4/cols,5.75,1,rows);
      plane.rotateY(-H);
      b.add(plane,Math.floor(i/3)%2?'#b8342a':'#f1e2bd',.24,5.825,-3.2+(i+.5)*6.4/cols);
      plane.dispose();
    }
  },null,ship);
  const pos=sail.geometry.attributes.position, original=pos.array.slice();
  pos.setUsage(THREE.DynamicDrawUsage);
  part(b=>{
    for(const e of [-1,1]){
      b.bar([0,8.83,e*3.27],[0,9.81,0],.043,rope);
      b.bar([.24,2.95,e*3.2],[5.92,1.98,e*1.48],.042,rope);
      b.bar([0,9.63,0],[-8.75,3.54,e*.28],.036,rope);
      b.bar([0,9.63,0],[8.65,3.51,e*.28],.036,rope);
      for(const x of [-4.5,-1.5,1.5,4.5]){
        b.tor(.125,.035,x,1.71,e*(2.08-.018*x*x),rope,{seg:10});
      }
    }
    b.sph(.164,0,9.91,0,gold,{seg:8});
    poly(b,[[0,9.75,0],[-2.65,9.38,0],[0,9.07,0]],red,[0,0,-1]);
  },null,ship);
  const oars=[];
  for(const e of [-1,1]){
    const shaft=part(b=>{
      b.rod(.059,4.32,0,0,e*.98,'z','#b48247',{seg:7});
      b.sph(.143,0,0,e*2.84,'#965e32',{sx:1.29,sy:.46,sz:3.58,seg:8});
      b.box(.29,.084,.15,0,-.042,e*2.76,red);
    },null,ship);
    for(const x of [-4.5,-1.5,1.5,4.5]){
      const paddle=x===-4.5?shaft:shaft.clone();
      if(paddle!==shaft) ship.add(paddle);
      paddle.position.set(x,1.71,e*(2.08-.018*x*x));
      const wake=part(b=>b.tor(.41,.036,0,0,0,'#c7eff0',{rx:H,seg:13}),null,ship);
      oars.push({paddle,wake,x,e});
    }
  }
  on(t=>{
    for(let i=0;i<pos.count;i++){
      const y=original[i*3+1],z=original[i*3+2],u=(8.7-y)/5.75;
      const belly=sin(PI*u)*(.81+.24*sin(t*1.74+.49*z));
      pos.setX(i,.24+belly+.2*u*sin(PI*z/3.2)*cos(3*t-z));
    }
    pos.needsUpdate=true;
    sail.geometry.computeVertexNormals();
    for(const {paddle,wake,x,e} of oars){
      const phase=t*2+.055*x, angle=.308+.22*sin(phase);
      paddle.rotation.set(e*angle,e*.487*cos(phase),0,'YXZ');
      const s=sin(phase);
      wake.visible=s>0;
      wake.position.set(x+1.39*cos(phase),.745,e*(4.44-.018*x*x));
      wake.scale.set(.2+s*.98,.68,.175+.4*s);
    }
  });
}

function rockcity({part,on,cable}){
  const x=-28.65,y=2.61,z=11.48;
  part(b=>{
    for(const e of [-1,1]){
      b.bar([x+e*.97,0,z-.41],[x,y,z-.41],.105,oak);
      b.bar([x+e*.98,0,z-.94],[x,y,z-.41],.094,wood);
      b.bar([x+e*.47,1.33,z-.44],[x-e*.47,1.33,z-.44],.052,oak);
    }
    fireBowl(b,x-2.52,0,z-1.6);
    b.rod(.146,1.42,x,y,z-.28,'z',gold,metal);
    b.tor(.269,.057,x,y+.51,z-.47,gold,{seg:16});
    for(const dx of [-1.34,1.36]){
      b.box(1.38,.235,1.1,x+dx,0,z-.31,oak);
      for(let j=0;j<5;j++) b.box(.24,.09,1.1,x+dx+(j-2)*.262,.236,z-.31,wood);
    }
    for(let i=0;i<4;i++){
      const x0=x+1.12+.413*(i%2), z0=z-.68+(i>>1)*.44;
      b.cyl(.138,.179,.256,x0,.34,z0,gold,metal);
      b.tor(.072,.025,x0,.643,z0,iron,{seg:8});
    }
    for(let i=0;i<2;i++){
      b.cyl(.59,.43,.87,x+2.49,.02,z-1.07+i*1.47,wood,{seg:12});
      b.tor(.577,.055,x+2.49,.89,z-1.07+i*1.47,rope,{rx:H,seg:12});
      b.sph(.53,x+2.49,.91,z-1.07+i*1.47,i?jade:'#cf6126',{sy:.55,seg:9});
    }
  });
  // The merchant stands behind the balance, with one hand on the sliding weight.
  const coat='#177a74', skin='#bd7d4f', sx=x+1.04, sy=1.59, sz=z-.69;
  part(b=>{
    const px=sx+.21, pz=sz-.086;
    for(const e of [-1,1]){
      b.box(.194,.112,.29,px+e*.157,.33,pz+.081,oak);
      b.sph(.026,px+e*.058,1.851,pz+.143,iron);
    }
    b.cyl(.187,.312,1.211,px,.436,pz,coat,{seg:10});
    b.cyl(.246,.26,.097,px,1.105,pz,gold,{seg:10});
    b.sph(.149,px,1.747,pz+.052,oak,{sy:.886});
    b.sph(.176,px,1.858,pz,skin,{sy:1.074,seg:11});
    b.sph(.045,px,1.827,pz+.174,skin);
    b.sph(.201,px,1.984,pz,linen,{sy:.71,seg:12});
    b.tor(.197,.035,px,1.984,pz,red,{rx:H});
    b.bar([px+.172,sy,pz],[px+.34,1.272,pz+.08],.091,coat);
    b.bar([px+.34,1.272,pz+.08],[px+.09,1.142,pz+.234],.07,skin);
    b.sph(.092,px+.09,1.142,pz+.234,skin);
  });
  const upper=cable(.097,coat), forearm=cable(.065,skin);
  const hand=part(b=>b.sph(.086,0,0,0,skin));
  const beam=part(b=>{
    b.box(4.05,.136,.146,.4,-.067,0,wood);
    b.box(3.91,.039,.159,.4,.018,0,gold);
    for(let j=0;j<24;j++) b.box(.024,j%5===0?.135:.061,.177,.04+j*.096,-.071,0,linen);
    for(const d of [-1.52,2.37]) b.sph(.116,d,0,0,gold,{seg:8});
    b.rod(.165,.318,0,0,0,'z',gold,metal);
    b.cyl(0,.084,.78,0,.085,0,red,{seg:6});
  },[x,y,z]);
  const pan=part(b=>{
    b.cyl(.666,.431,.243,0,-1.45,0,'#bc8343',metal);
    b.tor(.647,.049,0,-1.208,0,gold,{rx:H,seg:16});
    for(let j=0;j<3;j++) b.bar([0,0,0],[.637*cos(j*TAU/3),-1.224,.637*sin(j*TAU/3)],.026,rope);
    b.sph(.58,0,-1.207,0,'#cc5b24',{sy:.47,seg:11});
    for(let j=0;j<16;j++) b.sph(.082,.356*cos(j*2.4),-1.032+.058*sin(j*1.62),.337*sin(j*2.4),j%2?'#e7a127':'#be4216',{seg:5});
  });
  const weight=part(b=>{
    b.tor(.148,.041,0,0,0,iron,{seg:13});
    b.rod(.043,.61,0,-.402,0,'y',iron);
    b.cyl(.136,.33,.495,0,-1.11,0,iron,metal);
    for(const a of [-1.09,-.86]) b.cyl(.31,.329,.064,0,a,0,gold,metal);
  });
  on(t=>{
    const q=t%10;
    const d=smoothstep(q,1.2,5)-smoothstep(q,8.25,9.84);
    const r=lerp(.54,1.71,d)+.083*sin(q*3.4)*sin(d*PI);
    const a=lerp(.26,.005,d)+.088*sin(5*q)*sin(PI*d);
    beam.rotation.z=a;
    pan.position.set(x-1.5*cos(a),y-1.5*sin(a),z);
    pan.rotation.z=.088*sin(t*2.92);
    weight.position.set(x+r*cos(a),y+r*sin(a),z);
    hand.position.copy(weight.position);
    hand.position.y-=.53;
    const hx=hand.position.x,hy=hand.position.y,dx=hx-sx,dy=hy-sy,dz=z-sz;
    const span=hypot(dx,dz), length=hypot(span,dy);
    const bend=Math.sqrt(Math.max(0,.59**2-.25*length**2));
    const off=.5+bend*dy/(length*span);
    const ex=sx+dx*off,ey=sy+dy*.5-bend*span/length,ez=sz+dz*off;
    upper(sx,sy,sz,ex,ey,ez);
    forearm(ex,ey,ez,hx,hy,z);
  });
}
