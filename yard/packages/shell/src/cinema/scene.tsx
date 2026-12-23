import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { useDesignBox } from "../app/box.ts";
import type { Form } from "../layout/screens.ts";
import type { Act, Gait, Knock, Told } from "../stage/director.ts";
import { stageResolution } from "../stage/resolution.ts";
import { unavailable } from "./available.ts";
import { drawFaint } from "./faint.ts";
import type { Footing, Lighting } from "./keyed.ts";
import { isShared, join, leave } from "./shared.ts";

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
   * blow it took last and the way it is on, for one whose look answers with its own body (game.ts `HitLook` "own"), or null.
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
  /** How it stands, for a stage with a shadow under each foot (keyed.ts); measured where it does not say. */
  readonly footing?:Footing;
  /** It goes on legs of its own: the shell leaves out its bob and its lean on the way, and tells it of its strides and its blow (`Told`). */
  readonly gait?:Gait;
  /** It goes down by itself: the shell leaves out its topple and tells it since when it falls (`Told.felled`). */
  readonly falls?:{ readonly knocks:readonly Knock[] };
  /** How far it lies over by that now, 0 to 1, below 0 to the left. */
  lies?():number;
}

/** One shot this frame, in the units the cast stands in: the stage five high, right and up from its middle. */
export interface Shot {
  /** Who shoots (its art key) and how tall it is drawn. */
  readonly art:string;
  readonly tall:number;
  /** The gun's mouth as it left, and whom it is for, at the chest; null with nobody there. */
  readonly from:readonly [x:number,y:number];
  readonly to:readonly [x:number,y:number]|null;
  /** How long ago it left, how long it is on its way, and how long all of it is to be seen, ms. */
  readonly ms:number;
  readonly flight:number;
  readonly lasts:number;
}
/** How a game's shots are drawn: what leaves the gun, what hangs before it, and what is on its way (game.ts Beat "attack" `flies`). */
export interface Shots { readonly root:THREE.Object3D; draw(shots:readonly Shot[]):void }

export interface Cinema {
  /** `mood`: how the fight stands (game.ts `StageScene.mood`), for a place that shows it. */
  makeWorld(backdrop:string,title:boolean): {root:THREE.Object3D; animate(time:number,mood?:Readonly<Record<string,number>>):void};
  /** The shots of its figures. Absent: a shot is the lunge and the blow's light alone. */
  makeShots?():Shots;
  /** Whoever strikes goes before the row, and whoever is on his way home or to his place goes behind it, a little smaller and darker, so none goes through another. */
  clears?:boolean;
  makeCast(key:string): Cast;
  rim:number;
  key:number;
  accent:number;
  lightWorld?:boolean;
  /** Drawn on nothing, for a stage that lays the cast over a picture of its own: no backdrop, no motes, and a glow lights what is under it. */
  over?:boolean;
  titleX?:number;
  titleY?:number;
  titleHeight?:number;
  turn?:number;
  float?:number;
  /** How bright a blow's light is on the hero, 1 when not given: a hero who is much of the picture is lost in a whole one. */
  blow?:number;
  /** One strong lamp and what goes with it (keyed.ts `keyed`), in place of the shell's own three lamps; never on the title. */
  lit?:Lighting;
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
  const image = document.createElement("canvas");
  image.width = image.height = 128;
  const ctx = image.getContext("2d")!;
  const gradient = ctx.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,"white");
  gradient.addColorStop(.14,"#ffffff88");
  gradient.addColorStop(.52,"#ffffff23");
  gradient.addColorStop(1,"#ffffff00");
  ctx.fillStyle = gradient;
  ctx.fillRect(0,0,128,128);
  return new THREE.CanvasTexture(image);
}

/** Light added over a picture the canvas stands on: the alpha is left alone, so what is under it is lit, not covered. */
export const LIT_OVER = { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } as const;

/** A figure this near its place (in its heights) is in it. */
const NEAR = .02;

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
    if ((act?.began ?? null) !== began) {
      began = act?.began ?? null;
      left.across = drawn.across - across;
      left.up = drawn.up - up;
      left.turn.copy(drawn.turn);
      left.size.copy(drawn.size);
      // Part of the way home already, where the next move began on the way.
      left.from = away <= was ? was : 1;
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
  const box = new THREE.Box3().setFromObject(root);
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

function actor(key: string, style: Cinema, keyed: boolean) {
  const hero = key === "hero";
  const lit = style.over === true ? LIT_OVER : { blending: THREE.AdditiveBlending };
  const model = style.makeCast(key);
  const moves = mover(model);
  const group = new THREE.Group();
  const map = glow();
  const shade = new THREE.Sprite(new THREE.SpriteMaterial({map, color:0x050712, transparent:true, depthWrite:false}));
  shade.scale.set(1.85,.22,1);
  shade.position.set(0,-.48,-.51);
  const dark = style.float === 0 ? .96 : .3;
  group.add(shade);
  const flare = (color: number) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent:true, ...lit, depthWrite:false }));
    group.add(sprite);
    return sprite;
  };
  const halo = flare(hero ? style.accent : 0x66ccff);
  halo.position.z = -.55;
  const streak = flare(hero ? style.accent : 0x91f4ff);
  const flash = flare(0xffdfae);
  flash.position.z = .6;
  const arc = new THREE.Mesh(new THREE.RingGeometry(.55,.565,80), new THREE.MeshBasicMaterial({color:0xffedc5, transparent:true, ...lit, depthWrite:false}));
  arc.position.z = .58;
  group.add(moves.bob, arc);
  const particles = new THREE.BufferGeometry();
  const coords = new THREE.BufferAttribute(new Float32Array(48 * 3),3);
  particles.setAttribute("position",coords);
  const sparks = new THREE.Points(particles, new THREE.PointsMaterial({map, color:style.accent, size:18, sizeAttenuation:false, transparent:true, depthWrite:false, ...lit}));
  sparks.frustumCulled = false;
  group.add(sparks);
  const darken = dimmer(model.root);
  let lastLight = 1;
  /** Answers with how far it stands from its place, across and up. `hit`: the light of the blow on it; `bend`: how far that blow has it out of its stance. */
  function animate(time:number, attack:number, hit:number, guard:number, alpha:number, light:number, act:Act|null, away:number, force:number, told:Told|null, bend:number) {
    // One on legs of its own leaves no streak of light where it goes, only where it strikes.
    if (model.gait && !told?.swing) attack = 0;
    if (light !== lastLight) {
      darken(light);
      lastLight = light;
    }
    const direction = hero ? 1 : -1;
    const [across,up] = moves.animate(time,attack,bend,act,away,told);
    // Its light goes with it; its shadow stays on the ground under it, thinner the higher it is.
    halo.position.set(across,up,-.55);
    const aloft = 1 / (1 + Math.max(0,up));
    shade.position.x = across;
    shade.scale.set(1.85 * aloft,.22 * aloft,1);
    shade.material.opacity = dark * alpha;
    flash.position.set(across,up,.6);
    arc.position.set(across,up,.58);
    moves.bob.position.y = (style.float ?? .025) * Math.sin(time * (hero ? 3.6 : 2.2));
    halo.scale.setScalar(1.8 + .07 * Math.sin(time * 3));
    halo.material.opacity = (.42 + attack * .55) * alpha;
    streak.position.set(across - direction * .45,up,-.45);
    streak.scale.set(2.2,.35,1);
    streak.material.opacity = attack * alpha;
    const power = Math.max(hit,guard);
    const struck = told?.struck ?? null;
    // One that answers a blow with its body is not hidden behind its light, least of all in a ripple.
    flash.material.opacity = power * (hero ? style.blow ?? 1 : struck === null ? 1 : struck.flash ? power * power : .35 * power);
    flash.scale.setScalar((1 + power) * (1 + 1.6 * force));
    arc.material.color.setHex(guard > 0 ? 0x92fffd : 0xffc254);
    arc.material.opacity = power;
    arc.scale.setScalar((.55 + (1 - power) * .92) * (1 + 1.9 * force));
    sparks.visible = power > 0 || attack > 0;
    if (sparks.visible) {
      sparks.material.opacity = Math.max(power, attack) * alpha;
      for (let index = 0; index < coords.count; index++) {
        const angle = index * 2.4;
        const spread = (.24 + (1 - power) * .65) * (1 + .35 * Math.sin(index * 73)) * (1 + 1.8 * force);
        const trail = (index / coords.count + time * 2) % 1;
        coords.setXYZ(index, across + (power ? Math.cos(angle)*spread : -direction * trail * 1.2), up + (power ? Math.sin(angle)*spread : .25*Math.sin(angle+trail)), power ? .61 : -.2);
      }
      coords.needsUpdate = true;
    }
    return [across,up] as const;
  }
  const becomes = (next: string): boolean => model.becomes?.(next) ?? false;
  // On a stage with one lamp a figure stands on the shadows of its own feet.
  shade.visible = !keyed;
  return { group, root: model.root, halo, footing: model.footing, gait: model.gait, falls: model.falls, get lies() { return model.lies?.() ?? 0; }, muzzle: model.muzzle, animate, key, becomes, plays: moves.plays, body: moves.body, stands: [0,0] as readonly [across:number,up:number], alpha: 1, aloft: 0 };
}

/** The light the cast stands in: a cool rim from behind, the key from over the left, and the sky's. */
export function light(scene: THREE.Scene, style: Pick<Cinema, "rim" | "key">) {
  const rim = new THREE.DirectionalLight(style.rim, 3.1);
  rim.position.set(2,4,-3);
  const key = new THREE.DirectionalLight(style.key, 2.1);
  key.position.set(-3,5,4);
  scene.add(new THREE.HemisphereLight(0xb9dfff,0x65426a,1.15),rim,key);
}

export function world(canvas:HTMLCanvasElement, style:Cinema, backdrop:string, title=false) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:style.over === true, powerPreference:"high-performance"});
  renderer.autoClear = false;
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
  const lit = title ? undefined : style.lit;
  const keyed = lit?.stand({renderer,actors,camera});
  for (const scene of style.lightWorld ? [sky,actors] : [actors]) if (!keyed || scene !== actors) light(scene,style);
  const dust = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array(128 * 3),3);
  dust.setAttribute("position",positions);
  const motes = new THREE.Points(dust, new THREE.PointsMaterial({map:glow(),size:12,sizeAttenuation:false,transparent:true,depthWrite:false,color:style.accent,blending:THREE.AdditiveBlending}));
  motes.frustumCulled = false;
  motes.visible = style.over !== true;
  actors.add(motes);
  const shots = title ? undefined : style.makeShots?.();
  if (shots) actors.add(shots.root);
  const cast = new Map<string,ReturnType<typeof actor>>();
  // The stage is a user of whatever its figures share, so the next of a kind finds it on the graphics card.
  const shared = new Set<{ dispose(): void }>();
  let width = 0, height = 0, phone = false;
  // The buffer at the stage's resolution for the window and the design box's scale (stage/resolution.ts), as the 2D stage
  // draws it, under the 3D stage's own caps. Regression (the join of block world's two lines, 2026-12-13): read at the
  // window's pixel ratio alone, a stage in a box scaled to 1.2 drew 1440 buffer pixels across where 1728 show
  // (gfx/input/resize.spec.ts "stretch" at 1920 by 1080).
  // The 3D caps are the function's (1.6 on desk, 1.5 on a phone, the buffer 2048 px across at most).
  function size(scale = 1, form: Form = "desk") {
    phone = form === "phone";
    const ratio = stageResolution(devicePixelRatio || 1,scale,form,"three",canvas.clientWidth,lit?.widest);
    const nextWidth = Math.max(1,Math.round(canvas.clientWidth * ratio));
    const nextHeight = Math.max(1,Math.round(canvas.clientHeight * ratio));
    if (width === nextWidth && height === nextHeight) return;
    width = nextWidth;
    height = nextHeight;
    renderer.setSize(width,height,false);
    seaCamera.aspect = width / height;
    seaCamera.updateProjectionMatrix();
    camera.top = 2.5;
    camera.bottom = -2.5;
    camera.right = 2.5 * seaCamera.aspect;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
  }
  const seen = new Set<string>();
  function place(id:string, key:string, left:number, up:number, scale:number, time:number, attack:number, hit:number, guard:number, alpha:number, light=1, act:Act|null=null, away=0, force=0, told:Told|null=null, bend=hit) {
    seen.add(id);
    let figure = cast.get(id);
    if (figure !== undefined && figure.key !== key && figure.becomes(key)) figure.key = key;
    if (figure?.key !== key) {
      if (figure) release(figure.group);
      figure = actor(key,style,keyed !== undefined);
      for (const resource of resourcesOf(figure.group)) if (isShared(resource) && !shared.has(resource)) shared.add(join(resource));
      actors.add(figure.group);
      cast.set(id,figure);
    }
    const group = figure.group;
    group.position.set(left,up,attack * .75);
    figure.alpha = Math.min(1,alpha);
    group.visible = alpha > .01;
    group.scale.setScalar(scale);
    const [across,rise] = figure.stands = figure.animate(time,attack,hit,guard,alpha,light,act,away,force,told,bend);
    // One that went to whom it strikes is drawn in front of it.
    group.position.z = Math.max(attack,Math.min(1,Math.abs(across) - .5)) * .75;
    if (key === "hero") {
      lamp.position.set(left + scale * (.36 + across), up + scale * (rise - .08), 1.25);
      lamp.intensity = 2.4 + .34 * Math.sin(time * 7) + attack * 9;
    }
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
  let shaken = false;
  /** Draws the picture. `jolt`: how far it is pushed in for a blow, 0 to 1; `quake`: how far it is out of its place, right and down, as shares of its width and height. */
  function draw(time:number, jolt=0, quake:readonly [right:number,down:number]=[0,0], mood?:Readonly<Record<string,number>>) {
    if (shaken || quake[0] !== 0 || quake[1] !== 0) {
      shaken = quake[0] !== 0 || quake[1] !== 0;
      for (const eye of [seaCamera,camera]) {
        if (shaken) eye.setViewOffset(width,height,-quake[0]*width,-quake[1]*height,width,height);
        else eye.clearViewOffset();
        eye.updateProjectionMatrix();
      }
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
    if (scenery.root.visible) scenery.animate(time,mood);
    if (motes.visible) for (let index = 0; index < positions.count; index++) {
      const phase = index * 33.113;
      positions.setXYZ(index, Math.sin(phase) * camera.right + .17*Math.sin(phase+time), ((index*.613 + time*(.05+index%5*.016))%5)-2.5, Math.cos(phase)*2);
    }
    positions.needsUpdate = true;
    const figures = [...cast.values()], faint = figures.filter(figure => figure.group.visible && figure.alpha < 1).map(({group,root,alpha}) => ({group,body:root,alpha}));
    renderer.clear();
    keyed?.lay(figures);
    keyed?.shadows(faint.length > 0,phone);
    renderer.render(sky,seaCamera);
    renderer.clearDepth();
    keyed?.figures(true);
    drawFaint(renderer,actors,camera,faint);
    keyed?.figures(false);
  }
  /** How the figure standing as `id` goes and falls where that is its own, else null. */
  const gait = (id:string) => cast.get(id)?.gait ?? null, falls = (id:string) => cast.get(id)?.falls?.knocks ?? null;
  /** Has the figure standing as `id` this far off the floor, in the stage's units: its shadows stay on it. */
  function lifted(id:string, up:number) {
    const figure = cast.get(id);
    if (figure) figure.aloft = up;
  }
  /** Whether the figure standing as `id` has a move by this name. */
  const plays = (id:string, name:string) => cast.get(id)?.plays(name) ?? false;
  /** How far the figure standing as `id` was drawn from its place, across and up in its own units. */
  const stands = (id:string) => cast.get(id)?.stands ?? [0,0] as const;
  /** The lowest and the highest point of the figure standing as `id`, in its own units, its place's middle 0. */
  const body = (id:string) => cast.get(id)?.body ?? {low:-.5,high:.5};
  return {size,place,rename,plays,gait,falls,lifted,stands,body,draw,camera,shots,mouthOf,chestOf,
    /** Where the figures stand, for one a game builds, moves and takes away itself. */
    actors, destroy() {
    release(actors);
    release(sky);
    for (const resource of shared) if (leave(resource)) resource.dispose();
    keyed?.destroy();
    renderer.dispose();
  }};
}

export { unavailable };

export function makeTitle(style:Cinema) {
  return function CinemaTitle({ still }: {still:boolean}) {
  const surface = useRef<HTMLCanvasElement>(null);
  // The box the title is drawn in, for its resolution, as the fight's stage reads it. Regression (the YARD kit,
  // 2026-12-19): the title drew at scale 1 in any box, so a phone's capped ratio and a scaled box's were never its.
  const box = useDesignBox();
  const fit = useRef({ scale: 1, form: "desk" as Form });
  fit.current = { scale: box?.scale ?? 1, form: box?.form ?? "desk" };
  const redraw = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    const canvas = surface.current;
    if (!canvas || unavailable()) return;
    let frame = 0;
    let scene:ReturnType<typeof world>;
    try { scene = world(canvas,style,"title",true); } catch { return; }
    const draw = (ms:number) => {
      scene.size(fit.current.scale, fit.current.form);
      const time = still ? 0 : ms/1000;
      const hero = scene.place("hero","hero",scene.camera.right*(style.titleX ?? .49),style.titleY ?? .02,style.titleHeight ?? 2.55,time,0,0,0,1);
      hero.rotation.y = (style.turn ?? -.52) + Math.sin(time*.6)*.09;
      scene.draw(time);
    };
    let previous = -100;
    function tick(ms:number) {
      if (ms - previous >= 32) { draw(ms); previous = ms; }
      if (!still) frame = requestAnimationFrame(tick);
    }
    tick(0);
    redraw.current = () => draw(previous);
    const resize = new ResizeObserver(() => draw(previous));
    resize.observe(canvas);
    return () => { cancelAnimationFrame(frame); resize.disconnect(); redraw.current = () => {}; scene.destroy(); };
  },[still]);
  // A new scale or form leaves the canvas's own size as it was, so no resize is seen: drawn again at its resolution.
  useLayoutEffect(() => { redraw.current(); },[fit.current.scale,fit.current.form]);
  return <canvas ref={surface} aria-hidden="true" data-cinema="title" style={{position:"absolute",inset:0,pointerEvents:"none",width:"100%",height:"100%",display:"block"}} />;
}

}
