import { act1Bodies } from "./noir-cast-act1.ts";
import { act2Bodies } from "./noir-cast-act2.ts";
import { act3Bodies } from "./noir-cast-act3.ts";
import { hasBody } from "./made.ts";
import * as THREE from "three";

const ink = 0x100f1b, soot = 0x252331, slate = 0x494858, paper = 0xffedca, brass = 0xe3a54b;
const red = 0xc43432, plum = 0x522338, smoke = 0x928794, bone = 0xd6c4ad;
/** A person whose figure is another's: whose clothes and things he wears, and his own cloth, build, hat and stoop where he has them. */
export type Body = { readonly like: string; readonly cut?: Cut; /** Nobody painted is anything like him (a bear, a dog): he stays this shape until a body of his own is made. */ readonly beast?: true };
/** Each act's own people, in its own file (noir-cast-act1.ts to -act3.ts). */
const bodies: Readonly<Record<string, Body>> = {
  ...act1Bodies,
  ...act2Bodies,
  ...act3Bodies,
};
const aliases: Record<string, string> = {
  ...Object.fromEntries(Object.entries(bodies).map(([id, body]) => [id, body.like])),
  augie: "hero", benny_lusk: "benny", mayor_hale: "hale", graves: "butler",
  pale_crawler_act2: "pale_crawler", ashworths_reflection: "ashworth",
};

/** Whether he keeps his shape of the cast's though the one whose paintings he wears has a body (body.ts): until he has one himself. */
export const keepsShape = (id: string): boolean => bodies[id]?.beast === true && !hasBody(id);

export type Cut = [cloth: number, light: number, width: number, hat: string, stoop: number];
const cuts: Record<string, Cut> = {
  hero: [0xbb7c43, 0xffda8b, 1, "felt", .135],
  pickpocket: [0x415c59, 0x93ac91, .78, "cap", .24],
  runner: [0x874131, 0xee9960, .79, "cap", .29],
  mugger: [0x584a46, 0xb18b70, 1.19, "knit", .19],
  goon: [0x39455b, 0x8491a7, 1.23, "cap", .13],
  nightbird: [0x842140, 0xee6870, .79, "cloche", -.045],
  mack: [0x753952, 0xd1898a, .94, "felt", -.05],
  jungle_buzzard: [0x706240, 0xbbae7d, .96, "felt", .29],
  yard_bull: [0x2e4357, 0x7199a8, 1.23, "police", .085],
  ragpicker: [0x695144, 0xc49567, .85, "knit", .39],
  butler: [soot, 0x686477, .88, "", 0],
  debtor: [0x695d59, 0xb3a295, .82, "", .26],
  big_sal: [0x932e3b, 0xdb7471, 1.54, "felt", -.04],
  peacoat: [0x243e57, 0x6888a0, 1.45, "knit", .07],
  professor: [0x42364c, 0x948096, .76, "board", .2],
  ragman: [0x542535, 0xc0775e, 1.29, "felt", .17],
  chorister: [0x622448, 0xd58690, .92, "hood", .02],
  bootlegger: [0x8d4830, 0xcb8450, 1.25, "cap", .09],
  torpedo: [0x998f90, 0xe9dfce, .98, "felt", .055],
  sandhog: [0x9c3430, 0xe89160, 1.33, "lamp", .16],
  picket_captain: [0x526943, 0xb4bc77, 1.08, "cap", .14],
  flatfoot: [0x294c80, 0x6991bc, 1.28, "police", .055],
  precinct_dick: [0x675370, 0xb091aa, 1.13, "derby", .08],
  bouncer: [soot, 0x686576, 1.61, "bald", .105],
  bookkeeper: [0xb1a494, paper, .76, "shade", .21],
  coyle: [soot, slate, .81, "", .105],
  gus: [0x37587a, 0x83a7bc, 1.69, "bald", .2],
  benny: [0x315687, 0x80a3c4, 1.31, "police", .065],
  dunne: [0x194b40, 0x548d73, 1.4, "", -.06],
  deep_shift: [0x47424f, 0x938491, .87, "lamp", .25],
  diver: [0x595443, 0xb7985e, 1.45, "dive", .115],
  lamplighter: [0x877699, 0xcdbad4, .77, "police", .03],
  masked_guest: [soot, 0x66546a, .91, "", -.035],
  usher: [0x3a253d, 0x886282, 1.22, "", .01],
  hollow_man: [0x77747d, 0xbbb6b2, .89, "", .22],
  guest_from_below: [0x1c1027, 0x492747, .78, "", .11],
  ashworth: [0x878492, 0xe6e3dc, .94, "felt", -.025],
  vail: [0x9e99ae, 0xfff5ea, .8, "", -.065],
  penhallow: [0x52363d, 0x96655e, .82, "", .49],
  hale: [soot, slate, 1.08, "", -.04],
  hales_shadow: [ink, plum, .71, "", .36],
};

class Panel extends THREE.Group {
  private vertices: number[] = [];
  private colors: number[] = [];

  constructor(parent: THREE.Group, left = 0, up = 0, depth = 0) {
    super();
    parent.add(this);
    this.position.set(left, up, depth);
  }

  cut(color: number, depth: number, points: number[], thickness = 0) {
    const outline: THREE.Vector2[] = [];
    for (let index = 0; index < points.length; index += 2) outline.push(new THREE.Vector2(points[index]!, points[index + 1]!));
    if (THREE.ShapeUtils.isClockWise(outline)) outline.reverse();
    const tint = new THREE.Color(color);
    const vertex = (index: number, level: number, shade = 1) => {
      const point = outline[index]!;
      this.vertices.push(point.x, point.y, level);
      this.colors.push(tint.r * shade, tint.g * shade, tint.b * shade);
    };
    const back = depth - thickness;
    for (const face of THREE.ShapeUtils.triangulateShape(outline, [])) {
      for (const index of face) vertex(index, depth);
      if (thickness) for (const index of face.reverse()) vertex(index, back, .28);
    }
    if (thickness) for (let index = 0; index < outline.length; index++) {
      const next = (index + 1) % outline.length;
      vertex(index, depth, .56); vertex(index, back, .18); vertex(next, depth, .56);
      vertex(next, depth, .56); vertex(index, back, .18); vertex(next, back, .18);
    }
  }

  oval(color: number, depth: number, left: number, up: number, wide: number, tall: number) {
    const points = [];
    for (let index = 0; index < 16; index++) {
      const angle = index * Math.PI / 8;
      points.push(left + wide * Math.cos(angle), up + tall * Math.sin(angle));
    }
    this.cut(color, depth, points);
  }

  finish(material: THREE.Material) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.vertices, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.add(mesh);
    this.vertices = [];
    this.colors = [];
  }
}

function portrait(head: Panel, role: string, hat: string, cloth: number, light: number) {
  const ghost = role === "guest_from_below" || role === "hales_shadow";
  const pale = /vail|penhallow|hollow_man|deep_shift|ashworth|professor/.test(role);
  const silver = /hale|dunne|coyle|professor|penhallow|ashworth|ragpicker|butler/.test(role);
  const hair = silver ? bone : ink;
  const skin = ghost ? ink : pale ? bone : 0xe39769;
  const shade = ghost ? ink : pale ? 0x776478 : 0x924331;
  if (hat === "dive") {
    head.cut(0x75402d, 40, [-107,-23,-99,77,-68,138,0,162,70,139,104,85,104,4,76,-25], 113);
    head.oval(brass, 43, 9, 64, 98, 94);
    head.oval(ink, 45, 40, 57, 63, 67);
    head.oval(0x30505a, 46, 43, 60, 50, 53);
    for (const offset of [-21,0,21]) head.cut(ink, 47, [40+offset,8,46+offset,8,46+offset,111,40+offset,111]);
    head.cut(paper, 48, [7,83,27,107,62,106,28,97]);
    head.oval(ink, 49, -60, 60, 18, 40);
    return;
  }
  if (hat === "bear") {
    const muzzle = 0xc79a68;
    head.oval(cloth, 8, -52, 146, 34, 36);
    head.oval(muzzle, 9, -50, 144, 17, 19);
    head.oval(cloth, 10, 44, 150, 30, 32);
    head.oval(muzzle, 11, 46, 148, 14, 16);
    head.cut(cloth, 30, [-100,-30,-112,40,-92,104,-48,142,18,146,66,116,84,70,76,14,40,-34], 96);
    head.cut(light, 31, [-96,60,-84,108,-44,138,14,142,40,130,-20,118,-60,86]);
    head.cut(ink, 32, [-100,-30,-108,24,-70,-4,-20,-24,40,-34]);
    head.cut(muzzle, 40, [10,74,60,82,122,62,136,38,118,12,64,-4,18,8,2,38], 40);
    head.cut(0x8c623c, 41, [18,8,64,-4,118,12,130,30,70,16,24,28]);
    head.oval(ink, 42, 126, 58, 20, 15);
    head.oval(paper, 43, 122, 63, 6, 4);
    head.cut(ink, 42, [58,20,122,24,112,14,64,10]);
    head.cut(paper, 43, [100,24,108,24,103,12]);
    head.oval(ink, 42, 34, 92, 10, 11);
    head.oval(paper, 43, 37, 95, 3, 3);
    head.cut(ink, 42, [16,110,46,114,52,106,22,102]);
    return;
  }
  if (hat === "hood" || role === "nightbird" || role === "vail" || role === "coyle" || role === "penhallow") {
    head.cut(hat === "hood" ? cloth : hair, -8, [-109,-32,-81,115,-38,162,24,153,72,93,25,-30], 49);
    if (role === "vail") head.oval(ink, 0, -72, 88, 45, 46);
  }
  head.cut(shade, 15, [-55,-30,-42,71,28,46,38,-35], 65);
  head.cut(ink, 31, [-58,39,-75,90,-56,133,4,151,56,131,66,86,82,58,66,52,65,12,49,-6,5,-2,-30,30], 84);
  head.cut(skin, 33, [-48,91,-30,128,17,141,53,122,60,78,78,60,60,56,61,17,48,1,14,5,-27,40], 2);
  if (ghost) {
    if (role === "guest_from_below") for (const offset of [0,1,2,3]) {
      const left = -9 + offset%2*32, up = 29 + Math.floor(offset/2)*43;
      head.cut(paper, 35, [left,up,left+25,up,left+25,up+36,left,up+36]);
    }
    return;
  }
  head.cut(shade, 35, [-51,90,27,103,4,56,32,19,13,6,-30,42]);
  if (role === "hollow_man") return;
  if (hat !== "bald") {
    head.cut(hair, 36, [-57,26,-77,71,-66,118,-82,130,-26,128,-49,155,26,147,62,124,5,113,-18,92,-16,52]);
    head.cut(silver ? paper : slate, 37, [-60,128,-23,144,31,138,-8,134,-46,116]);
  }
  head.cut(skin, 38, [-40,65,-24,73,-13,54,-19,38,-35,45]);
  head.cut(shade, 39, [-34,60,-24,65,-22,46]);
  head.cut(ink, 40, [-17,94,60,87,59,71,40,73,8,65,-13,78]);
  head.cut(paper, 41, [19,81,47,79,34,75,24,76]);
  head.cut(ink, 42, [34,82,40,82,38,75,34,74]);
  head.cut(paper, 41, [52,85,78,60,61,61,56,70]);
  head.cut(ink, 42, [45,57,62,60,56,54]);
  head.cut(paper, 41, [7,61,40,69,25,47]);
  head.cut(shade, 42, [10,57,42,44,34,38]);
  head.cut(ink, 43, [24,32,61,40,62,33,44,34]);
  head.cut(paper, 44, [37,19,60,26,54,9,43,7]);
  if (/mack|dunne|peacoat|ashworth|torpedo|ragpicker|jungle_buzzard/.test(role)) head.cut(hair, 45, [9,31,37,51,60,49,68,34,46,39,31,35]);
  if (/ragpicker|jungle_buzzard|peacoat/.test(role)) head.cut(hair, 46, [-17,45,28,19,64,28,54,-27,39,-14,35,-35,6,-8]);
  if (role === "masked_guest") head.cut(brass, 46, [-31,106,31,93,79,111,67,73,49,80,10,83,31,62,-4,68]);
  if (/bookkeeper|professor|penhallow|ragman/.test(role)) {
    head.cut(brass, 44, [-31,78,65,77,65,81,-31,82]);
    for (const center of [22,61]) {
      head.oval(ink, 45, center, 75, 18, 19);
      head.oval(bone, 46, center, 75, 14, 15);
      head.cut(paper, 47, [center-12,75,center,89,center+9,86,center-7,68]);
    }
  }
  if (hat === "felt" || hat === "derby" || hat === "cloche") {
    const felt = role === "hero" ? 0x57352a : hat === "derby" ? soot : cloth;
    const brim = hat === "cloche" ? 88 : hat === "derby" ? 104 : 144;
    head.cut(ink, 50, [-brim,120,-54,119,brim,77,6,85,-77,95]);
    head.cut(felt, 52, hat === "felt" ? [-85,111,-77,181,-35,186,28,164,69,166,86,89] : [-85,108,-73,153,-43,180,9,184,55,160,83,90], 102);
    head.cut(light, 53, [-78,121,-74,170,-35,182,30,160,-35,167]);
    head.cut(ink, 54, [-84,137,78,111,85,88,-87,112]);
    head.cut(felt, 55, [-brim,132,-65,110,92,88,brim,72,brim-36,69,-84,95]);
    head.cut(light, 56, [-brim,132,-66,111,88,88,brim,72,74,84,-76,105]);
    if (role === "hero") {
      head.cut(0x8c4e32, 57, [-60,161,-38,167,41,149,-14,151,-33,140]);
      head.cut(0x321d20, 58, [11,143,54,155,69,117,41,123]);
      head.cut(0x38222a, 59, [-70,132,-36,120,-64,111]);
      head.cut(0xfff2cc, 47, [16,81,46,80,32,74,23,76]);
      head.cut(ink, 48, [32,81,39,81,38,74,33,74]);
      head.cut(ink, 47, [10,69,33,71,4,65]);
      for (let index = 0; index < 7; index++) {
        const left = 3 + index*5, up = 19 - index*1.9;
        head.cut(0x583037, 46, [left,up,left+1,up+8,left+3,up+3]);
      }
    }
    if (role === "nightbird") head.cut(red, 57, [-58,116,-125,206,-76,180]);
  } else if (hat === "board") {
    head.cut(ink, 50, [-122,150,0,180,127,142,9,107]);
    head.cut(brass, 51, [-105,149,-97,147,-93,85,-110,85]);
  } else if (hat === "shade") {
    head.cut(0x359466, 50, [-66,112,108,86,61,111,-59,129]);
  } else if (/^(cap|police|lamp|knit)$/.test(hat)) {
    const cap = hat === "knit" ? red : hat === "lamp" ? smoke : cloth;
    head.cut(cap, 50, hat === "police" ? [-88,157,25,192,92,159,57,100,-64,110] : [-84,108,-73,150,-9,177,50,158,79,98], 89);
    head.cut(light, 51, [-76,143,-6,170,53,155,-12,161]);
    head.cut(role === "goon" ? red : ink, 52, [-80,121,61,112,hat === "knit" ? 79 : 118,87,51,87,-77,101]);
    if (hat === "police" || hat === "lamp") head.oval(hat === "police" ? brass : role === "sandhog" ? paper : ink, 53, 43, 130, 16, 19);
  }
}

type Motion = (time: number, attack: number, hit: number) => void;

function animal(parent: THREE.Group, rat: boolean): Motion {
  const fur = rat ? 0x51414a : bone, shine = rat ? 0xbc8a72 : paper;
  const body = new Panel(parent, 0, 65);
  const tail = new Panel(body, -113, 30, -45);
  tail.cut(rat ? 0xac635b : bone, 0, [14,32,-83,-13,-162,-24,-233,8,-179,-35,-92,-34,18,-9], 12);
  body.cut(fur, 0, [-154,9,-137,84,-69,rat?143:78,0,90,93,38,114,-17,9,-35,-104,-27], 56);
  body.cut(shine, 2, [-143,60,-69,rat?143:78,0,90,63,52,-61,rat?118:62]);
  body.cut(rat ? soot : smoke, 3, [-146,6,-100,84,-51,63,-76,21,45,-26,-80,-35]);
  const head = new Panel(body, 69, 23, 8);
  head.cut(fur, 7, [-40,33,37,64,128,-6,86,-32,-14,-24], 40);
  head.cut(shine, 9, [-8,46,37,64,126,-6,47,26]);
  head.cut(ink, 10, [47,-13,127,-5,95,-16]);
  if (rat) {
    head.oval(plum, 11, -3, 62, 27, 31);
    head.oval(0xc77969, 12, -2, 62, 17, 20);
    head.oval(red, 13, 54, 25, 9, 8);
    head.oval(paper, 14, 57, 27, 3, 3);
    for (const rise of [-29,-7,19]) head.cut(bone, 15, [88,2,154,rise,88,5]);
  } else for (const rise of [0,30,60]) head.cut(0xae637b, 13, [7,11,-75,rise+27,-31,rise,1,-7]);
  const paws = [-104,61].map(left => {
    const paw = new Panel(body,left,0,19);
    paw.cut(fur, 1, [-20,12,10,16,-1,-45,45,-65,-16,-65,-35,-36], 16);
    return paw;
  });
  return (time, attack, hit) => {
    body.position.x = attack*72 - hit*44;
    body.rotation.z = hit*.34 - attack*.13;
    head.rotation.z = Math.sin(time*4)*.05 - attack*.23;
    tail.rotation.z = Math.sin(time*3)*.12 - hit*.3;
    paws.forEach((paw,index) => paw.rotation.z = (index ? 1 : -1)*attack*.64);
  };
}

/** A big dog, square in the chest, on four legs (Duchess). */
function mastiff(parent: THREE.Group): Motion {
  const fur = 0x8a5f3c, shine = 0xc08f5c, dark = 0x3d2a22, gray = 0xb9aba0;
  const body = new Panel(parent, 0, 150);
  const leg = (x: number, near: boolean) => {
    const l = new Panel(body, x, -4, near ? 22 : -30);
    l.cut(near ? fur : dark, 1, [-30,24,28,26,20,-60,16,-118,38,-146,-12,-146,-14,-70], 22);
    return l;
  };
  const legs = [leg(-104,false), leg(66,false), leg(-122,true), leg(90,true)];
  const tail = new Panel(body, -140, 56, -6);
  tail.cut(fur, 0, [10,14,-44,40,-80,96,-66,102,-28,58,18,-14], 14);
  body.cut(fur, 2, [-152,18,-138,74,-40,72,60,96,128,72,122,-14,50,-44,-60,-22,-134,-34], 60);
  body.cut(shine, 4, [-138,74,-40,72,60,96,128,72,66,66,-36,48,-126,50]);
  for (const x of [-112,-76,-38,0,36]) body.cut(dark, 5, [x,66,x+13,68,x+2,8,x-7,22]);
  const head = new Panel(body, 118, 74, 14);
  head.cut(fur, 8, [-46,34,-8,66,40,58,60,34,104,22,104,-16,52,-34,-14,-34,-50,-12], 46);
  head.cut(gray, 10, [58,34,104,22,104,-16,54,-32,46,0]);
  head.cut(ink, 11, [88,28,108,22,106,6,90,12]);
  head.cut(ink, 11, [60,-12,104,-6,103,-12,62,-20]);
  head.cut(dark, 12, [-26,64,8,60,2,8,-18,-14,-34,16]);
  head.oval(brass, 13, 36, 34, 7, 6);
  head.oval(ink, 14, 38, 34, 3, 4);
  head.cut(red, 9, [-60,28,-40,40,-24,-34,-46,-38]);
  return (time, attack, hit) => {
    body.position.x = attack*96 - hit*40;
    body.rotation.z = hit*.2 + attack*.12;
    head.rotation.z = Math.sin(time*1.7)*.04 - attack*.2 + hit*.25;
    tail.rotation.z = Math.sin(time*2.6)*.1 - hit*.4;
    legs.forEach((l,index) => { l.rotation.z = (index % 2 ? 1 : -1)*attack*.34 - body.rotation.z; });
  };
}

function person(parent: THREE.Group, role: string, own?: Cut): Motion {
  const [cloth, light, width, hat, stoop] = own ?? (Object.hasOwn(cuts,role) ? cuts[role]! : cuts["goon"]!);
  const hero = role === "hero", gown = role === "vail" || role === "nightbird";
  const long = hero || gown || /ragman|peacoat|precinct_dick|ashworth|lamplighter|coyle|chorister|professor|hales_shadow/.test(role);
  const formal = /butler|hale|bouncer|masked_guest/.test(role);
  const dark = /guest_from_below|hales_shadow/.test(role);
  const hip = new Panel(parent,0,458);
  const torso = new Panel(hip);
  torso.scale.x = width;
  const coat = new Panel(torso,0,65,10);
  const length = gown ? 505 : long ? 285 : 137;
  coat.cut(cloth, 10, [-91,14,80,5,125,-length+39,13,-length+58,-121,-length,-195,-length+17,-137,-103], 75);
  coat.cut(ink, 12, [-57,7,56,0,78,-length+57,13,-length+58,-125,-length,-46,-105]);
  coat.cut(light, 13, [-91,14,-127,-124,-195,-length+17,-155,-length+27]);
  coat.cut(light, 14, [53,-38,125,-length+39,91,-length+60]);
  if (hero) {
    coat.cut(0x75402c, 15, [-87,-4,-53,-15,-142,-255,-113,-137]);
    coat.cut(ink, 16, [-107,-100,-68,-51,-72,-69,-110,-118]);
    coat.cut(light, 17, [-111,-97,-64,-45,-68,-55,-108,-104]);
    coat.cut(0x713e2a, 18, [-98,27,-156,4,-198,-40,-244,-56,-193,-55,-145,-16,-96,-4]);
    coat.cut(light, 19, [-154,3,-198,-40,-241,-55,-199,-46]);
  }
  const legs = [-1,1].map(side => {
    const leg = new Panel(parent, side*46, 458, side < 0 ? -34 : -88);
    leg.scale.x = side;
    const pants = side < 0 ? soot : role === "gus" ? cloth : 0x383643;
    leg.cut(pants, 0, [-61,0,43,0,110,-204,101,-230,157,-418,64,-421,9,-247,-5,-211], 60);
    leg.cut(ink, 2, [-61,0,47,-178,27,-213,91,-241,56,-238,101,-420,63,-421,3,-245]);
    leg.cut(slate, 3, [40,-63,105,-197,79,-181,88,-219,62,-178]);
    leg.cut(slate, 3, [100,-242,150,-399,124,-373]);
    leg.cut(ink, 5, [64,-401,141,-409,178,-433,211,-441,213,-458,62,-458], 72);
    leg.cut(smoke, 6, [138,-422,197,-439,158,-436]);
    leg.cut(slate, 7, [59,-391,148,-390,131,-403,152,-410,81,-405]);
    return leg;
  });
  torso.cut(cloth, 46, [-104,10,-85,107,-147,263,-120,308,-39,337,35,332,113,282,102,168,88,94,105,-17,-21,-44], 110);
  torso.cut(ink, 48, [-136,267,-63,276,-9,98,20,-40,-104,10,-85,107]);
  torso.cut(soot, 50, [-38,302,67,299,82,3,-6,-22,10,143]);
  torso.cut(dark ? plum : paper, 51, [-32,321,68,301,53,147]);
  const tie = new Panel(torso,34,278,53);
  const silk = hero || role === "big_sal" || role === "dunne" ? red : role === "torpedo" ? paper : ink;
  if (formal) tie.cut(role === "hale" ? bone : ink, 1, [-34,16,0,4,31,21,31,-16,0,-6,-32,-21]);
  else {
    tie.cut(silk, 1, [-16,8,14,9,7,-13,24,-110,11,-132,-4,-112,-5,-13]);
    tie.cut(hero ? 0xff6746 : slate, 2, [-11,6,9,7,-5,-4]);
  }
  torso.cut(light, 59, [-133,293,-89,329,-80,379,-11,336,34,120,-85,248,-52,255,-117,283]);
  torso.cut(cloth, 60, [-80,359,-20,328,28,136,-66,242,-34,254,-95,290]);
  torso.cut(light, 60, [55,322,106,290,83,269,110,265,63,123,77,267]);
  torso.cut(cloth, 61, [-97,77,-6,120,-23,-28,-99,-3]);
  torso.cut(light, 63, [-101,88,-18,114,-19,100,-92,71]);
  for (const up of [38,91,144]) {
    torso.oval(ink, 63, 78, up, 10, 10);
    torso.oval(brass, 64, 75, up+3, 6, 6);
  }
  if (/ragpicker|penhallow|runner/.test(role)) {
    const top = role === "penhallow" ? 450 : role === "runner" ? 162 : 308;
    torso.cut(0x68412f,-71,[-215,top,-111,top+34,-71,49,-192,22,-229,71], 67);
    torso.cut(brass,-70,[-213,top,-110,top+33,-116,top+5,-205,top-20]);
    torso.cut(red,-69,[-196,125,-151,112,-149,71,-198,78]);
  }
  if (/runner|hale|hales_shadow|gus/.test(role)) torso.cut(role === "hale" ? red : plum, 68, [-92,300,-55,326,102,63,90,3]);
  if (role === "mugger" || role === "peacoat") torso.cut(red, 69, [-106,343,86,320,43,255,-59,307,-165,275,-126,320]);
  if (role === "debtor") torso.cut(paper, 70, [0,231,58,238,66,162,14,154]);
  if (/big_sal|dunne|ragman/.test(role)) {
    for (let index = 0; index <= 16; index++) {
      const fraction = index/16;
      torso.oval(brass, 70, -55+fraction*127, 124-43*Math.sin(fraction*Math.PI), 5, index%2 ? 3 : 6);
    }
  }
  if (role === "hale" || role === "hales_shadow" || role === "mack") {
    for (let index = 0; index < 7; index++) torso.oval(role === "mack" ? red : paper, 71, -34+14*Math.cos(index), 250+13*Math.sin(index), 10, 9);
    torso.oval(bone, 72,-34,250,8,8);
  }
  if (role === "torpedo") for (let left = -85; left < -10; left += 13) {
    torso.cut(smoke, 66, [left,52,left+3,52,left+9,166,left+6,166]);
  }
  const head = new Panel(hip,40,326,74);
  head.scale.x = Math.sqrt(width);
  portrait(head,role,hat,cloth,light);
  const arms = [-1,1].map(side => {
    const near = side === 1;
    const upper = new Panel(hip, near ? -104*width : 86*width, 266, near ? 121 : -94);
    const sleeve = near ? cloth : soot, size = Math.sqrt(width);
    upper.scale.x = size;
    upper.cut(sleeve, 0, [-62,14,-29,44,17,39,47,9,34,-107,48,-152,14,-190,-45,-172,-58,-137], 63);
    upper.cut(near ? light : slate, 2, [-62,14,-29,44,14,38,-41,16,-57,-126]);
    upper.cut(ink, 3, [38,8,34,-103,48,-152,-19,-172,14,-137,-24,-118,17,-124]);
    if (role === "picket_captain") upper.cut(paper, 4, [-60,-44,42,-43,38,-82,-59,-82]);
    const lower = new Panel(upper,0,-151,26);
    lower.cut(sleeve, 0, [-46,4,-22,30,41,12,34,-129,-36,-139,-47,-56], 48);
    lower.cut(ink, 2, [-46,4,-19,-38,-3,-120,33,-129,-36,-139,-47,-56]);
    lower.cut(near ? light : slate, 3, [23,12,41,12,34,-109]);
    lower.cut(dark ? plum : paper, 4, [-31,-139,30,-127,29,-147,-26,-154]);
    lower.oval(brass, 5, -22,-112,5,5);
    const hand = new Panel(lower,0,-160,19);
    const glove = (hero && !near) || formal ? bone : dark || hat === "dive" ? soot : 0xbb6448;
    hand.cut(glove, 1, [-28,15,27,20,41,-12,23,-48,-17,-46,-36,-20], 41);
    hand.cut(near && hero ? paper : dark ? plum : bone, 2, [7,13,28,15,39,-10,22,-39,12,-31]);
    for (const up of [-23,-11,1]) hand.cut(ink, 3, [14,up,36,up+4,32,up]);
    if (hero && !near) {
      hand.cut(paper, 4, [-31,10,29,18,35,6,-34,-4]);
      hand.cut(paper, 5, [-31,-8,35,-2,30,-13,-27,-21]);
      hand.cut(paper, 6, [-26,-26,26,-18,22,-36,-16,-41]);
      hand.cut(soot, 7, [-21,-15,3,-23,15,-42,4,-39]);
    }
    if (near && /pickpocket|yard_bull|lamplighter/.test(role)) {
      hand.cut(brass, 4, [-4,0,2,0,12,-82,6,-82]);
      hand.oval(ink, 5, 8,-90,35,39);
      hand.oval(brass, 6, 8,-90,29,33);
      hand.oval(paper, 7, 8,-90,21,26);
      if (role === "pickpocket") hand.cut(ink, 8, [4,-69,10,-92,24,-96,6,-96]);
    }
    if (near && /ragman|chorister|bookkeeper|bootlegger|usher/.test(role)) {
      hand.cut(plum, 5, [-75,38,57,52,78,-93,-56,-112], 30);
      hand.cut(bone, 6, [-52,-92,78,-77,78,-89,-54,-106]);
      hand.cut(brass, 7, [-56,36,-47,38,-29,-95,-39,-97]);
      hand.oval(brass, 8, 9,-16,19,24);
    }
    return {upper,lower,hand};
  });
  const guard = hero || /goon|mugger|bouncer|peacoat|pickpocket|runner|gus/.test(role);
  return (time, attack, hit) => {
    const breath = Math.sin(time*2.65), drift = Math.sin(time*1.47);
    hip.rotation.z = -stoop - .016*drift - attack*.27 + hit*.39;
    hip.position.y = 458 + breath*3 - attack*19 - hit*22;
    hip.position.x = attack*50 - hit*34;
    torso.rotation.y = .07 + attack*.31 - hit*.22;
    head.rotation.z = stoop*.51 + .026*breath + hit*.31 + attack*.06;
    head.rotation.y = .12 + .06*drift + .23*hit;
    coat.rotation.z = -.04 + drift*.03 - attack*.33 + hit*.15;
    tie.rotation.z = .11 + breath*.065 - attack*.54 + hit*.23;
    legs.forEach((leg,index) => {
      leg.position.x = (index ? 46 : -46) + hip.position.x;
      leg.rotation.z = -hip.position.x/430;
      leg.scale.y = 1 - (attack*19 + hit*22)/458;
    });
    arms.forEach(({upper,lower,hand},index) => {
      const near = index === 1;
      const rest = near ? -.36 : .4;
      upper.rotation.z = rest + stoop + (near ? .03 : -.03)*breath + (near ? 1.95 : -.75)*attack - hit*(near ? .78 : .48);
      lower.rotation.z = (guard ? near ? 2.05 : 1.72 : near ? 1.14 : .39)*(near ? 1-attack*.93 : 1) + .044*drift - hit*.39;
      hand.rotation.z = -.12 + .06*breath + .23*attack;
    });
  };
}

export function makeCast(key: string): { root: THREE.Group; animate: Motion } {
  const id = key.toLowerCase().replace(/^(char|enemy)[/:.]/, "").replace(/[ -]/g, "_");
  const role = Object.hasOwn(aliases,id) ? aliases[id]! : id;
  const root = new THREE.Group();
  root.name = key;
  const model = new THREE.Group();
  root.add(model);
  const move = role === "mastiff" ? mastiff(model) : role === "sewer_rat" || role === "pale_crawler" ? animal(model,role === "sewer_rat") : person(model,role,bodies[id]?.cut);
  const material = new THREE.MeshLambertMaterial({vertexColors:true, side:THREE.DoubleSide, flatShading:true});
  if (id === "ashworths_reflection") material.color.setHex(0x9bdfff);
  const panels: Panel[] = [];
  model.traverse(child => { if (child instanceof Panel) panels.push(child); });
  for (const panel of panels) panel.finish(material);
  const animate: Motion = (time,attack,hit) => {
    move(time,attack,hit);
    material.emissive.setRGB(.45*hit,.085*hit,.045*hit);
  };
  animate(0,0,0);
  const bounds = new THREE.Box3().setFromObject(model,true);
  const scale = 1/(bounds.max.y-bounds.min.y);
  model.scale.set(role === "hero" ? scale : -scale,scale,scale);
  model.position.copy(bounds.getCenter(new THREE.Vector3())).multiply(model.scale).negate();
  return {root,animate};
}
