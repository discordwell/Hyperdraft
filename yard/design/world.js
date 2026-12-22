import * as THREE from 'three';
import { joint, part, ink, brass, ivory, eagle } from './models.js';

const lines = [
  [0x372389, 0xff9759, 0x67305b, 0x382253],
  [0x344e9d, 0xffcb99, 0x43567a, 0x303461],
  [0x12506a, 0xbdef88, 0x28605b, 0x224653],
];
const spots = [
  [0x492839, 0xffb869, 0x62576a, 0x211e32],
  [0x4d3034, 0xff782f, 0x715657, 0x2a1b29],
  [0x051338, 0x6398ae, 0x243649, 0x081728],
  [0x240e36, 0xef5474, 0x693449, 0x23172d],
  [0x090f33, 0x7169cf, 0x333562, 0x101533],
  [0x2c1425, 0xff9237, 0x504153, 0x261d32],
  [0x140b26, 0xc93e65, 0x3b2942, 0x1b1329],
];

function mine(root, mouth, dark, layers) {
  const glow = mouth ? 0xff4075 : 0xffb338;
  for (let bay=-6; bay<=6; bay++) {
    const frame=joint(root,bay*4,0,-6);
    part(frame,'box',dark,0,3,0,.52,10,.72);
    part(frame,'box',dark,2,3,-.5,.31,7,.34).rotation.z=bay%2 ? .68 : -.68;
    part(frame,'box',ink,2,4.6,0,4,.43,.54);
    part(frame,'box',glow,2,4.36,0,2.9,.11,.27);
    for (let strand=1; strand<=5; strand++) {
      const cord=joint(frame,strand*.65,4.4,.2);
      const length=1.9+Math.sin(strand*13+bay*23)*1.35;
      layers.push(time=>{cord.rotation.z=.09*Math.sin(time*1.6+strand+bay);});
      if (mouth) {
        for (let bead=0; bead<10; bead++) {
          part(cord,'ball',bead%2 ? 0x782b4c : 0x512141,.18*Math.sin(bead*.67+strand),-length*bead/10,0,.37-bead*.024,.45,.25);
        }
      } else {
        part(cord,'tube',ink,0,-length/2,0,.05,length,.05);
        part(cord,'cone',dark,0,-length,0,.47,.44,.47);
        part(cord,'ball',glow,0,-length-.21,0,.24,.28,.24);
      }
    }
  }
  for (const depth of [-2.3,1.9]) {
    part(root,'box',ink,0,-.02,depth,60,.04,.57);
    for (let bar=-65; bar<=65; bar++) part(root,'box',dark,bar*.37,0,depth,.15,.04,.58).rotation.y=.39;
  }
}

function tunnels(root, act, dark, layers) {
  const clock = act === 4, glow = clock ? 0x48efff : 0xff6626;
  part(root,'box',dark,0,4,-13,90,10,1);
  for (let row=0; row<4; row++) {
    part(root,'tube',row%2 ? ink : 0x584051,0,4.61+row*.6,-6,.55,80,.55).rotation.z=Math.PI/2;
  }
  for (let index=-6; index<=6; index++) {
    const bay=joint(root,index*5.2,2.46,-7);
    const wheel=joint(bay);
    part(bay,'tube',dark,0,0,0,4.51,1,4.51).rotation.x=Math.PI/2;
    part(bay,'ring',clock ? 0x484277 : 0x923f34,0,0,.53,4.42,4.42,2);
    part(bay,'ring',clock ? 0x377098 : glow,0,0,.65,3.8,3.8,1);
    for (let spoke=0; spoke<12; spoke++) {
      const blade=joint(wheel);
      blade.rotation.z=spoke*Math.PI/6;
      part(blade,'box',clock ? 0x646496 : 0x68424b,0,clock ? 1.45 : .85,.72,clock ? .12 : .49,clock ? .39 : 1.52,.15).rotation.y=clock ? 0 : .57;
    }
    if (clock) {
      part(wheel,'box',0x3979ac,0,.82,.84,.094,1.66,.084);
      part(wheel,'box',0x7676aa,.56,0,.84,1.18,.14,.09);
    }
    part(bay,'rock',clock ? 0x4c4c91 : 0xa76046,0,0,.89,.76,.76,.39);
    layers.push((time,decay)=>{wheel.rotation.z=(time*(clock ? -.37 : 1.3)+decay*6)*(index%2 ? -1 : 1);});
    if (clock) {
      const flakes=Array.from({length:24},(_,piece)=>{
        const angle=piece*Math.PI/12;
        const rust=part(bay,'rock',piece%2 ? 0xb65528 : 0x6a2e28,2*Math.cos(angle),2*Math.sin(angle),.74,1,1,1);
        rust.rotation.z=angle;
        return rust;
      });
      layers.push((time,decay)=>flakes.forEach((rust,piece)=>{
        const spread=Math.min(1,Math.max(0,decay*2-(piece*7%24)/24));
        rust.scale.set(.42,.68,.23).multiplyScalar(spread);
        rust.position.y=2*Math.sin(piece*Math.PI/12)-spread**4*(piece%4)*.42;
      }));
    }
    part(bay,'box',dark,2.6,0,1,.86,8,1.12);
    part(bay,'box',glow,2.6,.11,1.58,.14,3,.08);
    for (let slat=0; slat<13; slat++) {
      part(bay,'box',dark,slat*.4,-2.46,9.8,.29,.054,1.08);
      part(bay,'box',glow,slat*.4,-2.477,9.8,.405,.029,1.01);
    }
  }
}

function district(root, act, dark, layers) {
  const lamp = act === 2 ? 0x52ffad : 0xffb134;
  for (let index=-16; index<=16; index++) {
    const left = index * 2.6;
    const height = 5 + 3*Math.sin(index*49) + 2*Math.cos(index*7);
    part(root,'box',dark,left,height/2,-18,2.65,height,3);
    for (const side of [-1,1]) {
      part(root,'tube',dark,left+side*.9,height,-18,.65,2.7,.65);
      part(root,'cone',dark,left+side*.9,height+2,-18,.71,2,.71);
    }
    part(root,'box',dark,left,-.03,0,.041,.03,60);
    part(root,'box',dark,0,-.03,left,90,.03,.041);
    for (const depth of [-2.6,2.6]) {
      part(root,'box',dark,left,0,depth,2.61,.05,.47);
      for (let rib=0; rib<9; rib++) part(root,'box',0x585061,left+rib*.289,.031,depth,.074,.045,.41);
    }
  }
  for (let index=-6; index<=6; index++) {
    const left = index * 5.8, height = 4 + 2*Math.sin(index*4.2);
    const tower = joint(root,left,0,-10);
    part(tower,'box',dark,0,height/2,0,3.9,height,3);
    part(tower,'box',ink,0,height,0,4.23,.29,3.4);
    for (let bay=-2; bay<=2; bay++) {
      part(tower,'box',0x100f1c,bay*.61,height-1.16,1.55,.51,1.91,.16);
      part(tower,'box',lamp,bay*.61,height-1.11,1.65,.14,1.32,.09);
      part(tower,'cone',lamp,bay*.61,height-.34,1.65,.18,.26,.09);
      part(tower,'box',ink,bay*.61,height-1.32,1.72,.45,.09,.09);
    }
    for (const side of [-1,1]) {
      part(tower,'box',0x393044,side*1.8,height/2,1.74,.57,height+1,.79);
      part(tower,'box',dark,side*2.23,1.11,1.78,.44,3.88,.71).rotation.z = side*.38;
      part(tower,'cone',dark,side*1.8,height+1.24,1.74,.73,1.87,.91);
    }
    if (act === 2) {
      part(tower,'ring',lamp,0,height+1,0,3,3,.89);
      part(tower,'rock',brass,0,height+1,0,.69,1.3,.69);
    } else if (act === 1 || index%2) {
      for (const offset of [-1,0,1]) {
        part(tower,'tube',dark,offset,height+1,0,.64,2.3,.64);
        part(tower,'tube',lamp,offset,height+2,0,.67,.13,.67);
      }
    } else {
      part(tower,'box',0x94132e,0,height-.73,2,1.78,3.39,.09);
      eagle(tower,1.44).position.set(0,height-.21,2.08);
      part(tower,'box',brass,0,height-1.98,2.08,1.78,.064,.07);
    }
    for (let link=0; link<14; link++) {
      const phase = (link+.5)/14;
      const rise = 2*(Math.sin((index+1)*4.2)-Math.sin(index*4.2));
      const slope = (rise + 7*(2*phase-1))/5.8;
      part(tower,'box',0x150f20,phase*5.8,height+.23+phase*rise-7*phase*(1-phase),2.45,.43*Math.hypot(1,slope),.057,.059).rotation.z = Math.atan(slope);
    }
    part(root,'box',dark,left,.42,-4.6,5.81,.91,.73);
    part(root,'box',0x534554,left,.93,-4.6,5.81,.14,.93);
    for (let stripe=0; stripe<6; stripe++) part(root,'box',0xd9862b,left+stripe*.3,.52,-4.21,.15,.52,.05).rotation.z = -.45;
  }
  const ash = Array.from({length:85},()=>part(root,'rock',lamp,0,0,0,.035,.035,.035));
  layers.push(time=>ash.forEach((flake,index)=>{
    flake.position.set((index*3.83+time*.64)%26-13,(index*.77+time*.47)%7,Math.sin(index*25)*4-2);
  }));
}

export function landscape(scene, root, train, act) {
  const [sky, haze, ground, dark] = (train ? lines : spots)[act];
  const gradient = document.createElement('canvas');
  gradient.width = 2;
  gradient.height = 256;
  const context = gradient.getContext('2d');
  const wash = context.createLinearGradient(0, 0, 0, train ? 91 : 135);
  wash.addColorStop(0, `#${sky.toString(16).padStart(6,'0')}`);
  wash.addColorStop(1, `#${haze.toString(16).padStart(6,'0')}`);
  context.fillStyle = wash;
  context.fillRect(0, 0, 2, 256);
  scene.background?.dispose();
  scene.background = new THREE.CanvasTexture(gradient);
  scene.background.colorSpace = THREE.SRGBColorSpace;
  scene.fog = new THREE.Fog(haze,train ? 19 : 15,train ? 52 : 38);
  const floor = part(root, 'box', ground, 0, -.18, 6, 160, .3, 72);
  const layers = [];
  const cycle = (count, interval, build) => {
    const nodes = Array.from({ length: count }, (_, index) => {
      const node = joint(root);
      build(node, index);
      return node;
    });
    layers.push(time => nodes.forEach((node, index) => {
      node.position.x = (index * interval + time * 7) % (count * interval) - count * interval / 2;
    }));
  };
  if (train) {
    part(root, 'ball', 0xffe896, -9, 3 - act * .7, -22, 8, 8, 8);
    cycle(13, 5.5, (node,index) => {
      const height = 1.6 + Math.sin(index*43)*.9;
      part(node,'tube',dark,0,height/2,-7,.22,height,.22);
      for (let tier=0; tier<3; tier++) part(node,'cone',dark,0,height*(.58+tier*.32),-7,1.31-tier*.29,height*.85,1.31-tier*.29);
      if (index%3) return;
      part(node,'tube',0x236958,0,.36,8,.38,1.24,.38);
      part(node,'ball',0x236958,0,.98,8,.38,.38,.38);
      for (const side of [-1,1]) {
        part(node,'tube',0x39865d,side*.39,.44+side*.12,8,.22,.55,.22);
        part(node,'tube',0x39865d,side*.2,.21+side*.12,8,.22,.47,.22).rotation.z = 1.57;
        part(node,'rock',0xff527b,side*.39,.74+side*.12,8,.26,.17,.26);
      }
    });
    cycle(80,.72,(node,index)=>{
      const depth = index%2 ? 1.8 : 7.1;
      part(node,'box',index%3 ? 0x9f486a : 0xed745b,0,-.19,depth+Math.sin(index*19)*.45,.52,.05,.092);
      if (index%3 === 0) {
        const ember = joint(node,Math.sin(index)*.54,0,depth+Math.sin(index*57)*.64);
        ember.userData.glow=0xfd8629;
        layers.push(time=>{
          const phase=(time*.95+index*.373)%1;
          ember.position.y=.13+phase*1.13;
          ember.userData.brightness=.69*Math.sin(phase*Math.PI);
        });
      }
    });
    for (const side of [-1, 1]) {
      part(root, 'box', 0xa99cbf, 0, -.01, side * .78, 80, .15, .15);
      part(root, 'box', dark, 0, -.13, side * 1.08, 80, .23, .32);
    }
    floor.position.y = -.37;
    cycle(62, .81, node => part(node, 'box', ink, 0, -.14, 0, .33, .16, 2.62));
    cycle(24, 2.43, (node, index) => {
      part(node, 'rock', dark, 0, -.14, 6.6 + Math.sin(index), .92, .53, .76);
      part(node, 'rock', 0xc2718f, -.55, -.18, 2 + Math.cos(index) * .4, .42, .22, .52);
      part(node, 'box', dark, 0, .33, -3.4, .14, 1.21, .17);
      part(node, 'box', dark, 0, .59, -3.4, 2.47, .11, .11);
      if (index % 4 === 0) {
        part(node, 'box', ink, 0, 2.12, -4.6, .21, 4.7, .23);
        part(node, 'box', dark, 0, 4.16, -4.6, 1.4, .16, .21);
        part(node, 'ball', ivory, .49, 3.84, -4.6, .38, .48, .38);
        joint(node,.49,3.84,-4.36).userData.glow=0xffc454;
      }
    });
    cycle(32, 3.6, (node, index) => {
      const height = 1.72 + Math.sin(index * 13) * 1.55;
      part(node, 'rock', dark, 0, -.8, -13, 8, height * 1.7, 6);
      part(node, 'rock', dark, 1, .1, -18, 5, height * 2, 6);
      if (act === 1) part(node, 'tube', ink, 0, 1, -9, 1, height * 1.4, 1);
    });
  } else if (act >= 5) mine(root,act === 6,dark,layers);
  else if (act >= 3) tunnels(root,act,dark,layers);
  else district(root, act, dark, layers);
  const smoke = train ? Array.from({length: 16}, () => part(root, 'rock', ivory, 0, 0, 0, 1, 1, 1)) : [];
  const sparks = Array.from({length: 23}, (_, index) => part(root, 'cone', index % 2 ? brass : ivory, 0, 0, 0, 1, 1, 1));
  return (time, engine, contact, burst, decay) => {
    layers.forEach(move => move(time,decay));
    smoke.forEach((cloud, index) => {
      const phase = (time * .68 + index / smoke.length) % 1;
      cloud.position.set(engine - 2.1 + phase * 9, 3.31 + phase * 3 + .14 * Math.sin(index * 6.7), .23 * Math.sin(index));
      cloud.scale.setScalar(.94 * Math.sin(phase * Math.PI) ** .65);
    });
    sparks.forEach((spark, index) => {
      const angle = index * 2.4;
      spark.position.copy(contact);
      spark.position.x += Math.sin(angle) * burst * 2.3;
      spark.position.y += Math.cos(angle) * burst * 1.7;
      spark.position.z += Math.cos(index) * burst;
      spark.rotation.z = -angle;
      spark.scale.set(.095, .72, .095).multiplyScalar(burst > 0 ? 1 - burst : 0);
    });
  };
}
