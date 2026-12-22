import * as THREE from 'three';

export const ink = 0x232039, brass = 0xffb749, ivory = 0xfff3cf, red = 0xce255b, mint = 0x52efd1;
const steel = 0x717997, pink = 0xff126a;
const shapes = {
  box: new THREE.BoxGeometry(),
  ball: new THREE.SphereGeometry(.5, 12, 9),
  tube: new THREE.CylinderGeometry(.5, .5, 1, 16),
  cone: new THREE.CylinderGeometry(0, .5, 1, 8),
  rock: new THREE.DodecahedronGeometry(.55),
  ring: new THREE.TorusGeometry(.46, .04, 6, 32),
};

export function joint(parent, left = 0, up = 0, depth = 0) {
  const node = new THREE.Group();
  node.position.set(left, up, depth);
  parent.add(node);
  return node;
}

export function part(parent, shape, color, left, up, depth, width, height, length) {
  const node = joint(parent, left, up, depth);
  node.scale.set(width, height, length);
  node.userData = { shape, color };
  return node;
}

export function batch(scene, root) {
  const groups = new Map();
  const lights = [];
  root.traverse(node => {
    if (node.userData.glow) lights.push(node);
    const { shape } = node.userData;
    if (!shape) return;
    if (!groups.has(shape)) groups.set(shape, []);
    groups.get(shape).push(node);
  });
  const motes = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array(lights.length*3),3);
  const brightness = new THREE.BufferAttribute(new Float32Array(lights.length),1);
  motes.setAttribute('brightness',brightness);
  motes.setAttribute('position',positions);
  motes.setAttribute('tint',new THREE.Float32BufferAttribute(lights.flatMap(node=>new THREE.Color(node.userData.glow).toArray()),3));
  const halo = new THREE.ShaderMaterial({
    depthWrite:false, transparent:true, blending:THREE.AdditiveBlending,
    uniforms:{height:{value:1}},
    vertexShader:`attribute vec3 tint;
      attribute float brightness;
      uniform float height;
      varying vec3 lightColor;
      void main(){
        lightColor=tint*brightness;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
        gl_PointSize=height*brightness/gl_Position.w;
      }`,
    fragmentShader:`varying vec3 lightColor;
      void main(){
        vec2 coord=abs(gl_PointCoord-.5)*2.;
        float star=pow(max(0.,1.-length(coord)),3.)+.55*exp(-65.*min(coord.x,coord.y)-4.*max(coord.x,coord.y));
        gl_FragColor=vec4(lightColor,star);
      }`,
  });
  const stars = new THREE.Points(motes,halo);
  stars.frustumCulled=false;
  scene.add(stars);
  const material = new THREE.MeshStandardMaterial({ roughness: .57, metalness: .16, flatShading: true });
  material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0);
      outgoingLight += rim * vec3(.16,.12,.18);
      if (diffuseColor.g > .98 && diffuseColor.r < .16) outgoingLight += vec3(.16,1.,.32);
      #include <opaque_fragment>`);
  };
  const batches = Array.from(groups, ([shape, nodes]) => {
    const mesh = new THREE.InstancedMesh(shapes[shape], material, nodes.length);
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    nodes.forEach((node, index) => mesh.setColorAt(index, new THREE.Color(node.userData.color)));
    scene.add(mesh);
    return { mesh, nodes };
  });
  return {
    update(height) {
      root.updateMatrixWorld();
      halo.uniforms.height.value=height*2.4;
      lights.forEach((node,index)=>{
        const matrix=node.matrixWorld.elements;
        positions.setXYZ(index,matrix[12],matrix[13],matrix[14]);
        brightness.setX(index,(node.userData.brightness ?? 1)*Math.min(1,Math.hypot(matrix[0],matrix[1],matrix[2])));
      });
      positions.needsUpdate=true;
      brightness.needsUpdate=true;
      for (const { mesh, nodes } of batches) {
        nodes.forEach((node, index) => mesh.setMatrixAt(index, node.matrixWorld));
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
    dispose() {
      scene.remove(stars);
      motes.dispose();
      halo.dispose();
      for (const { mesh } of batches) { scene.remove(mesh); mesh.dispose(); }
      material.dispose();
    },
  };
}

const sides = [-1, 1];
const axle = (parent, color, left, up, depth, diameter, length) => {
  const piece = part(parent, 'tube', color, left, up, depth, diameter, length, diameter);
  piece.rotation.x = Math.PI / 2;
  return piece;
};

function cow(cab) {
  const daisy = joint(cab, 1.74, .93, .22);
  part(daisy, 'ball', ivory, 0, .52, 0, 1.2, .72, .73);
  part(daisy, 'ball', 0x653445, .17, .58, .05, .64, .63, .71);
  const head = joint(daisy, -.5, .83, .1);
  head.rotation.y = 1.06;
  head.position.set(-.41,.84,.46);
  head.scale.setScalar(1.22);
  part(head,'tube',0x80342d,0,.34,0,.92,.065,.99).rotation.z = .12;
  part(head,'tube',0x993f26,0,.45,0,.56,.22,.61);
  part(head,'tube',brass,0,.397,0,.58,.065,.63);
  part(daisy,'ball',red,-.36,.6,.03,.32,.79,.82);
  part(daisy,'rock',brass,-.45,.41,.38,.28,.3,.23);
  part(head, 'ball', ivory, 0, 0, 0, .72, .78, .69);
  part(head, 'ball', 0xffa7a8, -.32, -.12, 0, .48, .38, .64);
  for (const side of sides) {
    part(head, 'ball', ink, -.25, .08, .24 * side, .1, .15, .1);
    part(head, 'ball', 0x744442, -.53, -.09, .14 * side, .06, .08, .08);
    part(head, 'cone', brass, .05, .39, .26 * side, .15, .34, .15).rotation.x = side * .58;
    part(head, 'ball', 0x673344, .13, .19, .37 * side, .22, .12, .37);
    for (const end of sides) part(daisy, 'tube', ivory, end * .36, .2, side * .23, .15, .4, .15);
  }
  return head;
}

export function vehicle(world, key, left) {
  const root = joint(world, left);
  const engine = key === 'engine';
  const width = engine ? 5.4 : 2.65;
  const radius = engine ? .55 : .32;
  const wheels = [], rods = [];
  const deck = joint(root);
  part(deck, 'box', ink, 0, .67, 0, width + .24, .2, 1.28);
  part(deck, 'box', engine ? red : steel, 0, .82, 0, width, .14, 1.54);
  part(deck, 'box', brass, 0, .92, 0, width, .06, 1.55);
  for (const side of sides) {
    for (const offset of engine ? [-1.84, -.61, .61, 1.84] : [-.9, .9]) {
      const wheel = joint(root, offset, radius, side * .78);
      wheels.push(wheel);
      axle(wheel, ink, 0, 0, 0, radius * 2, .17);
      axle(wheel, engine ? red : steel, 0, 0, side * .09, radius * 1.74, .05);
      for (let spoke = 0; spoke < 5; spoke++) {
        part(wheel, 'box', engine ? brass : ink, 0, 0, side * .13, .044, radius * 1.68, .04).rotation.z = spoke * Math.PI / 5;
      }
      axle(wheel, ivory, 0, 0, side * .16, .21, .09);
    }
    if (engine) rods.push(part(root, 'box', ivory, 0, radius, side * 1.01, 3.85, .1, .09));
  }
  const machine = joint(deck, 0, .96);
  let head, arm;
  if (engine) {
    joint(machine,-3.01,.65,0).userData.glow=0xffcc52;
    joint(machine,-1.17,.76,1.015).userData.glow=0xffb137;
    for (const side of sides) {
      part(machine,'box',red,1.75,.21,side*.71,1.84,.47,.11);
      part(machine,'box',brass,1.75,.46,side*.71,1.91,.06,.15);
      part(machine,'box',red,1.75,1.96,side*.77,2.18,.17,.35);
      part(machine,'tube',ink,1.75,2.09,side*.77,.19,2.23,.19).rotation.z = Math.PI/2;
      for (let rivet=0; rivet<14; rivet++) part(machine,'ball',brass,rivet*.385-2.55,-.14,side*.787,.072,.072,.072);
      for (let pipe=0; pipe<3; pipe++) part(machine,'tube',0xb8593c,-.79,.24+pipe*.091,side*.69,.068,3.52,.068).rotation.z = Math.PI/2;
      axle(machine,red,-1.17,.76,side*.79,.81,.12);
      axle(machine,brass,-1.17,.76,side*.87,.69,.065);
      axle(machine,ink,-1.17,.76,side*.91,.57,.065);
      for (let ray=0; ray<4; ray++) part(machine,'box',ivory,-1.17,.76,side*.96,.069,ray%2 ? .31 : .49,.04).rotation.z = ray*Math.PI/4;
    }
    part(machine,'tube',brass,-1.4,1.53,0,.24,.53,.24);
    part(machine,'cone',brass,-1.4,1.78,0,.54,.38,.54);
    for (const [offset, diameter, length, color] of [[-.86, 1.41, 3.73, ink], [-2.74, 1.24, .13, steel], [-2.83, .82, .11, brass], [-2.9, .64, .08, ivory], ...[-2.56, -1.7, -.58, .52].map(offset => [offset, 1.48, .09, brass])]) {
      part(machine, 'tube', color, offset, .65, 0, diameter, length, diameter).rotation.z = Math.PI / 2;
    }
    for (const [level, diameter, height, color] of [[1.66,.54,.85,ink],[2.07,.83,.24,steel],[2.24,.91,.11,brass]]) {
      part(machine, 'tube', color, -2.11, level, 0, diameter, height, diameter);
    }
    for (const side of sides) {
      part(machine, 'box', brass, -.82, .61, side * .73, 3.7, .07, .08);
      for (const end of sides) part(machine, 'box', red, 1.75 + .8 * end, .91, .68 * side, .13, 1.9, .13);
    }
    part(machine, 'ball', brass, -.7, 1.32, 0, .83, .88, .83);
    part(machine, 'box', 0x603352, 1.75, 1.86, 0, 2.12, .18, 1.94);
    part(machine, 'box', brass, 1.75, 1.75, 0, 2.19, .06, 1.98);
    for (let slat = -4; slat <= 4; slat++) part(machine, 'box', red, -2.96, -.28, slat * .2, .15, 1.23, .12).rotation.z = -.65;
    head = cow(deck);
    head.parent.position.x += .11;
  } else if (key === 'steam_hammer') {
    for (const side of sides) part(machine, 'box', 0x3978d2, .46 * side, .59, 0, .24, 1.3, .44);
    arm = joint(machine, 0, 1.2);
    const shaft = part(arm, 'box', brass, 0, .69, 0, .26, 1.5, .26);
    const mallet = joint(arm, 0, 1.52);
    part(mallet, 'box', ink, 0, 0, 0, 1.1, .68, .87);
    for (const side of sides) part(mallet, 'box', 0x71caff, side * .52, 0, 0, .19, .83, 1);
    part(mallet, 'box', brass, 0, 0, 0, .17, .72, .9);
    arm.extend = distance => {
      shaft.scale.y = distance;
      shaft.position.y = distance / 2;
      mallet.position.y = distance;
    };
  } else if (key === 'coal_shovel') {
    part(machine, 'box', brass, 0, .3, 0, 2.52, .59, 1.47);
    for (let lump = 0; lump < 21; lump++) part(machine, 'rock', lump % 3 ? ink : 0x503956, (lump % 7 - 3) * .31, .59 + .15 * Math.sin(lump * 4), Math.floor(lump / 7) * .4 - .4, .63, .62, .62);
  } else if (key === 'runaway_boiler' || key === 'double_shift') {
    for (const side of sides) {
      part(machine, 'tube', key === 'double_shift' ? steel : brass, side * .56, .67, 0, .99, 1.33, .99);
      part(machine, 'tube', ivory, side * .56, 1.32, 0, 1.04, .13, 1.04);
    }
  } else if (key) {
    part(machine, 'box', key === 'caboose' ? 0x773352 : 0x21877f, 0, .72, 0, 2.42, 1.44, 1.36);
    for (const side of sides) {
      for (const height of [.18,.42,1.28]) part(machine,'box',brass,0,height,side*.705,2.44,.048,.07);
      for (const offset of [-.76,0,.76]) {
        part(machine,'box',ink,offset,.84,side*.722,.047,.72,.063);
        part(machine,'box',ink,offset,.94,side*.722,.56,.047,.063);
      }
    }
    part(machine, 'box', ink, 0, 1.49, 0, 2.68, .2, 1.61);
    for (const offset of [-.76, 0, .76]) part(machine, 'box', ivory, offset, .84, 0, .53, .65, 1.4);
  }
  return { root, deck, machine, head, arm, roll(time) {
    const angle = time * 7 / radius;
    wheels.forEach(wheel => wheel.rotation.z = angle);
    rods.forEach(rod => { rod.position.x = .29 * Math.cos(angle); rod.position.y = radius + .29 * Math.sin(angle); });
    deck.position.y = .024 * Math.sin(time * 12 + left);
    if (head) head.rotation.z = Math.sin(time * 6) * .11;
  } };
}

export function eagle(parent, scale) {
  const badge = joint(parent);
  badge.scale.setScalar(scale);
  for (const side of sides) {
    for (let row = 0; row < 3; row++) {
      part(badge, 'box', brass, side * (.26 - row * .04), .15 - row * .118, 0, .51 - row * .09, .078, .06).rotation.z = side * .35;
    }
  }
  part(badge, 'cone', ivory, 0, -.06, .02, .21, .56, .12).rotation.z = Math.PI;
  part(badge, 'box', ivory, .055, .21, .02, .21, .1, .1);
  return badge;
}

function skull(parent, scale) {
  const bone = joint(parent);
  bone.scale.setScalar(scale);
  part(bone,'rock',ivory,0,.06,0,.94,.84,.55);
  part(bone,'box',ivory,0,-.26,0,.53,.36,.37);
  for (const side of sides) {
    part(bone,'ball',0x140f22,side*.19,.04,.24,.29,.26,.15);
    part(bone,'box',ink,side*.09,-.38,.19,.045,.16,.05);
  }
  part(bone,'cone',ink,0,-.16,.255,.16,.2,.08);
  return bone;
}

function scarab(world) {
  const black = 0x0b1421, alloy = 0x485865, gold = 0xd39c44, green = 0x54ff26;
  const root = joint(world), body = joint(root), head = joint(body,0,1.14,.18);
  const arms = [], wings = [], cuffs = [];
  const sun = joint(body,0,1.14,-.46);
  part(sun,'ring',black,0,0,0,1.86,1.86,2.8);
  part(sun,'ring',gold,0,0,.12,1.83,1.83,.75);
  for (let tick=0; tick<16; tick++) {
    const mark = joint(sun);
    mark.rotation.z = tick*Math.PI/8;
    part(mark,'box',green,0,.85,.15,.054,tick%4 ? .1 : .35,.056);
  }
  part(body,'rock',black,0,.48,0,1.02,1,.68);
  part(body,'rock',green,0,.46,.34,.39,.55,.26);
  joint(body,0,.46,.5).userData.glow=green;
  part(body,'tube',gold,0,.09,0,.73,.09,.67);
  part(body,'rock',black,0,-.035,0,.81,.34,.58);
  const segment = .59;
  const walkers = sides.map(side => {
    const hip = joint(root,side*.224,1.16);
    const knee = joint(hip,0,-segment);
    const ankle = joint(knee,0,-segment);
    part(hip,'tube',alloy,0,-.27,0,.19,.58,.19);
    part(hip,'rock',black,0,-.19,0,.32,.49,.35);
    part(knee,'ball',gold,0,0,0,.28,.28,.28);
    part(knee,'rock',black,0,-.26,.02,.28,.65,.33);
    part(knee,'box',green,0,-.24,.18,.051,.37,.035);
    part(knee,'tube',gold,0,-.48,0,.24,.064,.24);
    part(ankle,'box',black,0,0,.09,.29,.18,.51);
    part(ankle,'box',alloy,0,.046,.218,.31,.122,.29);
    return {hip,knee,ankle,side};
  });
  part(head,'rock',alloy,0,.08,0,.84,.84,.8);
  part(head,'rock',black,0,.07,.29,.78,.46,.47);
  axle(head,gold,0,.08,.496,.36,.06);
  axle(head,green,0,.08,.54,.27,.05);
  axle(head,black,0,.08,.573,.105,.03);
  joint(head,0,.08,.6).userData.glow=green;
  part(head,'box',gold,0,.42,.17,.099,.42,.19);
  part(head,'rock',green,0,.61,.19,.14,.23,.17);
  for (const side of sides) {
    for (let row=0; row<5; row++) {
      part(head,'box',row%2 ? gold : black,side*(.34+row*.044),.29-row*.137,-.049,.18,.14,.52).rotation.z=side*.29;
    }
    part(head,'rock',gold,side*.17,-.144,.358,.24,.44,.18).rotation.z=-side*.4;
    const wing = joint(body,side*.29,.89,-.36);
    wings.push({wing,side});
    part(wing,'ball',black,side*.38,-.59,0,.86,1.87,.54);
    for (let band=0; band<5; band++) {
      const width = .71-.061*band;
      const level = -.22-band*.247;
      part(wing,'rock',alloy,side*.4,level,.16,width,.42,.32);
      part(wing,'box',green,side*.4,level,.331,width*.74,.041,.046).rotation.z=side*.32;
      part(wing,'rock',gold,side*(.45+width*.45),level,.093,.11,.34,.19);
    }
    const shoulder = joint(body,side*.54,.74), elbow = joint(shoulder,0,-.5), hand = joint(elbow,0,-.47);
    arms.push({shoulder,elbow,hand});
    part(shoulder,'rock',black,0,0,0,.45,.49,.49);
    part(shoulder,'tube',gold,0,-.14,0,.42,.06,.42);
    part(shoulder,'tube',alloy,0,-.34,0,.17,.36,.17);
    part(elbow,'ball',green,0,0,0,.23,.23,.23);
    part(elbow,'rock',black,0,-.29,0,.32,.51,.34);
    part(elbow,'tube',gold,0,-.41,0,.32,.07,.32);
    part(hand,'rock',alloy,0,-.103,0,.25,.32,.26);
    const cuff = joint(root);
    cuffs.push({side,cuff});
    part(cuff,'ring',green,0,0,0,1,1,1);
    for (let index=0; index<6; index++) {
      const setting = joint(cuff);
      setting.rotation.z = index*Math.PI/3;
      part(setting,'rock',gold,0,.46,0,.105,.14,.12);
    }
  }
  return {root,body,head,arms,legs:[],kind:'attendant',animate(time,swing,wind,travel) {
    const stride = 1.6;
    const cycle = travel/stride;
    const height = 1.16-.065*Math.sin(cycle*2*Math.PI)**2-.11*swing;
    body.position.y = height+.08;
    walkers.forEach(({hip,knee,ankle,side})=>{
      const phase = (cycle+(side>0 ? 0 : .5))%1;
      const lift = Math.max(0,-Math.sin(phase*2*Math.PI));
      const forward = stride*(.25-Math.min(phase,1-phase));
      const down = height-.09-.24*lift;
      const bend = Math.acos(Math.min(1,Math.hypot(down,forward)/(2*segment)));
      hip.position.y = height;
      hip.rotation.x = -Math.atan2(forward,down)-bend;
      knee.rotation.x = 2*bend;
      ankle.rotation.x = -hip.rotation.x-knee.rotation.x;
    });
    body.rotation.x *= .26;
    body.rotation.y *= .12;
    head.rotation.y = .15*(wind+swing);
    head.rotation.x = .13*swing;
    sun.rotation.z = time*.46+swing*1.57;
    sun.rotation.y = .52;
    const spread = .79*wind+1.31*swing;
    wings.forEach(({wing,side})=>{
      wing.rotation.set(.18,.33+.51*(wind+swing),side*(.36+spread+.068*Math.sin(time*3)));
    });
    cuffs.forEach(({side,cuff})=>{
      cuff.position.set(0,1.22+side*(.56-.23*swing),.84+wind*.36+.56*swing);
      cuff.rotation.set(1.57+.25*side,0,side*time*3);
      cuff.scale.setScalar(1.76*wind+1.48*swing);
    });
  }};
}

function outfit({kind, body, head, arms, legs}, coat) {
  const heavy = kind === 'unbending', orc = kind === 'brute', guard = kind === 'trooper';
  const gold = 0xc78937, leather = 0x60352a;
  if (heavy || guard) {
    part(body,'box',coat,0,.54,.09,heavy ? 1.19 : .82,.66,.63);
    eagle(body, heavy ? .87 : .55).position.set(0,.61,.42);
    part(body,'box',leather,0,.5,-.4,.69,.84,.43);
    part(head,'tube',ink,0,.06,0,.68,.58,.72);
    part(head,'ball',coat,0,.31,-.04,.84,.62,.85);
    part(head,'tube',coat,0,.24,.02,heavy ? .85 : 1,.11,1);
    part(head,'box',heavy ? gold : 0x544940,0,-.09,.37,.32,.31,.23);
    for (let slot=-2; slot<=2; slot++) part(head,'box',ink,slot*.057,-.09,.49,.031,.21,.02);
    for (const side of sides) {
      part(head,'box',0xff4021,side*.158,.12,.35,.266,.072,.075).rotation.y = side*.39;
      joint(head,side*.19,.12,.409).userData.glow=0xff3011;
      part(head,'box',coat,side*.32,-.023,-.06,.13,.38,.47);
      part(body,'box',leather,side*.32,.12,.337,.26,.28,.21);
      part(body,'box',gold,side*.32,.15,.45,.075,.09,.03);
      if (heavy) {
        part(body,'tube',gold,side*.39,.69,-.49,.28,1.19,.28);
        part(body,'box',0xa71233,side*.17,-.22,.37,.33,.67,.07).rotation.x = -.19;
      } else {
        part(head,'tube',0x464534,side*.235,-.14,.32,.25,.22,.25).rotation.z = side*1.2;
      }
    }
    if (heavy) {
      part(head,'box',gold,0,.41,.15,.105,.49,.58);
      for (let tuft=0; tuft<7; tuft++) part(head,'rock',0xb20c2e,0,.71-tuft*.032,.26-tuft*.126,.18,.46,.26).rotation.x = -.15*tuft;
    } else part(body,'tube',ink,.25,1.02,-.51,.035,1.64,.035);
  } else if (orc) {
    head.position.z = .26;
    part(head,'rock',coat,0,.15,0,1,.88,.98);
    part(head,'box',ink,0,-.056,.42,.69,.18,.42);
    part(head,'rock',coat,0,-.2,.36,.94,.48,.79);
    for (let spike=0; spike<6; spike++) part(head,'cone',0xf0351a,0,.64,.29-spike*.148,.26,.58,.29).rotation.x = .4-spike*.23;
    for (const side of sides) {
      part(head,'cone',coat,side*.55,.19,0,.33,.57,.29).rotation.z = -side*.98;
      part(head,'cone',ivory,side*.29,.012,.64,.16,.52,.17).rotation.x = .24;
      part(head,'ball',0xffb518,side*.19,.156,.433,.17,.106,.13);
      part(head,'box',0x386320,side*.2,.239,.396,.39,.114,.2).rotation.z = side*.25;
      part(head,'ring',brass,side*.565,.063,0,.23,.23,.39);
    }
    part(body,'box',leather,0,.53,.44,.21,1.31,.12).rotation.z = -.83;
  }
  arms.forEach(({shoulder,elbow}, index) => {
    const side = index ? 1 : -1;
    const {knee} = legs[index];
    part(knee,'rock',heavy ? gold : ink,0,-.04,.15,.38,.35,.24);
    part(elbow,'tube',ink,0,-.36,0,orc || heavy ? .46 : .33,.21,orc || heavy ? .46 : .33);
    if (heavy || orc) {
      const plate = joint(shoulder,side*.095,.04,0);
      plate.rotation.y = side * .99;
      part(plate,'rock',orc ? 0xbe3017 : coat,0,0,0,.99,.86,.99);
      part(plate,'tube',orc ? ink : gold,0,-.167,0,1,.105,1);
      if (heavy) {
        skull(plate,.46).position.set(0,.04,.475);
        for (const edge of sides) {
          const trim = joint(plate);
          trim.rotation.y = edge*.86;
          skull(trim,.26).position.set(0,.05,.47);
        }
      } else {
        for (let stud=-2; stud<=2; stud++) {
          part(plate,'box',stud%2 ? ivory : ink,stud*.156,-.115,.47,.16,.16,.07);
          part(plate,'cone',steel,stud*.17,.45,0,.22,.5,.21).rotation.z = -stud*.32;
        }
      }
    } else if (guard) {
      part(shoulder,'tube',coat,0,-.07,0,.46,.32,.46);
      const patch = eagle(shoulder,.34);
      patch.position.set(side*.214,-.06,.089);
      patch.rotation.y = side*1.18;
    } else {
      part(shoulder,'tube',ivory,0,-.18,0,.368,.079,.42);
      part(head,'ring',brass,side*.36,-.08,.093,.17,.23,.32).rotation.y = side*.89;
      part(head,'box',pink,.18*side,.098,.34,.29,.134,.065).rotation.y = side*.41;
    }
  });
}

function ventMaw(world) {
  const root = joint(world), body = joint(root), head = joint(body,0,.36,.79);
  const shell = 0x402164, coral = 0xff4563, acid = 0xf4ff52;
  const jaw = joint(head,0,-.12,.07), legs = [], tail = [];
  part(body,'ball',shell,0,.18,0,1.14,1.13,2.06);
  part(head,'rock',shell,0,.13,.19,1.17,.86,1.04);
  part(jaw,'rock',coral,0,-.13,.36,.91,.25,.79);
  for (let row=0; row<5; row++) {
    part(body,'rock',row%2 ? shell : 0x813098,0,.52,.56-row*.29,1.16,.64,.62);
    part(body,'cone',coral,0,.91,.56-row*.29,.24,.72-row*.071,.33).rotation.x=-.65;
    const link = joint(tail.at(-1) ?? body,0,row ? 0 : .11,row ? -.37 : -.77);
    tail.push(link);
    part(link,'rock',row===4 ? acid : shell,0,0,-.19,.48-row*.057,.46-row*.057,.64);
  }
  for (const side of sides) {
    for (let row=0; row<3; row++) {
      const depth=.65-row*.62;
      const hip = joint(body,side*.4,.02,depth), knee = joint(hip,side*.41,-.27);
      legs.push({hip,knee});
      part(hip,'rock',shell,side*.24,-.11,0,.31,.72,.33).rotation.z=side*1.07;
      part(knee,'ball',coral,0,0,0,.29,.29,.29);
      part(knee,'cone',ivory,0,-.29,0,.23,.68,.23).rotation.x=Math.PI;
      part(head,'ball',acid,side*(.24+row*.12),.21+row*.062,.642-row*.111,.16,.15,.16);
      part(jaw,'cone',ivory,side*(.08+row*.126),.024,.66-row*.048,.11,.28,.12);
    }
    joint(head,side*.27,.23,.729).userData.glow=acid;
    part(head,'cone',ivory,side*.39,-.157,.53,.22,.61,.17).rotation.x=2.81;
  }
  return {root,body,head,legs,arms:[],kind:'vent_maw',height:2.16,animate(time,swing,wind) {
    body.rotation.x *= .32;
    body.rotation.y *= .19;
    body.position.y -= .26*wind;
    jaw.rotation.x = .19+.12*Math.sin(time*4)+wind*1.04-.15*swing;
    tail.forEach((link,index)=>{
      link.rotation.x = .24+.09*Math.cos(time*4-index)+wind*.16;
      link.rotation.y = .21*Math.sin(time*5-index*.7);
    });
  }};
}

function hourGullet(world) {
  const root = joint(world), body = joint(root,0,1), head = joint(body,0,1.03,.56);
  const soot = 0x211b2b, clay = 0x804235, hide = 0x51404a, glow = 0xffb12b;
  const legs = [], arms = [], fringe = [], jaws = [];
  part(body,'rock',soot,0,.48,.05,.93,1.51,.83);
  part(body,'rock',hide,0,.95,-.28,1.51,1.26,1.26);
  for (let tier=0; tier<5; tier++) {
    const shelf=joint(body,.18*Math.sin(tier*5),1.13+tier*.155,-.49+tier*.079);
    shelf.rotation.z=.23*Math.sin(tier*4);
    const width=1.49-tier*.18;
    part(shelf,'ball',tier%2 ? clay : 0x653442,0,0,0,width,.33,width*.8);
    part(shelf,'ball',0xe89650,0,-.063,0,width*.97,.23,width*.79);
  }
  for (let strip=0; strip<17; strip++) {
    const angle=strip*.31+.71;
    const rag=joint(body,.64*Math.sin(angle),1.12,.66*Math.cos(angle)-.19);
    const length=1.47+.39*Math.cos(strip*17);
    rag.rotation.y=angle;
    part(rag,'rock',[hide,soot,clay,0x60404c][strip%4],0,-length*.46,0,.41,length,.19);
    part(rag,'box',soot,0,-length*.84,0,.12,length*.39,.07);
    fringe.push(rag);
  }
  part(head,'rock',soot,0,.05,.03,1.04,.95,.94);
  part(head,'ball',glow,0,.016,.475,.33,.64,.19);
  joint(head,0,.09,.616).userData.glow=glow;
  for (const side of sides) {
    const jaw=joint(head,side*.056,.03,.43);
    jaws.push(jaw);
    part(jaw,'rock',0xd8b47d,side*.19,0,0,.39,.84,.33).rotation.z=-side*.16;
    for (let index=0; index<4; index++) {
      part(jaw,'box',soot,side*.19,.18-index*.117,.146,.17,.052,.069).rotation.z=side*.29;
    }
    const hip=joint(body,side*.31), knee=joint(hip,0,-.53);
    legs.push({hip,knee});
    part(hip,'rock',hide,0,-.26,0,.33,.67,.38);
    part(knee,'rock',soot,0,-.22,0,.23,.59,.28);
    part(knee,'rock',clay,0,-.45,.11,.35,.17,.62);
    const shoulder=joint(body,side*.64,.89,.29), elbow=joint(shoulder,0,-.86), hand=joint(elbow,0,-.81);
    arms.push({shoulder,elbow,hand});
    for (const limb of [shoulder,elbow]) {
      for (let band=0; band<6; band++) {
        const width=.32-.019*band;
        part(limb,'rock',band%2 ? hide : clay,0,-band*.143,0,width,.247,width);
      }
    }
    const palm=joint(hand);
    part(palm,'rock',soot,0,0,0,.34,.35,.39);
    for (let digit=-1; digit<=1; digit++) part(palm,'cone',0xfbc790,digit*.12,-.19,.1,.105,.45,.128).rotation.x=2.74;
  }
  const spores=Array.from({length:42},(_,index)=>part(root,'rock',index%4 ? clay : glow,0,0,0,1,1,1));
  return {root,body,head,arms,legs,kind:'hour_gullet',height:3.13,animate(time,swing,wind) {
    body.rotation.x=.29+.06*Math.sin(time*3)-.36*wind+.12*swing;
    body.rotation.y*=.39;
    head.rotation.x=-body.rotation.x+.15*Math.sin(time*2);
    head.rotation.y=.23-body.rotation.y;
    jaws.forEach((jaw,index)=>{jaw.position.x=(index ? 1 : -1)*(.044+.17*wind+.063*swing);});
    fringe.forEach((rag,index)=>{rag.rotation.x=-.23-.13*Math.sin(time*4+index)-.59*wind;});
    spores.forEach((spore,index)=>{
      const phase=(index*.618+time*.39)%1, angle=index*2.4+time;
      const radius=.91+phase*.67+wind*.53;
      spore.position.set(Math.sin(angle)*radius,phase*2.89,Math.cos(angle)*radius+swing*phase*2.3);
      spore.scale.setScalar((.035+.043*wind)*Math.sin(phase*Math.PI));
    });
  }};
}

function undercity(world,kind) {
  const root = joint(world), body = joint(root), head = joint(body,0,1.17);
  const robe = 0x971234, light = 0xff661b;
  const arms = [], legs = [], flames = [];
  part(body,'rock',robe,0,.43,0,1.04,1.26,.74);
  part(body,'cone',robe,0,.11,0,1.13,1.53,.91);
  part(body,'tube',ink,0,.19,0,.92,.21,.79);
  part(body,'box',brass,0,.18,.4,.24,.2,.08);
  for (const side of sides) {
    const hip = joint(body,.23*side), knee = joint(hip,0,-.53);
    legs.push({hip,knee});
    part(hip,'tube',ink,0,-.26,0,.29,.57,.3);
    part(knee,'tube',ink,0,-.2,0,.28,.49,.29);
    part(knee,'box',ink,0,-.43,.08,.32,.19,.53);
    const shoulder = joint(body,side*.51,.77), elbow = joint(shoulder,0,-.51), hand = joint(elbow,0,-.47);
    arms.push({shoulder,elbow,hand});
    part(shoulder,'rock',robe,0,-.14,0,.49,.77,.52);
    part(elbow,'tube',robe,0,-.19,0,.38,.51,.4);
    part(elbow,'tube',brass,0,-.35,0,.41,.092,.43);
    part(hand,'rock',ivory,0,-.04,0,.28,.35,.28);
    for (let index=0; index<3; index++) {
      part(body,'box',index%2 ? ink : brass,side*(.24+.05*index),.64-.081*index,.361,.46,.074,.09).rotation.z=side*.55;
    }
  }
  part(head,'rock',robe,0,.13,0,.92,.99,.93);
  part(head,'cone',robe,0,.55,-.15,.81,.97,.88).rotation.x=-.41;
  part(head,'ball',0x160b20,0,.089,.29,.69,.78,.41);
  skull(head,.51).position.set(0,.055,.456);
  for (const side of sides) {
    joint(head,side*.099,.084,.606).userData.glow=light;
    for (let index=0; index<3; index++) {
      const offset=side*(.42+index*.182), height=1.66-index*.26;
      part(body,'tube',ivory,offset,height/2+.36,-.42,.133,height-.72,.133);
      part(body,'tube',brass,offset,height-.14,-.42,.16,.08,.16);
      const flame = joint(body,offset,height,-.42);
      flames.push(flame);
      part(flame,'cone',light,0,.15,0,.166,.39,.174);
      joint(flame,0,.117,0).userData.glow=light;
    }
  }
  const brand = joint(root);
  part(brand,'ring',light,0,0,0,1,1,1);
  for (let ray=0; ray<3; ray++) part(brand,'box',brass,0,0,0,.029,.87,.029).rotation.z=ray*Math.PI/3;
  return {root,body,head,arms,legs,kind,height:3.24,animate(time,swing,wind) {
    flames.forEach((flame,index)=>{flame.scale.y=1+.27*Math.sin(time*16+index*4)+wind;});
    arms[0].shoulder.rotation.x-=wind*2.4+swing*1.2;
    brand.position.set(0,1.86-.58*swing,.91+swing*.81);
    brand.rotation.set(.17,.39,time*4);
    brand.scale.setScalar(1.32*wind+.89*swing);
  }};
}

function pitCrew(world,kind) {
  const root=joint(world), body=joint(root,0,1), head=joint(body,0,1.09,.19);
  const giant=kind==='seam_splitter', suit=0xcc501a, tar=0x27152f, flesh=0xad395c, lamp=0xffec72;
  const arms=[], legs=[], growths=[];
  part(body,'rock',suit,0,.47,0,giant ? 1.48 : .88,1.16,.78);
  part(body,'box',tar,0,.22,0,.88,.19,.79);
  part(body,'box',brass,0,.22,.41,.21,.14,.08);
  part(body,'box',tar,0,.68,-.51,.79,1.13,.47);
  part(head,'rock',flesh,0,.04,0,.79,.75,.72);
  part(head,'tube',brass,0,.28,.066,.96,.1,.99);
  part(head,'ball',suit,0,.31,0,.86,.64,.87);
  axle(head,tar,0,.37,.44,.34,.18);
  axle(head,lamp,0,.37,.54,.24,.06);
  joint(head,0,.37,.59).userData.glow=lamp;
  part(head,'box',tar,0,.13,.33,.65,.18,.17);
  for (const side of sides) {
    part(head,'box',mint,side*.165,.13,.43,.228,.085,.046);
    part(body,'tube',steel,side*.29,.74,-.62,.29,1.16,.29);
    part(body,'box',lamp,side*.25,.62,.32,.11,.64,.13).rotation.z=side*.23;
    const hip=joint(body,side*.24), knee=joint(hip,0,-.53);
    legs.push({hip,knee});
    part(hip,'tube',suit,0,-.25,0,.39,.57,.41);
    part(knee,'tube',tar,0,-.22,0,.35,.51,.39);
    part(knee,'tube',lamp,0,-.15,0,.36,.088,.41);
    part(knee,'box',tar,0,-.433,.08,.39,.19,.56);
    const shoulder=joint(body,side*.47,.78), elbow=joint(shoulder,0,-.52), hand=joint(elbow,0,-.47);
    arms.push({shoulder,elbow,hand});
    part(shoulder,'rock',suit,0,-.17,0,.44,.74,.5);
    part(elbow,'tube',tar,0,-.19,0,.32,.49,.35);
    part(elbow,'tube',brass,0,-.25,0,.34,.12,.37);
    part(hand,'rock',tar,0,-.04,0,.36,.36,.39);
  }
  const third=joint(body,.36,.49,-.48), fold=joint(third,0,.92), claw=joint(fold,0,.84);
  for (const limb of [third,fold]) {
    part(limb,'rock',flesh,0,.42,0,.39,1.1,.43);
    for(let band=0;band<4;band++) part(limb,'tube',tar,0,.22*band,0,.38,.052,.39);
  }
  part(claw,'rock',flesh,0,0,0,.51,.52,.54);
  if (giant) {
    third.scale.setScalar(1.34);
    part(claw,'ball',tar,0,.15,0,.96,.86,.98);
    for (let index=0;index<16;index++) {
      const lump=joint(body,.55*Math.cos(index*2.4),.91+index*.069,-.5+.39*Math.sin(index*2.4));
      part(lump,'rock',index%2 ? flesh : 0x722349,0,0,0,.74,.72,.77);
      part(lump,'ball',lamp,.27,.07,.18,.29,.26,.29);
      part(lump,'ball',tar,.37,.07,.26,.14,.18,.14);
      growths.push(lump);
    }
    for(let index=0;index<8;index++) {
      const tooth=joint(claw);
      tooth.rotation.z=index*Math.PI/4;
      part(tooth,'cone',ivory,0,.54,0,.24,.67,.28);
    }
  } else {
    part(claw,'box',tar,0,.12,0,.43,.64,.42);
    part(claw,'cone',steel,0,.69,0,.46,.68,.46);
    for(let stripe=0;stripe<3;stripe++) part(claw,'tube',brass,0,.23*stripe,0,.55,.093,.55);
  }
  return {root,body,head,arms,legs,kind,height:giant ? 3.58 : 3.04,animate(time,swing,wind) {
    third.rotation.set(-1.61+.09*Math.sin(time*3)+1.21*wind+2.76*swing,0,-.27);
    fold.rotation.x=1.23-.81*swing;
    claw.rotation.y=time*5+wind*8;
    growths.forEach((lump,index)=>lump.scale.setScalar(.94+.1*Math.sin(time*5+index)+.18*wind));
  }};
}

function choir(world) {
  const root=joint(world), body=joint(root,0,1), head=joint(body,0,1.58,.23);
  const voidColor=0x0e0914, cloth=0x281329, lining=0x671635;
  const arms=[], legs=[], worms=[], tatters=[];
  function worm(parent, position, length, angle, size) {
    const chain=[];
    let link=joint(parent,...position);
    link.rotation.z=angle;
    const phase=worms.length*2.394;
    const skin=[0xe59d82,0x9e3544,0xd35263,0xffc793,0xb84558][worms.length%5];
    for(let segment=0;segment<length;segment++) {
      link=joint(link,0,segment ? -size*.79 : 0,0);
      const tip=segment===length-1;
      part(link,'ball',tip ? 0x520e25 : skin,0,-size*.35,0,size,size*1.26,size);
      if (tip) part(link,'ball',voidColor,0,-size*.55,size*.38,size*.58,size*.62,size*.4);
      chain.push(link);
    }
    worms.push({phase,chain});
  }
  part(body,'rock',voidColor,0,.71,0,1.05,1.69,.72);
  for (let strip=0;strip<17;strip++) {
    const angle=.53+strip*.326;
    const rag=joint(body,.56*Math.sin(angle),1.19,.39*Math.cos(angle)-.08);
    rag.rotation.y=angle;
    const length=1.91+.18*Math.sin(strip*17);
    part(rag,'box',strip%3 ? cloth : voidColor,0,-length*.49,0,.33,length,.15);
    part(rag,'cone',strip%3 ? cloth : voidColor,0,-length,.01,.39,.46,.18).rotation.z=Math.PI;
    if (strip===0 || strip===16) part(rag,'box',lining,0,-.95,.093,.124,1.94,.07);
    tatters.push(rag);
  }
  part(body,'rock',cloth,0,1.14,-.08,1.85,.81,.96);
  part(head,'rock',cloth,0,.08,-.08,1.34,1.41,1.23);
  part(head,'cone',cloth,0,.54,-.29,1.04,1.01,1.1).rotation.x=-.64;
  part(head,'ball',voidColor,0,.021,.31,1.16,1.21,.78);
  part(head,'ring',lining,0,.054,.51,1.15,1.23,1.7);
  for(let index=0;index<18;index++) {
    const angle=index*2.399, radius=.416*Math.sqrt(index/18);
    worm(head,[radius*Math.cos(angle),.15+radius*Math.sin(angle),.688-radius*.19],5+index%5,Math.cos(index*13)*1.24,.093);
  }
  for(let index=0;index<11;index++) worm(body,[.22*Math.sin(index*5),1.15-index*.103,.392],7,index%2 ? .62 : -.62,.103);
  for(const side of sides) {
    const hip=joint(body,side*.26), knee=joint(hip,0,-.53);
    legs.push({hip,knee});
    part(knee,'rock',voidColor,0,-.39,.084,.42,.29,.67);
    const shoulder=joint(body,side*.673,1.14), elbow=joint(shoulder,0,-.74), hand=joint(elbow,0,-.76);
    arms.push({shoulder,elbow,hand});
    part(shoulder,'rock',cloth,0,-.19,0,.62,1.06,.64);
    part(elbow,'tube',cloth,0,-.16,0,.53,.53,.53);
    part(elbow,'tube',lining,0,-.39,0,.556,.089,.556);
    const swarm=joint(hand);
    for(let strand=0;strand<9;strand++) {
      const angle=strand*2.4;
      worm(swarm,[.144*Math.cos(angle),.415,.144*Math.sin(angle)],8+strand%4,.42*Math.sin(angle),.121);
    }
    for(let strand=0;strand<4;strand++) worm(body,[side*(.46+.076*strand),1.33,-.02],8,.59*side,.11);
  }
  return {root,body,head,legs,arms,kind:'pit_choir',height:3.66,animate(time,swing,wind) {
    body.rotation.x*=.51;
    body.rotation.y*=.31;
    head.rotation.y=.36-body.rotation.y;
    head.rotation.z=.15*Math.sin(time*2)+wind*.51;
    tatters.forEach((rag,index)=>{rag.rotation.x=-.15-.05*Math.sin(time*4+index)-wind*.22;});
    worms.forEach(({phase,chain})=>chain.forEach((link,index)=>{
      link.rotation.x=.21*Math.cos(phase+time*4-index*.66)-.052-swing*.061;
      link.rotation.z=.29*Math.sin(time*5+index*.71+phase);
    }));
  }};
}

export function figure(world, kind) {
  if (kind === 'pit_choir') return choir(world);
  if (kind === 'third_shift' || kind === 'seam_splitter') return pitCrew(world,kind);
  if (kind === 'vent_maw') return ventMaw(world);
  if (kind === 'hour_gullet') return hourGullet(world);
  if (kind === 'ash_votary') return undercity(world,kind);
  if (kind === 'attendant') return scarab(world);
  if (kind === 'model_one') {
    const root = joint(world), body = joint(root, 0, .97), head = joint(body, 0, .26, .58);
    const arms = [], wheels = [];
    part(body, 'box', red, 0, .19, 0, 1.48, 1.22, 1.36);
    part(body, 'box', ink, 0, .21, 0, 1.54, .88, 1.4);
    axle(head, brass, 0, .05, .14, .66, .19);
    axle(head, ivory, 0, .05, .25, .49, .06);
    for (const side of sides) {
      for (const end of sides) {
        const wheel = joint(root, side * .72, .39, end * .56);
        wheels.push(wheel);
        part(wheel, 'tube', ink, 0, 0, 0, .78, .27, .78).rotation.z = Math.PI / 2;
        part(wheel, 'box', brass, side * .15, 0, 0, .07, .51, .09);
      }
      const shoulder = joint(body, side * .67, .69), elbow = joint(shoulder, 0, -.79), hand = joint(elbow, 0, -.67);
      part(shoulder, 'tube', steel, 0, -.39, 0, .26, .79, .26);
      part(elbow, 'ball', brass, 0, 0, 0, .42, .42, .42);
      part(elbow, 'box', red, 0, -.35, 0, .34, .7, .34);
      for (const claw of sides) part(hand, 'box', steel, 0, -.27, claw * .19, .2, .63, .13).rotation.x = claw * .32;
      arms.push({ shoulder, elbow, hand });
    }
    return { root, body, head, arms, wheels, kind, legs: [] };
  }
  if (kind === 'hound' || kind === 'horse') {
    const root = joint(world), body = joint(root, 0, .8), head = joint(body, 0, .26, .85);
    const hide = kind === 'horse' ? 0x50354c : 0x7c617a;
    part(body, 'ball', hide, 0, 0, 0, .71, .77, 1.9);
    part(body, 'cone', hide, 0, .2, -1.08, .22, 1, .22).rotation.x = -1.25;
    part(head, 'ball', hide, 0, .1, .07, .73, .71, .8);
    part(head, 'box', hide, 0, 0, .45, .48, .32, .56);
    part(head, 'box', ink, 0, .06, .74, .37, .19, .1);
    axle(head, red, 0, 0, -.23, .86, .2);
    for (let tuft=0; tuft<6; tuft++) {
      part(body,'rock',ink,0,.33+tuft*.04,.27+tuft*.119,.24,.28,.29);
    }
    const legs = [];
    for (const side of sides) {
      part(head, 'cone', hide, .23 * side, .5, 0, .26, .46, .26);
      part(head, 'ball', brass, .23 * side, .18, .36, .11, .12, .12);
      joint(head,.26*side,.18,.417).userData.glow=0xff5811;
      part(head,'box',ink,.24*side,.26,.32,.21,.072,.11).rotation.z=side*.34;
      part(head,'cone',ivory,.174*side,-.155,.564,.091,.19,.084).rotation.x=Math.PI;
      for (const end of sides) {
        const hip = joint(body, .21 * side, 0, end * .59), knee = joint(hip, 0, -.39);
        part(hip, 'ball', hide, 0, -.18, 0, .27, .64, .32);
        part(knee, 'tube', ink, 0, -.2, 0, .17, .44, .17);
        part(knee,'rock',hide,0,-.36,.052,.23,.19,.31);
        legs.push({ hip, knee });
      }
    }
    return { root, body, head, legs, arms: [], kind };
  }
  const hero = kind === 'player', brute = kind === 'brute', knight = kind === 'unbending';
  const hat = kind === 'brand_hand' || kind === 'devil_rider';
  const skin = brute ? 0x79b938 : hat ? 0xe57772 : ivory;
  const coat = hero ? pink : brute ? skin : knight ? 0x243858 : hat ? 0x88294d : 0x646438;
  const root = joint(world), body = joint(root, 0, 1.01), head = joint(body, 0, 1.12);
  const arms = [], legs = [];
  part(body, 'ball', coat, 0, .42, 0, brute ? 1.35 : .89, 1.07, brute ? 1 : .55);
  part(body, 'box', ink, 0, .1, 0, .78, .14, .52);
  part(body, 'box', brass, 0, .1, .28, .19, .17, .09);
  part(body, 'ball', hero ? ivory : ink, 0, .86, 0, .75, .29, .64);
  if (!['brute','trooper','unbending'].includes(kind)) {
    part(head, 'ball', skin, 0, .1, 0, .69, .75, .73);
    part(head, 'ball', skin, 0, .025, .36, .11, .12, .13);
    part(head, 'box', ink, 0, -.093, .306, .15, .025, .046);
    part(head, 'ball', hero ? ink : coat, 0, .3, -.04, .76, .57, .78);
  }
  if (hero) {
    for (let lock = 0; lock < 6; lock++) part(head, 'cone', ink, (lock - 3) * .116, .54, -.16, .26, .48 + .12 * Math.sin(lock), .32).rotation.x = -.9;
    for (const side of sides) {
      part(head, 'ball', ink, .29 * side, .05, -.14, .23, .6, .43);
      part(head, 'tube', brass, .345 * side, -.02, .075, .12, .05, .12).rotation.z = Math.PI / 2;
      for (let stripe = 0; stripe < 3; stripe++) part(body,'box',ivory,.33 * side,.32 + stripe * .11,.182,.084,.05,.12);
    }
    part(body, 'box', 0x80e3e2, 0, .5, -.33, .58, .72, .28);
    part(body, 'box', ivory, 0, .46, .26, .11, .62, .09);
  } else if (hat) {
    part(head, 'tube', ink, 0, .38, 0, .75, .63, .75);
    part(head, 'tube', red, 0, .23, 0, .81, .16, .81);
    part(head, 'tube', ink, 0, .17, 0, 1.29, .08, 1.29);
    part(head,'ball',ink,0,-.1,.26,.69,.41,.4);
    for (const side of sides) {
      part(head,'cone',red,side*.46,.39,0,.26,.61,.3).rotation.z = -side*.49;
      part(head,'box',brass,side*.16,.09,.343,.24,.079,.099).rotation.z = side*.26;
      part(body,'box',red,side*.196,.59,.24,.11,.66,.11).rotation.z = side*-.45;
      part(body,'box',red,side*.19,.65,-.89,.33,.072,1.5).rotation.x = -.26;
    }
  }
  for (const side of sides) {
    if (hero || hat) part(head, 'ball', ink, side * .14, .1, .35, .106, .109, .065);
    if (hero) part(head, 'box', ink, side * .14, .19, .35, .15, .033, .045).rotation.z = side * .27;
    const shoulder = joint(body, side * (brute || knight ? .69 : .44), .74);
    const elbow = joint(shoulder, 0, -.5);
    const hand = joint(elbow, 0, -.47);
    arms.push({ shoulder, elbow, hand });
    part(shoulder, 'ball', coat, 0, -.17, 0, knight || brute ? .59 : .34, .72, .41);
    part(elbow, 'tube', brute ? skin : coat, 0, -.22, 0, .28, .5, .28);
    part(hand, 'rock', hero || brute ? skin : ink, 0, 0, 0, brute ? .6 : .35, brute ? .61 : .39, brute ? .6 : .39);
    const hip = joint(body, side * .22), knee = joint(hip, 0, -.53);
    legs.push({ hip, knee });
    part(hip, 'tube', ink, 0, -.26, 0, .34, .57, .36);
    part(knee, 'tube', hero ? ink : coat, 0, -.22, 0, .29, .51, .29);
    part(knee, 'box', hero ? ivory : ink, 0, -.43, .09, .34, .2, .57);
  }
  const board = joint(root, 0, .14);
  if (hero) {
    part(board, 'box', ink, 0, 0, 0, .63, .11, 1.76);
    for (const side of sides) {
      part(board, 'box', pink, 0, .06, side * .94, .62, .11, .35).rotation.x = -.35 * side;
      joint(board,-.28,.13,side*1.07).userData.glow=pink;
      for (const end of sides) part(board, 'tube', pink, side * .26, -.08, .62 * end, .19, .15, .19).rotation.z = Math.PI / 2;
    }
  } else if (knight || hat) {
    const grip = arms[knight ? 1 : 0].hand;
    part(grip, 'tube', brass, 0, -.38, 0, .09, 1.52, .09);
    part(grip, 'box', hat ? red : steel, 0, -1.06, 0, .68, .38, .41);
    part(grip, 'box', brass, 0, -1.06, 0, .18, .42, .45);
  }
  const rig = { root, body, head, arms, legs, board, kind };
  if (!hat) outfit(rig, coat);
  return rig;
}
