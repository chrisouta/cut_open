import { timber } from '../kit.js';
import { brass, dark, ivory, metal, glow, mount, part, series, sides, tau, smooth } from './rig.js';

// A weighted semaphore or an electric block signal, beside the existing track.
export function signal(s,id,[x,y,z],[k,foot]) {
  const g=mount(s,x,foot,z,k), electric=id==='ice';
  part(g,b=>{
    b.box(.77,.23,.7,0,0,0,dark);
    b.cyl(.084,.153,4.52,0,.2,0,electric?'#57616a':ivory,{ seg:10 });
    for(const i of sides) b.rod(.027,3.8,.22*i,2.1,-.23,'y',dark);
    series(13,i=>b.rod(.021,.46,0,.34+i*.29,-.23,'x',dark));
    b.box(.82,.08,.8,0,3.88,-.08,dark);
    b.box(.74,1.44,.34,0,3.93,0,dark);
    b.box(.87,.098,.61,0,5.34,.08,dark);
    for(const h of [4.32,4.98]){
      b.rod(.256,.14,0,h,.18,'z','#141a1d',{seg:18});
      b.tor(.25,.023,0,h,.26,brass,{seg:18});
    }
    b.box(.6,.64,.41,0,.24,.13,'#5b756f');
    for(let i=0;i<5;i++) b.box(.46,.036,.12,0,.39+i*.071,.34,dark);
  });
  const lamp=[4.98,4.32].map((h,i)=>part(g,b=>b.sph(.207,0,0,0,i?'#58ff9b':'#ff3124',{sz:.53,glow:3.1,seg:14}),0,h,.26));
  const arm=!electric && part(g,b=>{
    b.box(1.95,.32,.115,1.13,-.16,0,'#b13220');
    for(const x of [1.32,1.84]) b.box(.18,.32,.13,x,-.16,0,ivory);
    b.rod(.25,.2,0,0,0,'z',brass,metal);
    b.rod(.11,.24,0,0,0,'z',dark);
    b.bar([0,0,0],[-.65,-.1,0],.083,dark);
    b.rod(.19,.13,-.69,-.12,0,'z',dark);
  },0,4.64,.25);
  const indicator=part(g,b=>{
    b.box(.91,.18,.16,.66,-.09,0,ivory);
    b.box(.22,.19,.18,.91,-.095,0,'#b6382d');
    b.rod(.14,.19,0,0,0,'z',brass);
  },0,1.36,.19);
  return t=>{
    const u=(t/11)%1, open=smooth((u-.15)*14)*smooth((.83-u)*14);
    if(arm) arm.rotation.z=-1.05*open;
    lamp[0].visible=open<=.82;
    lamp[1].visible=!lamp[0].visible;
    indicator.rotation.z=.92*(open-1);
  };
}

export function winch(s,id,[x,y,z],[k,floor]) {
  const g=mount(s,x,floor,z,k), panel=id==='skyrise', ore=id==='mine';
  const col=ore?'#994122':'#dc8f27';
  part(g,b=>{
    for(const e of sides) {
      b.box(.81,.26,1.92,e*4.86,0,0,dark);
      for(const j of sides) b.box(.22,7.8,.22,e*4.86,0,j*.63,col);
      for(let i=0;i<5;i++) b.bar([e*4.86,1.54*i,i%2?.63:-.63],[e*4.86,1.54*(i+1),i%2?-.63:.63],.071,dark);
      b.box(10.73,.19,.21,0,7.56,e*.66,dark);
      b.box(10.73,.48,.21,0,7.81,e*.66,col);
      for(let i=0;i<7;i++) b.box(.18,.43,.22,e*(3.25+.27*i),7.83,e*.66,dark,{rz:.32});
      b.sph(.11,4.94*e,8.35,0,'#f45423',glow);
    }
  });
  const carriage=mount(g,0,7.55,0);
  part(carriage,b=>{
    b.box(1.83,.24,1.7,0,.69,0,dark);
    b.box(1.23,.54,1.2,0,-.56,0,col);
    for(const e of sides) b.rod(.23,1.87,e*.64,.46,0,'z',dark,metal);
    b.rod(.35,1.63,0,-.23,0,'z','#404954');
  });
  const barrel=part(carriage,b=>{
    b.tor(.36,.055,0,0,0,brass);
    series(5,(_,a)=>b.bar([0,0,0],[.35*Math.cos(a),.35*Math.sin(a),0],.04,ivory));
  },0,-.23,.85);
  const wire=part(carriage,b=>{for(const e of sides) b.cyl(.032,.032,1,e*.23,-1,0,dark);});
  const load=part(carriage,b=>{
    b.rod(.34,.32,0,0,0,'z',col);
    for(const e of sides) b.bar([0,-.25,0],[e*1.23,-1.23,0],.046,dark);
    if(panel) {
      b.box(3.43,1.89,.16,0,-3.11,0,dark);
      for(const i of [-1,0,1]) {
        b.box(1,1.69,.2,i*1.09,-3,0,'#397e9e',{metal:.56});
        b.box(.14,1.32,.224,i*1.09,-2.83,0,'#84bcc6',{rz:-.48});
      }
    } else {
      b.box(3.66,.35,1.42,0,-2.53,0,dark);
      if(ore) {
        b.box(3.31,.91,1.32,0,-2.21,0,'#8e4a2d');
        series(15,i=>b.rock(.26+.08*Math.sin(i),i%5*.57-1.14,-1.31,(i%3-1)*.32,i%3===0?'#67584a':'#362e28'));
      } else {
        for(let i=0;i<3;i++) for(let j=0;j<4;j++) b.rod(.18,3.32,0,-2+i*.34,(j-1.5)*.33,'x','#788087',metal);
      }
      for(const e of sides) b.box(.13,1.25,1.48,e*1.23,-2.36,0,brass,metal);
    }
  });
  return t=>{
    const u=(t/15)%1, q=smooth((u-.12)*4)*smooth((.87-u)*4);
    const h=(panel?4.37:4.92)-2.89*Math.sin(u*tau)**2;
    carriage.position.x=-2.62+q*5.24;
    wire.scale.y=h;
    load.position.y=-h;
    load.rotation.z=.061*Math.sin(t*2.7)*Math.sin(u*tau)**2;
    barrel.rotation.z=3*h;
  };
}

// A pair of independently winding spools, with a bank of changing pilot lamps.
export function tape(s,id,[x,y,z],[k,foot]) {
  const g=mount(s,x,foot,z,k), paint=id==='collider'?'#345686':'#346358';
  part(g,b=>{
    b.box(2.66,2.98,1.13,0,0,0,dark);
    b.box(2.58,2.64,.18,0,.27,.54,ivory);
    b.box(2.37,1.31,.2,0,1.41,.56,paint);
    for(const e of sides){
      b.rod(.099,.18,.41*e,1.57,.72,'z',brass);
      b.bar([1.12*e,2.06,.79],[.48*e,1.47,.79],.017,dark);
    }
    b.rod(.02,.95,0,1.47,.79,'x',dark);
    b.box(1.78,.41,.13,-.25,.78,.62,'#191e22');
    b.box(.31,.41,.13,.92,.78,.62,paint);
    for(let i=0;i<14;i++) b.box(.041,.17,.22,i*.097-.8,.43,.57,dark);
    b.rod(.107,.12,.92,.976,.77,'z',brass);
  });
  const spools=sides.map(e=>part(g,b=>{
    b.rod(.51,.16,0,0,0,'z','#181c21',{seg:28});
    b.rod(.475,.18,0,0,0,'z','#98bdba',{seg:28,metal:.38});
    b.rod(.143,.24,0,0,0,'z',ivory,metal);
    series(5,(_,a)=>b.rod(.103,.04,.31*Math.cos(a),.31*Math.sin(a),.092,'z',dark,{seg:10}));
  },.63*e,2.08,.76));
  const lights=series(3,j=>part(g,b=>series(5,i=>b.box(.055,.105,.1,-1.07+i*.33+j*.104,.94,.691,['#e87b24','#3dfcbf','#ffca2a'][j],glow))));
  return t=>{
    const a=5*Math.sin(t*.76);
    spools[0].rotation.z=a+.86*Math.sin(a);
    spools[1].rotation.z=a-.86*Math.sin(a);
    lights.forEach((m,j)=>{m.visible=Math.sin(t*(3+j)+2*j)>-.17;});
  };
}

export function clock(s,id,[x,y,z],[k,foot]) {
  const g=mount(s,x,foot,z,k), wood=timber('#83432b'), deep=timber('#512d24');
  part(g,b=>{
    b.box(2.61,.14,1.18,0,0,0,deep);
    b.box(1.76,3,.54,0,.14,-.24,wood);
    b.box(2.54,2.07,.72,0,1.81,0,deep);
    b.box(2.25,1.96,.14,0,1.84,.36,wood);
    for(const e of sides) {
      b.box(1.99,.18,1.22,e*.73,4.19,0,deep,{rz:e*-.64});
      b.box(.18,1.96,.18,e*1.13,1.88,.42,brass);
      b.rod(.03,1.7,.67*e,1.02,.37,'y',brass);
      b.sph(.134,.67*e,.53,.37,brass,{sy:2});
    }
    b.rod(.77,.13,0,2.75,.48,'z',ivory,{seg:36});
    b.tor(.772,.06,0,2.75,.56,brass,{seg:32});
    series(12,(_,a)=>b.box(.057,.12,.05,.64*Math.sin(a),2.69+.64*Math.cos(a),.562,dark,{rz:-a}));
    b.box(.84,.72,.69,0,3.66,0,dark);
  });
  const pendulum=part(g,b=>{
    b.rod(.031,1.28,0,-.64,0,'y',brass);
    b.rod(.255,.18,0,-1.25,0,'z',brass,{seg:22,metal:.35});
  },0,1.78,.61);
  const hands=[.49,.62].map((r,i)=>part(g,b=>{
    b.box(.054,r,.062,0,0,0,i?dark:'#ac3028');
    b.rod(.071,.07,0,0,0,'z',brass);
  },0,2.75,.615+i*.068));
  const bird=part(g,b=>{
    b.sph(.19,0,.13,0,'#c24c2d',{sz:1.55});
    b.sph(.152,0,.27,.17,ivory);
    for(const e of sides)b.sph(.031,e*.087,.286,.29,dark);
    b.cyl(.006,.069,.17,0,.24,.372,brass,{rx:tau/4,mid:1});
  },0,3.72,0);
  const doors=sides.map(e=>part(g,b=>b.box(.411,.73,.081,-.205*e,0,0,wood),e*.419,3.65,.53));
  return t=>{
    const u=(t/8)%1;
    hands[0].rotation.z=-2.1-t*.051;
    hands[1].rotation.z=-t*.612;
    pendulum.rotation.z=.373*Math.sin(t*3.7);
    bird.position.z=.86*smooth((u-.23)*9)*smooth((.77-u)*9);
    bird.rotation.x=.14*Math.sin(t*12);
    doors.forEach((m,i)=>{m.rotation.y=sides[i]*1.66*smooth((u-.17)*12)*smooth((.83-u)*12);});
  };
}
