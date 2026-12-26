// Details fitted to the original counters, desks and work surfaces.
import { sheer } from '../core.js';
import { timber } from '../kit.js';
import { mount, part, copies, series, sides, tau, smooth, brass, dark, ivory, metal } from './rig.js';

const walnut = timber('#713c28'), red = '#a83220', gold = '#edbb55', ink = '#273942';
const { sin, cos, PI } = Math;
const brassRing = { rx: PI / 2, seg: 26, metal: .55 };
const pulse = (x, a, b) => smooth((x - a) * 10) * smooth((b - x) * 10);

// Letters feed in one at a time. The postmark appears only when the die meets the paper.
export function postOffice(s) {
  const g = mount(s, 88.4, 10.44, 2.1);
  part(g, b => {
    b.box(1.86,.043,.48,0,.056,0,walnut);
    for (const e of sides) {
      b.box(1.86,.016,.024,0,.098,.218*e,brass,metal);
      b.box(.095,.06,.42,.8*e,0,0,dark);
      b.box(.44,.12,.32,e*.73,.103,0,ivory);
      for(let j=0;j<7;j++) b.box(.44,.003,.322,e*.73,.108+j*.017,0,'#bd9568');
      b.rod(.018,.58,.21*e,.39,-.17,'y',brass);
      b.sph(.033,.21*e,.68,-.17,brass,metal);
    }
    b.box(.5,.07,.29,0,.55,-.068,'#255744');
    b.rod(.063,.23,0,.56,.01,'y',brass,metal);
    b.box(.47,.02,.22,.73,.226,0,'#ded2ae');
    b.cyl(.06,.069,.14,1.08,0,-.16,ink);
    for (let i=0;i<3;i++) b.bar([1.08,.03,-.16],[1.04+i*.04,.32-i*.03,-.18],.008,gold);
  });
  const wheel = part(g,b=>{
    b.tor(.172,.017,0,0,0,brass,{seg:30});
    series(6,(_,a)=>b.bar([0,0,0],[.17*sin(a),.17*cos(a),0],.009,red));
    b.rod(.032,.09,.13,0,.038,'z',walnut);
  },-.31,.46,-.145);
  const stamp=part(g,b=>{
    b.cyl(.106,.1,.049,0,0,0,dark,{seg:18});
    b.cyl(.035,.1,.07,0,.043,0,brass,metal);
    b.rod(.028,.48,0,.35,0,'y',brass,metal);
    b.sph(.068,0,.6,0,red,{sy:.75});
  },0,0,.01);
  const mail=mount(g,0,.112,0);
  part(mail,b=>{
    b.box(.395,.012,.287,0,0,0,ivory);
    b.box(.062,.004,.064,.136,.013,-.09,red);
    for(let i=0;i<3;i++) b.box(.154-i*.019,.004,.006,-.03,.013,.008+i*.025,ink);
  });
  const seal=part(mail,b=>{
    b.tor(.047,.004,0,.018,0,ink,brassRing);
    for(let i=0;i<3;i++) b.box(.1,.003,.004,-.05,.017,.017*i,ink);
  },.116,0,-.068);
  return t=>{
    const u=(t*.59)%1;
    const onBed=pulse(u,.175,.835);
    mail.position.x=-.735+.62*smooth(u/.28)+.85*smooth((u-.71)/.29);
    mail.position.y=.109+.147*(1-onBed);
    mail.visible=u>.018&&u<.984;
    stamp.position.y=.128+.235*(1-pulse(u,.4,.65));
    seal.visible=u>.49;
    wheel.rotation.z=-tau*u;
  };
}

export function radio(s) {
  const g=mount(s,50.4,28.03,-.24);
  part(g,b=>{
    for (const x of [-.2,.1]) {
      for(let j=0;j<17;j++) b.tor(.121,.008,x,.82+j*.023,-.15,j%3?'#ae572e':gold,brassRing);
      b.rod(.028,.24,x,1.32,-.15,'y',brass,metal);
    }
    for (const x of [-.6,-.2,.2,.6]) {
      b.tor(.112,.014,x,1.85,-.275,brass,{seg:25,...metal});
      b.rod(.1,.025,x,1.85,-.276,'z',ivory,{seg:24});
      series(11,i=>{
        const a=(i-5)*.24;
        b.bar([x+.068*sin(a),1.85+.068*cos(a),-.26],[x+.09*sin(a),1.85+.09*cos(a),-.26],.003,i===10?red:dark);
      });
      b.rod(.048,.083,x,1.60,-.275,'z',dark);
      b.rod(.018,.09,x,1.60,-.268,'z',gold);
    }
    b.box(.4,.03,.13,.29,.813,.2,walnut);
    b.rod(.025,.16,.18,.875,.2,'z',brass,metal);
    for(let j=0;j<9;j++) b.box(.16+.04*sin(j),.003,.005,-.32,.81,.132+j*.017,ink);
    for(let j=0;j<2;j++) {
      b.rod(.103,.058,-.7,1.06+j*.52,.052,'z',dark);
      b.rod(.074,.065,-.7,1.06+j*.52,.06,'z',brass,metal);
      b.tor(.092,.014,-.7,1.06+j*.52,.083,walnut);
    }
    b.box(.2,.52,.082,-.7,1.06,.02,walnut);
  });
  const needles=copies(g,4,b=>{
    b.rod(.009,.01,0,0,0,'z',brass);
    b.bar([0,0,0],[0,.076,0],.005,red);
  },(m,i,t)=>{
    m.position.set(-.6+i*.4,1.85,-.252);
    m.rotation.z=.87*sin(t*(1.9+i*.42)+i*2)+.18*sin(t*12);
  });
  const key=part(g,b=>{
    b.box(.26,.021,.047,.09,0,0,brass,metal);
    b.rod(.05,.037,.19,.031,0,'y',dark,{seg:14});
  },.18,.88,.2);
  const glow=part(g,b=>{
    b.sph(.043,0,0,0,'#8bdcff',{sx:1.55,glow:1.85});
    for (const x of [-.6,.6]) b.sph(.037,x,.78,-.125,'#ffc251',{glow:1.4});
  },0,1.3,-.15);
  return t=>{
    const u=(t*.38)%1, push=pulse(u,0,.23)+pulse(u,.31,.54)+pulse(u,.65,.97);
    key.rotation.z=.24-.38*push;
    glow.visible=push>.36;
    needles(t);
  };
}

const flavours=['#f5bc67','#de6b7c','#6d3021','#91c9a1','#efb7c9','#f7d8a4'];
function sundae(b,x,y,z,i) {
  b.cyl(.065,.031,.023,x,y,z,ivory);
  b.cyl(.021,.017,.06,x,y+.015,z,brass);
  b.cyl(.096,.047,.069,x,y+.07,z,'#b2d8d8',{seg:14});
  b.tor(.094,.007,x,y+.14,z,brass,brassRing);
  for(const e of sides)b.sph(.058,x+e*.041,y+.159,z,flavours[(i+(e+1))%6]);
  b.sph(.057,x,y+.212,z,ivory);
  b.sph(.024,x,y+.268,z,red);
  b.bar([x,y+.27,z],[x+.028,y+.306,z],.003,'#58623d');
  b.bar([x-.05,y+.14,z],[x-.094,y+.29,z],.011,'#faca70');
}

export function sweets(s) {
  const g=mount(s,25.49,13.83,-5.8);
  part(g,b=>{
    for (const x of [-.86,.86]) {
      b.cyl(.146,.159,.059,x,0,0,red);
      b.lathe([[.135,0],[.127,.26],[.092,.32],[.006,.32]],x,.059,0,'#aed4cb');
      b.sph(.041,x,.39,0,brass,metal);
      for(let i=0;i<8;i++) b.bar([x+.07*sin(i),.19,.07*cos(i)],[x+.137*sin(i),.56+.04*sin(i),.137*cos(i)],.011,i%2?red:ivory);
    }
    b.rod(.102,.1,0,.06,0,'y',red);
    b.rod(.02,.74,0,.4,0,'y',brass,metal);
    b.sph(.057,0,.75,0,gold,metal);
  });
  const tray=part(g,b=>{
    for(const [h,r,n] of [[.107,.354,8],[.44,.253,5]]){
      b.cyl(r,r-.03,.025,0,h,0,ivory,{seg:32});
      b.tor(r,.011,0,h+.021,0,red,brassRing);
      series(n,(i,a)=>sundae(b,(r-.075)*sin(a),h+.024,(r-.075)*cos(a),i));
    }
  });
  return t=>{tray.rotation.y=-.72*t;};
}

export function tea(s) {
  const g=mount(s,-57.6,23.12,11.2);
  part(g,b=>{
    // A painted garden trellis behind the window tables.
    for(let i=0;i<17;i++) {
      const x=-2.56+i*.32;
      for(const e of sides)b.bar([x,-.59,-2.14],[x+e*1.36,1.68,-2.14],.016,'#b3a577');
      for(let j=0;j<6;j++){
        const a=i*3.4+j*.44,y=.49+.88*sin(a);
        b.sph(.085,x,y,-2.084,j%2?'#235433':'#488549',{sy:.71,sz:.68,rz:a});
        if(j===0)series(5,(_,r)=>b.sph(.038,x+.055*sin(r),y+.055*cos(r),-2.013,i%2?'#df5173':'#fff3dc'));
      }
    }
    b.rod(.013,.6,0,.325,0,'y',brass,metal);
    b.tor(.046,.009,0,.661,0,brass,metal);
    for (const x of [-.26,.26]) {
      b.rod(.073,.012,x,.009,.15,'y',ivory,{seg:18});
      b.cyl(.05,.032,.066,x,.015,.15,ivory);
      b.rod(.044,.004,x,.08,.15,'y','#763224',{seg:14});
      b.tor(.029,.006,x+.047,.054,.15,ivory);
      b.tor(.05,.004,x,.08,.15,brass,brassRing);
    }
  });
  const plates=part(g,b=>{
    for(const [j,y] of [.16,.313,.47].entries()){
      const r=.251-j*.04;
      b.cyl(r,r-.03,.019,0,y,0,ivory,{seg:28});
      b.tor(r,.006,0,y+.018,0,brass,brassRing);
      series(8-j,(i,a)=>{
        const x=(r-.058)*cos(a),z=(r-.058)*sin(a);
        for(let l=0;l<3;l++)b.cyl(.05,.05,.024,x,y+.02+l*.023,z,l===1?ivory:flavours[(i+j)%6],{seg:10});
        b.sph(.016,x,y+.105,z,i%2?red:'#4d3866');
      });
    }
  });
  const steam=copies(g,32,b=>b.sph(.007,0,0,0,'#fff6dc',{sy:2,glow:.26}), (m,i,t)=>{
    const u=(i/16+t*.57)%1;
    m.position.set((i<16?-.26:.26)+.024*sin(u*8+t),.09+.25*u,.15+.019*sin(u*10-t));
    m.scale.setScalar(.06+sin(PI*u));
  });
  return t=>{ plates.rotation.y=.56*t; steam(t); };
}

export function soda(s) {
  const g=mount(s,-30.13,17.43,-6.3);
  part(g,b=>{
    b.box(1.47,.05,.53,0,.08,0,'#1f6666');
    b.box(1.43,.67,.144,0,.13,-.147,'#477d76');
    b.box(1.51,.066,.38,0,.785,-.07,brass,metal);
    for (const x of [-.43,0,.43]) {
      b.rod(.15,.077,x,.598,-.033,'z','#f8ca4e',{seg:22});
      b.tor(.144,.012,x,.598,.009,ivory,{seg:22});
      series(8,(_,a)=>b.bar([x,.598,.008],[x+.125*cos(a),.598+.125*sin(a),.008],.006,ivory));
      b.rod(.032,.22,x,.411,.043,'z',brass,metal);
      b.rod(.026,.07,x,.39,.135,'y',dark);
      b.cyl(.081,.055,.04,x,.13,.135,'#c4ccbb');
      b.tor(.083,.009,x,.298,.135,ivory,brassRing);
      for (const e of sides)b.bar([x+.062*e,.13,.135],[x+.082*e,.3,.135],.005,ivory);
    }
  });
  const serve=copies(g,3,b=>b.cyl(.079,.058,.134,0,0,0,'#fdb635',{glow:.36,seg:15}), (m,i,t)=>{
    const u=(t*.32+i/3)%1;
    m.position.set(-.43+i*.43,.157,.135);
    m.scale.y=.035+.99*smooth(u*2.35)*smooth((1-u)*7);
  });
  const jet=copies(g,3,b=>b.rod(.013,.185,0,0,0,'y','#ffdd53',{glow:.83}), (m,i,t)=>{
    const u=(t*.32+i/3)%1;
    m.position.set(-.43+i*.43,.262,.135);
    m.scale.setScalar(Math.max(.001,pulse(u,0,.52)));
  });
  return t=>{ serve(t); jet(t); };
}

// A small compass on a gimbal. The bowl stays level while its frame rolls.
export function compass(s) {
  const g=mount(s,-28.4,13.09+.71*.8,-.8,.83);
  part(g,b=>{
    b.cyl(.22,.241,.077,0,0,0,walnut,{seg:26});
    for (const x of [-.235,.235]) {
      b.cyl(.018,.034,.26,x,.064,0,brass,metal);
      b.sph(.034,x,.31,0,brass,metal);
    }
  });
  const cradle=part(g,b=>{
    b.tor(.213,.019,0,0,0,brass,brassRing);
    for(const z of [-.2,.2]) b.rod(.016,.076,0,0,z,'z',brass);
  },0,.31,0);
  part(g,b=>{
    b.lathe([[0,0],[.146,0],[.173,.067],[.177,.14],[.16,.14],[.15,.082],[0,.082]],0,.189,0,brass,{seg:28,...metal});
    b.rod(.16,.019,0,.305,0,'y',ivory,{seg:32});
    series(32,(i,a)=>{
      b.bar([.134*sin(a),.317,.134*cos(a)],[.153*sin(a),.317,.153*cos(a)],.0026,i%8?ink:red);
      if(i%4===0)b.bar([0,.319,0],[.122*sin(a),.319,.122*cos(a)],.004,brass);
    });
  });
  const needle=part(g,b=>{
    for(const e of sides) b.bar([0,0,0],[.132*e,0,0],.011,e<0?red:ink);
    b.sph(.018,0,.005,0,gold,metal);
  },0,.339,0);
  // The GPU lifts this tiny table by more than its entire height on the curved deck.
  for (const piece of g.children) {
    piece.geometry.computeBoundingSphere();
    piece.geometry.boundingSphere.radius += sheer(g.position.x, g.position.y) / g.scale.x;
  }
  return t=>{cradle.rotation.x=.418*sin(t*1.83);needle.rotation.y=.8+.36*sin(t*2.24)+.17*sin(t*6.43);};
}

export function armillary(s) {
  const g=mount(s,-31.06,8.56,-2.8);
  part(g,b=>{
    b.rod(.3,.032,0,.234,0,'y',walnut,{seg:24});
    for (const e of sides) for(const x of [-.26,.26]) b.bar([x,0,.209*e],[x*.5,.249,.1*e],.027,brass);
    b.cyl(.086,.193,.165,0,.24,0,brass,metal);
    b.tor(.529,.034,0,.929,0,brass,{...metal,seg:44});
    b.tor(.554,.026,0,.929,0,brass,brassRing);
    series(32,(i,a)=>{
      b.bar([.524*cos(a),.929+.524*sin(a),.031],[.544*cos(a),.929+.544*sin(a),.031],.005,i%4?ivory:red);
      if (i%2===0)b.sph(.025,.55*cos(a),.929,.55*sin(a),'#4ba593',metal);
    });
  });
  const ring=mount(g,0,.929,0);
  ring.rotation.z=.47;
  const orbit=part(ring,b=>{
    b.tor(.423,.016,0,0,0,'#338574',{seg:32,...metal});
    b.tor(.406,.019,0,0,0,brass,{...brassRing,rx:1.09});
    b.rod(.016,1.166,0,0,0,'y',brass,metal);
    b.sph(.119,0,0,0,'#ec792a',{glow:.84,seg:18});
    b.sph(.065,.417,0,0,'#76d4cb',{seg:16});
    b.sph(.051,-.41,0,0,ivory);
  });
  return t=>{orbit.rotation.y=.77*t;};
}

// Bells, steam and little brass plungers fit over the thirteen existing pipes.
export function whistles(s) {
  const g=mount(s,-40,11.7,-2.4,1.2);
  const height=i=>2+Math.abs(i-6)*.16;
  const lane=(t,i)=>Math.max(0,cos(t*3.4-i*.93))**5;
  part(g,b=>{
    for (let i=0;i<13;i++) {
      const x=-1.44+.24*i;
      b.lathe([[.075,0],[.087,.07],[.117,.115],[.117,.123],[.098,.124],[.07,.08],[.02,.04]],x,height(i)-.03,-.2,brass,metal);
      b.rod(.098,.033,x,height(i)-.11,-.2,'y',red);
      b.rod(.055,.058,x,1.39,-.066,'z',walnut);
      b.bar([x,1.035,.308],[x,1.33,.012],.016,brass);
    }
    for (const y of [.17,.88]) b.box(3.43,.047,.044,0,y,.51,brass,metal);
    for (const x of [-1.52,1.52]) b.rod(.042,1.12,x,.56,.47,'y',brass,metal);
  });
  const pumps=copies(g,13,b=>{
    b.rod(.051,.14,0,0,0,'z',brass,metal);
    b.rod(.045,.041,0,0,.058,'z',gold,{glow:.33});
  },(m,i,t)=>m.position.set(-1.44+.24*i,1.39,.086+.162*lane(t,i)));
  const steam=copies(g,130,b=>b.sph(.071,0,0,0,'#f5f8ee',{glow:.27,seg:7}), (m,i,t)=>{
    const j=i%13,u=(t*1.59+Math.floor(i/13)*.1)%1;
    m.position.set(-1.44+.24*j+.23*u*u,height(j)+.099+u*1.27,-.2+.051*sin(u*7+i));
    m.scale.setScalar(.001+lane(t-.63*u,j)*sin(PI*u)**.46);
  });
  return t=>{steam(t);pumps(t);};
}

// The lighted jets leave room for both diving boards and the swimmers.
export function fountainShow(s) {
  const g=mount(s,-149,18.1,-4.25);
  const jets=sides.map(e=>copies(g,288,b=>b.sph(.066,0,0,0,e<0?'#64f4ff':'#ffb3cb',{glow:1.33,seg:6}), (m,i,t)=>{
    const j=i%6,u=(t*.78+Math.floor(i/6)/48)%1;
    const wave=sin((t-u/.78)*1.99+j*.53);
    const y=u*(1-u)*(19+7*wave);
    m.position.set(e*(7.6-1.03*j)*(1-1.32*u),y,-3.3-.42*cos(j)+1.08*u);
    m.scale.setScalar(.61+.52*u+.17*sin(j+i));
  }));
  const spray=copies(g,128,b=>b.sph(.071,0,0,0,'#a6eeff',{glow:.72,seg:6}), (m,i,t)=>{
    const u=(t*1.88+.37512*i)%1;
    m.position.set((i%2?-1:1)*(1+1.48*sin(i*8))+u*.69*cos(i),u*(1-u)*2.77,-2.24+.51*sin(i*45));
    m.scale.setScalar(.02+1.14*sin(u*PI));
  });
  return t=>{for(const jetsOfSide of jets) jetsOfSide(t); spray(t);};
}
