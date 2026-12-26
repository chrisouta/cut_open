// Post-processing: screen-space ambient occlusion, inked edges, bloom, tone mapping.
// The occlusion buffer also carries depth, which is how pointing at things works.
import * as THREE from 'three';

const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Post {
  constructor(renderer, q) {
    this.r = renderer; this.q = q; this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.scene.add(this.quad);
    const hf = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: q.msaa }); this.main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.ao = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.ao2 = this.ao.clone(); this.ao2.texture.minFilter = this.ao2.texture.magFilter = THREE.LinearFilter;
    this.b = [0, 1, 2].map(() => [new THREE.WebGLRenderTarget(4, 4, hf), new THREE.WebGLRenderTarget(4, 4, hf)]);
    const V = v => ({ value: v }), mat = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false });
    const D = `uniform sampler2D tD;uniform float n,f;float lin(vec2 u){float z=texture2D(tD,u).r*2.-1.;return 2.*n*f/(f+n-z*(f-n));}`;
    this.mAO = mat({ tD: V(this.main.depthTexture), n: V(1), f: V(1000), pk: V(new THREE.Vector2()), shift: V(new THREE.Vector2()), px: V(new THREE.Vector2()), rad: V(1) }, `${D}
      varying vec2 u;uniform vec2 pk,px,shift;uniform float rad;
      vec3 P(vec2 q){float z=lin(q);return vec3((q*2.-1.+shift)*pk*z,-z);}
      vec3 pack(float v){vec3 e=fract(v*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);return e;}
      void main(){vec3 p=P(u);float d=-p.z;if(d>f*.9){gl_FragColor=vec4(1.,pack(.9999));return;}
        vec3 a=P(u+vec2(px.x,0.))-p,a2=p-P(u-vec2(px.x,0.)),b=P(u+vec2(0.,px.y))-p,b2=p-P(u-vec2(0.,px.y));
        if(abs(a2.z)<abs(a.z))a=a2;if(abs(b2.z)<abs(b.z))b=b2;vec3 N=normalize(cross(a,b));
        float R=rad;float rp=clamp(R/(d*pk.y*2.),px.y*2.5,.09);R=max(R*.6,rp*d*pk.y*2.);
        float rot=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;float s=0.;
        for(int i=0;i<${q.ao};i++){float k=(float(i)+.5)/${q.ao}.;float an=rot+float(i)*2.39996;vec2 o=vec2(cos(an),sin(an))*rp*sqrt(k)*vec2(px.x/px.y,1.);
          vec3 v=P(u+o)-p;float vv=dot(v,v);float vn=dot(v,N)-.012*d*.12;float fa=max(0.,1.-vv/(R*R));s+=fa*fa*max(0.,vn)/(sqrt(vv)+.02);}
        float ao=clamp(1.-s*2.3/${q.ao}.,0.,1.);gl_FragColor=vec4(ao,pack(d/f));}`);
    this.mBlur = mat({ t: V(null), px: V(new THREE.Vector2()) }, `varying vec2 u;uniform sampler2D t;uniform vec2 px;float dp(vec3 v){return dot(v,vec3(1.,1./255.,1./65025.));}
      void main(){vec4 c=texture2D(t,u);float d=dp(c.gba),s=0.,w=0.;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec4 q=texture2D(t,u+vec2(x,y)*px);float k=max(0.,1.-abs(dp(q.gba)-d)/(d*.012+1e-5));s+=q.r*k;w+=k;}gl_FragColor=vec4(vec3(w>0.?s/w:c.r),1.);}`);
    this.mBright = mat({ t: V(null), k: V(1) }, 'varying vec2 u;uniform sampler2D t;uniform float k;void main(){vec3 c=min(texture2D(t,u).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(k,k+.9,l),1.);}');
    this.mG = mat({ t: V(null), d: V(new THREE.Vector2()) }, 'varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
    this.mOut = mat({ t: V(this.main.texture), tA: V(this.ao2.texture), tD: V(this.main.depthTexture), b0: V(this.b[0][0].texture), b1: V(this.b[1][0].texture), b2: V(this.b[2][0].texture), px: V(new THREE.Vector2()), n: V(1), f: V(1000), uNight: V(0), uWet: V(0), uAO: V(1), uEx: V(1), uBl: V(.5) }, `${D}
      varying vec2 u;uniform sampler2D t,tA,b0,b1,b2;uniform vec2 px;uniform float uNight,uWet,uAO,uEx,uBl;
      vec3 aces(vec3 v){v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
      void main(){vec3 c=texture2D(t,u).rgb;float ao=texture2D(tA,u).r;c*=mix(1.,ao,uAO);
        float d=lin(u);float e=abs(lin(u+vec2(px.x,0.))+lin(u-vec2(px.x,0.))-2.*d)+abs(lin(u+vec2(0.,px.y))+lin(u-vec2(0.,px.y))-2.*d);
        float ink=smoothstep(.006,.05,e/d)*smoothstep(420.,60.,d);c*=1.-.42*ink;
        c+=(texture2D(b0,u).rgb*.5+texture2D(b1,u).rgb*.45+texture2D(b2,u).rgb*.5)*uBl;
        if(uWet>.5){vec3 wc=mix(vec3(.030,.200,.225),vec3(.003,.016,.026),uNight)*(.55+.75*u.y);c=mix(wc,c*vec3(.72,.98,1.)*(1.+2.5*uNight)+wc*.3,exp(-min(d,900.)*.017));}
        c=aces(c*uEx*1.18);vec2 q=u-.5;c*=1.-dot(q,q)*.34;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.10);
        c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));
        c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`);
  }
  dispose() {
    this.quad.geometry.dispose();
    for (const mat of [this.mAO, this.mBlur, this.mBright, this.mG, this.mOut]) mat.dispose();
    for (const target of [this.main, this.ao, this.ao2, ...this.b.flat()]) target.dispose();
  }
  size(w, h) { this.w = w; this.h = h; this.main.setSize(w, h); const aw = Math.ceil(w * this.q.aoScale), ah = Math.ceil(h * this.q.aoScale); this.aw = aw; this.ah = ah; this.ao.setSize(aw, ah); this.ao2.setSize(aw, ah); this.b.forEach((p, i) => p.forEach(t => t.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2))))); }
  pass(m, to) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.scene, this.cam); }
  render(scene, cam) {
    const r = this.r, { w, h } = this; r.setRenderTarget(this.main); r.clear(); r.render(scene, cam);
    const m = cam.projectionMatrix.elements;
    const a = this.mAO.uniforms; a.n.value = cam.near; a.f.value = cam.far; a.pk.value.set(1 / m[0], 1 / m[5]); a.shift.value.set(m[8], m[9]); a.px.value.set(1 / this.aw, 1 / this.ah); a.rad.value = 1.25; this.pass(this.mAO, this.ao);
    this.mBlur.uniforms.t.value = this.ao.texture; this.mBlur.uniforms.px.value.set(1 / this.aw, 1 / this.ah); this.pass(this.mBlur, this.ao2);
    let src = this.main.texture; this.b.forEach((p, i) => { const bw = w >> (i + 2), bh = h >> (i + 2); if (!i) { this.mBright.uniforms.t.value = src; this.pass(this.mBright, p[1]); src = p[1].texture; } this.mG.uniforms.t.value = src; this.mG.uniforms.d.value.set(1 / bw, 0); if (i) { this.pass(this.mG, p[1]); this.mG.uniforms.t.value = p[1].texture; this.mG.uniforms.d.value.set(0, 1 / bh); this.pass(this.mG, p[0]); } else { this.pass(this.mG, p[0]); this.mG.uniforms.t.value = p[0].texture; this.mG.uniforms.d.value.set(0, 1 / bh); this.pass(this.mG, p[1]); this.mG.uniforms.t.value = p[1].texture; this.mG.uniforms.d.value.set(1 / bw, 0); this.pass(this.mG, p[0]); } src = p[0].texture; });
    const o = this.mOut.uniforms; o.px.value.set(1 / w, 1 / h); o.n.value = cam.near; o.f.value = cam.far; this.pass(this.mOut, null);
  }
  // world point under a pointer position (0..1, origin top left), or null for sky
  point(x, y, cam) {
    const px = Math.max(0, Math.min(this.aw - 1, Math.floor(x * this.aw)));
    const py = Math.max(0, Math.min(this.ah - 1, Math.floor((1 - y) * this.ah)));
    const inner = px > 0 && py > 0 && px < this.aw - 1 && py < this.ah - 1;
    const size = inner ? 3 : 1, pad = inner ? 1 : 0;
    const b = new Uint8Array(size * size * 4);
    this.r.readRenderTargetPixels(this.ao, px - pad, py - pad, size, size, b);
    const depth = i => (b[i + 1] / 255 + b[i + 2] / 65025 + b[i + 3] / 16581375) * cam.far;
    let d = depth(inner ? 16 : 0);
    // A one-pixel railing or gap can cover the centre of a face. Correct isolated
    // outliers only when a majority of neighbours agree on the same solid surface.
    if (inner) {
      const around = [0,4,8,12,20,24,28,32].map(depth).sort((a,b) => a - b);
      const mid = (around[3] + around[4]) / 2;
      if (mid < cam.far * .89 && Math.abs(mid - d) > .65 &&
          around.filter(z => Math.abs(z - mid) < .24).length >= 5) d = mid;
    }
    if (d > cam.far * .89) return null;
    // Depth is measured along the camera axis. The off-centre view leaves room for the controls.
    const ray = new THREE.Vector3(x * 2 - 1, 1 - y * 2, .5).applyMatrix4(cam.projectionMatrixInverse);
    return ray.multiplyScalar(-d / ray.z).applyMatrix4(cam.matrixWorld);
  }
}
