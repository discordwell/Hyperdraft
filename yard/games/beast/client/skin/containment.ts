import * as THREE from "three";
import { arch, legs, shades, walls } from "./drawn-room.ts";

/** `onWall`: a wall as a texture, painted by its own px (world.ts). */
export function containment(onWall: (paint: (pen: CanvasRenderingContext2D) => void) => THREE.CanvasTexture) {
  const root = new THREE.Group();
  const map = onWall((paint) => {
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
  });
  if (map.image.width < 3840) root.scale.x = 1.32;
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
