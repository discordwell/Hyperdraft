import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { useDesignBox } from "../app/box.ts";
import { lived } from "../app/held.ts";
import type { Rect, StageScene, Swing } from "../game.ts";
import type { Form } from "../layout/screens.ts";
import type { Act, Aimed, Gait, Knock, Told } from "../stage/director.ts";
import { graphicsOf } from "../stage/graphics.ts";
import { stageResolution } from "../stage/resolution.ts";
import { stageThrew, unavailable } from "./available.ts";
import { type Easel, type Size, easel } from "./easel.ts";
import { drawFaint } from "./faint.ts";
import { lay, learn, reachOf } from "./ground.ts";
import type { Footing, Lighting } from "./keyed.ts";
import { paintedTexture } from "./painted-texture.ts";
import { rehearsal } from "./rehearsal.ts";
import { askAll, holdShaders, linked } from "./shaders.ts";
import { isShared, join, leave } from "./shared.ts";
import { type Sight, LENS, TAPS, atLens, intoLens, lookout, ownBusiness, watchSomebody } from "./sight.ts";

/**
 * A figure of the stage. The shell darkens one that is out of the light (waiting, or lying on the floor) through its own
 * materials: their `color`, or, on a shader of the game's, a uniform by the name of `light`, 1 as it is drawn.
 */
export interface Cast {
  root:THREE.Object3D;
  /**
   * Its body at a moment: `attack` and `hit` are how far it is into a blow and out of one, 0 to 1. `act` is the move of its
   * own it is in the middle of, null for none, and only ever one it `plays`. In a move it may take `root` anywhere (it
   * finds `root` as it was built every frame, so it says where it is and never how far it goes on), or, where it moves
   * parts inside `root`, answer with how far that took it from its place, across and up in its own units. Its light and
   * its shadow go with it either way, and the shell brings it home from wherever the move leaves it. `told` is the
   * blow it took last and the way it is on, for one that answers with its own body (game.ts `HitLook` "own", or `answers`), or null.
   */
  animate(time:number,attack:number,hit:number,act?:Act|null,told?:Told|null): void | readonly [across:number,up:number];
  /** Where what it shoots leaves it: a point of its own, moved with its gun. Absent: before its middle. */
  readonly muzzle?:THREE.Object3D;
  /**
   * Whether it has a move by this name (game.ts Beat "pose"); any other is shown as the shell's lean. `true`: played on
   * the spot, over the shell's own step out and lunge. "goes": the move carries it to whom it strikes and home by itself,
   * and the shell leaves its own step out, lunge and lean out while it runs.
   */
  plays?(name:string): boolean | "goes";
  /**
   * Goes on as another key where that is the same figure standing another way, and answers whether it did. Without it, or
   * where it answers false, a figure whose key changes is built anew, which can take longer than a frame.
   */
  becomes?(key:string): boolean;
  /** Whether better than this stands here for its key by now (a file that was on its way): it is built anew then, in its place, between two movements of its own (stage.tsx). */
  stale?(): boolean;
  /** What `stale` waits for, for whoever takes a picture of the stage (`StageApi.ready`): done once it is here, or given up on. */
  readonly comes?: Promise<unknown>;
  /** How it stands, for a stage with a shadow under each foot (keyed.ts); measured where it does not say. */
  readonly footing?:Footing;
  /**
   * Where each foot of its that is to have a shadow is now, always as many: how far right of its middle, how high off the
   * floor and how wide a shadow, in its own units (keyed.ts). Without it the shadows lie where it stood at rest.
   */
  feet?():readonly (readonly [at:number, high:number, wide:number])[];
  /** It goes down by itself: the shell leaves out its topple and tells it since when it falls (`Told.felled`). */
  readonly falls?:{ readonly knocks:readonly Knock[]; /** From where its feet are: it is not thrown. */ readonly stays?:true; /** It takes all of the ground, from its front edge back. */ readonly deep?:true };
  /** And where it will be up again from it by itself, in one that goes down in another way then. */
  readonly fallsBack?:{ readonly knocks:readonly Knock[] };
  /** How long it takes to be on its feet again from where it lies, ms (`Told.felled` `up`). Absent: as long as any other. */
  readonly rises?:number;
  /** How far it lies over by that now, 0 to 1, below 0 to the left. */
  lies?():number;
  /** How far it is down on its own legs by a fall in which they give under it, 0 to 1. */
  sunk?():number;
  /** What it sees from now on (sight.ts), told before it is drawn. Without it, it looks as it was built to. */
  sees?(at:Sight): void;
  /**
   * How far it looks straight into the lens, 0 (as it was built to look) to 1, told before it is drawn: one that is pointed
   * at does (2026-12-23, as asked: it "looks straight into the lens, once", and never after the pointer).
   */
  lens?(held:number): void;
  /** It goes on legs of its own: the shell leaves out its bob and its lean on the way, and tells it of its strides and its blow (`Told`). */
  readonly gait?:Gait;
  /** How far before its middle its blow ends as it lands, in the units it is built in: it stops that far short of whom it strikes. `using`: what it strikes with, where the game has said (game.ts Beat "attack" `with`), and `by`, how; with neither, what the time of its way is reckoned by. `to`: how the one it strikes stands, for one that brings its blow up to that. Absent: reckoned from its height. */
  reach?(using:string|null, by?:Swing|null, to?:Aimed|null):number;
  /** Where what it strikes with ends now, written to `at` in the world, from when that is on its way to when it is home; null in no blow, and in one that ends nowhere. The light of its blow stands there. Absent: it stands on the middle of whom it struck. */
  tip?(at:THREE.Vector3):THREE.Vector3|null;
  /** It strikes with its own body: the shell leaves out its lean, its hop and its squash in a blow, and tells it all of that (`Told.swing`). */
  readonly strikes?:true;
  /** Somebody on it gives the order for its blow: the shell moves it as any other, and tells it of its blow besides (`Told.swing`). */
  readonly manned?:true;
  /** How far to the right of where the shell has it it is seen just now, in its heights. Absent: not. */
  readonly apart?:()=>number;
  /** It answers a blow with its own body: the shell shoves it, and leaves its lean, its hop and its turn to it (`Told.struck`). */
  readonly answers?:true;
  /** It watches the one it faces: the shell tells it of their moves (`Told.saw`). */
  readonly watchful?:true;
  /** It breathes by itself, its feet on the floor: the shell does not lift all of it with a breath of its own (2026-12-24). */
  readonly planted?:true;
  /** `false`: its blows trail no light and none grows behind it for them. Absent: they do. */
  readonly trails?:false;
  /**
   * Where its Block takes a blow, before its middle and up from it, in its heights: a small light there, an arc turned
   * to the blow and sparks off it to the sides, and none of a blow's light on the figure; a blow Block held in part has
   * both. Absent: the blow's own light, in the guard's colour.
   */
  readonly ward?:readonly [before:number,up:number];
}

/** One shot this frame, in the units the cast stands in: the stage five high, right and up from its middle. */
export interface Shot {
  /** Who shoots (its art key) and how tall it is drawn; of what goes over in place of a shot, how tall whom it is for is. */
  readonly art:string;
  readonly tall:number;
  /** The gun's mouth as it left, and whom it is for, at the chest; null with nobody there. */
  readonly from:readonly [x:number,y:number];
  readonly to:readonly [x:number,y:number]|null;
  /** How long ago it left, how long it is on its way, and how long all of it is to be seen, ms. */
  readonly ms:number;
  readonly flight:number;
  readonly lasts:number;
  /** What goes over in place of a shot (game.ts Beat "attack" `sends`), how long before it lands the swing lets it go where that is not as it leaves, ms, and the ground under who sent it and under whom it is for. */
  readonly sent?:{readonly what:string; readonly falls?:number; readonly ground:readonly [from:number,to:number]};
}
/** How a game's shots are drawn: what leaves the gun, what hangs before it, and what is on its way (game.ts Beat "attack" `flies`). */
export interface Shots { readonly root:THREE.Object3D; draw(shots:readonly Shot[]):void }

export interface Cinema {
  /** `mood`: how the fight stands (game.ts `StageScene.mood`), for a place that shows it; `scenery`: what the scene says of the place (`StageScene.scenery`). */
  makeWorld(backdrop:string,title:boolean): {root:THREE.Object3D; animate(time:number,mood?:Readonly<Record<string,number>>,scenery?:StageScene["scenery"]):void};
  /** The shots of its figures. Absent: a shot is the lunge and the blow's light alone. */
  makeShots?():Shots;
  /** One thing of each kind its figures bring in later (a blow's star, its sparks): never seen, and drawn once beforehand (rehearsal.ts), so that the first of them holds no fight up. */
  makeAhead?():THREE.Object3D;
  /** Whoever strikes goes before the row, and whoever is on his way home or to his place goes behind it, a little smaller, darker and further up the ground, so none goes through another; and of two who stand close the right one is before the left. */
  clears?:boolean;
  /** How near the eye the ground lies that everybody stands on, in the world's units: 0, where the actors are drawn, to 5. The picture travels along it (game.ts `StageScene.travels`), and what is further off moves less. Absent: 0. */
  ground?:number;
  makeCast(key:string): Cast;
  rim:number;
  key:number;
  accent:number;
  /** How far behind a figure its glow, its streak of light and its shadow lie, in its heights: past the back of a stage where figures go about behind one another, or they lie over whoever is further back. Absent: close behind it. */
  glows?:number;
  /** Ordinary light: nobody has a glow of his own behind him, or a streak of it and sparks as he strikes, and nothing floats in the air. */
  plain?:true;
  /** How much of the light of a blow is seen, on whoever it lands and round him: 1 where not given. Less where people and place are painted in one light, and it would wash both out. */
  readonly shines?: number;
  /** What darkens the edges of the stage's picture, as a CSS background, in place of the shell's own, whose foot goes over the shoes of everybody who stands there. */
  dusk?:string;
  lightWorld?:boolean;
  /** Drawn on nothing, for a stage that lays the cast over a picture of its own: no backdrop, no motes, and a glow lights what is under it. */
  over?:boolean;
  /** Where the title's hero stands right of the picture's middle: a share of half its width. */
  titleX?:number;
  /**
   * The same in heights of the picture, in place of `titleX` wherever it is wider than tall: the hall behind him keeps its
   * size by the window's height, so one picture of the title lies on it in every window.
   */
  titleAcross?:number;
  titleY?:number;
  titleHeight?:number;
  turn?:number;
  float?:number;
  /**
   * A canvas the page has laid over the stage, over drawings of its own that stand on it, or null while it has none:
   * whoever goes out to strike is drawn on it too, and so passes before those. `not`: who never is, the hero's id.
   */
  front?:{ on():HTMLCanvasElement|null; not:string };
  /**
   * The title's figure knows of the one before it (sight.ts): it looks into the lens. `wheel`: the control its hand goes out
   * to while that is pointed at or has the keys' focus, by selector. `press`: the move of its own it plays, over `ms`, as it
   * is pressed itself.
   */
  titleSees?:{ readonly wheel:string; readonly press:string; readonly ms:number };
  /** The coloured light that goes with the hero is on him alone (2026-12-25): it goes out while somebody else stands in it or strikes him, or it burns a spot of its colour into whoever that is. */
  hisLamp?:true;
  /** How bright a blow's light is on the hero, 1 when not given: a hero who is much of the picture is lost in a whole one. */
  blow?:number;
  /** One strong lamp and what goes with it (keyed.ts `keyed`), in place of the shell's own three lamps, the same everywhere or by the place; the title's hero has `titleLit`'s. */
  lit?:Lighting|((backdrop:string)=>Lighting);
  /** The lamp its title's hero stands in, instead of the shell's own three. */
  titleLit?: Lighting;
}

/** Everything of it that lies on the graphics card. */
function resourcesOf(group: THREE.Object3D): ReadonlySet<{ dispose(): void }> {
  const resources = new Set<{ dispose(): void }>();
  group.traverse(node => {
    if (node instanceof THREE.SkinnedMesh) resources.add(node.skeleton);
    if (!(node instanceof THREE.Mesh || node instanceof THREE.Sprite || node instanceof THREE.Points || node instanceof THREE.Line)) return;
    if (!(node instanceof THREE.Sprite)) resources.add(node.geometry);
    for (const material of [node.material].flat()) {
      resources.add(material);
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) resources.add(value);
      if (material instanceof THREE.ShaderMaterial) for (const uniform of Object.values(material.uniforms)) {
        if (uniform.value instanceof THREE.Texture) resources.add(uniform.value);
      }
    }
  });
  return resources;
}

/** Takes a figure away and gives back what the graphics card held for it, but for what others still use (shared.ts). */
export function release(group: THREE.Object3D) {
  for (const resource of resourcesOf(group)) if (leave(resource)) resource.dispose();
  group.removeFromParent();
}

function glow() {
  return paintedTexture(128,128,ctx => {
    const gradient = ctx.createRadialGradient(64,64,0,64,64,64);
    gradient.addColorStop(0,"white");
    gradient.addColorStop(.14,"#ffffff88");
    gradient.addColorStop(.52,"#ffffff23");
    gradient.addColorStop(1,"#ffffff00");
    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,128,128);
  });
}

/** Light added over a picture the canvas stands on: the alpha is left alone, so what is under it is lit, not covered. */
export const LIT_OVER = { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } as const;

/** A figure this near its place (in its heights) is in it. */
const NEAR = .02;

/** The room of all that is seen of a figure: what is built with it and kept out of sight till later is no part of how high it is. */
function seen(root: THREE.Object3D): THREE.Box3 {
  const box = new THREE.Box3(), one = new THREE.Box3();
  root.traverseVisible((node) => {
    const { geometry } = node as Partial<THREE.Mesh>;
    if (geometry === undefined) return;
    if (node instanceof THREE.SkinnedMesh) node.computeBoundingBox(); else geometry.computeBoundingBox();
    const its = node instanceof THREE.SkinnedMesh ? node.boundingBox : geometry.boundingBox;
    if (its) box.union(one.copy(its).applyMatrix4(node.matrixWorld));
  });
  return box;
}

/**
 * A figure and the shell's part in its moves: a breath's bob around it, how far it stands from its place, and its way home
 * from a move that ended or was cut away from there.
 */
export function mover(model: Cast) {
  const { root } = model;
  // The bob is the shell's own group's: a figure's own height off its root, set as it was built, has never been drawn.
  const bob = new THREE.Group();
  bob.add(root);
  const built = { at: root.position.clone().setY(0), turn: root.quaternion.clone(), size: root.scale.clone() };
  // As it was drawn last, and as it was when its last move ended.
  const drawn = { across: 0, up: 0, turn: built.turn.clone(), size: built.size.clone() };
  const left = { across: 0, up: 0, turn: built.turn.clone(), size: built.size.clone(), carries: false, from: 1 };
  let began: number | null = null, was = 0;
  /** `away`: how much of its way home from the move before it still has, 1 to 0 (director.ts `awayAt`). */
  function animate(time:number, attack:number, hit:number, act:Act|null, away:number, told:Told|null=null): readonly [across:number, up:number] {
    root.position.copy(built.at);
    root.quaternion.copy(built.turn);
    root.scale.copy(built.size);
    const [inAcross,inUp] = model.animate(time,attack,hit,act,told) ?? [0,0];
    const across = root.position.x - built.at.x + inAcross, up = root.position.y + inUp;
    // More of a way home than it had is a move that began and ended between two frames: it was never seen anywhere else.
    if ((act?.began ?? null) !== began || away > was) {
      began = act?.began ?? null;
      left.across = drawn.across - across;
      left.up = drawn.up - up;
      left.turn.copy(drawn.turn);
      left.size.copy(drawn.size);
      // Part of the way home already, where the next move began on the way.
      left.from = was > 0 && away <= was ? was : 1;
      // A figure that goes on from where it was by itself is left to it.
      const far = Math.hypot(drawn.across,drawn.up);
      left.carries = far < NEAR || Math.hypot(left.across,left.up) > far / 2;
    }
    was = away;
    if (left.carries && away > 0) {
      const part = away / left.from;
      root.position.x += left.across * part;
      root.position.y += left.up * part;
      root.quaternion.slerp(left.turn,part);
      root.scale.lerp(left.size,part);
    }
    drawn.across = root.position.x - built.at.x + inAcross;
    drawn.up = root.position.y + inUp;
    drawn.turn.copy(root.quaternion);
    drawn.size.copy(root.scale);
    return [drawn.across,drawn.up];
  }
  // How it is drawn at rest: its lowest point and its highest, in its own units.
  root.updateWorldMatrix(true,true);
  const box = seen(root);
  const y = root.position.y;
  const body = box.isEmpty() ? { low: -.5, high: .5 } : { low: box.min.y - y, high: box.max.y - y };
  return { bob, body, animate, plays: (name:string) => model.plays?.(name) ?? false };
}

/** Sets how much light a figure stands in, 1 as it was built (`Cast`). */
export function dimmer(root: THREE.Object3D): (light:number) => void {
  const colours = new Map<THREE.Material & {color:THREE.Color},THREE.Color>();
  const uniforms = new Set<THREE.IUniform<number>>();
  root.traverse(node => {
    if (node instanceof THREE.Mesh) for (const material of [node.material].flat()) {
      if (material.color instanceof THREE.Color) colours.set(material,material.color.clone());
      if (material instanceof THREE.ShaderMaterial && material.uniforms["light"]) uniforms.add(material.uniforms["light"]);
    }
  });
  return light => {
    for (const [surface,colour] of colours) surface.color.copy(colour).multiplyScalar(light);
    for (const uniform of uniforms) uniform.value = light;
  };
}

/** What a blow has to end within to have landed on a figure, in its own heights: so far beside its middle, and so high over its feet. */
const ON_IT = { across: .75, low: .15, high: .9 } as const;

/** One that lies still is asked how low it reaches once in so many pictures. */
const LIES_STILL = 12;
/** How long the light behind whoever goes to strike takes to go out on the side he comes from, as he turns, and on the other again, s; and how far under his middle it lies on his way home on wheels, in his heights. */
const TRAILS = { turns: .09, low: .3 } as const;
/** How long a figure takes to turn to the lens, and back, in ms (2026-12-23, as asked: "within 150 ms"). */
const TO_THE_LENS = 130;

function actor(key: string, style: Cinema, keyed: boolean) {
  const hero = key === "hero";
  const lit = style.over === true ? LIT_OVER : { blending: THREE.AdditiveBlending };
  const model = style.makeCast(key);
  const moves = mover(model);
  const group = new THREE.Group();
  const map = glow();
  const shade = new THREE.Sprite(new THREE.SpriteMaterial({map, color:0x050712, transparent:true, depthWrite:false}));
  shade.scale.set(1.85,.22,1);
  shade.position.set(0,-.48,-(style.glows ?? .55)+.04);
  const dark = style.float === 0 ? .96 : .3;
  group.add(shade);
  const flare = (color: number) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent:true, ...lit, depthWrite:false }));
    group.add(sprite);
    return sprite;
  };
  const halo = flare(hero ? style.accent : 0x66ccff);
  halo.position.z = -(style.glows ?? .55);
  const streak = flare(hero ? style.accent : 0x91f4ff);
  halo.visible = streak.visible = style.plain !== true;
  const flash = flare(0xffdfae);
  flash.position.z = .6;
  const arc = new THREE.Mesh(new THREE.RingGeometry(.55,.565,80), new THREE.MeshBasicMaterial({color:0xffedc5, transparent:true, ...lit, depthWrite:false}));
  arc.position.z = .58;
  group.add(moves.bob, arc);
  const particles = new THREE.BufferGeometry();
  const coords = new THREE.BufferAttribute(new Float32Array(48 * 3),3);
  particles.setAttribute("position",coords);
  const sparks = new THREE.Points(particles, new THREE.PointsMaterial({map, color:style.plain ? 0xd8d6c4 : style.accent, size:18, sizeAttenuation:false, transparent:true, depthWrite:false, ...lit}));
  sparks.frustumCulled = false;
  group.add(sparks);
  const ward = model.ward ? warded(model.ward,map,lit) : null;
  if (ward) group.add(ward.root);
  const darken = dimmer(model.root);
  let lastLight = 1;
  let trail = 0, trailed = 0;
  /** Answers with how far it stands from its place, across and up. `hit`: the light of the blow on it; `bend`: how far that blow has it out of its stance; `way`: which way it goes, 1 to the right. */
  function animate(time:number, attack:number, hit:number, guard:number, alpha:number, light:number, act:Act|null, away:number, force:number, told:Told|null, bend:number, way:1|-1) {
    asked = time;
    // One on legs of its own leaves no streak of light where it goes, only where it strikes.
    if (model.gait && !told?.swing && !told?.shoots) attack = 0;
    if (light !== lastLight) {
      darken(light);
      lastLight = light;
    }
    // Its light lies where it has come from, and is out for a moment as it turns.
    const turns = trail === 0 || time <= trailed ? 2 : (time-trailed)/TRAILS.turns;
    trail += Math.max(-turns,Math.min(turns,way-trail));
    trailed = time;
    const low = told?.home ? TRAILS.low : 0;
    const [across,up] = moves.animate(time,attack,bend,act,away,told);
    if (model.trails === false) attack = 0;
    if (ward) {
      ward.draw(across,up,guard,alpha);
      guard = 0;
    }
    // Its light goes with it; its shadow stays on the ground under it, thinner the higher it is.
    halo.position.set(across,up,-(style.glows ?? .55));
    const aloft = 1 / (1 + Math.max(0,up));
    shade.position.x = across;
    shade.scale.set(1.85 * aloft,.22 * aloft,1);
    shade.material.opacity = dark * alpha;
    flash.position.set(across,up,.6);
    arc.position.set(across,up,.58);
    moves.bob.position.y = (style.float ?? .025) * Math.sin(time * (hero ? 3.6 : 2.2));
    halo.scale.setScalar(1.8 + .07 * Math.sin(time * 3));
    halo.material.opacity = (.42 + attack * .55) * alpha;
    streak.position.set(across - trail * .45,up-low,-(style.glows ?? .55)+.1);
    streak.scale.set(2.2,.35,1);
    streak.material.opacity = attack * alpha * Math.abs(trail);
    const power = Math.max(hit,guard);
    const struck = told?.struck ?? null;
    // One that answers a blow with its body is not hidden behind its light, least of all in a ripple.
    flash.material.opacity = power * (hero ? style.blow ?? 1 : struck === null ? 1 : struck.flash ? power * power : .35 * power) * (style.shines ?? 1);
    flash.scale.setScalar((1 + power) * (1 + 1.6 * force));
    arc.material.color.setHex(guard > 0 ? 0x92fffd : 0xffc254);
    arc.material.opacity = power * (style.shines ?? 1);
    arc.scale.setScalar((.55 + (1 - power) * .92) * (1 + 1.9 * force));
    sparks.visible = power > 0 || (attack > 0 && style.plain !== true);
    if (sparks.visible) {
      sparks.material.opacity = Math.max(power, attack * Math.abs(trail) ** 2) * alpha;
      for (let index = 0; index < coords.count; index++) {
        const angle = index * 2.4;
        const spread = (.24 + (1 - power) * .65) * (1 + .35 * Math.sin(index * 73)) * (1 + 1.8 * force);
        const flown = (index / coords.count + time * 2) % 1;
        coords.setXYZ(index, across + (power ? Math.cos(angle)*spread : -trail * flown * 1.2), up + (power ? Math.sin(angle)*spread : .25*Math.sin(angle+flown)-low), power ? .61 : -.2);
      }
      coords.needsUpdate = true;
    }
    return [across,up] as const;
  }
  const becomes = (next: string): boolean => model.becomes?.(next) ?? false;
  let asked = 0;
  /** How far left and right of its middle it will lie once it is down, in its own units, where it falls by itself: it is bent so for the asking, until it is drawn next. */
  function lain(): readonly [left:number,right:number]|null {
    if (!model.falls) return null;
    model.animate(asked,0,0,null,{struck:null,walked:null,felled:{ms:Number.POSITIVE_INFINITY,left:1}});
    const reach = reachOf(model.root), {position,scale} = group;
    return reach && [(reach.left-position.x)/scale.x,(reach.right-position.x)/scale.x];
  }
  const spot = new THREE.Vector3();
  /** Moves the light of the blow on it, as `animate` left that on its middle, to a point of the world. */
  function lightAt(at: THREE.Vector3|null) {
    sparks.position.set(0,0,0);
    if (at === null) return;
    group.updateMatrixWorld(true);
    spot.copy(at);
    group.worldToLocal(spot);
    sparks.position.set(spot.x-flash.position.x,spot.y-flash.position.y,0);
    for (const light of [flash,arc]) light.position.set(spot.x,spot.y,light.position.z);
  }
  const stale = (): boolean => model.stale?.() ?? false;
  if (style.clears) learn(model.root);
  // On a stage with one lamp a figure stands on the shadows of its own feet.
  shade.visible = !keyed;
  const sees = (at:Sight): void => model.sees?.(at);
  let held = 0;
  /** Turns it to the lens, or back from it, by the `ms` since it was asked last. */
  const lens = (on: boolean, ms:number): void => {
    if (held === Number(on)) return;
    held = on ? Math.min(1,held+ms/TO_THE_LENS) : Math.max(0,held-ms/TO_THE_LENS);
    model.lens?.(held);
  };
  return { group, root: model.root, halo, footing: model.footing, feet: model.feet, gait: model.gait, falls: model.falls, fallsBack: model.fallsBack, lain, rises: model.rises, get lies() { return model.lies?.() ?? 0; }, get sunk() { return model.sunk?.() ?? 0; }, reach: model.reach, tip: model.tip, lightAt, strikes: model.strikes, manned: model.manned, apart: model.apart, answers: model.answers, watchful: model.watchful, planted: model.planted, muzzle: model.muzzle, animate, lens, sees, key, becomes, stale, comes: model.comes, plays: moves.plays, body: moves.body, ground: null as number|null, laid: null as {readonly from:number; readonly under:number; looks:number}|null, stands: [0,0] as readonly [across:number,up:number], alpha: 1, aloft: 0 };
}

/** How far round the blow the arc of a Block goes and of how wide a ring it is, in the figure's heights, and how many sparks fly off it, half to each side. */
const WARD = { arc: 1.2, wide: .75, sparks: 22 } as const;

/** What is seen where Block takes a blow (`Cast.ward`): `draw` it for a figure standing `across` and `up` from its place, `power` 1 as it lands to 0. */
function warded([before,high]: NonNullable<Cast["ward"]>, map: THREE.Texture, lit: object) {
  const root = new THREE.Group();
  root.position.z = .62;
  const spot = new THREE.Sprite(new THREE.SpriteMaterial({map, color:0xf4f1e2, transparent:true, depthWrite:false, ...lit}));
  const arc = new THREE.Mesh(new THREE.RingGeometry(WARD.wide,WARD.wide+.03,40,1,-WARD.arc/2,WARD.arc), new THREE.MeshBasicMaterial({color:0xcfe6ea, transparent:true, depthWrite:false, side:THREE.DoubleSide, ...lit}));
  const lines = new THREE.BufferGeometry(), ends = new THREE.BufferAttribute(new Float32Array(WARD.sparks*6),3);
  lines.setAttribute("position",ends);
  const sparks = new THREE.LineSegments(lines, new THREE.LineBasicMaterial({color:0xffd9a0, transparent:true, depthWrite:false, ...lit}));
  sparks.frustumCulled = false;
  root.add(spot,arc,sparks);
  root.visible = false;
  function draw(across:number, up:number, power:number, alpha:number) {
    root.visible = power > 0;
    if (!root.visible) return;
    root.position.x = across + before;
    root.position.y = up + high;
    const gone = 1 - power;
    spot.scale.setScalar(.34 + .3 * gone);
    spot.material.opacity = power * power * alpha;
    arc.position.x = -WARD.wide;
    arc.scale.setScalar(1 + .12 * gone);
    arc.material.opacity = .85 * power * alpha;
    sparks.material.opacity = Math.min(1,1.6 * power) * alpha;
    for (let i = 0; i < WARD.sparks; i++) {
      // Along the board, up it and down it, and a little back at him.
      const side = i % 2 ? 1 : -1, wild = Math.sin(i*73.1), far = (.16 + .5 * Math.abs(Math.sin(i*31.7))) * Math.sqrt(gone + .02);
      const x = far * (.18 + .5 * Math.abs(wild)), y = side * far * (.9 - .3 * wild) - .35 * gone * gone, long = .05 + .07 * power;
      const l = Math.hypot(x,y) || 1;
      ends.setXYZ(2*i,x,y,0);
      ends.setXYZ(2*i+1,x + long*x/l,y + long*y/l,0);
    }
    ends.needsUpdate = true;
  }
  return { root, draw };
}

/** The light the cast stands in: a cool rim from behind, the key from over the left, and the sky's. */
export function light(scene: THREE.Scene, style: Pick<Cinema, "rim" | "key">) {
  const rim = new THREE.DirectionalLight(style.rim, 3.1);
  rim.position.set(2,4,-3);
  const key = new THREE.DirectionalLight(style.key, 2.1);
  key.position.set(-3,5,4);
  scene.add(new THREE.HemisphereLight(0xb9dfff,0x65426a,1.15),rim,key);
}

/** The lamp a fight at this place stands in. */
export const litAt = (style:Cinema, backdrop:string):Lighting|undefined => typeof style.lit === "function" ? style.lit(backdrop) : style.lit;

/** A place and those in it, drawn on a canvas of its own, or on one that outlives it (`Easel`): that one is as it was when this is gone, but for the shaders, which stay linked. */
export function world(on:HTMLCanvasElement | Easel, style:Cinema, backdrop:string, title=false) {
  const {canvas,renderer} = "renderer" in on ? on : easel(on,style);
  const sky = new THREE.Scene();
  const scenery = style.makeWorld(backdrop,title);
  sky.add(scenery.root);
  const actors = new THREE.Scene();
  const seaCamera = new THREE.PerspectiveCamera(53.13,1,.05,250);
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,.01,50);
  seaCamera.position.z = 5;
  camera.position.z = 10;
  const lamp = new THREE.PointLight(style.accent, 3, 7);
  actors.add(lamp);
  // How bright the hero has it now, where he stands and how tall, and how far into it the others are this frame (`Cinema.hisLamp`).
  let bright = 3, his = {left:0,tall:1};
  const others:{readonly left:number;readonly strikes:number}[] = [];
  const lit = title ? style.titleLit : litAt(style,backdrop);
  const keyed = lit?.stand({renderer,actors,camera});
  for (const scene of style.lightWorld ? [sky,actors] : [actors]) if (!keyed || scene !== actors) light(scene,style);
  const specks = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array(128 * 3),3);
  specks.setAttribute("position",positions);
  const motes = new THREE.Points(specks, new THREE.PointsMaterial({map:glow(),size:12,sizeAttenuation:false,transparent:true,depthWrite:false,color:style.accent,blending:THREE.AdditiveBlending}));
  motes.frustumCulled = false;
  motes.visible = style.over !== true && style.plain !== true;
  actors.add(motes);
  const shots = title ? undefined : style.makeShots?.();
  if (shots) actors.add(shots.root);
  const ahead = title ? undefined : style.makeAhead?.();
  if (ahead) {
    ahead.visible = false;
    actors.add(ahead);
  }
  const unseen = title ? undefined : rehearsal(renderer,actors,camera);
  const cast = new Map<string,ReturnType<typeof actor>>();
  // The stage is a user of whatever its figures share, so the next of a kind finds it on the graphics card.
  const shared = new Set<{ dispose(): void }>();
  let width = 0, height = 0, own: Size = [1,1];
  // The buffer at the stage's resolution for the window and the design box's scale (stage/resolution.ts), as the 2D stage
  // draws it, under the 3D stage's own caps. Regression (the join of block world's two lines, 2026-12-13): read at the
  // window's pixel ratio alone, a stage in a box scaled to 1.2 drew 1440 buffer pixels across where 1728 show
  // (gfx/input/resize.spec.ts "stretch" at 1920 by 1080).
  // The 3D caps are the function's (1.6 on desk, 1.5 on a phone, the buffer 2048 px across at most).
  // `whole`: the stage's own share of the canvas from its top, where the place goes on under its foot (game.ts `below`).
  // `wide`, `high`: how large the canvas stands on the page, or will (ahead.ts).
  let wholeNow = 1;
  function size(scale = 1, form: Form = "desk", whole = 1, [wide,high]: Size = [canvas.clientWidth,canvas.clientHeight]) {
    const ratio = stageResolution(devicePixelRatio || 1,scale,form,"three",wide,lit?.widest);
    const nextWidth = Math.max(1,Math.round(wide * ratio));
    const nextHeight = Math.max(1,Math.round(high * ratio));
    if (width === nextWidth && height === nextHeight && wholeNow === whole) return;
    own = [nextWidth,Math.max(1,Math.round(Math.round(high * whole) * ratio))];
    wholeNow = whole;
    width = nextWidth;
    height = nextHeight;
    // On a canvas that has this size already it would be taken for another, and the page would wait for the graphics card.
    if (canvas.width !== width || canvas.height !== height) renderer.setSize(width,height,false);
    seaCamera.aspect = width / (height * wholeNow);
    seaCamera.updateProjectionMatrix();
    camera.top = 2.5;
    camera.bottom = -2.5;
    camera.right = 2.5 * seaCamera.aspect;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    uncut();
  }
  /** All of the stage, and what is under its foot. */
  function uncut() {
    for (const eye of [camera,seaCamera]) if (wholeNow < 1) eye.setViewOffset(width,height*wholeNow,0,0,width,height); else if (eye.view?.enabled) eye.clearViewOffset();
  }
  // A camera that comes nearer draws who stands before it larger, and the place behind them less so.
  const BEHIND = .45;
  /**
   * Cuts the picture to a part of one `w` by `h` (game.ts `Shot`), or back to all of it; `on` its way there `from` another
   * part, 0 to 1, what of the place goes on `under` its foot, and how much less than them the place comes nearer.
   */
  function look(part: Rect | null, w:number, h:number, on = 1, under = 0, behind = BEHIND, from:Rect = {x:0,y:0,w,h:h+under}) {
    if (part === null) {
      if (camera.view?.enabled) uncut();
      return;
    }
    // Of the place, what stands behind them, in their picture's own shape, and never past its edge.
    const tall = Math.min(h + under,w * part.h / part.w,part.h + (h - part.h) * behind), wide = tall * part.w / part.h;
    const x = Math.min(w - wide,Math.max(0,part.x + (part.w - wide) / 2)), y = Math.min(h + under - tall,Math.max(0,part.y + (part.h - tall) / 2));
    const way = (was:number, cut:number) => was + (cut - was) * on;
    camera.setViewOffset(w,h,way(from.x,part.x),way(from.y,part.y),way(from.w,part.w),way(from.h,part.h));
    seaCamera.setViewOffset(w,h,way(from.x,x),way(from.y,y),way(from.w,wide),way(from.h,tall));
  }
  const seen = new Set<string>();
  /** Whether something stands here whose shaders have not been asked for. */
  let unasked = true;
  function stand(id:string, key:string) {
    const figure = actor(key,style,keyed !== undefined);
    for (const resource of resourcesOf(figure.group)) if (isShared(resource) && !shared.has(resource)) shared.add(join(resource));
    actors.add(figure.group);
    cast.set(id,figure);
    unasked = true;
    return figure;
  }
  /** The figure standing as `id`, built where there is none of that `key` yet. */
  function figureOf(id:string, key:string) {
    const figure = cast.get(id);
    if (figure !== undefined && figure.key !== key && figure.becomes(key)) figure.key = key;
    if (figure?.key === key) return figure;
    if (figure) release(figure.group);
    return stand(id,key);
  }
  /** Whether better than the figure standing as `id` is here by now (`Cast.stale`). */
  const stale = (id:string) => cast.get(id)?.stale() ?? false;
  /** Builds it anew, in its place. */
  function renew(id:string) {
    const figure = cast.get(id);
    if (!figure) return;
    release(figure.group);
    stand(id,figure.key);
  }
  /** What the figures that stand here still wait for (`Cast.comes`). */
  const coming = () => [...cast.values()].flatMap(figure => figure.comes ?? []);
  function place(id:string, key:string, left:number, up:number, scale:number, time:number, attack:number, hit:number, guard:number, alpha:number, light=1, act:Act|null=null, away=0, force=0, told:Told|null=null, bend=hit, way:1|-1=key === "hero" ? 1 : -1) {
    seen.add(id);
    const had = cast.get(id), figure = figureOf(id,key);
    if (figure !== had && act !== null && !figure.plays(act.name)) act = null;
    const group = figure.group;
    group.position.set(left,up,attack * .75);
    figure.alpha = Math.min(1,alpha);
    group.visible = alpha > .01;
    group.scale.setScalar(scale);
    const [across,rise] = figure.stands = figure.animate(time,attack,hit,guard,alpha,light,act,away,force,told,bend,way);
    // One that went to whom it strikes is drawn in front of it.
    group.position.z = Math.max(attack,Math.min(1,Math.abs(across) - .5)) * .75;
    if (key === "hero") {
      lamp.position.set(left + scale * (.36 + across), up + scale * (rise - .08), 1.25);
      lamp.intensity = bright = 2.4 + .34 * Math.sin(time * 7) + attack * 9;
      his = {left:left + scale * across,tall:scale};
    } else if (style.hisLamp && alpha > .01) others.push({left:left + scale * across,strikes:Math.max(Math.min(1,attack * 8),act?.to ? Math.min(1,act.at * 6,(1 - act.at) * 6) : 0)});
    return group;
  }
  const mouth = new THREE.Vector3();
  /** Where the gun of the figure standing as `id` has its mouth now, and where its chest is. */
  function mouthOf(id:string): readonly [x:number,y:number]|null {
    const figure = cast.get(id);
    if (!figure) return null;
    if (figure.muzzle) figure.muzzle.getWorldPosition(mouth);
    else mouth.copy(figure.group.position).add({x:-.5*figure.group.scale.x,y:.1*figure.group.scale.y,z:0});
    return [mouth.x,mouth.y];
  }
  /** The end of what the figure standing as `id` strikes with, while it swings that, else its gun's mouth; with neither it comes out of its chest, high on it for one that strikes and has no hand in this blow. */
  function handOf(id:string): readonly [x:number,y:number]|null {
    const figure = cast.get(id), end = endOf(id);
    if (end !== null) return end;
    if (figure?.muzzle) return mouthOf(id);
    const chest = chestOf(id);
    return chest !== null && figure?.strikes ? [chest[0],chest[1]+.11*figure.group.scale.y] : chest;
  }
  /** The end of what the figure standing as `id` strikes with, while it swings that and until it is back at its side; null at any other time. */
  function endOf(id:string): readonly [x:number,y:number]|null {
    const end = cast.get(id)?.tip?.(new THREE.Vector3()) ?? null;
    return end && [end.x,end.y];
  }
  function chestOf(id:string): readonly [x:number,y:number]|null {
    const figure = cast.get(id);
    if (!figure) return null;
    const {position,scale} = figure.group;
    return [position.x+figure.stands[0]*scale.x,position.y+(figure.stands[1]+.12)*scale.y];
  }
  /** The figure standing as `was` stands as `id` from here. */
  function rename(was:string, id:string) {
    const figure = cast.get(was);
    if (!figure || cast.has(id)) return;
    cast.delete(was);
    cast.set(id,figure);
  }
  /** How the figure standing as `id` goes, where it has legs of its own, else null. It is built for the asking: one who comes in is asked before he is drawn. */
  const gait = (id:string, key:string) => (cast.get(id) ?? figureOf(id,key)).gait ?? null;
  const planted = (id:string) => cast.get(id)?.planted === true;
  /** How far before its middle the blow of the figure standing as `id` ends, in the units it is built in, or null where it does not say. */
  const reach = (id:string, key:string, using:string|null, by:Swing|null, to:Aimed|null = null) => (cast.get(id) ?? figureOf(id,key)).reach?.(using,by,to) ?? null;
  /**
   * Where the blow of the figure standing as `by` ends now on the one standing as `id`, in the world: never under its
   * feet nor over its head. Null where it does not say, and where what it did reached that one from afar.
   */
  function metAt(by:string, id:string):THREE.Vector3|null {
    const end = cast.get(by)?.tip?.(new THREE.Vector3()) ?? null, struck = cast.get(id);
    if (end === null || !struck) return null;
    const {low,high} = struck.body, tall = high-low, [across,up] = struck.stands;
    struck.group.updateMatrixWorld(true);
    struck.group.worldToLocal(end);
    if (Math.abs(end.x-across) > ON_IT.across*tall) return null;
    end.y = THREE.MathUtils.clamp(end.y,up+low+ON_IT.low*tall,up+low+ON_IT.high*tall);
    return struck.group.localToWorld(end);
  }
  /** Has the light of the blow on the figure standing as `id` stand at a point of the world, or on its middle. */
  const lightAt = (id:string, at:THREE.Vector3|null) => cast.get(id)?.lightAt(at);
  /** Whether the figure standing as `id` strikes with its own body. */
  const strikes = (id:string) => cast.get(id)?.strikes ?? false;
  const manned = (id:string) => cast.get(id)?.manned ?? false;
  const apart = (id:string) => cast.get(id)?.apart?.() ?? 0;
  /** Whether it answers a blow with its own body. */
  const answers = (id:string) => cast.get(id)?.answers ?? false;
  const watches = (id:string) => cast.get(id)?.watchful ?? false;
  /** Has the figure standing as `id` look into the lens, or no more (`actor`'s `lens`). */
  function lens(id:string, on:boolean, ms:number) {
    cast.get(id)?.lens(on,ms);
  }
  let fronted = false;
  /** Draws who has gone out to strike on the page's canvas over the stage, and wipes it once nobody is out. The stage's own picture is drawn after it, so this one is never seen there. */
  function drawFront() {
    const on = style.front?.on() ?? null;
    if (on === null) return;
    const out = [...cast].filter(([id,figure]) => id !== style.front!.not && figure.group.visible && figure.group.position.z > .02);
    const paint = out.length > 0 || fronted ? on.getContext("2d") : null;
    if (paint === null) return;
    fronted = out.length > 0;
    if (!fronted) { paint.clearRect(0,0,on.width,on.height); return; }
    const wide = Math.max(1,Math.round(on.clientWidth * canvas.width / canvas.clientWidth)), high = Math.max(1,Math.round(on.clientHeight * canvas.height / canvas.clientHeight));
    if (on.width !== wide || on.height !== high) { on.width = wide; on.height = high; }
    else paint.clearRect(0,0,wide,high);
    const hidden = [motes,...[...cast.values()].filter(figure => !out.some(([,one]) => one === figure)).map(figure => figure.group)].filter(one => one.visible);
    for (const one of hidden) one.visible = false;
    keyed?.lay([...cast.values()]);
    keyed?.figures(true);
    renderer.setClearAlpha(0);
    renderer.clear();
    drawFaint(renderer,actors,camera,out.filter(([,figure]) => figure.alpha < 1).map(([,{group,root,alpha}]) => ({group,body:root,alpha})));
    paint.drawImage(canvas,0,0,wide,high);
    renderer.setClearAlpha(1);
    keyed?.figures(false);
    for (const one of hidden) one.visible = true;
    keyed?.lay([...cast.values()]);
  }
  /** Asks for the shaders of whatever stands here and has none yet: the graphics card links them, and nothing waits for it (`linked`). */
  function ask() {
    if (!unasked) return;
    unasked = false;
    keyed?.lay([...cast.values()]);
    askAll(renderer,[sky,seaCamera]);
    keyed?.figures(true);
    askAll(renderer,[actors,camera]);
    unseen?.cast();
    keyed?.figures(false);
  }
  /** Draws one thing of those that are not seen yet, over the picture there is. */
  function rehearse() {
    keyed?.figures(true);
    unseen?.next();
    keyed?.figures(false);
  }
  let shaken = false;
  /** Draws the picture. `jolt`: how far it is pushed in for a blow, 0 to 1; `quake`: how far it is out of its place, right and down, as shares of its width and height; `along`: how far to the right it is seen from, in the actors' units. */
  function draw(time:number, jolt=0, quake:readonly [right:number,down:number]=[0,0], mood?:Readonly<Record<string,number>>, says?:StageScene["scenery"], along=0) {
    camera.position.x = along;
    seaCamera.position.x = along * (seaCamera.position.z-(style.ground ?? 0))/seaCamera.position.z;
    if (shaken || quake[0] !== 0 || quake[1] !== 0) {
      shaken = quake[0] !== 0 || quake[1] !== 0;
      for (const eye of [seaCamera,camera]) {
        if (shaken) eye.setViewOffset(width,height*wholeNow,-quake[0]*width,-quake[1]*height*wholeNow,width,height);
        eye.updateProjectionMatrix();
      }
      if (!shaken) uncut();
    }
    const zoom = 1 + .045 * jolt;
    if (camera.zoom !== zoom) {
      camera.zoom = seaCamera.zoom = zoom;
      camera.updateProjectionMatrix();
      seaCamera.updateProjectionMatrix();
    }
    for (const [id,figure] of cast) if (!seen.has(id)) {
      release(figure.group);
      cast.delete(id);
    }
    seen.clear();
    if (style.hisLamp) {
      // All of it is on him alone from a height and a half of his to the next one, and none as that one stands in it.
      const taken = Math.max(0,...others.map(({left,strikes}) => Math.max(strikes,1 - THREE.MathUtils.smoothstep(Math.abs(left - his.left),.8 * his.tall,1.5 * his.tall))));
      lamp.intensity = bright * (1 - taken);
      others.length = 0;
    }
    if (scenery.root.visible) scenery.animate(time,mood,says);
    if (motes.visible) for (let index = 0; index < positions.count; index++) {
      const phase = index * 33.113;
      positions.setXYZ(index, Math.sin(phase) * camera.right + .17*Math.sin(phase+time), ((index*.613 + time*(.05+index%5*.016))%5)-2.5, Math.cos(phase)*2);
    }
    positions.needsUpdate = true;
    const figures = [...cast.values()], faint = figures.filter(figure => figure.group.visible && figure.alpha < 1).map(({group,root,alpha}) => ({group,body:root,alpha}));
    if (keyed) for (const {halo} of figures) halo.material.opacity *= keyed.glow;
    keyed?.lay(figures);
    ask();
    // Before the lamp's shadows are asked for: whoever is drawn alone here would stand alone in them.
    rehearse();
    keyed?.shadows(faint.length > 0 || style.front != null);
    drawFront();
    renderer.clear();
    renderer.render(sky,seaCamera);
    renderer.clearDepth();
    keyed?.figures(true);
    drawFaint(renderer,actors,camera,faint);
    keyed?.figures(false);
    holdShaders(renderer);
  }
  /** When the figure standing as `id` knocks on the ground as it goes down, where it falls by itself, else null; `back`: where it will be up again from it. */
  const falls = (id:string,back=false) => { const one = cast.get(id); return ((back ? one?.fallsBack : undefined) ?? one?.falls)?.knocks ?? null; };
  /** Whether the figure standing as `id` goes over from where its feet are, and is not thrown by the blow that fells it. */
  const stays = (id:string) => cast.get(id)?.falls?.stays === true;
  const deep = (id:string) => cast.get(id)?.falls?.deep === true;
  const lain = (id:string) => cast.get(id)?.lain() ?? null;
  const rises = (id:string) => cast.get(id)?.rises ?? null;
  /** Has the figure standing as `id` this far off the floor, in the stage's units: its shadows stay on it. */
  function lifted(id:string, up:number) {
    const figure = cast.get(id);
    if (figure) { figure.aloft = up; figure.ground = null; }
  }
  /** Lays the figure standing as `id` on the ground, all of it over `line`, `by` of the way (ground.ts): its shadow lies there too. `still`: it has come to lie, and is looked at only now and then. */
  function lies(id:string, line:number, by:number, still:boolean) {
    const figure = cast.get(id);
    if (!figure) return;
    const {laid,group} = figure, from = group.position.y-line;
    if (still && laid !== null && laid.looks > 0 && Math.abs(laid.from-from) < .001) { group.position.y += laid.under*by; laid.looks--; }
    else figure.laid = {from,under:lay(group,line,by),looks:LIES_STILL};
    figure.ground = line;
  }
  /** Whether the figure standing as `id` has a move by this name. */
  const plays = (id:string, name:string) => cast.get(id)?.plays(name) ?? false;
  const built = (id:string) => cast.has(id);
  /** Tells the figure standing as `id` what it sees (sight.ts). */
  const sees = (id:string, at:Sight) => cast.get(id)?.sees(at);
  /** How far the figure standing as `id` was drawn from its place, across and up in its own units. */
  const stands = (id:string) => cast.get(id)?.stands ?? [0,0] as const;
  /** The lowest and the highest point of the figure standing as `id`, in its own units, its place's middle 0. */
  const body = (id:string) => cast.get(id)?.body ?? {low:-.5,high:.5};
  /** How bright the motes are, 0 to 1. */
  const dust = (light:number) => { motes.material.opacity = light; };
  return {size,/** The canvas's size with nothing under the stage's foot. */ own: () => own,look,lens,sees,place,rename,plays,gait,planted,falls,stays,deep,lain,rises,strikes,manned,apart,answers,watches,reach,metAt,lightAt,lifted,lies,built,stale,renew,coming,stands,body,draw,dust,camera,shots,mouthOf,handOf,endOf,chestOf,stand,ask,
    linked: () => linked(renderer),
    /** Whether something stands here that has yet to be drawn once where nobody sees it (rehearsal.ts). */
    rehearses: () => unseen?.waits() ?? false, rehearse,
    /** Where the figures stand, for one a game builds, moves and takes away itself. */
    actors, destroy() {
    release(actors);
    release(sky);
    for (const resource of shared) if (leave(resource)) resource.dispose();
    keyed?.destroy();
    if (on !== canvas) return;
    renderer.dispose();
    // Off the page it would keep its picture until the browser clears up, and on a phone that is much (measured 2026-12-23).
    canvas.width = canvas.height = 1;
  }};
}

export { unavailable };

/** How long he takes from the breath his picture stood at to his own, in seconds. */
const SETTLES = 1.4;
/** How much larger than itself `el` stands now, and from what height of `canvas` it grows, a share of it from its top. */
function swollen(el:HTMLElement, canvas:HTMLElement): {by:number; from:number} {
  const {transform,transformOrigin} = getComputedStyle(el), y = Number.parseFloat(transformOrigin.split(" ")[1] ?? "");
  const by = transform === "none" ? 0 : new DOMMatrix(transform).a-1, tall = canvas.clientHeight;
  return tall > 0 && Number.isFinite(y) ? {by,from:y/tall} : {by:0,from:0};
}

export function makeTitle(style:Cinema) {
  /** `onHeard`: the blow of its own move as it is pressed (`titleSees`), and each knock on the lens, as they land. */
  return function CinemaTitle({ still, onHeard }: {still:boolean; onHeard?:(what:"blow" | "knock") => void}) {
  const surface = useRef<HTMLCanvasElement>(null);
  // The box the title is drawn in, for its resolution, as the fight's stage reads it. Regression (the YARD kit,
  // 2026-12-19): the title drew at scale 1 in any box, so a phone's capped ratio and a scaled box's were never its.
  const box = useDesignBox();
  const fit = useRef({ scale: 1, form: "desk" as Form });
  fit.current = { scale: box?.scale ?? 1, form: box?.form ?? "desk" };
  const redraw = useRef<() => void>(() => {});
  const heard = useRef(onHeard);
  heard.current = onHeard;
  useLayoutEffect(() => {
    const canvas = surface.current;
    if (!canvas || unavailable()) return;
    let frame = 0;
    let scene:ReturnType<typeof world>;
    try { scene = world(canvas,style,"title",true); } catch (error) { stageThrew(error); return; }
    const sees = still ? undefined : style.titleSees;
    const across = () => {
      const {right,top} = scene.camera;
      return style.titleAcross !== undefined && right > top ? 2*top*style.titleAcross : right*(style.titleX ?? .49);
    };
    const up = style.titleY ?? .02, tall = style.titleHeight ?? 2.55;
    /** A point of the window from his own middle, in his heights. */
    const fromHim = (x:number,y:number) => {
      const box = canvas.getBoundingClientRect();
      return {
        x:(((x-box.left)/Math.max(1,box.width)*2-1)*scene.camera.right-across())/tall,
        y:((1-(y-box.top)/Math.max(1,box.height)*2)*scene.camera.top-up)/tall,
      };
    };
    let pressed:number | null = null;
    const eye = lookout(lived(performance.now()));
    const leave = sees === undefined ? undefined : watchSomebody({
      comes: () => eye.comes(lived(performance.now())),
      stirs: () => eye.stirs(lived(performance.now())),
      press: (x,y,on) => {
        // Only where nothing of the page is under it: what the picture lies in, and no control, card or window over it.
        if (pressed !== null || !on.contains(canvas)) return;
        const at = fromHim(x,y);
        if (Math.hypot(at.x/.5,at.y/.52) <= 1) pressed = lived(performance.now());
      },
    });
    let drawn = 0, points = 0, free = 1, blown = false, knock = 0, knocks = false, wheel = {x:0,y:0};
    // Its time begins with its first picture, which is the still one, so what lies under it (a game's picture of its title)
    // goes on in it and nothing jumps. The first picture takes long to draw, so the time runs from the frame after it.
    let opened:number | null = null;
    // The picture under it may breathe (`data-breathes`): it stops as the first picture is drawn, which has him as large as he is there, and he goes on from that.
    const under = still ? null : document.querySelector<HTMLElement>("[data-breathes]");
    for (const a of under?.getAnimations() ?? []) a.pause();
    const swells = under === null ? {by:0,from:0} : swollen(under,canvas);
    /** Draws it as it is at `ms`, on the page's clock. */
    const draw = (ms:number) => {
      scene.size(fit.current.scale, fit.current.form);
      const open = opened === null ? 0 : Math.max(0,ms-opened), time = still ? 0 : open/1000;
      let act:Act | null = null, close = {near:0,knock:0};
      if (sees !== undefined) {
        const on = document.querySelector(`:is(${sees.wheel}):is(:hover,:focus-visible)`)?.getBoundingClientRect();
        if (on !== undefined) wheel = fromHim(on.x+on.width/2,on.y+on.height/2);
        const by = Math.min(100,Math.max(0,ms-drawn))/LENS.hand;
        points = Math.min(1,Math.max(0,points+(on === undefined ? -by : by)));
        const since = eye.since(ms,free === 1 && pressed === null), comes = atLens(since);
        // While he shows the wheel or plays his own move he does not come up to the lens, and goes back if he was there.
        free = Math.min(1,Math.max(0,free+(on === undefined && pressed === null ? by : -by)));
        close = {near:comes.near*free,knock:comes.knock*free};
        // With his hand out at the wheel he looks at whom he shows it to.
        const lens = Math.max(points,close.near,intoLens(since));
        scene.sees("hero",{lens,away:(1-lens)*ownBusiness(open),taps:close.near+close.knock,points,...wheel});
        if (pressed !== null && ms-pressed >= sees.ms) pressed = null;
        if (pressed === null) blown = false;
        else if (!blown && ms-pressed >= sees.ms/2) { blown = true; heard.current?.("blow"); }
        // On the glass where it is at its nearest.
        if (close.knock > knock) knocks = true;
        else if (knocks) { knocks = false; heard.current?.("knock"); }
        knock = close.knock;
        if (pressed !== null) act = {name:sees.press,began:pressed,at:Math.max(0,ms-pressed)/sees.ms,to:null,blows:{landed:0,of:0,next:0}};
      }
      drawn = ms;
      const swell = swells.by*(1-Math.min(1,time/SETTLES))**2, foot = (1-2*swells.from)*scene.camera.top;
      const hero = scene.place("hero","hero",across(),up+(up-foot)*swell-.1*tall*close.near,tall*(1+swell)*(1+TAPS.near*close.near),time,0,0,0,1,1,act);
      // The motes lie by the window's width, so a picture of the title has none, and they come out over it.
      if (style.titleAcross !== undefined) scene.dust(Math.min(1,time/1.5));
      hero.rotation.y = (style.turn ?? -.52) + Math.sin(time*.6)*.09;
      scene.draw(time,.35*close.knock);
    };
    let previous = lived(performance.now());
    function tick(at:number) {
      const ms = lived(at);
      // Nobody can have touched him before he stood there: a slow machine is seconds at its first picture.
      if (opened === null) { opened = ms; eye.stirs(ms); }
      if (ms - previous >= 32) { draw(ms); previous = ms; }
      frame = requestAnimationFrame(tick);
    }
    draw(previous);
    if (!still) frame = requestAnimationFrame(tick);
    redraw.current = () => draw(previous);
    // A still one is drawn once, so nothing else would draw it again.
    const graphics = graphicsOf(canvas,{now:() => performance.now()},redraw.current);
    const resize = new ResizeObserver(() => draw(previous));
    resize.observe(canvas);
    return () => { cancelAnimationFrame(frame); leave?.(); graphics.stop(); resize.disconnect(); redraw.current = () => {}; scene.destroy(); for (const a of under?.getAnimations() ?? []) a.play(); };
  },[still]);
  // A new scale or form leaves the canvas's own size as it was, so no resize is seen: drawn again at its resolution.
  useLayoutEffect(() => { redraw.current(); },[fit.current.scale,fit.current.form]);
  return <canvas ref={surface} aria-hidden="true" data-cinema="title" style={{position:"absolute",inset:0,pointerEvents:"none",width:"100%",height:"100%",display:"block"}} />;
}

}
