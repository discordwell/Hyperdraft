import * as THREE from 'three';
import { batch, figure, joint, part, vehicle, mint, ink, eagle } from './models.js';
import { landscape } from './world.js';

const clamp = value => Math.min(1, Math.max(0, value));
const ease = value => clamp(value) ** 2 * (3 - 2 * clamp(value));
const point = (left, up, depth) => new THREE.Vector3(left, up, depth);
const half = Math.PI / 2;

function pose(rig, time, stride, duck, wind, swing, recoil) {
  const animal = !rig.arms.length;
  const wave = Math.sin(time * 12);
  const skater = rig.kind === 'player';
  const bend = .1 + duck * .73 + (skater ? .54 + .06 * Math.sin(time * 3) : 0);
  rig.body.position.y = (animal ? .8 : Math.cos(bend) + (skater ? .18 : 0)) + .062 * stride * Math.abs(wave);
  rig.body.rotation.set((skater ? .32 : .12) + duck * .4 - wind * .35 + swing * .5 - recoil * .64, (wind - swing) * .72 + (skater ? -.48 : 0), -.18 * recoil);
  rig.head.rotation.x = -.6 * rig.body.rotation.x + .045 * Math.sin(time * 4);
  rig.head.rotation.y = -.84 * rig.body.rotation.y;
  rig.legs.forEach(({ hip, knee }, index) => {
    const side = index % 2 ? 1 : -1;
    const step = side * stride * wave * (index > 1 ? -.82 : 1);
    hip.rotation.x = -.7 * step - bend - rig.body.rotation.x - (skater ? side * .32 : 0);
    knee.rotation.x = bend * 2 + Math.max(0, step) * .68;
  });
  rig.arms.forEach(({ shoulder, elbow }, index) => {
    const side = index ? 1 : -1;
    shoulder.rotation.set(0, 0, side * (.2 + (skater ? .32 + .47 * swing : .08) + wind * .32));
    shoulder.rotation.x = side * stride * wave * .58 + (index === rig.leadArm ? -2.74 * wind - 1.95 * swing : -.42 * swing) - recoil + (skater ? side * (.75 + .14 * Math.sin(time * 2.4)) : 0);
    elbow.rotation.set(-.45 - .37 * stride - .67 * wind + .41 * swing, 0, 0);
  });
}

function reach(rig, contact, amount) {
  const { shoulder, elbow, hand } = rig.arms[rig.leadArm];
  const upperLength = -elbow.position.y;
  const length = rig.wheels ? 1.13 : hand.children.length > 1 ? 1.53 : -hand.position.y;
  const down = point(0, -1, 0);
  const direction = rig.body.worldToLocal(contact.clone()).sub(shoulder.position);
  const distance = Math.max(.01, direction.length());
  direction.normalize();
  const cosine = (distance ** 2 + upperLength ** 2 - length ** 2) / (2 * distance * upperLength);
  const upper = direction.clone().applyAxisAngle(point(1,0,0), -Math.acos(THREE.MathUtils.clamp(cosine,-1,1)));
  const rotation = new THREE.Quaternion().setFromUnitVectors(down, upper);
  const lower = direction.multiplyScalar(distance).addScaledVector(upper, -upperLength).normalize().applyQuaternion(rotation.clone().invert());
  shoulder.quaternion.slerp(rotation, amount);
  elbow.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(down, lower), amount);
}

function printPass(renderer, train) {
  const context = renderer.getContext();
  const debug = context.getExtension('WEBGL_debug_renderer_info');
  const software = debug && /swiftshader|llvmpipe/i.test(context.getParameter(debug.UNMASKED_RENDERER_WEBGL));
  const target = new THREE.WebGLRenderTarget(1,1,{samples:software ? 0 : 4});
  const pixel = new THREE.Vector2();
  const material = new THREE.ShaderMaterial({
    uniforms: { image: {value: target.texture}, pixel: {value:pixel}, grit: {value:train ? .034 : .082} },
    vertexShader: `varying vec2 screen;
      void main(){ screen=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `uniform sampler2D image;
      uniform vec2 pixel;
      uniform float grit;
      varying vec2 screen;
      void main(){
        vec3 color=texture2D(image,screen).rgb;
        vec3 bloom=vec3(0.);
        float edge=0.;
        for(int direction=0;direction<4;direction++){
          float angle=float(direction)*1.5707963;
          vec2 stepUV=pixel*vec2(cos(angle),sin(angle));
          vec3 nearColor=texture2D(image,screen+stepUV*1.35).rgb;
          edge=max(edge,dot(nearColor-color,vec3(.3,.55,.15)));
          for(int radius=1;radius<=3;radius++){
            vec3 sampleColor=texture2D(image,screen+stepUV*float(radius*radius)).rgb;
            bloom+=max(vec3(0.),sampleColor-.66)/float(radius);
          }
        }
        color*=1.-smoothstep(.12,.63,edge)*.65;
        color+=bloom*.115;
        vec2 centered=screen-.5;
        color*=1.12-dot(centered,centered)*.95;
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        gl_FragColor.rgb+=(grain-.5)*grit;
      }`,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2),material);
  const lens = new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  return {
    render(scene,camera) {
      const {width,height} = renderer.domElement;
      pixel.set(1/width,1/height);
      target.setSize(width,height);
      renderer.setRenderTarget(target);
      renderer.render(scene,camera);
      renderer.setRenderTarget(null);
      renderer.render(quad,lens);
    },
    dispose() { target.dispose(); quad.geometry.dispose(); material.dispose(); },
  };
}

function skateMonarch(root) {
  const shade=0x10091a, gold=0xffac28, bronze=0x993c0d, light=0xffed98;
  const king=joint(root), torso=joint(king), halo=joint(torso,0,3.15,-.68);
  torso.rotation.y=-.36;
  part(halo,'tube',light,0,0,0,2.67,.08,2.67).rotation.x=half;
  for (const radius of [2.16,2.63,3.03]) part(halo,'ring',gold,0,0,.06,radius,radius,.6);
  for (let ray=0;ray<32;ray++) {
    const spoke=joint(halo);
    spoke.rotation.z=ray*Math.PI/16;
    part(spoke,'box',0xffffff,0,1.18,.09,.15,.18,.06);
    part(spoke,'cone',gold,0,1.53,0,.096,ray%4 ? .31 : .94,.11);
    if (!(ray%4)) joint(spoke,0,1.35,.16).userData.glow=0xffc12f;
  }
  const folds=[];
  for(let pleat=-6;pleat<=6;pleat++) {
    const fold=joint(torso,pleat*.166,2.52,-.45);
    fold.rotation.z=pleat*.078;
    part(fold,'cone',pleat%2 ? 0x850921 : 0xc71425,0,-1.23,0,.84,2.96,.36);
    folds.push(fold);
  }
  part(torso,'rock',bronze,0,1.97,0,1.72,1.66,1.04);
  part(torso,'rock',gold,0,2.19,.07,1.97,1.14,1.13);
  part(torso,'tube',bronze,0,2.67,.07,1.11,.36,.99);
  part(torso,'tube',gold,0,2.83,.07,1.15,.07,1.04);
  part(torso,'rock',shade,0,3.09,-.09,.98,1.14,.87);
  part(torso,'rock',0x733419,0,3.1,.27,.59,.79,.48);
  part(torso,'rock',0xcd7139,0,3.08,.49,.085,.17,.11);
  eagle(torso,1.44).position.set(0,2.19,.68);
  eagle(torso,.98).position.set(0,3.88,.05);
  part(torso,'rock',0xd0081b,0,1.45,.55,.31,.36,.2);
  for(const side of [-1,1]) {
    part(torso,'rock',shade,side*.39,2.99,.17,.38,1.17,.55).rotation.z=side*.34;
    part(torso,'box',light,side*.122,3.16,.497,.134,.032,.052).rotation.z=side*.24;
    for(let leaf=0;leaf<6;leaf++) {
      part(torso,'rock',leaf%2 ? light : gold,side*(.098+.06*leaf),3.64-leaf*.065,.39,.087,.234,.11).rotation.z=side*(leaf%2 ? .31 : 1.1);
      part(torso,'cone',gold,side*(.22+.042*leaf),3.94+.036*leaf,.01,.11,.23,.11).rotation.z=-side*.4;
    }
    const plate=joint(torso,side*1.08,2.42,0);
    plate.rotation.z=-side*.26;
    part(plate,'ball',bronze,0,0,0,1.33,1.19,1.33);
    part(plate,'tube',gold,0,-.23,0,1.4,.18,1.4);
    part(plate,'tube',gold,-side*.44,.16,0,1.49,.16,1.49).rotation.z=half;
    eagle(plate,1.03).position.set(0,.08,.65);
    for(let stud=-2;stud<=2;stud++) part(plate,'ball',light,stud*.21,-.22,.71-stud**2*.031,.074,.074,.074);
    for(let tier=0;tier<3;tier++) part(torso,'rock',tier%2 ? gold : bronze,side*.34,1.64-tier*.16,.39,.69,.27,.33).rotation.z=side*.31;
    part(torso,'tube',bronze,side*.48,.93,0,.74,.85,.74).rotation.z=side*.42;
    part(torso,'rock',gold,side*.64,.62,.21,.83,.78,.86);
    part(torso,'rock',bronze,side*.66,.24,.2,.74,.79,.91);
    part(torso,'rock',gold,side*.66,.15,.52,.72,.42,.89);
  }
  part(torso,'tube',bronze,1.32,1.75,0,.62,1.1,.68).rotation.z=.36;
  part(torso,'rock',gold,1.54,1.32,.26,.76,.99,.76);
  part(torso,'rock',0xdf121a,1.54,1.32,.63,.21,.37,.12);
  part(torso,'rock',shade,1.53,.86,.36,.58,.61,.58);
  const palm=joint(king), elbow=joint(king);
  part(palm,'rock',gold,0,0,0,.81,.84,.83);
  for(let digit=0;digit<4;digit++) {
    part(palm,'rock',0xffdc62,-.31,.313-digit*.206,.013,.39,.247,.64);
    part(palm,'rock',gold,-.23,.313-digit*.206,.318,.32,.209,.28);
  }
  part(palm,'rock',0xffcf42,-.08,.22,.43,.31,.62,.31).rotation.z=.76;
  part(palm,'tube',0xffef99,.36,0,0,.91,.18,.91).rotation.z=half;
  const forearm=part(king,'tube',gold,0,0,0,.64,1,.64);
  const upper=part(king,'tube',shade,0,0,0,.55,1,.55);
  function connect(segment,from,to) {
    const delta=to.clone().sub(from);
    segment.position.copy(from).lerp(to,.5);
    segment.scale.y=delta.length();
    segment.quaternion.setFromUnitVectors(point(0,1,0),delta.normalize());
  }
  return (rig,phase,contact)=>{
    const reveal=ease(phase/.29)*(1-ease((phase-.79)/.21));
    king.scale.setScalar(reveal);
    if (!reveal) return;
    king.position.set(rig.root.position.x+3.52,0,rig.root.position.z-.88);
    folds.forEach((fold,index)=>{fold.rotation.x=.37+.23*Math.sin(phase*10+index*.63);});
    halo.rotation.z=phase*.68;
    const slap=ease((phase-.24)/.34)*(1-ease((phase-.67)/.24));
    const {shoulder,elbow:arm,hand}=rig.arms[0];
    shoulder.rotation.set(-2.02*slap,0,-.19);
    arm.rotation.x=-.32;
    hand.getWorldPosition(contact);
    elbow.position.set(-.96,1.91+.16*slap,.61);
    palm.position.set(-.59,2.43,1.14).lerp(king.worldToLocal(contact.clone()).add(point(.61,0,0)),slap);
    palm.rotation.z=.38*(1-slap);
    connect(upper,point(-.92,2.37,-.56),elbow.position);
    connect(forearm,elbow.position,palm.position);
  };
}

export function createStage(canvas, train) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: false });
  const finish = printPass(renderer,train);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 2, .1, 130);
  const sun = new THREE.DirectionalLight(0xffebd3, 2.35);
  sun.position.set(-6, 11, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 10, bottom: -10, near: .1, far: 40 });
  sun.shadow.normalBias = .035;
  const rim = new THREE.DirectionalLight(train ? 0xff8899 : 0x83dcff, 4.1);
  rim.position.set(2, 4, -6);
  const flash = new THREE.PointLight(0xffdf82, 0, 5);
  scene.add(new THREE.HemisphereLight(0xffefff, 0x9180cf, 1.13), sun, rim, flash);
  let assembly, scenery, vehicles, figures, signature, hammer, trails, monarch, haze;
  const eclipse = new THREE.Color(0x140a22);
  function place(act, cars, cast) {
    const next = JSON.stringify([act, cars, cast]);
    if (next === signature) return;
    signature = next;
    assembly?.dispose();
    const root = new THREE.Group();
    scenery = landscape(scene, root, train, act);
    haze = scene.fog.color.clone();
    trails = train ? [] : Array.from({ length: 36 }, (_, index) =>
      part(root, 'box', index % 2 ? 0xff1674 : 0xfff9df, 0, 0, 0, 1, 1, 1));
    if (!train) {
      monarch=skateMonarch(root);
      const rail = joint(root, -3.3, 0, -1.67);
      part(rail, 'box', mint, 0, .59, 0, 4.22, .13, .14);
      for (const side of [-1, 1]) part(rail, 'box', ink, 1.8 * side, .29, 0, .1, .6, .1);
    }
    const start = -(cars.length + 1) * 1.45 + .25;
    vehicles = train ? ['engine', ...cars, 'caboose'].map((key, index) =>
      vehicle(root, key, start + (index ? 4.25 + (index - 1) * 2.9 : 0))) : [];
    hammer = train ? vehicle(new THREE.Group(), 'steam_hammer', 0).arm : null;
    if (hammer) root.add(hammer);
    figures = cast.map(({ id, kind, left }) => {
      const rig = figure(root, kind);
      rig.leadArm = train || kind === 'player' ? 0 : 1;
      const mount = kind === 'devil_rider' ? figure(root, 'horse') : null;
      return { id, kind, rig, mount, left, home: point(left, train ? -.2 : 0, train ? 4.35 : 0) };
    });
    assembly = batch(scene, root);
  }

  function frame(time, move = {}, progress = 0, level = 'lively') {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height || !assembly) return [];
    const ratio = Math.min(devicePixelRatio, 1.6, 2304 / width);
    if (canvas.width !== Math.floor(width * ratio) || canvas.height !== Math.floor(height * ratio)) {
      renderer.setSize(width * ratio, height * ratio, false);
    }
    if (level === 'off') { time = 0; move = {}; progress = 0; }
    const narrow = clamp(1.96 - width / height);
    for (const trail of trails) trail.scale.setScalar(0);
    for (const item of figures) {
      item.home.z = train ? 5.44 + 5.3 * narrow : 0;
      item.home.x = item.left - (!train && narrow && item.left > 0 && item.left < 3 ? narrow * 1.1 : 0);
    }
    const hero = move.who === 'player' || move.slot != null;
    const target = figures.find(actor => actor.id === move.at);
    const actor = figures.find(item => item.id === move.who);
    const action = move.pose;
    const approach = ease(progress / .5) * (1 - ease((progress - .67) / .33));
    const wind = ease(progress / .38) * (1 - ease((progress - .38) / .22));
    const swing = ease((progress - .38) / .22) * (1 - ease((progress - .67) / .28));
    const arc = Math.sin(Math.PI * clamp((progress - .22) / .58));
    const recoil = ease((progress - .57) / .07) * (1 - ease((progress - .66) / .31));
    const salute = !train && action === 'fist_bump' && actor?.kind === 'player';
    const foreground = salute ? 4.8 * approach : 0;
    const burst = move.hit || salute ? clamp((progress - .58) * 4) : 0;
    const focus = point(0, train ? 1.1 : 1.39, train ? 2.4 + 3.45 * narrow : 0);
    const contact = (target?.home ?? actor?.home ?? focus).clone();
    const trainLength = 5.9 + (vehicles.length - 1) * 2.9;
    const cab = vehicles[0]?.root.position.x ?? 0;
    const origin = vehicles[(move.slot ?? -1) + 1]?.root.position.x ?? cab;
    if (train && !hero && actor) {
      const rear = actor.kind === 'hound' || actor.kind === 'model_one';
      contact.set(rear ? vehicles.at(-1).root.position.x - .8 : cab + 1.8, rear ? -.16 : .3, 1.13);
    }
    if (action === 'grind' || action === 'carve') contact.set(-3.3, .25, -1.67);
    contact.y += target?.kind === 'hound' ? .78 : 1.14;
    const slam = train && hero && move.hit;
    const landing = target ? target.home.x : 0;
    if (hammer) {
      hammer.scale.setScalar(slam && move.slot == null ? Math.min(1, approach * 3) : 0);
      hammer.position.set(origin + 1.75, 2, 0);
    }
    function strike(arm, base) {
      arm.rotation.x = .4 - .62 * wind + 1.47 * swing;
      arm.rotation.z = 0;
      if (!slam) return;
      const direction = point(landing - base, contact.y - 2.05, contact.z);
      const reach = direction.length();
      arm.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(point(0,1,0), direction.normalize()), swing);
      arm.extend(1.52 + (reach - 1.52) * swing);
    }
    if (hammer && slam && move.slot == null) strike(hammer, origin + 1.75);
    vehicles.forEach((car, index) => {
      car.roll(time);
      const active = index === (move.slot ?? -1) + 1 && hero;
      car.deck.rotation.z = active ? -.052 * wind + .06 * swing : index === 0 && actor ? .08 * recoil : 0;
      car.machine.position.y = .96 + (active && action !== 'couple' ? .23 * wind : 0);
      car.machine.position.x = active && action === 'couple' ? 26 * (1 - ease(progress / .83)) : 0;
      car.machine.position.z = active && action === 'couple' ? -2 * Math.sin(progress * Math.PI) : 0;
      if (car.arm) {
        car.arm.scale.setScalar(1);
        car.arm.extend(1.52);
        car.arm.rotation.set(.45,0,0);
        if (active) strike(car.arm, car.root.position.x);
      }
    });
    for (const item of figures) {
      const { rig, home, mount } = item;
      const player = item.kind === 'player', acting = item === actor;
      const impact = item === target && move.hit ? recoil : 0;
      const run = (train ? 1 : acting && !player ? approach : 0) * (acting ? 1 - swing : 1);
      const jump = acting && player && action !== 'grind' ? arc * (salute ? .38 : 1) : 0;
      const duck = acting ? (player ? .85 * Math.sin(Math.PI * clamp(progress / .32)) + .48 * arc : .34 * wind) : 0;
      pose(rig, time, mount ? 0 : run, duck, acting ? wind : 0, acting ? swing : 0, impact);
      if (rig.wheels) {
        rig.wheels.forEach(wheel => wheel.rotation.x = -time * 14);
        rig.body.position.y = .97;
        rig.arms.forEach(({shoulder, elbow}, index) => {
          shoulder.rotation.set(-2.72 + .14 * Math.sin(time * 4 + index), 0, index ? .37 : -.37);
          elbow.rotation.x = 1.39;
        });
      }
      const facing = player ? 1 : -1;
      rig.root.position.copy(home);
      rig.root.rotation.set(0, facing * (player ? .88 : train ? 1.14 : .77), 0);
      if (acting) {
        const distance = !train && !player ? ({unbending:2.24, brute:1.68, attendant:1.3,vent_maw:1.69,ash_votary:1.77,hour_gullet:1.47,third_shift:2.35,seam_splitter:2.62,pit_choir:2.09}[item.kind] ?? 1.23) + wind * 1.55 :
          rig.arms.length ? player ? .87 : rig.arms[0].hand.children.length > 1 ? 1.44 : .91 : 1;
        const destination = contact.clone();
        destination.y = home.y;
        const direction = destination.clone().sub(home).normalize();
        if (target && move.hit || train) {
          destination.addScaledVector(direction, -distance);
          const advance = item.kind === 'hour_gullet' ? approach + .44*Math.sin(progress*17)*Math.sin(Math.PI*progress/.5)**2*(progress<.5 ? 1 : 0) : approach;
          rig.root.position.lerp(destination, advance);
          rig.root.rotation.y += (Math.atan2(direction.x, direction.z) - rig.root.rotation.y) * approach;
        }
        rig.root.position.y += jump * 1.52 + (train && !rig.wheels && !mount ? arc * .87 : 0);
        if (item.kind === 'vent_maw') rig.root.position.y += 1.31*Math.sin(Math.PI*clamp((progress-.32)/.29));
        if (rig.kind === 'hound') {
          rig.body.rotation.x = -.42 * wind + .19 * swing;
          rig.head.rotation.x = -.17 * swing;
          rig.legs.forEach(({ hip }, index) => hip.rotation.x -= (index % 2 ? 1 : -1) * arc);
        }
        if (player) {
          if (salute) {
            rig.root.position.z += foreground;
            rig.body.rotation.set(.06,0,0);
            rig.root.rotation.y=1.2;
          }
          const spin = ease((progress - .18) / .42);
          const turns = { seven_twenty: 2, drop_in: 1 }[action] || 0;
          rig.root.rotation.y += 2 * Math.PI * turns * spin + (action === 'carve' ? approach * Math.PI : 0);
          rig.board.rotation.x = -.54 * wind + .36 * swing;
          rig.board.rotation.z = action === 'kickflip' ? 2 * Math.PI * spin : 0;
          rig.board.position.y = .14 + .4 * wind;
          if (turns && jump > 0) trails.forEach((trail, index) => {
            const age = Math.floor(index / 2) / 18;
            const theta = rig.root.rotation.y - age * Math.PI * 1.6;
            const radius = (index % 2 ? 1 : -1) * (1 + .33 * age);
            trail.position.copy(rig.root.position).add(point(Math.sin(theta) * radius, .14 + age * .45, Math.cos(theta) * radius));
            trail.rotation.y = theta;
            trail.scale.set(.38, .055, .066).multiplyScalar((1 - age) * jump);
          });
          if (action === 'grind') {
            const onRail = ease(progress / .3) * (1 - ease((progress - .73) / .27));
            rig.root.position.set(home.x + 3.14 * ease(progress / .78) * (1 - ease((progress - .77) / .23)),
              .67 * onRail + .47 * Math.sin(Math.PI * onRail), -1.67 * onRail);
            rig.root.rotation.y += onRail * .5;
            rig.board.rotation.x = -.21 * Math.sin(onRail * Math.PI);
            rig.board.position.y = .14;
          }
        }
      } else if (player) {
        rig.root.position.x += .28 * Math.sin(time * 1.9);
        rig.board.rotation.set(0,0,0);
        rig.board.position.y = .14;
      }
      rig.root.position.x -= facing * impact * .49;
      rig.animate?.(time,acting ? swing : 0,acting ? wind : 0,rig.root.position.distanceTo(home));
      const size = item.kind === 'brute' ? 1.28 : item.kind === 'unbending' ? 1.16 : 1;
      if (move.defeat && item === target) {
        const fall = ease((progress - .64) / .36);
        rig.root.position.x += fall * (train ? 23 : 2);
        rig.root.rotation.z = -fall * half;
        rig.root.scale.setScalar(size * (train ? 1 : 1 - fall));
      } else rig.root.scale.setScalar(size);
      if (mount) {
        mount.root.position.copy(rig.root.position);
        mount.root.rotation.copy(rig.root.rotation);
        mount.root.scale.copy(rig.root.scale).multiplyScalar(1.6);
        pose(mount, time, 1, 0, 0, 0, impact);
        rig.root.position.y += .83;
      }
      if (acting && !player && rig.arms.length && swing) reach(rig, contact, swing);
    }
    if (!train) monarch(actor?.rig,salute ? progress : 0,contact);
    scenery(time, cab, contact, burst, actor?.kind === 'hour_gullet' ? approach : 0);
    flash.position.copy(contact).z += .7;
    flash.intensity = burst > 0 ? 19 * (1 - burst) ** 2 : 0;
    camera.aspect = width / height;
    const zoom = (level === 'lively' ? .96 : .48) * approach;
    const span = Math.max(train ? 8.6 : 6.7, (train ? trainLength * 1.16 : 15) / camera.aspect);
    const distance = (span * (1 - zoom) + Math.max(5.2, 8 / camera.aspect) * zoom) * 2.01;
    const dim = salute ? approach : 0;
    scene.fog.near = distance + 1.5 - dim;
    scene.fog.color.copy(haze).lerp(eclipse,dim);
    scene.fog.far = scene.fog.near + (train ? 33 : 23 - 19 * dim);
    const yaw = (train ? -.135 : -.045) + zoom * (salute ? -.12 : hero ? -.43 : train ? .48 : -.28);
    const tilt = (train ? .32 + .23 * narrow : .14) - zoom * .13;
    if (train) focus.y -= .17;
    if (salute) contact.copy(actor.home).add(point(1.86,2.42,foreground));
    else if (!train && hero) contact.y += .9;
    focus.lerp(contact, zoom * .92);
    if (!train && !hero) { focus.x += zoom * .73; focus.y += zoom * .61; }
    if (train && !hero) focus.y += .52 * zoom;
    focus.x += burst * (1 - burst) * Math.sin(progress * 162) * .32;
    camera.position.copy(focus).add(point(Math.sin(yaw) * Math.cos(tilt), Math.sin(tilt), Math.cos(yaw) * Math.cos(tilt)).multiplyScalar(distance));
    camera.lookAt(focus);
    camera.updateProjectionMatrix();
    assembly.update(canvas.height);
    finish.render(scene, camera);
    function screen(vector) {
      vector.project(camera);
      return { x: (1 + vector.x) * width / 2, y: (1 - vector.y) * height / 2 };
    }
    const anchors = figures.map(({id, rig, mount}) => {
      const feet = (mount ?? rig).root.position.clone();
      const top = rig.root.position.clone();
      top.y += (rig.height ?? (rig.kind === 'attendant' ? 3.58 : rig.arms.length ? 2.82 : 1.55)) * rig.root.scale.y;
      return { id, ...screen(feet), top: screen(top).y };
    });
    vehicles.forEach(({root}, index) => anchors.push({id: `car${index}`, ...screen(point(root.position.x, index ? 1.03 : 0, 1)), top: 0}));
    return anchors;
  }
  return { place, frame, dispose() {
    assembly?.dispose();
    scene.background?.dispose();
    sun.shadow.dispose();
    finish.dispose();
    renderer.dispose();
  } };
}
