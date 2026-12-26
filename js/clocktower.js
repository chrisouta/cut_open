// "Old Lazy", an invented clock tower cut open: four faces, one pendulum, eleven bells, and a keeper who is always five minutes late.
import { matKit, matOut, studio, room, cave, shaft, slope, pool, B, V, G, A, P, X, one1, D, T, M, H, PI, WD, WD2, DK, seq, rr, pick, lerp, clamp, moving, poly, water, SOIL, PAVE, wins } from './studio.js';
import { storey, hollow, ride, spin, gearwheel, truss, keep, tower } from './parts.js'; import './funpark.js'; import './haunted.js'; import './hospital.js'; import './museum.js'; import './opera.js'; import './pirate.js'; import './santa.js'; import './volcano.js'; // props
import './river.js'; // props
import './roles2.js';
const GO = '#e8b83a', BR = '#b8903a', ST = '#d8c4a0', ME = { metal: .7 }, RF = '#4a7a72', W = 11, CY = 44;
const face = (b, x, y, z, r, o = {}) => { b.cyl(r + .5, r + .5, .5, x, y, z, GO, { rx: H, mid: 1, seg: 44, ...ME }); b.cyl(r, r, .6, x, y, z, '#f8f2e0', { rx: H, mid: 1, seg: 44, glow: .25 }); const f = z + (o.back ? -.34 : .34); seq(60, i => { const q = i * PI / 30, l = i % 5 ? .22 : .7; b.box(i % 5 ? .06 : .16, l, .06, x + Math.sin(q) * (r - .5), y + Math.cos(q) * (r - .5) - l / 2, f, '#23262a', { rz: -q }); }); };
const bellBody = b => { b.cyl(.5, .9, .7, 0, 1.1, 0, BR, { ...ME, seg: 20 }); b.sph(.5, 0, 1.8, 0, BR, { ...ME, sy: .7, seg: 16 }); b.cyl(.9, 1.2, .5, 0, .6, 0, BR, { ...ME, seg: 20 }); b.cyl(1.26, 1.26, .14, 0, .5, 0, GO, { ...ME, seg: 20 }); b.box(1.4, .3, .3, 0, 2.1, 0, WD2); b.tor(.85,.055,0,1.22,0,GO,{rx:H,seg:22,ts:5}); };
D('ckBell', b => { bellBody(b); b.sph(.18,0,.4,0,DK); }, { lod: 0 });
D('ckCuck', b => { b.box(1.2, 1.4, .8, 0, 1.2, 0, '#7a4a28'); for (const e of [-1, 1]) b.box(1, .12, 1, e * .36, 2.72, 0, '#5a3a20', { rz: -e * .75 }); b.cyl(.36, .36, .06, 0, 1.8, .42, '#f4ecd8', { rx: H, mid: 1, seg: 16 }); b.bar([0, 1.8, .47], [0, 2.06, .47], .02, DK); b.bar([0, 1.8, .47], [.16, 1.74, .47], .02, DK); b.sph(.13, 0, 2.5, .5, '#4a8ac8'); for (const e of [-.2, .2]) { b.bar([e, 1.2, .1], [e, .3, .1], .012, BR); b.sph(.09, e, .3, .1, '#8a5a34', { sy: 2, seg: 6 }); } });
D('ckGrand', b => { b.box(1, 2.8, .6, 0, 0, 0, '#6a3f22'); b.box(1.2, .9, .7, 0, 2.7, 0, '#7a4a2a'); b.cyl(.36, .36, .04, 0, 3.15, .36, '#f8f2e0', { rx: H, mid: 1, seg: 20 }); b.bar([0, 3.15, .4], [.14, 3.36, .4], .02, DK); b.bar([0, 3.15, .4], [-.18, 3.1, .4], .02, DK); b.box(.6, 1.8, .03, 0, .5, .31, '#23160e'); b.bar([0, 2.2, .34], [.06, 1, .34], .025, GO, ME); b.cyl(.16, .16, .04, .06, .95, .35, GO, { rx: H, mid: 1, seg: 14, ...ME }); });
D('ckPart', b => { b.box(2.6, .1, 1, 0, .9, 0, WD); for (const x of [-1.1, 1.1]) b.box(.12, .9, .8, x, 0, 0, WD2); gearwheel(b, .34, 12, .06, -.8, 1.4, 0, BR); gearwheel(b, .2, 9, .06, -.26, 1.3, .1, '#a8b0b6'); seq(6, i => b.cyl(.1 + (i % 3) * .05, .1 + (i % 3) * .05, .04, .2 + (i % 3) * .3, 1.02, -.3 + (i / 3 | 0) * .4, i % 2 ? BR : '#a8b0b6', { seg: 10, ...ME })); });
D('ckSun', b => { b.cyl(1, 1.2, .9, 0, 0, 0, '#d8ccb0', { seg: 20 }); b.cyl(1.1, 1.1, .1, 0, .9, 0, '#e8dec8', { seg: 24 }); poly(b, [[-.6, 1, 0], [.5, 1, 0], [.5, 1.9, 0]], BR, [0, 1, -9]); poly(b, [[-.6, 1, 0], [.5, 1, 0], [.5, 1.9, 0]], BR, [0, 1, 9]); });
D('ckWat', b => { seq(4, i => { b.cyl(.7, .5, .9, -1.8 + i * 1.2, 2.6 - i * .8, 0, '#8ac0c8', { seg: 14 }); b.box(.9, .1, .9, -1.8 + i * 1.2, 2.5 - i * .8, 0, WD); b.bar([-1.8 + i * 1.2, 2.5 - i * .8, 0], [-1.8 + i * 1.2, 0, 0], .1, WD2); if (i < 3) b.bar([-1.3 + i * 1.2, 2.7 - i * .8, 0], [-.7 + i * 1.2, 2.6 - i * .8, 0], .05, BR); }); });
function theTower(a) {
  a.group('In the tower'); const hy = 38; a.house({ x0: -W, x1: W, y0: 0, y1: hy, z0: -10.4, z1: 5, wall: [14, ST, '#c8b28c'], roof: 'none', trim: '#f0e6cc', bands: [.3, 9.6, 15.4, 21.2, 27, 32.6, hy - .5], win: [wins('ckw', 1.3, 2.6, { fr: '#f0e6cc' }), 5.6, [5, 11, 16.8, 22.6, 28.2, 33.6]], more: (b, q) => { for (const e of [-1, 1]) for (const s of [-1, 1]) { b.box(2.2, hy, 2.2, e * (W + .3), 0, q.cz + s * (q.d / 2 + .1), '#e2d0ac'); b.cyl(0, 1.5, 4, e * (W + .3), hy + 14.4, q.cz + s * (q.d / 2 + .1), RF, { seg: 4 }); } b.box(4.6, 5.4, .3, 0, 0, 5.5, '#6a3f24'); b.cyl(2.3, 2.3, .3, 0, 5.4, 5.5, '#8a5a34', { rx: H, mid: 1, seg: 24 }); b.box(6, .5, 1.6, 0, 8, 5.9, '#f0e6cc'); } });
  // the clock stage: a wall with a face on each side and the wheels between them
  a.house({ x0: -W - .6, x1: W + .6, y0: hy, y1: hy + 14, z0: -11, z1: 5.6, wall: [14, '#e2d0ac', '#d4c098'], roof: 'none', trim: GO, bands: [hy + .2, hy + 13.4], more: b => { face(b, 0, CY + 1, 6.2, 5.2); face(b, 0, CY + 1, -11.6, 5.2, { back: 1 }); } });
  // Start at local time. Both faces then advance from the same clock,
  // so pausing or changing the speed also affects the second hands.
  const now=new Date(), epoch=now.getHours()*3600+now.getMinutes()*60+now.getSeconds()+now.getMilliseconds()/1000;
  let start;
  for(const dir of [-1,1]) {
    const faceZ=dir>0 ? 6.2 : -11.6;
    for(const [length,width,period,depth] of [[3.5,.4,43200,.46],[4.4,.28,3600,.6],[4.75,.066,60,.75]]) {
      const second=period===60, col=second ? '#bc322c' : '#23262a';
      const m=keep(a,b=>{
        b.box(width,length+.64,.09,0,-.64,0,col);
        if(second) b.tor(.22,.047,0,-.83,0,col,{seg:16,ts:5});
        else b.box(width*1.6,.47,.1,0,length-.55,0,col,{rz:PI/4});
        b.rod(second ? .19 : .36,.14,0,0,0,'z',GO,{seg:14});
      },{mat:matOut});
      m.position.set(0,CY+1,faceZ+depth*dir);
      moving.push(t=>{
        start ??= t;
        m.rotation.z=-dir*2*PI*((epoch+t-start)%period)/period;
      });
    }
  }
  a.out(() => a.build(b => { const y = hy + 14, A2 = [[-W - 2, y, -12.4], [W + 2, y, -12.4], [W + 2, y, 7], [-W - 2, y, 7]], C = [0, y - 40, -2.7], P2 = A2.map(p => [p[0] * .42, y + 6, -2.7 + (p[2] + 2.7) * .42]); seq(4, i => { const j = (i + 1) % 4; poly(b, [A2[i], A2[j], P2[j], P2[i]], RF, C); }); b.box(W * 2 + 4, .5, 19.4, 0, y - .4, -2.7, '#f0e6cc'); for (const e of [-1, 1]) for (const s of [-1, 1]) b.cyl(.36, .4, 5, e * 4.4, y + 6, -2.7 + s * 3, '#f0e6cc', { seg: 10 }); b.box(11, .5, 8.4, 0, y + 11, -2.7, GO); const Q = [[-5.8, y + 11.4, -7.2], [5.8, y + 11.4, -7.2], [5.8, y + 11.4, 1.8], [-5.8, y + 11.4, 1.8]]; seq(4, i => { const j = (i + 1) % 4; poly(b, [Q[i], Q[j], [0, y + 21, -2.7]], RF, C); }); b.cyl(.1, .1, 3, 0, y + 20.6, -2.7, GO, ME); b.sph(.5, 0, y + 23.8, -2.7, GO, ME); b.box(1.6, .5, .08, .8, y + 22, -2.7, GO, ME); }));
  const o = { z0: -10, z1: 4.6 }, R = (n, y, h, look, items, note, q) => room(n, -W + .5, W - .5, y, h, look, items, { ...o, note, ...q });
  R('Entrance hall', .2, 9, 'marble', [X((b, r) => { gearwheel(b, 2.6, 22, .3, 0, r.y + 5.4, -9.6, BR); gearwheel(b, 1.3, 12, .3, 3.7, r.y + 6.6, -9.6, '#a8b0b6'); }), V(['ckGrand'], -8, 5), V(['hightable', 'mBarrierM'], -3.6, 6), P(['gvis', 'ckkee', 'gkid'], 7, ['look', 'wave', 'idle'], ['Ticket, please. The tour starts on time. The tour has never started on time.', 'Compares his watch with the tower. Apologises to his watch.', '312 steps. She has already counted four.'], { z: [-3, -.9] })], 'The tour starts on time. It has never done so.', { bare: 1 });
  R('Clock hospital', 9.8, 5.2, 'white', [V(['ckGrand', 'hbed'], -7, 3.6), V(['ckPart'], -3.6, 5), P(['ckkee', 'ckapp', 'gdoc'], 6, ['work', 'look', 'work'], ['Listens to the grandfather clock. “Tick”, he says. “Tock”, it says. He nods gravely.', 'The kitchen clock is running a temperature. It has been hung over the oven.', 'This one stopped at the first kiss. It is not to be repaired.'], { z: [-2.6, -1] })], 'This one stopped at the first kiss. It is not to be repaired.');
  R('Cuckoo room', 15.6, 5.2, 'log', [V(['ckCuck'], -9, 1.6, { y: 1 }), V(['ckCuck'], -9, 1.6, { y: -.8 }), V(['ckPart', 'workbench'], -4, 5), P(['ckkee', 'ckapp', 'ckapp'], 5, ['work', 'look', 'wave'], ['Forty cuckoos. At noon he goes for a walk.', 'Feeds them. They are made of wood. He feeds them sawdust.', 'This one says “Oh, sorry” instead of “cuckoo”. It is English.'], { z: [-2.4, -1] })], 'At noon, everybody goes for a walk.');
  R('Keeper’s flat', 21.4, 5.2, 'timber', [A('rvstove', 3, -8), V(['bed1', 'dtable', 'armchair'], -5, 5), B(['fGClock', 'pic'], 3), P(['ckkee', 'lhwif'], 3, ['sleep', 'work', 'eat'], ['Has slept over the pendulum for 40 years. On holiday he cannot sleep: it is too quiet.', 'Boils eggs by the great bell. The whole town does.'], { z: [-3, -1] })], 'On holiday he cannot sleep. It is too quiet.');
  R('Music drum', 27.2, 5, 'velvet', [X((b, r) => { b.cyl(1.7, 1.7, 9, 0, r.y + 2.4, -6, '#a8743e', { rz: H, mid: 1, seg: 28 }); for (const x of [-4.4, 0, 4.4]) b.cyl(1.76, 1.76, .2, x, r.y + 2.4, -6, BR, { rz: H, mid: 1, seg: 28, ...ME }); seq(80, i => { const q = i * 2.4; b.box(.1, .3, .1, -4.2 + (i * .77 % 8.4), r.y + 2.25 + Math.sin(q) * 1.8, -6 + Math.cos(q) * 1.8, GO, ME); }); for (const e of [-5, 5]) b.box(.4, 2.6, 2, e, r.y, -6, WD2); }), V(['ckPart'], -3.2, 9), P(['ckapp', 'gmus'], 3, ['work', 'look'], ['7,000 pins, one tune. He pulled out one pin. Now it is jazz.', 'Has written a new tune. It will be ready at a quarter past.'])], 'He pulled out one pin. Now it is jazz.');
  R('Pendulum loft', 32.8, 4.8, 'stone', [V(['fSacks', 'ckGrand'], -7.4, 4), P(['ckkee', 'gvis'], 3, ['look', 'work'], ['One coin on the pendulum: two fifths of a second a day. The tower has a savings account.', 'Has been watching it for an hour. Agrees with everything.'], { z: [-2.4, -1] })], 'One old penny on top, and the town is on time again.');
  R('The great clockwork', hy + .4, 12.6, 'iron', [X((b, r) => { for (const x of [-9, 9]) b.box(.5, 11, .5, x, r.y, -6.4, '#3a4a44'); for (const y of [3, 9.6]) b.box(18.4, .4, .4, 0, r.y + y, -6.4, '#3a4a44'); for (const e of [-1, 1]) b.cyl(.16, .16, 6, 0, CY + 1, -2.7 + e * 4.6, '#a8b0b6', { rx: H, mid: 1, seg: 9, ...ME }); }), V(['ckPart', 'toolbox'], -3, 6), P(['ckkee', 'ckapp', 'ckkee'], 5, ['work', 'climb', 'look'], ['Oils wheel 11. Wheel 11 squeaks. It likes attention.', 'Sat on the minute hand once. It was the longest quarter of an hour of his life.', 'Holds back time for a moment. Somebody has to finish his soup.'], { z: [-2.2, -.9], tool: ['oilcan', 'wrench', 'glasses'] })], 'He holds back time for a moment, to finish his soup.', { bare: 1 });
  // Every mating pair shares a tooth pitch. Opposite speeds and a half
  // pitch offset put each moving tooth in a gap on the adjacent wheel.
  const gear=(n,col,parent,angle=0)=>{
    const r=.12*n, ratio=parent ? parent.n/n : 1;
    const d=parent ? r+parent.r+.065 : 0;
    const x=parent ? parent.x+Math.cos(angle)*d : 0;
    const y=parent ? parent.y+Math.sin(angle)*d : CY+1;
    const speed=parent ? -parent.speed*ratio : .12;
    const phase=parent ? angle+PI+(angle-parent.phase)*ratio-PI/n : 0;
    spin(a,(m,t)=>{m.rotation.z=t*speed+phase;},b=>{
      gearwheel(b,r,n,.38,0,0,0,col,{hub:'#33383d'});
      for(let i=0;i<5;i++){
        const q=i*.4*PI;
        b.rod(.065,.48,r*.32*Math.cos(q),r*.32*Math.sin(q),0,'z',GO,{seg:6,metal:.7});
      }
    },{at:[x,y,-5.9],mat:matKit});
    return {n,r,x,y,speed,phase};
  };
  const main=gear(30,BR), right=gear(14,'#a8b0b6',main), left=gear(13,'#c8743a',main,2.77);
  gear(16,BR,left,-2.14);
  gear(12,'#c8743a',right,1.19);
  gear(18,BR,right,-1.68);
  gear(11,'#a8b0b6',main,-1.88);
  const pn = keep(a, b => { b.bar([0, 0, 0], [0, -12.4, 0], .12, GO, ME); b.cyl(1.3, 1.3, .4, 0, -13, 0, GO, { rx: H, mid: 1, seg: 28, ...ME }); b.cyl(.7, .7, .46, 0, -13, 0, BR, { rx: H, mid: 1, seg: 22, ...ME }); }, {mat:matKit}); pn.position.set(0, 47.6, -4.4); moving.push(t => { pn.rotation.z = Math.sin(t * 1.4) * .16; });
  const BE = 'Belfry', by = hy + 14;
  const bells=[[-3.1,-4,1.1],[3.1,-4,1.1],[0,-2.1,.78]];
  a.build(b=>{
    b.box(12,.3,9,0,by+5.8,-2.7,WD);
    for(const z of [-4.6,-1.5]){
      b.box(10,.32,.4,0,by+9.75,z,WD2);
      for(const x of [-4.67,4.67]) b.box(.32,3.8,.4,x,by+6,z,WD2);
    }
    for(const [x] of bells) b.rod(.1,3.8,x,by+9.83,-3.05,'z',DK,{seg:9});
  });
  bells.forEach(([x,z,k],i)=>{
    const phase=t=>t*(i===2?2.45:1.9)+i*2.1;
    const bell=spin(a,(m,t)=>{m.rotation.z=.31*Math.sin(phase(t));},bellBody,{at:[x,by+9.83,z],mat:matKit});
    bell.geometry.translate(0,-2.25,0);
    bell.scale.setScalar(k);
    const clapper=spin(a,(m,t)=>{m.rotation.z=.54*Math.sin(phase(t)-.52);},b=>{
      b.rod(.046,1.99,0,-1.03,0,'y',DK,{seg:7});
      b.sph(.19,0,-2.03,0,'#53453a',{seg:9});
    },{at:[x,by+9.83,z],mat:matKit});
    clapper.scale.setScalar(k);
  });
  a.who('ckbel', -4.4, by + 6.1, -1.6, 'haul', BE, 'Rings eleven bells. Hears nothing since 1998. Says it is a very quiet job.'); a.who('ckbel', 4.2, by + 6.1, -1.4, 'work', BE, 'Bell “Fat Berta”, nine tonnes. Polishes her for her birthday.'); a.zone(BE, -6, 6, by + 5.6, 7, -8, 2); a.spot(BE, 0, by + 8, -3, 30, 8, 8, .3, 'He has rung the bells since 1998 and says it is a very quiet job.');
}
function figures(a) {
  const FI = 'The twelve figures', y = 36.4; a.group('In the tower'); a.out(() => a.build(b => { b.box(17, .4, 3, 0, y - 6.5, 6.8, '#f0e6cc'); b.box(17, .16, .16, 0, y - 5.4, 8.2, GO, ME); for (const e of [-1, 1]) b.box(1.4, 3.4, 1.4, e * 8, y - 6.1, 6.4, '#e2d0ac'); }));
  const r = ['ckmou', 'drkni', 'ckmou', 'mysek', 'ckmou', 'drpri']; seq(6, i => a.who(r[i], -6 + i * 2.4, y - 6.1, 7, 'walk', FI, ['Comes out at noon, bows, goes in. Has done so 90,000 times. Knows the steps.', 'The knight. Wins every day against the dragon. The dragon is off sick.', 'The drummer. Drums a little before time. He is keen.', 'Death. Turns the hourglass. Is the friendliest one of all.', 'The baker with the pretzel. It is the pretzel people wait for.', 'The princess. Waves to the left. On Sundays to the right.'][i], { to: [i % 2 ? -6.4 : 6.4, 7] })); a.zone(FI, -9, 9, y - 6.4, 4, 5.4, 9); a.group('Outside'); a.spot(FI, 0, y - 4, 7, 30, 0, 4, 17, 'They come out at noon. It is the pretzel people wait for.');
}
function town(a) {
  a.group('The town'); const HS = [[-54, -41, 11, '#d8a05a', 'gable'], [-40.4, -28, 13.6, '#c87a5a', 'gable'], [-27.4, -14.6, 10, '#e8d0a0', 'gable'], [14.6, 27, 12.4, '#8aa88a', 'gable'], [27.6, 40, 10, '#e0b878', 'gable'], [40.6, 54, 13, '#c86a4a', 'gable']];
  HS.forEach(([x0, x1, h, c, rf], i) => a.house({ x0, x1, y0: 0, y1: h, z0: -10, z1: 3, wall: [0, c, c], roof: rf, rise: 5, rc: '#a8503a', trim: '#f4ecd8', bands: [h * .45, h - .3], win: [wins('ckh', 1.3, 1.8, { fr: '#f4ecd8' }), 3, h > 11 ? [1.6, 5.8, 9.4] : [1.6, 6]], more: b => { b.box((x1 - x0) * .6, .9, .2, (x0 + x1) / 2, h * .4, 3.6, ['#2f5a48', '#8a2a2a', '#2f4a7a'][i % 3]); } }));
  const o = { z0: -9.6, z1: 2.6 }, r = (i, k, n, look, items, note) => { const [x0, x1, h] = HS[i], hh = h > 11 ? h / 2 : h / 2; room(n, x0 + .4, x1 - .4, k ? hh + .3 : .2, hh - .5, look, items, { ...o, note }); };
  r(0, 0, 'Bakery', 'tile', [B(['oven', 'breads'], 3), A('counter', 6, -3.4), P(['gcoo', 'cktow'], 3, ['work', 'idle'], ['Everything is ready at six. Six o’clock tower time. So, at five past.', 'Buys rolls. The rolls are punctual.'])], 'The rolls are punctual. The tower is not.'); r(0, 1, 'Sleeper’s room', 'night', [A('bed1', 5, -5), V(['ckGrand', 'sidetable'], -8, 4), P(['cktow'], 2, ['sleep', 'idle'], ['Eleven alarm clocks. Sleeps on. The neighbours are up.'])], 'Eleven alarm clocks, and only the neighbours are up.');
  r(1, 0, 'Watch shop', 'velvet', [B(['ckCuck'], 2, { y: .2 }), V(['mucase', 'ckGrand'], -4.6, 4), P(['ckkee', 'cktow'], 3, ['work', 'look'], ['Sells sand for hourglasses. By the minute.', 'Would like a watch without hands. For the holidays.'])], 'Sand for hourglasses, sold by the minute.'); r(1, 1, 'Late office', 'plaster', [V(['desk'], -4, 4), B(['filing', 'wClockM'], 3), P(['geng', 'cktow'], 4, ['type', 'work', 'walk'], ['Collects excuses. Best one this week: “I was early for tomorrow.”', 'Came for his nine o’clock. It is his nine o’clock of last week.'])], '“I was early for tomorrow.”');
  r(2, 0, 'Café Minute', 'cream', [V(['teatable'], -4, 3), B(['sideboard'], 5), P(['gwai', 'cktow'], 5, ['carry', 'eat', 'eat'], ['The three-minute egg takes four. Nobody complains twice.', 'Has been waiting for somebody since 1974. The cake is good.'], { tool: ['tray', '', ''] })], 'The three-minute egg takes four.'); r(2, 1, 'Piano teacher', 'red', [A('ivpiano', 4, -6), P(['gmus', 'gkid'], 2, ['idle', 'play'], ['“In time!” she cries. The tower strikes. Everybody is wrong.', 'Plays the scale. Stops before the last note. It hurts everybody.'])], '“In time!” she cries.');
  r(3, 0, 'Toy maker', 'mint', [V(['xtrain', 'xteddy'], -4, 2.6), A('workbench', 5, -6.6), P(['ckkee', 'gkid'], 3, ['work', 'look'], ['Winds up tin mice. The cat has given notice.', 'Has been “just looking” for three hours.'])], 'He winds up tin mice. The cat has given notice.'); r(3, 1, 'Dance school', 'gold', [A('pistat', 6, -6), P(['cktow', 'cktow'], 6, ['dance'], ['One-two-three. The tower counts to twelve. It confuses the waltz.'], { z: [-4, -1] })], 'The tower counts to twelve, which confuses the waltz.');
  r(4, 0, 'Post office', 'timber', [V(['sorting', 'counter'], -5, 4), P(['yktel', 'cktow'], 3, ['work', 'idle'], ['Express letters go now. Normal letters go now, too, but more slowly.', 'A letter to himself, ten years on: “Did you catch the bus?”'])], 'Normal letters leave at the same time, but more slowly.'); r(4, 1, 'Inventor’s attic', 'lab', [V(['labbench', 'ckPart'], -4, 3), P(['gsci'], 2, ['work', 'look'], ['A time machine. It goes forwards. One second per second.'])], 'A time machine. It goes forwards, one second per second.');
  r(5, 0, 'Fire station', 'brick', [A('tug', 6, -5, { tint: '#d8262a' }), V(['ladderw'], -8, 4), P(['ggua', 'ckbel'], 3, ['work', 'look'], ['Practises with the ladder. Fetches the keeper’s hat from the minute hand. Every windy day.'])], 'The hat was on the minute hand again.'); r(5, 1, 'Mayor’s office', 'velvet', [A('desk', 5, -5), V(['mPlanter', 'fGClock'], -8, 4), P(['ykdir', 'cktow'], 3, ['idle', 'work'], ['Wants to set the tower five minutes forward. The tower does not want to.', 'Has the minutes of the meeting. Eleven minutes. One is missing.'])], 'The minutes of the meeting: eleven. One is missing.');
}
function under(a) {
  a.group('Under the tower'); const R = ['#a8987e', '#988870', '#b8a88c', '#887a62'];
  storey(-7, 5.4, -54, 54, [['Weights and chains', .9, 'stone', [X((b, r) => seq(4, i => { b.bar([r.x0 + 3 + i * 4, r.y + 5, -5], [r.x0 + 3 + i * 4, r.y + 1.4 + i * .5, -5], .06, DK); b.cyl(.7, .7, 1.6, r.x0 + 3 + i * 4, r.y + .4 + i * .5, -5, '#5a6268', { seg: 16, ...ME }); })), P(['ckapp', 'ckkee'], 3, ['work', 'look'], ['Winds the clock up every morning. 212 turns. Has one arm for hugging and one for clocks.'], { z: [-2.4, -1] })], 'One arm for hugging and one for clocks.'], ['Museum of early clocks', 1.4, 'cream', [V(['ckSun', 'ckWat', 'fCandles', 'ckGrand'], -5, 3.6), P(['gsci', 'gvis', 'gkid'], 7, ['look', 'work', 'idle'], ['Sundial, in the cellar. It has stood at the same time for 200 years.', 'Water clock: late when it freezes.', 'A candle that burns an hour. He blew it out. It is still eleven.', 'Rooster in a cage. The very first alarm clock. Is off on Sundays.'])], 'The sundial in the cellar has not moved for two hundred years.'], ['Wine for later', .8, 'brick', [V(['fBarrels', 'winerack'], -5, 3), P(['cktow', 'gwai'], 3, ['look', 'sleep'], ['This one may be opened in 2061. He sits down and waits.'], { tool: 'glass' })], 'It may be opened in 2061. He sits down and waits.'], ['Archive of lost hours', 1, 'dark', [V(['shelves', 'fShelfBox', 'fJars'], -5, 2.6), P(['yktel', 'cktow'], 4, ['work', 'look', 'carry'], ['Every wasted hour, sorted by reason. The biggest shelf: “telephone”.', 'Wants one back from last Tuesday. It was a nice one.'])], 'The biggest shelf is labelled “telephone”.']], { z0: -9, z1: 5 });
  hollow(-15.4, 6.4, -54, 54, R, [['Clock that runs backwards', 1, [X((b, r) => { const x = (r.x0 + r.x1) / 2; face(b, x, r.y + 3.3, -6, 2.5);
    for(const [l,sp,z] of [[1.87,.74,-5.43],[1.23,.74/12,-5.56]]) spin(a,(m,t)=>{
      m.rotation.z=sp*t;
    },k=>k.box(.16,l,.09,0,-.15,0,DK),{at:[x,r.y+3.3,z],mat:matKit}); }), P(['ckkee', 'gkid'], 3, ['look', 'wave'], ['Is getting younger down here. Has to stop soon, or his trousers will not fit.', 'Came in as a grandfather.'], { z: [-2.2, -.9] })], 'He is getting younger. Soon his trousers will not fit.'], ['Old crypt', 1, [V(['hhcof', 'fCandles', 'pcSkel'], -4, 3), P(['pcgho', 'pcgho'], 3, ['idle', 'dance'], ['The first clock keeper. Still goes upstairs at midnight. Somebody has to do it properly.', 'Midnight! At last! (It is five past.)'])], 'Midnight at last. It is five past.'], ['Smugglers of time', 1, [V(['fSacks', 'crate', 'ckGrand'], -5, 2.8), P(['ykrob', 'ykrob'], 4, ['carry', 'work', 'look'], ['Steal five minutes every day. That is where they go.', 'Have 11 years in sacks. They tick a little.'], { tool: ['sack', '', 'lamp'] })], 'So that is where the five minutes go.'], ['Spring of sand', 1, [X((b, r) => { const x = (r.x0 + r.x1) / 2; b.cyl(0, 4.4, 2, x, r.y, -4.6, '#e8c888', { seg: 18 }); b.cyl(.12, .16, 4.4, x, r.y + 1.8, -4.6, '#f0d8a0', { seg: 7 }); }), V(['zBuck', 'barrow'], -2.8, 6), P(['ggar', 'ckapp'], 3, ['shovel', 'carry'], ['All the sand of all the hourglasses ends up here. He takes it back up.'], { z: [-2, -.8], tool: ['shovel', 'bucket'] })], 'All the sand of all the hourglasses ends up here.']], { z0: -8 });
  shaft(-13, -7, .2, { w: 2, cage: 0, name: 'Chain shaft', who: 'ckapp', note: 'The weights come down in a week and go up in an hour. Like everybody.' });
}
function square(a) {
  const SQ = 'Market square'; a.out(() => { a.set([['tpStall', -22, 0, 8, 0, '#e85a4a'], ['tpStall', -31, 0, 8.4, 0, '#f0c040'], ['stall', 20, 0, 8, 0, '#4a8ac8'], ['tpBall', 14, 0, 9.4], ['fountainr', -42, 0, 10], ['zBike', 30, 0, 6.4], ['zBike', 31.6, 0, 6.4], ['ckSun', 42, 0, 10.4], ['streetlamp', -12, 0, 8], ['streetlamp', 12, 0, 8], ['streetlamp', 50, 0, 8], ['streetlamp', -50, 0, 8], ['newsstand', 36, 0, 8.6]]); a.c.scatter(['tree', 'bush'], [-54, 54], [-24, -16], 0, 26, { tint: ['#5a9a42', '#6aaa4a'] }); a.c.scatter(['bench', 'zPotF', 'zPotF'], [-53, 53], [6.4, 13.6], 0, 14); });
  a.folk(['cktow', 'gvis', 'gkid', 'cktow', 'gvis'], [-53, 53], [6.6, 14.6], 0, 40, ['walk', 'look', 'idle', 'wave', 'carry'], SQ, ['Everybody in town is five minutes late. So nobody is.', 'Sets his watch by the tower. The tower sets itself by the baker. The baker has a rooster.', 'Waiting under the clock. With flowers. Since yesterday, just in case.', 'Points at the hands. Asks why they do not clap.', 'Tourist. Waits for noon with his mouth open.', 'Is in a hurry. Does not know where to. But fast.', 'Pigeon on his hat. It is always the same pigeon. He is called Hubert now.']); a.zone(SQ, -55, 55, 0, 6, 5.4, 16); a.group('Outside'); a.spot(SQ, 0, 6, 9, 62, 0, 9, 17, 'Everybody in town is five minutes late, so nobody is.');
}
export default studio({
  id: 'clocktower', seed: 1652, box: { X: 57, ZF: 17, ZB: -26, YB: -19, YT: 78 }, solid: 1, title: 'Clock tower cutaway', whole: 'Whole tower', hint: '“clock keeper”, “apprentice” or “bell-ringer”', aboard: 'in the town', cutLabel: 'Cut through the tower', deckLabel: 'Go to a level',
  sub: n => `Old Lazy, an invented clock tower that shows your own time, with a town around it, ${n} people, and five missing minutes.`, plate: 'OLD LAZY   ·   CLOCK TOWER   ·   INVENTED', start: 'Winding up the clock', top: `{float n=hs(vF.xz*1.6);vec3 d=vec3(.70,.64,.54)*(.90+.14*n);vec2 q=abs(fract(vF.xz/1.2)-.5);if(max(q.x,q.y)>.45)d*=.84;float k=smoothstep(-11.,-14.,vF.z);vec3 g=mix(vec3(.36,.50,.24),vec3(.48,.60,.32),n);diffuseColor.rgb=mix(d,g,k);}`,
  indoors: 'step(p.y,-.1)', inside: [[-11, 11, 0, 51], [-54, -14.6, 0, 10], [14.6, 54, 0, 10]], staff: 'ckkee', dress: { style: 'deco' }, view: { t: [0, 26, 0], span: 128, h: 104, az: 6, el: 5, narrow: { t: [0, 28, 0], d: 122, az: 8, el: 5 } },
  tour: ['Market square', 'The twelve figures', 'Entrance hall', 'Clock hospital', 'Cuckoo room', 'Keeper’s flat', 'Music drum', 'The great clockwork', 'Belfry', 'Café Minute', 'Late office', 'Museum of early clocks', 'Clock that runs backwards', 'Smugglers of time'],
  decks: [['Belfry', 0, 60, 34], ['The clockwork', 0, 45, 44], ['Pendulum', 0, 34, 44], ['Lower floors', 0, 14, 60], ['The town', 0, 5, 74], ['Under the tower', 0, -9, 74]], world: { gulls: [[-30, 30, 50, 66, 8]] },
  steps: [['Building the tower', theTower, 'In the tower'], ['Waking the figures', figures], ['Opening the shops', town], ['Losing five minutes', under], ['Feeding the pigeons', square]]
});
