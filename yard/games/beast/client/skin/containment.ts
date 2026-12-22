import * as THREE from "three";
import type { Drawn } from "../../../../packages/shell/src/game.ts";

export const CONTAINMENT = "bg/antimemetics/containment";
type Path = (d: string, fill: string) => void;
type Glow = (x: number, y: number, rx: number, ry: number, color: string, opacity: number) => void;
type Point = [number, number];
type Stripe = [number, number, ...string[]];
const shades: Record<string, Stripe> = {
  tile: [60, 750, "#152639", "#506777", "#2e4253", "#19283e", "#1f3144", "#46677a", "#0a1829"],
  floor: [650, 1080, "#203448", "#142737", "#132336", "#071122"],
  ceiling: [0, 166, "#060b16", "#213247", "#38556b"],
};

const polygon = (...pts: Point[]) => "M" + pts.map(p => p.join(" ")).join("L") + "Z";

// “scp 3125 has a '5' theme going so we should try to continue that!” (2026-12-21).
// Five facets of glazed tile. The empty squares look through to the rest of the animal.
function walls(path: Path, glow: Glow) {
  const rect = (x: number, y: number, w: number, h: number, fill: string) => path(`M${x} ${y}h${w}v${h}h${-w}Z`, fill);
  rect(-1920, 0, 3840, 168, "ceiling");
  for (const s of [-1,1]) {
    for (const x of [300,636,1021]) {
      path(polygon([s*x,145],[s*(x+5),145],[s*(x*1.56+5),0],[s*x*1.56,0]),"#0e1e30");
    }
    for (const y of [46,56,84,94]) {
      path(polygon([0,y],[s*685,y],[s*(850+y*2),0],[s*(829+y*2),0],[s*684,y-5],[0,y-5]),"#060d18a0");
    }
  }
  rect(-1920, 666, 3840, 414, "floor");
  for (let x = -3200; x <= 3200; x += 160) path(polygon([x,666],[x+3,666],[x*3.4+5,1080],[x*3.4,1080]), "#0309197a");
  for (const y of [686,714,751,804,885,1015]) rect(-1920,y,3840,3,"#040d2077");
  // Streaks in the glaze, running toward the foot of the picture under the four working lamps.
  for (const s of [-1,1]) {
    for (let i = 0; i < 56; i++) {
      const y = 685+i*5, w = 100+Math.round(87*Math.sin(i*8));
      for (const x of [526,919]) {
        const u = Math.round(x*(1+(y-685)*.0016));
        rect(s*(u+Math.round(15*Math.cos(i*4)))-w/2,y,w,i%3+1,i%2 ? "#b3ffff09" : "#08163318");
      }
    }
  }
  // The isolation line, seen almost edge-on in the polished floor.
  for (const [r,line,color] of [[1,.015,"#397486"],[1.052,.006,"#41728a"],[.93,.005,"#213e55"]] as const) {
    const mark = (i: number, radius: number): Point => {
      const a = (i+.5)*Math.PI*2/5;
      const z = Math.cos(a)*radius;
      return [Math.round(710*radius*Math.sin(a)/(1+.36*z)),Math.round(831-147*z/(1+.3*z))];
    };
    for (let i = 0; i < 5; i++) path(polygon(mark(i,r),mark(i+1,r),mark(i+1,r+line),mark(i,r+line)),color);
  }
  // Exposed mortar and the thickness of the torn wall, behind the fronts of the tiles.
  for (const side of [-1,1]) {
    const edge = side < 0 ? [2,5,7,8,6,5,3] : [4,7,6,7,7,4,2];
    for (let row = 0; row < 7; row++) {
      const x = edge[row]!*80, y = 154 + row*72;
      const span = (a: number, b: number, u: number, v: number, color: string) => {
        path(polygon([a*side,b],[u*side,v],[(u-19)*side,v+12],[(a-19)*side,b+12]),color);
      };
      span(x,y,x,y+72,"#4b537d");
      span(x,y,x+Math.max(0, (edge[row-1] ?? 8)*80-x),y,"#78698b");
      span(x,y+72,x+Math.max(0, (edge[row+1] ?? 8)*80-x),y+72,"#182135");
    }
    const fold = (x: number, y: number): Point => {
      const scale = 1 + Math.max(0,x-640)*.00053 + Math.max(0,x-1040)*.0012;
      return [x*side, Math.round(530+(y-530)*scale)];
    };
    function band(x: number, y: number, w: number, h: number, fill: string) {
      path(polygon(fold(x,y),fold(x+w,y),fold(x+w,y+h),fold(x,y+h)),fill);
    }
    for (let row = 0; row < 7; row++) {
      const y = 154 + row * 72;
      for (let col = edge[row]!; col < 24; col++) {
        const x = col*80;
        band(x,y,80,73,"#0b1b2c");
        band(x+2,y+2,77,69,"tile");
        band(x+2,y+2,77,2,"#ccfaff33");
        if ((col+row*7)%5 === 3) band(x,y,80,73,"#d9fdff0b");
        if ((col+row*11)%7 === 2) band(x,y,80,73,"#0709141a");
        if (col === edge[row]) {
          band(x+1,y+1,4,70,"#9da5ce");
          band(x+3,y,74,3,"#9eacbf");
        }
        if (col >= 13) band(x,y,80,73,"#09122666");
      }
    }
    // The writing has been washed off, leaving chalk ghosts and broad swipes of the sponge.
    for (const [x,y,w] of [[702,328,231],[1095,218,270],[1350,486,319]] as const) {
      const h = y + 37*side;
      for (let i = 0; i < 12; i++) {
        const at = x + i*w/12, dip = Math.sin(7*i+x);
        path(polygon(fold(at,h),fold(at+6,h+dip*21),fold(at+15,h+4),fold(at+12,h+14),fold(at,h+9)), "#0c15294a");
      }
      for (let i = 0; i < 9; i++) {
        const k = Math.cos(i*7+x), j = h-38+10*i;
        path(polygon(fold(x-12+32*k,j+7*k),fold(x+w-15*k,j-11),fold(x+w-3*k,j-4),fold(x-30+30*k,j+11)),i%3 ? "#d8ecea15" : "#c3faff0a");
      }
    }
    // Hairline cracks radiate from missing squares.
    for (const [at,h] of [[edge[1]!*80,244],[edge[3]!*80,392],[edge[5]!*80,549]] as const) {
      path(polygon(fold(at,h), fold(at+51,h-31),fold(at+45,h-22),fold(at+126,h-46),
        fold(at+37,h-18),fold(at+44,h-28),fold(at,h+5)), "#07112bb5");
      path(polygon(fold(at+46,h-24),fold(at+46,h+11),fold(at+68,h+34),fold(at+43,h+13)), "#111832a0");
    }
    for (const x of [640,1040]) {
      band(x-8,127,16,532,"#05111f");
      band(x-6,127,7,532,"#3a5464");
      band(x+6,127,3,532,"#90beca");
    }
    for (const x of [0,640,1040]) {
      const w = x ? x === 640 ? 400 : 880 : 640;
      band(x,119,w,36,"#0a1220");
      band(x,132,w,6,"#557082");
      band(x,640,w,32,"#091426");
      band(x,644,w,2,"#637b92");
      band(x,655,w,3,"#538b9d");
      for (let offset = 0; offset+65 < w; offset+=80) {
        band(x+offset+6,660,60,4,"#2d425c");
        band(x+offset+6,650,5,10,"#050e22");
      }
    }
  }
  for (const side of [-1,1]) {
    glow(1210*side,395,443,324,"#38648b",.16);
    glow(1140*side,590,163,344,"#4498a8",.17);
    glow(1320*side,758,266,54,"#77f3ff",.16);
    glow(605*side,720,349,170,"#4660cc",.11);
    glow(468*side,664,248,43,"#9569ff",.23);
    glow(459*side,742,226,254,"#935bfc",.09);
    glow(1050*side,224,332,500,"#80d8ff",.22);
    glow(822*side,707,560,230,"#44d4fe",.21);
    glow(838*side,708,460,51,"#77e6ff",.37);
    glow(955*side,810,240,288,"#4cdeeb",.14);
    glow(600*side,826,90,284,"#8385e1",.1);
    glow(1081*side,847,173,265,"#6bc8e5",.1);
  }
  // Slabs ripped from the grid grow smaller as they fall away from us.
  for (const [x,y,w,h,angle] of [
    [-383,232,69,49,-.28],[-569,357,65,60,.14],[-473,421,38,20,.74],[-352,467,25,29,.52],
    [-208,570,35,41,-.21],[-123,494,14,9,.63],[-233,299,20,16,.42],[-74,213,41,15,-.6],
    [192,234,38,11,.64],[353,281,24,37,-.47],[491,211,70,61,.21],[493,456,57,30,-.66],
    [409,472,21,22,-.77],[300,536,46,37,.35],[225,493,13,17,.51],[128,578,31,43,-.19],
  ] as const) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const tile = (u: number, v: number, z = 0): Point =>
      [Math.round(x+c*w*u-s*h*v-z*Math.sign(x)), Math.round(y+s*w*u+c*h*v+z)];
    const a = tile(-.5,-.5), b = tile(.5,-.5), d = tile(.5,.5), e = tile(-.5,.5);
    const near = x>0 ? -.5 : .5;
    path(polygon(tile(near,-.5),tile(near,-.5,w*.14),tile(near,.5,w*.14),tile(near,.5)), "#313452");
    path(polygon(e,d,tile(.5,.5,w*.14),tile(-.5,.5,w*.14)), "#191c37");
    path(polygon(a,b,d,e), w < 30 ? "#343858" : "#526383");
    path(polygon(a,b,tile(.5,-.42),tile(-.5,-.42)), "#97baca");
  }
  for (const x of [-919,-526,0,526,919]) {
    const y = Math.abs(x) > 700 ? 115 : 136;
    rect(x-105,y-30,210,62,"#0d1722");
    rect(x-98,y-26,196,5,"#597785");
    rect(x-98,y+24,196,9,"#22354a");
    rect(x-98,y-22,196,50,"#0b1728");
    rect(x-89,y-14,178,33,"#435b72");
    rect(x-82,y-9,164,21,x ? "#dcffff" : "#202735");
    for (const side of [-1,1]) {
      rect(x+side*76-3,y-10,6,25,"#16212f");
      rect(x+side*88-2,y,5,5,x ? "#66ffff" : "#735751");
    }
    if (!x) {
      path("M12 121l-14 11 10 4-13 12 21-14-10-3 13-10Z","#0b0e1a");
      path("M-74 128h54l-10 7h-44Z","#7ba3ac55");
      path("M-64 149h17l-5 11h-12Z","#41405b");
    }
    if (x) {
      glow(x,y+9,251,105,"#6cf6ff",.32);
      glow(x,y+7,119,43,"#b6ffff",.48);
      glow(x,y+80,224,300,"#b5ecff",.18);
    }
  }
}

// “3125 is a vast spider-like extradimensional being, one you put part of it in a cage that's not the whole thing”
// (2026-12-21). Only the bends of five much longer legs pass the breach, each on its own slow stride.
const legs: [number, number, number][][] = [
  [[-701,734,25],[-515,342,24],[-404,209,33],[-364,210,43],[-200,377,29],[61,738,66]],
  [[-347,788,26],[-250,428,19],[-195,168,39],[-180,108,60],[-85,25,44],[407,559,63]],
  [[28,755,51],[126,430,31],[266,264,51],[329,242,57],[495,278,32],[514,760,11]],
  [[51,763,57],[174,555,30],[293,420,27],[461,341,40],[506,354,34],[675,753,12]],
  [[-774,620,20],[-538,398,28],[-341,342,45],[-304,344,52],[-234,402,36],[-104,684,26],[-81,753,35]],
];

function arch(points: [number,number,number][]) {
  const ridge: Point[] = [], belly: Point[] = [];
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const steps = points.length * 3;
  for (let i = 0; i <= steps; i++) {
    const {x,y,z:r} = curve.getPoint(i/steps);
    const v = curve.getTangent(i/steps);
    ridge.push([x+v.y*r,y-v.x*r]);
    belly.push([x-v.y*r,y+v.x*r]);
  }
  return { ridge, belly };
}

export function containment(paint: CanvasRenderingContext2D) {
  const root = new THREE.Group();
  if (paint.canvas.width < 3840) root.scale.x = 1.32;
  const fills: Record<string, CanvasGradient> = {};
  for (const [name,[a,b,...colors]] of Object.entries(shades)) {
    const gradient = paint.createLinearGradient(0,a,0,b);
    colors.forEach((c,i) => gradient.addColorStop(i/(colors.length-1),c));
    fills[name] = gradient;
  }
  walls((d,fill) => {
    paint.fillStyle = fills[fill] ?? fill;
    paint.fill(new Path2D(d));
  }, (x,y,rx,ry,color,opacity) => {
    paint.save();
    paint.translate(x,y);
    paint.scale(rx,ry);
    const g = paint.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);
    g.addColorStop(1,color+"00");
    paint.fillStyle = g;
    paint.globalAlpha = opacity;
    paint.globalCompositeOperation = "lighter";
    paint.fillRect(-1,-1,2,2);
    paint.restore();
  });
  // The near walls disappear into shadow beyond the lights, even at the widest aspect ratios.
  const shade = paint.createLinearGradient(-1920, 0, 1920, 0);
  for (const t of [0, 1]) {
    shade.addColorStop(t, "#0a1626");
    shade.addColorStop(t ? .87 : .13, "#0a162600");
  }
  paint.fillStyle = shade;
  paint.fillRect(-1920, 0, 3840, 1080);
  const map = new THREE.CanvasTexture(paint.canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  // Overscan for very wide phones. Clamp the edges of the same reduced texture.
  const plane = new THREE.PlaneGeometry(75.6,10.8);
  map.repeat.x = 75.6/38.4;
  map.offset.x = (1-map.repeat.x)/2;
  const wall = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({map, alphaTest:.5}));
  wall.position.z = -5.8;
  const dark = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({color:0x030514}));
  dark.position.z = -6.2;
  root.add(wall, dark);
  const material = new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  const limbs = legs.map((leg,i) => {
    const {ridge,belly} = arch(leg);
    const p = [], colors = [], indices = [];
    const stripe = [0x77659c,0x453973,0x242349,0x0e1029,0x05081a,0x201b3c].map(c => new THREE.Color(c));
    for (let j = 0; j < ridge.length; j++) {
      const a = ridge[j]!, b = belly[j]!;
      for (const [k, f] of [0,.04,.19,.54,.92,1].entries()) {
        p.push((a[0]+(b[0]-a[0])*f)/100,(540-a[1]-(b[1]-a[1])*f)/100,0);
        const {r,g,b:blue} = stripe[k]!;
        const light = (i+3)/7 * (.8+.23*Math.sin(.8*j+i));
        colors.push(r*light, g*light, blue*light);
        const h = j*6+k;
        if (j && k) indices.push(h-7,h-6,h,h-7,h,h-1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
    geo.setIndex(indices);
    const limb = new THREE.Mesh(geo, material);
    limb.position.z = -6.1+i*.04;
    root.add(limb);
    return limb;
  });
  return {root, animate(t: number) {
    limbs.forEach((limb,i) => {
      limb.position.x = .17*Math.sin(t*.18+i*2);
      limb.rotation.z = .04*Math.cos(t*.21+i*3);
    });
  }};
}

export const drawnRoom: Drawn = ({w,h}) => {
  let out = '<defs>';
  for (const [name,[a,b,...colors]] of Object.entries(shades)) {
    out += `<linearGradient id="${name}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${a}" y2="${b}">`;
    colors.forEach((c,i) => { out += `<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`; });
    out += '</linearGradient>';
  }
  out += '<radialGradient id="light"><stop stop-color="#85eeff"/><stop offset="1" stop-color="#85eeff" stop-opacity="0"/></radialGradient>';
  out += '</defs><path fill="#030514" d="M-3000 0h6000v1080h-6000Z"/>';
  for (const leg of legs) {
    const {ridge,belly} = arch(leg);
    out += `<path d="${polygon(...ridge,...belly.reverse())}" fill="#191631" stroke="#423965" stroke-width="6"/>`;
  }
  walls((d,fill) => { out += `<path d="${d}" fill="${shades[fill] ? `url(#${fill})` : fill}"/>`; }, (x,y,rx,ry,_,opacity) => {
    out += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" opacity="${opacity}" fill="url(#light)"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w)}" height="${Math.round(h)}" viewBox="-1440 0 2880 1080" preserveAspectRatio="none">${out}</svg>`;
};
