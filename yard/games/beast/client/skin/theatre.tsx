import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore, type ComponentProps } from "react";
import { Color, DirectionalLight, Group, HemisphereLight, type Light, type Matrix4, type Object3D } from "three";
import { makeTitle } from "../../../../packages/shell/src/cinema/scene.tsx";
import { makeStage } from "../../../../packages/shell/src/cinema/stage.tsx";
import { makeStills } from "../../../../packages/shell/src/cinema/still.ts";
import type { Act, Told } from "../../../../packages/shell/src/stage/director.ts";
import { castKind, figureOf, makeCast, makeFallen } from "./cast.ts";
import { frontNow } from "./front.ts";
import { casting } from "./prisoners.ts";
import { BURNING, HUGE_HAND, HUGE_ONE, PORTER, SIDE_DOOR, SMUDGE } from "./names.ts";
import { RUTH_FIGURE } from "../shape.tsx";
import { hatchIs, thereNow } from "./whole-now.ts";
import { type Chains2317, chainsAre, chainsNow } from "./chains-now.ts";
import { type Fire457, fireIs } from "./fire-now.ts";
import { makeFist, makeGiant } from "./scp_2317.ts";
import { makeFire } from "./scp_457.ts";
import { makeFireThrown } from "./fire-throw.ts";
import type { Rect, StageApi, StageProps, StageScene } from "../../../../packages/shell/src/game.ts";
import { BACK, ROOM, type Body, type Room } from "./places.ts";
import { figureReach } from "../art.tsx";
import { eachFly } from "./flies.ts";
import { afraid } from "./fear.ts";
import { BURSTS, unstanced } from "./foe-acts.ts";
import { quiet } from "../../../../packages/shell/src/art/coming.ts";
import { REARS, REARS_MS, SITS, actNamed, type Won } from "./acts.ts";
import { Field } from "./field.tsx";
import { LastLights } from "./last-lights.tsx";
import { inItsTime } from "./own-time.ts";
import { GIVES, withPrize } from "./prize-box.ts";
import { makeWorld } from "./world.ts";
import { onFilm } from "./film.ts";
import { STOCK } from "./stock.ts";
import { lampsOf } from "./brush.ts";
import { DUSK_OVER, duskBehind, floorUnder } from "./ground.ts";
import { wantBody } from "./body/files.ts";
import { bodyNow, hasBody, onBody, type Heeds } from "./body/man.ts";
import { aimed, startled, startles, winks, type Place as Spotted } from "./body/aims.ts";
import { looksRound, type Seen } from "./body/heeds.ts";
import { LANDS_HARD, hopAt, thuds } from "./thud.ts";
import { hasActed } from "./aped.ts";
import { foesAhead } from "./body/foe-files.ts";
import { filmedIn } from "./body/film-files.ts";
import { foeOf, type FoeId } from "./body/foes.ts";
import { isPhotographed } from "./photo-files.ts";

// One module holds all that is drawn in 3D (site.tsx): the stage, the small pictures and the cards' pictures.
export { shots } from "./stills.ts";
export { livesOn, trophies } from "./trophies.ts";
/** Has the bodies of these figures fetched, by their art's keys, the next first; who is photographed has none on the stage (photo-files.ts). */
export const foesSoon = (arts: readonly string[]): void => foesAhead([...new Set(arts.map((art) => foeOf(castKind(art) ?? "")).filter((id): id is FoeId => id !== null && !isPhotographed(id)))]);
export { Corridor } from "./corridor.tsx";
export { TapeGround } from "./tape-ground.tsx";

// Only the fallen are laid out on the floor instead of built as standing figures.
export const cast = (key: string, small = false) => {
  const figure = figureOf(key);
  const built = figure === "fallen" ? makeFallen(key) : makeCast(key, false, false, false, small);
  if (castKind(key) !== "hero") onFilm(built.root, STOCK.figure);
  if (key === PORTER) built.root.position.z = PORTER_AHEAD;
  // It stands before whoever waits behind it.
  if (unstanced(key)[0] === SIDE_DOOR) built.root.position.z = 1;
  return built;
};

/** How far toward the camera the Porter stands, in his heights. */
const PORTER_AHEAD = 1;

/** Where he stands on the title, right of its middle, in heights of it: title-hall.jpg has him there too. */
const TITLE_ACROSS = .389;

/** The light he is seen in: cool from behind him, warm from the front. */
export const LAMPS = { rim: 0x84ffff, key: 0xffdcc8 } as const;

const show = {
  makeWorld, makeCast: (key: string) => cast(key), ...LAMPS, accent: 0xff526c, hisLamp: true as const,
  // The floor goes on under the hand by itself (fight.tsx `FloorOn`), and white sneakers stay white down to their soles.
  dusk: DUSK_OVER,
  // He goes about behind the row (places.ts), where his own red glow lay over him: his hoodie went pale in every blow (2026-12-24).
  glows: 1.7 - BACK, plain: true as const,
  titleHeight: 2.75, titleX: .42, titleAcross: TITLE_ACROSS, titleY: -.18, turn: -.32, float: 0, blow: .4,
  titleSees: { wheel: "[data-wheel]", press: REARS, ms: REARS_MS },
};

/** How much of his rig's size the Beast is drawn at in a fight, and how far in from where he stands, in his heights; `struck`: how much further in as a blow leans him back, or it would lean his head out of the window. */
export const IN_A_FIGHT = { size: 0.93, right: 0.165, struck: 0.1 };

/**
 * The Beast as a fight draws him: a little smaller, further in, and his raised hand by his head. Regression (seen on the
 * pages, 2026-12-22): a rig stands centred on its whole width, and his is half as wide again as he is tall, so in every
 * fight the hand he waves with was cut off by the window's left edge.
 */
export function inFight(key: string) {
  if (key === BURNING) return makeFire(key);
  if (key === HUGE_HAND) return makeFist(key);
  if (key === HUGE_ONE) return makeGiant(key, chainsNow);
  if (key !== "hero") {
    const one = cast(key);
    // A limb of SCP-3125 goes up to the rest of it from where it stands on this stage (big/limb.ts); in a small picture it goes out of that.
    one.root.userData["hangs"] = true;
    return notThere(hops(inItsTime(withPrize(key, one, () => heroTall, () => giving)), key), key);
  }
  const { root: him, animate, plays, fears, wins, watches, heeds, stale, comes, planted, lit, shoes } = makeCast(key, true);
  him.scale.setScalar(IN_A_FIGHT.size);
  him.position.set(IN_A_FIGHT.right, (IN_A_FIGHT.size - 1) / 2, 0);
  const root = new Group(), { size, right } = IN_A_FIGHT, ground = shoes === undefined ? null : floorUnder(-0.5);
  root.add(him);
  if (ground !== null) root.add(ground.root);
  const mine = (across: number): number => (across - right) / size;
  let landed: number | null = null;
  return {
    root,
    ...(plays === undefined ? {} : { plays }),
    ...(stale === undefined ? {} : { stale }),
    ...(comes === undefined ? {} : { comes }),
    ...(planted === undefined ? {} : { planted }),
    // His acts are worked out in his own heights from where he stands, so what the stage says is put into those, and back.
    animate: (time: number, attack: number, hit: number, act: Act | null = null, told: Told | null = null, stands: Room = room): readonly [number, number] => {
      const to = act?.to ?? null;
      giving = act?.name === GIVES ? act.at : null;
      const his = act === null || to === null ? act : { ...act, to: { ...to, across: mine(to.across), up: (to.up - (size - 1) / 2) / size, tall: to.tall / size } };
      fears?.(afraid());
      wins?.(won);
      watches?.(gaze);
      heeds?.(time === 0 ? NOBODY : told_(stands, mine, size));
      if (act !== null) hasActed(act.name);
      him.position.x = right + IN_A_FIGHT.struck * hit;
      const hard = act === null ? undefined : LANDS_HARD[actNamed(act.name)?.motion ?? "wave"];
      if (hard !== undefined && time !== 0 && act!.at >= (hard.at ?? 0.5) && landed !== act!.began) {
        landed = act!.began;
        thuds(performance.now() + (hard.after ?? 0), hard.much);
      }
      standsAt = root.matrixWorld;
      litThere(root);
      const [across, up] = animate(time, attack, hit, his, told, { cage: [mine(stands.cage[0]), mine(stands.cage[1])], end: mine(stands.end), wide: stands.wide / size, others: (stands.others ?? []).map((b) => ({ ...b, from: mine(b.from), to: mine(b.to), tall: b.tall / size })) }) ?? [0, 0];
      lit?.(edge);
      if (ground !== null) {
        root.updateWorldMatrix(true, false);
        const soles = shoes!().map((at) => root.worldToLocal(at));
        ground.lies(soles.map((at) => ({ x: at.x, up: at.y + 0.5, wide: SHOE * size })), right + across * size, soles.reduce((far, at) => Math.min(far, at.z), Infinity), size);
      }
      return [across * size, up * size];
    },
  };
}

/** What his face is told, in his own heights: figures are named by the page, and the room says where they are. */
const NOBODY: Heeds = { aim: null, starts: null, winks: null };
function told_(stands: Room, mine: (across: number) => number, size: number): Heeds {
  const at = (who: string | null): Spotted | null => { const one = who === null ? undefined : (stands.others ?? []).find((b) => b.who === who); return one === undefined ? null : { across: mine((one.from + one.to) / 2), up: (one.tall / size) * 0.75 }; };
  const start = startled();
  return { aim: at(aimed()), starts: start === null ? null : { at: start.at, where: at(start.who) }, winks: winks() };
}
/** In SCP-3125's own place (../gives-way.tsx) there is nobody but him and what hangs from it. */
function notThere(built: ReturnType<typeof cast>, key: string): ReturnType<typeof cast> {
  if (LIMBS.some((x) => key.startsWith(x))) return built;
  const { root, animate } = built;
  return {
    ...built,
    animate(...at) {
      const went = animate(...at);
      // The figure with its light and its shadow, which the stage has just put where they stand.
      if (thereNow().level >= 1 && root.parent?.parent != null) root.parent.parent.visible = false;
      return went;
    },
  };
}
const LIMBS = ["enemy/beast_a3_spider", SMUDGE] as const;
/** What light there is there: that of a fog, dull and from nowhere, and a little of it back from the hand under his feet (own-place.ts). */
const THERE = { sky: [0xa9afac, 0x54483f, 1.15], key: [0xc6cbc6, 0.8, [3.4, 3, 2.2]], rim: [0xd8dde0, 1.5, [-0.5, 5, -2]] } as const;
/** The stage's lamps as they are in the room, by the stage. */
const ROOMS_LAMPS = new WeakMap<Object3D, { readonly lamps: readonly { readonly light: Light; readonly color: number; readonly ground: number; readonly much: number; readonly from: readonly number[] }[]; there: boolean }>();
function litThere(on: Object3D): void {
  let stage = on;
  while (stage.parent !== null) stage = stage.parent;
  let of = ROOMS_LAMPS.get(stage);
  const there = thereNow().level >= 1;
  if (of === undefined) {
    if (!there) return;
    const lamps = stage.children.filter((x): x is HemisphereLight | DirectionalLight => x instanceof HemisphereLight || x instanceof DirectionalLight);
    ROOMS_LAMPS.set(stage, (of = { there: false, lamps: lamps.map((light) => ({ light, color: light.color.getHex(), ground: light instanceof HemisphereLight ? light.groundColor.getHex() : 0, much: light.intensity, from: light.position.toArray() })) }));
  }
  if (of.there === there) return;
  of.there = there;
  let directed = 0;
  for (const { light, color, ground, much, from } of of.lamps) {
    const sky = light instanceof HemisphereLight, to = sky ? null : directed++ === 0 ? THERE.rim : THERE.key;
    light.color.setHex(!there ? color : to === null ? THERE.sky[0] : to[0]);
    if (sky) light.groundColor.setHex(there ? THERE.sky[1] : ground);
    light.intensity = !there ? much : to === null ? THERE.sky[2] : to[1];
    light.position.fromArray(there && to !== null ? [...to[2]] : [...from]);
  }
}
/** How wide one of his shoes is seen, in his heights. */
const SHOE = 0.21;
/** The light of the room that edges him (body/lamp.ts), by its backdrop: its lamps' own colour, no paler than a colour is, and how strong. */
const EDGE = { pale: 0.7, much: 0.85 } as const;
const edge = new Color(0);
const hsl = { h: 0, s: 0, l: 0 };
export function edgeOf(backdrop: string, into: Color): Color {
  into.set(lampsOf(backdrop)).getHSL(hsl);
  return into.setHSL(hsl.h, hsl.s, Math.min(EDGE.pale, hsl.l)).multiplyScalar(EDGE.much);
}
/** Where he stands on the stage, as he was drawn last. */
let standsAt: Matrix4 | null = null;
/** A thing near him hops as he lands: one that stands by itself, and not one in a move of its own or on its way. */
function hops(built: ReturnType<typeof cast>, key: string): ReturnType<typeof cast> {
  if (!key.startsWith("enemy/")) return built;
  const { root, animate } = built;
  let burst: number | null = null;
  return {
    ...built,
    animate(time, attack, hit, act = null, told = null, stands) {
      const went = animate(time, attack, hit, act, told, stands);
      if (act?.name === BURSTS && burst !== act.began && time !== 0) [burst] = [act.began, startles(performance.now())];
      if (time === 0 || act !== null || attack > 0 || standsAt === null || (told?.felled ?? null) !== null || (told?.walked ?? null) !== null) return went;
      const [x, his] = [root.matrixWorld.elements[12]!, standsAt.elements];
      root.position.y += hopAt(performance.now(), Math.abs(x - his[12]!) / Math.max(1e-3, Math.hypot(his[0]!, his[1]!, his[2]!)));
      return went;
    },
  };
}

const Title = makeTitle(show);
/** The title's 3D, over the picture of itself (title-hall.jpg): not before he can stand in it, for the picture has him already. */
export function Broadcast(props: ComponentProps<typeof Title>) {
  const here = useSyncExternalStore(onBody, () => !hasBody() || bodyNow() !== null);
  return here ? <Title {...props} /> : null;
}
void wantBody();
const Stage = makeStage({ ...show, makeWorld: (backdrop, title) => { const place = makeWorld(backdrop, title); place.root.add(duskBehind()); return place; }, makeCast: inFight, makeAhead: eachFly, makeShots: makeFireThrown, front: { on: frontNow, not: "hero" } });

/** The scene as the fight's table sets it (table.tsx `sceneWith`): with the open cage's place, in the stage's own rect, and its lights down while the door that wins the fight has just slammed, further down on a boss (../last-door.ts). `won`: what he does for having won, from when it is told on and behind the page of what it paid (../room-behind.tsx).
 * Regression (2026-12-23): it was a stance in his key, so the page built another Beast, of another size and place than the fight's, who then stood in every fight after it. */
export type CagedScene = StageScene & { /** The fight it is, by its case: somebody may stand there with a reason of its own (body/film-files.ts). */ readonly fight?: string; /** Which of its kind each figure is (table.tsx `nthsOf`), for those of whom there are several (prisoners.ts). */ readonly nths?: ReadonlyMap<string, number>; readonly cage?: Pick<Rect, "x" | "w">; readonly lights?: "dim" | "low"; readonly won?: Won | typeof SITS; /** What each door shut in this fight pays: after one that pays much he winks. */ readonly doors?: readonly number[]; /** His eyes stay on what stands still while he looks at it. */ readonly gaze?: true; /** How SCP-2317 stands in the open cage (skin/scp_2317.ts). */ readonly chains?: Chains2317; /** How SCP-457 stands in the Doorman's furnace (skin/scp_457.ts). */ readonly fire?: Fire457 };
/** Where the cage stands in the fight on the page, for the acts he plays at it (hero.ts): one stage is drawn at a time. */
let room: Room = ROOM;
/** How tall he is drawn on it, in the stage's own measure (five high). */
let heroTall = 2.5;
/** How far he is through his act with a prize (prize-box.ts), or null. */
let giving: number | null = null;
/** What he does on it for having won (`CagedScene.won`). */
let won: Won | typeof SITS | null = null;
/** Whether his eyes are on what stands still for it (`CagedScene.gaze`). */
let gaze = false;
/** The room round him in his heights, as the stage draws them (`rig.height * .92`, packages/shell/src/cinema/stage.tsx). */
export function roomOf(scene: CagedScene): Room {
  const hero = scene.figures.find((f) => f.id === "hero");
  if (hero === undefined || scene.cage === undefined) return ROOM;
  const far = (x: number): number => (x - hero.feet.x) / (hero.height * 0.92);
  const cage = [far(scene.cage.x), far(scene.cage.x + scene.cage.w)] as const;
  // Those in the fight and those shut in their cells: a bystander is scenery. One in the open cage is no one he goes to.
  const others = scene.figures.filter((f) => f !== hero && (f.kind === "fighter" || f.kind === "down")).map((f): Body => {
    const half = figureReach(unstanced(f.art)[0].replace(/_up$/, "")) * f.height, at = far(f.feet.x);
    return { from: far(f.feet.x - half), to: far(f.feet.x + half), tall: f.height / (hero.height * 0.92), ...(f.kind === "fighter" && at > cage[1] ? { who: f.id } : {}) };
  });
  return { cage, end: far(scene.rect.w) - 0.5, wide: scene.rect.w / (hero.height * 0.92), others };
}
export function Theatre(props: StageProps) {
  room = roomOf(props.scene);
  filmedIn((props.scene as CagedScene).fight ?? "");
  heroTall = 5 * (props.scene.figures.find((f) => f.id === "hero")?.height ?? 0) * 0.92 / props.scene.rect.h || heroTall;
  edgeOf(props.scene.backdrop, edge);
  won = (props.scene as CagedScene).won ?? null;
  gaze = (props.scene as CagedScene).gaze === true;
  if (!props.scene.figures.some((f) => f.id === RUTH_FIGURE)) hatchIs(0);
  chainsAre((props.scene as CagedScene).chains ?? null);
  fireIs((props.scene as CagedScene).fire ?? null);
  // Its D-class each with his own face and number.
  const who = useRef(casting()), scene = useMemo(() => ({ ...props.scene, figures: who.current(props.scene.figures, (props.scene as CagedScene).nths, (props.scene as CagedScene).fight) }), [props.scene]);
  // A page held for a picture of it waits for its cards' pictures as well (stills.ts).
  const { onApi } = props;
  const seen = useRef<Seen | null>(null);
  useEffect(() => { seen.current = looksRound(seen.current, props.scene as CagedScene, performance.now()); }, [props.scene]);
  const told = useCallback((api: StageApi | null) => onApi(api === null ? null : { ...api, ready: async () => { await api.ready(); await quiet(); } }), [onApi]);
  return (
    <>
      <Stage {...props} scene={scene} onApi={told} />
      <Field {...props} />
      <LastLights {...props} />
    </>
  );
}
/** Each figure as a small picture: the Site's book's pages, a past video's catch, the boss's page on the plan. */
export const stills = makeStills({ ...show, makeCast: (key) => cast(key, true) });
