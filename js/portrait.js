// The same instanced attributes as B, with shared ring vertices for soft contours.
// Profiles run from bottom to top: height, half-width, depth, then optional z and x offsets.
import { Color } from 'three';

const tint = new Color(), white = '#ffffff', ivory = '#f9f2df', brass = '#e5b861', ink = '#292333';
const both = f => { f(-1); f(1); };
function vertex(b, x, y, z, nx, ny, nz, shade, metal) {
  b.p.push(x, y, z); b.n.push(nx, ny, nz);
  b.c.push(tint.r * shade, tint.g * shade, tint.b * shade);
  b.m.push(metal, 0, 0); b.x.push(b.extra[0], b.extra[1]);
}
function loft(b, rows, n, color = white, { folds = 0, flare = 0, shape, metal = 0, open = false } = {}) {
  tint.set(color);
  const start = b.p.length / 3, end = rows.length - 1, p = b.p;
  for (let j = 0; j <= end; j++) {
    const [y, rx, rz = rx, z = 0, x = 0] = rows[j];
    for (let i = 0; i < n; i++) {
      const t = i * Math.PI * 2 / n, s = Math.sin(t), c = Math.cos(t);
      const rib = folds ? Math.cos(t * folds) : 0;
      const r = 1 + flare * rib;
      vertex(b, x + rx * s * r, y, z + rz * c * r, 0, 0, 0, 1 + rib * .1, metal);
      if (shape) shape(p, p.length - 3, s, c, j);
    }
  }
  // Compute normals on the deformed profile. Keep the seam continuous, including on pleats.
  for (let j = 0; j <= end; j++) for (let i = 0; i < n; i++) {
    const id = start + j * n + i, k = id * 3;
    const a = i ? k - 3 : k + 3 * (n - 1), d = i + 1 < n ? k + 3 : k - 3 * (n - 1);
    const lo = j ? k - 3 * n : k, hi = j < end ? k + 3 * n : k;
    const ax = p[d] - p[a], ay = p[d + 1] - p[a + 1], az = p[d + 2] - p[a + 2];
    const bx = p[hi] - p[lo], by = p[hi + 1] - p[lo + 1], bz = p[hi + 2] - p[lo + 2];
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    const inv = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    b.n[k] = nx * inv; b.n[k + 1] = ny * inv; b.n[k + 2] = nz * inv;
    if (j < end) b.i.push(id, d / 3, id + n, d / 3, d / 3 + n, id + n);
  }
  if (open !== true) for (let i = 1; i < n - 1; i++) {
    const last = start + end * n;
    if (!open) b.i.push(start, start + i + 1, start + i);
    b.i.push(last, last + i, last + i + 1);
  }
}

// A shaped strip laid across an elliptical chest or around a cheek.
function inset(b, rows, color, depth, divisions = 2) {
  tint.set(color);
  const start = b.p.length / 3;
  for (let row = 0; row < rows.length; row++) {
    const [y, left, right] = rows[row];
    for (let i = 0; i <= divisions; i++) {
      const x = Math.min(left, right) + Math.abs(left - right) * i / divisions;
      const nx = x * 3, nz = Math.sqrt(Math.max(.01, 1 - nx * nx));
      vertex(b, x, y, depth(x, y), nx, .03, nz, 1, 0);
      if (i && row) {
        const d = start + row * (divisions + 1) + i, a = d - divisions - 2;
        b.i.push(a, a + 1, d - 1, a + 1, d, d - 1);
      }
    }
  }
}
function arc(b, color, points) {
  tint.set(color);
  for (let i = 0; i < points.length; i++) {
    const [x, y, z, width] = points[i], k = b.p.length / 3;
    vertex(b, x, y - width, z, 0, 0, 1, .9, 0);
    vertex(b, x, y + width, z, 0, .1, .995, 1, 0);
    if (i) b.i.push(k - 2, k, k - 1, k, k + 1, k - 1);
  }
}
function front(rows, x, y) {
  let i = 1;
  while (i < rows.length - 1 && y > rows[i][0]) i++;
  const a = rows[i - 1], d = rows[i], k = Math.min(1, Math.max(0, (y - a[0]) / (d[0] - a[0])));
  const mix = j => (a[j] || 0) * (1 - k) + (d[j] || 0) * k;
  return mix(3) + mix(2) * Math.sqrt(Math.max(0, 1 - (x / mix(1)) ** 2));
}

export function portrait(b, P, hat, extra, { w, fine, beast }) {
  const hidden = hat === 'helm' || hat === 'galea', wrapped = ['scarf', 'veil', 'hood'].includes(hat);
  const width = w ? .97 : 1, fz = wrapped ? .024 : 0;
  const loose = ['long', 'bob'].includes(hat), bare = loose || ['none','bun',''].includes(hat);
  const brim = !bare && !wrapped && !['pill','turban','crown'].includes(hat);
  const fitted = ['wide','maid','straw','top','bowler','fedora'].includes(hat) ? .78 : .58;
  // Keep the crown of the skull inside each fitted cap.
  const tuck = (p,k) => {
    if (!brim || p[k+1] <= 1.655) return;
    const t = Math.min(1,(p[k+1]-1.655)*19);
    p[k] *= 1 - .19*t; p[k+2] *= 1 - .19*t;
    p[k+1] = 1.655 + (p[k+1]-1.655)*fitted;
  };
  P(1, beast ? 0 : 2, () => {
    loft(b, [[1.418,.06,.058], [1.507,.05,.052], [1.559,.058,.057]], fine ? 10 : 6);
    if (beast || hidden) return;
    const head = fine ? [
      [1.506,.027,.039,.033], [1.517,.052,.065,.023], [1.536,.072,.086,.011],
      [1.563,.086,.099,.005], [1.593,.099,.106,.002], [1.611,.103,.108,-.001],
      [1.628,.102,.105,-.002], [1.65,.103,.109,-.003], [1.678,.101,.106,-.005],
      [1.707,.088,.09,-.01], [1.73,.062,.062,-.01], [1.743,.023,.024,-.011]
    ] : [[1.507,.042,.058,.028],[1.545,.081,.093,.008],[1.606,.104,.109],[1.674,.102,.109,-.003],[1.726,.066,.071,-.01]];
    loft(b, head, fine ? 28 : 9, white, { shape: (p, k, s, c, j) => {
      p[k] *= width;
      p[k + 2] += fz;
      tuck(p,k);
      if (fine && j === 6 && c > .65) p[k + 2] -= .004 * Math.abs(s) * 2;
      if (fine && j === 4 && c > .65) p[k + 2] += .003 * Math.abs(s) * 2;
    } });
    // The bridge blends into the brow, with a rounded tip above the upper lip.
    loft(b, fine ? [[1.582,.006,.009,.106+fz],[1.588,.015,.015,.112+fz],[1.594,.014,.017,.114+fz],[1.606,.011,.014,.11+fz],[1.633,.009,.01,.101+fz],[1.646,.011,.01,.094+fz]]
      : [[1.586,.012,.014,.111+fz],[1.597,.015,.016,.112+fz],[1.628,.008,.01,.099+fz]], fine ? 10 : 5);
    if (fine && !wrapped) both(s => {
      b.sph(.021, s * .101 * width, 1.602, .001, '#f6dfd1', { sx: .58, sy: 1.3, sz: .73, seg: 7 });
      b.sph(.012, s * .107 * width, 1.603, .009, '#da9e88', { sx: .36, sy: 1.2, sz: .44, seg: 5 });
    });
  });
  if (beast || hidden) return;
  P(12, 4, () => both(s => {
    const x = s * .038, z = .095 + fz;
    if (fine) {
      b.sph(.019, x, 1.628, z, '#fff3df', { seg: 12, sy: .68, sz: .5, ry: s * .33 });
      b.sph(.0126, x - s * .002, 1.628, z + .007, '#4b3022', { seg: 11, sx: .89, sy: .94, sz: .44, ry: s * .25 });
      b.sph(.0088, x - s * .002, 1.628, z + .011, '#170f18', { seg: 8, sy: 1.03, sz: .38 });
      b.sph(.0034, x + .001, 1.633, z + .014, white, { seg: 5, glow: .43 });
      const lid = [[.019,1.63,.106,.0007],[.025,1.635,.106,.0013],[.03,1.638,.105,.0015],[.039,1.64,.101,.002],[.046,1.639,.099,.0018],[.052,1.636,.097,.0014],[.058,1.631,.091,.0006]];
      const pts = lid.map(([u, y, z, r]) => [s * u, y, z + fz, r * (w ? 1.5 : 1)]);
      arc(b, '#44261e', s < 0 ? pts.reverse() : pts);
    } else b.sph(.012, x, 1.628, z + .004, '#281e20', { seg: 4, sy: 1.1, sz: .72 });
  }));
  P(25, 5, () => both(s => {
    const thick = w ? .0032 : .0046;
    const pts = [[s*.02,1.649,.108+fz,.002],[s*.036,1.654,.104+fz,thick],[s*.047,1.655,.099+fz,thick*.88],[s*.061,1.649,.09+fz,.001]];
    arc(b, '#f0d7c7', s < 0 ? pts.reverse() : pts);
  }));
  if (extra !== 'beard' && extra !== 'santa') P(26, 4, () => {
    const r = w ? .0047 : .0031;
    arc(b, w ? '#b54a4c' : '#864637', [[-.024,1.565,.103+fz,.0012],[-.016,1.562,.105+fz,.002],[-.008,1.561,.107+fz,r],[0,1.56,.108+fz,r],[.009,1.561,.107+fz,r],[.018,1.563,.105+fz,.002],[.024,1.566,.103+fz,.001]]);
    if (fine) arc(b, '#662f28', [[-.016,1.562,.106+fz,.0004],[0,1.56,.109+fz,.0009],[.017,1.563,.106+fz,.0004]]);
  });

  // One continuous scalp with a scalloped hairline and a full nape.
  P(1, wrapped ? 3 : 5, () => {
    loft(b, [[1.539,.078,.079,-.027],[1.591,.111,.111,-.011],[1.664,.115,.121,-.011],[1.696,.11,.115,-.01],[1.736,.087,.089,-.012],[1.754,.043,.044,-.009],[1.757,.016,.018,-.01]],
      fine ? 20 : 8, white, { shape: (p,k,s,c,j) => {
        const rise = Math.min(1, Math.max(0, (c - .19) * 1.95));
        p[k+1] += rise * ([.136,.098,.039,.017,0,0,0][j] + (j < 4 ? s * .008 : 0));
        p[k+2] += fz * .65;
        if (j === 0 && c < .1) p[k+1] -= .015 * c;
        tuck(p,k);
      }, open: 'bottom' });
    if (loose || wrapped) loft(b, [[hat === 'long' ? 1.352 : 1.49,.105,.05,-.064],[1.572,.122,.079,-.054],[1.666,.109,.09,-.021]], fine ? 16 : 7, white, { folds: 6, flare: .05 });
    if (hat === 'bun' || w && hat === 'none') b.sph(.071, 0, 1.704, -.104, white, { seg: fine ? 10 : 6, sy: .92, sz: .93 });
    if (bare && fine) {
      // Swept forelock, with a part above the right eyebrow.
      b.sph(.057, -.026, 1.699, .076, white, { sx: 1.34, sy: .52, sz: .63, seg: 11, rz: .29, ry: -.28 });
      b.sph(.046, .069, 1.695, .058, '#eee3d7', { sx: 1.02, sy: .54, sz: .75, seg: 9, rz: -.49, ry: .6 });
      both(s => b.sph(.036, s*.094,1.65,.039,white,{sx:.47,sy:1.26,sz:.76,seg:7,rx:.24}));
    }
  });
  if (fine && w && !wrapped && !['helmet','hard','cap','cranial'].includes(hat)) P(1,4,()=>both(s =>
    b.sph(.008, s * .1, 1.579, .013, ivory, { seg: 6, metal: .26 })));
}

// Tailored fronts follow the chest in both axes. Layer offsets are measured from
// the same profile to keep the collar, waistcoat, lapels and trim in order.
export function jacket(b, P, hat, extra, { w, sk, robe, tun, kilt, fine, beast }) {
  const tailored = ['shirt','brass','beard','epaul'].includes(extra);
  const waist = w ? .122 : .166, shoulder = w ? .168 : .198;
  const rows = w ? [[.907,.15,.111,-.009],[.991,.158,.119,-.007],[1.113,waist,.088],
    [1.209,.135,.099,.003],[1.303,.158,.121,.011],[1.363,.162,.116,.007],
    [1.41,shoulder,.094],[1.443,.132,.079],[1.472,.064,.061]]
    : [[.893,.173,.129,-.004],[.975,.171,.124,-.006],[1.081,waist,.115],
      [1.191,.169,.116,.004],[1.31,.191,.126,.005],[1.383,.202,.123,.002],
      [1.418,shoulder+.004,.11],[1.455,.151,.093],[1.485,.064,.064]];
  const profile = fine ? rows : [rows[0],rows[2],rows[4],rows[6],rows[8]];
  const depth = (x,y) => front(profile,x,y);
  const layer = (d, col, rows, n = 2) => inset(b, rows, col, (x,y) => depth(x,y) + d, n);
  P(0, kilt ? 2 : 0, () => {
    loft(b, profile, fine ? 16 : 9);
    if (!kilt && fine) loft(b, [[1.432,.087,.085],[1.462,.083,.081],[1.482,.071,.07]], 12, '#e8e2d9', { open: true });
  });
  if (beast) return;
  if (extra === 'collarg') P(0,4,()=>{
    const n=fine?20:10;
    loft(b,[[1.31,.195,.143],[1.353,.202,.148],[1.439,.169,.128],[1.485,.084,.085]],n,brass,{metal:.64});
    loft(b,[[1.331,.202,.149],[1.345,.207,.153]],n,'#2d7792',{open:true});
    loft(b,[[1.374,.199,.147],[1.392,.193,.144]],n,'#8e3435',{open:true});
  });
  if (kilt) {
    P(0,4,()=>{
      const n=fine?16:9;
      loft(b,[[.876,.183,.148],[.976,.181,.14]],n,'#2d7792',{open:true});
      loft(b,[[.931,.184,.149],[.969,.183,.146]],n,brass,{metal:.61,open:true});
      b.rod(.038,.016,0,.933,.148,'z',brass,{metal:.61,seg:n});
      if(fine)b.rod(.024,.012,0,.933,.158,'z','#38acb1',{metal:.48,seg:10});
    });
    return;
  }
  if (tailored) {
    P(0, 4, () => {
      layer(.006, ivory, [[1.167,-.009,.009],[1.31,-.042,.042],[1.383,-.057,.057],[1.418,-.061,.061],[1.455,-.048,.048]],4);
      layer(.01, extra === 'shirt' ? '#723139' : ink, [[1.173,-.006,.006],[1.211,-.018,.018],[1.31,-.014,.014],[1.38,-.01,.01],[1.407,-.021,.021],[1.42,-.01,.01]]);
      both(s => layer(.015, '#fffdf5', [[1.36,s*.04,s*.043],[1.412,s*.009,s*.071],[1.455,s*.038,s*.05]]));
    });
    P(0, 0, () => both(s => {
      layer(.014, new Color(1.37,1.38,1.4), [[1.159,s*.002,s*.006],[1.223,s*.025,s*.065],[1.31,s*.046,s*.103],
        [1.36,s*.06,s*.134],[1.37,s*.061,s*.097],[1.385,s*.057,s*.127],[1.42,s*.055,s*.099],[1.458,s*.049,s*.063]]);
      if (fine) {
        layer(.016, '#bdb7b0', [[1.174,s*.007,s*.011],[1.31,s*.044,s*.049],[1.375,s*.066,s*.072]],1);
        layer(.008, '#d7d4cb', [[1.026,s*.057,s*.127],[1.043,s*.057,s*.132],[1.05,s*.058,s*.132]]);
      }
    }));
    P(0,4,()=>{
      const brassCoat = extra !== 'shirt';
      const studs = brassCoat ? [-.055,.055] : [0];
      for (const x of studs) for (let i=0; i<(brassCoat?4:3); i++) {
        const y=.982+i*.085;
        b.rod(.009,.009,x,y,depth(x,y)+.006,'z',brassCoat ? brass : '#211b1b',{metal:.48,seg:fine?7:4});
      }
      if (!fine) return;
      if (brassCoat) {
        for(let i=0;i<3;i++) layer(.013, ['#ab2c2a','#e8d196','#245b7e'][i],[[1.302,-.146+i*.018,-.13+i*.018],[1.327,-.146+i*.018,-.13+i*.018]],1);
        both(s => {
          b.sph(.043,s*.16,1.449,0,'#262633',{sx:1.04,sy:.24,sz:.87,seg:7});
          b.sph(.013,s*.129,1.463,.004,brass,{metal:.75,sy:.51,seg:5});
        });
      } else layer(.012,ivory,[[1.299,-.146,-.088],[1.317,-.123,-.119]],2);
    });
  } else if (extra === 'apron' || extra === 'apron2') {
    const apron = extra === 'apron' ? '#fffcef' : '#ddcab2';
    P(0,4,()=>{
      if (extra === 'apron') {
        layer(.016,apron,[[.922,-.119,.119],[.96,-.12,.12],[1.025,-.111,.111],[1.113,-.103,.103],[1.232,-.091,.091],[1.306,-.095,.095],[1.351,-.089,.089]],6);
        both(s => layer(.018,apron,[[1.32,s*.054,s*.088],[1.363,s*.065,s*.091],[1.41,s*.067,s*.095],[1.453,s*.057,s*.085]]));
      }
      const y=w?1.115:1.026;
      loft(b,[[y-.022,waist+.008,w ? .103 : .13],[y+.021,waist+.008,w ? .1 : .126]],fine?16:9,apron,{open:true});
    });
  } else if (extra === 'collar') {
    P(0,4,()=>{
      b.box(.252,.186,.018,0,1.229,-.119,'#233c70');
      both(s => {
        layer(.009,'#273b6b',[[1.235,s*.004,s*.019],[1.31,s*.033,s*.079],[1.383,s*.055,s*.119],[1.446,s*.064,s*.12]]);
        layer(.013,ivory,[[1.239,s*.008,s*.011],[1.31,s*.066,s*.071],[1.383,s*.101,s*.106],[1.446,s*.105,s*.11]],1);
      });
      layer(.014,ink,[[1.152,-.019,.013],[1.221,-.018,.018],[1.264,-.023,.024]]);
    });
  } else if (['belt','xbelt','hivis','pack','sash','cross'].includes(extra)) {
    const jacketTape = extra === 'hivis';
    const metal = extra === 'belt' || extra === 'pack';
    const stripe = extra === 'sash';
    const red = extra === 'cross';
    P(0,stripe?1:4,()=>{
      if(red) {
        layer(.011,'#c1332b',[[1.106,-.024,.024],[1.23,-.024,.024],[1.303,-.024,.024],[1.369,-.024,.024]]);
        layer(.014,'#c1332b',[[1.211,-.094,.094],[1.266,-.094,.094]],5);
        return;
      }
      if(jacketTape)for(const y of [1.01,1.14])
        loft(b,[[y,.183,.137],[y+.033,.184,.138]],fine?16:9,'#eff0cc',{open:true,metal:.14});
      for (const sign of stripe ? [1] : [-1,1]) {
        const half=stripe ? .052 : .021;
        const rows=[.958,1.036,1.14,1.209,1.31,1.383,1.418,1.448].map(y=>{
          const x=sign*(metal||jacketTape ? .091 : (y-1.21)*.42);
          return [y,x-half,x+half];
        });
        layer(.013, stripe?white:jacketTape?'#f4f4d0':metal?'#513e32':ivory, rows);
        if(metal&&fine)b.box(.049,.021,.013,sign*.091,1.206,depth(.091,1.21)+.012,brass,{metal:.6});
      }
    });
  } else if (extra === 'vest') {
    P(0,3,()=>loft(b,[[.961,.187,.134],[1.117,.181,.137],[1.34,.212,.159],[1.407,.209,.128]],fine?16:9));
    P(0,4,()=>layer(.04,ink,[[.971,-.008,.008],[1.119,-.008,.008],[1.321,-.008,.008],[1.406,-.008,.008]]));
  } else if (extra === 'plate' || extra === 'mail') {
    const plate=extra==='plate', n=fine?16:9;
    P(0,4,()=>{
      loft(b,[[.935,.188,.139],[1.032,.191,.144],[1.251,.202,.16],[1.392,.223,.149],[1.43,.197,.121]],n,plate?'#afb8c1':'#879198',{metal:plate ? .77 : .52});
      if(plate)both(s=>b.sph(.085,s*.2,1.4,0,'#bcc2c4',{sy:.83,seg:fine?10:6,metal:.8}));
      loft(b,[[.939,.198,.148],[.979,.198,.151]],n,'#49302a',{open:true});
      b.box(.053,.038,.014,0,.939,.157,brass,{metal:.72});
    });
    if(!plate)P(0,0,()=>{
      inset(b,[[.966,-.085,.085],[1.04,-.085,.085],[1.252,-.085,.085],[1.39,-.085,.085]],white,(x,y)=>.151+.019*Math.sin((y-.944)*5.5)-x*x*1.6,4);
    });
  } else if (!extra && !robe && !tun) {
    P(0, 0, () => {
      both(s => layer(.009,'#e7e2db',[[1.373,s*.032,s*.036],[1.41,s*.008,s*.079],[1.456,s*.047,s*.074]]));
      layer(.005, '#e7e1d6', [[1.233,-.016,.016],[1.31,-.016,.016],[1.379,-.016,.016],[1.422,-.01,.01]]);
    });
    if (fine) P(0,4,()=>{
      for(let i=0;i<3;i++){const y=1.255+i*.054;b.rod(.007,.005,0,y,depth(0,y)+.007,'z',ivory,{seg:6,metal:.14});}
      if(w&&!sk){
        both(s=>b.bar([s*.059,1.476,.047],[0,1.438,.097],.003,brass,{seg:5,metal:.65}));
        b.sph(.012,0,1.438,.096,ivory,{seg:6,metal:.25,sy:1.17});
      }
    });
  }
  if (w && !extra) P(0,3,()=>loft(b,[[1.094,.132,.099],[1.11,.132,.099],[1.13,.13,.098]],fine?16:9,white,{open:true}));
  if (!w && !robe && !tun && !tailored && !['plate','mail','apron','santa','collar'].includes(extra)) P(0,4,()=>{
    loft(b,[[.94,.181,.138,-.006],[.98,.181,.138,-.006]],fine?14:8,'#46332a',{open:true});
    b.box(.046,.032,.011,0,.945,.135,brass,{metal:.65});
  });
}

export function sleeves(b, P, hat, extra, { w, kilt, fine, beast, grip, tool }) {
  const x = w ? .175 : .215, short = kilt || extra === 'bare' || extra === 'bather', bare = kilt ? 2 : 0;
  const rig = hat === 'bot', n = fine ? 9 : 6;
  both(s => {
    const upper=s<0?2:3, lower=s<0?10:11, offset=s*x;
    const held = (grip && grip!==29 || tool === 'spoon') && (s>0 || [1,2,3,7,9,10,12,13,17,18,19,20,23,25,26,27].includes(grip));
    const arm = (rows, col=white) => loft(b,rows.map(([y,r,d=r,z=0,dx=0])=>[y,r,d,z,offset+s*dx]),n,col);
    P(upper,bare,()=>arm(fine ? [[1.112,.033,.039],[1.146,.047,.05],[1.177,.052,.054,.001],[1.21,.049,.052],[1.301,.056,.059,.002,-.002],[1.373,.066,.071,0,-.01],[1.416,.062,.064,0,-.018],[1.447,.04,.043,0,-.021],[1.453,.015,.022,0,-.027]]
      : [[1.113,.04],[1.216,.054],[1.383,.067,.067,0,-.01],[1.446,.04,.044,0,-.018]]));
    P(lower,short?2:0,()=>arm(fine ? [[.896,.038],[.911,.043],[.942,.042],[.962,.04],[1.019,.044,.047],[1.072,.048,.052],[1.128,.048,.05],[1.155,.044],[1.18,.023]]
      : [[.897,.037],[1.062,.048],[1.151,.048]]));
    if (!short && fine && !beast) {
      P(lower,4,()=>{
        arm([[.88,.038],[.9,.04]],extra==='shirt'||extra==='brass'||extra==='beard'?ivory:'#ded6c8');
        if (hat==='peak' && (extra==='brass'||extra==='beard')) for(let i=0;i<(extra==='brass'?2:3);i++) {
          const y=.937+i*.024;
          arm([[y,.045],[y+.011,.045]],brass);
        }
        if (extra==='shirt') b.sph(.006,offset+s*.038,.891,.003,brass,{metal:.75,seg:5});
      });
      P(lower,0,()=>arm([[.9,.045],[.944,.044]],'#e4dfdb'));
    }
    const skin = rig ? 4 : beast ? 3 : 2;
    P(lower,skin,()=>{
      const col = rig ? '#747a86' : white;
      if (!fine || beast) {
        arm([[.788,.018,.019,.008,-.01],[.822,.034,.045],[.865,.034,.038],[.908,.029]],col);
        return;
      }
      arm([[.817,.015,.031,0,-.004],[.831,.022,.04],[.857,.024,.038],[.884,.023,.028],[.908,.031]],col);
      for(let i=0;i<4;i++) {
        const z=-.027+i*.018, length=[.042,.056,.062,.054][i], y=.831;
        const half=held ? .36 : .59, end=held ? .44 : 1;
        const finger = [[y-length*end-.003,.004,.005,z+.009,x-(held ? .041 : .019)],
          [y-length*end,.008,.008,z+.008,x-(held ? .037 : .017)],
          [y-length*half,.009,.009,z+.004,x-(held ? .019 : .008)],[y,.009,.009,z,x]];
        loft(b,finger.map(([y,r,d,z,x])=>[y,r,d,z,s*x]),5);
      }
      loft(b,[[.816,.006,.007,.048,s*(x-.027)],[.822,.01,.011,.05,s*(x-.022)],[.838,.012,.014,.043,s*(x-.009)],[.862,.015,.018,.021,offset]],6);
    });
  });
}

function shoe(b,P,x,part,fine,slim){
  const half=slim ? .047 : .054, n=fine?12:6;
  P(part,4,()=>{
    if(fine){
      loft(b,[[.002,half,.122,.041,x],[.016,half+.003,.124,.041,x]],n,'#2c201c');
      loft(b,[[.013,half,.121,.041,x],[.035,half,.122,.041,x],[.055,half-.003,.115,.039,x],[.066,half-.006,.087,.017,x],[.091,half-.011,.055,.002,x],[.12,half-.014,.045,0,x]],n,'#241e22');
      if(!slim) {
        for(let i=0;i<3;i++)b.bar([x-.024,.063+i*.007,.098-i*.012],[x+.024,.063+i*.007,.098-i*.012],.0024,'#a1937d',{seg:3});
      }
    } else loft(b,[[0,half,.12,.038,x],[.05,half,.114,.036,x],[.084,half-.012,.062,.003,x]],n,'#271f1e');
  });
}

export function legs(b, P, extra, { w, sk, robe, tun, kilt, fine }) {
  const full=(w&&!sk)||robe, apron=extra==='apron'||extra==='apron2';
  const apronCol=extra==='apron'?ivory:'#e4d7ba';
  if(full||sk||tun||kilt){
    const y=full ? .48 : sk ? .44 : tun ? .6 : .56, width=sk ? .224 : full ? .205 : .222, depth=width*(w ? .94 : .91);
    const n=fine?36:10, pleat=fine?{folds:9,flare:.043}:{};
    const lower=[[.043,.255,w ? .234 : .212],[.077,.257,w ? .235 : .214],[.284,.228,w ? .21 : .193],[.48,width,depth]];
    const upper=[[y,width,depth],[y+.05,width-.004,depth-.006],[.788,.186,.157],[.891,.175,.137],[.965,.159,.119]];
    P(8,sk?1:0,()=>loft(b,fine?upper:[upper[0],upper[2],upper[4]],n,white,pleat));
    if(full)P(9,0,()=>loft(b,fine?lower:[lower[0],lower[3]],n,white,pleat));
    if(tun && extra==='mail')P(8,4,()=>loft(b,[[.789,.2,.17],[.885,.191,.148],[.946,.184,.145]],fine?14:9,'#88949b',{metal:.5}));
    if(fine)P(full?9:8,robe||tun?1:3,()=>{
      const [y,x,z] = (full?lower:upper)[0];
      loft(b,[[y+.009,x+.003,z+.003],[y+.026,x+.004,z+.004]],n,white,{...pleat,open:true});
    });
    if(apron) {
      const cloth = (part,rows) => P(part,4,()=>{
        const frontRows=rows.map(([y,w])=>[y,-w*.72,w*.72]);
        inset(b,frontRows,apronCol,(x,y)=>front(rows,x,y)+.022,fine?9:5);
      });
      cloth(8,upper);
      if(full)cloth(9,[[.166,.251,.225],...lower.slice(2)]);
    }
  }
  both(s=>{
    const x=s*.083, thigh=s<0?4:5, calf=s<0?6:7, foot=s<0?15:16;
    const skin=sk||kilt||extra==='bather', cloth=skin?2:1, n=fine?9:6;
    if(full) {
      P(9,4,()=>loft(b,[[0,.047,.102,.107,x],[.047,.048,.098,.107,x],[.069,.037,.068,.084,x]],fine?9:5,'#342b27'));
      return;
    }
    if(!sk){
      P(thigh,cloth,()=>{
        const top = tun || kilt ? .699 : .942;
        const rows=[[.442,.055,.063,.003,x],[.478,.069,.076,.003,x],[.531,.068,.079,.003,x],[.559,.071,.078,.002,x],
          [tun||kilt ? .649 : .718,tun||kilt ? .062 : .081,tun||kilt ? .07 : .099,0,x],[top,tun||kilt ? .058 : .075,.073,-.004,x]];
        loft(b,fine?rows:[rows[0],rows[2],rows[5]],n);
      });
      if(extra==='bather')P(thigh,0,()=>loft(b,[[.555,.074,.082,0,x],[.737,.084,.103,0,x],[.926,.08,.096,0,x]],n));
      if(apron)P(thigh,4,()=>{
        inset(b,[[.492,x-.082,x+.082],[.712,x-.083,x+.083],[.96,x-.084,x+.084]],apronCol,(u,y)=>.087+(y-.5)*.084);
      });
    }
    P(calf,cloth,()=>{
      const rows=skin?[[.054,.031,.04,0,x],[.128,.035,.041,-.001,x],[.284,.048,.056,-.009,x],[.343,.052,.06,-.008,x],[.429,.047,.052,0,x],[.495,.056,.064,.006,x]]
        :[[.065,.055,.065,0,x],[.081,.061,.063,.001,x],[.112,.056,.061,0,x],[.29,.061,.07,-.005,x],[.399,.063,.073,-.003,x],[.461,.069,.078,.001,x],[.497,.065,.073,0,x],[.519,.046,.054,.004,x]];
      loft(b,fine?rows:[rows[0],rows[3],rows[rows.length-1]],n);
      if(fine&&!skin)loft(b,[[.071,.058,.068,0,x],[.09,.062,.068,0,x]],n,'#dad8d3',{open:true});
    });
    if(extra==='bather')P(foot,2,()=>loft(b,[[.006,.043,.108,.042,x],[.05,.049,.107,.04,x],[.104,.032,.043,0,x]],n));
    else shoe(b,P,x,foot,fine,skin);
  });
}

// Distinctive outlines and colour blocking remain readable even when the head
// is only a few pixels high. All the moving pieces use the regular joint IDs.
export function silhouette(b, body, hat, beast) {
  const full = body === 'robe'||body === 'woman', slim=body==='woman'||body==='dress';
  const skirt=body==='dress', short=body==='kilt'||body==='tunic', bare=body==='kilt';
  const P=(id,slot)=>{b.extra=[id,slot];};
  const hair=['none','bun','bob','long',''].includes(hat), wide=hat==='wide'||hat==='conical';
  if(beast) {
    P(1,3);
    const r=hat==='cell' ? .32 : hat==='bot' ? .19 : .224;
    loft(b,[[1.49,.126,.112],[1.676,r,.21],[1.848,.14,.12]],6);
    if(['fox','cat','owl','drake','bear','frog'].includes(hat))both(s=>
      loft(b,[[1.774,.081,.074,0,s*.14],[1.968,.018,.02,0,s*.154]],4));
    if(hat==='bee'||hat==='ant'){
      P(13,0);loft(b,[[.8,.11,.14,-.38],[1,.25,.345,-.4],[1.15,.146,.149,-.34]],5);
      if(hat==='bee'){P(18,4);both(s=>b.box(.46,.036,.19,s*.246,1.31,-.23,'#d7eaf3',{rz:s*.35}));}
    }
    P(1,4);both(s=>b.box(.042,.044,.032,s*.073,1.674,.185,ink));
  } else {
    P(1,2);
    loft(b,[[1.482,.059,.069,.015],[1.616,.1,.103],[1.696,.094,.1]],5);
    P(1,hair?5:3);
    const high=hat==='top'||hat==='toque'||hat==='crown'||hat==='elf'||hat==='cone';
    loft(b,[[1.66,.111,.117,-.012],[high?1.846:1.75,hair ? .073 : .109,hair ? .074 : .11,-.013]],6);
    if(wide||hat==='peak'||hat==='helmet'||hat==='hard'||hat==='cone'||hat==='top'||hat==='cap') {
      const r=wide ? .236 : .15;
      loft(b,[[1.673,r,r],[1.697,hat==='conical' ? .065 : r,r]],6);
    }
    if(hat==='bob'||hat==='long') b.box(.176,hat==='long' ? .307 : .17,.083,0,hat==='long'?1.358:1.501,-.079,white);
  }
  P(0,bare?2:0);
  loft(b,[[.91,.158,.121],[1.356,slim ? .169 : .201,.122],[1.465,.114,.072]],6);
  if(short||skirt||full){
    P(8,skirt?1:0);loft(b,[[short ? .59 : .48,skirt ? .218 : .202,.18],[.953,.164,.124]],6);
    if(full){P(9,0);loft(b,[[.024,.25,.236],[.48,.202,.18]],6);}
  }
  both(s=>{
    const x=s*(slim ? .177 : .208);
    P(s<0?2:3,bare?2:0);loft(b,[[1.12,.047,.05,0,x],[1.426,.061,.061,0,x]],4);
    P(s<0?10:11,bare?2:0);loft(b,[[.815,.037,.04,0,x],[1.164,.053,.054,0,x]],4);
    if(!full) {
      const z=s*.084;
      if(!skirt){P(s<0?4:5,bare?2:1);loft(b,[[.45,.068,.078,0,z],[.937,.083,.086,0,z]],4);}
      P(s<0?6:7,skirt||bare?2:1);loft(b,[[.013,.051,.07,.021,z],[.512,.068,.08,0,z]],4);
    }
  });
  return b.geo();
}

export function headwear(b, P, hat, extra, fine) {
  if(extra==='beard'){
    P(1,4,()=>{
      loft(b,[[1.471,.026,.031,.067],[1.494,.052,.054,.062],[1.533,.076,.06,.062],
        [1.555,.079,.046,.069],[1.564,.06,.037,.072]],fine?18:8,'#e7ded2',{folds:6,flare:.034});
      both(s=>{
        loft(b,[[1.507,.026,.025,.071,s*.044],[1.544,.029,.028,.067,s*.061],
          [1.579,.022,.02,.049,s*.083],[1.606,.012,.014,.025,s*.099]],fine?9:5,'#e4ded5');
        b.sph(.025,s*.027,1.564,.116,ivory,{sx:1.28,sy:.51,sz:.59,rz:-s*.24,seg:fine?9:6});
      });
    });
  }
  if(hat==='wide'){
    P(1,4,()=>{
      loft(b,[[1.732,.143,.143,-.01],[1.756,.139,.139,-.01]],fine?20:10,'#75354a',{open:true});
      const petals=fine?8:4;
      for(let i=0;i<petals;i++){
        const a=i / petals * Math.PI * 2;
        b.sph(.031,.084+.027*Math.sin(a),1.767+.026*Math.cos(a),.118,'#bb4355',{sx:.6,sz:.58,rz:-a,seg:5});
      }
      b.sph(.019,.084,1.767,.135,'#f1bb62',{seg:6,metal:.34});
      if(fine){
        b.sph(.076,-.131,1.788,.047,'#efe0b3',{sx:.31,sz:.23,rz:.7,seg:9});
        b.sph(.052,-.099,1.772,.05,'#b78356',{sx:.34,sz:.22,rz:.21,seg:8});
      }
    });
  }
  if(hat==='peak' || hat==='cap' || hat==='flat') {
    P(1,hat==='peak'?4:3,()=>b.sph(.092,0,1.681,.098,hat==='peak'?'#171a21':white,{sy:.092,sz:.77,seg:fine?12:6,rx:.12}));
    if(hat==='peak')P(1,4,()=>{
      loft(b,[[1.676,.115,.115],[1.7,.117,.117]],fine?18:8,'#181928',{open:true});
      loft(b,[[1.697,.12,.12],[1.704,.121,.121]],fine?18:8,brass,{metal:.52,open:true});
      b.rod(.021,.012,0,1.727,.127,'z',brass,{metal:.54,seg:fine?12:6});
      if(fine){
        b.rod(.014,.007,0,1.727,.135,'z','#223047',{seg:10});
        b.box(.005,.023,.005,0,1.716,.14,brass,{metal:.7});
        b.box(.017,.004,.005,0,1.73,.14,brass,{metal:.7});
      }
    });
  }
  if (hat==='sailor')P(1,4,()=>{
    loft(b,[[1.674,.114,.114],[1.694,.114,.114]],fine?18:8,'#23304c',{open:true});
    if (fine) b.box(.061,.007,.004,0,1.682,.114,brass,{metal:.42});
  });
  if(hat==='cone'){
    P(1,3,()=>{
      b.cyl(.224,.237,.018,0,1.681,0,white,{seg:fine?16:10});
      loft(b,[[1.689,.126],[1.87,.071,.074,.002,-.008],[1.991,.035,.04,-.02,-.042],[2.043,.005,.006,-.074,-.105]],fine?14:8);
    });
    P(1,4,()=>b.cyl(.114,.129,.043,0,1.703,0,'#6d3339',{seg:fine?15:9}));
  }
  if(hat==='toque'&&fine)P(1,3,()=>loft(b,[[1.724,.102],[1.777,.124],[1.845,.143],[1.886,.127],[1.899,.073]],32,white,{folds:8,flare:.062}));
  if((hat==='helmet'||hat==='hard')&&fine)P(1,3,()=>{
    b.sph(.136,0,1.667,0,white,{seg:13,half:1,sx:.157,sy:1.026,sz:1.04});
    both(s=>b.sph(.133,s*.052,1.669,.008,white,{seg:11,half:1,sx:.078,sy:.923}));
  });
}

export function creature(b,P,hat,fine){
  const n=fine?14:7;
  if(hat==='bot'){
    P(1,4,()=>both(s=>{
      b.rod(.035,.022,s*.179,1.659,.025,'x','#c5af76',{metal:.81,seg:n});
      b.sph(.017,s*.06,1.67,.184,'#dafbff',{glow:1.67,sz:.7,seg:6});
    }));
    P(0,4,()=>{
      loft(b,[[.922,.153,.12],[.954,.189,.147],[1.18,.19,.132],[1.36,.213,.147],[1.414,.198,.126],[1.444,.138,.101]],n,'#7997a5',{metal:.53});
      both(s=>{
        b.sph(.063,s*.212,1.398,0,'#556773',{seg:fine?10:6,metal:.63});
        b.box(.025,.121,.014,s*.147,1.108,.104,'#bb9b51',{metal:.8});
      });
      if(fine)for(let i=0;i<4;i++) b.box(.115,.008,.012,0,1.25+i*.025,.145,'#293948');
    });
    return;
  }
  if(hat==='bee'||hat==='ant'){
    P(0,4,()=>{
      for(const y of [.991,1.166,1.342]){
        const r=y>1.3 ? .205 : .179;
        loft(b,[[y-.048,r-.003,.134],[y,r,.138],[y+.021,r-.002,.136]],n,'#43281b',{open:true});
      }
    });
    if(fine)P(1,4,()=>both(s=>b.sph(.021,s*.2,1.94,.298,'#331e15',{seg:6})));
    return;
  }
  if(hat==='cell'){
    P(1,4,()=>both(s=>b.sph(.022,s*.174,1.593,.144,'#ff746d',{sz:.58,seg:5})));
    return;
  }
  const feather=hat==='owl',fox=hat==='fox',cat=hat==='cat';
  P(0,0,()=>loft(b,[[.862,.114,.084],[.906,.17,.138],[1.002,.206,.168],[1.187,.201,.166],[1.358,.18,.142],[1.452,.122,.11]],n));
  P(0,4,()=>{
    b.sph(.137,0,1.14,.136,hat==='drake'?'#dfb255':hat==='frog'?'#c2d684':'#efdebf',{sy:1.66,sz:.43,seg:n});
    if(fine && (feather||hat==='drake'))for(let j=0;j<3;j++)for(let i=-1;i<=1;i++)
      b.sph(.035,i*.066,1.069+j*.066-.01*Math.abs(i),.191-.009*Math.abs(i),feather?'#c39d64':'#ecc675',{sy:1.25,sz:.3,seg:6});
  });
  if(fox||cat){
    P(1,4,()=>both(s=>{
      loft(b,[[1.819,.05,.024,.044,s*.119],[1.856,.046,.018,.052,s*.126],[fox?2.013:1.954,.008,.009,.019,s*.145]],fine?8:5,fox?'#63352d':'#d28a80');
      b.sph(.075,s*.056,1.609,fox ? .238 : .172,'#f8e6bf',{seg:fine?9:5,sx:1.07,sy:.72,sz:fox ? .93 : .54});
      if(fine)b.sph(.051,s*.13,1.594,.131,fox?'#f4d0a2':'#ecd1ac',{seg:7,sx:1.13,sy:.8,sz:.55});
    }));
  }
  if(feather||hat==='frog'||hat==='bear'||hat==='drake')P(1,4,()=>both(s=>{
    const [x,y,z]=feather?[.09,1.68,.255]:hat==='frog'?[.13,1.82,.16]:hat==='bear'?[.09,1.75,.215]:[.1,1.75,.182];
    b.sph(.008,s*x+.006,y+.009,z+.024,white,{seg:4,glow:.26});
    if(hat==='bear')b.sph(.061,s*.18,1.88,.063,'#b3775a',{seg:7,sz:.57});
  }));
}
