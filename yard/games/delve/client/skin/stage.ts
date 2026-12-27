// The fight's stage without its page: the shell's director (packages/shell/src/stage) moves the figures by the replay's
// beats, and Wren's cards are played by her own acts (actor.ts) in its stead. theatre.tsx draws it with WebGL; a tool or
// a test can draw it with any stamp.

import type { Beat, Clock, FigureId, Replayer, StageCue, StageFigure, StageProbe, StageScene, StageTable } from "../../../../packages/shell/src/game.ts";
import type { MotionLevel } from "../../../../packages/shell/src/game.ts";
import type { Rig } from "../../../../packages/shell/src/stage/director.ts";
import { StageDriver } from "../../../../packages/shell/src/stage/driver.ts";
import { RETURN_MS } from "../../../../packages/shell/src/stage/timing.ts";
import { STAMP_MS } from "../../../../packages/shell/src/stage/fx/fx.ts";
import { numbers } from "../numbers.tsx";
import { ADDER_COMES, JOB_DONE, NEARS, BOSS_FALLS, BREAKS_OFF, COLD_TO, COMES_UP, CRACKS_ON, DIGS_IN, FELLED, FIGHT_WON, LAST_BLOW, NEXT_COMES, GETS_UP, GOES_UNDER, KING_HEAVES, ROUNDS, SLEEPS, SPILLS, STONE_FROM, STOPPED, TUNNELS, WAKES_UP, WREN_FALLS, TOR_RISES, CRACKS_OPEN, gapesAfter, KING_COMES, ROW_LANDS, thrownFor, BOSS_COMES, STONE_HITS, CALLS_ANEW, DROPS_IN, GOES_DOWN, HANGS_OVER, CLOSES_UP, FALLS_AGAIN, FALLS_IN, FALLS_FOR, RUNS_OUT } from "../foe-looks.ts";
import { BELOW, IN_HOLE, RIDES, belowOf, boardOf, bossOf, holeOf, hollowOf, hourOf, lastOf, liesOf, planOf, rowOf, lowOf, overOf, ridesOf, spotsOf, toldOf, treadOf, yardOf, type BossKey } from "../plan.ts";
import { HERO, HERO_OUT, foeFigure, type Place } from "../shape.tsx";
import { INK as I, LIGHT, UNLIT, type Lighting } from "../skin.tsx";
import { Actor, type Foe, type Ground } from "./actor.ts";
import { EAR, aliveIn, seedOf, twitch } from "./alive.ts";
import { STEP } from "./lives.ts";
import type { Stamp } from "./batch.ts";
import { haulsHome } from "../blow-sounds.ts";
import { GAITS, HAULS, goesOf, type Haul } from "../gaits.ts";
import { Walks, onItsWay, type Walking } from "./walks.ts";
import { blowsOf, familyOf, figure, figureAspect, hauls, inksOf, modelOf, onFours, onTwo, plain, tallOf } from "./cast.ts";
import { BEHIND, BLOW, BOSS_BLOWS, FALLS, Foes, NEARER, OWN_MOVES, REELS, RING, STILL, TUNNEL, WOKEN, fallsBy, passes, takesBlow, type Blow, type Going } from "./foes.ts";
import { Gap } from "./gap.ts";
import { Boss, both, burst, clamp, type Hall, type Stands } from "./boss.ts";
import { ARM, ARM_BACK, ARM_OUT, BOARD_FALLS, LOOKS_OUT, arm, hole, holeAt, type HoleLook } from "./hole.ts";
import { King } from "./king.ts";
import { KingGold } from "./king-gold.ts";
import { KingHouse } from "./king-house.ts";
import { HOUSE_COMES } from "../house-moves.ts";
import { Adder } from "./adder-falls.ts";
import { Badger } from "./badger-falls.ts";
import { Mason } from "./mason.ts";
import { poseAt } from "./motions.ts";
import { bossComes, endMusic, hearFoe } from "./quiet.ts";
import { SLATE, boardAt, boardIn } from "./slate.ts";
import { Toad } from "./toad-falls.ts";
import { Tor } from "./tor.ts";
import { Geode } from "./geode-room.ts";
import { fallingAt, lastPieces, lyingAs, overAt, stillAt, type Her, type Last } from "./last.ts";
import { SUNK, drawLies, feetOf, type Lies } from "./rock.ts";
import { buried, contact, cracked, drawFigure, picture, rimOf, shadow, surface, underfoot, SHADE, type Cracked } from "./paint.ts";
import { pointed } from "./pointed.ts";
import { TRICKLE_GOES, clods, coldBreath, trickle, type Trickle, cracksOn, drawPieces, flungStone, looseOre, shines, type Clods, type Cold, type Flung, type RunsOn, type Spilt, type View } from "./pieces.ts";
import { paintGround } from "./ground.ts";
import { COMES } from "../her-times.ts";
import { groundBy, groundKey, groundLater } from "./grounds.ts";
import type { Lamps } from "./land.ts";
import { unitOf } from "./rooms.ts";
import { CONTACT, contactOn, hardOf, type Contact } from "./chips.ts";
import { SINKS, gutters, stooped } from "./hurt.ts";
import { LIES, THROUGH, fallenBody, struckBody, throwsHer, wayOf, type Fallen, type Struck } from "./struck.ts";
import { Model, cached, type Raster } from "./voxels.ts";
import { REST, wren, type Body, type Hands } from "./wren.ts";

/** Each boss's own things (boss.ts). */
const BOSSES: Readonly<Record<BossKey, () => Boss>> = { tor: () => new Tor(), adder: () => new Adder(), badger: () => new Badger(), maren: () => new Mason(), toad: () => new Toad(), geode: () => new Geode(), stowe: () => new King(), kinghouse: () => new KingHouse(), kinggold: () => new KingGold() };

/** How the page has the stage drawn: its motion setting's level, and whether idles run. */
type Showing = { readonly level: MotionLevel; readonly frozen: boolean };

/** Where Wren's own place lies in her idle picture (cast.ts), which is stood by its middle and its foot. */
const anchors = cached(6, key => {
  const k = Number(key), s = modelOf("hero", "idle").stand(true, k);
  return { x: s.x-5*k+3.5*k*.625-s.raster.w/2, up: s.y+5*k*.25+3.5*k*.5 };
});
/** The same of a foe, which stands by its model's own corner; and how wide it is. */
const footing = cached(24, name => {
  const [key, k] = name.split(":"), s = modelOf(key!, "idle").stand(false, Number(k));
  return { x: s.x-s.raster.w/2, up: s.y, wide: s.raster.w };
});

/** How far over the ground it stood on (cells) a foe's body ends its fall, as it is drawn: a round one turns about its middle. */
const lying = cached(24, name => {
  const [key, k] = name.split(":"), foot = (pose: string, body?: Blow) => modelOf(key!, pose, body).stand(false, Number(k)).y;
  return Math.max(0, Math.round(foot("idle")-foot("felled", poseAt(BLOW[fallsBy(blowsOf(key!)[0])], 1, 0, STILL))));
});

/** From the place a foe is stood by to the middle of its picture as it lies and down to the foot of that, in cells: as it is felled, or in the body its last act (`move`) leaves it in. */
const laidBy = cached(24, name => {
  const [key, k, move] = name.split(":"), a = footing(`${plain(key!)}:${k}`), s = modelOf(key!, move ? "empty" : "felled", move ? lyingAs(move) : poseAt(BLOW[fallsBy(blowsOf(key!)[0])], 1, 0, STILL)).stand(false, Number(k));
  return { x: a.x-s.x+s.raster.w/2, y: s.y-a.up };
});

/** A foe that does a thing of its own (its art key's `+`), in a pose. */
const posed = cached(24, name => {
  const [key, pose, k] = name.split(":");
  return modelOf(key!, pose!).stand(false, Number(k));
});

/** A cue with Wren struck where she stands told of Wren herself. */
const ofWren = (d: StageCue): StageCue => ({ ...d, beats: d.beats.map(b => b.beat === "hit" && b.who === HERO_OUT ? { ...b, who: HERO } : b.beat === "attack" && b.at.includes(HERO_OUT) ? { ...b, at: b.at.map(who => who === HERO_OUT ? HERO : who) } : b) });

/** How long after its beat the number or sign that it hangs over a figure is gone (ms), or null for a beat with none. */
function hangsFor(b: StageCue["beats"][number]): number | null {
  if (b.beat === "status") return b.delta > 0 ? STAMP_MS : null;
  if (b.beat !== "hit" && b.beat !== "guard" && b.beat !== "heal" || b.amount <= 0) return null;
  return numbers.stands+(b.beat === "hit" ? (b.after ?? 0)+((b.held ?? 0) > 0 ? THROUGH : 0) : 0);
}

/** Who waits at the edge sets out so long (ms) after the last of the others. */
const LAST_IN = 330;
/** One that is felled shows the blow for so long (ms) before it does what it does as it falls. */
const STRUCK = 90;
/** Cracks that have opened close again over so long (ms). */
const CLOSES = 340;
/** Those one falls to run together, and stay open so long (ms) as it goes down. */
const TOGETHER = 900;

/** What a wall's stone leaves behind it hangs so long (ms) after it has landed. */
const SCATTERS = 260;

/** A felled foe's plate and marks are gone this long (ms) after it leaves its place. */
const MARKS = 160;
/** And how much of a plain fall they take, once it has met the ground: gone before the page has lost it. */
const GOES_WITH = .3;

/** Two figures stand clear of one another this far apart, of both their pictures' widths. */
const CLEAR = .46;

/** A Hall Miner climbs down onto her course in so long (ms). */
const CLIMBS = 420;

/** The foes give way to one more in so long (ms), each drawn smaller by so many steps: a picture is kept for each. */
const GIVES_WAY = { ms: 200, steps: 4 } as const;
/** The room's lamps flare once as a fight is won (2026-12-23, as asked: "The lamps flare"): how far they throw their light then and how strong, how soon (ms) it is at its height, and how long it is there at all. */
const FLARE = { reach: 96, most: 10, up: 110, ms: 900 } as const;
/** The light thins out over so many rows at the foot of the room: the ground goes on under it in a picture of its own. */
const FOOT = 22;
const flareAt = (since: number): number => (since < 0 || since >= FLARE.ms ? 0 : since < FLARE.up ? since/FLARE.up : (1-(since-FLARE.up)/(FLARE.ms-FLARE.up))**1.2);

const placeIn = ({ backdrop }: StageScene): Place => (backdrop.includes("stair") ? "salt" : backdrop.includes("hall") ? "hall" : "fell");
/** What a scene stands before, as grounds.ts knows it; `flare`: how far and how strong its lamps burn, where not as ever. */
export function behindOf(scene: StageScene, flare: Pick<Lamps, "reach" | "most"> = {}): string {
  const { w, h } = scene.rect, unit = unitOf(scene.rect);
  return groundKey("fight", placeIn(scene), Math.ceil(w/unit), Math.ceil(h/unit), yardOf(scene), { burning: 3, ...(holeOf(scene) === null ? {} : { hole: true as const }), ...flare }, hourOf(scene));
}

/** The last of the earth one throws up digging comes down this long (ms) after he is through. */
const DUST = 420;
/** One on its way into the ground or out of it, and the earth it throws up. */
type Dig = Clods & { readonly rises: boolean; /** Out of the bare ground: no hole of its own was there. */ readonly bare?: boolean; /** Not in its place before. */ readonly till?: number };
/** Whether a figure's picture has it in the ground: under it, or asleep in his hole. */
const inGround = (art: string): boolean => art.endsWith("+under") || art.endsWith(`+${SLEEPS}`);
/** How far into its sound the chalk is on the board (../../audio/patches.ts "foe.chalk"), ms. */
const CHALKS = 85;
/** What is on the board a foe holds up, or null for one who holds none. */
const calledBy = (art: string) => boardIn(art.slice(plain(art).length+1));
/** The dust one throws up as it comes down, and what it is of. */
const THUD = 340, DUSTS = [I.stone, I.granite, I.slateLight] as const;
/** The dust off each block as the last of a row lands: across so much of the way from one to the next, from so many of the stage's cells down its cell, and so many high. */
const ROW_DUST = { wide: .9, from: 6, high: 14 } as const;

/**
 * A figure on its way round the ring: how far it is drawn from the page's place for it (`x`), how far `up` its head is as
 * it goes behind the others, and how far its plate is `under` theirs (1: a whole plate lower, so both are read as they pass).
 */
export type Carried = { readonly x: number; readonly up: number; readonly under: number };

export class FightStage {
  readonly driver: StageDriver;
  readonly actor: Actor;
  readonly foes = new Foes();
  /** The boss whose fight it is, and what is his of the room; and which he is. */
  boss = new Boss();
  private whose: BossKey | null = null;
  /** The foes a Mender is getting up, and over what time each stands up from where it lay. */
  private readonly rising = new Map<string, { readonly t0: number; readonly t1: number }>();
  /** The Standing Stones on their way to a new place in the ring, the struck one behind the others to its back. The page has them there a moment later. */
  private readonly ring = new Map<string, { readonly from: number; readonly to: number; readonly t0: number; readonly t1: number; readonly back: boolean }>();
  /** Who has stood in its place. */
  private readonly stood = new Set<string>();
  /** The Great Diggers on their way into the ground or out of it, and the earth each throws up. */
  private readonly digging = new Map<string, Dig>();
  /** One who goes down and comes up somewhere else in one act: his way down. */
  private readonly sinking = new Map<string, Dig>();
  /** Who the noise woke, until the page has it on the stage: from when it comes up, and for how long. */
  private readonly waking = new Map<string, { readonly t: number; readonly ms: number }>();
  /** A boss that is to come up out of the ground, until the page has a place for him. */
  private coming: { readonly who: string; readonly t: number; readonly ms: number } | null = null;
  /** Whom the page draws at another size since `t0`, as one more stands there or one less, and how large it was. */
  private readonly sized = new Map<string, { readonly from: number; readonly t0: number }>();
  /** Who is on his way out of his outline: how tall that was (px), where it stood, and how much of the way from there is still before him. */
  private readonly nearing = new Map<string, { readonly tall: number; readonly from: number; readonly left: number }>();
  /** Who has climbed down onto her course, and since when. */
  private readonly below = new Map<string, number>();
  /** Who sits on another's back, and as what he is drawn there, until his feet are on the ground (`perches`). */
  private readonly perched = new Map<string, string>();
  /** What foes do as they fall: each is drawn so from its fall on, and no more as it stood. */
  private readonly lasts = new Map<string, Last>();
  /** The block her match has burnt out of the course, and who falls into it. */
  private readonly gap = new Gap();
  /** What felled foes had on their backs, on its way to her. */
  private spilt: Spilt[] = [];
  /** The Thaw's breath, on its way to each block it freezes. */
  private cold: Cold[] = [];
  /** The Cracks of fallen foes, on their way to the next. */
  private running: RunsOn[] = [];
  /** A boss whose cue brings him in by a way of his own, till the page has him and he sets out (boss.ts `comesIn`). */
  private entrance: { readonly who: string; readonly t: number; readonly ms: number } | null = null;
  /** Those whose Cracks open: from when, when they gape, till when they do, how much they take of it, whether it has reeled from that, and when it falls to them. */
  private readonly opens = new Map<string, { readonly t0: number; readonly gapes: number; readonly over: number; readonly n: number; reeled: boolean; readonly fells?: number }>();
  /** The stones out of her walls, on their way to the foes they hit. */
  private flung: Flung[] = [];
  /** The small stones that run down before a boss, where he will stand. */
  private nears: Trickle | null = null;
  /** The hole behind Wren (2026-12-23): how many of its boards are up, and since when the last to go is falling. */
  private hole: { readonly boards: number; readonly t0: number } | null = null;
  /** The blows out of it: when its arm starts, and when it lands. */
  /** The last blow on Wren where she stands, and whether the next is The King's, who drove it up through the block at her. */
  private hurt: Struck | null = null;
  /** The last of a fight won: how he lies there (in cells) until the page after it has him, from `still` on, when his fall is over (as asked, 2026-12-24: "whoever falls stays lying where they fell until the reward page takes the picture"). */
  private stays: { readonly who: string; readonly still: number; readonly lies: Lies; /** So much smaller than he stood, where the page has less room for him: he comes to that as he falls. */ readonly size: number } | null = null;
  /** Her last health is gone: she lies at `x`, where the blow found her. */
  private fallen: Fallen & { readonly x: number } | null = null;
  private heaved = false;
  private contacts: Contact[] = [];
  private struckNo = 0;
  /** Who is thrown down, from when it meets the ground, and how long its plate takes to go with it. */
  private readonly down = new Map<string, { readonly t0: number; readonly ms: number }>();
  /** When the last block of the row landed. */
  private rowLands: number | null = null;
  private thuds: { readonly x: number; readonly y: number; readonly tall: number; readonly wide: number; readonly t0: number }[] = [];
  private reaches: { readonly from: number; readonly lands: number }[] = [];
  private scene: StageScene;
  private background: Raster | null = null;
  private behind = "";
  /** How far she stoops (0 to 1; null before she is first drawn), and when that was. */
  private stoop: { readonly much: number; readonly t: number } | null = null;
  /** The same room with its lamps flaring, painted once, and since when they do. */
  private flaring: HTMLCanvasElement | null = null;
  private flare: (() => HTMLCanvasElement) | null = null;
  private flares: number | null = null;
  private renders = 0;
  private level: MotionLevel = "light";

  constructor(clock: Clock, replay: Pick<Replayer<never>, "progress">, table: Pick<StageTable, "poses" | "looks">, scene: StageScene) {
    this.driver = new StageDriver(clock, replay, { poses: table.poses, looks: table.looks, pictured: () => true });
    this.driver.director.enters = true;
    // She comes on her own feet, or stands there since the page before (`herComes`).
    this.driver.director.there = [HERO];
    this.scene = scene;
    this.actor = new Actor(this.ground());
  }

  /** Who has been called in from the lesson's next board (next-board.ts), until that is open. */
  private called: readonly StageFigure[] = [];

  /** The Foreman's board on its way from one number to the next (slate.ts): from when, and whether its chalk was heard. */
  private readonly boards = new Map<string, { readonly was: number; readonly n: number; readonly t0: number; heard: boolean }>();
  /** Who comes in on his legs, or goes to another place on them (walks.ts). */
  private readonly walks = new Walks();
  /** Who was told to come before the fight began and waits at the edge: nobody stands there until those who came first are in (as asked, 2026-12-24: "it creeps in LAST, behind the other two, and its 1 TURN comes with it"). */
  private held: Set<string> | null = null;

  private hero(): Rig | undefined { return this.driver.director.rigs.get(HERO); }

  /** Where everything stands, as an act asks it. */
  private ground(): Ground {
    const hero = this.hero(), unit = unitOf(this.scene.rect), height = hero?.height ?? 300, { rigs } = this.driver.director;
    const standing = (r: Rig): Foe => {
      const x = this.placeOf(r), wide = r.height*figureAspect(r.art);
      return { x, near: x-wide*.34, tall: r.height, wide };
    };
    const den = hollowOf(this.scene);
    const ore = this.boss.holdsOre ? [...rigs.values()].find(r => this.boss.is(r.who) && r.leaveAt === null) : undefined;
    return {
      home: hero?.slot.final() ?? 0,
      tall: height,
      cell: unit*this.scale(height),
      spots: spotsOf(this.scene),
      ...(den === null || den === undefined ? {} : { den }),
      ...(ore === undefined ? {} : { holds: standing(ore).near }),
      burns: x => {
        const wide = this.gapWide(), first = Math.min(...[...rigs.values()].filter(r => r !== hero && r.leaveAt === null && r.kind === "fighter").map(r => r.slot.final()-r.height*figureAspect(r.art)*.42));
        return Math.max((hero?.slot.final() ?? 0)+height*.48+wide*.5, Math.min(first-wide*.55, x));
      },
      foe: id => {
        const r = rigs.get(id);
        return r === undefined || r.leaveAt !== null ? null : standing(r);
      },
      // One that hangs over the course is in nobody's way: she goes by under it.
      foes: () => [...rigs.values()].filter(r => r !== hero && r.leaveAt === null && r.kind === "fighter" && !r.art.endsWith("+hangs")).map(standing),
    };
  }
  /** How wide the gap of a burnt block is on the stage: as wide as the block, and no less than one who falls in it. */
  private gapWide(): number { return Math.max(treadOf(this.scene).w*1.1, (this.hero()?.height ?? 300)*.56); }
  /** Her model's cells, in the stage's own. */
  private scale(height: number): number { return Math.max(1, Math.round(height/unitOf(this.scene.rect)))/figure("hero").h; }

  /** Whoever stands on the lesson's next board comes in as the blow that lands at `t` fells the last of this one. */
  private callsNext(t: number) {
    const next = boardOf(this.scene)?.next ?? [];
    if (next.length === 0) return;
    this.called = next;
    next.forEach((f, i) => this.driver.director.beat({ beat: "arrive", who: f.id, from: "right" }, t+NEXT_COMES.after+i*NEXT_COMES.apart, 0));
    this.driver.place(this.whole(), false, true);
  }
  /** The scene with whoever has been called onto it. */
  private whole(): StageScene { return this.called.length === 0 ? this.scene : { ...this.scene, figures: [...this.scene.figures, ...this.called] }; }

  /** The lesson's next board opens on the same ground: nobody of it lies there any more, and whoever is not on his way yet sets out. She walks home from where she is. */
  private boardOpens(scene: StageScene) {
    const { director, time } = this.driver, { rigs } = director, down = (r: Rig) => r.leaveAt !== null || r.pose.final() === "defeat";
    this.stays = null;
    for (const f of scene.figures) {
      const r = rigs.get(f.id);
      if (r !== undefined && r.kind === "fighter" && f.id !== HERO && down(r)) {
        rigs.delete(f.id);
        this.lasts.delete(f.id);
        this.down.delete(f.id);
      }
      if (!rigs.has(f.id) && (f.was === undefined || !rigs.has(f.was))) director.beat({ beat: "arrive", who: f.id, from: "right" }, time.now(), 0);
    }
    this.foes.prune(who => rigs.has(who) && !down(rigs.get(who)!));
  }

  /** She comes to this fight on foot, from the page's side (her-ways.ts), and is in her place before anybody strikes. */
  herComes() {
    const { cell, home } = this.actor.ground, t0 = this.driver.time.now();
    if (this.level !== "off" && !this.actor.busy(t0)) this.actor.comes(Math.min(home, -COMES.off*cell), t0+COMES.after, COMES.ms);
  }

  /** Who is held back sets out at `t`, or, where he had a time already, no sooner. */
  private letIn(t: number) {
    const now = this.driver.time.now();
    for (const who of this.held ?? []) {
      if (this.walks.setsOut(who) <= now) continue;
      const f = this.scene.figures.find(x => x.id === who), goes = f !== undefined && onTwo(f.art) ? "steals" : "creeps";
      this.walks.comes(who, goes, t, GAITS[goes].ms);
    }
  }
  /**
   * The scene, with each outline at the edge gone on with as who it is. Who still waits keeps his, whatever number the page
   * has for him by now. Who is called in sets out from his, and there are never two of him: by his gait, or, with none, as
   * that figure itself (`StageFigure.was`).
   * Regression (filmed, 2026-12-24): only one with a gait did. A Crawler came in from beyond the stage while his outline
   * faded beside him for 0.3 s; and after a turn one came in, the outlines of the others slid off and came up anew.
   */
  private fromTheEdge(scene: StageScene): StageScene {
    const { rigs } = this.driver.director, now = this.driver.time.now();
    const outlines = [...rigs.values()].filter(r => r.kind === "waiting" && r.leaveAt === null);
    const names = (r: Rig, who: string) => {
      if (rigs.get(r.who) === r) rigs.delete(r.who);
      r.who = who;
      rigs.set(who, r);
    };
    // The first of a kind is called in first, so those who wait on are the last of it.
    const waitOn = scene.figures.filter(f => f.kind === "waiting").reverse().flatMap(f => {
      const i = outlines.findLastIndex(r => plain(r.art) === plain(f.art));
      return i < 0 ? [] : [{ r: outlines.splice(i, 1)[0]!, who: f.id }];
    }).reverse();
    const figures = scene.figures.map((f): StageFigure => {
      const i = f.kind !== "fighter" || rigs.has(f.id) ? -1 : outlines.findIndex(r => plain(r.art) === plain(f.art));
      if (i < 0) return f;
      const r = outlines.splice(i, 1)[0]!;
      this.nearing.set(f.id, { tall: r.height*this.sizeOf(r, now), from: r.slot.at(now), left: 1 });
      if (this.walks.isComing(f.id, now)) {
        this.walks.setsOutFrom(f.id, r.slot.at(now));
        rigs.delete(r.who);
        return f;
      }
      names(r, `${f.id}-waited`);
      return { ...f, was: r.who };
    });
    for (const { r, who } of waitOn) if (r.who !== who) names(r, who);
    return { ...scene, figures };
  }

  place(scene: StageScene, level: MotionLevel, playing: boolean, snap: boolean) {
    const board = boardOf(scene)?.nth ?? null, last = boardOf(this.scene)?.nth ?? null;
    if (board !== last) {
      this.called = [];
      if (board !== null && last !== null && level !== "off" && !snap) this.boardOpens(scene);
    }
    this.scene = scene;
    this.level = level;
    if (this.held === null) {
      // Nothing plays as the page opens (at Instant, after a press that ended it, in a run gone on with): whoever is in the fight stands there.
      if (!playing) this.driver.director.there = scene.figures.map(f => f.id);
      this.held = new Set(playing && level !== "off" && !snap ? scene.figures.flatMap(f => f.kind === "waiting" ? [f.id] : []) : []);
      this.letIn(Infinity);
    } else if (!playing) {
      if ([...this.held].some(who => this.walks.setsOut(who) === Infinity)) this.letIn(this.driver.time.now());
      this.held.clear();
    }
    this.scene = this.fromTheEdge(scene);
    const { director, time } = this.driver, stood = this.present(), he = stood.find(who => this.boss.is(who));
    const tall = new Map([...director.rigs.values()].map(r => [r.who, { had: r.height, from: r.height*this.sizeOf(r, time.now()) }]));
    this.driver.place(this.whole(), level === "off", playing);
    if (level !== "off" && !snap) this.wakeUp();
    for (const r of director.rigs.values()) {
      const was = tall.get(r.who);
      if (was !== undefined && Math.abs(was.had-r.height) >= 1 && playing && level !== "off" && !snap) this.sized.set(r.who, { from: was.from, t0: time.now() });
    }
    // As one of his steps in, a boss makes room beside him, and his plate goes with him: his bar has just dropped, and must be seen (2026-12-22).
    const his = he === undefined ? undefined : director.rigs.get(he);
    if (playing && his !== undefined && his.leaveAt === null && !his.slot.still(time.now())) {
      this.boss.yields(his.slot.at(time.now())-his.slot.final(), time.now());
      his.slot.place(his.slot.final());
      his.walk = null;
    }
    // The ring has turned on the stage already, or is turning: the page's new places are no walk of theirs, and their plates stay.
    for (const [who, r] of this.ring) {
      const rig = director.rigs.get(who);
      if (rig === undefined) this.ring.delete(who);
      else if (!playing || !rig.slot.still(time.now())) {
        rig.slot.place(rig.slot.final());
        rig.walk = null;
        this.ring.set(who, { ...r, to: rig.slot.final() });
      }
    }
    const below = belowOf(scene), climbs = playing && level !== "off" && !snap;
    for (const who of below) if (!this.below.has(who)) this.below.set(who, climbs ? time.now() : -Infinity);
    for (const who of this.below.keys()) if (!below.includes(who as FigureId)) this.below.delete(who);
    for (const f of scene.figures) if (ridesOf(scene).includes(f.id)) this.perched.set(f.id, f.art);
    const boss = bossOf(scene);
    if (boss !== null && boss.is !== this.whose) {
      this.boss = BOSSES[boss.is]();
      this.whose = boss.is;
    }
    this.boss.seen(boss, time.now(), playing, level === "off" || snap, overOf(scene));
    this.restsBoss();
    this.comesIn();
    const seen = holeOf(scene), had = this.hole;
    if (seen === null) this.hole = null;
    else if (had?.boards !== seen.boards) this.hole = { boards: seen.boards, t0: had !== null && seen.boards < had.boards ? time.now() : -Infinity };
    this.actor.aim(this.ground(), time.now());
    if (liesOf(scene) === null) this.stays = null;
    if (level === "off" || snap) this.clear();
    else if (!playing) this.actor.rest(time.now());
    // One that lay fallen and fights again is no longer drawn as it lay.
    for (const r of director.rigs.values()) if (r.kind === "fighter" && r.leaveAt === null && r.pose.final() === "defeat") r.pose.place(r.rest);
    if (snap) director.snap();
  }

  /** Where the page after the fight has the boss lie, from the Work that fells him on: his fall takes him there. He is off the stage's own list before it is over. */
  private restsBoss() {
    const at = liesOf(this.scene), unit = unitOf(this.scene.rect), his = [...this.driver.director.rigs.values()].find(r => this.boss.is(r.who));
    if (at === null) return this.boss.willRest(null, unit);
    if (his === undefined || plain(his.art) !== at.art) return;
    const feet = feetOf({ art: at.art, x: at.x/unit, y: at.y/unit, tall: at.tall/unit, edge: at.edge });
    this.boss.willRest({ x: feet.x*unit, y: feet.y*unit, height: at.tall, edge: at.edge }, unit);
  }

  /** Nobody is about anything. */
  private clear() {
    this.actor.clear();
    this.foes.clear();
    this.walks.clear();
    this.nearing.clear();
    this.boards.clear();
    this.held?.clear();
    this.rising.clear();
    this.ring.clear();
    this.stood.clear();
    this.digging.clear();
    this.sinking.clear();
    this.waking.clear();
    this.coming = null;
    this.lasts.clear();
    this.gap.clear();
    this.stays = null;
    this.down.clear();
    this.spilt = [];
    this.cold = [];
    this.running = [];
    this.opens.clear();
    this.entrance = null;
    this.flung = [];
    this.nears = null;
    this.reaches = [];
    this.thuds = [];
    this.rowLands = null;
    this.contacts = [];
    this.hurt = null;
    this.fallen = null;
    this.flares = null;
    this.heaved = false;
    if (this.hole !== null) this.hole = { ...this.hole, t0: -Infinity };
  }

  /** It is quiet before the boss of `act`, `gone` ms of it over, each of its own ms `pace` long. The stage comes with the page of his fight, after the cue that is quiet has begun. */
  isQuiet(act: number, gone: number, pace: number) {
    const n = NEARS[act-1];
    if (this.nears === null && n !== undefined && this.level !== "off") this.nears = { ...n, t: this.driver.time.now()-gone, pace, falls: act > 1 };
  }

  /** A cue of the replay: the director's figures take its beats, and Wren her acts. */
  cue(told: StageCue) {
    const { driver, actor } = this, { director } = driver, hero = this.hero(), d = ofWren(told);
    // A board of the lesson is over with its mark full, and the rest of its replay is not told: the next one opens on what stands here.
    if (d.snap && this.level !== "off" && boardOf(this.scene)?.done === true) return;
    if (d.snap || this.level === "off") {
      bossComes();
      this.clear();
      driver.onCue(d);
      return;
    }
    const { t, dur: held } = driver.time.of(d);
    // What a cue shows goes on under the next where the replay does not wait for it (Beat "under"), and takes its own time.
    const dur = d.beats.some(b => b.beat === "under") ? Math.max(held, ...d.beats.map(b => b.beat === "own" ? b.ms : 0)) : held;
    /** When each blow of an attack that starts here lands. */
    const landsOf = (who: string) => (d.blows?.[who] ?? []).map(b => driver.time.of({ at: b.at, dur: b.dur, replay: d.replay }).t);
    /** Whether the fight is won with the fall of `who` in this cue. */
    const ends = (who: string) => d.beats.some(b => b.beat === "own" && b.who === who && (b.move === LAST_BLOW || b.move === FIGHT_WON));
    for (const b of d.beats) {
      if (b.beat === "own" && b.move === GETS_UP) this.rising.set(b.who, { t0: t, t1: t+dur });
      if (b.beat === "own" && b.move === GETS_UP) this.down.delete(b.who);
      if (b.beat === "own" && b.move === WAKES_UP) {
        this.waking.set(b.who, { t, ms: dur });
        this.wakeUp();
        continue;
      }
      const goes = b.beat === "arrive" ? goesOf(b.by?.pose) : null;
      if (b.beat === "arrive" && goes !== null) this.walks.comes(b.who, goes, t, b.by!.ms);
      if (b.beat === "arrive") this.letIn(t+LAST_IN);
      if (b.beat === "arrive" || (b.beat === "own" && b.move === TOR_RISES)) {
        bossComes();
        // A press brought him sooner: the stones go as he sets out, and none falls after.
        if (this.nears !== null) this.nears = { ...this.nears, ms: Math.min(this.nears.ms, (t-this.nears.t)/this.nears.pace) };
      }
      if (b.beat === "own" && b.move === TOR_RISES) {
        this.coming = { who: b.who, t, ms: dur };
        this.comesIn();
        continue;
      }
      const own = b.beat === "own" ? OWN_MOVES[b.move] : undefined;
      if (b.beat === "own" && own !== undefined) this.foes.takes(b.who, own.blow, t, own.ms ?? dur/own.held, b.n === undefined || own.home === true ? undefined : this.wayTo(b.who, b.n, own));
      if (b.beat === "attack") this.heaved = false;
      if (b.beat === "own" && b.move === KING_HEAVES) this.heaved = true;
      if (b.beat === "own" && b.move === ROW_LANDS) this.rowLands = t;
      if (b.beat === "own" && b.move === JOB_DONE) actor.downs(t);
      if (b.beat === "own" && b.move === CALLS_ANEW) this.callsAnew(b.who, b.n!, t);
      if (b.beat === "own" && b.move === FELLED) this.fells(b.who, t, FALLS.ms, ends(b.who));
      if (b.beat === "own" && b.move === LAST_BLOW) endMusic();
      if (b.beat === "own" && b.move === LAST_BLOW) this.callsNext(t);
      // One that strikes back as it falls comes to her there, beside it (2026-12-23: she walked home under it, and its last number hung over the stage).
      if (b.beat === "own" && (b.move === LAST_BLOW || b.move === BOSS_FALLS)) actor.wins();
      if (b.beat === "own" && (b.move === RUNS_OUT || b.move === FALLS_IN || b.move === FALLS_AGAIN)) this.fallsIn(b.who, b.move, b.n ?? 0, t, dur);
      if (b.beat === "own" && b.move === CLOSES_UP) this.gap.shuts(t);
      if (b.beat === "defeat" && b.by?.pose === GOES_DOWN) this.goesDown(b.who, t);
      if (b.beat === "arrive" && b.by?.pose === DROPS_IN) this.gap.comesDown(b.who, t);
      if (b.beat === "turn" && b.who !== HERO) this.gap.opens(t);
      const hangs = hangsFor(b);
      if (hangs !== null) actor.said(t, t+hangs);
      if (b.beat === "own" && b.move === FIGHT_WON) this.flares = t+(b.n ?? 0);
      if (b.beat === "own" && b.move === ROUNDS) this.turnRing(b.who, t+RING.after);
      if (b.beat === "own" && (b.move === GOES_UNDER || b.move === DIGS_IN || b.move === COMES_UP)) this.digs(b.who, b.move === COMES_UP, t, dur);
      if (b.beat === "own" && b.move === TUNNELS) this.tunnels(b.who, t, dur/OWN_MOVES[TUNNELS]!.held);
      if (b.beat === "own" && b.move === COLD_TO && b.n !== undefined) this.breathe(b.who, b.n, t, dur);
      const act = lastOf(b);
      if (act !== null) this.falls(act.who, act.move, t, act.n === undefined ? t+dur : t+dur+RETURN_MS+act.n, act.n === undefined, act.onto ?? null, ends(act.who));
      const his = b.beat === "own" ? director.rigs.get(b.who) : undefined;
      if (b.beat === "own" && his !== undefined && this.boss.is(b.who)) this.boss.does({ move: b.move, lands: landsOf(b.who), t, dur, from: his.slot.final()-his.height*.42, to: hero?.slot.final() ?? 0, spots: spotsOf(this.scene), n: b.n });
      if ((b.beat === "own" && (b.move === KING_COMES || b.move === HOUSE_COMES || b.move === BOSS_COMES)) || (b.beat === "arrive" && b.by?.pose === ADDER_COMES)) this.entrance = { who: b.who, t, ms: dur };
      if (b.beat === "own" && b.move === BOSS_FALLS && his !== undefined) {
        this.boss.goesDown({ who: b.who, art: his.art, x: his.slot.final(), y: his.feetY, height: his.height, her: hero?.slot.final() ?? 0 }, t);
        endMusic();
      }
      if (b.beat === "arrive" && this.boss.here && !this.boss.is(b.who)) this.boss.enters(b.who, t, dur);
      if (b.beat === "own" && b.move === SPILLS) this.spill(b.who, b.n ?? 0, t, dur);
      if (b.beat === "own" && b.move === STONE_FROM && b.n !== undefined) this.fling(b.who, b.n, d.beats.find(x => x.beat === "own" && x.move === STONE_HITS), t, dur);
      if (b.beat === "own" && b.move === CRACKS_OPEN && b.n !== undefined) this.opens.set(b.who, { t0: t, gapes: t+gapesAfter(b.n), over: t+dur, n: b.n, reeled: false });
      // A boss's close as his own fall begins: run together they hid the King, and were gone in one frame as he knelt.
      if (b.beat === "own" && b.move === FELLED) {
        const open = this.opens.get(b.who);
        if (open !== undefined && open.fells === undefined) this.opens.set(b.who, { ...open, fells: t, over: t+TOGETHER });
      }
      if (b.beat === "own" && b.move === CRACKS_ON && b.n !== undefined) this.runOn(b.who, foeFigure(b.n), t, dur);
      // What its Cracks take of it is no blow, and comes later in its cue (`reels`).
      if ((b.beat !== "attack" && b.beat !== "hit") || b.who === HERO || (b.beat === "hit" && b.after !== undefined)) continue;
      if (b.beat === "attack" && b.who === IN_HOLE) this.reaches.push(...landsOf(b.who).map(lands => ({ from: Math.max(t, lands-ARM_OUT), lands })));
      const rig = driver.director.rigs.get(b.who);
      if (rig === undefined) continue;
      if (b.beat === "attack") {
        const own = d.beats.flatMap(x => x.beat === "own" && x.who === b.who ? [BOSS_BLOWS[x.move]] : [])[0];
        this.foes.begin(rig.who, own ?? blowsOf(rig.art), landsOf(b.who), t);
        if (this.boss.is(rig.who) && hero !== undefined) this.boss.strikes(b.hits > 0 ? landsOf(b.who) : [], { who: rig.who, art: rig.art, x: rig.slot.final(), y: rig.feetY, height: rig.height, her: hero.slot.final() }, { x: actor.busy(t) ? actor.x(t) : hero.slot.final(), y: hero.feetY, tall: hero.height }, unitOf(this.scene.rect));
        if (b.hits > 0) actor.clearWay(t);
      }
      else if (this.gap.has(rig.who)) continue;
      else if ([...this.lasts.values()].some(l => l.onto?.who === rig.who && Math.abs(t-l.lands) < STRUCK)) this.foes.takes(rig.who, REELS.blow, t, REELS.ms);
      else this.foes.struck(rig.who, t, b.beat === "hit" ? takesBlow(blowsOf(rig.art)[0], b.amount, b.blocked) : null);
    }
    // What her walls take in whole does not move her where she leans at it (Is That All?, 2026-12-24); what gets to her does.
    for (const b of d.beats) if (b.beat === "hit" && b.who === HERO) {
      if (b.blocked) actor.yawns(t);
      else actor.straightens(t);
    }
    for (const b of d.beats) if (b.beat === "hit" && b.who === HERO && !actor.busy(t) && !actor.poses(t))
      this.hurt = throwsHer(b.blocked || b.amount <= 0 ? "held" : wayOf(b.toward, this.heaved), b.amount, t);
    if (hero !== undefined && d.beats.some(b => b.beat === "own" && b.move === WREN_FALLS)) {
      endMusic();
      this.fallen = { from: wayOf(d.beats.flatMap(b => b.beat === "hit" && b.who === HERO ? [b.toward] : [])[0], this.heaved), t, ms: LIES.ms, x: Math.max(hero.height*LIES.room, actor.busy(t) ? actor.x(t) : hero.slot.final()) };
    }
    // What strikes her from behind is no blow of the foes' on the stage.
    if (d.beats.some(b => b.beat === "hit" && b.who === HERO && b.toward === undefined)) this.foes.landed(t);
    actor.ground = this.ground();
    const struck = d.beats.some(b => b.beat === "attack" && b.who === HERO && b.hits > 0);
    let acts = false;
    for (const b of d.beats) {
      const plan = planOf(b);
      if (b.beat !== "pose" || plan === null) continue;
      this.fallen = null;
      actor.begin(b.pose, plan, t, struck ? t+dur : null, landsOf(HERO));
      if (plan.burns === true) this.gap.lights(plan.spot ?? 0, actor.played.at(-1)!.mark, this.gapWide(), actor.played.at(-1)!.contacts[0]!);
      acts = true;
    }
    const out = hero !== undefined && actor.busy(t);
    for (const b of d.beats) if (b.beat === "hit" && b.amount > 0 && b.after === undefined) {
      const way = b.toward === 1 || b.who !== HERO ? 1 : -1, held = b.held ?? 0;
      if (held > 0) this.meets(b.who, held, "guard", way, t);
      if (held <= 0 || !b.blocked) this.meets(b.who, b.amount, b.blocked ? "walls" : null, way, t+(held > 0 ? THROUGH : 0));
    }
    // What is stopped strikes a few chips off all the same, what breaks a ring of a shell more, and what splits a stone a great many (beats.tsx `BREAKS`).
    for (const b of d.beats) if (b.beat === "own" && b.move === STOPPED) this.meets(b.who, d.beats.flatMap(x => x.beat === "own" && x.move === BREAKS_OFF ? [x.n ?? 5] : [])[0] ?? 5, null, 1, t);
    // A foe that strikes at her strikes where she is.
    const home = hero?.slot.final() ?? 0, away = out && d.beats.some(b => b.beat === "attack" && b.who !== HERO);
    if (away) hero!.slot.place(actor.x(t));
    driver.onCue(d);
    if (away) hero!.slot.place(home);
    if (this.boss.rooted) for (const r of director.rigs.values()) if (this.boss.is(r.who)) for (const c of [r.lunge, r.tilt, r.squash]) c.reset();
    // Her body is the act's, or the blow's: what the director had her do besides is put by.
    const put = () => { for (const c of [hero!.lunge, hero!.knock, hero!.lift, hero!.squash, hero!.tilt, hero!.spin]) c.reset(); };
    if ((this.hurt?.t === t || this.fallen?.t === t) && hero !== undefined) put();
    if (!out || hero === undefined) return;
    for (const b of d.beats) {
      if (b.beat === "own" && b.move === STOPPED && !acts) actor.landed(t, dur);
      if (b.beat !== "hit") continue;
      if (b.who === HERO) actor.struck(t, !b.blocked && b.amount > 5);
      else if (!acts) actor.landed(t, dur);
    }
    put();
    hero.walk = null;
    hero.pose.place(hero.rest);
  }

  /** The way of a foe from its own place to the block `n` of the course, where it stands behind what lies there, as far down as the stage is drawn. */
  private wayTo(who: string, n: number, { short = 0, held, stays = Math.max(.56, held), there, after }: (typeof OWN_MOVES)[string]) {
    const rig = this.driver.director.rigs.get(who), hero = this.hero(), spot = spotsOf(this.scene)[n];
    if (rig === undefined || spot === undefined) return undefined;
    // One that comes up out of the ground comes up beside Wren, never over her (2026-12-22, the coordinator: "the Great Digger may not cover Wren when it comes up at block 2").
    const beside = there === true && hero !== undefined ? hero.slot.final()+(hero.height*figureAspect(hero.art)+rig.height*figureAspect(rig.art))*CLEAR : -Infinity;
    const x = Math.max(spot+short*rig.height, beside);
    return { x: x-rig.slot.final(), y: Math.max(0, Math.min(rowOf(this.scene)+rig.height*.12, this.scene.rect.h-6)-rig.feetY), stays, ...(there === true ? { there } : {}), ...(after === undefined ? {} : { after }) };
  }

  /** The ring turns: `who` goes round to its back, and each that stood behind it comes up a place. */
  private turnRing(who: string, t: number) {
    const struck = this.driver.director.rigs.get(who);
    if (struck === undefined) return;
    const stood = [...this.driver.director.rigs.values()].filter(r => r.leaveAt === null && r.kind === "fighter" && plain(r.art) === plain(struck.art)).sort((a, b) => this.placeOf(a)-this.placeOf(b));
    const places = stood.map(r => this.placeOf(r));
    [...stood.filter(r => r !== struck), struck].forEach((r, i) => {
      if (Math.abs(places[i]!-this.placeOf(r)) < 1) return;
      const goes = r === struck ? RING.struck : RING.next;
      this.ring.set(r.who, { from: this.ringAt(r, t)?.x ?? r.slot.final(), to: places[i]!, t0: t, t1: t+goes.ms, back: r === struck });
      this.foes.takes(r.who, goes.blow, t, goes.ms);
    });
  }
  /** Where a foe has its place: a Stone's is where the ring has turned it to, though the page has not told so yet. */
  private placeOf(rig: Rig): number { return this.ring.get(rig.who)?.to ?? rig.slot.final(); }
  /** Where one is whose place in the ring is new, and how far behind the others (0 to 1); null once the page has it there. */
  private ringAt(rig: Rig, now: number): { readonly x: number; readonly behind: number } | null {
    const r = this.ring.get(rig.who);
    if (r === undefined) return null;
    const u = Math.min(1, Math.max(0, (now-r.t0)/(r.t1-r.t0))), on = u*u*(3-2*u);
    if (u === 1 && Math.abs(rig.slot.final()-r.to) < 1) {
      this.ring.delete(rig.who);
      return null;
    }
    return { x: r.from+(r.to-r.from)*on, behind: r.back ? Math.sin(Math.PI*u) : 0 };
  }

  /** Where the ring has each figure whose place is new: its plate and its marks go with it, as the number of the blow that sent it does (theatre.tsx `drawnAt`). */
  carried(): ReadonlyMap<string, Carried> {
    const now = this.driver.time.now(), out = new Map<string, Carried>();
    for (const who of [...this.ring.keys()]) {
      const rig = this.driver.director.rigs.get(who), at = rig === undefined ? null : this.ringAt(rig, now);
      if (at !== null) out.set(who, { x: at.x-rig!.slot.final(), up: at.behind*BEHIND*rig!.height, under: Math.min(1, at.behind*2) });
    }
    // One who makes room takes his plate with him. The plate of one who comes in is at his place before him: he may come down a stair.
    // That of one who comes off another's back has been there all along.
    for (const [who, x] of this.walking()) if (this.stood.has(who) && !out.has(who) && !this.perches(who, now)) out.set(who, { x, up: 0, under: 0 });
    // A boss's plate and marks go with him, and his marks up with his head: the page has them where they will be.
    for (const rig of this.driver.director.rigs.values()) {
      if (!this.boss.is(rig.who)) continue;
      const over = this.boss.over(rig.height, now), x = this.boss.off(now);
      if (over !== 0 || x !== 0) out.set(rig.who, { x, up: over, under: 0 });
    }
    return out;
  }
  /** How far each block of the course is thrown up now, with what stands on it (boss.ts). */
  shaken() { return this.boss.shaken(spotsOf(this.scene), unitOf(this.scene.rect), this.driver.time.now()); }
  /** Where what the page has on the boss is by now, off its place (boss.ts `wears`), and whose it is. */
  worn(): { readonly who: FigureId; readonly x: number; readonly y: number; readonly turn: number } | null {
    const rig = [...this.driver.director.rigs.values()].find(r => this.boss.is(r.who)), at = this.boss.worn();
    return rig === undefined || at === null ? null : { who: rig.who, ...at };
  }
  /** How dark the ground under the stage is now, with the hall's lamps out (0: as it is). */
  dusk(): number { return this.boss.dusk(this.driver.time.now()); }

  /**
   * How far gone (0 to 1) the plate and the marks of each foe are that is felled: they fall with it, from the last thing it
   * does or from when it meets the ground (2026-12-23: they went between two frames, as it lay there already).
   */
  leaving(): ReadonlyMap<string, number> {
    const now = this.driver.time.now();
    const gone = (who: string, t0: number, ms: number) => (now < t0 ? [] : [[who, Math.min(1, (now-t0)/ms)] as const]);
    return new Map([...[...this.down].flatMap(([who, d]) => gone(who, d.t0, d.ms)), ...[...this.lasts].flatMap(([who, l]) => gone(who, l.t0, MARKS))]);
  }

  /** `who` runs out over the gap in `ms`, or falls into it; she blows out her match as the first of them does. */
  private fallsIn(who: string, move: string, n: number, t: number, ms: number) {
    const rig = this.driver.director.rigs.get(who);
    if (rig === undefined) return;
    if (move === RUNS_OUT) this.gap.runs(rig.who, n, rig.slot.final(), t, ms);
    else if (move === FALLS_AGAIN) this.gap.again(rig.who, t, ms);
    else {
      this.gap.drops(rig.who, t);
      this.actor.blowsOut(t+FALLS_FOR);
    }
  }
  /** The floor opens under `who` where he stands (See You Downstairs). */
  private goesDown(who: string, t: number) {
    const rig = this.driver.director.rigs.get(who);
    if (rig === undefined) return;
    this.gap.trap(rig.who, this.placeOf(rig), rig.height*figureAspect(rig.art)*.9, t);
    this.down.set(rig.who, { t0: t+HANGS_OVER, ms: FALLS_FOR });
  }
  /** `who` digs himself in at his own place, once he is home from his blow, or comes up where his act has him now. */
  private digs(who: string, rises: boolean, t: number, ms: number) {
    const rig = this.driver.director.rigs.get(who);
    if (rig === undefined) return;
    const off = rises ? this.foes.off(rig.who, t) : { x: 0, y: 0 };
    this.digging.set(who, { x: rig.slot.final()+off.x, y: rig.feetY+off.y, t0: rises ? t : t+ms*.46, t1: rises ? t+ms*.62 : t+ms, rises });
  }
  /** `who` goes down at his own place, and comes up where his act has him then (skin/foes.ts `TUNNEL`), `ms` the whole of it. */
  private tunnels(who: string, t: number, ms: number) {
    const rig = this.driver.director.rigs.get(who);
    if (rig === undefined) return;
    const home = { x: rig.slot.final(), y: rig.feetY }, down = t+ms*TUNNEL.down, off = this.foes.off(rig.who, down+1);
    this.sinking.set(who, { ...home, t0: t+ms*.06, t1: down, rises: false });
    this.digging.set(who, { x: home.x+off.x, y: home.y+off.y, t0: down, t1: t+ms*TUNNEL.up, rises: true });
  }
  /** Whether who the noise woke is still on its way out of the ground. */
  comesUp(who: string): boolean {
    const d = this.digging.get(who);
    return this.waking.has(who) || this.coming?.who === who || (this.boss.is(who as FigureId) && this.boss.rises(this.driver.time.now())) || (d?.till !== undefined && this.driver.time.now() < d.till);
  }
  /** How `r` comes in on its own legs now, or null. */
  private comesOn(r: Rig, now: number) { return this.walks.at(r.who, now, r.slot.final(), this.scene.rect.w+r.height*figureAspect(r.art)*.6, this.cellOf(r)); }
  /** How large (px) a cell of `r` is drawn. */
  private cellOf(r: Rig): number {
    const unit = unitOf(this.scene.rect);
    return unit*Math.max(1, Math.round(r.height/unit))/tallOf(r.art);
  }
  /** The Foreman's way home from his blow, from where that left him (gaits.ts `HAULS`), or null: longer than the shell's own by the step up onto his stones, and nothing waits for it. */
  private homeward(r: Rig, now: number): Walking | null {
    if (!hauls(r.art)) return null;
    if (now >= r.homeFrom && now < r.homing && this.walks.setOutHome(r.who) !== r.homeFrom) this.walks.goesHome(r.who, r.homeFrom, r.slot.at(r.homeFrom)+r.side*r.lunge.at(r.homeFrom)-r.slot.final());
    const t0 = this.walks.setOutHome(r.who);
    // He strikes again, or has fallen: the shell has him.
    if (t0 !== r.homeFrom || r.homing < t0) return null;
    const goes = this.walks.homeward(r.who, now, this.cellOf(r), this.foes.body(r.who, now, 0) ?? STILL);
    if (goes === null) return null;
    const goneBy = this.walks.since(r.who, now-t0);
    for (const { sound, rate = 1, gain = 0, after = 0 } of haulsHome()) if (goneBy(after)) hearFoe({ sound, rate, gain });
    this.dusts(r, HAULS.home, goneBy, t0);
    return goes;
  }
  /** The dust under the block as he sets it down, and under both his stones. */
  private dusts(r: Rig, h: Haul, goneBy: (at: number) => boolean, t0: number) {
    const wide = r.height*figureAspect(r.art), at = { y: r.feetY, tall: r.height*.5 };
    if (goneBy(h.down)) this.thuds.push({ ...at, x: r.slot.final()-wide*.36, wide: wide*.3, t0: t0+h.down });
    if (goneBy(h.lands)) this.thuds.push({ ...at, x: r.slot.final()+wide*.1, wide: wide*.5, t0: t0+h.lands });
  }
  /** The figures in their places, whose plates and moves are shown: one that comes up out of the ground once it is out. */
  present(): ReturnType<StageDriver["director"]["present"]> {
    const now = this.driver.time.now(), there = this.driver.director.present(now).filter(who => !this.comesUp(who) && !this.walks.isComing(who, now));
    for (const who of there) this.stood.add(who);
    return [...new Set([...there, ...this.walking().keys()])];
  }
  /**
   * How far each foe on its way to its place has yet to go: one who makes room, and one who comes in from half of his way
   * on. His plate waited until he stood, and Wren's next blow of the same Work had landed by then (seen 2026-12-23: 0.1 s before).
   */
  private walking(): ReadonlyMap<string, number> {
    const now = this.driver.time.now(), { w } = this.scene.rect;
    return new Map([...this.driver.director.rigs.values()].flatMap((r) => {
      const home = r.slot.final(), comes = this.comesOn(r, now), off = comes?.x ?? r.slot.at(now)-home;
      return r.kind !== "fighter" || r.leaveAt !== null || (comes === null && r.slot.still(now)) || (!this.stood.has(r.who) && off > (w-home)/2) || this.comesUp(r.who) || this.entrance?.who === r.who || this.boss.isComing(r.who, now) ? [] : [[r.who, off] as const];
    }));
  }
  /** Who the noise woke and the page has standing by now climbs out of its hollow and runs in to its place (heard.ts `WAKE`); its beat may come before the page has it, or after. */
  private wakeUp() {
    for (const [who, { t, ms }] of this.waking) {
      const rig = this.driver.director.rigs.get(who);
      if (rig === undefined) continue;
      this.waking.delete(who);
      rig.alpha.place(1);
      const all = ms/WOKEN.held, from = hollowOf(this.scene) ?? { x: rig.slot.final(), y: rig.feetY };
      this.foes.takes(who, OWN_MOVES[WAKES_UP]!.blow, t, all, { x: from.x-rig.slot.final(), y: from.y-rig.feetY, there: true, stays: WOKEN.stays, home: WOKEN.home });
      this.digging.set(who, { ...from, t0: t, t1: t+all*WOKEN.stays, rises: true, bare: true, till: t+all*WOKEN.home });
    }
  }
  /** The boss that is to come up begins to. */
  private comesIn() {
    const c = this.coming, rig = c === null ? undefined : this.driver.director.rigs.get(c.who);
    if (c === null || rig === undefined || !this.boss.is(rig.who)) return;
    this.coming = null;
    rig.alpha.place(1);
    this.boss.heaves(c.t, c.ms, rig.slot.final());
  }
  /** How much of one who digs is in the ground now, and of the earth over his hole is there; null for any other. */
  private dugIn(rig: Rig, now: number): { readonly man: number; readonly heap: number } | null {
    const down = this.sinking.get(rig.who), d = down !== undefined && now < down.t1 ? down : this.digging.get(rig.who);
    // One who is up is up, whether or not the page has him so yet.
    if (d === undefined || (now >= d.t1 && (!d.rises || !inGround(rig.art)))) return null;
    const u = Math.min(1, Math.max(0, (now-d.t0)/(d.t1-d.t0)));
    return d.rises ? { man: (1-u)**1.6, heap: d.bare === true ? 0 : Math.max(0, 1-u*2.5) } : { man: u**1.4, heap: Math.min(1, u*1.3) };
  }

  /** Cold from `who`'s mouth to the block `n`: it blows once its breath is drawn. */
  private breathe(who: string, n: number, t: number, ms: number) {
    const rig = this.driver.director.rigs.get(who), to = spotsOf(this.scene)[n];
    if (rig !== undefined && to !== undefined) this.cold.push({ x: rig.slot.final()-rig.height*figureAspect(rig.art)*.5, y: rig.feetY-rig.height*.3, to, t0: t+ms*.5, t1: t+ms*1.15 });
  }

  /** The wall on the block `n` hits `who`, so `hard`: a stone of it is there as the blow lands. */
  private fling(who: string, n: number, hard: Beat | undefined, t: number, ms: number) {
    const rig = this.driver.director.rigs.get(who), x = spotsOf(this.scene)[n];
    if (rig !== undefined && x !== undefined) this.flung.push({ x, from: rowOf(this.scene), to: this.placeOf(rig)-rig.height*figureAspect(rig.art)*.12, y: rig.feetY-rig.height*.5, t0: t, t1: t+ms, gone: t+ms+SCATTERS, much: thrownFor(hard?.beat === "own" ? hard.n ?? 0 : 0) });
  }

  /** A blow of `amount` meets `who`: on the side it comes from, half way up. What Guard or her walls take (`by`) flies off those. */
  private meets(who: string, amount: number, by: "guard" | "walls" | null, way: 1 | -1, t: number) {
    const rig = this.driver.director.rigs.get(who);
    if (rig === undefined) return;
    if (this.gap.isIn(rig.who, t)) return;
    const x = rig.who === HERO && this.actor.busy(t) ? this.actor.x(t) : rig.slot.final()+this.foes.off(rig.who, t).x, up = ridesOf(this.scene).some(r => r === rig.who) ? RIDES.lies.over/2 : .56;
    this.contacts.push({
      x: x-way*rig.height*figureAspect(rig.art)*.3, y: rig.feetY-rig.height*up, floor: rig.feetY, way: by !== null ? (way === 1 ? -1 : 1) : way,
      inks: by === "guard" ? [I.guard, I.rime, I.azure] : by === "walls" ? [I.slateLight, I.guard, I.stone] : inksOf(rig.art), much: hardOf(amount)*(by !== null ? .6 : 1), t0: t, seed: ++this.struckNo, ...(by === "guard" ? { blocks: true } : {}),
    });
  }

  /** Whether dust is in the air over the blocks. */
  dusty(): boolean { return this.rowLands !== null && this.level !== "off" && this.driver.time.now() < this.rowLands+THUD; }
  /** Dust off every block of the course, on `stamp`, a picture over the row (theatre.tsx): the stage's own ends higher up. */
  dust(stamp: Stamp) {
    const spots = spotsOf(this.scene), { w, h } = this.scene.rect, unit = unitOf(this.scene.rect), t = this.driver.time.now();
    if (this.rowLands === null || spots.length < 2) return;
    const view: View = { stamp, w, h, floor: h, unit, k: 1, t }, wide = (spots[1]!-spots[0]!)*ROW_DUST.wide;
    for (const x of spots) burst(view, (t-this.rowLands)/THUD, x, 14, x, rowOf(this.scene)+ROW_DUST.from*unit, wide, ROW_DUST.high*unit, DUSTS);
  }

  /** The blow that lands at `t` throws `who` off its feet, and it lies still `ms` after; `ends`: the last of the fight, whom it throws to where the page after it has him. */
  private fells(who: string, t: number, ms: number, ends: boolean) {
    const rig = this.driver.director.rigs.get(who), hole = rig === undefined ? null : this.gap.off(rig.who, t, rig.height);
    if (rig === undefined || this.boss.is(who)) return;
    if (hole !== null && !ends) {
      this.gap.keeps(rig.who);
      this.down.set(rig.who, { t0: t, ms: ms*GOES_WITH });
      return;
    }
    this.gap.frees(rig.who);
    const back = { x: rig.height*(rig.looks.defeat === "stays" ? FALLS.lies : FALLS.back), y: 0 }, way = ends ? this.lands(rig, null) : null;
    if (way !== null) this.stays = { who, still: t+ms, lies: way.lies, size: way.size };
    const thrown = way ?? back;
    this.foes.falls(rig.who, fallsBy(blowsOf(rig.art)[0]), t, ms, hole === null ? thrown : { ...thrown, out: { from: hole.x, up: rig.height*.55 } });
    this.down.set(rig.who, { t0: t+ms*FALLS.down, ms: ms*GOES_WITH });
    this.thuds.push({ x: rig.slot.final()+thrown.x, y: rig.feetY+thrown.y, tall: rig.height, wide: rig.height*figureAspect(rig.art), t0: t+ms*FALLS.down });
  }
  /** Where the last of the fight will lie, and how far (px) that is from where he stands; null where the page after it has nobody lying. `move`: his last act. */
  private lands(rig: Rig, move: string | null): { readonly x: number; readonly y: number; readonly lies: Lies; readonly size: number } | null {
    const at = liesOf(this.scene), unit = unitOf(this.scene.rect);
    if (at === null) return null;
    const lies: Lies = { art: plain(rig.art), x: at.x/unit, y: at.y/unit, tall: at.tall/unit }, k = Math.max(1, Math.round(at.tall/unit))/tallOf(rig.art), by = laidBy(`${rig.art}:${k}:${move ?? ""}`);
    return { x: (lies.x-by.x)*unit-rig.slot.final(), y: (lies.y+SUNK-by.y-(move === null ? lying(`${rig.art}:${k}`) : 0))*unit-rig.feetY, lies, size: at.tall/rig.height };
  }

  /** `who` is felled, by the blow that lands at `t` or, `down`, by then, and what it does as it falls lands at `lands`, on Wren or on the foe `onto`. One that lies there for a Mender only falls. `ends`: the last of the fight. */
  private falls(who: string, move: string, t: number, lands: number, down: boolean, onto: string | null, ends: boolean) {
    const { director } = this.driver, under = onto === null ? undefined : director.rigs.get(onto), rig = director.rigs.get(who), begun = this.lasts.get(who);
    const way = ends && begun === undefined && rig !== undefined ? this.lands(rig, move) : null;
    if (way !== null) this.stays = { who, still: stillAt({ lands }), lies: way.lies, size: way.size };
    else if (begun !== undefined && this.stays?.who === who) this.stays = { ...this.stays, still: stillAt({ lands }) };
    if (begun !== undefined) this.lasts.set(who, { ...begun, lands });
    else if (rig !== undefined && rig.looks.defeat !== "stays") this.lasts.set(who, { ...(way === null ? {} : { stays: way }), move, art: rig.art, height: rig.height, x: rig.slot.at(t)+(this.gap.off(rig.who, t, rig.height) ?? this.foes.off(rig.who, t)).x, y: rig.feetY, t0: down ? t : t+STRUCK, lands, ...(under === undefined ? {} : { onto: this.breast(under, t) }) });
    if (down && rig !== undefined) director.defeat(rig.who, "fall", t);
  }
  /** A foe that another comes down on, as tall as it is and on what it stands on. */
  private breast(rig: Rig, t: number): NonNullable<Last["onto"]> {
    const { height, down } = this.boss.is(rig.who) ? this.boss.stands(rig.height, 0, unitOf(this.scene.rect), t) : { height: rig.height, down: 0 };
    return { who: rig.who, x: rig.slot.final(), y: rig.feetY+down, tall: height };
  }

  /** What `who` carried comes out of the creel on its back. */
  private spill(who: string, n: number, t: number, dur: number) {
    const rig = this.driver.director.rigs.get(who);
    if (rig !== undefined && n > 0) this.spilt.push({ x: rig.slot.final()+rig.height*.24, up: rig.height*.5, n, t0: t, t1: t+dur*1.4 });
  }

  /** The Cracks of `from`, which fell, run along the ground to `to`. From Wren's side of him where `from` has left the stage, or is `to`. */
  /** What the Cracks of `who` do on its body now, or null: they run on, gape as they take what they take, and close again. */
  private crackedNow(who: string, now: number): Cracked | null {
    const o = this.opens.get(who);
    if (o === undefined) return null;
    if (now >= o.over+CLOSES) {
      this.opens.delete(who);
      return null;
    }
    const shut = Math.max(0, (now-o.over)/CLOSES);
    return { run: Math.min(1, (now-o.t0)/(o.gapes-o.t0))*(1-Math.max(0, shut*2-1)), gape: now < o.gapes ? 0 : (Math.min(1, (now-o.gapes)/50)*(o.fells === undefined ? hardOf(o.n) : 1)+(o.fells === undefined ? 0 : Math.min(1, Math.max(0, now-o.fells)/300)))*Math.max(0, 1-shut*2) };
  }
  /** One whose Cracks gape reels from it, and stone flies out of it both ways. */
  private reels(now: number) {
    for (const [who, o] of this.opens) {
      const rig = this.driver.director.rigs.get(who);
      if (o.reeled || now < o.gapes || rig === undefined) continue;
      o.reeled = true;
      if (now >= o.over) continue;
      this.foes.struck(rig.who, o.gapes, takesBlow(blowsOf(rig.art)[0], o.n, false));
      for (const way of [1, -1] as const) this.meets(who, o.n, null, way, o.gapes);
    }
  }
  private runOn(from: string, to: string, t: number, dur: number) {
    const { rigs } = this.driver.director, a = rigs.get(from), b = rigs.get(to);
    if (b === undefined) return;
    const end = b.slot.final();
    this.running.push({ from: a === undefined || a === b ? end-b.height*.9 : a.slot.final(), end, tall: b.height/(this.scale(this.hero()?.height ?? 300)*unitOf(this.scene.rect)), t0: t, t1: t+dur*1.9 });
  }

  /** Whether anything on the stage moves, or may still. */
  moving(): boolean {
    const t = this.driver.time.now();
    return (this.flares !== null && t < this.flares+FLARE.ms) || (this.nears !== null && t < this.nears.t+(this.nears.ms+TRICKLE_GOES)*this.nears.pace) || [...this.below.values()].some(t0 => t < t0+CLIMBS) || (this.fallen !== null && t < this.fallen.t+this.fallen.ms) || this.driver.director.moving(t) || this.actor.moving(t) || this.gap.moving(t) || this.foes.moving() || this.walks.moving(t) || [...this.boards.values()].some(b => t < b.t0+SLATE.ms) || (this.stays !== null && t < this.stays.still) || this.boss.moving(t) || this.ring.size > 0 || this.sized.size > 0 || this.opens.size > 0 || [...this.lasts.values()].some(l => t < overAt(l)) || [...this.spilt, ...this.cold, ...this.running].some(o => t < o.t1) || this.flung.some(o => t < o.gone) || [...this.digging.values()].some(o => t < o.t1+DUST) || (this.hole !== null && t < this.hole.t0+BOARD_FALLS+LOOKS_OUT) || this.reaches.some(o => t < o.lands+ARM_BACK) || this.thuds.some(o => t < o.t0+THUD) || this.dusty() || this.contacts.some(o => t < o.t0+CONTACT.ms) || (this.hurt !== null && t < this.hurt.t+this.hurt.ms) || [...this.rising.values()].some(r => t < r.t1);
  }
  /** How large a figure is drawn now, of the size the page has for it: it comes to a new one in a few steps. */
  private sizeOf(rig: Rig, now: number): number {
    const s = this.sized.get(rig.who), u = s === undefined ? 1 : (now-s.t0)/GIVES_WAY.ms;
    if (s === undefined || u >= 1) {
      this.sized.delete(rig.who);
      return 1;
    }
    return 1+(s.from/rig.height-1)*(1-Math.ceil(Math.max(0, u)*GIVES_WAY.steps)/GIVES_WAY.steps);
  }
  /**
   * How much of his full size one at `x` is drawn at. As asked (2026-12-24): he sets out as large as his outline stands there
   * and is full size when he is at his place, "growing with the way he goes, so that he comes nearer and does not jump".
   * An outline is small for the room it has: it stands whole between the last foe's place and the window's edge.
   */
  private nearBy(rig: Rig, x: number): number {
    const n = this.nearing.get(rig.who), home = rig.slot.final();
    if (n === undefined) return 1;
    // One whose place is moved on while he walks does not go back in size.
    const left = n.from === home ? 0 : Math.min(n.left, clamp((x-home)/(n.from-home)));
    if (left === 0) this.nearing.delete(rig.who);
    else this.nearing.set(rig.who, { ...n, left });
    return 1-(1-n.tall/rig.height)*left;
  }
  /** Whether one is on another's back, or on his way down from it. */
  private perches(who: string, now: number): boolean {
    const rig = this.driver.director.rigs.get(who);
    if (this.perched.has(who) && !ridesOf(this.scene).some(r => r === who) && (rig === undefined || (rig.slot.still(now) && rig.dy.still(now)))) this.perched.delete(who);
    return this.perched.has(who);
  }
  /** What one is drawn as: once what he rode has fallen he lies there as he did, till he is down off it. */
  private artOf(rig: Rig, now: number): string {
    const art = this.perches(rig.who, now) && rig.dy.at(now) < 0 ? this.perched.get(rig.who) : undefined;
    return art ?? this.boardOn(rig, now) ?? rig.art;
  }
  /** The Foreman's board goes down once he stands on his stones again, and not on his way home. */
  private callsAnew(who: string, n: number, t: number) {
    const rig = this.driver.director.rigs.get(who), was = rig === undefined ? null : calledBy(rig.art);
    if (rig !== undefined && was !== null) this.boards.set(who, { was: was.n, n, t0: Math.max(t, rig.homeFrom+HAULS.home.lands), heard: false });
  }
  /** What he is drawn as while it goes down and comes up, and until the page has the new number too; null for any other. */
  private boardOn(rig: Rig, now: number): string | null {
    const b = this.boards.get(rig.who), has = calledBy(rig.art);
    if (b === undefined || has === null) return null;
    const t = now-b.t0;
    if (t >= SLATE.ms && has.n === b.n) {
      this.boards.delete(rig.who);
      return null;
    }
    if (!b.heard && t >= SLATE.knock-CHALKS) {
      b.heard = true;
      if (t < SLATE.ms) hearFoe({ sound: "foe.chalk" });
    }
    return `${plain(rig.art)}+${boardAt(b.was, b.n, t)}`;
  }
  /** One on his way down onto her course: how far (px) he still is over where the page has him, and how he goes; null for one who stands. */
  private climbing(rig: Rig, now: number): { readonly up: number; readonly body: Blow } | null {
    const u = (now-(this.below.get(rig.who) ?? -Infinity))/CLIMBS;
    return u >= 1 ? null : { up: rig.height*(BELOW*(1-both(clamp(u)))+.05*Math.sin(Math.PI*u)), body: { ...STILL, stride: 24*Math.sin(now/46), tilt: -5 } };
  }
  /** One on its way, in to its place or to another one: where it is and how its legs go; null for one who stands, is about a blow, or has no such legs. */
  private onLegs(rig: Rig, now: number): { readonly x: number; readonly y: number; readonly body: Going } | null {
    const home = rig.slot.final(), y = rig.feetY+rig.dy.at(now), comes = this.comesOn(rig, now);
    if (comes !== null) {
      if (comes.body.sets !== undefined) this.dusts(rig, HAULS.in, this.walks.since(rig.who, now-this.walks.setsOut(rig.who)), this.walks.setsOut(rig.who));
      return { x: home+comes.x, y, body: comes.body };
    }
    const back = this.homeward(rig, now);
    if (back !== null) return { x: home+back.x, y, body: back.body };
    const off = rig.slot.at(now)-home;
    const goes = onFours(rig.art) ? "heavy" : rig.who !== HERO && onTwo(rig.art) && !this.boss.is(rig.who) ? "tramps" : null;
    return rig.kind !== "fighter" || Math.abs(off) < 1 || rig.leaveAt !== null || goes === null ? null : { x: home+off, y, body: onItsWay(off, rig.height, goes) };
  }
  /** The hole behind Wren as it is now (skin/hole.ts `HoleLook`), and how far its arm is out to her (0 to 1); null in a fight that has none. */
  behindHer(still = false): Omit<HoleLook, "place"> & { readonly reach: number } | null {
    if (this.hole === null) return null;
    const now = this.driver.time.now(), { boards, t0 } = this.hole, since = still ? Infinity : now-t0;
    return {
      boards,
      falls: boards === 2 ? 0 : clamp(since/BOARD_FALLS),
      out: boards > 0 ? 0 : clamp((since-BOARD_FALLS)/LOOKS_OUT),
      reach: Math.max(0, ...this.reaches.map(o => now < o.lands ? clamp((now-o.from)/Math.max(1, o.lands-o.from)) : 1-clamp((now-o.lands)/ARM_BACK)**2)),
    };
  }
  /** Whether every figure stands in its own place. */
  placed(): boolean {
    const t = this.driver.time.now();
    return this.driver.director.placed(t) && !this.actor.busy(t);
  }

  /** Draws the stage on `stamp`, and who comes in from its hollow on `over`, the picture over the course (theatre.tsx), where the page has one; whoever falls last, on `under` as well, the picture of the ground under the stage. */
  draw(stamp: Stamp, show: Showing, over: Stamp | null = null, under: Stamp | null = null): { readonly facts: StageProbe; readonly ids: ReturnType<StageDriver["director"]["present"]> } {
    const { director, time } = this.driver, { actor, scene } = this;
    const reduced = show.level === "off", now = time.now(), { w, h } = scene.rect, unit = unitOf(scene.rect);
    const rw = Math.ceil(w/unit), rh = Math.ceil(h/unit), place = placeIn(scene), behind = behindOf(scene);
    if (this.background === null || this.behind !== behind) {
      const flares = behindOf(scene, { reach: FLARE.reach, most: FLARE.most });
      const flare = (paints: () => Raster) => this.flaring ??= picture(paints(), 0, FOOT);
      this.background = groundBy(behind);
      this.behind = behind;
      this.flaring = null;
      this.flare = () => flare(() => paintGround(flares));
      // Painted beside the page, before the blow that needs it.
      groundLater(flares, (paints) => void (this.behind === behind && flare(paints)));
    }
    stamp(surface(this.background), 0, h-rh*unit, rw*unit, rh*unit);
    // What lives in it, but nothing by a foe, his intent and his plate.
    const lives = !reduced && !show.frozen, rests = lives && !this.moving();
    aliveIn(this.background).draw(stamp, lives ? now : 0, unit, h-rh*unit, toldOf(scene));
    const flares = reduced || this.flares === null ? 0 : flareAt(now-this.flares);
    if (flares > 0) stamp(this.flare!(), 0, h-rh*unit, rw*unit, rh*unit, flares);
    director.level = reduced ? "light" : show.level;
    director.prune(now);
    // One that lies there for a Mender is a figure of its own from then on.
    this.foes.prune(who => (director.rigs.get(who)?.kind ?? "down") !== "down");
    const hero = this.hero(), acting = !reduced && hero !== undefined && hero.kind !== "down" && actor.busy(now);
    const lively = !reduced && hero !== undefined && actor.moving(now);
    const view: View = { stamp, w, h, unit, k: this.scale(hero?.height ?? 300), floor: hero?.feetY ?? h, t: now };
    const den = this.hole === null || hero === undefined ? null : holeAt(scene.rect, { x: hero.slot.final(), y: hero.feetY, height: hero.height });
    if (den !== null) {
      stamp(surface(hole({ place, ...this.behindHer(reduced)! })), den.x, den.y, den.w, den.h);
    }
    if (this.entrance !== null && this.boss.is(this.entrance.who as FigureId)) {
      if (!reduced) this.boss.comesIn(this.entrance.t, this.entrance.ms);
      this.entrance = null;
    }
    const round: Hall = { ...view, her: { x: hero?.slot.final() ?? 0, y: hero?.feetY ?? h, tall: hero?.height ?? 300 }, spots: spotsOf(scene), tread: treadOf(scene) }, hall = this.boss.here ? round : null;
    if (hall !== null) {
      this.boss.light(hall, rw, rh);
      if (!this.moving()) this.boss.paints(hall, rw, rh);
    }
    const his = [...director.rigs.values()].find(r => this.boss.is(r.who)), bossAt = his === undefined ? 0 : his.slot.at(now)+this.boss.off(now);
    // He falls from the blow that fells him, lit by it as whoever is hit is.
    const lit = his !== undefined && his.flash !== null && now >= his.flash.t0 && now < his.flash.t1;
    // Whoever falls last lies on the ground under this picture as well.
    const down: Stamp = under === null ? stamp : (...drawn) => (stamp(...drawn), under(...drawn)), floor: Hall = { ...round, stamp: down };
    const stands: Stands = (art, height, pose, body, x, y, light, ground) => void this.blow(down, art, { height, under: 0 }, pose, body, x, y, unit, lit ? "flash" : light, 1, ground, false, his === undefined ? null : this.crackedNow(his.who, now));
    if (his !== undefined && !this.boss.down(his.who)) this.boss.behind(view, bossAt, his.feetY, his.height);
    if (!reduced) this.boss.fallen(floor, stands, false);
    this.gap.prune(now, who => director.rigs.has(who));
    for (const rig of director.rigs.values()) this.gap.standsAt(rig.who, rig.slot.final());
    if (!reduced) this.gap.draw(view);
    if (lively) drawPieces(view, actor, "back");
    if (!reduced) this.reels(now);
    this.running = this.running.filter(o => now < o.t1);
    if (!reduced) for (const o of this.running) cracksOn(view, o);
    // The last of the fight goes nowhere more, whatever the page has of him yet.
    const stays = reduced ? null : this.stays;
    const samples = new Map([...director.rigs.values()].map(rig => {
      if (Number.isNaN(rig.born)) rig.born = now;
      const over = reduced ? null : this.gap.off(rig.who, now, rig.height);
      const s = director.sampleOf(rig, now, { now, reduced, idles: !show.frozen && !reduced, level: show.level, scale: w/1440 }), off = over === null ? this.foes.off(rig.who, now) : { x: over.x, y: -over.up }, ring = this.ringAt(rig, now), up = (ring?.behind ?? 0)*BEHIND*rig.height;
      // One of a boss's comes in by a way of its own (a Miner out of its door in the wall), not in from the side.
      const way = reduced ? null : this.boss.way(rig.who, rig.slot.final(), rig.feetY, view, rig.slot.still(now), rig.height);
      const down = reduced ? null : this.climbing(rig, now), walk = reduced ? null : this.onLegs(rig, now), high = up+(down?.up ?? 0);
      const there = way === null ? { x: (ring?.x ?? walk?.x ?? s.x)+off.x+(this.boss.is(rig.who) ? this.boss.off(now) : 0), y: (walk?.y ?? s.y)+off.y-high, ground: s.ground+off.y-high, alpha: s.alpha, behind: ring?.behind ?? 0, far: 0, legs: down?.body ?? walk?.body ?? null, size: reduced ? 1 : this.sizeOf(rig, now)*this.nearBy(rig, walk?.x ?? rig.slot.at(now)) }
        : { x: way.x, y: way.y, ground: way.y, alpha: way.alpha ?? 1, behind: way.far, far: way.far, legs: way.body, size: way.size ?? 1 };
      // The Great Blow goes under everybody on its way.
      const tossed = reduced || this.boss.is(rig.who) ? 0 : this.boss.tossed(there.x, rig.height, now);
      const last = stays?.who === rig.who ? { alpha: 1, size: there.size*(1-(1-stays.size)*Math.ceil((this.foes.fell(rig.who, now) ?? 0)*GIVES_WAY.steps)/GIVES_WAY.steps) } : {};
      return [rig, { ...s, ...there, y: there.y-tossed, ...last }] as const;
    }));
    const dims = this.boss.dims(now);
    const passing = passes([...samples].filter(([r, s]) => r !== hero && r.kind === "fighter" && !this.ring.has(r.who) && (s.legs === null || now < r.homing)).map(([r, s]) => ({ who: r.who, x: s.x, home: r.slot.final(), wide: r.height*figureAspect(r.art) })));
    const drawn = (rig: Rig): StageProbe["figures"][number] => {
      const s = samples.get(rig)!;
      const rise = (s.body?.rise ?? 0)*rig.height;
      const pose = this.risingPose(rig.who, now) ?? (this.gap.has(rig.who) ? rig.rest : null) ?? (rig.kind === "down" ? "defeat" : s.pose);
      const x = s.x + director.punchAt(now), y = s.y + director.punchDownAt(now) + Math.round((passing.steps.get(rig.who) ?? 0)*NEARER*rig.height/unit)*unit;
      // One that lies fallen is out of the light the others stand in.
      const shade = Math.round(Math.min(0,s.value-1)*9 - s.rim*UNLIT) - (rig.kind === "down" && rig !== hero ? 2 : 0) - Math.round(((passing.passed.get(rig.who) ?? 0)+s.behind)*2);
      // With the hall's lamps out, and in the doors of its wall, a foe's eyes are what is seen first. She wears a lamp of her own.
      const dim = rig === hero ? 0 : Math.max(dims, Math.round(s.far*8));
      const open = reduced ? null : this.crackedNow(rig.who, now), edge = rig !== hero && rig.kind === "fighter" && pointed() === rig.who ? LIGHT[place] : null;
      const light = s.flash ? "flash" : s.stone ? "stone" : dim > 0 ? `eyes-${Math.min(8,dim-shade)}` as const : Math.max(-8,shade);
      if (rig === hero && this.fallen !== null) {
        const at = this.fallen.x+x-rig.slot.final();
        return { id: rig.who, pose: "defeat", x: at, y, skew: 0, rotation: 0, rise, flash: s.flash, alpha: s.alpha, box: standWren(stamp, this.hers(fallenBody(this.fallen, reduced ? Infinity : now), now), actor.hands(now), at, y-rise, view, light, s.alpha, s.ground) };
      }
      if (acting && rig === hero) {
        const at = actor.x(now)+x-rig.slot.final(), act = actor.act(now);
        const box = this.act(stamp, at, y, view, light, s.alpha, s.ground, now);
        return { id: rig.who, pose: act === null || act.at === 1 ? "idle" : act.at < .5 ? "attack" : "contact", x: at, y, skew: 0, rotation: 0, rise: 0, flash: s.flash, alpha: s.alpha, box };
      }
      const thrown = reduced || rig !== hero || hero.kind === "down" || pose === "defeat" ? null : struckBody(this.hurt, now);
      if (thrown !== null) return { id: rig.who, pose, x, y, skew: 0, rotation: 0, rise, flash: s.flash, alpha: s.alpha, box: standWren(stamp, this.hers(thrown, now), actor.hands(now), x, y-rise, view, light, s.alpha, s.ground) };
      if (rig === hero && hero.kind !== "down" && pose === "idle") {
        const body = this.hers(actor.stance(now), now, true);
        if (body !== REST) return { id: rig.who, pose, x, y, skew: 0, rotation: 0, rise, flash: s.flash, alpha: s.alpha, box: standWren(stamp, body, actor.hands(now), x, y-rise, view, light, s.alpha, s.ground) };
      }
      const fell = reduced ? null : this.foes.fell(rig.who, now);
      const gone = (x-rig.slot.final())/(unit*Math.max(1,Math.round(rig.height/unit))/tallOf(rig.art)), sunk = reduced ? 0 : this.gap.under(rig.who, now);
      const blow = reduced || rig === hero || (pose === "defeat" && fell === null) || (s.legs !== null && "sets" in s.legs) ? null : this.gap.body(rig.who, now, gone) ?? this.foes.body(rig.who, now, gone);
      const dug = reduced ? null : sunk > 0 ? { man: sunk, heap: 0 } : this.dugIn(rig, now);
      if (this.boss.is(rig.who) && dug === null) {
        const own = this.boss.draws({ hall: round, over: reduced ? null : over, home: rig.slot.final()+this.boss.off(now), y: rig.feetY, height: rig.height, light, alpha: s.alpha, edge, tilt: blow?.tilt ?? 0, still: reduced, wren: actor.busy(now) ? actor.x(now) : samples.get(hero ?? rig)!.x });
        if (own !== null) return { id: rig.who, pose, x: rig.slot.final(), y: rig.feetY, skew: 0, rotation: 0, rise: 0, flash: s.flash, alpha: s.alpha, box: own };
        const { height, down, under = 0, shade } = this.boss.stands(rig.height*(s.far > 0 ? s.size : 1), x-rig.slot.at(now)-this.boss.off(now), unit, now);
        const box = this.blow(stamp, this.boss.picture(this.boss.art(rig.art, now)), { height, under }, pose, blow ?? s.legs, x, y+down-rise, unit, light, s.alpha, s.ground+down, false, open, edge, shade);
        this.boss.wears(blow ?? s.legs ?? STILL, x-rig.slot.final(), y+down-rise-rig.feetY, unit*Math.max(1, Math.round(height/unit))/tallOf(rig.art), now);
        if (!reduced) this.boss.beside(view, bossAt, rig.feetY, rig.height);
        return { id: rig.who, pose, x, y: y+down, skew: 0, rotation: 0, rise, flash: s.flash, alpha: s.alpha, box };
      }
      const comes = reduced ? null : this.foes.comes(rig.who, now), turned = comes === 1, onto = comes !== null && over !== null ? over : stamp, size = (part: number) => ({ height: rig.height*s.size, under: part });
      if (dug !== null) {
        const own = inGround(rig.art) ? plain(rig.art) : rig.art, home = this.foes.off(rig.who, now);
        const box = this.blow(onto, own, size(dug.man), "idle", blow, x, y-rise, unit, light, s.alpha, s.ground, turned, null, edge);
        // The mattock that stands in the heap is the one in his hands until he is gone (2026-12-24: there were two of it).
        if (dug.heap > 0) this.blow(stamp, `${plain(rig.art)}+under`, size(1-dug.heap), dug.man < .9 ? "empty" : "idle", null, rig.slot.final(), y-home.y, unit, light, s.alpha, s.ground-home.y);
        return { id: rig.who, pose, x, y, skew: 0, rotation: 0, rise, flash: s.flash, alpha: s.alpha, box };
      }
      const art = this.artOf(rig, now), stands = blow === null && s.legs === null && art === plain(art);
      // One that is about nothing turns an ear now and then (2026-12-23, as asked: "Wolves turn an ear").
      if (stands && rests && rig.kind === "fighter" && pose === "idle" && familyOf(rig.art) === "beast" && twitch(seedOf(rig.who), Math.floor(now/STEP), EAR) > 0) {
        return { id: rig.who, pose, x, y, skew: 0, rotation: 0, rise, flash: s.flash, alpha: s.alpha, box: this.blow(stamp, `${rig.art}+ear`, size(0), pose, null, x, y-rise, unit, light, s.alpha, s.ground, false, open, edge) };
      }
      const box = stands ? drawFigure(stamp, art, pose, x, y, rig.height*s.size, unit, light, s.alpha, rise, s.ground, open, edge)
        : this.blow(rig.who === stays?.who ? down : onto, art, size(0), fell === null ? pose : "felled", blow ?? s.legs, x, y-rise+(fell === null ? 0 : Math.round(fell**2*lying(`${rig.art}:${Math.max(1, Math.round(rig.height/unit))/tallOf(rig.art)}`))*unit), unit, light, s.alpha, s.ground, turned, open);
      // Poses move the joints on the model lattice. The canvas itself
      // remains upright through a strike or recoil.
      return { id: rig.who, pose, x, y, skew: 0, rotation: 0, rise, flash: s.flash, alpha: s.alpha, box };
    };
    // One that goes by another is drawn over it, one that goes round behind them under them, one on another's back over that one, and Wren in an act, who is among the foes, over them all.
    const order = [...director.rigs.values()].filter(r => now < (this.lasts.get(r.who)?.t0 ?? (r.who === stays?.who ? stays.still : Infinity)) && !this.boss.down(r.who)), rank = (r: Rig) => acting && r === hero ? 2 : passing.steps.has(r.who) ? 1 : samples.get(r)!.behind > 0 || (!reduced && this.boss.is(r.who) && this.boss.isBehind(now)) ? -1 : this.perches(r.who, now) ? .5 : 0;
    const last = [...order].sort((a, b) => rank(a)-rank(b));
    if (stays !== null && now >= stays.still) drawLies((image, x, y, wide, high, alpha) => down(image, x*unit, y*unit, wide*unit, high*unit, alpha), stays.lies, { x: 0, y: 0 });
    for (const rig of last) if (rig.kind === "fighter") {
      const s = samples.get(rig)!;
      shines(stamp, plain(rig.art), s.x, s.y, rig.height*s.size, unit, s.alpha*(1-(this.foes.fell(rig.who, now) ?? 0)));
    }
    const by = new Map(last.map(rig => [rig.who, drawn(rig)]));
    const figures = order.map(r => by.get(r.who)!);
    if (!reduced && hero !== undefined) {
      const wren: Her = { x: acting ? actor.x(now) : samples.get(hero)!.x, y: hero.feetY, tall: hero.height };
      for (const [who, l] of this.lasts) {
        if (now < l.t0) continue;
        if (now >= overAt(l)) {
          // The director has it gone as well, before it is no longer minded here.
          if (!director.rigs.has(who)) this.lasts.delete(who);
          continue;
        }
        const her = l.onto ?? wren, f = fallingAt(l, her, now);
        if (who !== stays?.who || now < stays.still) this.blow(who === stays?.who ? down : stamp, f.art, { height: l.height*f.size, under: 0 }, f.empty ? "empty" : "idle", f.body, f.x, f.y, unit, now < l.lands ? 0 : -2, f.alpha, l.stays === undefined ? l.y : f.y);
        lastPieces(view, l, her);
      }
    }
    if (!reduced && den !== null) {
      this.reaches = this.reaches.filter(o => now < o.lands+ARM_BACK);
      const out = arm(this.behindHer()!.reach);
      if (out !== null) stamp(surface(out), den.x, den.y+den.h-ARM.h*unit, ARM.w*unit, ARM.h*unit);
    }
    if (!reduced) {
      this.boss.fallen(floor, stands, true);
      if (his !== undefined) this.boss.before(view, bossAt, his.feetY, his.height);
      if (his !== undefined) this.boss.sheds(view, bossAt, his.feetY, his.height);
      if (lively) drawPieces(view, actor, "front");
      contact(stamp, figures, acting ? director.fx.filter(f => f.kind !== "throw") : director.fx, now);
      if (lively) drawPieces(view, actor, "over");
      this.gap.dust(view);
      this.contacts = this.contacts.filter(o => now < o.t0+CONTACT.ms);
      for (const o of this.contacts) contactOn(view, o);
      this.thuds = this.thuds.filter(o => now < o.t0+THUD);
      for (const o of this.thuds) burst(view, (now-o.t0)/THUD, o.x, 14, o.x, o.y, o.wide*.9, o.tall*.16, DUSTS);
      for (const o of [...this.sinking.values(), ...this.digging.values()]) if (now < o.t1+DUST) clods(o.till === undefined || over === null ? view : { ...view, stamp: over }, o);
      this.cold = this.cold.filter(o => now < o.t1);
      for (const o of this.cold) coldBreath(view, o);
      if (this.nears !== null) trickle(view, this.nears, w*.7, hero?.feetY ?? view.floor);
      this.flung = this.flung.filter(o => now < o.gone);
      for (const o of this.flung) flungStone(view, o);
      this.spilt = this.spilt.filter(o => now < o.t1);
      for (const o of this.spilt) looseOre(view, o, acting ? actor.x(now) : hero?.slot.final() ?? 0, view.floor-(hero?.height ?? 300)*.42);
    }
    return {
      facts: { t: now, acting: director.lit(), figures, moving: director.moving(now) || lively, renders: ++this.renders },
      ids: this.present(),
    };
  }

  /** One a Mender gets up lies until he is over it, then comes up as from a blow. */
  private risingPose(who: string, now: number): "defeat" | "recover" | null {
    const r = this.rising.get(who);
    if (r === undefined || now >= r.t1) return null;
    return now < r.t0+(r.t1-r.t0)*.5 ? "defeat" : "recover";
  }

  /** A foe in the midst of its blow, or one that does a thing of its own, stood where its idle picture would be, `under` of it (0 to 1) in the ground. */
  private blow(stamp: Stamp, art: string, { height, under }: { readonly height: number; readonly under: number }, pose: string, body: Going | null, x: number, y: number, unit: number, light: Lighting, alpha: number, ground: number, turned = false, open: Cracked | null = null, edge: string | null = null, shade = 1) {
    const k = Math.max(1, Math.round(height/unit))/tallOf(art), a = footing(`${plain(art)}:${k}`);
    const s = body === null && !turned ? posed(`${art}:${pose}:${k}`) : modelOf(art, pose === "empty" || pose === "felled" ? pose : "idle", body ?? undefined).stand(turned, k), seen = buried(s.raster, Math.round(s.raster.h*under)), { w: wide, h: high } = seen;
    if (under >= 1) return { x, y, w: 0, h: 0 };
    const box = { x: Math.round(x/unit+a.x-s.x)*unit, y: Math.round(y/unit-a.up+s.y-high)*unit, w: wide*unit, h: high*unit };
    const floor = shadow(String(Math.round(a.wide*.64*shade)));
    stamp(floor, Math.round(x/unit-floor.width/2)*unit, Math.round(ground/unit-floor.height*.7)*unit, floor.width*unit, floor.height*unit, alpha*.54);
    stamp(surface(open === null ? seen : cracked(seen, open), light), box.x, box.y, box.w, box.h, alpha);
    if (edge !== null) stamp(surface(rimOf(seen, edge)), box.x, box.y, box.w, box.h, alpha);
    return box;
  }

  /** Wren in the pose of her act. */
  private act(stamp: Stamp, x: number, y: number, v: View, light: Lighting, alpha: number, ground: number, now: number) {
    return standWren(stamp, this.hers(this.actor.body(now), now), this.actor.hands(now), x, y, v, light, alpha, ground);
  }
  /** Her as she is at `now`: with little health left she stoops wherever she stands still, and her lamp gutters whatever she does. */
  private hers(body: Body, now: number, still = false): Body {
    const low = lowOf(this.scene), was = this.stoop, to = low && still ? 1 : 0;
    const much = was === null || still && this.level === "off" ? to : was.much+Math.sign(to-was.much)*Math.min(Math.abs(to-was.much), Math.max(0, now-was.t)/SINKS);
    this.stoop = { much, t: now };
    return low || much > 0 ? { ...stooped(body, much, this.level === "off" ? 0 : now), lamp: !low ? 0 : this.level === "off" ? .5 : gutters(now) } : body;
  }
}

/** Wren in a pose, stood by her own place, which her idle picture shares, and the shadow she stands on: each a picture and where it lies. */
export function wrenOn(body: Body, hands: Hands, x: number, y: number, { unit, k }: Pick<View, "unit" | "k">, ground = y) {
  const model = new Model(), a = anchors(String(k));
  wren(model, body, hands);
  const s = model.stand(true, k), { w: wide, h: high } = s.raster;
  const px = x/unit+a.x-(s.x-5*k+3.5*k*.625), py = y/unit-a.up+(s.y+5*k*.25+3.5*k*.5);
  const floor = underfoot(String(Math.round(figure("hero").w*k*.64)));
  return {
    r: s.raster, box: { x: Math.round(px)*unit, y: Math.round(py-high)*unit, w: wide*unit, h: high*unit },
    s: floor, under: { x: Math.round(x/unit-floor.w/2)*unit, y: Math.round(ground/unit-floor.h*.7)*unit, w: floor.w*unit, h: floor.h*unit },
  };
}

/** Draws her so. */
export function standWren(stamp: Stamp, body: Body, hands: Hands, x: number, y: number, view: Pick<View, "unit" | "k">, light: Lighting = 0, alpha = 1, ground = y) {
  const { r, box, s, under } = wrenOn(body, hands, x, y, view, ground);
  stamp(surface(s), under.x, under.y, under.w, under.h, alpha*SHADE);
  stamp(surface(r, light), box.x, box.y, box.w, box.h, alpha);
  return box;
}
