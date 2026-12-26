import { brass, dark, ivory, metal, glow, mount, part, series, sides, tau, smooth } from './rig.js';

// A gimballed relay with two banks of linked solar panels.
export function relay(s, id, [x, y, z], [k, color]) {
  const g = mount(s, x,y,z,k);
  part(g, b => {
    b.cyl(.66, .66, 1.53, 0,-.8,0, ivory, { seg: 12, metal: .3 });
    for (const e of sides) {
      b.cyl(.71,.71,.12,0,e*.74-.05,0,color,metal);
      b.rod(.065,1.56,0,0,.49*e,'x',brass,metal);
      b.rod(.18,.58,.82*e,0,0,'x',dark);
      b.rod(.087,.64,.82*e,0,0,'x',brass);
    }
    series(12,(_,a) => b.bar([.68*Math.cos(a),-.66,.68*Math.sin(a)],[.68*Math.cos(a),.7,.68*Math.sin(a)],.022,brass));
    for (let j = -1; j <= 1; j++) b.rod(.12,.25,j*.31,-.27,.63,'z','#245987',{ seg: 12, metal:.6 });
    b.cyl(.18,.29,.26,0,.79,0,dark);
    b.cyl(.38,.47,.3,0,-1.05,0,dark);
    b.sph(.085,.56,-.54,.56,'#ff4245',glow);
    b.cyl(.024,.024,1.45,-.5,.7,0,ivory);
    b.sph(.065,-.5,2.14,0,'#ffe792',glow);
  });
  const panels = sides.map(e => part(g, b => {
    for (let i=0;i<3;i++) {
      const px = e * (.76 + i*1.52);
      b.box(1.48,2.02,.068,px,-1.01,0,brass,metal);
      for(let j=0;j<7;j++) for(let l=0;l<4;l++) b.box(.331,.253,.088,px+(l-1.5)*.352,-.958+j*.276,0,(j+l)%2?'#253f92':'#3758a8',{metal:.48,glow:.17});
    }
    b.rod(.065,4.54,e*2.28,0,-.09,'x',ivory,metal);
  },1.06*e,0,0));
  const dish = part(g, b => {
    b.lathe([[.035,.13],[.2,.15],[.4,.21],[.64,.34],[.82,.53],[.85,.49],[.66,.29],[.46,.17],[.24,.088],[.035,.062]],0,0,0,ivory,{ seg:24 });
    b.tor(.833,.039,0,.51,0,brass,{rx:tau/4,seg:28});
    series(3,(_,a)=>b.bar([.75*Math.cos(a),.47,.75*Math.sin(a)],[0,.97,0],.021,dark));
    b.cyl(.073,.135,.21,0,.85,0,color);
  },0,1.04,0);
  return t => {
    g.rotation.set(.16 * Math.sin(t*.23), .22 * Math.cos(t*.34), .18 + .115 * Math.sin(t*.46));
    g.position.set(x+1.4*k*Math.sin(t*.37), y+k*Math.cos(t*.54), z+.8*k*Math.cos(t*.29));
    dish.rotation.set(.83 + .21 * Math.sin(t*1.3), t*.4, .72 * Math.cos(t*.95),'YXZ');
    panels.forEach(m => { m.rotation.x = .99 * Math.sin(t * .74); });
  };
}

// A wired prop on the sound stage, or a powered landing in reduced gravity.
export function descent(s, id, [x,y,z], [k,ground,dx]) {
  const stage = id === 'filmlot', g = mount(s,x,ground,z,k);
  const ship = mount(g,0,0,0), gold = '#db972d', foil = '#aeb8bf';
  part(ship, b => {
    b.cyl(.96,1.28,.93,0,.88,0,gold,{metal:.48});
    b.cyl(1.03,1.05,.14,0,1.67,0,dark);
    b.box(1.55,1.09,1.41,0,1.81,0,ivory);
    b.cyl(.68,1.06,.43,0,2.88,0,foil,{metal:.4});
    b.cyl(.51,.64,.12,0,3.3,0,ivory);
    b.cyl(.43,.64,.41,0,.48,0,dark,metal);
    for(const e of sides) {
      b.box(.59,.48,.12,.366*e,2.26,.75,'#152c47',{rz:.15*e,metal:.45});
      b.box(.53,.052,.13,.366*e,2.68,.78,'#629cb0',{rz:.15*e});
      b.cyl(.24,.24,.84,e*.9,1.86,0,foil);
      b.cyl(.035,.035,.83,.43*e,3.04,0,dark);
      b.sph(.083,.43*e,3.88,0,e>0?'#55f9de':'#f84724',glow);
      for(const j of sides) {
        const foot=[1.26*e,.08,j*1.15];
        b.bar([.62*e,1.73,.63*j],foot,.066,ivory);
        b.bar([.58*e,1.02,.64*j],foot,.053,dark);
        b.cyl(.18,.29,.13,foot[0],0,foot[2],gold,metal);
      }
    }
    for (let i = 0; i < 7; i++) b.rod(.027,.59,0,.53+.21*i,1.34-i*.054,'x',ivory);
    for (const e of sides) b.bar([.28*e,.36,1.39],[.28*e,1.88,.97],.034,foil);
    b.rod(.111,.16,0,2.06,.79,'z',brass,metal);
  });
  const plume = part(ship, b => {
    b.cyl(.445,.04,1.34,0,-1.34,0,'#ff8b38',{glow:1.75,seg:16});
    b.cyl(.45,.24,.65,0,-.65,0,'#fff6bd',glow);
  },0,.48,0);
  const ceiling = (10.66 - ground) / k;
  if(stage) part(g,b=>{
    for(const e of sides) b.box(dx*2+4,.22,.14,0,ceiling-.23,e*.55,dark);
    for(let i=-1;i<=1;i++) b.box(.14,.28,1.39,dx*i,ceiling-.28,0,brass);
  });
  const strings = stage && part(g,b=>{
    for(const e of sides) {
      b.cyl(.016,.016,1,e*.5,0,.48,dark);
      b.cyl(.016,.016,1,e*.5,0,-.48,dark);
    }
  });
  return t => {
    const u = (t / 13 + .22) % 1;
    const h = smooth((u-.14)*3) * smooth((1-u)*2.65);
    ship.position.x = dx * Math.sin(h * 2.4) * Math.sin(u * tau);
    ship.position.y = h * (y - ground) * 1.24 / k;
    ship.rotation.z = .071 * Math.sin(u * tau * 3) * h;
    plume.visible = h > .07;
    plume.scale.y = Math.min(1, h*3)*(.87 + .124 * Math.sin(t*35));
    if (strings) {
      strings.position.set(ship.position.x, ship.position.y+2.86, 0);
      strings.scale.y = Math.max(.02,ceiling - .05 - strings.position.y);
    }
  };
}
