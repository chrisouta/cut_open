// One seamless, mipmapped texture for wood, minerals, flecks and brushed steel.
// The lattice is independent of the model seed. Coordinates in the shaders are metres.
import * as THREE from 'three';

function makeSheet() {
  const N = 256, data = new Uint8Array(N * N * 4);
  const field = new Float32Array(N * N);
  let seed = 1931;
  for (let i = 0; i < field.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    field[i] = seed / 4294967296 - .5;
  }
  const fade = x => x * x * (3 - 2 * x);
  // All lattice sizes are powers of two so that wrapping also works at negative coordinates.
  const noise = (x, y, w, h = w) => {
    const i = Math.floor(x * w), j = Math.floor(y * h);
    const u = fade(x * w - i), v = fade(y * h - j);
    const x0 = i & (w - 1), x1 = (i + 1) & (w - 1);
    const y0 = (j & (h - 1)) * N, y1 = ((j + 1) & (h - 1)) * N;
    return (field[y0 + x0] * (1 - u) + field[y0 + x1] * u) * (1 - v)
      + (field[y1 + x0] * (1 - u) + field[y1 + x1] * u) * v;
  };
  const byte = s => Math.min(255, Math.max(0, Math.round(127.5 + s * 255)));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i / N, y = j / N, k = j * N + i;
    const wave = noise(x, y, 4, 8), fibre = y + .024 * wave + .006 * noise(x, y, 8, 32);
    const rings = Math.sin(2 * Math.PI * (fibre * 24 + .8 * noise(x, y, 2, 8)));
    const fleck = field[k], pore = noise(x, y, 128);
    data[4 * k] = byte(.56 * noise(x, fibre, 8, 64) + .43 * noise(x, fibre, 16, 128) + .10 * rings + .10 * fleck);
    data[4 * k + 1] = byte(.58 * noise(x, y, 8) + .38 * noise(x, y, 32) + .28 * pore);
    data[4 * k + 2] = byte(.64 * fleck + .52 * pore);
    data[4 * k + 3] = byte(.55 * noise(x, y, 8, 256) + .36 * noise(x, y, 32, 128) + .22 * fleck);
  }
  const map = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  map.name = 'Surface finishes';
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.anisotropy = 4;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

export const finishMap = { value: makeSheet() };

export const FINISH = /* glsl */`
uniform sampler2D tFinish;
vec4 finishSample(vec2 p){return texture2D(tFinish,p)-.5;}
// Grain follows the longest dimension of each timber part. A lit display or a painted
// pipe can have exactly the colour of oak and will still keep its own surface.
vec3 kitWear(vec3 c,vec3 p,vec3 n,vec3 mat,float outd){
  vec2 q=dq(p,n);
  float axis=floor(mat.z/16.+.01);
  if((axis==2.&&abs(n.y)<.7)||(axis==3.&&abs(n.y)>.7)) q=q.yx;
  float fw=max(fwidth(q.x),fwidth(q.y));
  float k=1.-smoothstep(.06,.45,fw);
  vec4 sheet=finishSample(q*vec2(.52,1.08));
  float v=.16*sheet.g+.15*sheet.b;
  if(axis>.5) v+=.68*sheet.r;
  else if(mat.x>.35) v+=.36*sheet.a;
  if(outd>.5&&abs(n.y)<.6) v-=.12*smoothstep(.35,.9,dn(q*vec2(2.1,.13)));
  return c*(1.+v*k*(1.-smoothstep(.02,.4,mat.y)));
}
`;

// Widths are in metres. Integrate thin joints across a pixel and fade the pattern
// as a whole before its repeating elements become smaller than the pixel.
export const SURFACES = /* glsl */`
float stroke(float d,float w,float px){
  return min(clamp(.5+(w-d)/px,0.,1.),2.*w/px);
}
float edgeDist(vec2 u,vec2 size){
  vec2 d=(.5-abs(fract(u)-.5))*size;
  return min(d.x,d.y);
}
// Surface RGB and relief are independent. Dark paint does not make a deep groove.
vec4 surfaceAt(float id,vec2 q,vec2 sz,vec3 a,vec3 b){
  float px=max(.0001,max(fwidth(q.x),fwidth(q.y)));
  float fine=1.-smoothstep(.015,.09,px), farFade=1.-smoothstep(.08,.38,px);
  vec4 sheet=finishSample(q*vec2(.52,1.08));
  float stone=sheet.g, pore=sheet.b;
  float grain=1.+(.23*stone+.16*pore)*farFade;
  if(id<.5) return vec4(a*grain,0.);
  if(id<1.5){ // deck boards, staggered ends and paired timber plugs
    vec2 size=vec2(3.8,.18),u=q/size;
    u.x+=dh(vec2(floor(u.y),3.));
    float t=dh(floor(u)), d=edgeDist(u,size);
    vec2 f=(.5-abs(fract(u)-.5))*size;
    float seam=stroke(d,.0065,px)*fine, plug=stroke(length(f-vec2(.047,.036)),.009,px)*fine;
    float tint=mix(.26,.55*t,1.-smoothstep(.035,.18,px));
    vec3 c=mix(a,b,tint)*(1.+(.66*sheet.r+.12*stone)*farFade);
    return vec4(c*(1.-.55*seam-.36*plug),-.32*seam+.055*sheet.r);
  }
  if(id<2.5){ // ceramic floor with a rolled edge and inset grout
    vec2 u=q/.45;
    float t=mod(floor(u.x)+floor(u.y),2.);
    float d=edgeDist(u,vec2(.45)), seam=stroke(d,.005,px)*farFade;
    float bevel=stroke(d,.012,px)*farFade-seam;
    vec3 c=mix(a,b,mix(.5,t,farFade));
    c*=1.+(.10*stone+.09*pore+.06*(dh(floor(u))-.5))*farFade+.11*bevel;
    return vec4(c*(1.-.39*seam),-.32*seam-.09*bevel);
  }
  if(id<3.5){ // mortised rails, stiles and recessed panels
    float y=q.y, w=sz.x/max(1.,floor(sz.x/.85+.5));
    float dx=(.5-abs(fract(q.x/w)-.5))*w;
    float dy=y<.96?min(y-.14,.88-y):min(y-1.04,sz.y-.32-y);
    float d=min(dx-.07,dy);
    float panel=smoothstep(-px,px,d), groove=stroke(abs(d),.009,px);
    float bead=stroke(abs(d-.034),.013,px), chairRail=stroke(abs(y-.97),.043,px);
    float vertical=finishSample(q.yx*vec2(.44,1.02)).r;
    float wood=mix(vertical,sheet.r,step(dy,0.)*step(.07,dx));
    vec3 c=mix(a,b,.49*panel+.08*chairRail);
    c=mix(c,b*1.14,step(sz.y-.24,y)*(.73+.24*step(.5,fract(q.x*4.))*fine));
    c*=1.+(.58*wood+.15*stone+.21*chairRail)*farFade+(.25*bead-.4*groove)*fine;
    return vec4(c,.32*chairRail-.32*panel+.2*bead-.21*groove+.05*wood);
  }
  if(id<4.5){ // striped paper over a painted dado
    float s=mix(.5,step(.5,fract(q.x/.3)),1.-smoothstep(.035,.18,px));
    vec2 g=fract(q/.3-vec2(.25,0.))-.5;
    float rose=stroke(length(g)*.3,.032,px)*fine;
    vec3 c=mix(a,b,.75*s);
    c=mix(c,b*.8,rose);
    float rail=stroke(abs(q.y-.87),.022,px);
    c=mix(c,vec3(.82,.79,.72),max(step(q.y,.87),step(sz.y-.2,q.y)));
    return vec4(c*(1.+.14*stone-.27*rail),.21*rail);
  }
  if(id<5.5){ // brushed steel plates, rolled seams and rivet heads
    vec2 size=vec2(2.4,1.25),u=q/size;
    u.x+=.5*mod(floor(u.y),2.);
    float d=edgeDist(u,size), seam=stroke(d,.008,px)*farFade;
    float rim=stroke(d,.021,px)*farFade-seam;
    vec2 r=vec2((fract(q.x/.15)-.5)*.15,fract(u.y)*1.25-.066);
    float rivet=stroke(length(r),.023,px)*fine;
    float glint=stroke(length(r+vec2(.006,-.007)),.014,px)*fine;
    vec3 c=mix(a,b,.63*seam);
    float stain=smoothstep(.70,1.,1.-fract(u.y))*dn(q*vec2(2.,.19));
    c*=1.+((dh(floor(u))-.5)*.12+.32*sheet.a+.14*stone-.16*stain)*farFade;
    return vec4(c*(1.+.11*rim-.41*rivet+.52*glint),.4*rivet-.4*seam+.09*rim+.04*sheet.a);
  }
  if(id<6.5){ // glazed wall tile with patterned frieze
    vec2 u=q/.16;
    float seam=stroke(edgeDist(u,vec2(.16)),.004,px)*fine;
    vec3 c=mix(a,b,.21*dh(floor(u))*fine);
    float z=step(1.25,q.y)*step(q.y,1.65);
    vec2 g=abs(fract(q/.4)-.5);
    float m=mix(.25,stroke((g.x+g.y)*.4,.128,px),farFade);
    c=mix(c,mix(b,vec3(.75,.6,.25),m),z);
    return vec4(c*(1.-.29*seam+.11*stone),-.22*seam+.18*z);
  }
  if(id<7.5){ // woven carpet with rosettes, inner piping and a diamond guard border
    vec2 u=q/1.1,g=fract(u)-.5;
    float r=length(g), petal=cos(atan(g.y,g.x)*8.);
    float m=stroke(abs(r-.247-.053*petal),.038,px);
    m+=stroke(r,.072,px)+.6*stroke(abs(r-.137-.019*petal),.012,px);
    vec2 g2=abs(fract(u+.5)-.5);
    m+=stroke(g2.x+g2.y,.14,px);
    float ink=.76*mix(.24,clamp(m,0.,1.),farFade);
    vec2 e=min(q,sz-q);
    if(min(sz.x,sz.y)>1.8){
      float d=min(e.x,e.y),along=e.x<e.y?q.y:q.x;
      float diamond=abs(fract(along/.27)-.5)*.27+abs(d-.165);
      float braid=stroke(abs(diamond-.069),.016,px);
      float trim=stroke(abs(d-.05),.015,px)+stroke(abs(d-.28),.012,px);
      float edge=stroke(d,.324,px);
      ink=mix(ink,.27+(.61*trim+.55*braid)*farFade,edge);
    }
    return vec4(mix(a,b,ink)*(1.+(.46*pore+.18*stone)*farFade),.05*pore);
  }
  if(id<8.5){ // inlaid linoleum
    vec2 u=q/.9,g=abs(fract(u)-.5);
    float k=mix(.46,step(max(g.x,g.y),.34),farFade);
    float s=mix(.18,step(g.x+g.y,.3),farFade);
    vec3 c=mix(mix(a,b,k),vec3(.80,.72,.56),s*.9);
    return vec4(c*(1.+.14*stone),0.);
  }
  if(id<9.5||(id>13.5&&id<14.5)){ // firebrick or coursed masonry
    bool brick=id<10.;
    vec2 size=brick?vec2(.3,.11):vec2(.95,.42);
    vec2 u=q/size;
    u.x+=.5*mod(floor(u.y),2.)+(brick?0.:.2*dh(vec2(floor(u.y),7.)));
    float fade=brick?fine:farFade;
    float d=edgeDist(u,size)+(brick?.003:.017)*(pore+stone);
    float joint=stroke(d,brick?.005:.012,px)*fade;
    float bevel=stroke(d,brick?.01:.031,px)*fade-joint;
    vec3 c=mix(a,b,mix(.5,dh(floor(u)),fade)*(brick?.65:1.));
    c*=1.+(.48*stone+.31*pore)*farFade-.46*joint-.15*bevel;
    return vec4(c,-.45*joint-.22*bevel+.2*stone+.09*pore);
  }
  if(id<10.5){ // raised alternating tread on a steel floor
    vec2 u=q/.114;
    vec2 f=(fract(u)-.5)*.114;
    f.x*=mod(floor(u.x)+floor(u.y),2.)*2.-1.;
    float d=length(vec2((f.x+f.y)*.165,(f.x-f.y)*.707));
    float tread=stroke(d,.012,px)*fine;
    vec3 c=mix(a,b,.52*(1.-fine)+.60*(fine-tread));
    return vec4(c*(1.+(.35*sheet.a+.18*stone)*farFade),.32*tread+.04*sheet.a);
  }
  if(id<11.5){ // painted tongue-and-groove
    float seam=stroke((.5-abs(fract(q.x/.16)-.5))*.16,.008,px)*fine;
    float lip=stroke(abs(q.y-1.12),.018,px);
    vec3 c=mix(a,b,step(q.y,1.12)*.8);
    return vec4(c*(1.-.32*seam-.25*lip+.13*stone),-.24*seam+.24*lip);
  }
  if(id<12.5){ // basketweave parquet with alternating grain
    float k=mod(floor(q.x*2.)+floor(q.y*2.),2.);
    vec2 f=k>.5?q:q.yx;
    vec2 size=vec2(.5,.1), u=f/size;
    float seam=stroke(edgeDist(u,size),.003,px)*fine;
    float t=mix(.35,.7*dh(floor(u)),fine);
    float vertical=finishSample(q.yx*vec2(.52,1.08)).r;
    float wood=mix(vertical,sheet.r,k);
    vec3 c=mix(a,b,t)*(1.+(.68*wood+.13*stone+.1*(k-.5))*farFade);
    return vec4(c*(1.-.44*seam),-.22*seam+.04*wood);
  }
  if(id<13.5){ // girder plate with lightening holes
    vec2 g=vec2((fract(q.x/1.83)-.5)*1.83,q.y-sz.y*.5);
    float hole=stroke(length(g/vec2(.55,.42)),.96,px*2.);
    return vec4(mix(a,b,hole)*grain,-hole);
  }
  // 14 is handled alongside brick above.
  if(id<15.5){ // timber frame and plaster
    vec2 u=q/vec2(1.5,1.45), g=abs(fract(u+.5)-.5)*vec2(1.5,1.45);
    float beam=stroke(min(g.x,g.y),.09,px);
    float dg=dh(floor(u));
    if(dg>.6)beam=max(beam,stroke(abs(fract(u.x)-(dg>.8?fract(u.y):1.-fract(u.y))),.07,px));
    float vertical=finishSample(q.yx*vec2(.52,1.08)).r;
    float wood=mix(vertical,sheet.r,step(g.y,g.x));
    return vec4(mix(a*grain,b*(1.+.6*wood),beam),.4*beam);
  }
  if(id<16.5){ // overlapping shingles
    vec2 u=q/vec2(.26,.3);
    u.x+=.5*mod(floor(u.y),2.);
    float seam=stroke((.5-abs(fract(u.x)-.5))*.26,.01,px);
    float lip=smoothstep(.75,1.,fract(u.y));
    vec3 c=mix(a,b,mix(.5,dh(floor(u)),farFade));
    return vec4(c*grain*(1.-(.4*lip+.2*seam)*farFade),.28*fract(u.y)-.24*seam);
  }
  if(id<17.5){ // cast concrete, form joints, tie recesses and aggregate
    vec2 size=vec2(2.4,1.2),u=q/size;
    float joint=stroke(edgeDist(u,size),.007,px)*farFade;
    vec2 f=(.5-abs(fract(u)-.5))*size;
    float tie=stroke(length(f-vec2(.24,.21)),.026,px)*fine;
    float chips=smoothstep(.20,.42,abs(pore))*fine;
    vec3 c=mix(a,b,(.46*dh(floor(u))+.25*joint)*farFade);
    c*=1.+(.41*stone+.31*pore-.24*joint-.37*tie-.23*chips)*farFade;
    return vec4(c,-.25*joint-.32*tie+.11*stone+.07*pore);
  }
  // Polished stone slabs. The pale and dark veins meander across tile joints.
  vec2 size=vec2(1.2,.8),u=q/size;
  float seam=stroke(edgeDist(u,size),.005,px)*farFade;
  vec2 flow=vec2(q.x+.52*q.y,.6*q.y-.28*q.x);
  float strata=finishSample(flow*.091).g;
  float vein=abs(strata+.23*stone+.025*pore);
  float calcite=(.29*stroke(vein,.011,px*.4)+.12*stroke(vein,.047,px*.4))*farFade;
  float t=.15+(.18*dh(floor(u))+.42*strata)*farFade+calcite;
  vec3 c=mix(a,b,t)*(1.+(.29*stone+.14*pore)*farFade);
  return vec4(c*(1.-.35*seam),-.24*seam);
}
vec3 pattern(float id,vec2 q,vec2 sz,vec3 a,vec3 b){
  return surfaceAt(id,q,sz,a,b).rgb;
}
`;
