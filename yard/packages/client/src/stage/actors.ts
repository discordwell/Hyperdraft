// One figure on the stage in Pixi (SPEC §5.9, §10): its pose sprites, the
// shadow under its feet and the lamp's pool around them. It draws whatever a
// rig sample says and decides nothing.
//
// Every pose comes through the asset catalog. Real art follows the finals'
// manifest (tools/art/finals.ts): every pose of a character shares one canvas,
// drawn at (the picture's height / spritePxPerUnit), with (anchor, baseline)
// on the feet, so its idle stands at the manifest's height and a pose swap
// never moves the figure. A drawing or stand-in has its alpha measured once at
// load instead: the feet go on the middle of the bottom rows, and one scale
// per character, from its idle pose, makes it its height share. No painting is
// mirrored (the maintainer's ruling, 2026-12-03: B's light comes from the
// upper left in screen space); two bodies are, for the length of a blow or of a run (`OTHER`, `AWAY`).

import { ColorMatrixFilter, Container, Graphics, MeshPlane, Sprite, Texture } from "pixi.js";
import { artManifest, catalogRow, leftFacing, morePoses, morePoseUrl, personEntry, resolveAsset, undrawn } from "../shared/assets/resolve.ts";
import { DRAWINGS } from "../shared/app/parts.ts";
import { artIdOf, enemyFile, keepsPose } from "../shared/assets/catalog.ts";
import { shapeAt } from "../shared/assets/shapes.ts";
import type { ManifestPerson } from "../shared/assets/catalog.ts";
import { AUGIE_POSES, BOSS_POSES, DRESSED_POSES, ENEMY_POSES } from "../shared/assets/catalog.ts";
import type { RowFigure } from "../shared/layout/encounter.ts";
import { HEAD } from "../shared/layout/encounter.ts";
import type { Shape } from "./shape.ts";
import { copySize, shapeOf, wholeShape } from "./shape.ts";
import { SOFT_LIGHT, pixiColor, skin } from "../shared/theme/skin.ts";
import type { Rig } from "./director.ts";
import { mannerOf } from "./manner.ts";
import type { Spot } from "./effects.ts";
import { towardMatrix } from "./effects.ts";
import { RIM_PX, SHADE } from "./figure-shade.ts";
import { raster } from "./raster.ts";
import { tieFilter } from "./tie.ts";
import type { Reach } from "./body.ts";
import type { Outline } from "./body.ts";
import { beginsAt, bodyOf, bodyState, canAct, endsAt, isMade, lastOf, outlineIn, reachIn } from "./body.ts";
import type { Bends, Body, Sample, Stride, Wound } from "./rig.ts";
import type { Holds, Struck } from "./things.ts";
import type { ThingId } from "../shared/theme/poses.ts";
import { askThings, endOf, struckIn } from "./things.ts";
import { deformAt } from "./rig.ts";

/** A pose's texture and where its figure sits in it, in texture pixels. */
export type PoseArt = Shape & {
  readonly texture: Texture;
  /** The alpha at most 256 px on its long side (`scale` of the texture's pixels), for the test hooks' cover reads. */
  readonly mask: { readonly w: number; readonly h: number; readonly scale: number; readonly solid: Uint8Array } | null;
  /** Real art's manifest entry: its canvas is drawn at the picture's scale with (anchor, baseline) on the feet. */
  readonly placed: ManifestPerson | null;
  readonly poseScale: number;
  readonly status: "real" | "standin" | "drawn";
};

const cache = new Map<string, Promise<PoseArt | null>>();

/** What `shapeOf` reads of a painting, from a copy at most 256 px on its long side, and which of the copy's pixels are painted. */
function measure(c: HTMLCanvasElement): Shape & { readonly mask: PoseArt["mask"] } {
  const w = c.width;
  const h = c.height;
  const { cw, ch, s } = copySize(w, h);
  const small = document.createElement("canvas");
  small.width = cw;
  small.height = ch;
  const g = small.getContext("2d", { willReadFrequently: true });
  if (g === null) return { ...wholeShape(w, h), mask: null };
  g.drawImage(c, 0, 0, cw, ch);
  const a = g.getImageData(0, 0, cw, ch).data;
  const shape = shapeOf((i) => a[i * 4 + 3]!, w, h);
  if (shape === null) return { ...wholeShape(w, h), mask: null };
  const mask = new Uint8Array(cw * ch);
  for (let i = 0; i < mask.length; i++) mask[i] = a[i * 4 + 3]! > 128 ? 1 : 0;
  return { ...shape, mask: { w: cw, h: ch, scale: s, solid: mask } };
}

/**
 * A pose's art for a figure, through the catalog: real art, then the stand-in, then the code drawing. A bystander
 * (`person`) has one figure, `person/<id>`, placed by the manifest's `people` (rule 184).
 */
export function loadPose(id: string, pose: string, act: number, kind: "char" | "person" = "char"): Promise<PoseArt | null> {
  const { key, undrawn: waits } = poseFile(id, pose, act, kind);
  let p = cache.get(key);
  if (p === undefined) {
    const load = async (): Promise<PoseArt | null> => {
      if (waits) await DRAWINGS.load();
      const from = poseFile(id, pose, act, kind);
      if (from.url === null) return null;
      const c = await raster(from.url);
      return artOf(from, measure(c), Texture.from(c), id, kind);
    };
    p = load().catch(() => null);
    cache.set(key, p);
  }
  return p;
}

type PoseFile = { readonly key: string; readonly url: string | null; readonly status: PoseArt["status"]; readonly poseScale: number; readonly left: boolean; readonly undrawn: boolean };

/** The picture a figure's pose is drawn from (its own, its parent's, a stand-in, a drawing), and the key it is kept by. */
function poseFile(id: string, pose: string, act: number, kind: "char" | "person"): PoseFile {
  const row = kind === "char" && catalogRow(`char/${id}/${pose}`) !== null;
  // A pose art top-up 4 painted (a contact frame, a guard, a stagger, a fall): real art with no catalog row, drawn only
  // where the manifest lists it and its file is on disk (resolve.ts morePoses).
  const more = kind === "char" && !row && !pose.endsWith(".left") ? morePoseUrl(id, pose) : null;
  const key = kind === "person" ? `person/${id}` : row || more !== null || pose.endsWith(".left") ? `char/${id}/${pose}` : `char/${id}/idle`;
  // Augie's pose painted facing left (resolve.ts leftFacing): real art with no catalog row, its feet measured.
  const left = id === "augie" && pose.endsWith(".left") ? leftFacing(pose.slice(0, -".left".length)) : null;
  const own = left ?? more;
  const listed = own !== null || pose.endsWith(".left") ? null : resolveAsset(key, act);
  const r = own !== null ? { status: "real" as const, url: own, row: { poseScale: 1 } } : listed;
  return { key: `${key}@${act}`, url: r?.url ?? null, status: r?.status ?? "drawn", poseScale: r?.status === "standin" ? r.row.poseScale : 1, left: left !== null, undrawn: undrawn(listed) };
}

/** A pose's art from its measures and its texture, placed by the finals' manifest where the painting is the manifest's. */
function artOf(from: PoseFile, m: Shape & { readonly mask: PoseArt["mask"] }, texture: Texture, id: string, kind: "char" | "person"): PoseArt {
  const entry = from.status !== "real" || from.left ? null : kind === "person" ? (personEntry(id) ?? null) : (artManifest()?.characters[artIdOf(id)] ?? null);
  // A manifest canvas that is not this file's size is not this file's: measure its feet instead.
  const placed = entry !== null && entry.canvas[0] === m.width && entry.canvas[1] === m.height ? entry : null;
  return { ...m, texture, placed, poseScale: from.poseScale, status: from.status };
}

const shapes = new Map<string, PoseArt | null>();

/**
 * A figure's pose with no painting: its measures alone (shared/assets/shapes.ts), at once, for somebody who is drawn as a
 * 3D body. Null where the pose is no painting the build measured (a drawing, a stand-in), which `loadPose` loads.
 */
export function poseShape(id: string, pose: string, act: number, kind: "char" | "person" = "char"): PoseArt | null {
  const from = poseFile(id, pose, act, kind);
  let art = shapes.get(from.key);
  if (art === undefined) {
    const shape = from.status !== "real" || from.url === null ? null : shapeAt(from.url);
    art = shape === null ? null : artOf(from, { ...shape, mask: null }, Texture.EMPTY, id, kind);
    shapes.set(from.key, art);
  }
  return art;
}

/** The detective's blow at a foe on the floor: his only in a fight that has one (`ActorView.stoops`). */
export const LOW = "low";

/**
 * The detective's blow with his other fist. It is the body made of his blow painted facing left, seen the other way round:
 * there he strikes with his bandaged left and keeps the right at his chin, so both hands stay the ones they are.
 */
export const OTHER = "other";
/** On the run from them: his standing body, the only one with legs of its own, seen the other way round. */
export const AWAY = "away";
const TURNED: Readonly<Record<string, string>> = { [OTHER]: "boot.left", [AWAY]: "idle" };

/** A painting's measures seen the other way round. */
const turned = (a: PoseArt): PoseArt => ({ ...a, left: a.width - a.right, right: a.width - a.left, feetX: a.width - a.feetX, headLeft: a.width - a.headRight, headRight: a.width - a.headLeft, ends: { left: a.ends.right, right: a.ends.left } });

/** Every pose a figure is loaded in: its catalog's, Augie's left-facing ones, and those art top-up 4 painted for it. */
export function posesOf(id: string, role: string): readonly string[] {
  if (role === "person") return ["idle"];
  if (id === "augie") return [...AUGIE_POSES, ...AUGIE_POSES.filter((p) => leftFacing(p) !== null).map((p) => `${p}.left`), ...morePoses(id).filter((p) => p !== LOW)];
  if (role === "augie") return DRESSED_POSES;
  return [...(role === "boss" ? BOSS_POSES : ENEMY_POSES), ...morePoses(id)];
}

/** The file of a figure's painting in `pose`, without its ending. */
export function paintingFile(id: string, role: string, pose: string): string {
  if (TURNED[pose] !== undefined) return enemyFile(id, TURNED[pose]);
  if (role !== "person") return enemyFile(id, pose);
  const row = catalogRow(`person/${id}`);
  // Someone who stands by with no painting of his own (Benny at the Gilded Bell) is the man he fights as, at rest.
  const as = row === null || row.parent === null || personEntry(id) !== undefined ? null : catalogRow(row.parent);
  return as?.file ?? row?.file ?? `person.${id}`;
}

const INK = pixiColor(skin.color.ink);
const SHADOW = pixiColor(skin.stage.shadow);
const shades = new Map<string, ColorMatrixFilter>();
function shadeFilter(id: string): ColorMatrixFilter {
  let f = shades.get(id);
  if (f === undefined) {
    const { color, k } = SHADE[id]!;
    f = new ColorMatrixFilter();
    f.matrix = towardMatrix(color, k) as typeof f.matrix;
    shades.set(id, f);
  }
  return f;
}

/**
 * The body's mesh (notes/motion-design.md 4.3): a 4 by 16 grid over the painting, 64 vertices, under Pixi's 100 that
 * batch with sprites. Columns are enough: every deformation is affine across a row.
 */
export const MESH = { cols: 4, rows: 16 } as const;

/**
 * The mesh's vertices for a painting `w` by `h` texture pixels with its feet at (`ax`, `ay`) and the figure `fh` tall:
 * each grid point moved by the body's deformation (rig.ts `deformAt`), in texture pixels from the canvas's corner.
 */
export function meshPositions(out: Float32Array, w: number, h: number, ax: number, ay: number, fh: number, b: Body): Float32Array {
  let i = 0;
  for (let row = 0; row < MESH.rows; row++)
    for (let col = 0; col < MESH.cols; col++) {
      const x = (col / (MESH.cols - 1)) * w;
      const y = (row / (MESH.rows - 1)) * h;
      const d = deformAt(x - ax, ay - y, fh, b);
      out[i++] = ax + d.x;
      out[i++] = ay - d.y;
    }
  return out;
}

/**
 * Where a figure is drawn among the others (Pixi's zIndex): by where its feet meet the floor, further back first; one
 * seen through an opening behind the room (`floor`); the one acting (the lamp's holder) in front of anyone on its own
 * line, and one walking home from its blow (`homing`) in front of those standing on it and behind the one acting. Augie
 * walked behind Dunne to punch the Sandhog, and a Goon's lunge from the back of the row went behind the Mugger in front
 * of it: the move was hidden by the man it passed (this stage's look, 2026-12-07). A striker that went home behind the
 * row swapped places with the man it had stepped past as its act ended, mid-pass; so it goes home in front of them, and
 * the next striker stepping out passes in front of it (two blows in a row cross with no muddle). A boss or an elite
 * (`named`) stands in front of his men, so none of them covers him.
 */
export function depthOf(ground: number, opening: boolean, floor: number, acting: boolean, homing = false, named = false): number {
  return opening ? Math.min(ground, floor - 1) : ground + (acting ? 0.5 : homing ? 0.25 : named ? 0.1 : 0);
}

/** Whether a figure stands in the enemies' row the stage fits (layout/encounter.ts `rowFit`): an enemy in the fight, not one leaving it. */
export function inRow(r: Rig): boolean {
  return r.who !== "augie" && r.kind === "fighter" && r.leaveAt === null;
}
/** Floor ellipses are drawn this big and scaled down, so their edges stay smooth (a unit ellipse is tessellated as a polygon). */
const UNIT = 200;

/** A disc of light, whole at its middle and gone at its edge: light on a floor has no rim. */
let disc: Texture | null = null;
function softDisc(): Texture {
  if (disc !== null || typeof document === "undefined") return disc ?? Texture.EMPTY;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  if (g === null) return Texture.EMPTY;
  const light = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, colour] of SOFT_LIGHT) light.addColorStop(at, colour);
  g.fillStyle = light;
  g.fillRect(0, 0, 128, 128);
  disc = Texture.from(c);
  return disc;
}
/** A lean this far (radians: a man's blow as it lands at light) stretches the shadow by its whole `SHADOW_WIDEN` toward it. */
const SHADOW_LEAN = (6 * Math.PI) / 180;
const SHADOW_WIDEN = 0.25;
/**
 * A fall into a painting (a `defeat`, Augie's stagger at a loss) starts the new painting up to this much taller, and a
 * return to rest from his stagger (one knee down) up to this much shorter; any other return to rest within a fifth.
 */
const FALL_STRETCH = 1.5;
/**
 * A return into a painting starts it stretched or squashed at most this share, and leaned at most `RETURN_SHEAR`, to put
 * its head where the one before had its head; a head further over than that lean takes it starts the painting that much
 * further over, its feet with it, and slides home over the blend. The Mugger's attack painting back to his idle leaned it
 * 19 degrees on the first frame, a shear the second pass's look saw (his head proxy, the alpha's top, is his raised pipe);
 * Benny's 18 and the Mack's 17 did the same. Eight degrees is a man's own lean into a blow.
 */
const RETURN_SHEAR = (8 * Math.PI) / 180;
const RETURN_STRETCH = 0.25;
/** How much of what a man sits in counts as his width in the row. */
const CHAIR_IN_ROW = 0.65;
/** And of the length of one who hauls himself along the floor: he lies before the others' feet. */
const LENGTH_IN_ROW = 0.3;

/**
 * How a figure's painting stands this frame, for the 3D stage (standing.ts): the place, scale, lean and breath `draw`
 * gives its sprite, so a figure stands and moves the same in both.
 */
/** What the 3D stage reads of a pose's art: a body is drawn with no painting, so a figure that is one has none. */
export type Drawn = Omit<PoseArt, "texture" | "placed" | "poseScale"> & { readonly texture: Texture | null };

export type Stance = {
  readonly id: string;
  /** The painting's file without its ending (`char.goon.idle`, `person.bridget`), which its relief is named by. */
  readonly file: string;
  readonly art: Drawn;
  /** The feet's middle in the painting, in its pixels. */
  readonly ax: number;
  readonly ay: number;
  /** The feet on the canvas, and the floor under them. */
  readonly x: number;
  readonly y: number;
  readonly ground: number;
  /** The canvas's pixels per pixel of the painting, across and up. */
  readonly sx: number;
  readonly sy: number;
  /** The lean about the feet and the turn in the picture's plane, radians, positive to the screen's right. */
  readonly lean: number;
  readonly turn: number;
  readonly body: Body | null;
  /** On the way back to rest from another painting: how much of the way is left, 1 to 0. A body bends out of it (body.ts); a painting leans. */
  readonly from: { readonly left: number } | null;
  /** Where he is in his walk (rig.ts `strideAt`). */
  readonly stride?: Stride | null;
  /** How deep he crouches, 0 to 1. */
  readonly crouch?: number;
  /** The pose he is asked for that has no painting: his standing body does it by its joints (body.ts `Act`). Absent or "" for none. */
  readonly does?: string;
  /** The blow he is winding up for (rig.ts `Wound`). */
  readonly winds?: Wound | null;
  /** Which blow he is throwing or taking, so that one after another in the same pose starts anew. */
  readonly blow?: number;
  /** He is seen the other way round (`OTHER`, `AWAY`). */
  readonly flipped?: boolean;
  /** What his joints do over the body he stands in, as a card is played. */
  readonly bends?: Bends | null;
  /** What he has in his hand (things.ts), and how he strikes with it in this pose. */
  readonly holds?: (Holds & { readonly strikes: Struck | null }) | null;
};

/** A painting's height from the floor to the crown: one who hangs off the floor is as tall as his head is high. */
const tallOf = (a: PoseArt): number => Math.max(a.bottom, a.placed?.baseline ?? 0) - a.top;

/** The top middle of a painting's head (the alpha's top), from its feet, at `k` of its pixels: `x` toward the screen's right, `up` above the feet. */
function headOf(a: PoseArt, k: number): { readonly x: number; readonly up: number } {
  const ax = a.placed?.anchor ?? a.feetX;
  const ay = a.placed?.baseline ?? a.bottom;
  return { x: ((a.headLeft + a.headRight) / 2 - ax) * k * a.poseScale, up: (ay - a.top) * k * a.poseScale };
}

export class ActorView {
  readonly root = new Container();
  readonly body = new Sprite();
  /** The painting as a mesh, drawn in the body's place while it breathes or bends; the sprite at rest. */
  private mesh: MeshPlane | null = null;
  /** On the floor layer, under every figure: the lamp's pool, then the ink shadow. */
  readonly floor = new Container();
  private readonly pool = new Sprite(softDisc());
  private readonly shadow = new Graphics();
  private readonly drainMask = new Graphics();
  /** The body and its rim, which an opening clips (ui-v2 D12: a figure at the glass of a window or a doorway). */
  private readonly fig = new Container();
  private readonly clipMask = new Graphics();
  private clipKey = "";
  /** A waiting figure's outline (ui-v2 D12): its silhouette in the rim colour at eight offsets, behind it. */
  private rim: Container | null = null;
  private readonly arts = new Map<string, PoseArt>();
  private readonly asked = new Set<string>();
  private idle: PoseArt | null = null;
  private shown: PoseArt | null = null;
  private filter: "none" | "flash" | "ink" | "shade" | "tie" = "none";
  id = "";
  /** Which way he strikes: right for the detective, left for everyone he fights. */
  private faces: 1 | -1 = -1;
  act = 1;
  /** The enemies' row scale this frame (layout/encounter.ts `rowFit`), 1 for Augie. */
  rowK = 1;
  private loading = "";
  /** He fights in a body made of the painting he stands in. */
  private solid = false;
  /** The pose he is in, and whether his joints do it (`acts`), as it was when he began it. */
  private begun: { readonly pose: string; readonly joints: boolean } = { pose: "", joints: false };
  destroyed = false;

  constructor() {
    this.fig.addChild(this.body);
    this.root.addChild(this.fig);
    this.pool.anchor.set(0.5);
    this.floor.addChild(this.pool, this.shadow);
    this.shadow.ellipse(0, 0, UNIT, UNIT).fill({ color: SHADOW, alpha: skin.stage.shadowAlpha });
    this.body.visible = false;
  }

  /**
   * Loads every pose of the figure once, so a swap mid-move never waits. A bystander (role "person") has one figure.
   * `needs`: "all" of its paintings; "one", the idle alone, for someone who only stands and waits; "measures", none of
   * them, for somebody drawn as a 3D body, whose paintings say only where he stands (`poseShape`).
   * Returns the loads it starts (none when the figure is already loading), so the stage draws again as each lands.
   */
  load(id: string, role: string, act: number, needs: "all" | "one" | "measures" = "all"): readonly Promise<void>[] {
    const want = `${id}@${act} ${needs}`;
    if (this.loading === want) return [];
    this.loading = want;
    const kind = role === "person" ? "person" : "char";
    this.id = id;
    this.faces = role === "augie" ? 1 : -1;
    this.act = act;
    // The filter is the act's (Augie's tie): chosen again on the next draw.
    this.filter = "none";
    this.body.filters = [];
    this.arts.clear();
    this.asked.clear();
    this.idle = null;
    this.begun = { pose: "", joints: false };
    // Whoever fights in a body with a painting of his rest alone does the rest by his joints: nothing else is fetched for him.
    this.solid = needs === "measures" && poseShape(id, "idle", act, kind) !== null && isMade(paintingFile(id, role, "idle"));
    const poses = needs === "one" ? ["idle"] : posesOf(id, role).filter((pose) => !this.solid || !canAct(pose) || poseShape(id, pose, act, kind) !== null);
    return poses.filter((pose) => {
      const art = needs === "measures" ? poseShape(id, pose, act, kind) : null;
      if (art === null) return true;
      this.arts.set(pose, art);
      if (pose === "idle") this.idle = art;
      if (id === "augie" && this.solid) for (const [as, of] of Object.entries(TURNED)) if (pose === of) this.arts.set(as, turned(art));
      return false;
    }).map((pose) =>
      loadPose(id, pose, act, kind).then((art) => {
        if (art === null || this.destroyed || this.loading !== want) return;
        this.arts.set(pose, art);
        if (pose === "idle") this.idle = art;
      }),
    );
  }

  /** Gives him his blow at the floor, now that there is somebody down there to hit. */
  stoops(): void {
    const art = this.id !== "augie" || !this.solid || this.arts.has(LOW) ? null : poseShape(this.id, LOW, this.act);
    if (art !== null) this.arts.set(LOW, art);
  }

  /**
   * Whether the pose has its own art (not a stand-in or a drawing). A body's blow is its own once it has been made into a
   * body too: until then his joints do it, painted or not.
   */
  hasArt(pose: string): boolean {
    return this.arts.get(pose)?.status === "real" && !(this.solid && canAct(pose) && !isMade(paintingFile(this.id, "", pose)));
  }

  /**
   * The figure's own pixels per texture pixel, before the row's fit: its idle drawn at the scene's height for it (the
   * layout's, layout/encounter.ts: its story size, a big enemy's head at most at the intent lane's top). Real art's
   * idle is its manifest height at `spritePxPerUnit`, so every pose of its canvas takes the same scale.
   */
  private naturalScale(r: Rig): number {
    const idle = this.idle;
    if (idle === null) return 0;
    return r.height / Math.max(1, tallOf(idle));
  }

  /**
   * The figure's place on the enemies' row at its own scale: where its slot's move ends, and its idle's reach; null
   * until loaded. A row in motion (one walking in, a wave crossing the row, the others sliding to make room) passes
   * through moments where two figures share an x, and a fit read there shrank the whole row to nothing and back, over
   * and over while a wave walked in (motion look, defects 1 and 10). The fit is the row's where it ends; the director
   * eases the drawn scale to it (director.ts `fitRow`).
   */
  rowFigure(r: Rig): RowFigure | null {
    const idle = this.idle;
    const k = this.naturalScale(r);
    if (idle === null || k === 0) return null;
    const feet = idle.placed?.anchor ?? idle.feetX;
    // Chairs in a row stand one behind the other: a footrest goes under the back of the chair before it.
    const own = keepsPose(r.id) ? k * CHAIR_IN_ROW : mannerOf(r.id)?.goes === "hauls" ? k * LENGTH_IN_ROW : k;
    return { x: r.slot.final(), left: (feet - idle.left) * own, right: (idle.right - feet) * own };
  }

  /**
   * How far its painting in `pose` reaches from its feet toward the other side (`side`), in the canvas's pixels as
   * drawn at rest, or null until loaded: where a blow's contact is reckoned from (director.ts `blowReach`). `at`: where his
   * body itself begins so high above his feet, whatever he holds out before him there left out (body.ts `beginsAt`).
   */
  front(r: Rig, pose: string, at?: number): number | null {
    const art = this.measured(pose);
    const k = this.scaleOf(r);
    if (art === null || k === 0) return null;
    const o = at === undefined ? null : this.outline(pose);
    const begins = o === null ? null : beginsAt(o, at! / (k * art.poseScale), r.side);
    if (begins !== null) return r.side * begins * k * art.poseScale;
    const act = this.reach(pose);
    if (act !== null) return (r.side === 1 ? act.right : -act.left) * k * art.poseScale;
    const ax = art.placed?.anchor ?? art.feetX;
    return (r.side === 1 ? art.right - ax : ax - art.left) * k * art.poseScale;
  }

  /**
   * How far the figure's painting in `pose` reaches behind its feet, away from the other side, in px as drawn, or null
   * until loaded. `from` and `to`: no more of him than is between these heights above his feet.
   */
  back(r: Rig, pose: string, from?: number, to?: number): number | null {
    const art = this.measured(pose);
    const k = this.scaleOf(r);
    if (art === null || k === 0) return null;
    const ks = k * art.poseScale;
    const o = from === undefined || to === undefined ? null : this.outline(pose);
    if (o !== null) return (endsAt(o, from! / ks, to! / ks, r.side === 1 ? -1 : 1) ?? 0) * -r.side * ks;
    const act = this.reach(pose);
    if (act !== null) return (r.side === 1 ? -act.left : act.right) * ks;
    const ax = art.placed?.anchor ?? art.feetX;
    return (r.side === 1 ? ax - art.left : art.right - ax) * ks;
  }

  /** His outline as he is drawn in `pose`, or null for one who is drawn as painted. */
  private outline(pose: string): Outline | null {
    const own = this.acts(pose) || TURNED[pose] !== undefined ? null : bodyOf(paintingFile(this.id, "", pose));
    if (own !== null) return outlineIn(own, pose, this.faces, true);
    const idle = bodyOf(paintingFile(this.id, "", "idle"));
    return idle === null || (!this.acts(pose) && this.arts.has(pose) && pose !== "idle") ? null : outlineIn(idle, this.acts(pose) ? pose : "idle", this.faces, !this.acts(pose));
  }

  /**
   * How high above its feet its painting in `pose` reaches furthest toward the other side (`tip`'s height at rest), in the
   * canvas's pixels as drawn, or null until loaded: a blow's lean carries its weapon end this high (director.ts `endX`).
   */
  endUp(r: Rig, pose: string): number | null {
    const art = this.measured(pose);
    const k = this.scaleOf(r);
    if (art === null || k === 0) return null;
    const act = this.reach(pose);
    if (act !== null) return (r.side === 1 ? act.rightUp : act.leftUp) * k * art.poseScale;
    const ay = art.placed?.baseline ?? art.bottom;
    return (ay - (r.side === 1 ? art.ends.right : art.ends.left)) * k * art.poseScale;
  }

  /** The figure's pixels per texture pixel: its own scale, and an enemy's the row's fit (SPEC §5.5). */
  private scaleOf(r: Rig): number {
    return this.naturalScale(r) * (r.who === "augie" || r.kind !== "fighter" ? 1 : this.rowK);
  }

  draw(r: Rig, s: Sample, filters: { readonly flash: unknown; readonly ink: unknown }, poolColor: number): void {
    const art = this.arts.get(s.pose) ?? this.idle;
    const k = this.scaleOf(r);
    if (art === null || k === 0) {
      this.body.visible = false;
      this.floor.visible = false;
      return;
    }
    if (art !== this.shown) {
      this.shown = art;
      this.body.texture = art.texture;
      const p = art.placed;
      this.body.anchor.set((p?.anchor ?? art.feetX) / art.width, (p?.baseline ?? art.bottom) / art.height);
    }
    this.body.visible = true;
    this.floor.visible = true;
    const ks = k * art.poseScale;
    const back = this.returning(s, art, k);
    this.root.position.set(s.x + back.dx, s.y);
    this.root.rotation = s.rotation;
    // A lean is a skew about the feet: the head goes over, the feet stay planted, every straight line stays straight.
    this.root.skew.x = -(s.skew + back.lean);
    this.root.alpha = s.alpha;
    this.floor.alpha = s.alpha;
    this.body.scale.set(ks * s.sx, ks * s.sy * back.sy);
    this.drawBody(art, ks, s);
    // Value: a bystander a little darker than the fighters, a waiting figure a fifth (ui-v2 D12, D15), as a tint.
    const v = Math.round(255 * Math.max(0, Math.min(1, s.value)));
    this.body.tint = (v << 16) | (v << 8) | v;
    this.drawRim(art, ks * s.sx, ks * s.sy, s.rim, r.kind === "waiting");
    const tie = this.id === "augie" ? tieFilter(this.act) : null;
    const want = s.flash ? "flash" : s.ink ? "ink" : SHADE[this.id] !== undefined ? "shade" : tie !== null ? "tie" : "none";
    if (want !== this.filter) {
      this.filter = want;
      this.body.filters = want === "none" ? [] : [(want === "flash" ? filters.flash : want === "ink" ? filters.ink : want === "tie" ? tie : shadeFilter(this.id)) as never];
      if (this.mesh !== null) this.mesh.filters = [...(this.body.filters ?? [])];
    }
    this.drawDrain(art, ks, s.drain);
    this.drawClip(r.clip, s);
    // Seen through an opening, it stands on no floor of the room: no shadow, no pool.
    if (r.clip !== null) {
      this.floor.visible = false;
      return;
    }
    // The floor: overhead light puts the shadow straight under the feet; it stays on the floor when the figure lifts.
    const idle = this.idle ?? art;
    const w = Math.max(18, (idle.right - idle.left) * k);
    // A hop shrinks the shadow (30% for every 20 px off the floor, 4.9); a fall shrinks and fades it with the drain.
    const off = Math.max(0, s.ground - s.y);
    const shadowW = w * 0.42 * (1 - s.drain * 0.6) * Math.max(0.4, 1 - (0.3 * off) / (20 * Math.max(0.1, r.height / 340)));
    // Under the overhead light a lean casts the body's shadow the way it leans (4.9): toward a blow as it lands, back
    // with a knock or a wind-up. The back edge stays under the feet; the shadow widens by up to a quarter the other way.
    const lean = Math.max(-1, Math.min(1, -this.root.skew.x / SHADOW_LEAN));
    const widen = 1 + SHADOW_WIDEN * Math.abs(lean);
    this.shadow.alpha = 1 - s.drain * 0.5;
    this.shadow.position.set(s.x + Math.sign(lean) * shadowW * (widen - 1), s.ground);
    this.shadow.scale.set((shadowW * widen) / UNIT, Math.max(3, shadowW * 0.12) / UNIT);
    this.pool.tint = poolColor;
    this.pool.alpha = skin.stage.poolAlpha;
    this.pool.visible = s.pool > 0.01;
    if (this.pool.visible) {
      // At rest a figure's pool reaches past its shadow; the lamp widens it.
      const pw = shadowW * (1 + 1.25 * s.pool);
      this.pool.position.set(s.x, s.ground);
      // Deep enough that the half behind the feet shows above the plates that cover the floor in front.
      this.pool.setSize(2 * pw, 2 * Math.max(6, pw * 0.22));
    }
  }

  /**
   * A figure coming into a painting from another (rig.ts `Sample.from`: back to rest, into its recover painting): the
   * lean, the height and the slide that put the new painting's head where the one it left had its head, `left` of the
   * way (within `RETURN_SHEAR` and `RETURN_STRETCH`; a fall further), so the change reads as straightening up rather than
   * a jump.
   */
  returning(s: Sample, art: PoseArt, k: number): { readonly lean: number; readonly sy: number; readonly dx: number } {
    const was = s.from === null ? undefined : this.arts.get(s.from.pose);
    if (s.from === null || was === undefined || was === art || s.drain > 0) return { lean: 0, sy: 1, dx: 0 };
    const to = headOf(art, k);
    const from = headOf(was, k);
    // Under the figure's own lean (`s.skew`, a skew about the feet) the head stands `up` sin(lean) over and `up` cos(lean)
    // up: the new painting's lean and height that put its head on the old one's. Reading the lean off the unstretched
    // height left a striker's head 9 px off on the change back to rest.
    const over = from.x - to.x + from.up * Math.sin(s.skew);
    const up = from.up * Math.cos(s.skew);
    const lean = Math.max(-RETURN_SHEAR, Math.min(RETURN_SHEAR, Math.atan2(over, up) - s.skew));
    const far = s.from.fall || s.from.pose === "stagger";
    // The height that puts its head at the old one's height under that lean, and the rest of the way over as a slide.
    const turn = s.skew + lean;
    const sy = Math.max(far ? 1 / FALL_STRETCH : 1 - RETURN_STRETCH, Math.min(far ? FALL_STRETCH : 1 + RETURN_STRETCH, up / Math.max(1, Math.cos(turn) * to.up)));
    const dx = over - Math.sin(turn) * to.up * sy;
    return { lean: lean * s.from.left, sy: 1 + (sy - 1) * s.from.left, dx: dx * s.from.left };
  }

  /**
   * Where the top of its head stands in `pose` (its idle until that one loads), from its feet, in the canvas's pixels as
   * drawn at rest: `x` toward the screen's right, `up` above the feet; null until loaded. The director times a blend
   * between two paintings by how far apart their heads are (director.ts `blendMs`).
   */
  headIn(r: Rig, pose: string): { readonly x: number; readonly up: number } | null {
    const art = this.measured(pose);
    const k = this.scaleOf(r);
    const act = art === null ? null : this.reach(pose);
    return art === null || k === 0 ? null : act !== null ? { x: act.head.x * k * art.poseScale, up: act.head.up * k * art.poseScale } : headOf(art, k);
  }

  /** The painting a pose is measured on: its own, or his rest where it has none and his standing body does it. */
  private measured(pose: string): PoseArt | null {
    const own = this.arts.get(pose);
    return own !== undefined && !this.acts(pose) ? own : this.idle;
  }

  /**
   * Whether his standing body does `pose` by its joints: it has no painting of its own, or the body painted for it has not
   * come yet (they are fetched last). What he began by his joints he ends by them, though it comes meanwhile. Regression (a
   * player's film, 2026-12-23): the giant, struck soon after the start, took 70 upright, stood there with no health and
   * turned black, for his painted fall was still on its way.
   */
  acts(pose: string): boolean {
    if (this.begun.pose === pose) return this.begun.joints;
    return this.solid && canAct(pose, bodyOf(paintingFile(this.id, "", "idle")), lastOf(paintingFile(this.id, "", "idle"))) && !(this.hasArt(pose) && bodyState(paintingFile(this.id, "", pose)) === "ready");
  }

  /** How far his standing body reaches as it does `pose` by its joints, or null where a painting shows it. */
  private reach(pose: string): Reach | null {
    const body = this.acts(pose) ? bodyOf(paintingFile(this.id, "", "idle")) : null;
    return body === null ? null : reachIn(body, pose, this.faces);
  }

  /**
   * The painting itself: the sprite at rest, the mesh while the body breathes or bends (rig.ts `Body`). At rest the mesh
   * hides, so a frozen page draws the sprite exactly as before.
   */
  private drawBody(art: PoseArt, ks: number, s: Sample): void {
    const b = s.body;
    if (b === null || s.drain > 0) {
      if (this.mesh !== null) this.mesh.visible = false;
      this.body.renderable = true;
      return;
    }
    let m = this.mesh;
    if (m === null) {
      m = new MeshPlane({ texture: art.texture, verticesX: MESH.cols, verticesY: MESH.rows });
      m.filters = [...(this.body.filters ?? [])];
      this.mesh = m;
      this.fig.addChildAt(m, this.fig.getChildIndex(this.body) + 1);
    }
    if (m.texture !== art.texture) m.texture = art.texture;
    const ax = art.placed?.anchor ?? art.feetX;
    const ay = art.placed?.baseline ?? art.bottom;
    m.pivot.set(ax, ay);
    m.scale.copyFrom(this.body.scale);
    m.tint = this.body.tint;
    const geo = m.geometry;
    meshPositions(geo.positions as Float32Array, art.width, art.height, ax, ay, art.bottom - art.top, b);
    geo.getBuffer("aPosition").update();
    m.visible = true;
    // The sprite stays in the scene (its bounds, its filters' state) but draws nothing while the mesh draws it.
    this.body.renderable = false;
  }

  /**
   * A waiting figure's rim (ui-v2 D12: "darkened ... with a thin yellow rim"): the silhouette in the skin's rim colour
   * at eight offsets behind the figure, lit to `lit` (rule 179's tell lights it).
   */
  private drawRim(art: PoseArt, sx: number, sy: number, lit: number, waiting: boolean): void {
    if (!waiting) {
      if (this.rim !== null) this.rim.visible = false;
      return;
    }
    if (this.rim === null) {
      const f = new ColorMatrixFilter();
      f.matrix = towardMatrix(skin.stage.rim, 1) as typeof f.matrix;
      this.rim = new Container();
      this.rim.filters = [f];
      for (let i = 0; i < 8; i++) this.rim.addChild(new Sprite());
      this.fig.addChildAt(this.rim, 0);
    }
    this.rim.visible = lit > 0.01;
    if (!this.rim.visible) return;
    this.rim.alpha = lit;
    const d = RIM_PX;
    this.rim.children.forEach((c, i) => {
      const sp = c as Sprite;
      const a = (i / 8) * Math.PI * 2;
      sp.texture = art.texture;
      sp.anchor.copyFrom(this.body.anchor);
      sp.scale.set(sx, sy);
      sp.position.set(Math.cos(a) * d, Math.sin(a) * d);
    });
  }

  /**
   * Whether the figure is drawn clipped to an opening now. Pixi's `mask` reads undefined, not null, with no mask set:
   * comparing it with null kept every mask off (screen A4, 2026-12-05: a killed figure never drained, a figure at a
   * window stood whole down the wall).
   */
  clipped(): boolean {
    return this.fig.mask != null;
  }

  /** Whether a killed figure is drawn draining now: its body masked to the part still standing. */
  draining(): boolean {
    return this.body.mask != null;
  }

  /** Clips the figure and its rim to the opening it is seen through, drawn in the figure's own frame (it does not turn). */
  private drawClip(clip: Rig["clip"], s: Sample): void {
    if (clip === null) {
      if (this.fig.mask != null) {
        this.fig.mask = null;
        this.root.removeChild(this.clipMask);
        this.clipKey = "";
      }
      return;
    }
    const key = `${Math.round(s.x)},${Math.round(s.y)}:${clip.map((p) => `${Math.round(p.x)},${Math.round(p.y)}`).join(" ")}`;
    if (key !== this.clipKey) {
      this.clipKey = key;
      this.clipMask.clear().poly(clip.flatMap((p) => [p.x - s.x, p.y - s.y])).fill({ color: INK });
    }
    if (this.fig.mask == null) {
      this.root.addChild(this.clipMask);
      this.fig.mask = this.clipMask;
    }
  }

  /** A killed figure drains into the floor from the top: a mask over the part still standing. */
  private drawDrain(art: PoseArt, ks: number, drain: number): void {
    if (drain <= 0) {
      if (this.body.mask != null) {
        this.body.mask = null;
        this.root.removeChild(this.drainMask);
      }
      return;
    }
    const h = (art.bottom - art.top) * ks;
    const keep = h * (1 - drain);
    this.drainMask.clear().rect(-art.width * ks, -keep, art.width * ks * 2, keep + 4).fill({ color: INK });
    if (this.body.mask == null) {
      this.root.addChild(this.drainMask);
      this.body.mask = this.drainMask;
    }
  }

  /** Whether its paintings are still on their way: the 3D stage shows no one in their place. */
  awaiting(): boolean {
    return this.idle === null;
  }

  /** Asks once, as each painting lands, for the 3D body made from it (body.ts), which is placed by the painting's feet. */
  askBodies(ask: (file: string, feet: { readonly x: number; readonly y: number }) => void, role = ""): void {
    if (this.id === "augie") askThings();
    for (const [pose, art] of this.arts) {
      if (this.asked.has(pose) || art.status !== "real") continue;
      this.asked.add(pose);
      ask(paintingFile(this.id, role, pose), { x: art.placed?.anchor ?? art.feetX, y: art.placed?.baseline ?? art.bottom });
    }
  }

  /**
   * How its painting stands this frame, or null until it loads. `body` says of a file whether a body can be drawn from it:
   * a fighter with one keeps his rest pose until a blow's has come, and comes back to rest by his joints.
   */
  stance(r: Rig, s: Sample, body?: (file: string) => boolean): Stance | null {
    if (this.begun.pose !== s.pose) this.begun = { pose: s.pose, joints: this.acts(s.pose) };
    const act = this.begun.joints;
    const can = !act && this.arts.has(s.pose) && (body === undefined || body(paintingFile(this.id, r.role, s.pose)));
    const pose = can ? s.pose : "idle";
    const solid = body?.(paintingFile(this.id, r.role, pose)) === true;
    const art = this.arts.get(pose) ?? this.idle;
    const k = this.scaleOf(r);
    if (art === null || k === 0) return null;
    const ks = k * art.poseScale;
    const back = solid ? { lean: 0, sy: 1, dx: 0 } : this.returning(s, art, k);
    return {
      id: this.id,
      file: paintingFile(this.id, r.role, pose),
      art,
      ax: art.placed?.anchor ?? art.feetX,
      ay: art.placed?.baseline ?? art.bottom,
      x: s.x + back.dx,
      y: s.y,
      ground: s.ground,
      sx: ks * s.sx,
      sy: ks * s.sy * back.sy,
      lean: s.skew + back.lean,
      turn: s.rotation,
      body: s.drain > 0 ? null : s.body,
      from: s.from === null || s.drain > 0 ? null : { left: s.from.left },
      stride: s.stride ?? null,
      crouch: s.crouch ?? 0,
      does: act ? s.pose : "",
      // Whoever strikes is drawn back for it first, by the joints of the body he stands in: a painted blow has none of its own.
      winds: s.winds == null ? null : (/^attack/.test(s.winds.pose) && this.acts(s.winds.pose)) || bodyOf(paintingFile(this.id, r.role, pose))?.acts[s.winds.pose] !== undefined ? s.winds : { ...s.winds, pose: "attack" },
      blow: !can && !act ? 0 : ((/^(hit|hurt|stagger)$/.test(s.pose) ? s.taken : /^(attack\d?|contact|boot|other|low)$/.test(s.pose) ? s.blows : 0) ?? 0),
      flipped: TURNED[pose] !== undefined,
      bends: s.bends ?? null,
      holds: s.holds == null ? null : { ...s.holds, strikes: struckIn(pose) },
    };
  }

  /** How he stands who has gone down on his own legs, at the end of it, while the painting of him beaten comes over him; null at any other time. */
  leaves(r: Rig, s: Sample, body: (file: string) => boolean): Stance | null {
    if (s.from?.pose !== "goes") return null;
    const now = this.begun;
    this.begun = { pose: "goes", joints: true };
    const was = this.stance(r, { ...s, pose: "goes", from: null }, body);
    this.begun = now;
    return was;
  }

  /** Where the figure stands this frame, for the marks drawn over it. */
  spot(s: Sample, r: Rig): Spot {
    const idle = this.idle;
    const k = this.scaleOf(r);
    const h = idle === null || k === 0 ? r.height : tallOf(idle) * k;
    const w = idle === null || k === 0 ? r.height * 0.4 : (idle.right - idle.left) * k;
    const side = s.mirrored === true ? (r.side === 1 ? -1 : 1) : r.side;
    // One who lies has them near the floor.
    return { x: s.x, feetY: r.feetY, chestY: s.y - h * (0.6 - 0.42 * s.lie), headY: s.y - h * (0.9 - 0.66 * s.lie), front: s.x + side * w * 0.5, width: w, height: h, side, tip: this.tip(s, r) };
  }

  /**
   * Where what he strikes with ends toward the other side, as drawn this frame (his lean included): his fist, or what it
   * holds, where his blow's mark sits. Of a painting with no body yet, where it reaches furthest;
   * null until loaded.
   */
  tip(s: Sample, r: Rig): { readonly x: number; readonly y: number } | null {
    const end = this.strikes(r, s.pose, s.holds?.thing ?? null);
    if (end === null) return null;
    const up = end.up * s.sy;
    return { x: s.x + (s.mirrored === true ? -1 : 1) * end.x * s.sx + Math.sin(s.skew) * up, y: s.y - up };
  }

  /** Where what he strikes with ends in `pose`, from his feet, in px as drawn at rest: `x` toward the screen's right. With a `thing` in his fist, the end of that. */
  strikes(r: Rig, pose: string, thing: ThingId | null = null): { readonly x: number; readonly up: number } | null {
    const art = this.measured(pose);
    const k = this.scaleOf(r);
    if (art === null || k === 0) return null;
    const ks = k * art.poseScale;
    const ax = art.placed?.anchor ?? art.feetX;
    const ay = art.placed?.baseline ?? art.bottom;
    // Augie at a step on his left is painted facing it.
    const toward = (r.side === 1) !== pose.endsWith(".left") ? "right" : "left";
    const own = this.acts(pose) ? null : bodyOf(paintingFile(this.id, "", pose));
    const held = thing === null ? null : struckIn(pose);
    if (own !== null && held !== null) {
      const far = endOf(own, thing!, held);
      return { x: far.x * ks, up: far.up * ks };
    }
    // His other fist strikes to the left in its own body, which is seen the other way round.
    const flipped = own !== null && pose === OTHER;
    const end = (own !== null ? reachIn(own, pose, this.faces, true) : this.reach(pose))?.strikes[flipped ? "left" : toward];
    return { x: (end === undefined ? art[toward] - ax : flipped ? -end.x : end.x) * ks, up: (end?.up ?? ay - art.ends[toward]) * ks };
  }

  /**
   * The top of its head as drawn this frame, on the canvas (the stage punch left out), or null until loaded: the middle of
   * the painting's head at the alpha's top, with every scale, lean, turn and breath `draw` gives it, and the return into
   * a painting (`returning`). What the motion's measures follow from frame to frame.
   */
  crown(s: Sample, r: Rig): { readonly x: number; readonly y: number } | null {
    const art = this.measured(s.pose);
    const k = this.scaleOf(r);
    if (art === null || k === 0) return null;
    const ks = k * art.poseScale;
    const back = this.returning(s, art, k);
    const ax = art.placed?.anchor ?? art.feetX;
    const ay = art.placed?.baseline ?? art.bottom;
    const breath = s.body === null || s.drain > 0 ? 0 : (s.body.rise + s.body.nod) * (art.bottom - art.top);
    const lx = ((art.headLeft + art.headRight) / 2 - ax) * ks * s.sx;
    const ly = -(ay - art.top + breath) * ks * s.sy * back.sy;
    // Pixi's transform with a skew on x: (lx, 0) turns by the rotation, (0, ly) by the rotation less the skew.
    const kx = -(s.skew + back.lean);
    return { x: s.x + back.dx + Math.cos(s.rotation) * lx - Math.sin(s.rotation - kx) * ly, y: s.y + Math.sin(s.rotation) * lx + Math.cos(s.rotation - kx) * ly };
  }

  /** The figure's alpha box as drawn this frame, in the canvas's pixels (rotation left out), or null until loaded. */
  box(s: Sample, r: Rig): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null {
    const art = this.measured(s.pose);
    const k0 = this.scaleOf(r);
    if (art === null || k0 === 0) return null;
    const k = k0 * art.poseScale;
    const ax = art.placed?.anchor ?? art.feetX;
    const ay = art.placed?.baseline ?? art.bottom;
    // The body's breath lifts the head (the mesh, rig.ts `deformAt`): the rest shape plus the breath's height.
    const h = (art.bottom - art.top) * k * s.sy;
    const up = s.body === null ? 0 : (s.body.rise + s.body.nod) * h;
    return { x: s.x + (art.left - ax) * k * s.sx, y: s.y + (art.top - ay) * k * s.sy - up, w: (art.right - art.left) * k * s.sx, h: h + up };
  }

  /**
   * Which of `points` (on the canvas) the figure's drawn pose covers with paint, as drawn at `s` (its turn left out):
   * the test hooks' read of one figure standing over another's face.
   */
  solidAt(r: Rig, s: Sample, points: readonly { readonly x: number; readonly y: number }[]): boolean[] {
    const art = this.arts.get(s.pose) ?? this.idle;
    const k0 = this.scaleOf(r);
    const m = art?.mask ?? null;
    if (art === null || m === null || k0 === 0 || !this.body.visible) return points.map(() => false);
    const kx = k0 * art.poseScale * s.sx;
    const ky = k0 * art.poseScale * s.sy;
    const ax = art.placed?.anchor ?? art.feetX;
    const ay = art.placed?.baseline ?? art.bottom;
    return points.map((p) => {
      const tx = Math.floor((ax + (p.x - s.x) / kx) * m.scale);
      const ty = Math.floor((ay + (p.y - s.y) / ky) * m.scale);
      return tx >= 0 && ty >= 0 && tx < m.w && ty < m.h && m.solid[ty * m.w + tx] === 1;
    });
  }

  /** The idle's head at rest, in the canvas's pixels (its top 15%), or null until loaded: what no intent bubble may cover. */
  head(r: Rig, x: number): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null {
    const idle = this.idle;
    const k = this.scaleOf(r);
    if (idle === null || k === 0) return null;
    const feet = idle.placed?.anchor ?? idle.feetX;
    const h = tallOf(idle) * k;
    return { x: x + (idle.headLeft - feet) * k, y: r.feetY - h, w: (idle.headRight - idle.headLeft) * k, h: HEAD.deep * h };
  }

  destroy(): void {
    this.destroyed = true;
    this.floor.destroy({ children: true });
    this.root.destroy({ children: true });
  }
}
