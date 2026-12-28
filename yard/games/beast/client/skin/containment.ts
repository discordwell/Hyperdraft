import * as THREE from "three";
import { CONTAINMENT, OPEN_CEILING, polygon, shades, walls } from "./drawn-room.ts";
import { filmRoom, partOf } from "./film-room.ts";
import { hatchWay } from "./hatch.ts";
import { ownPlace } from "./own-place.ts";
import { hatchNow } from "./whole-now.ts";

/** `onWall`: a wall as a texture, painted by its own px (world.ts). */
export function containment(onWall: (paint: (pen: CanvasRenderingContext2D) => void) => THREE.CanvasTexture) {
  const root = new THREE.Group(), film = filmRoom(CONTAINMENT);
  const room = film === null ? drawn(onWall) : film.root;
  // In the photograph its hatch is shut, and as Ruth comes in it is as another one has it; without it, it is the drawn one.
  const open = film === null ? null : partOf("containment-open", [1325, 225, 325, 475]), way = film === null ? hatchWay() : null;
  if (way !== null) root.add(way.root);
  if (open !== null) room.add(open.mesh);
  const { behind, place, animate } = ownPlace();
  root.add(room, behind, place);
  return {root, animate(t: number) {
    const gone = animate(t);
    way?.animate();
    open?.shows(Math.min(1, hatchNow() * 2.5));
    room.visible = behind.visible = !gone;
    if (gone && way !== null) way.root.visible = false;
  }};
}

/** Its wall as it was drawn, for a build without its photograph. */
function drawn(onWall: Parameters<typeof containment>[0]): THREE.Group {
  const map = onWall((paint) => {
    const fills: Record<string, CanvasGradient> = {};
    for (const [name,[a,b,...colors]] of Object.entries(shades)) {
      const gradient = paint.createLinearGradient(0,a,0,b);
      colors.forEach((c,i) => gradient.addColorStop(i/(colors.length-1),c));
      fills[name] = gradient;
    }
    let holed = false;
    walls((d,fill) => {
      paint.fillStyle = fills[fill] ?? fill;
      paint.fill(new Path2D(d));
      // What hangs from its edge is drawn after the hole is there.
      if (holed || fill !== "floor") return;
      holed = true;
      const hole = new Path2D(polygon(...OPEN_CEILING));
      paint.save();
      paint.globalCompositeOperation = "destination-out";
      paint.fill(hole);
      paint.restore();
      paint.save();
      // The thickness of what is left of it.
      paint.lineJoin = "bevel";
      paint.lineWidth = 17; paint.strokeStyle = "#1a2839"; paint.stroke(hole);
      paint.translate(0, -5);
      paint.lineWidth = 6; paint.strokeStyle = "#4a6079"; paint.stroke(hole);
      paint.restore();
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
  const room = new THREE.Group();
  if (map.image.width < 3840) room.scale.x = 1.32;
  map.colorSpace = THREE.SRGBColorSpace;
  // Overscan for very wide phones. Clamp the edges of the same reduced texture.
  const plane = new THREE.PlaneGeometry(75.6,10.8);
  map.repeat.x = 75.6/38.4;
  map.offset.x = (1-map.repeat.x)/2;
  const wall = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({map, alphaTest:.5}));
  wall.position.z = -5.8;
  room.add(wall);
  return room;
}
