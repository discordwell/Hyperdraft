import * as THREE from 'three';

const ink = 0x211c46, hair = 0x352967, sheen = 0x594594, cream = 0xffefd2, snow = 0xe1faff;
const slate = 0x637bb2, dark = 0x344577, steel = 0x99b5d7, ice = 0x65dbff, light = 0xaffff0;
const rose = 0xe63c70, pink = 0xff94ad, berry = 0x971f58, ore = 0xff538e, gold = 0xffde73;
const rootwood = 0x66324c, bark = 0xac6249, green = 0x138961, pine = 0x0c5053, mint = 0x66d99a;
const plum = 0x674692, mauve = 0xa37cc1, lilac = 0xd2b3ed, teal = 0x15748b, moss = 0xa0f675;
const sides = [-1, 1];
const stride = [1, 128, 16384];
const luminous = new Set([light, gold, ore, moss]);

class Part extends THREE.Group {
  private cells = new Map<number, number>();

  constructor(parent: THREE.Group, left = 0, up = 0, front = 0) {
    super();
    this.position.set(left, up, front);
    parent.add(this);
  }

  box(color: number, left: number, bottom: number, front: number, width = 1, height = 1, depth = 1) {
    const start = Math.round(left-width/2) + bottom*128 + Math.round(front-depth/2)*16384;
    for (let layer = 0; layer < depth; layer++) for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) this.cells.set(start + layer*16384 + row*128 + col, color);
    }
  }

  round(color: number, left: number, bottom: number, front: number, width: number, height: number, depth: number) {
    this.box(color,left,bottom+1,front,width,height-2,depth-2);
    this.box(color,left,bottom+1,front,width-2,height-2,depth);
    this.box(color,left,bottom,front,width-2,height,depth-2);
  }

  bake(material: THREE.Material) {
    if (!this.cells.size) return;
    const vertices: number[] = [], colors: number[] = [], normals: number[] = [], indices: number[] = [];
    const tint = new THREE.Color();
    const origin = [0,0,0], normal = [0,0,0];
    for (const [cell, color] of this.cells) {
      const offset = cell + 64*(1+128+16384);
      origin[0] = (offset & 127)-64;
      origin[1] = ((offset>>7) & 127)-64;
      origin[2] = (offset>>14)-64;
      const grain = (Math.imul(cell ^ (cell>>>7), 0x9e3779b1) >>> 24)/255;
      tint.setHex(color).multiplyScalar(luminous.has(color) ? 2.5 : .91+.18*grain);
      for (let axis = 0; axis < 3; axis++) for (const sign of sides) {
        const outside = cell + sign*stride[axis]!;
        if (this.cells.has(outside)) continue;
        const across = (axis+1)%3, along = (axis+2)%3;
        const base = vertices.length/3;
        normal[axis] = sign;
        for (const horizontal of sides) for (const vertical of sides) {
          const first = horizontal*stride[across]!, second = vertical*stride[along]!;
          const shade = 1 - .14*(Number(this.cells.has(outside+first)) + Number(this.cells.has(outside+second)) + Number(this.cells.has(outside+first+second)));
          for (let dim=0; dim<3; dim++) {
            const edge = dim === axis ? sign : dim === across ? horizontal : vertical;
            vertices.push(origin[dim]! + (edge+1)/2);
            normals.push(normal[dim]!);
          }
          colors.push(tint.r*shade,tint.g*shade,tint.b*shade);
        }
        normal[axis] = 0;
        if (sign > 0) indices.push(base,base+2,base+3,base,base+3,base+1);
        else indices.push(base,base+1,base+3,base,base+3,base+2);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geometry.setIndex(indices);
    this.add(new THREE.Mesh(geometry,material));
    this.cells.clear();
  }
}

type Motion = (time: number, strike: number, hurt: number) => void;

function crag(id: string, body: Part, motions: Motion[]) {
  const tor = id==='tor', hungry = id==='hungry';
  const width = tor?23:hungry?8:12;
  const chest = new Part(body,0,6,0);
  const head = new Part(chest,tor?0:2,tor?13:16,tor?6:3);
  for(const side of sides) {
    body.round(hungry?pine:dark,side*width*.31,0,0,tor?9:4,9,tor?10:5);
    body.box(hungry?teal:slate,side*width*.31,0,2,tor?10:5,3,tor?11:6);
    const arm = new Part(chest,side*(width/2+2),tor?16:13,0);
    const reach = hungry?16:tor?12:9;
    arm.round(hungry?pine:dark,0,-reach,0,hungry?3:6,reach+3,6);
    arm.round(hungry?teal:slate,0,-reach-3,2,tor?11:6,tor?10:6,tor?11:6);
    for(let digit=-1;digit<=1;digit++) arm.box(hungry?pine:dark,digit*(tor?3:2),-reach-3,tor?7:5,tor?2:1,tor?5:3,2);
    if(tor) {
      arm.round(slate,0,-3,0,14,13,14);
      arm.round(dark,side,0,1,12,7,14);
      arm.box(green,0,8,0,13,3,12);
      for(let tuft=-2;tuft<=2;tuft++) arm.box(tuft%2?mint:moss,tuft*2,10,tuft,2,2+(tuft&1),3);
      arm.box(green,-3,4,7,2,6,1);
      arm.box(steel,2,-reach+4,6,5,2,3);
    }
    motions.push((time,strike,hurt)=>{
      arm.rotation.z = side*(.13+.08*Math.sin(time*2+side)+.28*hurt+(side>0?1.37:.49)*strike);
      arm.rotation.x = -.09-.35*strike;
    });
  }
  if(hungry) {
    chest.round(pine,0,0,0,9,19,8);
    for(let rib=0;rib<4;rib++) {
      chest.box(teal,0,3+rib*3,2,11,2,7);
      chest.box(rib%2?light:gold,0,5+rib*3,5,7-rib,1,1);
    }
    head.round(teal,0,-3,0,18,15,14);
    head.box(ink,0,-1,7,16,4,1);
    for(let tooth=-6;tooth<=6;tooth+=2) head.box(cream,tooth,1+(tooth&2)/2,8);
    for(const side of sides) {
      head.round(pine,side*4,3,6,8,8,4);
      head.round(light,side*4,4,7,6,6,4);
      head.box(ink,side*4+1,5,9,1,3,1);
    }
  } else {
    chest.round(dark,0,0,0,width,20,tor?15:9);
    for(let row=0;row<4;row++) {
      const split = row%2?1:-1;
      for(const side of sides) chest.round(slate,side*width/4+split,row*4,tor?6:3,Math.floor(width/2),5,5);
      chest.box(tor?ore:green,split,row*4,tor?9:6,2,5,1);
      if(tor) chest.box(pink,split+1,row*4+1,10,1,2,1);
    }
    head.round(slate,0,0,0,tor?19:13,11,11);
    head.box(ink,0,2,6,tor?16:11,4,1);
    if(tor) for(const side of sides) head.box(gold,side*4,3,7,4,2,1);
    else head.box(light,0,3,7,4,2,1);
    head.box(dark,0,5,6,tor?20:14,3,4);
    for(let layer=0;layer<(tor?5:2);layer++) head.box(layer<2?steel:snow,-layer,9+layer*2,0,(tor?18:12)-layer*3,3,10-layer);
    if(!tor) head.box(snow,-1,13,0,10,1,8);
  }
  motions.push((time,strike,hurt)=>{
    chest.rotation.z = -.22*strike+.24*hurt+.023*Math.sin(time*2);
    head.rotation.z = (tor?0:-.13)+.08*Math.cos(time*2.4)+.24*hurt;
    head.position.y = (tor?13:16)+.42*Math.sin(time*2.5)-strike;
  });
}

function beast(id: string, body: Part, motions: Motion[]) {
  const bear = id==='bear', thaw = id==='thaw';
  const hide = bear?slate:thaw?teal:mauve, mane = bear?dark:thaw?ice:hair;
  const back = new Part(body,0,7,0);
  back.round(hide,0,0,0,21,bear?13:9,bear?13:8);
  back.round(mane,6,-1,0,12,bear?17:13,bear?15:11);
  back.round(bear?steel:lilac,10,0,0,6,10,10);
  for(const side of sides) {
    for(const end of sides) {
      const paw = new Part(body,end*7,10,side*(bear?4:3));
      paw.round(hide,0,-9,0,bear?6:4,12,bear?6:4);
      paw.box(mane,1,-10,0,bear?7:5,3,bear?6:4);
      for(let claw=-1;claw<=1;claw++) paw.box(thaw?ice:snow,bear?5:4,-10,claw*(bear?2:1),2,2,1);
      motions.push((_time,strike)=> { paw.rotation.z = end>0 ? strike*(bear?1.3:.84) : -.19*strike; });
    }
    for(let rib=0;rib<3;rib++) back.box(bear?steel:lilac,-rib*3,3,side*(bear?6:4),1,4,2);
  }
  if(thaw) {
    body.round(ice,-9,0,0,15,17,15);
    body.box(snow,-9,16,0,14,2,14);
    for(let shard=0;shard<5;shard++) {
      const left=5-shard*4;
      back.box(ice,left,8,0,4,9-shard,5);
      back.box(snow,left-1,16-shard,0,3,4,3);
      body.box(light,-15+shard*3,9+shard,8,1,8-shard,1);
    }
  } else {
    const tail = new Part(back,-9,5,0);
    tail.round(mane,-3,-2,0,bear?5:10,5,4);
    if(!bear) tail.box(lilac,-8,-1,0,4,3,3);
    motions.push((time,strike)=> { tail.rotation.z = .37+.21*Math.sin(time*4)-strike; });
    for(let step=0;step<5;step++) {
      back.box(snow,step*2+2,bear?15:11,step-2,2,2,3);
      back.box(bear?steel:lilac,step*2+2,(bear?12:8)-(step%2),bear?7:5,2,3+(step%2),2);
      back.box(bear?slate:sheen,step*2+2,2+step%3,bear?7:5,2,3,2);
    }
  }
  const skull = new Part(back,12,7,0);
  skull.round(hide,0,-3,0,11,10,12);
  skull.round(bear?steel:lilac,6,-2,0,thaw?11:7,5,8);
  skull.box(ink,thaw?11:9,1,0,3,2,5);
  const jaw = new Part(skull,3,-2,0);
  jaw.box(ink,3,-1,0,thaw?10:7,2,7);
  jaw.box(hide,3,-2,0,thaw?10:7,2,7);
  for(const side of sides) {
    skull.box(mane,-2,6,side*4,4,bear?3:5,3);
    skull.box(bear?steel:pink,0,7,side*4,1,bear?1:3,2);
    skull.box(ink,4,2,side*5,4,3,3);
    skull.box(light,5,2,side*6,2,2,2);
    skull.box(snow,7,-3,side*3,1,3,2);
  }
  motions.push((time,strike,hurt)=>{
    back.rotation.z = .034*Math.sin(time*3)+(bear?.53:-.18)*strike+.21*hurt;
    skull.rotation.z = -.14+.06*Math.sin(time*3.2)+.31*hurt;
    skull.rotation.y = -.35+.06*Math.sin(time*2);
    jaw.rotation.z = -.06-.47*strike;
  });
}

function lake(id: string, body: Part, motions: Motion[]) {
  const shell = id==='shell', crawler = id==='crawler', royal = id==='serpent';
  if(shell || crawler) {
    if(shell) {
      for(let row=-10;row<=10;row++) {
        const radius = Math.round(Math.sqrt(112-row*row));
        body.box(lilac,-2,13+row,0,radius*2,1,11);
        body.box(cream,-2,13+row,0,radius*2-2,1,13);
      }
      for(let step=0;step<70;step++) {
        const angle = step*.16, radius = 1+step*.13;
        body.box(plum,-2+Math.round(Math.cos(angle)*radius),13+Math.round(Math.sin(angle)*radius),7,2,2,2);
      }
      for(let step=-2;step<=2;step++) body.box(pink,step*4-2,22-step*step,0,2,5,4);
    } else for(let segment=0;segment<3;segment++) {
      const plate = new Part(body,segment*6-6,4,0);
      plate.round(berry,0,0,0,9,9,12);
      plate.round(pink,0,2,0,8,9,13);
      plate.box(cream,0,10,0,5,1,9);
      plate.box(green,0,11,0,4,2,4);
      plate.box(moss,segment-1,12,0,2,segment===1?6:3,2);
      plate.box(rose,-2,6,6,1,5,2);
      plate.box(cream,1,8,7,2,1,1);
      plate.box(cream,2,7,7);
      for(const side of sides) {
        plate.box(plum,0,-2,side*6,3,5,3);
        plate.box(hair,1,-4,side*8,3,4,2);
      }
      motions.push((time,strike)=> { plate.position.y = 4+.55*Math.sin(time*5+segment)+segment*strike; });
    }
    const face = new Part(body,10,4,0);
    face.round(shell?teal:plum,0,-4,0,12,9,11);
    for(const side of sides) {
      face.box(plum,3,3,side*4,2,6,2);
      face.box(shell?light:moss,3,8,side*4,3,3,3);
      face.box(ink,5,9,side*4,1,1,2);
      face.box(plum,6,-2,side*5,6,2,3);
      face.box(shell?mauve:cream,7,1,side*5,5,2,3);
    }
    motions.push((time,strike,hurt)=> { face.rotation.z = .08*Math.sin(time*4)+.44*strike-.4*hurt; face.position.x=10+4*strike; });
    return;
  }
  const hide = royal?rose:plum;
  body.round(hide,-3,0,0,27,6,12);
  body.round(lilac,-4,1,3,22,4,9);
  if(royal) for(const left of [-15,-5]) {
    body.round(berry,left,2,0,9,11,9);
    body.box(rose,left,11,0,7,3,7);
    body.box(pink,left,13,0,4,2,4);
  }
  const neck = new Part(body,6,3,0);
  for(let row=0;row<6;row++) {
    const left = Math.round(-4*Math.sin(row*.76));
    neck.round(hide,left,row*3,0,9,6,9);
    neck.box(lilac,left+4,row*3,0,2,4,6);
    neck.box(royal?plum:rose,left-5,row*3,0,4,4,2);
  }
  const skull = new Part(neck,4,20,0);
  skull.round(hide,0,-3,0,12,10,11);
  skull.round(hide,7,-1,0,11,5,8);
  const jaw = new Part(skull,2,-2,0);
  jaw.box(lilac,5,-2,0,10,2,7);
  for(const side of sides) {
    skull.box(ink,3,2,side*5,4,3,2);
    skull.box(gold,4,2,side*6,2,2,1);
    for(let tooth=0;tooth<3;tooth++) skull.box(cream,6+tooth*3,-3,side*3,1,3,1);
    if(royal) {
      skull.box(cream,0,5,side*3,2,6,2);
      for(let fan=-2;fan<=2;fan++) {
        skull.box(plum,-4,fan*3+2,side*6,4,3,8-Math.abs(fan)*2);
        skull.box(snow,-4,fan*3+2,side*(10-Math.abs(fan)),3,2,2);
      }
    }
  }
  motions.push((time,strike,hurt)=>{
    neck.rotation.z = .09*Math.sin(time*3)-.59*strike+.26*hurt;
    skull.rotation.z = -.14+.33*strike+.08*Math.sin(time*3+1);
    skull.rotation.y = -.4;
    jaw.rotation.z = -.12-.55*strike;
  });
}

export function makeCast(key: string): {root: THREE.Group; animate: Motion} {
  const id = key.replace(/^enemy\//,'').replace(/^delve_/,'');
  const root = new THREE.Group(), pivot = new THREE.Group();
  root.add(pivot);
  const body = new Part(pivot);
  const motions: Motion[] = [];
  const animal = ['wolf','bear','thaw'].includes(id), aquatic = ['eel','serpent','shell','crawler'].includes(id);
  if(animal) beast(id,body,motions);
  else if(aquatic) lake(id,body,motions);
  else if(['stone','tor','hungry'].includes(id)) crag(id,body,motions);
  else person(id,body,motions);
  const material = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.84});
  body.traverse(node=> { if(node instanceof Part) node.bake(material); });
  const facing = id==='hero'?1:-1;
  function animate(time: number, attack: number, hit: number) {
    const strike = attack*(1-hit);
    body.rotation.y = (animal || aquatic ? -.38 : .43)+.033*Math.sin(time*2)+.12*strike;
    body.position.x = 3*strike-2*hit;
    for(const motion of motions) motion(time,strike,hit);
    material.emissive.setRGB(.44*hit,.085*hit,.067*hit);
  }
  animate(0,0,0);
  const bounds = new THREE.Box3().setFromObject(body,true);
  const scale = 1/(bounds.max.y-bounds.min.y);
  pivot.scale.set(facing*scale,scale,scale);
  bounds.getCenter(pivot.position).multiply(pivot.scale).negate();
  return {root,animate};
}

function pick(hand: Part, pale: boolean) {
  hand.box(pale ? 0xe7b77d : rootwood,0,-4,0,2,14,2);
  hand.box(ink,0,8,0,8,2,3);
  hand.box(slate,0,9,0,10,2,3);
  hand.box(steel,0,11,0,6,1,2);
  hand.box(bark,0,8,0,2,4,4);
  hand.box(gold,0,9,2);
  for (const side of sides) {
    hand.box(slate,side*5,7,0,2,3,2);
    hand.box(steel,side*6,6,0,1,3,2);
    hand.box(snow,side*6,6,1);
  }
}

function person(id: string, body: Part, motions: Motion[]) {
  const hero = id === 'hero', king = id === 'stowe', mason = id === 'maren', watch = id === 'watch';
  const blind = id === 'noonman', elder = id === 'tender2', mender = elder || id === 'tender';
  const folk = id === 'household', wide = mason || king;
  const coat = hero ? 0xf9a922 : blind ? lilac : watch ? rose : king ? pine : folk ? dark : green;
  const skin = hero ? 0xffbc8c : blind || folk ? cream : mason || watch ? mauve : slate;
  const waist = wide ? 16 : folk ? 8 : mender ? 12 : 9;
  const neck = king ? 27 : mason ? 21 : folk ? 20 : blind ? 14 : 16;
  const shoulder = neck-3;
  for (const side of sides) {
    const leg = new Part(body,side*waist*.34,7,side*.65);
    leg.box(dark,0,-5,0,wide?6:3,7,wide?6:4);
    leg.box(ink,0,-7,1,wide?7:4,3,wide?9:6);
    leg.box(hero ? rootwood : slate,0,-5,0,wide?7:4,2,wide?7:5);
    leg.box(hero ? bark : steel,0,-6,wide?5:4,wide?6:3,1,1);
  }
  const chest = new Part(body,0,6,0);
  chest.round(coat,0,0,0,waist,neck-5,wide?11:7);
  chest.box(coat,0,0,0,waist+1,2,wide?11:8);
  chest.box(king ? 0x39ba83 : hero ? 0xffd362 : mint,0,0,wide?5:4,waist,1,1);
  chest.box(rootwood,0,3,0,waist+1,2,wide?12:8);
  chest.box(gold,0,3,wide?6:4,3,2,1);
  chest.box(bark,0,4,wide?7:5);
  const head = new Part(chest,0,neck-6,mason?5:blind?3:1);
  const eyes = new Part(head,0,4,0);
  const mantle = elder ? rose : blind || hero ? hair : green;
  const faceWidth = king ? 15 : hero ? 12 : 10;
  head.round(king || mason || watch ? skin : mantle,0,0,0,faceWidth+2,hero?10:9,11);
  head.round(skin,0,0,3,faceWidth,8,7);
  head.box(skin,0,2,7,2,mender?4:2,mender?4:1);
  for (const side of sides) {
    const eye = side*(king?4:3);
    if (hero) {
      eyes.box(ink,eye,-1,7,2,3,1);
      eyes.box(cream,eye,1,7);
      head.box(0xff795f,eye+side,2,7,2);
      head.box(skin,side*6,2,2,2,3,3);
    } else if (blind) head.box(plum,eye,3,7,3);
    else {
      head.box(ink,eye,3,7,4,2,1);
      eyes.box(gold,eye,-1,8,2,2,1);
      head.box(king ? steel : dark,eye,5,7,king?7:4,2,2);
    }
  }
  if (hero || blind) {
    head.round(hair,0,6,0,faceWidth+3,5,13);
    for (let index=-3; index<=3; index++) {
      const low = index === -3 ? 3 : index === 0 ? 5 : 6 + (index&1);
      head.box(index===-2 ? sheen : hair,index*2,low,6,2,10-low,3);
      head.box(sheen,index*2,9,4,2,1,2);
    }
    head.box(hair,-3,10,0,5,2,6);
    head.box(sheen,-5,11,0,3,1,4);
    head.box(hair,-6,1,3,2,6,4);
    if (hero) {
      head.box(rose,-6,5,6,2,1,2);
      head.box(gold,-6,6,7);
      head.box(rootwood,1,1,7,2);
      chest.round(pine,-4,0,-5,9,10,6);
      chest.box(green,-5,4,-6,8,4,6);
      chest.round(cream,-4,8,-6,12,4,5);
      for (const left of [-7,-1]) chest.box(bark,left,8,-6,1,4,5);
      chest.box(0xffcc4a,0,5,4,2,5,1);
      chest.box(rootwood,-3,2,5,3,3,2);
      chest.box(bark,-3,4,6,3,1,1);
      chest.box(berry,0,8,1,12,3,10);
      chest.box(rose,0,9,1,13,2,11);
      chest.box(pink,3,10,7,5);
      const tail = new Part(chest,-5,9,0);
      for(let index=0;index<5;index++) tail.box(index===3 ? pink : rose,-index*2,-index+Number(index>2)*2,0,3,3,2);
      motions.push((time,strike,hurt)=> { tail.rotation.z = .15*Math.sin(time*5)-.55*strike+.45*hurt; });
    }
  } else if (king) {
    head.box(0xbd692b,0,8,0,18,3,12);
    head.box(gold,0,9,0,18,1,13);
    for (let index=-2; index<=2; index++) {
      const rise = index===0 ? 6 : Math.abs(index)===2 ? 4 : 2;
      head.box(0xf3a33d,index*4,10,4,3,rise,5);
      head.box(gold,index*4,10+rise,4,2,1,4);
      head.box(cream,index*4-1,10,7,1,rise);
    }
    head.box(berry,0,8,7,3,4,1);
    head.box(ore,0,9,8,1,2);
    for(let index=-3;index<=3;index++) {
      const length = 12-Math.abs(index)*2;
      head.box(index%2 ? steel : snow,index*2,-length,6,2,length+2,4);
      head.box(cream,index*2,-length+2,8,1,length);
    }
    for(const side of sides) {
      head.box(snow,side*4,1,8,6,2,2);
      for(let step=0;step<5;step++) head.box(bark,side*(6-step),-step*2,9,step<2?2:1,3);
      chest.box(green,side*8,-4,-4,5,24,7);
      chest.box(0xdf963a,side*9,-4,0,1,23,2);
    }
  } else if (watch || mason) {
    head.box(mason?cream:dark,0,7,0,14,4,12);
    head.box(mason?lilac:steel,0,6,1,16,2,14);
    head.box(mason?cream:slate,0,10,0,10,2,10);
    if (mason) {
      chest.round(mauve,0,8,-3,20,13,14);
      chest.box(rootwood,-6,7,-9,15,12,9);
      for(let row=0;row<3;row++) chest.box(row%2 ? plum : lilac,-6-row,18+row*3,-9,14,3,8);
      chest.box(green,0,-2,6,12,16,2);
      chest.box(pine,0,0,7,8,5,1);
      chest.box(mint,0,4,7,8,1,1);
      chest.box(steel,0,7,7,6,2,1);
      chest.box(steel,2,9,7,3,2,1);
      for (const side of sides) chest.box(mint,side*5,7,7,1,8,1);
    } else for(let step=0;step<3;step++) chest.box(plum,step-1,6+step,5,3,1);
  } else {
    for(let row=0; row<(elder?7:4); row++) head.box(mantle,-row,8+row,0,11-row,2,10-row);
    if(folk) {
      for(let step=0;step<9;step++) chest.box(green,step-4,5+step,4,3,2,2);
      chest.box(mint,2,11,5,2,2,1);
    }
    if (mender) {
      chest.box(bark,-2,8,-4,elder?25:16,2,2);
      for(const side of elder?sides:[-1]) {
        chest.box(rootwood,side*11,2,-4,6,6,6);
        chest.box(steel,side*11,6,-4,7,1,7);
        chest.box(light,side*11,7,-4,5,2,5);
      }
    }
  }
  for (const side of sides) {
    const arm = new Part(chest,side*(waist/2+.5),shoulder-6,1);
    const reach = mason ? 11 : blind || king ? 9 : 6;
    const size = wide ? 7 : 4;
    arm.round(mason ? mauve : coat,0,-reach+1,0,size,reach+2,size+1);
    arm.box(king ? 0xd18a39 : hero ? 0xffdb66 : dark,0,-reach+1,1,size+1,2,size+1);
    arm.round(hero ? rootwood : skin,0,-reach-2,2,size,4,size+1);
    if(wide || elder || watch) {
      arm.round(king ? green : mason ? mauve : slate,side,0,0,size+3,6,size+4);
      arm.box(king?gold:steel,side,1,0,size+3,1,size+4);
      arm.box(king?ore:lilac,side,2,6,2,2,1);
    }
    const hand = new Part(arm,0,-reach,4);
    if(side>0 && !king) {
      if(hero || blind) pick(hand,hero);
      else if(mason || watch) {
        hand.box(dark,0,-9,0,2,26,2);
        hand.box(steel,0,14,0,4,6,3);
        hand.box(snow,1,18,0,2,5,2);
        if(watch) {
          hand.box(steel,2,15,0,6,1,2);
          hand.box(bark,5,12,0,1,4,1);
          hand.box(light,5,10,0,3,3,3);
        }
      } else {
        hand.box(bark,0,-4,0,2,14,2);
        hand.box(elder ? ice : slate,0,6,0,9,5,5);
        hand.box(elder ? snow : steel,0,10,0,9,1,5);
        hand.box(rootwood,0,6,0,2,5,6);
      }
    } else if(watch) {
      hand.round(plum,0,-5,1,10,13,5);
      for(let row=0;row<3;row++) hand.box(lilac,row*2-2,row*2-2,4,3,2,1);
    } else if(mender) {
      for(const edge of sides) hand.box(steel,edge,-4,0,1,13,1);
    } else if(king) {
      for(let digit=-1;digit<=1;digit++) hand.box(slate,digit*2,-3,1,2,5,2);
    }
    motions.push((time,strike,hurt)=> {
      arm.rotation.z = side*(.21+.045*Math.sin(time*3+side)+.3*hurt) + (side>0 ? (king?2.24:1.03) : -.35)*strike;
      hand.rotation.z = side>0 && !king ? -(watch || mason ? .54 : .47)-strike*2.18+.43*hurt : 0;
      arm.rotation.x = -.19+.09*side*Math.cos(time*3)-.22*strike;
    });
  }
  motions.push((time,strike,hurt)=> {
    const breath = Math.sin(time*(wide?2:3.6));
    chest.scale.y = 1+.022*breath-.045*hurt;
    chest.rotation.z = (blind?-.15:0) - .18*strike+.22*hurt;
    head.rotation.z = .033*breath+.12*hurt+.09*strike;
    head.rotation.y = .09+.06*Math.sin(time*1.9);
    eyes.scale.y = Math.max(.09,1-hurt-Math.max(0,Math.cos(time*1.75+2))**160);
  });
}
