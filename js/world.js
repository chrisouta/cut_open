// The world around a model: the stand it is shown on, the sky, and for ships a block of sea.
// Every model uses the same stand, with the same metre scale running along its front edge.
import * as THREE from 'three';
import { U, GLSL_COMMON, sheer, rr, rnd, M } from './core.js';
import { T, now } from './lang.js';
// w.space: 1 = a planet's limb below; [x, y, z, r] = a planet of angular radius r in that direction
let SP = [-.18, -1, -.62, 1.02];

export const E = { uSeaF: { value: 3.4 }, uNight: { value: 0 }, uSun: { value: new THREE.Vector3(.35, .62, .7).normalize() } };
const uni = o => ({ ...U, ...E, ...o }), f2 = v => v.toFixed(2);
const NOISE = /* glsl */`
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float hi(vec2 p){uvec2 q=uvec2(ivec2(p))*uvec2(1597334673u,3812015801u);return float((q.x^q.y)*1597334673u)/4294967295.;}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hi(i),hi(i+vec2(1,0)),f.x),mix(hi(i+vec2(0,1)),hi(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.;a*=.5;}return s;}
float fbr(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.62,1.21,-1.21,1.62)*p+17.3;a*=.5;}return s;}
float wave(vec2 p){float t=uTime;return .16*sin(p.x*.21+p.y*.13+t*.9)+.11*sin(p.x*.13-p.y*.31+t*1.2)+.07*sin(p.x*.47+p.y*.4+t*1.7);}
`;

// w: { x (half length of the block), z (back), y (underside), draft + bow + stern for ships,
//      h (stand height), scale: {from, len, dir, step}, plate, smoke, gulls, flags }
export function buildWorld(scene, w) {
  const X = w.x, Z = w.z, y0 = w.y, DIR = f2(w.face || 1), h = w.h ?? 4.6, walls = [], labels = []; let retell = () => { };
  SP = Array.isArray(w.space) ? w.space : [-.18, -1, -.62, 1.02]; sky(scene); stand(scene);
  if (w.draft) sea(scene);
  if (w.smoke) smoke(scene, w.smoke, DIR);
  if (w.gulls) gulls(scene, w.gulls);
  for (const [x, y, fw, fh, draw, z = 0] of w.flags || []) flag(scene, x, y, fw, fh, draw, z, DIR);

  function sky(scene) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: uni({}),
      vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
      fragmentShader: `${GLSL_COMMON}${NOISE} uniform float uNight;varying vec3 d;
      void main(){vec3 n=normalize(d);float h=n.y;
        vec3 day=mix(vec3(1.10,.80,.46),vec3(.30,.62,.68),smoothstep(-.01,.15,h));day=mix(day,vec3(.04,.25,.38),smoothstep(.10,.55,h));day=mix(day,vec3(.055,.23,.27),smoothstep(.0,-.20,h));day=mix(day,vec3(.02,.09,.12),smoothstep(-.16,-.6,h));
        vec2 c=n.xz/(abs(h)+.18);float cl=smoothstep(.42,.70,fbm(c*vec2(.55,1.7)+vec2(uTime*.006,3.)))*smoothstep(.015,.14,h);day=mix(day,vec3(1.05,.93,.76),cl*.75);
        vec3 ni=mix(vec3(.016,.042,.060),vec3(.002,.006,.016),smoothstep(-.02,.32,h));ni=mix(ni,vec3(.004,.012,.018),smoothstep(0.,-.22,h));
        vec2 sp=vec2(atan(n.z,n.x)*90.,asin(clamp(n.y,-1.,1.))*110.);vec2 id=floor(sp);float r=hh(id);vec2 f=fract(sp)-.5-(vec2(hh(id+7.),hh(id+13.))-.5)*.7;
        ni+=step(.93,r)*smoothstep(.10,.0,length(f))*(.35+1.4*hh(id+3.))*smoothstep(-.02,.2,h)*(.75+.25*sin(uTime*2.+r*90.));
        ${w.space ? `vec3 sk=vec3(.004,.006,.014)+vec3(.05,.03,.09)*smoothstep(.45,.9,fbm(n.xy*2.6+n.z))*.6;sk+=step(.90,r)*smoothstep(.13,.0,length(f))*(.5+1.6*hh(id+3.));vec3 ec=normalize(vec3(${SP.slice(0, 3).map(v => v.toFixed(3)).join(',')}));float ea=acos(clamp(dot(n,ec),-1.,1.)),er=${SP[3].toFixed(3)};if(ea<er){vec3 ta=normalize(cross(vec3(.18,1.,.1),ec)),tb=cross(ec,ta);float R=sin(er),dc=dot(n,ec),ht=dc-sqrt(max(0.,R*R-1.+dc*dc));vec3 P=(n*ht-ec)/R;float up=-dot(P,ec);vec2 g2=vec2(dot(P,ta),dot(P,tb))*(1.+.35*(1.-up));vec2 g0=g2;g2=g2*${SP[3] > .3 ? '4.2+vec2(1.3,.4)' : '1.'};vec2 w1=vec2(fbr(g2*2.1+3.7),fbr(g2*2.1+11.2))-.5;float hl=fbr(g2*2.6+w1*1.5+5.3)*.72+fbr(g2*11.+w1*3.)*.28,ld=smoothstep(.485,.515,hl),lat=abs(g0.y+.12);vec3 sea=mix(vec3(.015,.10,.27),vec3(.04,.38,.52),smoothstep(.40,.49,hl));float dry=fbr(g2*5.+2.),mt=smoothstep(.56,.70,fbr(g2*19.+w1*5.));vec3 gd=mix(vec3(.10,.27,.10),vec3(.55,.43,.25),smoothstep(.40,.62,dry));gd=mix(gd,vec3(.40,.35,.30),mt*.7);gd=mix(gd,vec3(.90,.93,.96),smoothstep(.78,.94,lat+dry*.18));vec3 g=mix(sea,gd,ld);vec2 w2=vec2(fbr(g2*1.7+uTime*.0015),fbr(g2*1.7+7.7))-.5;float cs=fbr(g2*vec2(3.4,4.6)+w2*3.4+vec2(uTime*.002,0.)),cd=smoothstep(.47,.72,cs*.75+fbr(g2*17.+w2*6.)*.25);vec2 cy=(g0-vec2(${SP[3] > .3 ? '.10,.62' : '-.30,.24'}))*${SP[3] > .3 ? '1.5' : '1.'};float cr=length(cy),sw=sin(atan(cy.y,cy.x)*2.+cr*46.-uTime*.02)*.5+.5;cd=max(cd,smoothstep(.17,.05,cr)*smoothstep(.006,.016,cr)*(.45+.55*sw));vec3 sn=normalize(vec3(.62,.5,.6));float lt=dot(P,sn),dl=smoothstep(-.16,.30,lt);g+=vec3(1.,.86,.62)*pow(max(0.,dot(reflect(-sn,P),-n)),22.)*(1.-ld)*.55;g=mix(g,vec3(.93,.96,.98),cd*.92);float ct=step(.80,hh(floor(g2*170.)))*ld*smoothstep(.44,.60,fbr(g2*9.+4.))*(1.-cd);g=g*(.05+1.05*dl)+vec3(1.,.72,.34)*ct*(1.-dl)*.9;sk=mix(g,vec3(.38,.68,1.)*(.15+.85*dl),.9*pow(1.-clamp(up,0.,1.),2.4));}else sk+=vec3(.25,.55,1.)*exp(-(ea-er)*26./er);day=sk;ni=sk*.5;` : ''}
        gl_FragColor=vec4(mix(day,ni,uNight),1.);}` }));
    m.renderOrder = -10; m.frustumCulled = false; scene.add(m);
  }

  // the stand, with a scale along its edge and a nameplate
  function stand(scene) {
    const { from, len, dir = -1, step = 20 } = w.scale, k = h / 4.6, yt = y0 - .02;
    const pl = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.ShaderMaterial({ uniforms: uni({}),
      vertexShader: `uniform float uSeaF;varying vec3 w,n;void main(){vec3 p=position+.5;p=vec3(mix(${f2(-X - 2 * k)},${f2(X + 2 * k)},p.x),mix(${f2(y0 - h)},${f2(yt)},p.y),mix(${f2(Z - 2 * k)},uSeaF+${f2(2 * k)},p.z));w=p;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform float uNight;varying vec3 w,n;void main(){vec3 c=vec3(.030,.034,.040)*(n.y>.5?2.6:n.z>.5?1.5:1.);
      if(n.z>.5){float x=(w.x-(${f2(from)}))*${f2(dir)};float v=(w.y-(${f2(yt)}))/${f2(k)};float on=step(-.01,x)*step(x,${f2(len + .1)});float f=fwidth(x);
        float t1=step(abs(fract(x/1.+.5)-.5),max(.06,f*.6))*step(-.55,v)*smoothstep(.45,.15,f);float t10=step(abs(fract(x/10.+.5)-.5)*10.,max(.09,f*.7))*step(-1.25,v);
        c=mix(c,vec3(.86,.84,.78),max(t1*.7,t10)*on*step(v,-.12));}
      gl_FragColor=vec4(mix(c,c*.45,uNight),1.);}` }));
    pl.frustumCulled = false; scene.add(pl);
    const plate = '400 72px "League Gothic", "Arial Narrow", sans-serif', num = '600 44px "Barlow Condensed", "Arial Narrow", sans-serif';
    for (let m = 0; m <= len + .5; m += step) labels.push(label(scene, m ? String(m) : '0 m', from + dir * m, y0 - 2.05 * k, 0, 1.5 * k, num));
    labels.dz = 2.04 * k; let np = null; const plateNow = () => { if (np) { scene.remove(np); np.geometry.dispose(); np.material.map.dispose(); np.material.dispose(); labels.splice(labels.indexOf(np), 1); } np = label(scene, T(w.plate), 0, y0 - 3.5 * k, 0, 1.75 * k, now() === 'en' ? plate : `600 58px "Noto Sans ${now() === 'ja' ? 'JP' : 'SC'}", "Hiragino Sans", "PingFang SC", "Yu Gothic", "Microsoft YaHei", sans-serif`); np.position.z = E.uSeaF.value + labels.dz; labels.push(np); };
    retell = () => { plateNow(); if (now() !== 'en') document.fonts?.load(`600 58px "Noto Sans ${now() === 'ja' ? 'JP' : 'SC'}"`, T(w.plate)).then(f => { if (f.length && np?.parent) plateNow(); }).catch(() => { }); }; retell();
  }

  function sea(scene) {
    const D = w.draft, bow = f2(w.bow), st = f2(w.stern), W = X * 2, sg = new THREE.PlaneGeometry(W, 140, 240, 100); sg.rotateX(-Math.PI / 2);
    const top = new THREE.Mesh(sg, new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: uni({}),
      vertexShader: `${GLSL_COMMON}${NOISE} uniform float uSeaF;varying vec3 w;
      void main(){vec3 p=position;float k=(p.z+70.)/140.;p.z=mix(${f2(Z)},uSeaF,k);p.y=${f2(D)}+wave(p.xz);w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `${GLSL_COMMON}${NOISE} uniform float uNight;uniform vec3 uSun;varying vec3 w;
      void main(){float hw=hullHB(w.x,${f2(D)});float az=abs(w.z);if(az<hw-.05)discard;float X=w.x*${DIR};
        vec2 q=vec2(X,w.z)+vec2(uTime*${w.still ? '.35' : '2.6'},0.);float e=.35;float d=length(cameraPosition-w);
        float a=fbm(q*.45)+.5*fbm(q*1.6+uTime*.3);float ax=fbm((q+vec2(e,0.))*.45)+.5*fbm((q+vec2(e,0.))*1.6+uTime*.3);float az2=fbm((q+vec2(0.,e))*.45)+.5*fbm((q+vec2(0.,e))*1.6+uTime*.3);
        float ks=mix(.62,.10,smoothstep(20.,320.,d));vec3 n=normalize(vec3((a-ax)/e*ks,1.,(a-az2)/e*ks));
        vec3 v=normalize(cameraPosition-w);float fr=min(.03+.97*pow(1.-max(dot(n,v),0.),5.),.62);
        vec3 deep=mix(vec3(.012,.115,.150),vec3(.004,.020,.032),uNight),sk=mix(vec3(.42,.66,.67),vec3(.014,.036,.052),uNight);
        vec3 c=mix(deep+vec3(.0,.05,.05)*(a-.5)*(1.-uNight*.8),sk,fr);
        c+=mix(vec3(1.5,1.3,1.),vec3(.12,.16,.2),uNight)*pow(max(dot(reflect(-uSun,n),v),0.),140.);
        // foam: bow wave, along the side, and the wake
        float gap=az-hw;float al=(${bow}-X);float bow=exp(-pow((gap-al*.17)/(1.0+al*.03),2.))*smoothstep(${bow}+1.,${bow}-8.,X)*exp(-al/75.);
        float side=exp(-gap*1.1)*step(${st},X)*step(X,${bow});float wk=smoothstep(${st}+10.,${st}-6.,X)*exp(-pow(w.z/(7.+(${st}+2.-X)*.12),2.)*1.4);
        float ft=fbm(vec2(X*.35+uTime*2.8,w.z*.9))*.65+fbm(vec2(X*1.3+uTime*5.,w.z*2.1))*.45;
        float fo=clamp((bow*${w.still ? '0.' : '1.1'}+side*${w.still ? '.3' : '.75'}+wk*${w.still ? '0.' : '1.0'})*1.5-(1.-ft)*1.05,0.,1.)+smoothstep(.80,.92,fbm(q*.16)+.25*ft)*.14;
        c=mix(c,mix(vec3(.93,.96,.93),vec3(.16,.21,.24),uNight),clamp(fo,0.,.92));
        // light from the ship on the water at night
        float gl=smoothstep(${st}+10.,${st}+72.,X)*smoothstep(${bow}-30.,${bow}-84.,X)*exp(-max(gap,0.)*.13);c+=vec3(1.,.60,.24)*uNight*gl*(.05+.34*smoothstep(.55,.95,fbm(vec2(w.x*1.6,w.z*.35+uTime*.5))+.25*a));
        gl_FragColor=vec4(c,.93);}` }));
    top.frustumCulled = false; top.renderOrder = 2; scene.add(top);

    // the cut face of the water, and the walls and floor of the block
    const deep = D + 8.5, face = new THREE.Mesh(new THREE.PlaneGeometry(W, deep + 2, 200, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: uni({}),
      vertexShader: `uniform float uSeaF;varying vec3 w;void main(){vec3 p=position;p.y+=${f2(y0 + deep / 2 + 1)};p.z=uSeaF+.01;w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `${GLSL_COMMON}${NOISE} uniform float uNight,uSeaF;varying vec3 w;
      void main(){float top=${f2(D)}+wave(w.xz);if(w.y>top)discard;if(w.y>-.45&&w.x>uX0&&w.x<uX1&&hullHB(w.x,max(w.y,0.))>abs(uSeaF))discard;
        float d=(top-w.y)/${f2(deep)};vec3 c=mix(vec3(.10,.42,.45),vec3(.012,.085,.125),smoothstep(0.,.95,d));
        float ray=fbm(vec2(w.x*.16+w.y*.10+uTime*.05,uTime*.08))*smoothstep(1.,.05,d);c+=vec3(.10,.17,.15)*ray*ray*1.6;
        c=mix(c,vec3(.75,.92,.90),smoothstep(.22,.0,top-w.y)*.85);
        vec2 b=vec2(w.x*.9+uTime*.4,w.y*.9);float bb=hh(floor(b));c+=step(.985,bb)*smoothstep(.16,.05,length(fract(b)-.5))*.10;
        c=mix(c,c*vec3(.16,.22,.30),uNight);gl_FragColor=vec4(c,mix(.50,.80,smoothstep(0.,.8,d)));}` }));
    face.frustumCulled = false; face.renderOrder = 3; scene.add(face);
    const wall = () => new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: uni({ uA: { value: 1 } }),
      vertexShader: `uniform float uSeaF;varying vec3 w;void main(){vec3 p=position;p.z=mix(${f2(Z)},uSeaF,p.z);w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `${GLSL_COMMON}${NOISE} uniform float uNight,uA;varying vec3 w;void main(){if(w.y>${f2(D)}+wave(w.xz))discard;float d=clamp((${f2(D)}-w.y)/${f2(deep)},0.,1.);vec3 c=mix(vec3(.05,.30,.34),vec3(.008,.055,.085),smoothstep(0.,.9,d));gl_FragColor=vec4(mix(c,c*vec3(.16,.22,.30),uNight),uA);}` });
    const y1 = D + .9, q = (a, b, c, d) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); const m = new THREE.Mesh(g, wall()); m.frustumCulled = false; scene.add(m); walls.push(m); };
    q([-X, y0, 0], [X, y0, 0], [X, y1, 0], [-X, y1, 0]); q([-X, y0, 0], [-X, y0, 1], [-X, y1, 1], [-X, y1, 0]); q([X, y0, 0], [X, y0, 1], [X, y1, 1], [X, y1, 0]); q([-X, y0, 0], [X, y0, 0], [X, y0, 1], [-X, y0, 1]);
  }

  // walls between the camera and the ship turn to glass; the far ones stay solid
  return { retell: () => retell(), update(cam) { const c = cam.position; if (walls.length) [c.z < Z, c.x < -X, c.x > X, c.y < y0].forEach((near, i) => { walls[i].renderOrder = near ? 1.5 : 1; walls[i].material.uniforms.uA.value = near ? .45 : 1; });
    for (const m of labels) m.position.z = E.uSeaF.value + labels.dz; } };
}

export function label(scene, txt, x, y, z, h, font, col = '#efece2') {
  const c = document.createElement('canvas'), g = c.getContext('2d'); g.font = font; const w = Math.ceil(g.measureText(txt).width) + 24, H = parseInt(font.match(/(\d+)px/)[1]) * 1.35 | 0; c.width = w; c.height = H; g.font = font; g.fillStyle = col; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(txt, w / 2, H / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(h * w / H, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.position.set(x, y, z); m.renderOrder = 5; scene.add(m); return m;
}

// plumes: [x, y, strength, count, steam 0..1, start size]
function smoke(scene, list, DIR = '1.00') {
  const g = new THREE.InstancedBufferGeometry(), pq = new THREE.PlaneGeometry(1, 1); g.index = pq.index; g.attributes.position = pq.attributes.position; g.attributes.uv = pq.attributes.uv;
  const S = [], T = []; for (const [x, y, k = 1, n = 64, steam = 0, size = 4.6, z0 = 0] of list) for (let i = 0; i < n; i++) { S.push(x, (i + rnd()) / n, rnd(), k); T.push(y, steam, size, z0); }
  g.setAttribute('s', new THREE.InstancedBufferAttribute(new Float32Array(S), 4)); g.setAttribute('s2', new THREE.InstancedBufferAttribute(new Float32Array(T), 4)); g.instanceCount = S.length / 4;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: uni({}),
    vertexShader: `${GLSL_COMMON}attribute vec4 s;attribute vec4 s2;varying vec2 u;varying vec3 k;varying float st;void main(){float a=fract(uTime*.022+s.y);float g=pow(a,1.25);float z=s2.z/4.6;st=s2.y;
      vec3 p=vec3(s.x-(g*135.+9.*a)*z*${DIR},s2.x+27.*z*(1.-exp(-a*4.6))+3.*sin(a*9.+s.z*6.+uTime*.2)*a,((s.z-.5)*(3.+22.*a)-a*13.)*z+s2.w);p.y+=sheerF(vec3(s.x,40.,0.));
      float sz=mix(4.6,30.,sqrt(a)*.5+g*.5)*z*(.75+.5*s.z);u=uv;k=vec3(a,s.z,s.w);vec4 v=viewMatrix*vec4(p,1.);float r=s.z*6.28+uTime*.05;vec2 c=mat2(cos(r),sin(r),-sin(r),cos(r))*position.xy;v.xy+=c*sz;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `${GLSL_COMMON}${NOISE}uniform float uNight;varying vec2 u;varying vec3 k;varying float st;void main(){vec2 q=u-.5;float r=length(q)*2.;float n=fbm(u*3.2+k.y*40.+vec2(uTime*.04,0.));float a=smoothstep(1.,.15,r+(n-.5)*1.1);
      a*=smoothstep(0.,.008,k.x)*pow(1.-k.x,1.7)*.42*k.z;vec3 c=mix(vec3(.10,.085,.075),vec3(.46,.43,.40),smoothstep(0.,.6,k.x)+n*.25);c=mix(c,vec3(.93,.94,.92),st);c*=1.+.35*q.y;c=mix(c,mix(vec3(.035,.045,.055),vec3(.16,.19,.22),st),uNight);if(a<.004)discard;gl_FragColor=vec4(c,a);}` }));
  m.frustumCulled = false; m.renderOrder = 6; scene.add(m);
}

// flocks: [x0, x1, y0, y1, count]
function gulls(scene, list) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .28, -.75, 0, -.05, 0, 0, -.14, 0, 0, .28, 0, 0, -.14, .75, 0, -.05, -.75, 0, -.05, -1.35, 0, -.28, -.1, 0, -.14, .75, 0, -.05, .1, 0, -.14, 1.35, 0, -.28, -.09, .02, .5, .09, .02, .5, 0, .02, -.5], 3));
  const G = []; for (const [a, b, c, d, n] of list) for (let i = 0; i < n; i++) G.push(rr(a, b), rr(c, d), rr(5, 20), rnd()); g.setAttribute('s', new THREE.InstancedBufferAttribute(new Float32Array(G), 4)); g.instanceCount = G.length / 4;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: uni({}),
    vertexShader: `${GLSL_COMMON}attribute vec4 s;varying float k;void main(){float w=uTime*(.22+.2*s.w)+s.w*6.28;float fl=sin(uTime*7.+s.w*30.)*smoothstep(.0,.6,sin(uTime*.5+s.w*20.)+.5);vec3 p=position*1.05;float ax=abs(p.x);p.y+=ax*fl*.45-ax*ax*.10;k=ax;
      float a=-w;p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;p+=vec3(s.x+cos(w)*s.z,s.y+sin(w*1.7)*2.,-8.+sin(w)*s.z);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: 'uniform float uNight;varying float k;void main(){gl_FragColor=vec4(mix(vec3(.93),vec3(.25),smoothstep(.9,1.2,k))*mix(1.,.12,uNight),1.);}' }));
  m.frustumCulled = false; scene.add(m);
}

// flags stream aft (-x); on the canvas, x = right is the hoist
function flag(scene, x, y, w, h, draw, z = 0, DIR = '1.00') {
  const c = document.createElement('canvas'); c.width = 192; c.height = 192 * h / w | 0; draw(c.getContext('2d'), c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.PlaneGeometry(w, h, 18, 4); g.translate(-w / 2, 0, 0);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, uniforms: uni({ t: { value: t }, o: { value: new THREE.Vector3(x, y + sheer(x, y), z) } }), vertexShader: `${GLSL_COMMON}uniform vec3 o;varying vec2 u;varying float s;void main(){vec3 p=position;float k=-p.x;p.x*=${DIR};float q=sin(k*2.1-uTime*6.);p.z+=q*.16*k;p.y-=k*k*.02;s=cos(k*2.1-uTime*6.);u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(p+o,1.);}`, fragmentShader: 'uniform sampler2D t;uniform float uNight;varying vec2 u;varying float s;void main(){vec4 c=texture2D(t,u);if(c.a<.5)discard;gl_FragColor=vec4(c.rgb*(.82+.22*s)*mix(1.,.16,uNight),1.);}' })); m.frustumCulled = false; scene.add(m);
}
export const FLAG = {
  stars(cols, rows) { return (g, w, h) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#f4f1ea' : '#b22234'; g.fillRect(0, i * h / 13, w, h / 13 + 1); } g.fillStyle = '#2f3c6e'; g.fillRect(w * .6, 0, w * .4, h * 7 / 13); g.fillStyle = '#fff'; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) g.fillRect(w * (.62 + i * .36 / cols), h * (.04 + j * .49 / rows), 3, 3); }; },
  sun(g, w, h) { g.fillStyle = '#f6f2ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#c2202c'; g.beginPath(); g.arc(w / 2, h / 2, h * .3, 0, 7); g.fill(); },
  stripes(...cols) { return (g, w, h) => cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * h / cols.length, w, h / cols.length + 1); }); }
};
