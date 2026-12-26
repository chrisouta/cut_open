import { timber } from '../kit.js';
import { mount, part, series, copies, smooth, tau, brass, metal, sides, dark, ivory } from './rig.js';

const { sin, cos, PI } = Math;
const cedar=timber('#923d23'), teak=timber('#6f4324'), gold='#f5b933', teal='#107779', red='#b02220';
const polished={metal:.61,seg:22}, flat={...polished,rx:PI/2};

export function treasure(s) {
  const g=mount(s,14.18,1.24,-3.39,1.27);
  part(g,b=>{
    for(const i of sides) {
      b.box(1.84,.58,.105,0,.093,.464*i,cedar);
      b.box(.095,.58,.9,.863*i,.093,0,teak);
      for(const x of [-.79,.79]){
        b.box(.14,.66,.07,x,.055,i*.52,brass,metal);
        for(let j=0;j<4;j++) b.sph(.03,x,.14+j*.134,.557*i,gold,metal);
        b.sph(.105,x,.084,i*.37,teak,{sy:.75});
      }
      b.tor(.113,.023,.99*i,.34,0,brass,{ry:PI/2});
      b.rod(.045,.147,.96*i,.434,0,'x',brass);
    }
    for (const y of [.056,.61]) b.box(1.92,.082,1.07,0,y,0,brass,metal);
    b.box(.31,.28,.098,0,.32,.54,gold,metal);
    b.rod(.048,.019,0,.475,.596,'z',dark);
    b.box(.044,.075,.011,0,.376,.596,dark);
    for(let j=0;j<64;j++){
      const a=j*2.4,r=Math.sqrt(j/64),x=.76*cos(a)*r,z=.39*sin(a)*r;
      b.cyl(.084,.084,.025,x,.655+.063*(1-r),z,gold,{metal:.53,seg:8,rz:.24*sin(j)});
    }
    for(let j=0;j<38;j++) b.sph(.036,.4+.16*sin(j*.46),.743-.32*smooth((j-17)/12)+.042*cos(j*.46),Math.min(.59,-.34+j*.052),ivory);
    for(let j=0;j<12;j++){
      const x=(j%6-2.5)*.24;
      b.cyl(.052,.105,.087,x,.721,-.16+.29*(j%2),['#009e80','#ef4550','#008df2','#874ae3'][j%4],{seg:6,glow:.55});
    }
    for(let j=0;j<15;j++){
      const x=1.32*sin(j*11),z=.64+.45*cos(j*3.78);
      if(Math.abs(x)>.97||z>.58)b.cyl(.09,.09,.028*(j%5+1),x,0,z,brass,metal);
    }
  });
  const lid=part(g,b=>{
    b.box(1.93,.074,1.078,0,0,.53,brass,metal);
    b.box(1.74,.026,.92,0,-.013,.53,teak);
    b.sph(.53,0,.063,.53,cedar,{half:true,sx:1.75,sy:.65,seg:22});
    for(const x of [-.68,0,.68]) b.tor(.505,.041,x,.054,.53,brass,{ry:PI/2,sy:.65,arc:PI,seg:22,...metal});
    b.box(.12,.22,.059,0,-.09,1.065,brass,metal);
  },0,.84,-.53);
  const sparks=mount(g,0,0,0);
  const gleam=copies(sparks,15,b=>{
    for(let j=0;j<4;j++) b.bar([0,0,0],[.051*cos(j*PI/2),.097*sin(j*PI/2),0],.011,'#ffec82',{glow:1.71});
  },(m,i,t)=>{
    const u=(t*.9+i*.43)%1;
    m.position.set(.66*sin(i*48)+.096*sin(6*u+i),.81+.88*u,.27*cos(i*24));
    m.rotation.z=u;
    m.scale.setScalar(.001+sin(PI*u)**3);
  });
  return t=>{
    const f=smooth((sin(t*1.34-1.6)+.76)*1.48);
    lid.rotation.x=-1.42*f;
    gleam(t);
    sparks.visible=f>.8;
  };
}

function mackerel(b) {
  b.sph(.23,0,0,0,'#4697ae',{sx:2.33,sz:.8,seg:16});
  b.sph(.174,.024,-.081,.014,'#ededc8',{sx:2.43,sy:.86});
  for (const e of sides) {
    b.sph(.136,-.538,e*.084,0,'#31546e',{sx:1.6,sz:.33,rz:e*-.64});
    b.sph(.073,.34,.028,e*.132,ivory);
    b.sph(.048,.36,.027,e*.183,dark);
    b.sph(.075,.085,-.067,e*.178,'#28698b',{sx:1.52,sz:.26,rz:.55});
  }
  for(let i=0;i<5;i++) b.sph(.067,-.277+.101*i,.179,.074,'#2b5b79',{sx:.29,sy:.78,rz:-.19});
}

// Two moving pans, suspended vertically at the ends of the same balance beam.
export function scales(s) {
  const g=mount(s,-10.07,-15.76,-3.29);
  part(g,b=>{
    b.box(3.43,.197,1.19,0,0,0,teak);
    b.cyl(.147,.37,.31,0,.198,0,brass,polished);
    b.cyl(.078,.118,1.79,0,.48,0,brass,polished);
    b.sph(.133,0,2.38,0,brass,polished);
    b.tor(.416,.036,0,2.16,-.116,brass,polished);
    b.rod(.403,.033,0,2.16,-.114,'z',ivory,polished);
    series(17,i=>{
      const a=(i-8)*.16;
      b.bar([.29*sin(a),2.16+.29*cos(a),-.09],[.373*sin(a),2.16+.373*cos(a),-.09],.011,i===8?red:dark);
    });
  });
  const beam=part(g,b=>{
    b.box(2.59,.094,.145,0,-.047,0,brass,metal);
    b.bar([0,0,0],[0,.325,0],.021,red);
    b.rod(.094,.22,0,0,0,'z',gold,metal);
  },0,2.16,.06);
  const pans=sides.map(e=>part(g,b=>{
    series(3,(_,a)=>b.bar([0,0,0],[.56*sin(a),-1.27,.56*cos(a)],.014,brass));
    b.lathe([[0,-1.34],[.24,-1.34],[.56,-1.27],[.56,-1.244],[.24,-1.302],[0,-1.302]],0,0,0,brass,polished);
    if(e>0)for(let i=-1;i<=1;i++) {
      const x=.29*i,h=i===0?.34:.24;
      b.cyl(.087,.132,h,x,-1.303,0,dark,metal);
      b.tor(.053,.022,x,-1.29+h,0,brass);
    }
  }));
  const fish=part(pans[0],mackerel,.032,-1.08,-.028);
  return t=>{
    const h=(t*.46)%1,jump=Math.max(0,sin(h*tau))**3;
    const a=beam.rotation.z=.124*cos(h*tau*2)+.066*jump;
    pans.forEach((m,i)=>m.position.set(sides[i]*1.19*cos(a),2.16+sides[i]*1.19*sin(a),.06));
    fish.position.y=-1.066+.484*jump;
    fish.rotation.z=.59*jump*sin(h*tau*2);
  };
}

export function sphere(s) {
  const g=mount(s,-.39,57.84,-3.18);
  part(g,b=>{
    b.box(2.39,.243,1.42,0,0,0,teak);
    b.lathe([[0,0],[.78,0],[.671,.57],[.47,.74],[.15,.85],[0,.85]],0,.24,0,'#ad572b',polished);
    b.tor(.72,.04,0,.56,0,brass,flat);
    for (const e of sides) {
      b.bar([0,.98,0],[1.02*e,.98,0],.068,brass);
      b.rod(.068,1.13,1.02*e,1.51,0,'y',brass);
      b.rod(.078,.53,.853*e,2.06,0,'x',brass);
      b.sph(.11,1.02*e,2.06,0,gold,metal);
    }
  });
  const rotor=mount(g,0,2.06,0);
  part(rotor,b=>{
    b.sph(.637,0,0,0,'#bc592d',polished);
    b.tor(.64,.032,0,0,0,brass,flat);
    for(const e of sides) {
      b.rod(.045,.44,0,e*.81,0,'y',brass);
      b.rod(.041,.35,0,e*1.02,e*.139,'z',brass);
      b.rod(.066,.06,0,e*1.02,e*.332,'z',gold);
      series(12,(_,a)=>b.sph(.034,.618*sin(a),e*.12,.618*cos(a),brass));
    }
  });
  const jets=copies(g,58,b=>b.sph(.052,0,0,0,'#fbedd6',{glow:.45}), (m,i,t)=>{
    const u=(i/29+t*1.83)%1, a=-(t-.48*u)*2.1, e=i<29?1:-1;
    const z=.355+1.57*u;
    m.position.set(.054*sin(i*34),2.06+e*(1.02*cos(a)-z*sin(a))+.23*u*u,e*(1.02*sin(a)+z*cos(a)));
    m.scale.setScalar(.02+1.53*sin(u*PI));
  });
  return t=>{rotor.rotation.x=-t*2.1; jets(t);};
}

// The carp breaches the opaque pool surface, then follows the bend of its tail.
export function carp(s) {
  const g=mount(s,19.1,-14.4,-4.88);
  part(g,b=>{
    for (const [x,z,r] of [[-2.17,.77,.57],[-2.23,-.27,.47],[-1.42,1.08,.38],[2.12,-.91,.54],[1.33,-1.23,.33],[2.56,.31,.52]]) {
      b.cyl(r,r,.017,x,.011,z,'#3f8956',{seg:18});
      for(let j=0;j<7;j++)b.bar([x,.032,z],[x+.95*r*cos(j*.89),.032,z+.95*r*sin(j*.89)],.007,'#79b353');
      if(r<.5)continue;
      b.rod(.032,.2,x,.124,z,'y','#38744a');
      series(10,(j,a)=>b.sph(.133,x+.15*sin(a),.22+j%2*.04,z+.15*cos(a),j%2?'#ff8aaa':'#ffc2c6',{sx:.67,sz:1.35,ry:a,rx:.24}));
      b.sph(.078,x,.301,z,gold);
    }
  });
  const fish=mount(g,0,0,0,1.24);
  part(fish,b=>{
    b.sph(.34,.04,0,0,ivory,{sx:2.08,sz:.86,seg:22});
    b.sph(.243,.25,.115,0,'#e34512',{sx:1.37,sz:1.05,seg:16});
    b.sph(.177,-.264,.173,.1,'#ed5b12',{sx:1.32});
    b.sph(.129,.48,.214,.045,'#f57817');
    b.sph(.144,-.118,.325,0,'#f59d31',{sx:1.64,sz:.19,rz:.24});
    for (const e of sides) {
      b.sph(.073,.52,.09,.183*e,gold,{seg:12});
      b.sph(.048,.543,.1,.221*e,dark,{seg:12});
      b.sph(.016,.551,.123,.258*e,ivory);
      b.sph(.115,.065,.028,e*.341,'#ef8a35',{sx:1.64,sy:.3,sz:1.45,ry:e*.69});
      b.bar([.734,.055,.061*e],[.812,-.06,.182*e],.011,gold);
      for(let j=0;j<6;j++) b.sph(.077,-.32+.116*j,.119,e*(.21+.047*sin(j*.65)),'#ef6325',{sz:.51});
    }
    b.tor(.067,.017,.737,.04,0,'#f28751',{ry:PI/2});
  });
  const tail=part(fish,b=>{
    b.sph(.17,-.135,0,0,ivory,{sx:1.9,sz:.78});
    for(const e of sides)b.sph(.109,-.411,.104*e,0,'#ed5217',{sx:2.19,sz:.57,rz:-e*.57});
  },-.484,0,0);
  const wake=copies(g,6,b=>b.tor(.726,.015,0,0,0,'#aeede3',{rx:PI/2,seg:34,glow:.35}), (m,i,t)=>{
    const u=(t*.67+i/6)%1, a=(t-1.49*u)*.67;
    m.position.set(1.11*sin(a),.021,.76*cos(a));
    m.scale.set(.4+u,1,.29+.75*u);
    m.scale.y=Math.max(.04,1-u);
  });
  return t=>{
    const a=t*.67, leap=Math.max(0,cos(2*a))**4;
    fish.position.set(1.11*sin(a),-.125+.39*leap,.76*cos(a));
    fish.rotation.set(0,Math.atan2(.76*sin(a),1.11*cos(a)),.26*cos(t*2.7+.91),'YXZ');
    tail.rotation.y=.54*sin(6.6*t);
    wake(t);
  };
}
