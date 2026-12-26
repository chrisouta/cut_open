import * as THREE from 'three';
import { U, GLSL_COMMON } from '../core.js';
import { slab } from '../kit.js';
import { posOf } from '../people.js';

// A hollow tiled bath with a translucent surface. Swimmers and their wakes use
// exactly the same model clock, including the pause at each end of a lane.
export function swimmingBath(scene, r, x0, x1, z0, z1) {
  const tile = (a,b,c,d,h) => slab(a,r.y,b,c,r.y+h,d,6,'#dfeceb','#5f9fa8',.9,{zone:'M'});
  tile(x0,z0,x1,z1,.09);
  tile(x0,z0,x1,z0+.17,.86);
  tile(x0,z1-.17,x1,z1,.86);
  tile(x0,z0+.17,x0+.17,z1-.17,.86);
  tile(x1-.17,z0+.17,x1,z1-.17,.86);
  const surface = r.y + .81;
  const swimmers = Array.from({length:5}, (_,i) => {
    const z=z1-.7-i*.85;
    return r.p('swimmer',x0+1.23,z,{act:'swim',to:[x1-1.23,z],dy:surface-r.t-.05,must:1});
  });
  const lanes = swimmers.map(()=>new THREE.Vector3());
  const material = new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, side:THREE.DoubleSide,
    uniforms:{...U,lanes:{value:lanes}},
    vertexShader:`${GLSL_COMMON}
      uniform vec3 lanes[5];
      varying vec3 flatPos;
      varying float rings;
      void main(){
        flatPos=position;
        rings=0.;
        for(int i=0;i<5;i++){
          vec2 offset=position.xz-lanes[i].xz;
          float d=length(offset*vec2(.58,1.));
          rings+=sin(d*20.-uTime*6.8+float(i))*exp(-d*2.35);
        }
        vec3 p=position;
        p.y+=sheerF(position)+.025*rings+.009*sin(p.x*7.+uTime*2.6);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`${GLSL_COMMON}
      varying vec3 flatPos;
      varying float rings;
      void main(){
        if(cutAway(flatPos))discard;
        float ripples=.5+.5*sin(flatPos.x*17.+sin(flatPos.z*6.+uTime)*1.5+uTime*2.);
        float foam=smoothstep(.22,.7,rings+.16*ripples);
        vec3 tint=mix(vec3(.033,.43,.58),vec3(.67,1.,1.),foam);
        gl_FragColor=vec4(tint,.47+.26*foam);
      }`
  });
  const geo=new THREE.PlaneGeometry(x1-x0-.32,z1-z0-.32,96,60);
  geo.rotateX(-Math.PI/2).translate((x0+x1)/2,surface,(z0+z1)/2);
  const water=new THREE.Mesh(geo,material);
  water.onBeforeRender=()=>{
    swimmers.forEach((p,i)=>{ if (p) posOf(p,U.uTime.value,lanes[i]); });
  };
  scene.add(water);
}
