import * as THREE from "three";
import type { Faltering } from "../falter.ts";

function wingSilk() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 896;
  const pen = canvas.getContext('2d')!;
  pen.lineJoin = pen.lineCap = 'round';
  const ink = '#191931', gold = '#ffbd55', pearl = '#fff1bd';
  const veins = (path: string, color: string, width: number) => {
    pen.strokeStyle = color;
    pen.lineWidth = width;
    pen.stroke(new Path2D(path));
  };
  function spot(left: number, top: number, radius: number, color: string) {
    pen.fillStyle = color;
    pen.beginPath();
    pen.arc(left, top, radius, 0, Math.PI * 2);
    pen.fill();
  }
  function star(left: number, top: number, size: number) {
    pen.save();
    pen.translate(left, top);
    pen.scale(size, size);
    pen.fillStyle = pearl;
    pen.fill(new Path2D('M0 -1 Q.1 -.14 .76 0 Q.1 .14 0 1 Q-.1 .14 -.76 0 Q-.1 -.14 0 -1'));
    pen.restore();
  }
  let seed = 87;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function lobe(outline: string, ribs: string, upper: boolean) {
    pen.save();
    const silk = pen.createLinearGradient(100, 480, 600, upper ? 110 : 690);
    silk.addColorStop(0, '#241930');
    silk.addColorStop(.32, '#903a27');
    silk.addColorStop(.57, '#eb7929');
    silk.addColorStop(.84, '#ffce68');
    silk.addColorStop(1, '#fff5cc');
    const shape = new Path2D(outline);
    pen.fillStyle = silk;
    pen.fill(shape);
    pen.clip(shape);
    for (let index = 0; index < 1800; index++) {
      const left = random() * 740, top = random() * 850;
      pen.strokeStyle = index % 2 ? '#fff6ba20' : '#62223a20';
      pen.lineWidth = random() * 3;
      pen.beginPath();
      pen.moveTo(left, top);
      pen.lineTo(left * .79, top * .79 + 101);
      pen.stroke();
    }
    veins(ribs, '#ffea9677', 10);
    veins(ribs, '#612135ac', 5);
    veins(outline, '#792e36', 129);
    veins(outline, gold, 118);
    veins(outline, ink, 109);
    veins(outline, '#334460', 77);
    veins(outline, ink, 65);
    veins(outline, gold, 26);
    veins(outline, pearl, 12);
    for (let index = 0; index < 17000; index++) {
      pen.fillStyle = index % 3 ? '#fffac240' : '#35133044';
      pen.fillRect(random() * 730, random() * 840, 1.8, 3);
    }
    pen.restore();
  }
  lobe('M36 469 Q374 340 563 505 Q671 609 552 647 Q542 704 479 695 Q426 696 405 781 Q372 805 341 711 Q264 722 237 637 Q162 624 36 469Z',
    'M50 477 Q395 486 589 571 M94 488 Q362 536 548 648 M168 511 Q350 588 395 768 M322 607 Q359 680 345 719 M248 554 L232 644', false);
  spot(435, 574, 64, ink);
  spot(435, 574, 51, '#8a3927');
  spot(436, 569, 46, ink);
  star(435, 571, 38);
  star(384, 705, 19);
  lobe('M31 481 C190 281 403 77 646 48 Q726 39 692 168 Q716 247 658 303 Q670 379 586 405 Q558 487 459 476 Q370 552 201 497Z',
    'M62 473 Q353 243 675 75 M72 480 Q347 317 693 181 M88 477 Q375 368 676 304 M71 478 Q310 421 597 410 M175 472 Q387 448 469 487 M338 327 Q359 379 330 446 M561 142 Q556 245 612 331', true);
  for (let index = 0; index < 9; index++) {
    spot(632 - index * 33, 83 + index * 6 + index * index * 1.2, 8 - index * .54, pearl);
  }
  for (const [left, top] of [[661,166],[655,215],[633,264],[609,332],[559,374],[515,422],[569,557],[530,614],[478,661]] as const) {
    spot(left, top, 10, gold);
    spot(left, top, 5, pearl);
  }
  spot(471, 277, 96, '#ffe9a0');
  spot(471, 277, 91, '#943d29');
  spot(471, 277, 83, ink);
  spot(471, 277, 69, gold);
  spot(481, 269, 62, ink);
  star(480, 269, 51);
  star(519, 290, 12);
  star(335, 390, 24);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const plane = new THREE.PlaneGeometry(.684, .756, 16, 12);
  plane.translate(.342, .062, 0);
  const positions = plane.getAttribute('position');
  const uv = plane.getAttribute('uv');
  for (let index = 0; index < positions.count; index++) {
    uv.setXY(index, (positions.getX(index)+.024)/.768, (positions.getY(index)+.416)/.896);
    positions.setZ(index, -.25 * positions.getY(index) ** 2 + .052 * Math.sin(positions.getX(index) * 5));
  }
  plane.computeVertexNormals();
  return new THREE.Mesh(plane, new THREE.MeshStandardMaterial({
    map: texture, emissiveMap: texture, emissive: 0xffffff, emissiveIntensity: .48,
    side: THREE.DoubleSide, alphaTest: .42, roughness: .78,
  }));
}

type Point = [number, number, number];

function joint(parent: THREE.Group, ...point: Point) {
  const group = new THREE.Group();
  group.position.set(...point);
  parent.add(group);
  return group;
}

function sculpt(parent: THREE.Group, material: THREE.Material, draw: (tools: {
  oval: (color: number, point: Point, radii: Point, tilt?: number) => void;
  taper: (color: number, start: Point, end: Point, base: number, tip: number) => void;
  cord: (color: number, points: Point[], radius: number) => void;
}) => void) {
  const vertices: number[] = [], normals: number[] = [], colors: number[] = [];
  function add(shape: THREE.BufferGeometry, tint: number) {
    const color = new THREE.Color(tint);
    const position = shape.getAttribute('position'), normal = shape.getAttribute('normal');
    for (let index = 0; index < shape.index!.count; index++) {
      const vertex = shape.index!.getX(index);
      vertices.push(position.getX(vertex), position.getY(vertex), position.getZ(vertex));
      normals.push(normal.getX(vertex), normal.getY(vertex), normal.getZ(vertex));
      colors.push(color.r, color.g, color.b);
    }
  }
  draw({
    oval(color, point, radii, tilt = 0) {
      const segments = Math.max(...radii) > .1 ? 32 : 14;
      add(new THREE.SphereGeometry(1, segments, segments / 2).scale(...radii).rotateZ(tilt).translate(...point), color);
    },
    taper(color, start, end, base, tip) {
      const axis = new THREE.Vector3(...end).sub(new THREE.Vector3(...start));
      const center = new THREE.Vector3(...start).addScaledVector(axis, .5);
      const shape = new THREE.CylinderGeometry(tip, base, axis.length(), 12);
      shape.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize()));
      add(shape.translate(center.x, center.y, center.z), color);
    },
    cord(color, points, radius) {
      const curve = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
      add(new THREE.TubeGeometry(curve, 18, radius, 6), color);
    },
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  parent.add(new THREE.Mesh(geometry, material));
}

/** What a picture of Pip in another stance is put together by (figures.ts); `arm` is the one that holds the lantern. */
export type Joints = Readonly<Record<"flight" | "body" | "head" | "eyes" | "scarf" | "arm" | "hand" | "lantern", THREE.Group>> & { readonly wings: readonly THREE.Group[]; readonly feet: readonly THREE.Group[] };

/** `lamp`: where the lantern's flame burns. `light`: how bright it is, and how much of it falls on Pip; 0 is out. */
/** Another lantern than Pip's own: one unit high, its middle at 0, and where its fire is from there. */
export type Other = { readonly root: THREE.Object3D; readonly fire: readonly [across: number, up: number]; burns(time: number, light: number): void };
/** When Pip is drawn for its picture on the title, on its own clock, in s (stills.ts `drawPip`). */
export const POSED = 4;
export type Pip = { root: THREE.Group; /** Hangs another lantern on the ring in the place of Pip's own: the one the run began with. Null: its own. */ hold(other: Other | null): void; lamp: THREE.Object3D; joints: Joints; /** The two on his head. */ readonly feelers: readonly THREE.Object3D[]; light(burn: number): void; /** How far the lantern swings on its ring, in radians, beside what its arm does. */ swing(by: number): void; /** 0 as in the fights; 1: turned to what he looks at far off, his lantern held up to it. */ lift(by: number): void; /** How much of its movement it has, 0 (its picture on the title) to 1. */ stirs(by: number): void; /** How worn Pip is by the health lost: 0 well, 1 a little, 2 hurt (tells.ts `wornBy`). `eased`: 0 to 1, some of it has just come back. `fails`: what its wings do about it (falter.ts). */ worn(by: number, eased?: number, fails?: Faltering): void; animate(time: number, attack: number, hit: number): void };

const REST: Faltering = { up: 0, sags: 0 };
/** How far he turns to what he lifts his lantern to, and his head after it, how high his arm goes and how far out from him, in radians. */
const LIFTS = { turn: .62, looks: .32, nod: .12, up: .95, reach: -.75 };

/** How tall another lantern is in Pip's hand, and where its middle hangs. */
const HELD = { tall: .33, y: -.113 };

export function makePip(): Pip {
  const root = new THREE.Group();
  const flight = joint(root, 0, 0, 0);
  const body = joint(flight, 0, 0, 0);
  const head = joint(body, 0, .106, .03);
  const eyes = joint(head, 0, -.012, .178);
  const lids = joint(head, 0, -.012, .178);
  const scarf = joint(body, -.11, -.08, -.04);
  const arm = joint(body, .112, -.116, .03);
  const hand = joint(body, -.093, -.115, 0);
  const lamp = joint(arm, .235, 0, .094);
  const cloth = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .67, metalness: .09 });
  const shine = new THREE.MeshBasicMaterial({ vertexColors: true });
  const glass = new THREE.MeshBasicMaterial({ vertexColors: true });
  const cream = 0xffe5ad, white = 0xfff5d3, amber = 0xffa122, gold = 0xffcf62;
  const copper = 0xa4481b, navy = 0x10132a, velvet = 0x204665, leather = 0x592536;
  const sides = [-1, 1];
  const silk = wingSilk();
  const wings = sides.map(side => {
    const hinge = joint(flight, side * .035, -.016, -.125);
    const wing = side === 1 ? silk : silk.clone();
    wing.scale.x = side;
    hinge.add(wing);
    return hinge;
  });
  sculpt(head, cloth, ({oval, taper, cord}) => {
    oval(cream, [0,0,0], [.219,.177,.158]);
    for (const side of sides) {
      oval(white, [side*.11,-.048,.019], [.119,.099,.119], side*.28);
      taper(white, [side*.173,-.048,.035], [side*.266,-.012,.029], .062, 0);
      taper(cream, [side*.162,-.08,0], [side*.244,-.09,.012], .055, 0);
      oval(navy,[side*.071,-.016,.106],[.105,.106,.073],side*.19);
    }
    taper(white,[-.044,.103,.04],[-.097,.222,.027],.068,0);
    taper(white,[.01,.112,.04],[.049,.235,.025],.079,0);
    oval(navy,[0,-.04,.127],[.118,.083,.051]);
    for (const side of sides) {
      for (let index=0; index<3; index++) {
        oval(amber,[side*(.105+index*.013),-.062+index*.006,.169-index*.004],[.004,.004,.004]);
      }
    }
  });
  const feelers = sides.map(side => {
    const root = joint(head, side*.077, .13, 0);
    sculpt(root, cloth, ({oval, taper, cord}) => {
      cord(copper, [[0,0,0],[side*.044,.156,0],[side*.129,.21,-.025],[side*.2,.19,-.04]], .009);
      oval(amber,[side*.17,.207,-.035],[.068,.031,.023],-side*.32);
      for (let index = 0; index < 6; index++) {
        const along = .105 + index*.02;
        taper(gold,[along*side,.207,-.036],[(along+.034)*side,.25-index*.006,-.035],.012,0);
      }
    });
    return root;
  });
  const brows = sides.map(side => {
    const lid = joint(lids, side*.079, .064, 0);
    sculpt(lid, cloth, ({oval, cord}) => {
      oval(navy,[0,.022,.006],[.043,.034,.016]);
      cord(copper,[[-.034,-.004,.013],[0,-.011,.021],[.034,-.004,.013]],.0042);
    });
    return lid;
  });
  sculpt(eyes, shine, ({oval}) => {
    for (const side of sides) {
      oval(amber,[side*.079,0,0],[.026,.05,.013]);
      oval(white,[side*.079,.01,.005],[.021,.04,.011]);
    }
  });
  sculpt(body, cloth, ({oval, taper, cord}) => {
    taper(velvet,[0,-.34,0],[0,-.086,0],.156,.094);
    taper(gold,[0,-.327,0],[0,-.315,0],.155,.153);
    taper(leather,[0,-.235,0],[0,-.205,0],.135,.129);
    cord(gold,[[0,-.337,.156],[0,-.219,.131],[0,-.09,.097]],.006);
    for (const height of [-.165,-.22,-.274]) oval(gold,[0,height,.067-height*.27],[.014,.014,.009]);
    oval(copper,[0,-.087,0],[.162,.064,.136]);
    oval(amber,[0,-.066,.005],[.174,.057,.145],.1);
    oval(gold,[.022,-.102,.135],[.041,.041,.019]);
    oval(0x32b2ad,[.022,-.102,.15],[.027,.027,.014]);
  });
  sculpt(hand, cloth, ({oval, taper}) => {
    taper(velvet,[0,0,0],[-.097,-.122,.066],.045,.038);
    taper(amber,[-.084,-.101,.056],[-.097,-.122,.066],.042,.042);
    oval(leather,[-.107,-.135,.074],[.04,.047,.042],-.45);
  });
  sculpt(scarf, cloth, ({cord,taper}) => {
    cord(amber,[[0,0,0],[-.127,-.121,0],[-.219,-.147,0],[-.321,-.169,0]],.041);
    taper(amber,[-.305,-.165,0],[-.468,-.162,.008],.043,0);
    taper(copper,[-.3,-.168,-.019],[-.42,-.272,-.013],.041,0);
    taper(gold,[-.299,-.161,0],[-.317,-.166,0],.047,.046);
  });
  const feet = sides.map(side => {
    const leg = joint(body,side*.074,-.31,0);
    sculpt(leg,cloth,({oval,taper}) => {
      taper(navy,[0,0,0],[0,-.13,0],.032,.026);
      taper(leather,[0,-.075,0],[0,-.144,0],.044,.037);
      taper(gold,[0,-.074,0],[0,-.089,0],.046,.045);
      oval(leather,[0,-.144,.022],[.046,.04,.069]);
    });
    return leg;
  });
  sculpt(arm,cloth,({oval,taper}) => {
    taper(velvet,[0,0,0],[.203,0,.081],.047,.034);
    taper(amber,[.17,0,.068],[.201,0,.081],.041,.042);
    oval(leather,[.227,0,.094],[.048,.04,.043]);
  });
  sculpt(lamp,cloth,({oval,taper,cord}) => {
    cord(gold,[[-.041,-.086,0],[-.046,-.036,0],[0,.009,0],[.046,-.036,0],[.041,-.086,0]],.008);
    taper(copper,[0,-.098,0],[0,-.059,0],.097,.036);
    taper(gold,[0,-.108,0],[0,-.095,0],.1,.098);
    taper(copper,[0,-.25,0],[0,-.227,0],.053,.083);
    taper(gold,[0,-.232,0],[0,-.22,0],.087,.084);
    oval(gold,[0,-.252,0],[.019,.026,.019]);
    for(const side of sides) {
      taper(copper,[side*.079,-.1,.034],[side*.065,-.225,.029],.01,.009);
    }
  });
  sculpt(lamp,glass,({taper,oval}) => {
    taper(amber,[0,-.224,0],[0,-.106,0],.068,.082);
    oval(gold,[0,-.164,.052],[.056,.058,.027]);
    for(const side of sides) {
      taper(white,[0,-.164,.08],[0,-.164+side*.057,.078],.019,0);
      taper(white,[0,-.164,.08],[side*.044,-.164,.078],.014,0);
    }
  });
  const wick = joint(lamp, 0, -.164, .06), own = lamp.children.filter((x) => x !== wick);
  let other: Other | null = null;
  function hold(next: Other | null) {
    if (other !== null) lamp.remove(other.root);
    other = next;
    for (const x of own) x.visible = next === null;
    wick.position.set(HELD.tall*(next?.fire[0] ?? 0), next === null ? -.164 : HELD.y + HELD.tall*next.fire[1], next === null ? .06 : .1);
    if (next === null) return;
    next.root.position.set(0, HELD.y, .02);
    next.root.scale.setScalar(HELD.tall);
    lamp.add(next.root);
  }
  let burning = 1;
  function light(burn: number) {
    burning = burn;
    for (const wing of wings) (wing.children[0] as ReturnType<typeof wingSilk>).material.emissiveIntensity = .1 + .3 * Math.min(1.4, burn);
  }
  let swung = 0;
  const swing = (by: number) => { swung = by; };
  let lifted = 0;
  const lift = (by: number) => { lifted = by; };
  let tired = 0, glad = 0, wing: Faltering = REST;
  /** How far it moves as it does, from 1, down to 0: as in its picture on the title (`POSED`), but for how it hovers. */
  let moving = 1;
  const stirs = (by: number) => { moving = by; };
  const worn = (by: number, eased = 0, fails = REST) => { tired = by; glad = eased; wing = fails; };
  function animate(time: number, attack: number, hit: number) {
    const wave = (of: (t: number) => number): number => (moving === 1 ? of(time) : of(POSED) + (of(time) - of(POSED)) * moving);
    // Hurt, all of it hangs; a blow of its own is still struck whole.
    const low = (tired < 1 ? .28*tired : .28 + .72*(tired-1))*(1-.75*attack), lift = glad*(1-low);
    // The breath comes short: two of them to one, and shallower.
    const breathes = (t: number) => Math.sin(t*3.6)*(1-low) + Math.sin(t*8.4)*.8*low, breath = wave(breathes), beat = wave(t => Math.sin(t*24));
    // Badly hurt, its wings try to lift it, flutter, and let go.
    const tries = low < .5 ? 0 : low*wing.up, slips = low < .5 ? 0 : low*wing.sags, flutter = tries*Math.sin(time*68);
    const recoil = hit*Math.sin(time*63);
    // The picture on the title leans as it was drawn, and to and fro as it hovers.
    flight.rotation.z = .022*(breathes(time) + breathes(POSED)*(1-moving)) - .094*attack + .135*hit + .026*recoil + .07*low;
    flight.rotation.x = .1*low;
    flight.position.y = -.035*low - .05*slips + .055*tries + .02*lift;
    body.scale.set(1+.012*low*breath, 1+.02*low*breath, 1+.03*low*breath);
    body.rotation.y = .245 + .043*breath + .16*attack - .24*hit;
    head.rotation.set(.045*breath*(1-.6*low) + .11*attack - .19*hit + .2*low + .16*slips - .2*tries - .1*lift, .065*attack, -.045*breath*(1-.6*low) + .09*attack - .05*hit + .15*low);
    head.position.y = .106 + .005*breath - .03*low;
    const blink = Math.max(0, Math.cos(time*2.1+2)) ** 180;
    eyes.scale.y = Math.max(.14, (1-blink)*(1-hit*.86)*(1-.12*low));
    // The lids come half way down, and slope away outward.
    sides.forEach((side,index) => {
      brows[index]!.visible = low > .02;
      brows[index]!.position.y = .062 - .045*low - .014*slips + .02*tries;
      brows[index]!.rotation.z = -side*.34*low;
      feelers[index]!.rotation.set(.25*low, 0, side*(-1.42*low - .07*slips + .3*tries + .1*lift + .035*wave(t => Math.sin(t*2.3+index))*(1-low)));
    });
    scarf.rotation.z = (.123*breath + .036*beat)*(1-.75*low) - .54*attack - .035*hit + .8*low;
    sides.forEach((side,index) => {
      wings[index]!.rotation.set(0,side*(.39+.43*beat*(1-.86*low)+.5*flutter+.32*attack+.37*hit+.34*low-.12*lift),side*(.055*wave(t => Math.cos(t*24))-.07*hit-1.68*low+1.05*tries+.2*flutter-.1*slips+.1*lift)-flight.rotation.z*.85,'ZYX');
      feet[index]!.rotation.set(.32+side*.24*breath*(1-.7*low)+.51*attack-.14*low,0,side*.17-.15*breath-.39*attack);
    });
    arm.rotation.z = -.14+.055*breath*(1-.5*low)+.92*attack-.165*hit-.55*low;
    lamp.rotation.z = -arm.rotation.z + .13*wave(t => Math.sin(t*4.1)) + .96*attack - .29*hit + swung;
    lamp.rotation.y = -body.rotation.y;
    flight.rotation.y = LIFTS.turn*lifted;
    arm.rotation.y = LIFTS.reach*lifted;
    arm.rotation.z += LIFTS.up*lifted;
    lamp.rotation.z -= LIFTS.up*lifted;
    head.rotation.y += LIFTS.looks*lifted;
    head.rotation.x -= LIFTS.nod*lifted;
    glass.color.setScalar((.012 + Math.min(1.25, .35 + .75*burning)*Math.min(1, burning*6))*(1+.04*beat) + 1.2*attack*Math.min(1, burning));
    other?.burns(time, Math.min(1.3, .35 + .75*burning)*Math.min(1, burning*6) + .6*attack*Math.min(1, burning));
    cloth.emissive.setRGB(.024+.32*hit,.013+.043*hit,.023+.021*hit);
  }
  animate(0,0,0);
  return {root, lamp: wick, joints: {flight, body, head, eyes, scarf, arm, hand, lantern: lamp, wings, feet}, feelers, light, swing, lift, stirs, worn, hold, animate};
}
