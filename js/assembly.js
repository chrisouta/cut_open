// Fixed bases are ordinary room props. The moving links are batched by
// part, so adding another pair of stations does not add any draw calls.
import * as THREE from 'three';
import { V } from './digger.js';
import { one, matKit } from './kit.js';
import { moving } from './navy.js';

const { smoothstep, lerp } = THREE.MathUtils;
const dark = '#344153', steel = '#cad6dd', orange = '#ef7628', metal = {metal:.65, seg:9};

export function armRow(bases, name, z, step, height) {
  return r => {
    V([name], z, step)(r);
    const span = r.x1-r.x0-1;
    const count = Math.max(1, Math.round(span/step));
    for (let i=0; i<count; i++) {
      bases.push(new THREE.Vector3(r.x0+.5+(i+.5)*span/count, r.y+.04+height, z));
    }
  };
}

export function linkArms(scene, bases, parts, x0, x1, cars) {
  const batch = build => {
    const { geometry } = one(null, build, { mat:matKit, shadow:false });
    const m = new THREE.InstancedMesh(geometry, matKit, bases.length);
    m.frustumCulled = false;
    m.receiveShadow = true;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(m);
    return m;
  };
  const L = cars ? 1.64 : 2.45;
  const link = (r, col) => batch(b => {
    b.cyl(r*.78,r,L,0,0,0,col,metal);
    b.cyl(r*.89,r*.92,.17,0,L*.58,0,dark,metal);
    b.cyl(r*.86,r*.89,.06,0,L*.58+.17,0,'#ffd44a',metal);
    b.sph(.27,0,0,0,dark,{seg:10});
    b.rod(.17,.57,0,0,0,'x',col,metal);
    b.rod(.085,.61,0,0,0,'x',steel,metal);
    b.bar([-r,.14,0],[-r,L-.15,0],.045,steel,metal);
  });
  const upper=link(.23,orange), lower=link(.18,orange);
  const tool=batch(b => {
    b.sph(.21,0,0,0,dark,{seg:8});
    b.cyl(.16,.13,.29,0,-.39,0,steel,metal);
    b.cyl(.15,.15,.1,0,-.32,0,orange,metal);
    b.cyl(.11,.04,.26,0,-.65,0,dark,metal);
  });
  const arc=batch(b => {
    b.sph(.084,0,0,0,'#cefbff',{glow:4,seg:6});
    for (let k=0;k<8;k++) {
      const a=k*2.4, r=.14+(k%4)*.068;
      const p=[Math.cos(a)*r, .08+(k%3)*.07, Math.sin(a)*r];
      b.bar(p,p.map(v=>v*1.35),.014,k%2?'#ffc432':'#fff6bd',{glow:3,seg:4});
    }
  });
  const place=new THREE.Object3D(), up=new THREE.Vector3(0,1,0);
  const joint=new THREE.Vector3(), wrist=new THREE.Vector3(), axis=new THREE.Vector3(), dir=new THREE.Vector3();
  function align(mesh,i,from,to) {
    place.position.copy(from);
    place.quaternion.setFromUnitVectors(up,dir.subVectors(to,from).normalize());
    place.updateMatrix();
    mesh.setMatrixAt(i,place.matrix);
  }
  moving.push(t=>{
    arc.count=0;
    for (let i=0; i<bases.length; i++) {
      const base=bases[i];
      let best=Infinity, target=null, stage=0;
      for(let j=0;j<parts.length;j++){
        const part=parts[j];
        if(!part.visible)continue;
        const dx=part.position.x-base.x;
        if(Math.abs(dx)<Math.abs(best)) { best=dx; target=part; stage=j%6; }
      }
      if (!target) continue;
      const p=target.position, e=Math.sign(base.z-p.z);
      let reach=1-smoothstep(Math.abs(best),cars ? .95 : 1.42,cars ? 1.94 : 2.36);
      // Withdraw before a part disappears through the far end of the belt.
      reach*=smoothstep(p.x-x0,.5,1.52)*smoothstep(x1-p.x,.5,1.52);
      const phase=t*3.1+i*2.36, scan=Math.sin(phase);
      const leg=!cars && stage===0;
      const x=p.x+(cars ? -.23 + .51*scan : e*(leg ? .285 : .51));
      const y=p.y+(cars ? 1.5 : leg ? .95 : 2.09);
      const z=p.z+e*(cars ? .63 : leg ? .06 : .26);
      wrist.set(lerp(base.x+.3*scan,x,reach),
        lerp(base.y+(cars ? 2 : 2.38)+.12*Math.cos(phase),y+.65,reach),
        lerp(base.z-e*1.24,z,reach));
      // Equal-length links. The elbow lies on the upper side of the
      // intersection circle of two spheres about the shoulder and wrist.
      axis.subVectors(wrist,base);
      const h=Math.sqrt(Math.max(0,L*L-axis.lengthSq()*.25));
      axis.normalize();
      joint.copy(up).addScaledVector(axis,-axis.y).normalize().multiplyScalar(h)
        .addScaledVector(wrist,.5).addScaledVector(base,.5);
      place.scale.setScalar(1);
      align(upper,i,base,joint);
      align(lower,i,joint,wrist);
      place.quaternion.identity();
      place.position.copy(wrist);
      place.updateMatrix();
      tool.setMatrixAt(i,place.matrix);
      if (reach>.998 && Math.sin(t*7+i*2.47) > -.14) {
        place.position.y-=.64;
        place.scale.setScalar(.78+.18*Math.sin(t*19+i));
        place.rotation.y=phase;
        place.updateMatrix();
        arc.setMatrixAt(arc.count++,place.matrix);
      }
    }
    for (const mesh of [upper,lower,tool,arc]) mesh.instanceMatrix.needsUpdate=true;
    arc.visible=arc.count>0;
  });
}
