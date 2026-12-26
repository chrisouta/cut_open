// The prop shop: everything small enough to be carried, sat on, cooked in, or shovelled.
// Convention: origin on the floor, front faces +z.
import { Color } from 'three';
import { def, timber } from './kit.js';

export const C = { wood: timber('#7a4e2c'), oak: timber('#96683c'), mahog: timber('#5d2c1b'), dark: '#33231a', white: '#ece7da', linen: '#f4f0e6',
  brass: '#cfa24a', iron: '#2f3336', steel: '#838b90', copper: '#c0713f', red: '#8f2b26', green: '#2f5d46', blue: '#2f4a6d',
  black: '#1c1d1f', buff: '#c98d45', rope: '#c2a878', canvas: '#d9d0ba', coal: '#141416', stone: '#cfc8ba', tealeaf: '#3c6b3a' };
const M = { metal: 1 }, T = { tint: 1 };
const PI = Math.PI;
const legs = (b, w, d, h, t, col, o) => { for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(t, h, t, x * (w / 2 - t / 2), 0, z * (d / 2 - t / 2), col, o); };

// ---------- cabin furniture ----------
def('bed1', b => { // first class bedstead, head at -x
  legs(b, 2.0, 1.05, .32, .07, C.mahog); b.box(2.0, .1, 1.0, 0, .3, 0, C.mahog);
  b.box(1.94, .2, .98, 0, .4, 0, C.linen); b.box(1.35, .1, 1.04, .3, .56, 0, '#fff', T); b.box(1.36, .16, .03, .3, .42, .52, '#fff', T);
  b.box(.42, .13, .72, -.72, .6, 0, '#fbf9f2', { rz: .15 });
  b.box(.07, 1.15, 1.05, -1.0, 0, 0, C.mahog); b.box(.06, .75, 1.05, 1.0, 0, 0, C.mahog);
  b.box(.02, .4, .7, -.955, .68, 0, C.oak); b.rod(.035, 1.05, -1.0, 1.16, 0, 'z', C.brass, M); });
def('bedpost', b => { // parlour suite four-poster
  b.box(2.15, .35, 1.6, 0, 0, 0, C.mahog); b.box(2.05, .22, 1.52, 0, .35, 0, C.linen); b.box(1.4, .1, 1.6, .3, .53, 0, '#fff', T);
  for (const z of [-.4, .4]) b.box(.42, .14, .6, -.75, .57, z, '#fff', { rz: .15 });
  for (const x of [-1.05, 1.05]) for (const z of [-.76, .76]) b.cyl(.035, .05, 2.1, x, 0, z, C.mahog, { seg: 6 });
  b.box(2.2, .12, 1.65, 0, 2.08, 0, C.mahog); b.box(2.24, .22, .03, 0, 1.92, .82, '#fff', T); b.box(2.24, .22, .03, 0, 1.92, -.82, '#fff', T);
  b.box(.04, 1.3, 1.5, -1.06, .6, 0, '#fff', T); for (const z of [-.72, .72]) b.box(.22, 1.6, .06, -.96, .4, z, '#fff', T); });
def('bunk', b => { // iron two-tier berth
  for (const x of [-.98, .98]) for (const z of [-.38, .38]) b.box(.045, 1.85, .045, x, 0, z, '#d8d8d2');
  for (const y of [.35, 1.25]) { b.box(1.96, .05, .76, 0, y, 0, C.iron); b.box(1.9, .12, .72, 0, y + .05, 0, C.linen);
    b.box(1.25, .07, .76, .3, y + .15, 0, '#fff', T); b.box(.36, .1, .5, -.72, y + .16, 0, '#fbf9f2'); b.box(1.96, .1, .03, 0, y + .08, .38, '#d8d8d2'); }
  for (const y of [.65, .95]) b.rod(.015, .76, 1, y, 0, 'z', '#d8d8d2'); });
def('berth', b => { // second class mahogany berths with curtain
  b.box(2, .1, .8, 0, .3, 0, C.mahog); b.box(2, .1, .8, 0, 1.25, 0, C.mahog); b.box(.06, 2, .8, -1, 0, 0, C.mahog); b.box(.06, 2, .8, 1, 0, 0, C.mahog);
  for (const y of [.4, 1.35]) { b.box(1.88, .14, .74, 0, y, 0, C.linen); b.box(1.2, .06, .77, .3, y + .13, 0, '#fff', T); b.box(.36, .1, .5, -.7, y + .13, 0, '#fff'); }
  b.box(1.9, .3, .03, 0, 0, .38, C.oak); b.rod(.015, 2, 0, 1.98, .4, 'x', C.brass, M); b.box(.35, 1.5, .05, .8, .45, .41, '#fff', T); });
def('wardrobe', b => { b.box(1, 1.95, .55, 0, 0, 0, C.mahog); b.box(1.08, .08, .6, 0, 1.95, 0, C.oak);
  for (const x of [-.24, .24]) { b.box(.42, 1.35, .02, x, .45, .28, C.wood); b.box(.3, 1.1, .02, x, .55, .29, x > 0 ? '#aebcc2' : C.oak, x > 0 ? { metal: .8 } : {}); }
  b.box(.88, .28, .02, 0, .1, .28, C.wood); b.sph(.03, .03, 1.1, .31, C.brass, M); b.sph(.03, -.2, .24, .31, C.brass, M); b.sph(.03, .2, .24, .31, C.brass, M); });
def('washstand', b => { b.box(.75, .78, .48, 0, 0, 0, C.mahog); b.box(.8, .04, .52, 0, .78, 0, '#e8e6e0'); b.cyl(.2, .1, .07, 0, .8, .02, '#fff', { seg: 10 });
  b.box(.62, .75, .04, 0, 1.0, -.22, C.mahog); b.box(.5, .62, .02, 0, 1.06, -.195, '#b8c6cc', { metal: .9 });
  b.rod(.015, .16, -.1, .92, -.14, 'z', C.brass, M); b.rod(.015, .16, .1, .92, -.14, 'z', C.brass, M); b.box(.3, .3, .02, .24, .42, .25, '#fff', T); });
def('sofa', b => { legs(b, 1.7, .7, .18, .06, C.mahog); b.box(1.7, .25, .72, 0, .18, 0, '#fff', T); b.box(1.7, .5, .16, 0, .4, -.3, '#fff', T);
  for (const x of [-.8, .8]) { b.box(.14, .34, .7, x, .4, 0, '#fff', T); b.rod(.08, .7, x, .74, 0, 'z', C.mahog); }
  b.box(1.7, .05, .08, 0, .9, -.32, C.mahog); for (const x of [-.36, .36]) b.box(.68, .08, .55, x, .43, .03, '#f0e9da', T); });
def('armchair', b => { legs(b, .66, .62, .2, .05, C.mahog); b.box(.68, .22, .64, 0, .2, 0, '#fff', T); b.box(.66, .55, .14, 0, .4, -.26, '#fff', { ...T, rx: -.12 });
  for (const x of [-.3, .3]) b.box(.11, .26, .6, x, .4, .02, '#fff', T); });
def('chair', b => { legs(b, .42, .42, .44, .04, C.mahog); b.box(.44, .06, .44, 0, .43, 0, '#fff', T); b.box(.04, .5, .04, -.19, .48, -.2, C.mahog); b.box(.04, .5, .04, .19, .48, -.2, C.mahog);
  b.box(.42, .22, .04, 0, .74, -.2, C.mahog); b.box(.3, .16, .02, 0, .77, -.175, '#fff', T); });
def('swivel', b => { // dining saloon chair, bolted down
  b.cyl(.05, .07, .4, 0, 0, 0, C.iron, M); b.cyl(.2, .22, .03, 0, 0, 0, C.iron, M); b.box(.48, .1, .48, 0, .4, 0, '#fff', T); b.box(.46, .52, .07, 0, .5, -.22, C.oak); b.box(.36, .36, .03, 0, .57, -.18, '#fff', T);
  for (const x of [-.24, .24]) { b.box(.05, .04, .4, x, .7, 0, C.oak); b.box(.04, .22, .04, x, .5, .16, C.oak); } });
def('stool', b => { legs(b, .34, .34, .44, .04, C.oak); b.cyl(.2, .2, .05, 0, .44, 0, '#fff', { ...T, seg: 10 }); });
def('dresser', b => { b.box(1.1, .74, .45, 0, 0, 0, C.mahog); for (const x of [-.27, .27]) for (const y of [.1, .4]) { b.box(.48, .24, .02, x, y, .23, C.wood); b.sph(.02, x, y + .12, .25, C.brass, M); }
  b.box(1.14, .03, .48, 0, .74, 0, '#e6e2da'); b.cyl(.3, .3, .03, 0, 1.15, -.18, '#b8c6cc', { rx: PI / 2, seg: 14, metal: .9, mid: 1 }); b.tor(.31, .025, 0, 1.15, -.17, C.oak);
  b.cyl(.03, .05, .14, -.3, .77, 0, '#7fa6b8'); b.cyl(.03, .04, .1, .32, .77, .05, '#d8a0a0'); b.box(.16, .03, .1, .1, .77, .1, C.brass, M); });
def('desk', b => { b.box(1.05, .05, .55, 0, .72, 0, C.mahog); b.box(.3, .72, .5, -.36, 0, 0, C.mahog); b.box(.3, .72, .5, .36, 0, 0, C.mahog); b.box(1.05, .26, .14, 0, .77, -.2, C.wood);
  for (const x of [-.3, 0, .3]) b.box(.26, .18, .02, x, .81, -.12, C.oak); b.box(.3, .01, .22, 0, .77, .1, '#fbf6e6'); b.cyl(.03, .035, .05, .22, .77, .06, '#222'); b.box(.4, .008, .3, 0, .768, .1, C.green); });
def('sidetable', b => { b.cyl(.28, .28, .03, 0, .68, 0, C.mahog, { seg: 12 }); b.cyl(.03, .05, .68, 0, 0, 0, C.mahog); b.cyl(.06, .2, .06, 0, 0, 0, C.mahog); });
def('lamp', b => { b.cyl(.02, .06, .24, 0, 0, 0, C.brass, M); b.cyl(.06, .14, .16, 0, .22, 0, '#ffd9a0', { glow: 1.1, seg: 10 }); }, { lod: 150, shadow: false });
def('trunk', b => { b.box(.95, .5, .52, 0, 0, 0, '#fff', T); b.box(.97, .06, .54, 0, .46, 0, C.dark); for (const x of [-.3, 0, .3]) b.box(.05, .54, .55, x, 0, 0, C.oak); b.box(.12, .1, .02, 0, .36, .27, C.brass, M); }, {});
def('case', b => { b.box(.6, .4, .2, 0, 0, 0, '#fff', T); b.box(.62, .04, .22, 0, .1, 0, C.dark); b.box(.62, .04, .22, 0, .28, 0, C.dark); b.tor(.07, .015, 0, .42, 0, C.dark, { seg: 8 }); }, { lod: 260 });
def('hatbox', b => { b.cyl(.2, .2, .22, 0, 0, 0, '#fff', { ...T, seg: 12 }); b.cyl(.21, .21, .05, 0, .2, 0, C.dark, { seg: 12 }); }, { lod: 160 });
def('mirror', b => { b.box(.62, .9, .03, 0, 0, 0, C.brass, { metal: .7 }); b.box(.52, .78, .01, 0, .06, .02, '#c2d0d6', { metal: 1 }); }, { lod: 220, shadow: false });
def('pic', b => { b.box(.72, .52, .03, 0, 0, 0, C.brass, { metal: .6 }); b.box(.6, .4, .01, 0, .06, .018, '#fff', T); b.box(.6, .13, .012, 0, .06, .02, '#46543c'); b.box(.2, .1, .012, .1, .2, .021, '#f1e6cc'); }, { lod: 220, shadow: false });
def('tub', b => { b.box(1.65, .5, .72, 0, .1, 0, '#f3f3ef'); b.box(1.5, .02, .58, 0, .585, 0, '#7fb4c4', { metal: .4 }); b.box(1.7, .05, .06, 0, .58, .35, C.mahog); b.box(1.7, .05, .06, 0, .58, -.35, C.mahog); b.rod(.02, .2, .72, .72, 0, 'x', C.brass, M); b.cyl(.02, .02, .7, .8, .6, 0, C.brass, M); });
def('wc', b => { b.cyl(.2, .13, .4, 0, 0, .05, '#f3f3ef', { seg: 10 }); b.cyl(.21, .21, .04, 0, .4, .05, C.mahog, { seg: 10 }); b.box(.4, .28, .16, 0, 1.3, -.2, C.mahog); b.cyl(.02, .02, .9, 0, .4, -.2, C.brass, M); });
def('door', b => { b.box(.86, 1.98, .06, 0, 0, 0, '#fff', T); b.box(.72, 1.86, .1, 0, 0, 0, '#fff', { tint: 1 }); for (const [y, h] of [[.15, .6], [.9, .85]]) b.box(.46, h, .12, 0, y, 0, '#cfc6b4', T); b.sph(.035, .28, .95, .08, C.brass, M); b.sph(.035, .28, .95, -.08, C.brass, M); b.box(.92, .06, .1, 0, 1.98, 0, '#fff', T); }, { lod: 330, shadow: false });
def('wtdoor', b => { // vertical-sliding watertight door
  b.box(1.5, 2.1, .16, 0, 0, 0, '#4a4f52'); b.box(1.0, 1.7, .2, 0, .06, 0, '#1a1b1c'); b.box(.96, .9, .22, 0, 1.05, 0, '#8a3a2c'); for (const x of [-.62, .62]) b.box(.12, 2.6, .24, x, 0, 0, C.iron, M);
  for (const y of [.35, .85, 1.35, 1.85]) for (const x of [-.7, .7]) b.sph(.04, x, y, .12, C.steel, M); b.rod(.04, 1.4, 0, 2.5, 0, 'x', C.steel, M); });
def('heater', b => { b.box(.7, .5, .12, 0, .08, 0, C.brass, { metal: .6 }); b.box(.56, .34, .02, 0, .16, .07, '#ff9a4a', { glow: .7 }); }, { lod: 200, shadow: false });
def('fireplace', b => { b.box(1.7, 1.15, .28, 0, 0, 0, '#e2dccf'); b.box(1.9, .08, .42, 0, 1.15, .03, '#efe9dc'); b.box(.9, .75, .06, 0, .05, .13, '#151312'); b.box(.6, .22, .1, 0, .08, .15, '#ff8a3a', { glow: 1.6 });
  b.box(1.2, 1.0, .05, 0, 1.3, -.05, C.brass, { metal: .7 }); b.box(1.06, .88, .02, 0, 1.36, -.02, '#c2d0d6', M); b.cyl(.08, .1, .2, 0, 1.23, .06, C.brass, { ...M }); for (const x of [-.7, .7]) b.cyl(.04, .06, .25, x, 1.23, .06, '#6f94a8'); });

// ---------- public rooms ----------
const plate = (b, x, z, y) => { b.cyl(.12, .1, .015, x, y, z, '#fff', { seg: 8 }); };
def('dtable', b => { // four covers, first class
  b.cyl(.06, .3, .7, 0, 0, 0, C.mahog); b.box(1.15, .05, 1.15, 0, .7, 0, C.linen); b.box(1.2, .28, 1.2, 0, .47, 0, C.linen); b.cyl(.05, .07, .12, 0, .75, 0, C.brass, M); b.cyl(.06, .1, .13, 0, .85, 0, '#ffcf8a', { glow: 1.3 });
  for (const [x, z] of [[.38, 0], [-.38, 0], [0, .38], [0, -.38]]) { plate(b, x, z, .75); b.cyl(.03, .02, .13, x * .8 + z * .45, .75, z * .8 + x * .45, '#cfe2e6', { seg: 5 }); }
  b.sph(.06, .2, .8, .2, '#c2484f'); b.sph(.05, -.18, .79, -.2, '#d8a83c'); });
def('dtable8', b => { b.box(2.7, .05, 1.1, 0, .7, 0, C.linen); b.box(2.74, .28, 1.14, 0, .47, 0, C.linen); for (const x of [-.8, .8]) b.cyl(.08, .28, .6, x, 0, 0, C.mahog);
  for (const x of [-.95, -.32, .32, .95]) for (const z of [-.36, .36]) { plate(b, x, z, .75); b.cyl(.03, .02, .12, x + .18, .75, z * .7, '#cfe2e6', { seg: 5 }); }
  for (const x of [-.6, .6]) { b.cyl(.05, .07, .12, x, .75, 0, C.brass, M); b.cyl(.06, .1, .13, x, .85, 0, '#ffcf8a', { glow: 1.3 }); } b.cyl(.14, .08, .1, 0, .75, 0, '#dfe6e6', { metal: .7 }); b.sph(.11, 0, .88, 0, '#7c9a4a'); });
def('table3', b => { // third class: long scrubbed table with fixed forms
  b.box(3.4, .05, .75, 0, .72, 0, '#fff', T); for (const x of [-1.3, 1.3]) { b.box(.08, .72, .6, x, 0, 0, C.wood); }
  for (const x of [-1.35, -.8, -.27, .27, .8, 1.35]) for (const z of [-.2, .2]) { b.cyl(.1, .08, .02, x, .77, z, '#f2f2ee', { seg: 7 }); b.cyl(.035, .03, .09, x + .15, .77, z, '#e9e2d0', { seg: 5 }); }
  b.box(.3, .1, .16, -.5, .77, 0, '#b98246'); b.cyl(.09, .1, .16, .55, .77, 0, C.steel, M); });
def('bench', b => { b.box(3.3, .05, .3, 0, .42, 0, C.oak); for (const x of [-1.4, 0, 1.4]) b.box(.06, .42, .28, x, 0, 0, C.wood); });
def('settle', b => { b.box(2, .05, .42, 0, .42, 0, C.oak); b.box(2, .45, .05, 0, .5, -.2, C.oak); for (const x of [-.95, .95]) b.box(.06, .7, .42, x, 0, 0, C.wood); for (let i = 0; i < 6; i++) b.box(.04, .42, .06, -.8 + i * .32, .5, -.2, C.wood); });
def('cardtable', b => { legs(b, .8, .8, .7, .05, C.mahog); b.box(.86, .05, .86, 0, .7, 0, C.mahog); b.box(.74, .01, .74, 0, .75, 0, C.green);
  for (const [x, z, r] of [[.2, .1, .3], [-.2, .15, -.4], [.05, -.22, 1]]) b.box(.18, .006, .1, x, .762, z, '#fdfaf0', { ry: r }); b.cyl(.03, .03, .09, .28, .76, -.26, '#c9842f', { seg: 6 }); });
def('teatable', b => { b.cyl(.38, .38, .03, 0, .66, 0, '#fff', { ...T, seg: 14 }); b.cyl(.03, .05, .66, 0, 0, 0, C.oak); b.cyl(.05, .22, .05, 0, 0, 0, C.oak); b.sph(.08, 0, .76, 0, '#f5f2ea'); b.cyl(.04, .03, .05, .2, .69, .1, '#f5f2ea'); b.cyl(.04, .03, .05, -.2, .69, -.1, '#f5f2ea'); });
def('column', b => { b.box(.36, .22, .36, 0, 0, 0, '#fff', T); b.cyl(.12, .13, 2.0, 0, .2, 0, '#fff', { ...T, seg: 10 }); b.box(.42, .16, .42, 0, 2.26, 0, '#fff', T); b.box(.3, .12, .3, 0, 2.14, 0, C.brass, { metal: .4 }); });
def('post', b => { b.cyl(.07, .07, 2.55, 0, 0, 0, '#fff', T); b.cyl(.12, .12, .06, 0, 0, 0, '#fff', T); b.cyl(.08, .14, .1, 0, 2.42, 0, '#fff', { ...T, rx: PI }); });
def('palm', b => { b.cyl(.22, .15, .36, 0, 0, 0, '#b8623a', { seg: 10 }); b.cyl(.03, .045, .7, 0, .35, 0, '#6b4a2a'); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .28 + (i % 3) * .09; b.box(.09, .02, .62, Math.sin(a) * r, 1.12 + (i % 3) * .16, Math.cos(a) * r, i % 2 ? '#4d7f3f' : '#38692f', { ry: a, rx: .35 + (i % 3) * .2, order: 'YXZ' }); } });
def('ivy', b => { for (let i = 0; i < 16; i++) b.rock(.09, Math.sin(i * 7.1) * .4, .2 + i * .135, .03 + Math.sin(i * 3) * .02, i % 2 ? '#4c7a3a' : '#5c8f45'); b.box(.9, .02, .02, 0, .8, 0, C.white); b.box(.9, .02, .02, 0, 1.6, 0, C.white); }, { lod: 260 });
// A full keyboard, with the short keys set back from the lip of the case.
function keyboard(b, y, z) {
  const step = 1.30 / 52;
  b.box(1.32, .032, .224, 0, y - .044, z, '#251e1a');
  for (let i = 0; i < 52; i++) {
    b.box(step - .001, .016, .22, (i - 25.5) * step, y - .016, z, '#f9f4e3');
    if (i < 51 && ![1, 4].includes(i % 7))
      b.box(.014, .022, .126, (i - 25) * step, y, z - .046, '#1b1716');
  }
  for (const sign of [-1, 1]) b.box(.06, .084, .23, sign * .687, y - .048, z, '#281e1a');
  for (const x of [-.055, 0, .055]) b.box(.036, .015, .116, x, .065, z - .087, C.brass, M);
}
def('piano', b => {
  b.box(1.45, .75, .5, 0, 0, 0, '#fff', T);
  b.box(1.45, .55, .3, 0, .75, -.1, '#fff', T);
  keyboard(b, .74, .32);
  b.box(.54, .018, .075, 0, .885, .09, C.mahog);
  for (const sign of [-1,1]) b.box(.247, .30, .012, sign * .125, .90, .087, '#fbf6e6', { rx: -.15, ry: sign * .06 });
});
def('grand', b => {
  const finish = '#1a1310', lacquer = { metal: .4 };
  b.box(1.5, .3, .8, 0, .68, .3, finish, lacquer);
  b.cyl(.75, .75, .3, 0, .68, -.3, finish, { seg: 26, ...lacquer });
  keyboard(b, .88, .78);
  b.box(.056, .66, .053, 0, .08, .614, finish);
  for (const [x, z] of [[-.6, .55], [.6, .55], [0, -.8]]) {
    b.cyl(.062, .034, .64, x, .04, z, finish);
    b.cyl(.045, .045, .045, x, 0, z, C.brass, M);
  }
  // Lid hinged on the bass side with a prop, a soundboard and three string sections.
  b.box(1.22, .012, .94, 0, .981, -.015, C.oak);
  for (let i = 0; i < 27; i++) b.box(.006, .006, .9, -.55 + i * .042, .995, -.015, C.brass, M);
  for (let i = 0; i < 4; i++) b.box(.024, .022, .93, -.587 + i * .39, .994, -.014, C.brass, M);
  b.box(1.3, .04, 1.2, -.292, 1.39, -.16, finish, { rz: .74, ...lacquer });
  b.bar([.51,.99,.32], [.104,1.756,.32], .016, finish);
  for (const x of [-.29,.29]) for (const z of [1.18,1.42]) b.box(.044, .4, .044, x, 0, z, C.mahog);
  b.box(.7, .05, .35, 0, .4, 1.3, '#4e3428');
});
def('bookcase', b => { b.box(1.8, 2.2, .4, 0, 0, 0, C.mahog); b.box(1.9, .1, .46, 0, 2.2, 0, C.oak); const col = ['#7a2b25', '#2f4a6d', '#3d5b3a', '#8a6a2f', '#4a3426', '#6d3b52']; for (let s = 0; s < 5; s++) for (let i = 0; i < 12; i++) b.box(.12, .24 + ((i * 7 + s * 3) % 5) * .018, .1, -.76 + i * .138, .18 + s * .4, .18, col[(i * 5 + s * 2) % 6]); for (let s = 0; s < 6; s++) b.box(1.7, .03, .06, 0, .14 + s * .4, .19, C.oak); });
def('bar', b => { b.box(3, 1.05, .6, 0, 0, 0, C.mahog); b.box(3.1, .06, .72, 0, 1.05, 0, '#d9d2c4'); for (const x of [-1.1, -.37, .37, 1.1]) b.box(.6, .7, .02, x, .18, .31, C.oak); b.rod(.02, 3, 0, .18, .42, 'x', C.brass, M); for (let i = 0; i < 7; i++) b.cyl(.03, .04, .24, -1.3 + i * .22, 1.11, -.1, ['#2f5d46', '#8a4a1c', '#cfd8d8'][i % 3], { seg: 6 }); for (let i = 0; i < 5; i++) b.cyl(.04, .03, .1, .5 + i * .16, 1.11, .1, '#d6e6ea', { seg: 6 }); });
def('bottles', b => { b.box(2.8, 1.5, .28, 0, .7, 0, C.mahog); for (let s = 0; s < 3; s++) { b.box(2.7, .03, .3, 0, .85 + s * .45, .03, C.oak); for (let i = 0; i < 16; i++) b.cyl(.025, .04, .26, -1.25 + i * .166, .88 + s * .45, .1, ['#2f5d46', '#8a4a1c', '#b9a24a', '#7a2b25', '#cfd8d8'][(i * 3 + s) % 5], { seg: 5 }); } });
def('stained', b => { b.box(1.5, 1.86, .06, 0, .3, 0, C.dark); // leaded lights: amber field, green border, a rose at the centre
  for (let i = 0; i < 7; i++) for (let j = 0; j < 9; j++) { const X = i - 3, Yy = j - 4, r = Math.hypot(X, Yy * .9), edge = i === 0 || i === 6 || j === 0 || j === 8; b.box(.178, .172, .08, X * .2, 1.13 + Yy * .195, 0, edge ? ((i + j) % 2 ? '#6f9a72' : '#4f7f86') : r < .5 ? '#b8483a' : r < 1.6 ? '#e7b45a' : (i + j) % 3 === 0 ? '#d9b777' : '#ecdcae', { glow: edge ? .55 : .8 }); } }, { shadow: false });
def('clock', b => { b.box(1.5, 1.9, .14, 0, 0, 0, C.oak); b.box(1.7, .12, .22, 0, 1.9, 0, C.oak); b.cyl(.22, .22, .05, 0, 1.2, .1, '#f8f3e2', { rx: PI / 2, seg: 16, mid: 1, glow: .4 }); b.tor(.23, .03, 0, 1.2, .12, C.brass, M); b.box(.02, .15, .02, 0, 1.2, .14, '#111'); b.box(.1, .02, .02, .05, 1.2, .14, '#111');
  for (const s of [-1, 1]) { b.cyl(.07, .12, .55, s * .42, .55, .12, '#a8804e'); b.sph(.075, s * .42, 1.18, .12, '#a8804e'); b.bar([s * .4, 1.0, .12], [s * .24, 1.38, .12], .025, '#a8804e'); b.box(.02, .4, .22, s * .52, .85, .08, '#a8804e', { ry: s * .5 }); } });
def('cherub', b => { b.box(.32, .95, .32, 0, 0, 0, C.oak); b.cyl(.05, .1, .1, 0, .95, 0, C.brass, M); b.cyl(.06, .08, .3, 0, 1.05, 0, '#9a7a3c', M); b.sph(.07, 0, 1.42, 0, '#9a7a3c', M); b.bar([.03, 1.3, 0], [.16, 1.58, .06], .02, '#9a7a3c', M); b.sph(.1, .17, 1.68, .07, '#ffe0a0', { glow: 1.8 }); });
def('ceil', b => { b.cyl(.16, .1, .08, 0, -.08, 0, C.brass, M); b.sph(.13, 0, -.1, 0, '#ffe4b0', { glow: 1.7, sy: .7 }); }, { lod: 330, shadow: false });
def('bulb', b => { b.cyl(.04, .1, .08, 0, -.06, 0, C.iron, M); b.sph(.07, 0, -.12, 0, '#ffdca0', { glow: 2 }); }, { lod: 330, shadow: false });
def('chandelier', b => { b.cyl(.02, .02, .3, 0, -.3, 0, C.brass, M); b.tor(.36, .03, 0, -.35, 0, C.brass, { ...M, rx: PI / 2 }); for (let i = 0; i < 8; i++) b.sph(.055, Math.cos(i * PI / 4) * .36, -.29, Math.sin(i * PI / 4) * .36, '#ffe7b8', { glow: 2 }); b.sph(.17, 0, -.42, 0, '#ffe7b8', { glow: 1.4, sy: .6 }); }, { shadow: false });
def('urn', b => { b.box(1.3, .85, .6, 0, 0, 0, C.mahog); b.cyl(.14, .16, .4, -.3, .85, 0, C.copper, M); b.sph(.14, -.3, 1.25, 0, C.copper, M); for (let i = 0; i < 6; i++) b.cyl(.05, .04, .06, .1 + (i % 3) * .16, .85, -.1 + (i > 2) * .18, '#fff'); });
def('sideboard', b => { b.box(2, .95, .55, 0, 0, 0, C.oak); for (const x of [-.7, 0, .7]) b.box(.56, .7, .02, x, .12, .28, C.wood); b.box(2.1, .05, .6, 0, .95, 0, '#e6e2da'); b.cyl(.22, .26, .05, -.6, 1, 0, C.steel, M); b.sph(.2, -.6, 1.05, 0, C.steel, { ...M, half: 1 }); for (let i = 0; i < 5; i++) b.cyl(.13, .13, .012, .1, 1 + i * .015, 0, '#fff'); b.cyl(.1, .06, .2, .65, 1, 0, '#c9d8da', { metal: .6 }); b.sph(.13, .65, 1.25, 0, '#d86a5a'); });
def('counter', b => { b.box(2.4, 1.05, .55, 0, 0, 0, C.mahog); b.box(2.5, .05, .65, 0, 1.05, 0, C.oak); for (const x of [-.8, 0, .8]) b.box(.7, .75, .02, x, .15, .285, C.oak); b.box(.35, .05, .25, -.5, 1.1, 0, '#7a2b25'); b.sph(.06, .5, 1.12, .1, C.brass, { ...M, half: 1 }); b.box(.3, .02, .22, .1, 1.1, .05, '#fbf6e6'); });
def('safe', b => { b.box(.8, 1.2, .65, 0, 0, 0, '#2c3a34'); b.box(.68, 1.06, .03, 0, .07, .33, '#3b4d45'); b.tor(.1, .02, .1, .65, .37, C.brass, M); b.sph(.03, -.15, .65, .37, C.brass, M); });
def('barber', b => { b.cyl(.2, .26, .08, 0, 0, 0, C.iron, M); b.cyl(.06, .06, .4, 0, .05, 0, C.steel, M); b.box(.58, .12, .55, 0, .45, 0, C.red); b.box(.56, .65, .1, 0, .55, -.26, C.red, { rx: -.2 }); b.box(.3, .2, .08, 0, 1.2, -.36, C.red); b.box(.4, .05, .25, 0, .15, .45, C.steel, M); });

// ---------- gymnasium, bath, squash ----------
def('camel', b => { b.box(.9, .1, .7, 0, 0, 0, C.iron, M); b.cyl(.09, .14, .75, 0, .1, 0, C.steel, M); b.box(.42, .22, .7, 0, .85, 0, C.red); b.sph(.2, 0, 1.12, -.25, '#a77b46', { sz: 1.2 }); b.sph(.18, 0, 1.1, .28, '#a77b46'); b.bar([0, 1.1, .35], [0, 1.45, .55], .03, C.brass, M); b.rod(.02, .5, 0, 1.45, .55, 'x', C.brass, M); });
def('cycle', b => { b.box(.5, .06, 1.1, 0, 0, 0, C.iron, M); b.tor(.32, .025, 0, .42, .3, C.steel, { ...M, ry: PI / 2, seg: 16 }); b.bar([0, .42, .3], [0, .85, -.15], .025, C.iron, M); b.bar([0, .1, -.3], [0, .85, -.2], .03, C.iron, M); b.box(.18, .06, .28, 0, .85, -.2, C.dark); b.bar([0, .6, .15], [0, 1.1, .3], .02, C.iron, M); b.rod(.018, .5, 0, 1.1, .3, 'x', C.steel, M); });
def('rower', b => { b.box(.12, .08, 2.1, 0, .12, 0, C.oak); b.box(.5, .1, .1, 0, 0, .95, C.iron); b.box(.5, .1, .1, 0, 0, -.95, C.iron); b.box(.36, .06, .3, 0, .22, -.2, C.dark); b.box(.4, .3, .05, 0, .18, .6, C.oak, { rx: -.4 }); for (const s of [-1, 1]) b.bar([s * .5, .4, .4], [s * .2, .6, 0], .02, C.oak); });
def('barsrack', b => { for (let i = 0; i < 10; i++) b.rod(.02, 1.6, 0, .25 + i * .21, .08, 'x', C.oak); for (const x of [-.8, .8]) b.box(.08, 2.35, .12, x, 0, .04, C.oak); });
def('punch', b => { b.cyl(.02, .02, .7, 0, 1.75, 0, C.iron); b.sph(.2, 0, 1.55, 0, '#6d3a22', { sy: 1.4 }); });
def('lounger', b => { b.box(1.9, .12, .7, 0, .3, 0, '#fff', T); legs(b, 1.8, .64, .3, .06, C.mahog); b.box(.6, .12, .7, -.75, .42, 0, '#fff', { ...T, rz: .5 }); });
def('fountain', b => { b.cyl(.55, .6, .35, 0, 0, 0, '#3f8a8a', { seg: 12 }); b.cyl(.5, .5, .04, 0, .33, 0, '#8fd0d6', { metal: .5, seg: 12 }); b.cyl(.06, .1, .6, 0, .35, 0, '#d8c48a'); b.cyl(.22, .06, .1, 0, .9, 0, '#d8c48a'); });

// ---------- galley, pantry, stores ----------
def('range', b => { b.box(2.4, .85, 1, 0, 0, 0, '#26282a', { metal: .4 }); b.box(2.46, .05, 1.06, 0, .85, 0, '#4a4e50', M); for (const x of [-.8, 0, .8]) { b.box(.66, .5, .03, x, .2, .5, '#17181a'); b.rod(.018, .5, x, .75, .55, 'x', C.steel, M); b.box(.4, .1, .035, x, .06, .5, '#ff7a30', { glow: 1.4 }); }
  for (const [x, z, r, h, c] of [[-.85, .15, .2, .3, C.copper], [-.35, -.2, .16, .22, C.steel], [.1, .2, .22, .18, C.copper], [.6, -.15, .18, .34, C.steel], [.95, .22, .14, .16, C.copper]]) { b.cyl(r, r, h, x, .9, z, c, { ...M, seg: 9 }); b.cyl(r * .85, r * .85, .02, x, .9 + h - .01, z, '#c79a5a', { seg: 9 }); }
  b.rod(.02, 2.4, 0, .95, .6, 'x', C.brass, M); });
def('hood', b => { b.box(2.6, .35, 1.3, 0, 0, 0, C.steel, { metal: .7 }); b.box(.5, .5, .5, 0, .35, 0, C.steel, { metal: .7 }); });
def('worktable', b => { b.box(2.2, .06, .85, 0, .8, 0, '#d9c49a'); legs(b, 2.1, .78, .8, .07, C.oak); b.box(2, .04, .7, 0, .25, 0, C.oak);
  b.rock(.13, -.7, .95, 0, '#a8452f'); b.box(.4, .03, .28, -.2, .86, .1, '#e9dcc0'); for (let i = 0; i < 4; i++) b.sph(.05, -.3 + i * .09, .91, .1, '#d9a24a'); b.cyl(.16, .1, .12, .35, .86, 0, '#f0ede4'); b.rock(.09, .75, .92, .15, '#5f8a3e'); b.rock(.08, .85, .92, -.1, '#c9632f'); b.cyl(.12, .12, .2, .6, .3, 0, C.copper, M); b.cyl(.15, .15, .16, -.5, .3, 0, C.steel, M); });
def('potrack', b => { b.rod(.02, 2.2, 0, 0, 0, 'x', C.iron, M); for (let i = 0; i < 7; i++) { b.cyl(.1 + (i % 3) * .025, .08, .1, -.95 + i * .32, -.32, 0, i % 2 ? C.copper : C.steel, { ...M, seg: 8 }); b.cyl(.01, .01, .22, -.95 + i * .32, -.22, 0, C.iron); } }, { lod: 260 });
def('oven', b => { b.box(1.8, 1.9, 1, 0, 0, 0, '#8a4a36'); b.box(1.9, .1, 1.1, 0, 1.9, 0, C.iron); for (const y of [.4, 1.05]) { b.box(1.3, .4, .05, 0, y, .5, C.iron, M); b.rod(.02, .8, 0, y + .32, .56, 'x', C.steel, M); } b.box(1.1, .08, .06, 0, .28, .5, '#ff7a30', { glow: 1.6 }); });
def('breads', b => { for (let s = 0; s < 5; s++) { b.box(1.2, .03, .45, 0, .2 + s * .38, 0, C.oak); for (let i = 0; i < 5; i++) b.sph(.11, -.46 + i * .23, .28 + s * .38, 0, ['#c08a4a', '#b07836', '#d2a05c'][(i + s) % 3], { sy: .7, sz: 1.5 }); } for (const x of [-.6, .6]) b.box(.05, 2, .45, x, 0, 0, C.wood); });
def('sink', b => { b.box(1.4, .25, .6, 0, .65, 0, '#dfe2e2', { metal: .3 }); b.box(1.2, .02, .45, 0, .88, 0, '#9cc0c8', { metal: .5 }); for (const x of [-.6, .6]) b.box(.08, .65, .5, x, 0, 0, C.iron); b.cyl(.02, .02, .3, 0, .9, -.25, C.brass, M); for (let i = 0; i < 6; i++) b.cyl(.11, .11, .012, .95, .7 + i * .02, 0, '#fff'); });
def('meat', b => { b.cyl(.015, .015, .4, 0, 1.85, 0, C.iron, M); b.sph(.22, 0, 1.25, 0, '#b5483c', { sy: 2.7, sz: .7 }); b.box(.1, .7, .16, .08, .95, .06, '#e9cfc0'); b.sph(.12, .1, .7, 0, '#a03c32', { sy: 1.6 }); });
def('barrel', b => { b.cyl(.24, .28, .42, 0, .42, 0, '#fff', { ...T, seg: 10 }); b.cyl(.28, .24, .42, 0, 0, 0, '#fff', { ...T, seg: 10 }); for (const y of [.12, .42, .7]) b.cyl(.285, .285, .05, 0, y, 0, C.iron, { ...M, seg: 10 }); b.cyl(.22, .22, .02, 0, .82, 0, C.wood, { seg: 10 }); });
def('crate', b => { b.box(.8, .7, .8, 0, 0, 0, '#fff', T); for (const s of [-1, 1]) { b.box(.86, .1, .05, 0, .05, s * .4, C.wood); b.box(.86, .1, .05, 0, .55, s * .4, C.wood); b.box(.1, .7, .05, s * .36, 0, .41, C.wood); b.box(.1, .7, .05, s * .36, 0, -.41, C.wood); b.box(.05, .1, .84, s * .4, .3, 0, C.wood); } });
def('sack', b => { b.sph(.3, 0, .24, 0, '#fff', { ...T, sy: .85, sz: .8 }); b.cyl(.05, .1, .12, 0, .44, 0, '#fff', T); });
def('mailbag', b => { b.sph(.3, 0, .32, 0, '#e4d8ba', { sy: 1.2, sz: .8 }); b.cyl(.06, .13, .14, 0, .6, 0, '#e4d8ba'); b.tor(.08, .02, 0, .68, 0, C.dark, { rx: PI / 2, seg: 7 }); b.box(.26, .1, .02, 0, .28, .235, C.red); });
def('sorting', b => { b.box(2.4, 1.3, .35, 0, .8, 0, C.oak); b.box(2.4, .06, .7, 0, .76, .2, C.oak); legs(b, 2.3, .4, .78, .07, C.wood); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { b.box(.23, .2, .02, -1.04 + i * .26, .87 + j * .24, .18, C.dark); if ((i * 7 + j * 5) % 3) b.box(.17, .05 + ((i + j) % 3) * .03, .03, -1.04 + i * .26, .88 + j * .24, .185, ['#fbf6e6', '#e6d3b0', '#cfe0e6'][(i + j) % 3]); } for (let i = 0; i < 6; i++) b.box(.2, .03, .13, -.9 + i * .34, .82, .42, ['#fbf6e6', '#e6d3b0'][i % 2], { ry: i }); });
def('shelves', b => { for (let s = 0; s < 4; s++) b.box(2, .04, .5, 0, .3 + s * .55, 0, C.oak); for (const x of [-1, 1]) b.box(.06, 2.2, .5, x, 0, 0, C.wood); const c = ['#c9c2b0', '#8f2b26', '#d9b24a', '#5f7f4a', '#7a94a8', '#b98246']; for (let s = 0; s < 4; s++) for (let i = 0; i < 7; i++) (i + s) % 3 ? b.cyl(.1, .1, .28, -.82 + i * .27, .34 + s * .55, 0, c[(i * 2 + s) % 6], { seg: 7 }) : b.box(.22, .3, .34, -.82 + i * .27, .34 + s * .55, 0, c[(i + s * 2) % 6]); });
def('linenrack', b => { for (let s = 0; s < 4; s++) { b.box(2, .04, .55, 0, .2 + s * .55, 0, C.oak); for (let i = 0; i < 6; i++) b.box(.28, .22 + (i * s % 3) * .08, .45, -.8 + i * .32, .24 + s * .55, 0, ['#fbf9f2', '#f0ead8', '#dfe6ea'][(i + s) % 3]); } for (const x of [-1, 1]) b.box(.06, 2.2, .55, x, 0, 0, C.wood); });
def('winerack', b => { b.box(2, 2, .1, 0, 0, -.25, C.wood); for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) b.rod(.04, .32, -.88 + i * .22, .16 + j * .24, 0, 'z', ['#20402f', '#3a1a16', '#4a5a2a'][(i + j * 2) % 3], { seg: 5, r2: .035, metal: .3 }); for (const x of [-1, 1]) b.box(.05, 2, .5, x, 0, 0, C.wood); });
def('kennel', b => { b.box(1, 1.1, .9, 0, 0, 0, C.oak); b.box(.8, .9, .02, 0, .1, .45, '#1b1512'); for (let i = 0; i < 7; i++) b.cyl(.012, .012, .9, -.36 + i * .12, .1, .47, C.steel, M); b.box(1.06, .06, .96, 0, 1.1, 0, C.wood); });
def('dog', b => { b.box(.17, .18, .48, 0, .24, 0, '#fff', T); for (const x of [-.06, .06]) for (const z of [-.18, .18]) b.box(.05, .26, .05, x, 0, z, '#fff', T); b.box(.14, .15, .18, 0, .4, .3, '#fff', T); b.box(.08, .07, .1, 0, .4, .43, C.dark); b.box(.03, .1, .06, -.07, .5, .27, C.dark); b.box(.03, .1, .06, .07, .5, .27, C.dark); b.bar([0, .4, -.22], [0, .58, -.36], .02, '#fff', T); }, { lod: 200 });
def('cat', b => { b.box(.11, .12, .3, 0, .12, 0, '#8a7a68'); for (const x of [-.035, .035]) for (const z of [-.1, .1]) b.box(.03, .13, .03, x, 0, z, '#e9e2d6'); b.sph(.07, 0, .3, .17, '#8a7a68'); b.cyl(.001, .025, .05, -.035, .35, .17, '#5a4c40', { seg: 4 }); b.cyl(.001, .025, .05, .035, .35, .17, '#5a4c40', { seg: 4 }); b.bar([0, .22, -.14], [.03, .46, -.2], .014, '#5a4c40'); }, { lod: 120 });
def('car', b => { // the Renault Type CB coupe de ville
  const red = '#7c1f22'; for (const x of [-1.05, 1.1]) for (const z of [-.62, .62]) { b.tor(.38, .06, x, .44, z, '#18181a', { seg: 16 }); for (let i = 0; i < 5; i++) b.box(.03, .72, .03, x, .08, z, '#d8c48a', { rz: i * PI / 5 }); }
  b.box(3.0, .1, .75, 0, .52, 0, '#1a1a1c'); b.box(1.25, .95, 1.15, -.75, .6, 0, red); b.box(1.2, .55, 1.12, -.75, 1.5, 0, '#9fb8bf', { metal: .7 }); b.box(1.35, .08, 1.25, -.75, 2.05, 0, '#1a1a1c'); for (const x of [-1.36, -.14]) for (const z of [-.56, .56]) b.box(.06, .55, .06, x, 1.5, z, red);
  b.box(.7, .5, 1.0, .2, .6, 0, red); b.box(.55, .14, .9, .1, 1.05, 0, '#3a2418'); b.box(.95, .5, .72, 1.0, .62, 0, red); b.box(.7, .2, .5, 1.1, 1.1, 0, red, { rz: -.25 }); b.bar([.55, 1.0, 0], [.3, 1.35, 0], .02, C.brass, M); b.tor(.18, .02, .3, 1.38, 0, C.dark, { ry: PI / 2, rx: .3 }); for (const z of [-.4, .4]) b.sph(.13, 1.5, .85, z, C.brass, M);
  for (const z of [-.66, .66]) b.box(2.2, .04, .3, 0, .4, z, '#1a1a1c'); });

// ---------- crew, bridge, radio ----------
def('locker', b => { b.box(1.4, 1.7, .4, 0, 0, 0, '#fff', T); for (let i = 0; i < 4; i++) { b.box(.31, 1.6, .02, -.525 + i * .35, .05, .2, '#e3ddcd', T); b.sph(.02, -.42 + i * .35, .9, .22, C.brass, M); } });
def('hooks', b => { b.box(1.6, .1, .04, 0, 1.6, 0, C.oak); for (let i = 0; i < 5; i++) b.box(.24, .75, .1, -.64 + i * .32, .85, .06, ['#2b3b52', '#4a4a48', '#5b3b2a', '#23262b', '#3c4c40'][i]); }, { lod: 300 });
def('wheel', b => { b.box(.5, .9, .45, 0, 0, 0, C.mahog); b.cyl(.2, .24, .3, 0, .9, 0, C.brass, M); b.tor(.42, .04, 0, 1.1, .32, C.mahog, { seg: 20 }); b.tor(.12, .03, 0, 1.1, .32, C.brass, M); for (let i = 0; i < 8; i++) { const a = i * PI / 4; b.bar([0, 1.1, .32], [Math.cos(a) * .56, 1.1 + Math.sin(a) * .56, .32], .018, C.oak); } });
def('telegraph', b => { b.cyl(.1, .18, .95, 0, 0, 0, C.brass, M); b.cyl(.2, .2, .14, 0, 1.12, 0, C.brass, { ...M, rz: PI / 2, seg: 14, mid: 1 }); b.cyl(.17, .17, .16, 0, 1.12, 0, '#f8f4e6', { rz: PI / 2, seg: 14, mid: 1, glow: .25 }); b.bar([.12, 1.12, 0], [.12, 1.42, .1], .02, C.brass, M); b.bar([-.12, 1.12, 0], [-.12, 1.42, .1], .02, C.brass, M); });
def('binnacle', b => { b.cyl(.14, .2, 1, 0, 0, 0, C.mahog); b.sph(.2, 0, 1.0, 0, C.brass, { ...M, half: 1, seg: 10 }); for (const x of [-.28, .28]) b.sph(.1, x, .95, 0, '#7a2b25'); });
def('chart', b => { b.box(1.8, .9, .9, 0, 0, 0, C.mahog); b.box(1.9, .04, 1, 0, .9, 0, C.oak); b.box(1.3, .01, .75, 0, .945, 0, '#eef0e0'); b.bar([-.4, .96, -.2], [.4, .96, .2], .008, C.red); b.box(.4, .01, .05, .2, .955, -.1, C.brass, { ry: .5, metal: 1 }); for (const y of [.15, .4, .65]) b.box(1.6, .18, .02, 0, y, .455, C.wood); });
def('marconi', b => { b.box(2, .06, .75, 0, .74, 0, C.mahog); legs(b, 1.9, .65, .74, .07, C.mahog); b.box(.4, .45, .3, -.7, .8, -.15, C.oak); b.cyl(.12, .12, .42, -.2, .8, -.15, C.copper, { ...M, seg: 12 }); b.cyl(.12, .12, .42, .1, .8, -.15, C.copper, { ...M, seg: 12 }); b.sph(.05, -.05, 1.3, -.15, C.brass, M); b.sph(.05, .05, 1.3, -.15, C.brass, M); b.box(.35, .3, .25, .55, .8, -.15, '#1d1d1f'); b.cyl(.08, .08, .02, .55, .95, 0, '#f8f4e6', { rx: PI / 2, mid: 1 }); b.box(.2, .05, .1, .1, .8, .2, C.brass, M); b.box(.25, .01, .18, -.3, .8, .2, '#fbf6e6'); b.box(1.8, .9, .05, 0, 1.4, -.35, C.oak); for (let i = 0; i < 4; i++) b.cyl(.09, .09, .05, -.6 + i * .4, 1.85, -.31, '#dcd6c4', { rx: PI / 2, mid: 1 }); b.sph(.035, 0, 1.3, -.15, '#bfe4ff', { glow: 3 }); });
def('liftgate', b => { for (let i = 0; i < 9; i++) b.box(.025, 2.05, .02, -.9 + i * .225, 0, 0, C.brass, M); for (const y of [.1, .7, 1.4, 2.05]) b.box(1.9, .04, .03, 0, y, 0, C.brass, M); for (let i = 0; i < 4; i++) b.tor(.11, .014, -.68 + i * .45, 1.05, .01, C.brass, { ...M, seg: 9, ts: 4 }); b.box(2.1, .3, .1, 0, 2.15, 0, C.mahog); b.cyl(.13, .13, .05, 0, 2.3, .06, '#f8f3e2', { rx: PI / 2, mid: 1, seg: 12, glow: .4 }); for (const x of [-1.05, 1.05]) b.box(.14, 2.45, .14, x, 0, 0, C.mahog); }, { shadow: false });
def('phone', b => { b.box(.22, .32, .12, 0, 1.2, 0, C.mahog); b.cyl(.05, .03, .08, 0, 1.36, .08, C.brass, { ...M, rx: PI / 2, mid: 1 }); }, { lod: 130, shadow: false });

// ---------- deck gear ----------
def('deckchair', b => { b.box(.55, .03, .6, 0, .32, -.05, '#fff', T); b.box(.55, .03, .75, 0, .33, -.33, '#fff', { ...T, rx: -.95, sy: .03 }); b.box(.55, .03, .6, 0, .3, .5, '#fff', { ...T, rx: .12 }); for (const x of [-.28, .28]) { b.box(.04, .04, 1.4, x, .28, .05, C.oak); b.box(.04, .32, .04, x, 0, .5, C.oak); b.box(.04, .32, .04, x, 0, -.3, C.oak); b.bar([x, .3, -.25], [x, .95, -.65], .02, C.oak); b.box(.06, .03, .55, x, .55, -.05, C.oak); } });
def('deckbench', b => { for (let i = 0; i < 4; i++) b.box(1.9, .03, .09, 0, .42, -.15 + i * .11, C.oak); for (let i = 0; i < 4; i++) b.box(1.9, .09, .03, 0, .5 + i * .11, -.22 - i * .02, C.oak); for (const x of [-.85, 0, .85]) { b.box(.05, .42, .45, x, 0, 0, C.white); b.box(.05, .5, .05, x, .42, -.24, C.white); } });
def('cowl', b => { b.cyl(.32, .32, 1.6, 0, 0, 0, '#fff', { ...T, seg: 12 }); b.sph(.5, 0, 1.85, .05, '#fff', { ...T, seg: 12 }); b.cyl(.52, .4, .3, 0, 1.9, .42, '#fff', { ...T, rx: PI / 2, mid: 1, seg: 12 }); b.cyl(.46, .46, .02, 0, 1.9, .575, '#9c2f28', { rx: PI / 2, mid: 1, seg: 12 }); b.cyl(.42, .42, .08, 0, 0, 0, C.iron, { seg: 12 }); });
def('ventbox', b => { b.box(1.3, 1.3, 1.1, 0, 0, 0, C.white); b.box(1.4, .08, 1.2, 0, 1.3, 0, '#d8d2c2'); for (let i = 0; i < 6; i++) b.box(1.1, .05, .04, 0, .25 + i * .16, .56, '#7a7f80'); });
def('bollard', b => { b.box(1.4, .1, .5, 0, 0, 0, C.black); for (const x of [-.42, .42]) { b.cyl(.17, .17, .55, x, .1, 0, C.black, { seg: 10 }); b.cyl(.22, .2, .08, x, .6, 0, C.black, { seg: 10 }); } b.tor(.21, .04, -.42, .3, 0, C.rope, { rx: PI / 2 }); b.tor(.21, .04, -.42, .38, 0, C.rope, { rx: PI / 2 }); });
def('capstan', b => { b.cyl(.6, .7, .18, 0, 0, 0, '#3a3f42', { seg: 14 }); b.cyl(.3, .45, .7, 0, .18, 0, '#e4dfd2', { seg: 12 }); b.cyl(.5, .4, .18, 0, .88, 0, '#e4dfd2', { seg: 12 }); b.cyl(.2, .2, .08, 0, 1.06, 0, C.brass, M); for (let i = 0; i < 6; i++) { const a = i * PI / 3; b.box(.06, .6, .08, Math.cos(a) * .4, .22, Math.sin(a) * .4, C.iron, { ry: -a }); } });
def('winch', b => { b.box(1.8, .15, 1.6, 0, 0, 0, C.iron); for (const x of [-.75, .75]) b.box(.12, .9, 1.1, x, .15, 0, '#4a4f52'); b.rod(.28, 1.2, 0, .75, 0, 'x', '#5f6568', { seg: 12 }); for (const x of [-1, 1]) b.rod(.24, .3, x, .75, 0, 'x', C.steel, { ...M, seg: 12 }); b.rod(.3, .5, 0, .75, 0, 'x', C.rope, { seg: 12 }); b.rod(.16, .7, .45, .4, .6, 'z', C.steel, M); });
def('coil', b => { for (let i = 0; i < 4; i++) b.tor(.34 - i * .03, .05, 0, .05 + i * .08, 0, C.rope, { rx: PI / 2, seg: 14 }); });
def('hatch', b => { b.box(1, .7, 1, 0, 0, 0, '#d9d3c4'); b.box(1.02, .12, 1.02, 0, .68, 0, '#8d8774'); for (let i = 0; i < 6; i++) b.box(.012, .02, 1.03, -.42 + i * .168, .8, 0, '#5d5848'); b.box(1.04, .05, .02, 0, .5, .51, C.oak); });
def('skylight', b => { b.box(1, .5, 1, 0, 0, 0, C.white); for (const s of [-1, 1]) { b.box(1, .04, .58, 0, .62, s * .25, '#e8d9b0', { rx: s * .5, glow: .35, metal: .4 }); for (let i = 0; i < 5; i++) b.box(.03, .06, .6, -.48 + i * .24, .63, s * .25, C.oak, { rx: s * .5 }); } });
def('engboard', b => { b.box(1, 1.2, .06, 0, .9, 0, '#e8e2d2'); for (let i = 0; i < 4; i++) b.cyl(.12, .12, .04, -.25 + (i % 2) * .5, 1.75 - (i >> 1) * .5, .05, '#fff', { rx: PI / 2, mid: 1, seg: 12 }); for (let i = 0; i < 4; i++) b.tor(.125, .02, -.25 + (i % 2) * .5, 1.75 - (i >> 1) * .5, .07, C.brass, M); }, { lod: 300 });

// ---------- lifeboats ----------
def('lifeboat', b => { // 30 ft clinker boat, keel along x
  const st = 14, ring = [];
  for (let i = 0; i <= st; i++) { const u = i / st * 2 - 1, w = 1.35 * Math.pow(1 - Math.pow(Math.abs(u), 2.6), .8), x = u * 4.55, k = .28 * u * u; ring.push([x, w, k]); }
  for (let s of [-1, 1]) for (let i = 0; i < st; i++) for (let j = 0; j < 5; j++) {
    const f = t => Math.sin(t * PI / 2), a = ring[i], c = ring[i + 1], p = (r, t) => [r[0], r[2] + 1.2 * (1 - Math.cos(t * PI / 2)) + .02, s * (r[1] * f(t) + .02)];
    quad(b, p(a, j / 5), p(c, j / 5), p(c, (j + 1) / 5), p(a, (j + 1) / 5), j === 4 ? '#e9e4d6' : '#f7f4ec', s); }
  b.box(8.6, .1, .12, 0, 0, 0, C.oak); b.box(8.3, .22, 2.0, 0, 1.12, 0, C.canvas); b.box(8.5, .16, 1.2, 0, 1.3, 0, '#e6decb'); b.box(8.7, .08, .16, 0, 1.45, 0, C.canvas);
  for (let i = 0; i < 9; i++) b.box(.03, .3, 2.45, -3.6 + i * .9, 1.0, 0, C.rope); b.box(.05, .8, .5, -4.75, .5, 0, C.oak); });
function quad(b, p0, p1, p2, p3, col, flip) {
  const g = { attributes: null }; const v = flip > 0 ? [p0, p1, p2, p3] : [p0, p3, p2, p1];
  const ax = [v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], bx = [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]];
  let n = [ax[1] * bx[2] - ax[2] * bx[1], ax[2] * bx[0] - ax[0] * bx[2], ax[0] * bx[1] - ax[1] * bx[0]]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l);
  const base = b.p.length / 3; qc.set(col);
  for (const p of v) { b.p.push(...p); b.n.push(...n); b.c.push(qc.r, qc.g, qc.b); b.m.push(0, 0, 0); }
  b.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
}
const qc = new Color();
export { quad };
def('davit', b => { // Welin quadrant davit, swings out along +z
  b.box(.5, .25, 1.5, 0, 0, 0, C.white); b.box(.12, .9, .9, 0, .2, 0, C.white); b.bar([0, .3, -.3], [0, 2.4, -.25], .09, C.white, { seg: 6 }); b.bar([0, 2.4, -.25], [0, 3.15, .25], .08, C.white, { seg: 6 }); b.bar([0, 3.15, .25], [0, 3.2, .95], .07, C.white, { seg: 6 });
  b.bar([0, 3.2, .9], [0, 1.7, .9], .025, C.rope); b.sph(.1, 0, 3.05, .9, C.oak); b.sph(.1, 0, 1.8, .9, C.oak); b.cyl(.2, .2, .1, 0, .7, .5, C.iron, { rz: PI / 2, mid: 1 }); });
def('collapsible', b => { b.box(8.2, .35, 2.2, 0, 0, 0, '#e9e4d6'); b.box(7.9, .2, 1.9, 0, .35, 0, C.canvas); for (let i = 0; i < 6; i++) b.box(.04, .22, 2.25, -3.4 + i * 1.36, .35, 0, C.rope); });

// ---------- machinery bits ----------
def('coalpile', b => { let s = 5; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 1.0; b.rock(.16 + r() * .16, Math.cos(a) * d, Math.max(0, (1 - d) * .85) * r() + .08, Math.sin(a) * d, ['#17181a', '#222327', '#0f1011'][i % 3], { ry: r() * 6, rx: r() * 6, metal: .35 }); } });
def('barrow', b => { b.box(.7, .4, .55, 0, .35, 0, '#4a4f52', { rz: .06 }); b.rock(.24, -.1, .82, 0, C.coal); b.rock(.2, .15, .8, .1, C.coal); b.tor(.18, .04, .5, .2, 0, C.iron); for (const z of [-.24, .24]) b.bar([.45, .25, z], [-.95, .62, z], .025, C.wood); });
def('ashcan', b => { b.cyl(.25, .2, .5, 0, 0, 0, C.steel, { ...M, seg: 9 }); b.cyl(.22, .22, .03, 0, .47, 0, '#8a8078', { seg: 9 }); });
def('ladder', b => { for (const x of [-.25, .25]) b.box(.05, 1, .05, x, 0, 0, '#fff', T); for (let i = 0; i < 4; i++) b.rod(.016, .5, 0, .125 + i * .25, 0, 'x', '#fff', T); });
def('stairs', b => { // 45-degree crew stair, rises 1 over 1 toward -x
  for (let i = 0; i < 8; i++) b.box(.14, .03, .8, .4375 - i * .125, .1 + i * .125, 0, '#fff', T); for (const z of [-.42, .42]) { b.bar([.5, 0, z], [-.5, 1, z], .03, C.iron); b.bar([.5, .34, z], [-.5, 1.34, z], .016, C.brass, M); } });
def('pump', b => { b.box(1.2, .2, .8, 0, 0, 0, C.iron); b.cyl(.28, .28, .7, -.25, .2, 0, '#3f6b57', { seg: 10 }); b.cyl(.2, .2, .5, -.25, 1.0, 0, '#3f6b57', { seg: 10 }); b.cyl(.05, .05, .2, -.25, .85, 0, C.steel, M); b.sph(.24, .35, .5, 0, '#3f6b57'); b.rod(.09, .9, .35, .35, 0, 'z', C.copper, M); b.cyl(.06, .06, .7, .35, .6, 0, C.copper, M); b.tor(.14, .02, .35, 1.32, 0, C.red, { rx: PI / 2 }); });
def('valve', b => { b.cyl(.03, .03, .35, 0, 0, 0, C.steel, M); b.tor(.15, .025, 0, .36, 0, C.red, { rx: PI / 2, seg: 10 }); b.box(.3, .025, .025, 0, .35, 0, C.red); b.box(.025, .025, .3, 0, .35, 0, C.red); }, { lod: 260 });
def('gauge', b => { b.cyl(.14, .14, .06, 0, 0, 0, C.brass, { ...M, rx: PI / 2, mid: 1, seg: 12 }); b.cyl(.115, .115, .07, 0, 0, .002, '#faf6ea', { rx: PI / 2, mid: 1, seg: 12, glow: .3 }); for (let i = -4; i <= 4; i++) { const a = i * .49; b.box(.006, .016, .004, Math.sin(a) * .094, Math.cos(a) * .094 - .008, .04, i > 2 ? C.red : C.iron, { rz: -a }); } b.box(.011, .1, .005, 0, -.015, .045, '#171718', { joint: 1 }); b.rod(.013, .012, 0, 0, .046, 'z', C.copper, M); }, { lod: 200, shadow: false });
def('tank', b => { b.cyl(.9, .9, 2.4, 0, .2, 0, '#fff', { ...T, seg: 14 }); b.sph(.9, 0, 2.6, 0, '#fff', { ...T, sy: .3, seg: 14 }); for (const y of [.5, 1.3, 2.1]) b.cyl(.92, .92, .05, 0, y, 0, C.iron, { seg: 14 }); b.cyl(1, 1, .2, 0, 0, 0, C.iron, { seg: 14 }); b.rod(.07, 1.2, .5, 2.9, 0, 'x', C.copper, M); });
def('evap', b => { b.rod(.8, 2.8, 0, 1.1, 0, 'x', '#c8b27a', { seg: 14, metal: .5 }); for (const x of [-1.4, 1.4]) b.rod(.88, .1, x, 1.1, 0, 'x', C.brass, { ...M, seg: 14 }); for (const x of [-.9, .9]) b.box(.2, .5, 1.2, x, 0, 0, C.iron); b.cyl(.12, .12, .8, 0, 1.8, 0, C.copper, M); b.cyl(.12, .12, .5, -.7, 1.8, 0, C.copper, M); });
def('switchgear', b => { b.box(3, 2.1, .1, 0, .15, 0, '#e6e4de'); b.box(3.1, .1, .3, 0, .05, 0, C.mahog); for (let i = 0; i < 8; i++) { b.cyl(.13, .13, .05, -1.3 + i * .37, 1.9, .07, C.brass, { ...M, rx: PI / 2, mid: 1, seg: 10 }); b.cyl(.1, .1, .06, -1.3 + i * .37, 1.9, .072, '#fbf7ea', { rx: PI / 2, mid: 1, seg: 10, glow: .4 }); b.box(.009, .079, .005, -1.3 + i * .37, 1.9, .106, C.iron, { joint: i + 1 }); b.rod(.012, .009, -1.3 + i * .37, 1.9, .108, 'z', C.red); for (const y of [.5, .9, 1.35]) { b.box(.05, .22, .07, -1.3 + i * .37, y, .08, C.copper, M); b.sph(.03, -1.3 + i * .37, y + .24, .12, '#111'); } } });
def('workbench', b => { b.box(2.2, .08, .7, 0, .82, 0, C.oak); legs(b, 2.1, .6, .82, .1, C.wood); b.box(.3, .22, .2, -.7, .9, .1, C.iron, M); b.rod(.02, .3, -.7, 1, .28, 'z', C.steel, M); b.bar([.1, .92, .1], [.5, .92, -.1], .02, C.steel, M); b.box(.12, .08, .06, .55, .9, -.12, C.iron); b.box(2.1, .8, .04, 0, 1.2, -.33, C.wood); for (let i = 0; i < 7; i++) b.box(.04, .35, .03, -.85 + i * .28, 1.35, -.3, C.steel, { ...M, rz: .1 * (i % 3) }); });
def('chainpile', b => { for (let i = 0; i < 34; i++) { const a = i * 2.4, r = .25 * Math.sqrt(i); b.tor(.2, .06, Math.cos(a) * r, .1 + Math.max(0, 1.1 - r * .7) * ((i * 37 % 10) / 10), Math.sin(a) * r, '#4a3a32', { rx: i * 1.3, ry: i * .7, seg: 7, ts: 4 }); } });
def('net', b => { b.sph(.8, 0, .75, 0, '#b8a67c', { sy: .8, seg: 7 }); b.bar([0, 1.3, 0], [0, 2.1, 0], .03, C.rope); });
def('case2', b => { b.box(1.5, .9, .9, 0, 0, 0, '#fff', T); b.box(1.54, .06, .94, 0, .2, 0, C.iron); b.box(1.54, .06, .94, 0, .62, 0, C.iron); });
def('bale', b => { b.box(1.2, .7, .8, 0, 0, 0, '#cbbb95'); for (const x of [-.35, .35]) b.box(.05, .74, .84, x, 0, 0, C.dark); });
def('rail', b => { // 1.5 m of open rail along x
  for (const x of [-.75]) { b.cyl(.025, .025, 1.05, x, 0, 0, C.white, { seg: 5 }); b.sph(.045, x, 1.06, 0, C.white, { seg: 5 }); } for (const y of [.25, .5, .75]) b.rod(.012, 1.5, 0, y, 0, 'x', C.white, { seg: 4 }); b.box(1.5, .05, .07, 0, 1.0, 0, C.oak); }, { shadow: false, lod: 700 });
def('porthole', b => { b.tor(.2, .045, 0, 0, 0, '#a88446', { metal: .8, seg: 12, ts: 4 }); b.cyl(.19, .19, .03, 0, 0, 0, '#fff', { rx: PI / 2, mid: 1, seg: 12, tint: 1, metal: .6 }); }, { shadow: false });
def('window', b => { b.box(.9, 1.2, .05, 0, 0, 0, C.mahog); b.box(.76, 1.06, .07, 0, .07, 0, '#fff', { tint: 1, metal: .7 }); b.box(.8, .04, .08, 0, .75, 0, C.mahog); }, { shadow: false });
def('rivlamp', b => { b.box(.12, .2, .12, 0, 0, 0, C.brass, M); b.sph(.08, 0, .1, .06, '#ffe0a8', { glow: 2.2 }); }, { shadow: false, lod: 300 });
