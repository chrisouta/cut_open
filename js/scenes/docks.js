import { mount, part, sides, series, metal, ivory, brass, smooth } from './rig.js';

export const DOCKS = {
  bridge: { name: 'A perch on the bell buoy', note: 'As the buoy rolls, the gull opens its wings for balance and the brass clapper swings.', camera: [-32,1.66,6,8.48,24,12,10], build: buoy },
  akron: { name: 'Flying in formation', note: 'Five wild geese hold their V beside the airship, each with a different wingbeat.', camera: [82,24,18.6,12.35,0,37,25], build: flock },
  port: { name: 'The little yellow loader', note: 'An electric pallet truck rolls out with a crate and raises it between the guide rails.', camera: [-23,1.87,-37.4,9.96,50,21,5], build: loader }
};

const red='#ca3c30', ink='#26313b', white='#f7f4e9', gold='#fbb628', {sin,cos,PI}=Math;
function start(scene,id,y){
  const [x,h,z]=DOCKS[id].camera, root=mount(scene,x,y??h,z);
  root.name='Docks '+id;
  return root;
}

function bird(parent,goose){
  const body=mount(parent,0,0,0,goose ? 1 : .756), coat=goose ? '#82644f' : white;
  const x=goose ? .807 : .352, y=goose ? .294 : .32;
  part(body,b=>{
    b.sph(.22,0,0,0,coat,{sx:2.067,sy:.963,seg:14});
    b.sph(.138,-.426,.037,0,goose ? ink : '#767880',{sx:1.55,sy:.358,rz:-.224});
    if(goose){
      b.bar([.269,.022,0],[.568,.209,0],.081,ink,{seg:11});
      b.bar([.568,.209,0],[.79,.289,0],.079,ink,{seg:11});
    } else b.sph(.137,.262,.19,0,white,{sy:1.416,rz:-.573});
    b.sph(.151,x,y,0,goose ? ink : white,{sx:1.218,seg:13});
    b.sph(.075,x+.178,y-.018,0,goose ? '#413c3a' : gold,{sx:1.841,sy:.543,seg:11});
    for(const s of sides){
      if(goose)b.sph(.069,x-.045,y-.031,s*.129,ivory,{sz:.38});
      b.sph(.021,x+.048,y+.03,s*.142,'#16191b');
      b.sph(.007,x+.052,y+.039,s*.159,white);
      if(!goose){
        b.cyl(.015,.021,.167,0,-.339,s*.057,'#cf8747');
        b.sph(.048,.019,-.346,s*.052,gold,{sx:1.383,sy:.303});
      }
    }
  });
  const wings=sides.map(s=>part(body,b=>{
    b.sph(.233,-.03,0,s*.339,goose ? '#92745e' : '#c1c6c8',{sy:.259,sz:1.964,seg:13});
    for(let i=0;i<6;i++)b.sph(.062,.066-i*.049,0,s*(.659-i*.026),i%2 ? '#514840' : ink,{sy:.391,sz:5.688,ry:-s*(.179+.13*i),seg:12});
  },.012,.077,s*.146));
  return {body, flap(angle,fold){
    wings.forEach((wing,i)=>wing.rotation.set(-sides[i]*angle,-sides[i]*fold,0,'YXZ'));
  }};
}

function flock(scene){
  const root=start(scene,'akron'), birds=series(5,()=>bird(root,true));
  return t=>birds.forEach(({body,flap},i)=>{
    const row=Math.ceil(i/2), z=(i%2 ? 1 : -1)*row*1.27, a=t*(8.05+.236*i)+2.35*i;
    body.position.set(1.96-1.963*row+.265*sin(t*1.467+i),.183*cos(a)+.343*sin(t*1.631+i*.338),z+.154*sin(t*.891+i));
    body.rotation.set(.116*sin(t*.863+i*.374),-.069*cos(t*.85),.093*sin(t*1.2+i*.6));
    flap(.177+.887*sin(a)*(.665+.335*sin(t*1.313+i)),.14);
  });
}

function buoy(scene){
  const root=start(scene,'bridge',0), tower=mount(root,0,0,0);
  part(root,b=>{
    for(const r of [1.32,1.72])b.tor(r,.018,0,.033,0,'#a4d8de',{rx:PI/2,seg:35});
  });
  part(tower,b=>{
    b.lathe([[.03,-.456],[.782,-.413],[1.144,-.061],[1.144,.25],[.936,.494],[.014,.494]],0,0,0,red,{seg:28});
    b.cyl(1.163,1.163,.147,0,.066,0,white,{seg:26});
    b.tor(.956,.039,0,.486,0,ink,{rx:PI/2,seg:28});
    series(4,(_,q)=>{
      b.bar([.614*cos(q),.48,.614*sin(q)],[.301*cos(q),2.226,.301*sin(q)],.051,red,{seg:7});
      b.bar([.61*cos(q),.48,.61*sin(q)],[.523*cos(q),.973,.523*sin(q)],.056,white,{seg:8});
    });
    b.cyl(.433,.476,.112,0,2.178,0,red,{seg:15});
    b.cyl(.184,.193,.318,0,2.29,0,'#bdfade',{glow:1.072,seg:13});
    b.cyl(.194,.273,.127,0,2.608,0,ink,{seg:13});
    b.bar([0,2.216,0],[0,1.831,0],.046,ink);
    b.lathe([[.009,1.879],[.218,1.792],[.263,1.46],[.36,1.35],[.36,1.318],[.301,1.332],[.206,1.527],[.05,1.712]],0,0,0,brass,{metal:.632,seg:21});
  });
  const clapper=part(tower,b=>{
    b.bar([0,0,0],[0,-.483,0],.018,ink);
    b.sph(.082,0,-.491,0,brass,metal);
  },0,1.667,0);
  const gull=bird(tower,false);
  gull.body.position.y=3.0;
  return t=>{
    const a=2.443*t;
    tower.rotation.set(.061*sin(a*.515),.073*sin(a*.31),.157*sin(a));
    tower.position.y=.054*cos(a);
    clapper.rotation.z=.51*cos(a);
    gull.body.rotation.z=-tower.rotation.z*.78;
    const spread=smooth(.353+.707*sin(.588*a));
    gull.flap(.163+spread*.487*(1+sin(11*t)),.083+1.191*(1-spread));
  };
}

function loader(scene){
  const root=start(scene,'port',.403), cart=mount(root,0,0,0);
  part(root,b=>{
    for(const s of sides)for(let i=0;i<6;i++)b.box(1.02,.023,.118,-3.93+1.499*i,0,s*1.122,white);
  });
  part(cart,b=>{
    b.box(2.136,.414,1.287,0,.316,0,ink);
    b.box(1.989,.376,1.321,-.084,.665,0,gold);
    b.box(.632,.64,1.239,-.719,.994,0,gold);
    b.box(.431,.297,1.22,-.716,1.619,0,ink);
    for(const s of sides){
      b.box(.099,2.847,.092,.962,.193,s*.481,ink);
      b.box(.083,2.71,.064,1.021,.193,s*.478,'#c6ccd0',metal);
      b.bar([.451,.887,s*.402],[.887,1.836,s*.402],.059,ink);
      b.box(.311,.127,.062,-.656,1.699,s*.593,'#86dbe5',{glow:.66});
      b.box(.91,.077,.032,-.181,.836,s*.661,ink);
    }
    b.box(.103,.13,1.051,.966,2.91,0,ink);
    b.rod(.145,.076,-.716,1.951,0,'y',ink);
    for(const s of sides){
      for(let j=0;j<4;j++) b.box(.331,.028,.03,-.703,1.191+j*.069,s*.613,ink);
      b.box(.442,.062,.047,.044,.783,s*.663,'#eee8c2');
      b.rod(.102,.121,.137,.996,s*.359,'y',ink);
      b.rod(.075,.12,.137,1.087,s*.359,'y',red);
    }
    b.cyl(.082,.097,1.789,.939,.27,0,gold);
  });
  const scanner=part(cart,b=>{
    b.cyl(.128,.128,.145,0,0,0,'#426171',{seg:15});
    b.cyl(.133,.14,.024,0,.142,0,'#8e9ba8',{seg:15});
    b.box(.071,.046,.048,0,.051,.114,'#ffc635',{glow:1.665});
  },-.716,1.982,0);
  const lift=part(cart,b=>{
    b.box(.171,.658,1.112,1.112,0,0,ink);
    for(const s of sides)b.box(1.208,.085,.134,1.71,0,s*.318,ink);
    b.box(1.096,1.064,1.133,1.761,.085,0,'#c68c51');
    for (const s of sides){
      for(const h of [.097,1.047])b.box(1.138,.114,1.21,1.762,h,0,'#935e31');
      b.box(.09,1,.09,1.761+s*.431,.12,.559,'#965435');
      b.box(.071,1.124,1.178,1.761+s*.302,.078,0,'#53918a');
      b.box(.267,.238,.023,1.761,.508,s*.573,ivory);
      for(let j=0;j<6;j++)b.box(.012,.153,.008,1.677+j*.034,.544,s*.587,ink);
    }
  });
  const wheels=series(4,i=>{
    const s=i%2 ? 1 : -1;
    return part(cart,b=>{
      b.rod(.348,.191,0,0,0,'z',ink,{seg:17});
      b.rod(.192,.212,0,0,0,'z',gold,{seg:12});
      series(5,(_,a)=>b.rod(.026,.236,.127*cos(a),.127*sin(a),0,'z',ink));
    },i<2 ? -.741 : .682,.343,s*.604);
  });
  return t=>{
    const a=t*.834, x=-.566+1.588*sin(a);
    cart.position.x=x;
    scanner.rotation.y=5.21*t;
    lift.position.y=.182+1.795*smooth(.527+.61*sin(a-.73));
    wheels.forEach(w=>w.rotation.z=-x/.348);
  };
}
