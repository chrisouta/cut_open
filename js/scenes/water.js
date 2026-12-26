import { brass, dark, ivory, metal, mount, part, copies, series, sides, tau } from './rig.js';

// Each stream follows a parabola, with spreading ripples tied to the landing point.
function stream(g, x, y, z, dx, dz, lift, angle = 0) {
  const nozzle = mount(g, x, 0, z);
  nozzle.rotation.y = angle;
  const jet = copies(nozzle, 74, b => b.sph(.055, 0, 0, 0, '#9debf4', { seg: 6, glow: .48 }), (m, i, t) => {
    const u = (i / 74 + t * 1.28) % 1;
    const spread = .017 + u * u * .105;
    m.position.set(dx * u + spread * Math.sin(i * 42), (y + lift * u) * (1 - u), dz * u + spread * Math.cos(i * 7.24));
    m.scale.setScalar(.68 + .46 * (i % 3) + .08 * Math.sin(t * 3 + i));
  });
  const drops = copies(nozzle, 22, b => b.sph(.044,0,0,0,ivory,{ seg: 6,glow: .4 }), (m,i,t) => {
    const a = i * 2.4, u = (t * 2 + i * .36) % 1;
    m.position.set(dx + .55 * u * Math.sin(a), u * (1 - u) * (1 + .6 * Math.sin(i)), dz + .52 * u * Math.cos(a));
    m.scale.setScalar(1 - .9 * u);
  });
  const rings = copies(nozzle, 3, b => b.tor(.86, .017, 0, 0, 0, '#a3eded', { rx: tau / 4, seg: 28, glow: .32 }), (m, i, t) => {
    const u = (t * .52 + i / 3) % 1;
    m.position.set(dx, .04 - u * .035, dz);
    m.scale.set(.18 + u, 1, .18 + u);
  });
  return t => { jet(t); drops(t); rings(t); };
}

export function fountain(s, id) {
  const bath = id === 'baths' || id === 'hospital', onsen = id === 'onsen', g = mount(s, ...(id === 'hospital' ? [76,.02,-6] : bath ? [0,1.5,-9.6] : onsen ? [6,1.4,-10.16] : [-31.3,14.84,-5.75]));
  const ticks = [];
  if (bath) {
    part(g, b => {
      b.lathe([[0,-1.3],[1,-1.3],[1,.09],[.65,.24],[.31,.31],[.22,.93],[.44,1],[.62,1.4],[1.23,1.64],[1.25,1.75],[1.1,1.78],[.17,1.55]],0,0,0,'#e3cfb6',{ seg: 32 });
      for (const [y,r] of [[.18,.79],[.39,.31],[.84,.28],[1.28,.6],[1.71,1.24]]) b.tor(r,.045,0,y,0,brass,{ rx: tau/4,seg: 36,...metal });
      b.cyl(1.12,.88,.12,0,1.61,0,'#56b2c4',{seg: 32});
      b.cyl(.17,.28,1.07,0,1.7,0,brass,metal);
      b.sph(.35,0,2.72,0,'#548a80',{seg: 16,metal: .32});
      series(12,(_,a) => b.sph(.11,.87*Math.sin(a),1.49,.87*Math.cos(a),'#ba7a2c',{ sy: 1.7,metal:.38 }));
    });
    for (const e of sides) {
      ticks.push(stream(g, 0, 2.91, 0, e * 3.34, 1.34, 6.7));
      ticks.push(stream(g, e * 1.13, 1.74, .44, e * .84, 1.69, 1.55));
    }
  } else if (onsen) {
    part(g, b => {
      b.rod(.24, 3.4,0,.33,-.57,'y','#9fb262',{seg: 12});
      b.rod(.176, 1.45,0,1.79,0,'z','#b89650',{seg: 14});
      b.rod(.139, .04,0,1.79,.72,'z',dark,{seg: 12});
      for (let i=0;i<5;i++) b.rod(.26,.066,0,-.8+i*.65,-.57,'y','#657248');
      for (const e of sides) b.sph(.43,e*.4,-.01,-.4,'#615f54',{sx:1.55,sy:.58});
    });
    ticks.push(stream(g,0,1.76,.75,0,1.35,.17));
  } else {
    part(g, b => {
      b.cyl(.45,.65,.36,0,0,0,dark,metal);
      b.cyl(.21,.33,1.04,0,.3,0,'#ad3220');
      b.rod(.32,1.28,0,1.36,0,'x','#c93621');
      b.rod(.18,.65,.9,1.36,0,'x',brass,metal);
      b.tor(.36,.055,-.85,1.36,0,brass,{ry:tau/4});
      for (const i of sides) b.bar([-.85,1.36-i*.36,0],[-.85,1.36+i*.36,0],.04,dark);
      series(6,(i,a) => b.tor(1.03+i*.116,.065,-.65,.09,-.35,'#c28753',{rx:tau/4,seg:24}));
    });
    ticks.push(stream(g,1.2,1.36,0,4.18,-2.27,5.9));
  }
  return t => ticks.forEach(f => f(t));
}
