import { brass, dark, ivory, metal, glow, mount, part, series, sides, tau } from './rig.js';

// Stretcher, cargo sling or camera suspended from a hovering aircraft.
export function helicopter(s, id, [x, y, z], [k, color, load]) {
  const g = mount(s, x,y,z,k), body = mount(g,0,1,0), glass = '#184258', metalBlue = '#53707f';
  part(body, b => {
    b.sph(1.05,1,.05,0,glass,{sx:1.55,sy:1.06,seg:22,metal:.45});
    b.sph(1.19,-.25,0,0,color,{sx:1.58,sz:.96,seg:20});
    b.sph(.86,.43,-.45,0,color,{sx:2.27,sy:.84,sz:1.17,seg:18});
    b.sph(.52,0,.92,0,ivory,{sx:2.45,sz:1.3,seg:16});
    b.cyl(.16,.3,.76,0,1.3,0,dark,metal);
    b.cyl(.2,.52,4.24,-3.16,.45,0,color,{mid:true,rz:1.44,seg:12});
    b.box(.65,1.96,.14,-5.24,.34,0,color,{rz:.29});
    b.box(1.16,.09,2.52,-4.32,.82,0,ivory);
    b.sph(.1,-5.52,2.23,0,'#ff401e',glow);
    for(const e of sides) {
      b.bar([1.54,1,.18*e],[2.46,.01,.27*e],.032,ivory);
      b.box(1.56,1.37,.1,-.38,-.71,1.08*e,ivory);
      b.box(.97,.65,.116,-.5,-.05,1.1*e,glass);
      b.box(.35,.68,.13,.19,-.06,1.1*e,glass);
      b.box(.22,.041,.14,.12,-.28,1.1*e,dark);
      b.rod(.17,.79,-.95,.99,e*.68,'x',metalBlue,metal);
      b.rod(.06,3.8,.2,-1.62,e*.98,'x',dark);
      b.bar([2.1,-1.62,e*.98],[2.46,-1.36,e*.98],.06,dark);
      for(const i of sides) b.bar([i*.88,-.74,e*.48],[i*1.05,-1.62,e*.98],.066,metalBlue);
      b.sph(.075,-4.38,.88,e*1.21,e>0?'#73ffde':'#f63923',glow);
      if (load==='rescue') {
        b.box(.54,.156,.06,-.6,-.46,e*1.16,'#d8262a');
        b.box(.156,.54,.07,-.6,-.65,e*1.16,'#d8262a');
      }
    }
    b.sph(.24,1.78,-.77,0,dark);
    b.rod(.19,.12,1.98,-.84,0,'x','#fff4ba',glow);
  });
  const rotor = part(body,b=>{
    b.cyl(.29,.26,.23,0,-.12,0,metalBlue,metal);
    series(4,(_,a)=>{
      for(const [u,v,w,c] of [[.1,.94,.062,ivory],[.94,4.95,.12,dark],[4.95,5.25,.126,brass]])
        b.bar([u*Math.cos(a),0,u*Math.sin(a)],[v*Math.cos(a),0,v*Math.sin(a)],w,c,{seg:5});
    });
  },0,2,0);
  const tail = part(body,b=>{
    b.rod(.16,.38,0,0,0,'z',dark);
    for (const e of sides) {
      b.box(.15,.83,.09,0,e*.47-.41,.15,ivory);
      b.box(.15,.23,.09,0,e*.84-.11,.15,color);
    }
  },-5.31,1.51,.19);
  const cable = part(g,b=>b.cyl(.022,.022,1,0,-1,0,dark));
  const cradle = part(g,b=>{
    if(load==='camera') {
      b.sph(.54,0,-.51,0,ivory,{seg:16});
      b.rod(.31,.38,0,-.5,.4,'z',dark,{seg:16});
      b.rod(.24,.09,0,-.5,.57,'z','#187c9f',{metal:.5,seg:14});
      b.tor(.25,.027,0,-.5,.63,brass,{seg:20});
      b.sph(.052,.37,-.35,.4,'#ff4821',glow);
    } else {
      const rescue = load==='rescue';
      b.box(2.42,.19,1.21,0,-1.45,0,dark);
      for (const e of sides) for(const j of sides) b.bar([0,0,0],[e*1.16,-1.36,j*.55],.024,metalBlue);
      if(rescue) {
        b.box(2.11,.16,.83,0,-1.26,0,ivory);
        for (const e of sides) {
          b.bar([-1,-.91,.54*e],[1,-.91,.54*e],.06,color);
          for(const j of sides) b.bar([j,-.91,.54*e],[j,-1.36,.54*e],.06,color);
        }
      } else {
        b.box(1.91,.78,1.05,0,-1.26,0,brass);
        for(const e of sides) b.box(.11,.82,1.09,e*.64,-1.28,0,ivory);
      }
    }
  });
  return t => {
    const rock = .08 * Math.sin(t*1.2), length = 2.67 + 1.72*Math.cos(t*.81);
    const bare = load==='camera', h = bare ? 1.33 : 2.67;
    g.position.set(x + k*1.79*Math.cos(t*.51), y + k*.42*Math.sin(t*1.36),z);
    g.rotation.y = -.38+.21*Math.sin(t*.64);
    body.position.y = h;
    body.rotation.set(.053*Math.sin(t*1.84),0,rock*.52);
    rotor.rotation.y = t*10.4;
    tail.rotation.z = t*16.1;
    cable.position.y = h-1;
    cable.rotation.z = rock;
    cable.scale.y = bare ? .35 : length;
    cradle.position.set(Math.sin(rock)*cable.scale.y,h-1-Math.cos(rock)*cable.scale.y,0);
    cradle.rotation.set(0, bare ? .88 * Math.sin(t * .8) : rock * 2, rock);
  };
}

export function aerostat(s, id, [x,y,z], [k, col, trim]) {
  const g = mount(s,x,y,z,k);
  part(g,b=>{
    b.sph(2.02,0,0,0,ivory,{sx:3.34,sy:1.03,seg:36});
    b.sph(2.045,0,.02,0,col,{sx:3.35,sy:.31,seg:32});
    b.sph(1.41,-5.2,.09,0,trim,{sx:1.25,sy:.95,seg:18});
    for(const e of sides){
      b.box(2.18,1.38,.14,-5.8,e*1.41-.69,0,trim,{rz:-.4*e});
      b.box(.32,1.27,.152,-6.14,e*1.42-.63,0,ivory,{rz:-.4*e});
      b.box(2.1,.15,1.6,-5.8,0,e*1.4,trim);
    }
    b.box(3.21,.66,1.17,.54,-2.61,0,col);
    b.box(3.24,.18,1.22,.54,-2.03,0,trim);
    for (let i=0;i<6;i++) b.box(.38,.31,1.21,-.71+.51*i,-2.39,0,'#193d56');
    b.sph(.09,1,-2.68,0,'#ffb92c',glow);
    series(7,(i,a)=>{
      const x=-3.6+1.24*i;
      b.tor(2.027*Math.sqrt(1-(x/6.75)**2),.021,x,0,0,brass,{ry:tau/4,seg:32});
    });
    for(const e of sides) {
      b.bar([0,-2.26,.55*e],[-1.42,-1.81,1.51*e],.06,dark);
      b.rod(.37,1.42,-1.64,-1.81,1.55*e,'x',trim);
    }
  });
  const prop = sides.map(e=>part(g,b=>{
    b.sph(.14,0,0,0,dark);
    for (const j of sides) b.sph(.12,0,j*.57,0,'#8e4727',{sy:4.7,sz:.46});
  },-2.41,-1.81,1.55*e));
  return t=>{
    g.position.set(x+4*k*Math.sin(t*.2),y+.86*k*Math.cos(t*.4),z);
    g.rotation.set(.064*Math.cos(t*.72),-.38+.3*Math.sin(t*.23),.054*Math.sin(t*.5));
    prop.forEach(m=>{m.rotation.x=t*10;});
  };
}

export function balloon(s,id,[x,y,z],[k,col,trim]) {
  const g = mount(s,x,y,z,k);
  part(g,b=>{
    // Convex gores stitched from a shared profile. The seams converge at the throat.
    const profile = [[.61,-2.35],[1,-1.52],[2.52,.46],[2.79,1.23],[2.87,2],[2.68,2.89],[2.08,3.69],[1.22,4.22],[.42,4.47],[0,4.5]];
    b.lathe(profile,0,0,0,ivory,{seg:48});
    series(16,(i,a)=>{
      const point = ([r,y])=>[r*Math.sin(a),y,r*Math.cos(a)];
      for(let j=1;j<profile.length;j++){
        const p=profile[j-1],q=profile[j],r=.5*(p[0]+q[0]),dy=q[1]-p[1],dr=q[0]-p[0];
        b.box(.406*r,Math.hypot(dr,dy)+.033,.107,r*Math.sin(a),p[1]+dy/2-Math.hypot(dr,dy)/2-.0165,r*Math.cos(a),j===4?trim:(i%2?col:ivory),{rx:Math.atan2(dr,dy),ry:a,order:'YXZ'});
        b.bar(point(p),point(q),.028,brass);
      }
      if(i%4===0) b.bar(point(profile[0]),[.82*Math.sin(a),-4.34,.82*Math.cos(a)],.023,dark);
    });
    b.tor(.64,.063,0,-2.31,0,dark,{rx:tau/4});
    b.cyl(.93,.76,.9,0,-5.13,0,'#ad632e',{seg:12});
    for(let i=0;i<7;i++) b.tor(.782+.023*i,.042,0,-5.07+i*.13,0,i===6?dark:'#e6ab5f',{rx:tau/4,seg:12});
    for(const e of sides) {
      b.sph(.18,e*.54,-4.46,.71,ivory,{sy:1.45});
      b.cyl(.23,.18,.39,e*.34,-4.27,0,e===1?trim:col);
      b.sph(.142,e*.34,-3.74,0,'#d38852');
      b.cyl(.169,.173,.1,e*.34,-3.69,0,dark);
    }
    b.rod(.026,1.4,0,-3.22,0,'x',dark);
    b.cyl(.17,.14,.21,0,-3.27,0,'#53707f',metal);
  });
  const flame=part(g,b=>{
    b.cyl(.24,.078,.77,0,0,0,'#ff8729',{glow:2.6});
    b.cyl(.08,.14,.35,0,0,0,'#58bdff',glow);
  },0,-3.13,0);
  return t=>{
    g.position.set(x+k*2.35*Math.cos(t*.28),y+1.47*k*Math.sin(t*.65),z);
    g.rotation.set(.042*Math.cos(t*.74),.17*t,.066*Math.sin(t*.79));
    flame.scale.y=.12+(.85+.065*Math.sin(t*28))*Math.max(0,Math.cos(t*.65));
  };
}
