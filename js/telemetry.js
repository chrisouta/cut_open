// One batched draw for every flat console in a room. Coordinates describe
// the centre of the glass, facing +Z. The simulation owns the time and cut.
import * as THREE from 'three';
import { GLSL_COMMON, U } from './core.js';

export function displays(scene, panels) {
  const pos = [], uv = [], data = [], index = [];
  panels.forEach(([x, y, z, w, h, kind], i) => {
    const n = i * 4;
    index.push(n, n+1, n+2, n, n+2, n+3);
    for (const [u, v] of [[0,0], [1,0], [1,1], [0,1]]) {
      pos.push(x + w * (u - .5), y + h * (v - .5), z);
      uv.push(u, v);
      data.push(kind, w / h, i * 1.73);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('display', new THREE.Float32BufferAttribute(data, 3));
  g.setIndex(index);
  const mat = new THREE.ShaderMaterial({
    uniforms: Object.fromEntries(['uCut','uX0','uX1','uTop','uIsY','uIs','uTime'].map(k => [k, U[k]])),
    vertexShader: `
      attribute vec3 display;
      varying vec3 panel, world;
      varying vec2 st;
      void main(){
        st=uv; panel=display;
        world=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader: GLSL_COMMON + `
      varying vec3 panel, world;
      varying vec2 st;
      float ink(float d,float px){ return 1.-smoothstep(-px,px,d); }
      float box2(vec2 p,vec2 size){ vec2 d=abs(p)-size; return max(d.x,d.y); }
      float ring(vec2 p,float r,float px){return ink(abs(length(p)-r)-.009,px);}
      void main(){
        vec2 p=(st-.5)*vec2(panel.y,1.);
        float px=clamp(length(fwidth(p))*.48,.002,.09);
        if(cutAway(world))discard;
        float id=panel.x,t=uTime+panel.z;
        vec3 ice=vec3(.11,.82,1.),gold=vec3(1.3,.55,.09),mint=vec3(.13,1.,.51);
        vec3 c=vec3(.006,.026,.057);
        vec2 grid=abs(fract(p*8.+.5)-.5);
        c+=ice*.08*ink(min(grid.x,grid.y)/8.-.002,px);
        if(id<.5){ // two traces with a moving cursor
          float a=st.x*11.+t*1.6;
          float y=.11+.11*sin(a)+.045*sin(a*2.7);
          c+=ice*ink(abs(p.y-y)-.016,px);
          c+=mint*ink(abs(p.y+.17-.07*sin(a*.8)-.033*cos(a*3.))-.013,px);
          c+=gold*.8*ink(abs(st.x-fract(t*.24))-.008,px);
        }else if(id<1.5){ // indexed power levels
          vec2 b=vec2(st.x*9.,st.y*14.);
          float k=floor(b.x),v=.57+.18*sin(k*4.+t)+.09*sin(k+t*.6);
          float bar=ink(box2((fract(b)-.5)/vec2(9.,14.),vec2(.036,.026)),px);
          c+=bar*mix(mint,gold,step(.6,st.y))*mix(.09,.95,step(floor(b.y),floor(v*14.)));
        }else if(id<2.5){ // planet, inclined orbit, station
          vec2 q=mat2(.94,-.34,.34,.94)*p;
          float r=length(p);
          c+=mix(ice*.14,ice*.59,smoothstep(-.15,.22,p.x+p.y))*ink(r-.25,px);
          c+=ice*(ring(p,.25,px)+.48*ring(p*vec2(2.4,1.),.25,px));
          q*=vec2(1.,2.85);
          c+=gold*.7*ring(q,.54,px*2.);
          c+=gold*ink(length((q-.54*vec2(cos(t*.55),sin(t*.55)))/vec2(1.,2.85))-.046,px);
        }else if(id<3.5){ // attitude and flight director
          float a=.27*sin(t*.4);
          vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
          q.y+=.045*sin(t);
          c+=mix(gold,ice,step(0.,q.y))*.16;
          c+=ice*ink(abs(q.y)-.009,px);
          c+=ice*.68*ink(box2(vec2(q.x,fract(q.y*8.+.5)-.5),vec2(.18,.065)),px);
          c+=gold*ink(box2(vec2(abs(p.x)-.27,p.y),vec2(.16,.015)),px);
          c+=gold*ring(p,.06,px);
        }else{ // rotating radar with a fading sweep
          float r=length(p),a=atan(p.y,p.x+.00001);
          c+=mint*.49*(ring(p,.39,px)+ring(p,.26,px)+ring(p,.13,px));
          c+=mint*.25*ink(min(abs(p.x),abs(p.y))-.006,px);
          c+=mint*exp(-mod(a+t*1.45,6.283)*2.5)*ink(r-.39,px);
          for(int i=0;i<4;i++){
            float u=float(i)*2.2+t*.08;
            vec2 q=p-(.12+.07*float(i))*vec2(cos(u),sin(u));
            c+=gold*ink(length(q)-.025,px);
          }
        }
        // Dark bezel, status lights and top strip
        c=mix(c,vec3(.01,.045,.08),step(.416,abs(p.y)));
        c+=ice*ink(box2(st-vec2(.2,.955),vec2(.16,.012)),px);
        c+=mint*ink(box2(st-vec2(.92,.955),vec2(.044,.018)),px);
        c+=gold*.78*ink(box2(st-vec2(.17,.04),vec2(.14,.009)),px);
        gl_FragColor=vec4(c,1.);
      }`
  });
  scene.add(new THREE.Mesh(g, mat));
}
