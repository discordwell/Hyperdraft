import { DoubleSide, Group, Matrix4, Mesh, MeshBasicMaterial, Path, Shape, ShapeGeometry, Vector2, Vector3, type Object3D } from 'three';
import type { Cast } from '../../../../packages/shell/src/cinema/scene.tsx';
import { OUTLINES } from '../outlines.ts';
import { LEAVES } from './below/names.ts';
import { PAID_GOES, goes, wayOf } from './goes.ts';

/** The dark of it, and the lamp's light along the edge that is turned to it: how far that is seen past the dark, in the units a cast is built in. */
const DARK = 0x10161f, EDGE = 0x66798d, LIT = [-.008, .009, -.01] as const;

/** Somebody's outline (../outlines.ts), where his body will stand and as high. Null for one who has none. */
function outlined(name: string): Object3D | null {
  const pieces = OUTLINES[name];
  if (pieces === undefined) return null;
  const corners = (ring: readonly number[]) => Array.from({ length: ring.length/2 }, (_, i) => new Vector2(ring[2*i]!/1000, ring[2*i+1]!/1000));
  const shape = new ShapeGeometry(pieces.map(([round, ...holes]) => {
    const piece = new Shape(corners(round!));
    piece.holes = holes.map(hole => new Path(corners(hole)));
    return piece;
  }));
  // From behind as well: whoever leaves turns his back.
  const flat = (color: number) => new Mesh(shape, new MeshBasicMaterial({ color, side: DoubleSide, toneMapped: false }));
  const edge = flat(EDGE), all = new Group();
  edge.position.set(...LIT);
  return all.add(edge, flat(DARK));
}

/**
 * Whoever has a body out of a file, while that is on its way (`waits`, figures.ts `comes`): his own dark outline, that goes
 * where he goes and as he goes (goes.ts), all of him at once. `posed`: the figure drawn in code that poses her body, which
 * is never seen.
 */
export function outlineOf(key: string, waits: Pick<Cast, 'stale' | 'comes'>, posed: Cast | null = null): Cast {
  const name = key.slice(key.lastIndexOf('/')+1).split('~')[0]!, outline = outlined(name);
  if (outline === null) throw new Error(`${name} has a body and no outline: run art/spans/outlines.test.ts`);
  if (posed !== null) return { ...carried(posed, outline), ...waits };
  const root = new Group().add(outline), way = wayOf(name), stands: Cast['animate'] = () => {};
  const { strikes: _, ...on } = way === null ? { animate: stands } : goes(way, root, stands);
  const cast: Cast = { root, trails: false, ...on, ...waits };
  return name.includes('bailiff') ? { ...cast, ...leaving(cast, root) } : cast;
}

/** Her outline goes where the trunk of the figure drawn in code goes, and lies over as far as that does. */
function carried(posed: Cast, outline: Object3D): Cast {
  const { root } = posed, stance = root.getObjectByName('stance')!, trunk = stance.getObjectByName('crown')!.parent!, over = new Group();
  stance.traverse(part => { if (part instanceof Mesh) part.visible = false; });
  const from = new Matrix4(), at = new Vector3(), up = new Vector3();
  const now = () => {
    root.updateWorldMatrix(true, true);
    from.copy(root.matrixWorld).invert().multiply(trunk.matrixWorld);
    at.setFromMatrixPosition(from);
    up.setFromMatrixColumn(from, 1);
    return Math.atan2(-up.x, up.y);
  };
  posed.animate(0, 0, 0, null);
  const leant = now();
  outline.position.set(-at.x, -at.y, 0);
  root.add(over.add(outline));
  return {
    ...posed,
    animate(time, attack, hit, act, told) {
      const stands = posed.animate(time, attack, hit, act, told);
      over.rotation.z = now()-leant;
      over.position.set(at.x, at.y, 0);
      return stands;
    },
  };
}

/** How a Bailiff who is paid goes, and how he rocks over each foot. */
const GOES = { ...PAID_GOES, up: .022, rock: .035 };

/** He turns his back and walks off to the side he came in from, as he walked in, a step at a time; once off he stays off, and nobody stands in his place in his body. */
function leaving(rig: Cast, root: Object3D): Pick<Cast, 'animate' | 'plays' | 'stale'> {
  let gone = false;
  return {
    plays: (name) => name === LEAVES,
    stale: () => !gone && (rig.stale?.() ?? false),
    animate(time, attack, hit, act, told) {
      gone ||= act?.name === LEAVES;
      if (!gone) return rig.animate(time, attack, hit, act, told);
      rig.animate(time, 0, 0, null);
      const at = act?.name === LEAVES ? act.at : 1, round = Math.min(1, at/GOES.turn), foot = Math.max(0, at-GOES.turn)/(1-GOES.turn)*GOES.steps;
      const part = foot-Math.floor(foot), swing = foot > 0 && foot < GOES.steps ? Math.sin(part*Math.PI) : 0;
      root.rotation.set(0, Math.PI*round*round*(3-2*round), swing*GOES.rock*(Math.floor(foot)%2 ? 1 : -1));
      root.position.x += (Math.floor(foot)+part*part*(3-2*part))/GOES.steps*GOES.far;
      root.position.y += swing*GOES.up;
    },
  };
}
