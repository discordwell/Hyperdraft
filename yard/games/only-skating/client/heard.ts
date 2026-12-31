// What of a fight is heard, and when: the cue table (beats.tsx) with a sound laid on each beat that makes one. It reads the
// beats and not the log wherever it can: her trick is heard as her pose has it, its pop, its touch-down and what she does
// between them at their own moments of it (skin/tricks.ts), a landing's count on the steps that count it, a blow on the
// frame it lands. So a picture that is moved takes its sound with it. What a sound is, is audio/patches.ts's.
//
// Every length here is in ms at Normal: at Fast a sound comes as much sooner as what it belongs to (`SoundAsk.after`).

import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { Beat, Cue, CueTable, Settings, SoundAsk, Weight } from "../../../packages/shell/src/game.ts";
import { TURNS_BY } from "../../../packages/shell/src/stage/fx/fx.ts";
import { CROSSES, STAMP } from "../../../packages/shell/src/stage/timing.ts";
import { ACT_LEAD, windowPause } from "../../../packages/shell/src/stage/weight.ts";
import { NOTE_HZ, SWINGS } from "../audio/patches.ts";
import type { SkateSound } from "../audio/patches.ts";
import { game } from "../content/index.ts";
import { part } from "../content/keys.ts";
import { DEBT, DEBT_EV, KINDS, LINE, LINE_EV } from "../mechanics/types.ts";
import { FOE_EV } from "../mechanics/line/foes.ts";
import type { GlyphName, Kind, Shape, SkateObs } from "./shape.tsx";
import { FIG, ZONE, foeAt, mechOf } from "./shape.tsx";
import { FIVES, isFive, type Trick } from "./skin/tricks.ts";
import { fallsFor, hasLegs, treadOf, wornBy } from "./bodies.ts";
import { litBy } from "./boss-comes.ts";
import { PACE } from "./pace.ts";
import { DEALT_AFTER, HOLDS } from "./turns.ts";
import { breathOf } from "./playback.ts";
import { ROUNDS, firstRound, roundMs } from "./rounds.ts";
import { SLAM_LANDS, isRound, trickFor } from "./skin/plays.ts";
import { BOOT, DIE, LEAVES, goesOver } from "./skin/below/names.ts";
import { THROWN } from "./blows.ts";
import { crowdSound, debtSound } from "./sounds.ts";

/**
 * How long a ms at Normal lasts at the speed the player has set, half of one at Fast. The shell hurries when a sound
 * begins (`SoundAsk.after`) and not the sound, and tells a cue table nothing of it, so audio.ts says it here: a landing's way
 * up is picked and begun by it, for its cue goes on past the blow it leads to (and `SoundAsk.lands` counts from a cue's end).
 */
let pace = 1;
export const goesAt = (speed: Settings["speed"]): void => void (pace = speed === "fast" ? 0.5 : 1);

type At = Parameters<CueTable<Shape>["beats"]>[1];
type Ask = Omit<SoundAsk, "sound"> & { readonly sound: SkateSound | (typeof FIVES)[number] | (string & {}) };
type BeatOf<K extends Beat["beat"]> = Extract<Beat, { readonly beat: K }>;
const HERO = FIG.hero;

// ---- the line's notes ----------------------------------------------------------------------------------------------------

/** The scale the line climbs, D4 up: the five notes that the track's two halves, over G and over D, both have. */
export const SCALE = [293.66, 329.63, 392, 440, 493.88, 587.33, 659.26, 783.99, 880, 987.77] as const;
const rateOf = (step: number): number => SCALE[Math.min(SCALE.length - 1, Math.max(0, step))]! / NOTE_HZ;

/**
 * The note of the line's trick number `n` (from 1): the more tricks, the higher; and the more the multiplier, the more
 * notes go up with it, a second from ×1.5 and a third from ×3. So how good a line is, is heard before it is read.
 */
export function noteOf(n: number, times: number, after: number, gain = 0): readonly Ask[] {
  const above = times >= 3 ? [2, 4] : times >= 1.5 ? [2] : [];
  return [{ sound: "line.note", rate: rateOf(n - 1), after, gain }, ...above.map((up, i): Ask => ({ sound: "line.note", rate: rateOf(n - 1 + up), after: after + 62 * (i + 1), gain: gain - 4 - 2 * i }))];
}

/** The line as an observation has it: how many tricks, and what they would be multiplied by. */
function lineAt(o: SkateObs | null | undefined): { readonly tricks: number; readonly times: number } | null {
  const line = mechOf(o ?? null)?.line;
  return line === undefined ? null : { tricks: line.cards.length, times: line.lands[0]?.landing.times ?? 1 };
}

/** A trick of the kind pushes the wheel of No Brakes on: a step higher for each that has been counted this turn. */
function wheelAsks(at: At): readonly Ask[] {
  const now = mechOf(at.obs ?? null)?.line.wheel, had = mechOf(at.before ?? null)?.line.wheel;
  if (now == null || now.kind === null || now.next <= (had?.next ?? 1)) return [];
  return [{ sound: "wheel.on", after: FLIGHT, rate: Math.min(1.9, 0.86 + 0.09 * (now.next - 2)) }];
}

/** Each trick she does while a Gunner stands drops a shell into the next of his gun's six slots; with them full he fires, and that is his shot. */
function shellAsks(at: At): readonly Ask[] {
  const now = mechOf(at.obs ?? null)?.line, had = mechOf(at.before ?? null)?.line;
  if (now?.management.long == null || had?.management.long == null || now.tricksThisTurn <= had.tricksThisTurn) return [];
  return [had.management.long.left > 0 ? { sound: "foe.shell", after: FLIGHT + 60, rate: 1.24 - 0.04 * had.management.long.left } : { sound: "foe.shot", after: FLIGHT, dip: 5 }];
}

// ---- a trick --------------------------------------------------------------------------------------------------------------

/** The kinds a trick is heard as, the one it is most first. */
export function voicesOf(t: Trick): readonly Kind[] {
  const out: Kind[] = [];
  if (t.grind !== null) out.push("grind");
  if (Math.abs(t.flips) + Math.abs(t.shove) > 0) out.push("flip");
  if (t.grab !== null) out.push("hands");
  if (Math.abs(t.turns) > 0) out.push("spin");
  return out;
}

/** When each thing of a trick is, as a share of its length (skin/tricks.ts `inTheAir`, `onTheRail`, with the way back to her place behind them). */
const WAY = 0.74;
const AIR = { pop: 0.15 * WAY, voice: 0.22 * WAY, grab: 0.3 * WAY, down: 0.79 * WAY } as const;
const RAIL = { pop: 0.1 * WAY, on: 0.23 * WAY, off: 0.76 * WAY, down: 0.91 * WAY } as const;

/** A trick as it is done: the tail struck, what she does up there or along the iron, the trucks down and the wheels going on. */
export function trickAsks(t: Trick, ms: number, from: number): readonly Ask[] {
  const at = (share: number): number => Math.round(from + ms * share), low = t.air < 0.15;
  switch (t.act) {
    case "bail":
      return [{ sound: "line.bail", after: at(0.03), dip: 7 }];
    case "brace":
      return [];
    // Up on its tail and into her hands; what it takes is heard as it lands (`hitAsks`).
    case "guard":
      return [{ sound: "mark.grip", after: from + 120, gain: -6 }];
    case "look":
    case "nod":
      return [{ sound: "card.slide", after: at(0.05), gain: 2 }];
    case "slide":
      return [{ sound: "board.push", after: at(0.02), rate: 0.9 }];
    // Off, and in again on the other side.
    case "lap":
      return [{ sound: "board.push", after: at(0.05) }, { sound: "board.roll", after: at(0.52) }];
    case "raise":
      // She stamps the tail and catches the board.
      return [{ sound: "board.pop", after: at(0.1) }, { sound: "mark.grip", after: at(0.3) }];
    case "plant":
      return [{ sound: "board.pop", after: at(0.13 * WAY) }, { sound: "trick.hands", after: at(0.24 * WAY) }, { sound: "board.down", after: at(0.86 * WAY) }, { sound: "board.roll", after: at(0.88 * WAY) }];
    case "trick": {
      const voices = voicesOf(t);
      if (t.grind !== null) {
        const more = voices.slice(1, 2);
        return [
          { sound: "board.pop", after: at(RAIL.pop), gain: -2 },
          { sound: "trick.grind", after: at(RAIL.on) },
          ...more.map((k): Ask => ({ sound: `trick.${k}`, after: at(k === "flip" ? RAIL.pop : RAIL.off), gain: -4 })),
          { sound: "board.down", after: at(RAIL.down) },
          { sound: "board.roll", after: at(RAIL.down + 0.02) },
        ];
      }
      if (voices.length === 0 && low) return [{ sound: "board.push", after: at(0.05) }];
      return [
        ...(low ? [] : [{ sound: "board.pop", after: at(AIR.pop) } satisfies Ask]),
        ...voices.slice(0, 2).map((k, i): Ask => ({ sound: `trick.${k}`, after: at(k === "hands" ? AIR.grab : AIR.voice), gain: -4 * i, ...(k === "spin" && Math.abs(t.turns) >= 1.5 ? { rate: 1.16 } : {}) })),
        { sound: "board.down", after: at(AIR.down), ...(low ? { gain: -5 } : {}) },
        { sound: "board.roll", after: at(AIR.down + 0.02) },
      ];
    }
    default:
      return [];
  }
}

/** A trick gone by again in a landing: its note, and its kind in a tenth of a second. */
const againAsks = (t: Trick, n: number, times: number, from: number): readonly Ask[] => {
  const [kind] = voicesOf(t);
  return [...noteOf(n, times, from, 1), { sound: kind === undefined ? "board.down" : `again.${kind}`, after: from, ...(kind === undefined ? { gain: -6 } : {}) }];
};

// ---- a landing ------------------------------------------------------------------------------------------------------------

/** How long the music is gone after each `dip`, ms: it is on its way back by then. */
const DIPPED = 160;
/** Deep enough that nothing is left of it. */
const GONE = 40;

/**
 * No music and no air for `ms` from `after`: the last blow of a fight and her fall are heard alone (docs/yard/only-skating/polish.md,
 * the grammar 7), and it comes back with the next page. The shell lets it go for a moment at a time (asked, 2026-12-23).
 */
const hushed = (after: number, ms: number): readonly Ask[] => Array.from({ length: Math.ceil(ms / DIPPED) }, (_, i): Ask => ({ sound: "hush", after: after + i * DIPPED, dip: GONE }));

/** The size of a landing's blow, 1 to 4, by how much of the biggest it is (playback.ts `forceOf`). */
export const sizeOf = (force: number): 1 | 2 | 3 | 4 => (force < 0.25 ? 1 : force < 0.5 ? 2 : force < 0.78 ? 3 : 4);
/** How far the music sinks under each. */
const DIPS = { 1: 5, 2: 8, 3: 12, 4: 18 } as const;
/** How long each way up to the blow is, in ms, as it is drawn. */
const RISES = [["land.rise.3", 510], ["land.rise.2", 400], ["land.rise.1", 290]] as const;

/** Her poses in one cue: a landing's line and its blow, or a trick by itself. `strikes`: a landing worth nothing comes down on the stone and on nobody. `four`: it is an Ultimate. `lands`: when the blow falls. */
function poseAsks(poses: readonly BeatOf<"pose">[], at: At, strikes: boolean, four = false, lands = 0): readonly Ask[] {
  const out: Ask[] = [];
  // A landing that went round is counted by its rounds: she rides each of them again, and the wheel is heard with its note.
  const falls = poses.some((p) => p.pose.startsWith("slam")), again = (p: BeatOf<"pose">): boolean => falls && isRound(p.pose);
  const line = poses.filter((p) => p.pose.startsWith("line/") || again(p));
  const last = lineAt(at.before) ?? { tricks: line.length, times: 1 };
  if (line.length > 0) out.push({ sound: "land.breath", after: line[0]!.after ?? 0 });
  line.forEach((p, i) => {
    // The last of them stands where its trick stood as it went on the line; the multiplier grows to what it lands with.
    const n = Math.max(1, Math.min(SCALE.length, Math.max(last.tricks, line.length)) - (line.length - 1 - i));
    const times = 1 + (last.times - 1) * ((i + 1) / line.length), after = p.after ?? 0;
    out.push(...(again(p) ? [...noteOf(n, times, after, 1), { sound: "wheel.on", rate: Math.min(1.7, 1 + 0.08 * i), after, gain: 3 }] : againAsks(trickFor(p.pose), n, times, after)));
  });
  for (const p of poses) {
    if (p.pose.startsWith("line/") || again(p)) continue;
    // A boss who goes over by himself is heard as he goes (`defeatAsks`).
    if (p.pose === DIE && goesOver(foeAt(at, p.who))) out.push({ sound: "boss.falls", dip: GONE });
    if (p.pose.startsWith("slam")) {
      // She is up for the breath before it.
      const breath = breathOf(line.length, line.filter(again).length), from = (p.after ?? 0) + breath, wind = (p.ms === undefined ? lands - (p.after ?? 0) : p.ms * SLAM_LANDS) - breath, rise = RISES.find(([, ms]) => ms <= wind * pace + 30) ?? RISES[2];
      // It begins as the count's breath is over and never in it: a short way up is the quicker one.
      const rate = Math.min(1.7, Math.max(1, rise[1] / (wind * pace)));
      if (!strikes) {
        out.push({ sound: "board.down", after: Math.round(from + wind) }, { sound: "board.roll", after: Math.round(from + wind + 15) });
        continue;
      }
      if (line.length === 0) out.push({ sound: "land.breath", after: Math.max(0, from - 200) });
      // Four of a kind: three light up on her way down at the top of the scale, and the fourth is the blow (sum.tsx `FourLit`).
      if (four) out.push(...[5, 7, 9].map((step, i): Ask => ({ sound: "line.note", rate: rateOf(step), after: Math.max(0, Math.round(from + wind - (3 - i) * 70)), gain: 3 })));
      // The music goes out of the street with the air.
      out.push({ sound: rise[0], after: Math.max(0, Math.round(from + wind - rise[1] / (rate * pace))), dip: 9, ...(rate === 1 ? {} : { rate }) });
      continue;
    }
    if (isFive(p.pose)) out.push({ sound: p.pose, after: p.after ?? 0, dip: 10 });
    else if (p.who === HERO && p.pose !== "five_over") out.push(...trickAsks(trickFor(p.pose), p.ms ?? trickFor(p.pose).ms, p.after ?? 0));
  }
  return out;
}

// ---- blows ----------------------------------------------------------------------------------------------------------------

const SIZE: Readonly<Record<Weight, 1 | 2 | 3 | 4>> = { small: 1, medium: 2, heavy: 3, boss: 4 };

/** How much of a blow on her it is, 1 to 3, against the health she has in all. */
export const hurtOf = (amount: number, most: number): 1 | 2 | 3 => (amount >= Math.max(16, most * 0.24) ? 3 : amount >= Math.max(7, most * 0.1) ? 2 : 1);


/** What each shoots with, and what is heard before it: a rifle and its bolt; the Pay Wagon's gun; the Cook's fire. */
function shotAsks(b: BeatOf<"attack">, at: At): readonly Ask[] {
  const leaves = Math.max(0, ACT_LEAD[b.weight] - 24), who = foeAt(at, b.who);
  if (who === "cook") return [{ sound: "foe.flame", after: Math.max(0, leaves - 70), dip: 7 }];
  if (who === "pay_wagon") return [{ sound: "foe.breech" }, { sound: "foe.cannon", after: leaves, dip: 12 }];
  return [{ sound: "foe.bolt" }, { sound: "foe.shot", after: leaves, dip: 5 }];
}

/** A swing of a size, at its loudest as the cue it is laid on ends: with the blow, however far he has to come for it. */
const swingAsk = (size: 1 | 2 | 3 | 4): Ask => ({ sound: `foe.swing.${size}`, lands: SWINGS[size] });

/**
 * The Crusher's two steel plates meeting on her. On a line that rides both of them close, twice as big, and are heard once
 * more off the walls.
 */
const CLAPS: Readonly<Record<string, readonly Ask[]>> = {
  club: [{ sound: "foe.press", gain: -2 }],
  cue: [{ sound: "foe.press", rate: 0.9 }],
  cueRiding: [{ sound: "foe.press", rate: 0.74, gain: 3 }, { sound: "foe.press", rate: 0.92, after: 24 }, { sound: "foe.press", rate: 0.8, gain: -11, after: 190 }],
};

/** One comes for her: his boots, and what he swings, at its loudest as it lands; or he shoots, and it is heard as it leaves. */
function comesAsks(b: BeatOf<"attack">, cue: Cue<GameEvent>, at: At): readonly Ask[] {
  if (b.swing === "shot" && b.hits > 0) return shotAsks(b, at);
  const size = SIZE[b.weight];
  // One who does not strike only moves.
  if (b.hits === 0) return [{ sound: `foe.comes.${size}`, gain: -3 }];
  // His boots as he sets out, and none where he stands beside her since the blow before, or never leaves his place for it, nor
  // where he goes on legs of his own: then he is heard at each foot he sets down, by the picture (skin/figures.ts).
  const walks = b.there === true || (b.with === BOOT && b.swing === "sweep") || (at.level !== "off" && hasLegs(foeAt(at, b.who) ?? ""));
  const who = foeAt(at, b.who), own: readonly Ask[] = who === "framer" ? [{ sound: "foe.scrap", gain: -2 }] : who === "bedtime" ? [{ sound: "foe.creaks" }] : [];
  // Who blows at her is heard, two reeds that do not agree, as low as he is wide.
  if (b.sends === "blare" && at.level !== "off") return [{ sound: "mark.whistled", rate: 0.42, gain: 5, after: 170 }];
  return [...(walks ? [] : [{ sound: `foe.comes.${size}`, ...((b.raises ?? 0) > 0 ? { after: b.raises! } : {}) } satisfies Ask]), ...(at.level === "off" ? [] : [...own, swingAsk(size)])];
}

type EventCue = Extract<Cue<GameEvent>, { readonly t: "event" }>;

/** The attack the foe whose act this cue is in makes, as the cue table has it. */
function attackAt(base: CueTable<Shape>, cue: EventCue, at: At): BeatOf<"attack"> | null {
  const i = cue.within.findLastIndex((b) => b.block === "enemyAct");
  if (i < 0) return null;
  return base.beats({ t: "block", block: cue.within[i]!, edge: "start", within: cue.within.slice(0, i) } as Cue<GameEvent>, at).find((b): b is BeatOf<"attack"> => b.beat === "attack") ?? null;
}

/** She is on the stones (beats.ts `ENDS_HER`: its body meets them 220 into the sound), and then the run is heard to be over, on across the turn of the page. */
const herEnd = (after: number): readonly Ask[] => [{ sound: "her.falls", after: after + 325 }, { sound: "run.lost", after: after + 635, dip: GONE }];

/** Whether this blow leaves her nothing: her health is told right after it. */
function endsHer(cue: EventCue): boolean {
  const next = besideOf(cue).after.find((e) => "e" in e && e.e === "hp" && e.unit.unit === "player");
  return next !== undefined && "e" in next && next.e === "hp" && next.after <= 0;
}

/** How much deeper a blow on her is heard for each debt she owes the gods, from one who has sworn to collect them (his trait: 3 more for each). */
const SWORN = { who: "oathless", deeper: 0.07, most: 4 } as const;
const deepOf = (who: string | undefined, at: At): Pick<Ask, "rate"> => {
  const owed = who === SWORN.who ? Math.min(SWORN.most, (at.before ?? at.obs)?.gods.owed.length ?? 0) : 0;
  return owed === 0 ? {} : { rate: 1 - SWORN.deeper * owed };
};

function hitAsks(b: BeatOf<"hit">, base: CueTable<Shape>, cue: EventCue, at: At): readonly Ask[] {
  const after = b.after === undefined ? {} : { after: b.after };
  // What a fall costs her is heard in the fall (`poseAsks`).
  if (b.who === HERO && cue.event.e === "mech") return [];
  if (b.who === HERO) {
    const e = cue.event.e === "hit" ? cue.event : null, most = (at.before ?? at.obs)?.run.maxHp ?? 60;
    const by = attackAt(base, cue, at), claps = by !== null && foeAt(at, by.who) === "mummer" ? (CLAPS[by.with ?? "club"] ?? []).map((ask): Ask => ({ ...ask, after: (b.after ?? 0) + (ask.after ?? 0) })) : [];
    // It has bitten, and the plates on its back rattle for the others.
    const rattles: readonly Ask[] = by?.swing === "bite" && by.with === "order" ? [{ sound: "foe.rattles", after: (b.after ?? 0) + 130 }] : [];
    if (b.blocked) return [{ sound: `her.block.${hurtOf(e?.amount ?? b.amount, most)}`, dip: 3, ...after }, ...claps, ...rattles];
    const size = hurtOf(b.amount, most);
    // However little it is, the one that ends her is the hardest there is; and then she is down.
    if (endsHer(cue)) return [{ sound: "her.hurt.3", dip: GONE, ...after }, ...claps, ...hushed((b.after ?? 0) + DIPPED, 1000), ...herEnd(b.after ?? 0)];
    return [
      { sound: `her.hurt.${size}`, dip: [4, 7, 12][size - 1]!, ...(by === null ? {} : deepOf(foeAt(at, by.who), at)), ...after },
      ...((e?.absorbed ?? 0) > 0 ? [{ sound: `her.block.${hurtOf(e!.absorbed, most)}`, gain: -5, ...after } satisfies Ask] : []),
      ...claps,
      ...(by?.swing === "bite" ? [{ sound: "foe.bite", ...after } satisfies Ask] : []),
      ...rattles,
    ];
  }
  const { plate } = wornBy(foeAt(at, b.who) ?? "");
  const block: readonly Ask[] = b.blocked ? [{ sound: "foe.block", ...after }] : plate === undefined ? [] : [{ sound: plate, ...after }];
  if (b.force === undefined) return b.blocked ? block : [{ sound: "her.strike", ...after }, ...block];
  const size = sizeOf(b.force), row = Math.min(4, struckBefore(cue)), last = cue.event.e === "hit" && cue.event.target.unit === "enemy" && fellsLast(cue, cue.event.target.uid, at);
  // One that goes on to the next is a step higher each time; the last blow of a fight takes the music with it.
  return [{ sound: `land.hit.${size}`, dip: last ? GONE : DIPS[size], ...(row === 0 ? {} : { rate: 1 + 0.06 * row }), ...(b.blocked ? { gain: -4 } : {}), ...after }, ...block, ...(last ? hushed((b.after ?? 0) + DIPPED, 1000) : [])];
}

type Beside = EventCue["within"][number]["children"];
/** What stands in the log beside an event, before it and after it, in the block it is in. */
function besideOf(cue: EventCue): { readonly before: Beside; readonly after: Beside } {
  const all = cue.within.at(-1)?.children ?? [], i = all.indexOf(cue.event);
  return { before: all.slice(0, Math.max(0, i)), after: all.slice(i + 1) };
}

/** How many of them her landing has struck before this one. */
const struckBefore = (cue: EventCue): number => besideOf(cue).before.filter((e) => "e" in e && e.e === "hit" && e.attack && e.target.unit === "enemy").length;

/** Whether this is the last of them, `uid`, and he goes with it: nobody goes after him, and it leaves no fight behind. */
function fellsLast(cue: EventCue, uid: number, at: At): boolean {
  if (at.obs === null || at.obs.screen.view === "encounter") return false;
  const { after } = besideOf(cue), gone = after.filter((e) => "e" in e && e.e === "defeated");
  return (cue.event.e === "defeated" || gone.length > 0) && gone.every((e) => "e" in e && e.e === "defeated" && e.enemy === uid);
}

/** Whether the blow that felled him laid him down as it landed: his end is heard there, and his going is not. */
function liesAlready(base: CueTable<Shape>, cue: EventCue, who: string, at: At): boolean {
  const all = besideOf(cue).before, hit = all.findLast((e) => "e" in e && e.e === "hit" && e.target.unit === "enemy" && FIG.foe(e.target.uid) === who);
  return hit !== undefined && "e" in hit && base.beats({ ...cue, event: hit }, at).some((b) => b.beat === "defeat" && b.who === who);
}

/** When in each fall his body meets them (audio/patches.ts); and what he wears shuts so much later. */
const BODY = { falls: 245, last: 310, worn: 190 } as const;
/** How far into the sound of what is heard last of a boss that is: his lid goes over on the stones, his rod breaks; the gun comes down across him 260 after he has, and a hammer out of an open hand 250. */
const LAST_OF: Readonly<Record<NonNullable<ReturnType<typeof wornBy>["lies"]>, number>> = { "foe.door": BODY.worn, "foe.heap": BODY.worn, "foe.lid": 380, "foe.rod": 10, "foe.gun": BODY.worn, "foe.hammer": BODY.worn };

function defeatAsks(b: BeatOf<"defeat">, base: CueTable<Shape>, cue: Cue<GameEvent>, at: At, beats: readonly Beat[]): readonly Ask[] {
  // Her own is heard with the blow that ends her (`hitAsks`).
  if (b.who === HERO || cue.t !== "event") return [];
  const hit = beats.find((x): x is BeatOf<"hit"> => x.beat === "hit" && x.who === b.who);
  // One that goes over to lie there and get up again is the cue table's own (`case.floor`).
  if (b.how === "down" && hit === undefined) return [];
  // A Bailiff who is paid walks: his boots, one for each step he goes (skin/theatre.tsx `GOES`).
  if (b.how === "flee") return at.level !== "off" && b.by?.pose === LEAVES ? (hasLegs(foeAt(at, b.who) ?? "") ? [] : [{ sound: "foe.runs", after: Math.round(b.by.ms * 0.18), rate: 0.7 }]) : [b.by === undefined ? { sound: "foe.runs" } : { sound: "foe.runs", rate: 1.3, gain: -3 }];
  if (hit === undefined && liesAlready(base, cue, b.who, at)) return [];
  const uid = cue.event.e === "defeated" ? cue.event.enemy : cue.event.e === "hit" && cue.event.target.unit === "enemy" ? cue.event.target.uid : null;
  const last = uid !== null && fellsLast(cue, uid, at);
  // In the blow's own cue he goes over once its stop is done, slower where the replay goes slower; else he falls here and now.
  const slow = beats.findLast((x): x is BeatOf<"pace"> => x.beat === "pace")?.rate ?? 1;
  const lies = (body: number): number => (hit === undefined ? 0 : Math.max(0, Math.round(((hit.after ?? 0) + windowPause(hit.amount, hit.by, hit.force) + fallsFor(foeAt(at, b.who) ?? "")) / slow - body)));
  // What goes over where it stands is down by now, and was heard (`poseAsks`).
  if (b.weight === "boss" && at.level !== "off" && goesOver(foeAt(at, b.who))) return [];
  const worn = wornBy(foeAt(at, b.who) ?? "").lies;
  if (b.weight === "boss") return [{ sound: "boss.falls", dip: last ? GONE : 16 }, ...(worn === undefined || at.level === "off" ? [] : [{ sound: worn, after: lies(LAST_OF[worn]) } satisfies Ask])];
  const shuts: readonly Ask[] = worn === undefined ? [] : [{ sound: worn, after: lies(BODY.worn) }];
  return [last ? { sound: "foe.last", after: lies(BODY.last), dip: GONE } : { sound: `foe.falls.${Math.min(3, SIZE[b.weight])}`, after: lies(BODY.falls) }, ...shuts];
}

// ---- what is put on somebody ------------------------------------------------------------------------------------------------

/** A stamp on her that is hers to be glad of. */
const HERS: ReadonlySet<string> = new Set<GlyphName>(["grip", "held", "closing", "upgrade"]);
/** And one with a voice of its own: how it is done to her. */
const DONE_TO_HER: Readonly<Partial<Record<GlyphName, SkateSound>>> = { whistled: "mark.whistled", grabbed: "mark.grabbed", roped: "mark.roped", sand: "mark.sanded" };

function stampAsks(b: BeatOf<"status">): readonly Ask[] {
  if (b.delta <= 0) return [];
  if (b.who !== HERO) return [{ sound: b.glyph === "gold" ? "coin.spent" : "mark.foe" }];
  switch (b.glyph) {
    // The golden hand's coin falls in its own sound; what she tells the crowd is answered by the crowd; a fall is heard as she falls.
    case "gold":
    case "wipeout":
      return [];
    default:
      // One that comes across to her is heard as it is there.
      return (KINDS as readonly string[]).includes(b.glyph) ? [] : [{ sound: HERS.has(b.glyph) ? "mark.grip" : (DONE_TO_HER[b.glyph as GlyphName] ?? "mark.her"), ...(b.by === undefined ? {} : { after: CROSSES.stamp - STAMP.land }) }];
  }
}

// ---- the log's own moments ----------------------------------------------------------------------------------------------------

/** The coin a moment gives, told into her palm. */
const coinSound = (n: number): SkateSound => (n < 0 ? "coin.spent" : n >= 20 ? "coin.many" : "coin.few");

/** How long a page takes to be there, ms. */
const PAGE = 220;
/** How long before its end a way over the map begins to be heard (audio/patches.ts `map.ride`: the knock in the ring is its end). */
const MAP_RIDE = 320;
/** How long a cue holds the page for what it shows. */
const heldFor = (beats: readonly Beat[]): number => beats.reduce((ms, b) => (b.beat === "hold" ? ms + b.ms : ms), 0);

/** Whether she has ridden over the map to the page that turns now: then its turning is heard already (audio.ts `turned`). */
let rides = false;
export function rodeThere(): boolean {
  const did = rides;
  rides = false;
  return did;
}

/** How many cards the page after the fight offers her. */
function offered(at: At): number {
  const screen = at.obs?.screen;
  return screen?.view === "reward" && screen.choice.choice === "card" ? screen.choice.options.length : 0;
}

/** Those cards come in, the first after `after` ms, and are turned over one by one. */
const dealtAsks = (at: At, after: number): readonly Ask[] =>
  Array.from({ length: offered(at) }, (_, i): readonly Ask[] => [{ sound: "card.slide", after: after + 70 * i, rate: 1 + 0.05 * i }, { sound: "card.flip", after: after + 240 + 70 * i, rate: 1 + 0.05 * i }]).flat();

/** They close in on her as she rides by: one boot, and a fist that ends as it lands. Her ride is held as long as that takes (beats.tsx `HOLD.ride`). */
function closeIn(cue: EventCue, beats: readonly Beat[]): readonly Ask[] {
  const [next] = besideOf(cue).after;
  if (heldFor(beats) === 0 || next === undefined || !("e" in next) || next.e !== "hit") return [];
  return [{ sound: "foe.comes.1", after: 40, gain: -3 }, swingAsk(1)];
}

const isBoss = (caseId: string): boolean => game.content.cases[caseId as keyof typeof game.content.cases]?.tier === "boss";

/** A boss comes into the fight: on his feet a step, and then another; the Pay Wagon on its tracks, as the stage rolls it in; the Gatehouse Clock is there already, and its bell is struck once; so is the Giant, who has a hammer to put down (boss-comes.ts). */
function bossIn(caseId: string, at: At): readonly Ask[] {
  if (!isBoss(caseId)) return [];
  const screen = at.obs?.screen, is = (who: string): boolean => screen?.view === "encounter" && screen.enemies.some((e) => e.enemy === who);
  const lit = screen?.view === "encounter" ? screen.enemies.map((e) => litBy(e.enemy as string)).find((x) => x !== null) : undefined;
  if (lit) return at.level === "off" ? [{ ...lit.land, dip: 9 }] : [{ ...lit.lift, after: lit.lifts }];
  return [is("pay_wagon") ? { sound: "boss.rolls", after: 330, dip: 9 } : { sound: "boss.step", after: 620, dip: 9 }];
}

/** Her way over the map: a push, and then her wheels until she stops in the ring. */
function rideAsks(beats: readonly Beat[]): readonly Ask[] {
  const way = heldFor(beats);
  if (way < MAP_RIDE) return [];
  rides = true;
  // To a boss: the drum stops as she pushes off, the radio is noise and then nothing, and her wheels are all there is until they stop.
  if (way === HOLDS.gate) return [{ sound: "gate.quiet", dip: GONE, ...(pace < 1 ? { rate: 1.5 } : {}) }, ...hushed(DIPPED, way - DIPPED)];
  return [{ sound: "board.push", gain: -3 }, { sound: "map.ride", after: way - MAP_RIDE }];
}

/** What an event says that no beat does. */
function eventAsks(cue: EventCue, at: At, beats: readonly Beat[]): readonly Ask[] {
  const e = cue.event, fight = at.view.encounter !== null && at.view.encounter !== undefined, won = cue.within.some((b) => b.block === "encounterEnd");
  switch (e.e) {
    case "mech": {
      const own = crowdSound(e) ?? debtSound(e);
      if (own !== null) return [{ sound: own }];
      if (e.by === LINE && e.ev === LINE_EV.rode) return closeIn(cue, beats);
      // A round: the first of a fight is told by the wheel alone, and then she comes past.
      if (e.by === LINE && e.ev === LINE_EV.round) {
        const first = firstRound(e, at.before), breath = at.level !== "off" && first ? ROUNDS.breath : 0;
        return [...(breath === 0 ? [] : [{ sound: "wheel.on", rate: 0.8, gain: -3 } satisfies Ask, ...hushed(0, breath)]), { sound: "wheel.round", after: breath, rate: Math.min(1.8, (ROUNDS.ms[0] / roundMs(e, first)) ** 0.7), dip: 6 }];
      }
      if (e.by === LINE && (e.ev === LINE_EV.decayed || e.ev === FOE_EV.polished)) return [{ sound: "line.fall" }];
      return e.by === DEBT && e.ev === DEBT_EV.letGo ? [{ sound: "debt.goes", dip: 8 }] : [];
    }
    case "shuffled":
      return e.from === "discard" ? [{ sound: "cards.shuffle" }] : [];
    case "energy":
      // A point she has not got back after a fall goes out by itself.
      if (fight && e.delta < 0 && cue.within.at(-1)?.block === "turnStart") return [{ sound: "energy.gone" }];
      return fight && e.delta > 0 ? Array.from({ length: Math.min(6, e.delta) }, (_, i): Ask => ({ sound: "energy.back", after: 70 * i, rate: 1 + 0.12 * i })) : [];
    // In a fight her coin is the golden hand's, and what a foe takes is stamped on him. What a fight pays is told out coin by
    // coin once its page is in, each a step higher.
    case "gold":
      if (won && e.delta > 0) return Array.from({ length: Math.min(8, e.delta) }, (_, i): Ask => ({ sound: "coin.tick", after: PAGE + 40 * i, rate: 1 + 0.055 * i }));
      return fight ? [] : [{ sound: coinSound(e.delta) }];
    // A page that shows a thing on its way to her holds for it: it is heard as it is there.
    case "relic":
      return [{ sound: "part.on", after: Math.max(0, heldFor(beats) - 285) }, ...(e.relic === part("no_brakes") && heldFor(beats) > 0 ? [{ sound: "board.down", after: HOLDS.wheel * 0.2, gain: -6 }, { sound: "wheel.round", after: HOLDS.wheel * 0.24, rate: 1.1, gain: -3 }] : []), ...(at.before?.screen.view === "reward" ? dealtAsks(at, heldFor(beats)) : [])];
    case "cardGained": {
      if (fight) return [];
      const way = heldFor(beats);
      // While hers is on its way the two she did not take drop off the page.
      return [{ sound: "card.taken", after: way }, ...(way === 0 ? [] : [0, 1].map((i): Ask => ({ sound: "card.slide", after: 35 * i, rate: 0.84 - 0.05 * i, gain: -4 })))];
    }
    case "cardRemoved":
      // What was hers for one fight only goes with the fight.
      return fight || won ? [] : [{ sound: "card.gone" }];
    case "cardUpgraded":
      // On its page the card comes to the middle first and is heard as it turns over (closer.tsx).
      return [{ sound: "card.fixed", after: heldFor(beats) === 0 ? 0 : PACE.short }];
    case "encounterStarted":
      // Into a boss's fight she rolls, on her wheels alone, and then he takes a step.
      return [{ sound: isBoss(e.case) ? "board.roll" : "board.push" }, ...bossIn(e.case, at)];
    case "encounterEnded":
      // The cards she may take one of come in and are turned over, with the coin, over the sound of a fight won. One that
      // wins the run is heard as the run's.
      if (e.result !== "victory" || at.obs?.screen.view === "over") return [];
      return [{ sound: "fight.won", after: 120 }, ...dealtAsks(at, DEALT_AFTER)];
    case "runEnded":
      // The last of them is still falling as the page turns; one lost is heard from the blow that ends her on (`herEnd`).
      return e.result === "won" ? [{ sound: "run.won", after: 420, dip: 14 }] : [];
    case "hp": {
      // What ends her without a blow.
      const struck = besideOf(cue).before.at(-1);
      return e.unit.unit === "player" && e.after <= 0 && !(struck !== undefined && "e" in struck && struck.e === "hit") ? herEnd(0) : [];
    }
    default:
      return [];
  }
}

/** Which of the cards that come to the hand, or leave it, together this one is, from 0. */
function rowAt(cue: Cue<GameEvent>, way: "from" | "to"): number {
  if (cue.t !== "event") return 0;
  const row = cue.within.at(-1)?.children.filter((e) => "e" in e && e.e === "cardMoved" && e[way] === "hand") ?? [];
  return Math.min(7, Math.max(0, row.indexOf(cue.event)));
}

/** A card's flight: drawn, each of a hand a little higher than the one before, and heard again as it is edge on; played; or put away, each a little lower. */
function cardAsks(b: BeatOf<"card">, cue: Cue<GameEvent>): readonly Ask[] {
  if (b.to === ZONE.hand) {
    const rate = 1 + 0.035 * rowAt(cue, "to");
    return [{ sound: "card.draw", rate }, ...(b.turns === true ? [{ sound: "card.flip" as const, after: (FLIGHT * TURNS_BY) / 2, rate, gain: -5 }] : [])];
  }
  if (b.to === ZONE.line) return [{ sound: "card.play" }];
  return [b.to === ZONE.exhausted ? { sound: "card.gone" } : { sound: "card.slide", rate: 1 - 0.03 * rowAt(cue, "from") }];
}

/** How long a card is on its way: to the line, or out of the pile. */
const FLIGHT = 200;

/** Whether she rides on here: the turn is over and nothing is landed. She is off as it is pressed, whatever her ride sets going first. */
const ridesOn = (cue: Cue<GameEvent>): boolean => cue.t === "block" && cue.edge === "start" && cue.block.block === "endTurn" && cue.block.children.some((e) => "e" in e && e.e === "mech" && e.by === LINE && e.ev === LINE_EV.rode);

/**
 * Whether their boots start here: as she puts away the first card of her hand, for the first of them is on her by the time
 * the last is gone; or, with no card in it, as their turn does.
 */
function bootsStart(cue: Cue<GameEvent>, at: At): boolean {
  if (cue.t === "event") {
    const turn = cue.within.at(-1);
    return turn?.block === "endTurn" && turn.children.find((e) => "e" in e && e.e === "cardMoved" && e.from === "hand") === cue.event;
  }
  const screen = at.before?.screen;
  return cue.t === "block" && cue.edge === "start" && cue.block.block === "enemyTurn" && cue.block.children.length > 0 && screen?.view === "encounter" && screen.hand.length === 0;
}

/** Whether her landing hits anybody. What follows the gods' word on it is theirs. */
function hersHits(children: Extract<Cue<GameEvent>, { readonly t: "block" }>["block"]["children"]): boolean {
  const his = children.findIndex((e) => "e" in e && e.e === "mech" && e.by === DEBT);
  return (his < 0 ? children : children.slice(0, his)).some((e) => "e" in e && e.e === "hit");
}

/** Whether whoever comes in here is heard by his own feet. */
const walksIn = (cue: Cue<GameEvent>): boolean => cue.t === "event" && cue.event.e === "arrived" && treadOf(String(cue.event.def)) !== null;

/** Every sound of a cue, from the beats it was given. */
export function asksOf(base: CueTable<Shape>, cue: Cue<GameEvent>, at: At, beats: readonly Beat[]): readonly Ask[] {
  const strikes = cue.t !== "block" || hersHits(cue.block.children);
  const out: Ask[] = [...poseAsks(beats.filter((b): b is BeatOf<"pose"> => b.beat === "pose"), at, strikes, cue.t === "block" && cue.block.children.some((e) => "e" in e && e.e === "mech" && e.by === LINE && e.ev === LINE_EV.ultimate), beats.reduce((ms, b) => (b.beat === "hold" ? Math.max(ms, b.ms) : ms), 0))];
  for (const b of beats) {
    switch (b.beat) {
      case "attack":
        if (b.who !== HERO) out.push(...comesAsks(b, cue, at));
        break;
      case "hit":
        // Her own cards thrown at her: a small blow each, and a step higher (`beats` lays them in one cue).
        if (cue.t === "event" && cue.event.e === "mech" && cue.event.ev === FOE_EV.thrown) {
          const i = beats.filter((x) => x.beat === "hit").indexOf(b);
          out.push({ sound: "card.slide", after: (b.after ?? 0) - THROWN.fly, gain: 4, rate: 1.1 }, { sound: "her.hurt.1", after: b.after ?? 0, gain: -6, rate: 1 + 0.05 * Math.min(8, i), ...(i === 0 ? { dip: 5 } : {}) });
        } else if (cue.t === "event") out.push(...hitAsks(b, base, cue, at));
        break;
      case "defeat":
        out.push(...defeatAsks(b, base, cue, at, beats));
        break;
      case "guard":
        out.push(b.who === HERO ? { sound: "block.up" } : { sound: "block.up", rate: 0.82, gain: -4 });
        break;
      case "heal":
        out.push({ sound: "her.breath" });
        break;
      case "status":
        out.push(...stampAsks(b));
        break;
      case "arrive":
        // What lights a boss is heard as it does, however soon a press has brought it on.
        if (b.drops !== undefined && cue.t === "event" && cue.event.e === "arrived") out.push({ ...litBy(String(cue.event.def))!.land, dip: 9 });
        // A boss's coming in is the fight's beginning (`bossIn`); one on his own feet is heard by them, as they come down (skin/goes.ts, skin/figures.ts).
        if (b.from !== "floor" && !(at.before?.screen.view !== "encounter" && at.obs?.screen.view === "encounter" && isBoss(at.obs.screen.case.id)) && !walksIn(cue)) out.push({ sound: "foe.comes.2", gain: -2 });
        break;
      case "card":
        out.push(...cardAsks(b, cue));
        if (b.to === ZONE.line) {
          const line = lineAt(at.obs), had = lineAt(at.before);
          const now = line !== null && line.tricks > 0 ? line : { tricks: (had?.tricks ?? 0) + 1, times: had?.times ?? 1 };
          out.push(...noteOf(now.tricks, now.times, FLIGHT));
          out.push(...wheelAsks(at), ...shellAsks(at));
        }
        break;
      default:
    }
  }
  if (cue.t === "event") out.push(...eventAsks(cue, at, beats));
  if (cue.t === "panel") out.push(...rideAsks(beats));
  if (ridesOn(cue)) out.push({ sound: "board.push" });
  if (bootsStart(cue, at)) out.push({ sound: "foes.boots" });
  return out;
}

/** The cue table, heard: each cue's beats, and the sounds they make. A sound takes no time, so nothing seen moves. */
export const heard = (base: CueTable<Shape>): CueTable<Shape> => ({
  ...base,
  beats: (cue, at) => {
    const beats = base.beats(cue, at), asks = asksOf(base, cue, at, beats);
    return asks.length === 0 ? beats : [...beats, ...asks.map((a): Beat => ({ beat: "sound", ...a }))];
  },
});
