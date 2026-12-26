// Local coordinates, metres. Each encounter is sampled at absolute model time.
import { DynamicDrawUsage } from 'three';
import { mount, part, copies, series, sides, smooth, tau, ivory, dark, brass, metal } from './rig.js';

export const OCEAN = {
  aquarium: { name: 'A house with waving walls', note: 'Two clownfish weave between the pink tentacles of their anemone.', camera: [-65,7.14,-4.58,4.25,9,7,-3.60], build: reef },
  deep: { name: 'Lanterns in the current', note: 'Watch the jellyfish squeeze their bells. Their long ribbons trail behind each pulse.', camera: [-26,19,3,14,12,8,7.8], build: bloom },
  icebreaker: { name: 'The spiral tusk', note: 'A narwhal glides beneath the ice with a smaller companion tucked alongside.', camera: [57,-9.64,5.92,11.32,3,6,7.99], build: narwhals },
  seatunnel: { name: 'Parting the shoal', note: 'The silver fish open a path for a turtle and close ranks behind its shell.', camera: [-14,-4.14,4,7.6,10,14,8.1], build: turtle },
  mechwhale: { name: 'Wings beneath the waves', note: 'A ripple travels from the centre of the ray to the tips of its wings.', camera: [18,-12.5,1,10.8,14,16,7], build: ray },
  'oil-platform': { name: 'Eight arms on the pipeline', note: 'An octopus feels along a pipe, curling its arms around the fittings.', camera: [88,-215.2,2.4,9.3,17,11,13], build: octopus },
  polar: { name: 'Upside down under the ice', note: 'The seal rolls over to inspect the underside of the ice. Bubbles mark its path.', camera: [-24,-17.8,2,7.42,37,11,6], build: seal },
  lighthouse: { name: 'A beak full of breakfast', note: 'A puffin brings silver fish to a hungry chick on the rocks below the light.', camera: [36,1.58,8,5.1,13,12,11], build: puffin }
};

const {sin,cos,PI}=Math, black='#152333', white='#f5fbfb', peach='#ff8740';
function start(scene, id, height) {
  const [x,y,z]=OCEAN[id].camera, root=mount(scene,x,height??y,z);
  root.name='Ocean '+id;
  return root;
}
function eye(b,x,y,z,r){
  b.sph(r,x,y,z,black,{seg:10});
  b.sph(.295*r,x+.28*r,y+.55*r,z+Math.sign(z)*.69*r,white,{seg:6,glow:.55});
}
function bubbles(root, x, y, z, k, n=18) {
  return copies(root,n,b=>b.sph(.047,0,0,0,'#aae5f4',{glow:.35,seg:7}),(o,i,t)=>{
    const u=(i/n+t*(.21+.047*(i%3)))%1;
    o.position.set(x+k*(.177*sin(i*3.1+u*5)+u*.25),y+k*2.7*u,z+.187*k*cos(i*12));
    o.scale.setScalar(k*(.43+.33*(i%3))*sin(PI*u)+.0001);
  });
}

function reef(scene){
  const root=start(scene,'aquarium',6.03);
  part(root,b=>{
    for(const s of sides)b.sph(.61,s*.492,.175,0,'#9b795a',{sx:1.26,sy:.58,seg:11});
    b.sph(.84,0,.346,0,'#d94c68',{sy:.354,seg:15});
    series(20,(i,a)=>{
      const x=1.071*cos(a),z=.594*sin(a);
      b.sph(.104,x,.253,z,i%2 ? '#f0915f' : '#ba50a7',{sy:1.53,seg:8});
    });
  });
  const arms=copies(root,66,b=>{
    b.cyl(.039,.071,.578,0,0,0,'#e7658a',{seg:7});
    b.sph(.067,0,.59,0,'#ffb9ac',{sy:1.21,glow:.17});
  },(m,i,t)=>{
    const a=2.4*i,r=Math.sqrt(i/66), q=t*2.52+i*.103;
    m.position.set(.764*r*cos(a),.517-.138*r*r,.62*r*sin(a));
    m.rotation.set(.55*r*sin(a),0,.212*sin(q)-.52*r*cos(a));
    m.scale.y=.718+.42*(i%5)/5;
  });
  const fish=sides.map((s,i)=>{
    const body=mount(root,0,0,0,i ? .726 : 1);
    part(body,b=>{
      b.sph(.221,0,0,0,'#ff6717',{sx:1.85,sz:.576,seg:18});
      for(const x of [-.203,.15]){
        const r=x<0 ? .197 : .21;
        for(const [w,c,d] of [[.118,black,0],[.083,white,.004]])b.rod(r+d,w,x,0,0,'x',c,{sz:.57,seg:18});
      }
      b.sph(.12,-.08,.165,0,'#e75216',{sx:1.764,sz:.198});
      for(const e of sides){
        eye(b,.287,.05,e*.081,.042);
        b.sph(.079,.012,-.051,e*.134,peach,{sx:1.52,sz:.316,ry:e*.365,rz:.286});
      }
    });
    const tail=part(body,b=>{
      b.sph(.139,-.086,0,0,black,{sx:.74,sz:.139});
      b.sph(.12,-.063,0,0,peach,{sx:.85,sz:.218});
    },-.334,0,0);
    return t=>{
      const a=.898*t+i*PI;
      body.position.set(.838*sin(a),1.277+.224*sin(t*1.72+i*3),.47*cos(a));
      body.rotation.set(.127*sin(a),Math.atan2(.47*sin(a),.838*cos(a)),.154*sin(a*3),'YXZ');
      tail.rotation.y=.689*sin(t*13+i);
    };
  });
  const fizz=bubbles(root,-1.23,.38,-.31,.86);
  return t=>{arms(t);fizz(t);for(const move of fish)move(t);};
}

function bloom(scene){
  const root=start(scene,'deep');
  const drift=series(5,i=>{
    const k=[1.06,.676,.8,.495,.389][i], jelly=mount(root,0,0,0,k);
    const color=i%2 ? '#85e3fd' : '#ff81b3';
    const cap=part(jelly,b=>{
      b.sph(1,0,0,0,color,{sy:.864,seg:20,half:1,glow:.37});
      series(14,(_,a)=>{
        b.sph(.24,.833*cos(a),-.051,.833*sin(a),color,{sy:.75,glow:.35});
        b.sph(.075,.844*cos(a),.448,.844*sin(a),ivory,{glow:1.44});
      });
      b.tor(.977,.042,0,.034,0,white,{rx:PI/2,glow:1.27,seg:28});
      b.sph(.613,0,-.116,0,'#cb579a',{sy:.45,glow:.312});
    });
    const strands=part(jelly,b=>{
      series(11,(j,a)=>{
        let p=[.644*cos(a),0,.644*sin(a)];
        for(let l=1;l<7;l++){
          const v=a+.26*sin(l*1.28+j), y=-l*(.242+j%4*.064);
          const next=[.617*cos(v),y,.617*sin(v)];
          b.bar(p,next,.05-l*.005,j%2 ? '#f3aadc' : '#b4eef7',{glow:.549});
          p=next;
        }
      });
      for(const s of sides)for(let l=0;l<9;l++) b.sph(.15,s*.197+.102*cos(l*1.21+s),-.24*l,0,'#e98ac1',{sx:.763,sy:1.61,rz:.484*sin(l),glow:.487});
    });
    return t=>{
      const q=2.12*t+i*1.6,pulse=.5+.5*cos(q);
      jelly.position.set([-.53,-3.26,2.4,4.6,-4.74][i]+.44*sin(q*.276),[1,-.28,1.2,-1.27,1.73][i]+.462*sin(q)+.497*sin(q*.32),i ? -1.32+.69*sin(q*.253) : .39);
      cap.scale.set(1.088-pulse*.262,.815+.34*pulse,1.088-pulse*.262);
      strands.rotation.set(.193*sin(q-.61),.155*cos(q*.426),.268*sin(q-.475));
      strands.scale.y=.86+.164*sin(q-.74);
    };
  });
  const dust=copies(root,67,b=>b.sph(.037,0,0,0,'#b4ffff',{glow:1.1,seg:5}),(m,i,t)=>{
    m.position.set(6*sin(i*1.102)+.55*cos(t*.76),3.7*sin(i*8.14+t*.11),-2+3.4*cos(i));
    m.scale.setScalar(.66+.346*sin(i+t));
  });
  return t=>{for(const move of drift)move(t);dust(t);};
}

// Both mammals use a tapered profile and paddle from the shoulders. The whale
// bends its tail vertically, while the seal sweeps its hind flippers sideways.
function swimmer(root,k,isSeal,tusk){
  const mammal=mount(root,0,0,0,k);
  const coat=isSeal ? '#967e6e' : tusk ? '#819eb0' : '#b3c9ce';
  part(mammal,b=>{
    const profile=[[.143,-1.23],[.226,-.904],[.367,-.53],[.436,-.079],[.444,.353],[.392,.696],[.318,.985],[.174,1.135],[.008,1.173]];
    b.lathe(profile,0,0,0,coat,{rz:-PI/2,seg:32});
    // Fade to a pale belly directly on the body, without intersecting shells.
    for(let i=0;i<b.p.length;i+=3) {
      const light=.49*smooth(-.86-b.p[i+1]*5.77);
      for(let j=0;j<3;j++) b.c[i+j]+=light*(1-b.c[i+j]);
    }
    if(isSeal)b.sph(.344,.925,.058,0,coat,{sx:1.168,seg:16});
    for (const s of sides) {
      if(isSeal)eye(b,1.128,.104,s*.276,.061);
      else eye(b,.893,.04,s*.349,.055);
      series(30,i=>{
        const x=-.76+i*.053, angle=.58+.548*cos(i*2.39)*(isSeal ? 1.65 : 1);
        const j=profile.findIndex(p=>p[1]>x), [r,y]=profile[j-1];
        const radius=r+(profile[j][0]-r)*(x-y)/(profile[j][1]-y)-.0037;
        const mark=isSeal ? (i%2 ? '#716558' : '#cbb49f') : (i%3 ? '#536877' : '#e5ecec');
        b.sph(.022+.013*(i%3),x,radius*sin(angle),s*radius*cos(angle),mark,
          {seg:7,sx:1.168,sz:.21,rx:-s*angle});
      });
      if(isSeal){
        b.sph(.143,1.245,-.024,s*.084,'#d7c7ae',{sx:1.04,sy:.784});
        for(let l=0;l<4;l++)b.bar([1.305,.026-.037*l,s*.139],[1.389,.104-.082*l,s*.392],.006,white);
      }
    }
    if(isSeal)b.sph(.078,1.368,.055,0,black,{sz:1.22,sy:.692});
    if(tusk){
      b.cyl(.002,.067,1.664,1.954,.077,.034,ivory,{rz:-PI/2,mid:true,seg:12});
      let p=[1.127,.137,.034];
      series(78,j=>{
        const a=j*.788,r=.069*(1-j/78);
        const q=[1.127+.021*j,.077+r*cos(a),.034+r*sin(a)];
        b.bar(p,q,.009,'#ae805e',{seg:4});
        p=q;
      });
    }
  });
  const tail=part(mammal,b=>{
    b.lathe([[.034,-.663],[.111,-.478],[.178,.049]],0,0,0,coat,{rz:-PI/2,seg:13});
    for(const s of sides)b.sph(.168,-.61,0,s*.276,coat,{sy:.283,sz:2.081,ry:-s*(isSeal ? 1.05 : .413),seg:12});
  },-1.173,0,0);
  const fins=sides.map(s=>part(mammal,b=>b.sph(.135,-.145,0,s*.199,coat,{sy:.373,sz:2.414,ry:-s*.65,seg:12}),.432,-.082,s*.362));
  return (q,x,y,z,yaw,roll)=>{
    mammal.position.set(x,y,z);
    mammal.rotation.set(roll,yaw,.12*cos(q*2),'YZX');
    tail.rotation.set(0,isSeal ? .5*sin(q*4) : 0,isSeal ? .083 : .516*sin(q*3.1));
    fins.forEach((f,i)=>f.rotation.x=sides[i]*(.371+.616*sin(q*3.19+i*.19)));
  };
}

function narwhals(scene){
  const root=start(scene,'icebreaker');
  const big=swimmer(root,1.37,false,true), small=swimmer(root,.775,false,false);
  const mist=bubbles(root,-2.61,-2.12,-2.16,1.47);
  return t=>{
    const q=.677*t;
    big(q,-.22+.737*sin(q),.453+.495*sin(2*q),-.77,.14*sin(q),.173*cos(q));
    small(q-.9,-.856+.863*sin(q-.65),-.829+.411*sin(2*q-.9),1.217,-.201+.13*sin(q),-.14*cos(q));
    mist(t);
  };
}
function seal(scene){
  const root=start(scene,'polar'), swim=swimmer(root,1.176,true,false);
  const trail=bubbles(root,-1.81,-.19,-.273,1.22,28);
  return t=>{
    const q=t*.799, phase=(q/tau)%1;
    swim(q,.855*sin(q),.523*sin(q*2),.621*cos(q),-.182+.31*cos(q),tau*smooth((phase-.133)*1.54));
    trail(t);
  };
}

function turtle(scene){
  const root=start(scene,'seatunnel'), turtle=mount(root,0,0,0), green='#65a971', edge='#4e5e37';
  part(turtle,b=>{
    b.sph(.637,0,0,0,edge,{sx:1.262,sy:.671,half:1,seg:18});
    b.sph(.637,0,0,0,'#d6b66e',{sx:1.262,sy:.264,half:1,rx:PI,seg:18});
    series(7,(i,a)=>{
      b.sph(.249,.502*cos(a),.291,.374*sin(a),i%2 ? '#8b923c' : '#9a7639',{sx:1.02,sy:.461,ry:-a,rz:-.647,seg:8});
    });
    b.sph(.289,0,.39,0,'#a8a247',{sx:1.321,sy:.32,seg:10});
    b.sph(.229,.827,-.024,0,green,{sx:1.431,sy:1.21,half:1,seg:14});
    b.sph(.229,.827,-.024,0,ivory,{sx:1.431,sy:.691,half:1,rx:PI,seg:14});
    for(const s of sides){
      eye(b,.954,.078,s*.184,.047);
      b.sph(.173,-.61,-.024,s*.41,green,{sy:.3,sz:1.4,ry:-s*.75});
    }
  });
  const fins=sides.map(s=>part(turtle,b=>{
    b.sph(.209,-.104,0,s*.358,green,{sy:.304,sz:2.1,ry:-s*.34,seg:13});
    for(let i=0;i<5;i++)b.sph(.042,-i*.056,.056,s*(.184+.099*i),edge,{sy:.337,sz:.89});
  },.366,.028,s*.37));
  const shoal=copies(root,61,b=>{
    b.sph(.067,0,0,0,'#a2dbf4',{sx:2.742,sz:.652,metal:.17,glow:.22});
    b.sph(.069,.184,0,0,'#faca40',{sx:.654,sz:.257});
    for(const s of sides)b.sph(.016,-.11,.011,s*.032,black);
  },(m,i,t)=>{
    const a=t*.956+i*2.39996,x=4.2*cos(a), z=1.53*sin(a)+.328*sin(i*3.61),y=.75*sin(i*6.96);
    m.position.set(x,y+Math.sign(y+.001)*1.03*Math.exp(-.4*x*x),z);
    m.rotation.set(.14*sin(6*t+i),Math.atan2(1.53*cos(a),4.2*sin(a))+.17*sin(15*t+i),.126*sin(t*4+i));
    m.scale.setScalar(.81+(i%6)*.097);
  });
  return t=>{
    turtle.position.set(.428*sin(t),.133*sin(3*t),.41*cos(t));
    turtle.rotation.set(.129*sin(2*t),-.535+.157*cos(t),.117*cos(t*3));
    fins.forEach((f,i)=>f.rotation.x=sides[i]*(.34+.828*cos(t*3)));
    shoal(t);
  };
}

function ray(scene){
  const root=start(scene,'mechwhale'), manta=mount(root,0,0,0), blue='#254868';
  part(manta,b=>{
    b.sph(.881,0,0,0,blue,{sx:1.324,sy:.322,seg:22});
    b.sph(.788,.063,-.11,0,white,{sx:1.329,sy:.273,seg:20});
    b.cyl(.013,.161,.46,-.651,.11,0,blue,{rz:.62,seg:7});
    b.cyl(.012,.065,2.38,-2.14,0,0,blue,{mid:true,rz:PI/2});
    for(const s of sides){
      b.sph(.289,.832,.012,s*.45,blue,{sx:1.796,sy:.529,sz:.439,ry:-s*.3,seg:11});
      b.sph(.116,.729,.12,s*.493,white);
      eye(b,.769,.148,s*.538,.078);
    }
  });
  // Each cross section keeps its own phase. The normals follow the slope of
  // the travelling wave, so the highlight sweeps all the way to the wing tip.
  const wings=part(manta,b=>{
    for(const s of sides) {
      for(const [color,side] of [[blue,-1],[white,1]]) {
        const at=b.p.length, first=b.i.length;
        b.sph(1,0,0,0,color,{half:1,seg:28});
        for(let i=at;i<b.p.length;i+=3){
          const u=(b.p[i+2]+1)*.5, width=.99-.768*u;
          b.p[i]=b.p[i]*width-.315*u+.147*sin(u*PI);
          b.p[i+1]*=-side*(.183-.132*u);
          b.p[i+2]=s*(.28+2.811*u);
          b.n[i]/=width;
          b.n[i+1]*=-side/(.183-.132*u);
          b.n[i+2]*=s/1.4055;
        }
        // An odd number of reflections reverses the winding.
        if(side===s) for(let j=first;j<b.i.length;j+=3) {
          const swap=b.i[j];
          b.i[j]=b.i[j+1];
          b.i[j+1]=swap;
        }
      }
      for(let i=0;i<13;i++){
        const u=.159+.567*((i*7)%13)/13, x=.119*sin(i*7.11)-.15*u;
        b.sph(.047+(i%3)*.016,x,.17-.104*u,s*(.28+2.811*u),'#8fbdc4',{sy:.354,seg:6});
      }
    }
  });
  const {position,normal}=wings.geometry.attributes, base=position.array.slice(), norm=normal.array.slice();
  position.setUsage(DynamicDrawUsage);
  normal.setUsage(DynamicDrawUsage);
  return t=>{
    const a=2.1*t;
    manta.rotation.set(.144*sin(a*.511),-.474+.234*sin(a*.29),.093*cos(a));
    manta.position.set(.491*sin(a*.513),.354*sin(a),.33*cos(a*.41));
    for(let i=0;i<base.length;i+=3){
      const z=base[i+2], u=(Math.abs(z)-.28)/2.811, q=a-1.833*u;
      position.array[i+1]=base[i+1]+1.16*u*u*sin(q);
      normal.array[i+2]=norm[i+2]-norm[i+1]*Math.sign(z)*.413*u*(2*sin(q)-1.833*u*cos(q));
    }
    position.needsUpdate=normal.needsUpdate=true;
  };
}

function octopus(scene){
  const root=start(scene,'oil-platform',-217), rust='#db5943';
  part(root,b=>{
    b.rod(.492,12,0,.531,0,'x','#52677a',{seg:22,metal:.415});
    for(const x of [-3.02,1.941,2.21]){
      b.rod(.604,.126,x,.531,0,'x','#d7902b',{...metal,seg:18});
      series(10,(_,q)=>b.rod(.065,.21,x,.531+.533*cos(q),.533*sin(q),'x',dark,metal));
    }
    series(16,(i,a)=>b.rock(.356+.167*sin(i),3*cos(a),.061,1.32*sin(a),i%2 ? '#88786d' : '#596473'));
  });
  const squid=mount(root,0,1.21,.117);
  const head=part(squid,b=>{
    b.sph(.652,-.08,.729,-.18,rust,{sy:1.12,seg:19});
    b.sph(.573,0,.264,.098,'#de5237',{sy:.848,seg:16});
    for(const s of sides){
      b.sph(.184,s*.323,.481,.437,ivory,{seg:13});
      b.sph(.111,s*.321,.498,.574,brass,{seg:12});
      b.sph(.082,s*.32,.5,.645,black,{sx:1.17,sy:.664});
      b.sph(.023,s*.337,.533,.715,white);
    }
    series(20,(i,a)=>b.sph(.037+.014*(i%3),-.08+.56*cos(a),1.008+.06*sin(i*13.85),-.18+.57*sin(a),'#fa8966'));
  });
  // A chain of short segments lets the last few suckers curl back upward.
  const arms=copies(squid,8*16,b=>{
    b.sph(.147,0,0,0,rust,{seg:9});
    b.sph(.061,0,-.116,.053,'#ffb897',{seg:7});
  },(m,i,t)=>{
    const j=i%16,k=i>>4,u=j/15,a=k*tau/8+.17*sin(t*2.71+j*.36+k)*u,r=.29+u*1.49;
    const z=r*sin(a),fall=smooth((Math.abs(z)-.279)*1.78),curl=smooth((u-.56)*2.272)*(.39+.443*sin(t*2.32+k*3.89));
    m.position.set(r*cos(a)-.43*curl*cos(a),.073-.123*u-.827*fall+curl,z-.43*curl*sin(a));
    m.scale.setScalar(1.71-u*1.046);
    m.rotation.set(.33+curl*1.41,PI/2-a,0,'YXZ');
  });
  return t=>{
    head.rotation.set(.053*sin(2*t),.263*sin(1.36*t),.093*sin(1.024*t));
    head.scale.y=1+.07*sin(3.296*t);
    arms(t);
  };
}

function puffin(scene){
  const root=start(scene,'lighthouse',.587), deep='#253044';
  part(root,b=>{
    b.cyl(1.58,2.12,1.3,0,-1.34,0,'#685e5a',{seg:11});
    b.cyl(1.492,1.586,.103,0,-.107,0,'#869242',{seg:13});
    series(28,(i,a)=>{
      b.rock(.206+.07*sin(i),1.614*cos(a),-.116,1.614*sin(a),i%2 ? '#94877c' : '#726b68');
      if(i%3)b.bar([1.37*cos(a),0,1.37*sin(a)],[1.474*cos(a),.118+.127*cos(a*3),1.473*sin(a)],.024,'#a4a73a');
    });
    series(18,(i,a)=>b.bar([.654+.466*cos(a),.053,.445*sin(a)],[.654+.427*cos(a+.931),.113+.062*(i%2),.49*sin(a+.931)],.039,i%2 ? '#884632' : '#d59a50'));
  });
  const adult=mount(root,-.481,0,0);
  part(adult,b=>{
    const half={half:1,seg:16};
    b.sph(.367,.055,.54,0,deep,{...half,rz:PI/2,sy:1.18,sx:1.361});
    b.sph(.367,.055,.54,0,white,{...half,rz:-PI/2,sy:.99,sx:1.361});
    for(const s of sides){
      b.sph(.227,-.149,.556,s*.266,deep,{sy:1.427,sz:.51,rz:-.466,seg:15});
      b.cyl(.045,.037,.27,0,.041,s*.131,peach);
      b.sph(.109,.041,.045,s*.131,peach,{sx:1.474,sy:.389});
    }
  });
  const head=part(adult,b=>{
    b.sph(.328,0,0,0,deep,{sx:1.09,seg:17});
    for(const s of sides){
      b.sph(.208,.091,.013,s*.211,ivory,{sx:1.183,sy:1.067,sz:.537,seg:14});
      b.sph(.091,.146,.039,s*.316,peach,{sz:.28});
      eye(b,.146,.038,s*.335,.061);
    }
    b.sph(.159,.376,-.047,0,'#ea4d24',{sx:1.487,sz:.647,seg:13});
    b.sph(.169,.292,-.038,0,'#ffce44',{sx:.642,sz:.737,seg:12});
    b.sph(.13,.255,-.041,0,deep,{sx:.758,sz:1.138,seg:12});
    for(let j=0;j<3;j++){
      const x=.367+.067*j;
      b.sph(.039,x,-.171,.126,'#9bced5',{sy:2.899,rz:.139*j});
      b.sph(.033,x-.012,-.289,.126,'#5d8195',{sx:1.293,sz:.574});
      b.sph(.009,x,-.109,.162,black);
    }
  },.012,1.091,0);
  const chick=part(root,b=>{
    b.sph(.269,0,.18,0,'#6a747b',{sy:1.179,seg:12});
    b.sph(.221,-.026,.474,0,'#474d58',{seg:14});
    b.sph(.087,-.227,.478,0,'#efa342',{sx:1.38,sy:.794});
    for(const s of sides){
      eye(b,-.133,.51,.172*s,.042);
      b.sph(.121,.026,.188,s*.233,'#505869',{sy:1.24,sz:.527});
    }
  },.704,.148,0);
  return t=>{
    const offer=smooth(.399+.835*sin(1.667*t));
    head.rotation.set(.137*cos(t*4),-.472*(1-offer),-.131-.46*offer);
    head.position.set(.012+.212*offer,1.091-.101*offer,0);
    chick.scale.y=.99+.093*sin(10*t)+.126*offer;
    chick.rotation.z=-.122+.215*offer;
  };
}
