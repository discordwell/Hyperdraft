// What a player sees of the line (unit line-value; 11.1 `observe`, `narrate`, `tell`, `amountNow`): the line and its
// tricks, what it lands for on each foe it can land on (`lands`, by uid: `landingOf`'s `deals`, promise 3), spin in
// degrees with its multiplier, Ridden and what closing in adds, Hold full and spent, the spot and whether it is
// open, her marks; the text game's lines ("Lands for 84 (line 21 ×4, a 720)."); the line's events in the narration
// ("Bail: the line of 40 is lost."); and a reader's number now ("(15 now)").
//
// Every count the line declares (counts.ts) is on the view, as the screen says it: `line`, `ridden`, `hold`, `held`,
// `half` (count `spin`; the screen says it in degrees) and `sand`. No other count is: closing in is Ridden drawn on the
// foe (13.4), the net's mark is the Huntsman's word, read off the foes standing, and the bails of the fight are
// Everybody Falls' to read, in its number now.

import type { CardUid, EncSim, EnemyState, Json, MechEvent, Words } from "../../../../packages/core/src/index.ts";
import { cardLabel, defOf, tierMark, wordsOf } from "../../../../packages/core/src/index.ts";
import type { LineState, LineTrick, SpotShape, TrickKind } from "../types.ts";
import { LINE, LINE_EV } from "../types.ts";
import { cardLineOf } from "./data.ts";
import { grabber, landingHalf, landingOf, lineCount, spinTimes, trickWorth } from "./landing.ts";
import { netMark } from "./foes.ts";
import { closingFor } from "./ride.ts";
import { lineTuning } from "./tuning.ts";

/** One trick in the line as the screen shows it: its card's name (with its tier), its kind or plain, and what it adds now. */
export type TrickView = { readonly name: string; readonly kind: TrickKind | null; readonly adds: number };

/** The observation's `mech.line`. */
export type LineView = {
  /** The line's count before spin, every reader read now (count `line`). */
  readonly line: number;
  /** Its tricks, oldest first. */
  readonly tricks: readonly TrickView[];
  /** The half turns it lands with, Wind Ups in them (count `spin`), in degrees, its multiplier, and whether it is a 720 or more. */
  readonly half: number;
  readonly degrees: number;
  readonly times: number;
  readonly seven20: boolean;
  /** What a landing deals now on each foe it can land on, by uid, before that foe's Block (promise 3); none with an empty line. */
  readonly lands: Readonly<Record<string, number>>;
  /** Each foe on the board as the screen names it, by uid. */
  readonly foes: Readonly<Record<string, string>>;
  /** Ridden (count `ridden`), and what closing in adds to every hit on her now. */
  readonly ridden: number;
  readonly closing: number;
  /** Hold left (count `hold`) and Hold spent, the pips the line held through (count `held`). */
  readonly hold: number;
  readonly held: number;
  /** The spot: its shape, the kind it favours and what that kind adds while it is open, and who roped it off (null: no one). */
  readonly spot: { readonly shape: SpotShape; readonly kind: TrickKind; readonly bonus: number; readonly open: boolean; readonly ropedBy: string | null };
  /** Her marks: Grabbed (by whom), Roped, Whistled. */
  readonly grabbedBy: string | null;
  readonly roped: boolean;
  readonly whistled: boolean;
  /** What the sand takes off her next landing (count `sand`), and the net's mark, a foe's word (0: no foe throws one). */
  readonly sand: number;
  readonly net: number;
  /** The tricks a Wright holds out of her discard pile: each card's name, and the Wright's. */
  readonly seized: readonly { readonly card: string; readonly by: string }[];
};

/** A foe as the screen names it: its cast name or its kind's, numbered beside a twin (or always, unless the game numbers twins only). */
function foeName(es: EncSim, e: EnemyState): string {
  const nameOf = (x: EnemyState): string => x.cast ?? es.game.content.enemies[x.enemy]?.name ?? String(x.enemy);
  const name = nameOf(e);
  const twin = es.enc.enemies.some((x) => x.uid !== e.uid && nameOf(x) === name);
  return wordsOf(es.game).foeNumbers === "twins" && !twin ? name : `${name} ${e.uid}`;
}

/** A foe by uid as the screen names it, or "a foe" once it is off the board. */
const foeByUid = (es: EncSim, uid: number | null): string | null => {
  if (uid === null) return null;
  const e = es.enc.enemies.find((x) => x.uid === uid);
  return e === undefined ? "a foe" : foeName(es, e);
};

/** A card of the run by its uid as the screen names it ("Kickflip+"), or "a card". */
function cardName(es: EncSim, uid: number): string {
  const inst = es.run.deck[uid as CardUid];
  if (inst === undefined) return "a card";
  const def = defOf(es.game, es.run, uid as CardUid);
  return cardLabel({ name: def.name, tierMark: tierMark(es.game, def, inst.tier) });
}

/** A trick as the screen shows it. A trick held by no card is what a bail left (Wire Pads). */
function trickView(es: EncSim, s: LineState, t: LineTrick): TrickView {
  const name = es.run.deck[t.uid as CardUid] === undefined ? "kept from the bail" : cardName(es, t.uid);
  return { name, kind: t.kind, adds: trickWorth(es, s, t) };
}

/** What a player sees of the line. Reads the fight and writes nothing. */
export function lineObserve(es: EncSim, s: LineState): Json {
  const t = lineTuning(es.game);
  const half = landingHalf(s);
  const foes: Record<string, string> = {};
  for (const e of es.enc.enemies) foes[String(e.uid)] = foeName(es, e);
  // While Grabbed she lands only on the grabber (4.1), so the screen prices no other landing.
  const lands: Record<string, number> = {};
  if (s.tricks.length > 0) {
    const g = grabber(es, s);
    for (const e of es.enc.enemies) if (g === null || e.uid === g) lands[String(e.uid)] = landingOf(es, s, e.uid).deals;
  }
  const view: LineView = {
    line: lineCount(es, s),
    tricks: s.tricks.map((x) => trickView(es, s, x)),
    half,
    degrees: half * 180,
    times: spinTimes(t, half),
    seven20: half >= t.seven20,
    lands,
    foes,
    ridden: s.ridden,
    closing: s.tricks.length > 0 ? closingFor(t, s.ridden) : 0,
    hold: s.hold,
    held: s.held,
    spot: { shape: s.spot.shape, kind: s.spot.kind, bonus: t.spotBonus, open: s.spot.open, ropedBy: foeByUid(es, s.spot.ropedBy) },
    grabbedBy: foeByUid(es, grabber(es, s)),
    roped: s.roped,
    whistled: s.whistled,
    sand: s.sand,
    net: netMark(es),
    seized: s.seized.map((x) => ({ card: cardName(es, x.uid), by: foeByUid(es, x.by) ?? "a foe" })),
  };
  return view as unknown as Json;
}

// ---- the text game -------------------------------------------------------------------------------------------------

/** A multiplier as the screen says it: "×4", "×1.75". */
const timesWord = (x: number): string => `×${Number(x.toFixed(4))}`;

const KIND_PLURAL: Readonly<Record<TrickKind, string>> = { flip: "flips", grind: "grinds", grab: "grabs", spin: "spin tricks" };
const SPOT_WORDS: Readonly<Record<SpotShape, string>> = { stairs: "stairs", gap: "a gap", rail: "a rail", ledges: "ledges", bowl: "a bowl", ramp: "a ramp", floor: "a floor" };

/** What a landing deals, and how it is reckoned: "Lands for 84 (line 21 ×4, a 720)." */
function landsLine(v: LineView): string {
  const how = v.half > 0 ? `line ${v.line} ${timesWord(v.times)}, ${v.seven20 ? "a 720" : `spin ${v.degrees}`}` : `line ${v.line}`;
  const sand = v.sand > 0 ? `, less ${v.sand} for the sand` : "";
  const on = Object.entries(v.lands);
  const all = new Set(on.map(([, n]) => n));
  const what = all.size <= 1 ? `${on[0]?.[1] ?? 0}` : on.map(([uid, n]) => `${n} on ${v.foes[uid] ?? `foe ${uid}`}`).join(", ");
  const only = on.length === 1 && v.grabbedBy !== null ? ` on ${v.grabbedBy}` : "";
  return `Lands for ${what}${only} (${how}${sand}).`;
}

/** The text game's lines for the line's view. */
export function lineNarrate(view: Json, words: Words): readonly string[] {
  void words;
  const v = view as unknown as LineView;
  const lines: string[] = [];
  if (v.tricks.length === 0) lines.push(v.hold > 0 ? `The line: empty, with ${v.hold} Hold for the next.` : "The line: empty.");
  else {
    lines.push(`The line: ${v.tricks.map((x) => `${x.name} ${x.adds}${x.kind === null ? "" : ` (${x.kind})`}`).join(", ")}.`);
    lines.push(`  ${landsLine(v)}`);
    if (v.ridden > 0) lines.push(`  Rides on with ${v.line} in the line${v.half > 0 ? `, spin ${v.degrees}` : ""}: Ridden ${v.ridden}, every hit on you is ${v.closing} more.`);
    if (v.hold > 0 || v.held > 0) lines.push(`  Hold: ${v.hold} left${v.held > 0 ? `, ${v.held} spent` : ""}.`);
  }
  const spot = SPOT_WORDS[v.spot.shape];
  if (v.spot.open) lines.push(`  The spot: ${spot}. ${KIND_PLURAL[v.spot.kind].charAt(0).toUpperCase()}${KIND_PLURAL[v.spot.kind].slice(1)} add ${v.spot.bonus} more.`);
  else lines.push(v.spot.ropedBy === null ? `  The spot: ${spot}, eaten for the fight.` : `  The spot: ${spot}, roped off by ${v.spot.ropedBy} until he falls.`);
  if (v.grabbedBy !== null) lines.push(`  Grabbed by ${v.grabbedBy}: you cannot ride, and you land only on him.`);
  if (v.roped) lines.push("  Roped: no grinds this turn.");
  if (v.whistled) lines.push("  Whistled: you cannot ride this turn.");
  if (v.sand > 0) lines.push(`  Sand: your next landing deals ${v.sand} less.`);
  if (v.net > 0) lines.push(`  The net: a riding line of ${v.net} or more is lost at the Huntsman's act.`);
  for (const x of v.seized) lines.push(`  Seized: ${x.card}, held by ${x.by} until he falls.`);
  return lines;
}

/** The narration's words for one of the line's events, or null for the chassis's plain line. */
export function lineTell(ev: MechEvent, words: Words): string | null {
  void words;
  if (ev.by !== LINE) return null;
  switch (ev.ev) {
    case LINE_EV.trick:
      return `The line: ${ev.n}.`;
    case LINE_EV.landed:
      return `The line lands for ${ev.n}.`;
    case LINE_EV.spun:
      return `Spun ${ev.n * 180}.`;
    case LINE_EV.rides:
      return `The line rides on: Ridden ${ev.n}.`;
    case LINE_EV.held:
      return `Hold keeps the line: ${ev.n} Hold left.`;
    case LINE_EV.bailed:
      return `Bail: the line of ${ev.n} is lost.`;
    case LINE_EV.saved:
      return `Marble Bearings: no bail, the line of ${ev.n} rides on.`;
    default:
      return null;
  }
}

/**
 * A reader's number now, its count read on the line as it stands ("(15 now)"): the number its words give, as it would
 * read once in the line. The spot's 2 and the parts' bonuses are their own rules, shown where they are, and not the
 * card's words. Null for a card that reads no count.
 */
export function lineAmountNow(es: EncSim, s: LineState, card: CardUid): number | null {
  const inst = es.run.deck[card];
  if (inst === undefined) return null;
  const data = cardLineOf(es.game, defOf(es.game, es.run, card));
  if (data?.reader === undefined) return null;
  const tier = inst.tier > 0 ? 1 : 0;
  return trickWorth(es, s, { uid: card, key: data.key, tier, kind: data.kind, adds: data.adds[tier] });
}
