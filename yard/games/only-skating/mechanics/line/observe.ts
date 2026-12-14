// What a player sees of the line (unit line-value; 11.1 `observe`, `narrate`, `tell`, `amountNow`): the line and its
// tricks, what it lands for on each foe it can land on (`lands`, by uid: `landingOf`'s `deals`, promise 3), spin in
// degrees with its multiplier, Ridden and what closing in adds, Hold full and spent, the spot and whether it is
// open, her marks; the text game's lines ("Lands for 84 (line 21 ×4, a 720)."); the line's events in the narration
// ("Bail: the line of 40 is lost."); and a reader's number now ("(15 now)").
//
// Every count the line declares (counts.ts) is on the view, as the screen says it: `line`, `ridden`, `hold`,
// `half` (count `spin`; the screen says it in degrees) and `sand`. No other count is: closing in is Ridden drawn on the
// foe (13.4), the net's mark is the Huntsman's word, read off the foes standing, and the bails of the fight are
// Everybody Falls' to read, in its number now.

import type { CardUid, EncSim, EnemyState, EnemyUid, GameEvent, Json, MechEvent, Words } from "../../../../packages/core/src/index.ts";
import { cardLabel, defOf, forecastTurn, tierMark, wordsOf } from "../../../../packages/core/src/index.ts";
import type { LineState, LineTrick, SpotShape, TrickKind } from "../types.ts";
import { LINE, LINE_EV, payloadText } from "../types.ts";
import { landable, rideRefusal } from "./payload.ts";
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
  /** What a landing deals before a foe's own share (Rattled), the same on every foe. */
  readonly raw: number;
  /** Ridden (count `ridden`), and what closing in adds to every hit on her now. */
  readonly ridden: number;
  readonly closing: number;
  /** Hold left (count `hold`). */
  readonly hold: number;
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
  /** What each end of the turn would cost her (`endsOf`); null with an empty line. */
  readonly ends: Ends | null;
};

/**
 * What each end of the turn open to her would cost, read on a copy of their turn (core `forecastTurn`): the health a
 * ride would take and what its line meets (a bail at whose hit, a Hold spent, Marble Bearings' save, or nothing), and
 * what a landing on each foe would take. T5 r2 (looker-screen S1, looker-rules 8, looker-first-timer 2): the screen's
 * Incoming is the ride's, unlabelled, and nothing said a ride would bail, so a ride and a landing read as one price.
 */
export type Ends = {
  readonly ride: { readonly takes: number; readonly meets: "bail" | "hold" | "save" | null; readonly by: string | null; readonly hit: number } | null;
  readonly land: Readonly<Record<string, number>>;
};

/** The ends of the turn priced (`Ends`): a forecast of the ride where she may ride, and of a landing on each foe she may land on. */
function endsOf(es: EncSim, s: LineState): Ends | null {
  if (s.tricks.length === 0 || es.enc.phase !== "player" || es.enc.outcome !== null) return null;
  let ride: Ends["ride"] = null;
  if (rideRefusal(es, s) === null) {
    let hit = 0;
    let met: { readonly ev: string; readonly foe: number | null; readonly hit: number } | null = null;
    const listen = (e: GameEvent, enemyTurn: boolean): void => {
      if (!enemyTurn || met !== null) return;
      if (e.e === "hit" && e.target.unit === "player") hit = e.amount;
      else if (e.e === "mech" && e.by === LINE && (e.ev === LINE_EV.bailed || e.ev === LINE_EV.held || e.ev === LINE_EV.saved)) met = { ev: e.ev, foe: (e.about?.foe as number | undefined) ?? null, hit };
    };
    const fc = forecastTurn(es, { payload: payloadText({ t: "ride" }), listen });
    const m = met as { readonly ev: string; readonly foe: number | null; readonly hit: number } | null;
    ride = {
      takes: fc.pastBlock,
      meets: m === null ? null : m.ev === LINE_EV.bailed ? "bail" : m.ev === LINE_EV.held ? "hold" : "save",
      by: m === null ? null : foeByUid(es, m.foe),
      hit: m?.hit ?? 0,
    };
  }
  const land: Record<string, number> = {};
  for (const foe of landable(es, s)) land[String(foe)] = forecastTurn(es, { payload: payloadText({ t: "land", foe: foe as EnemyUid as number }) }).pastBlock;
  return { ride, land };
}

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
  let raw = 0;
  if (s.tricks.length > 0) {
    const g = grabber(es, s);
    for (const e of es.enc.enemies) {
      if (g !== null && e.uid !== g) continue;
      const l = landingOf(es, s, e.uid);
      lands[String(e.uid)] = l.deals;
      raw = l.raw;
    }
  }
  const view: LineView = {
    line: lineCount(es, s),
    tricks: s.tricks.map((x) => trickView(es, s, x)),
    half,
    degrees: half * 180,
    times: spinTimes(t, half),
    seven20: half >= t.seven20,
    lands,
    raw,
    foes,
    ridden: s.ridden,
    closing: s.tricks.length > 0 ? closingFor(t, s.ridden) : 0,
    hold: s.hold,
    spot: { shape: s.spot.shape, kind: s.spot.kind, bonus: t.spotBonus, open: s.spot.open, ropedBy: foeByUid(es, s.spot.ropedBy) },
    grabbedBy: foeByUid(es, grabber(es, s)),
    roped: s.roped,
    whistled: s.whistled,
    sand: s.sand,
    net: netMark(es),
    seized: s.seized.map((x) => ({ card: cardName(es, x.uid), by: foeByUid(es, x.by) ?? "a foe" })),
    ends: endsOf(es, s),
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
  // T5 finding 17: a 900 or a 1080 is said by its degrees; "a 720" only for the 720 itself.
  const how = v.half > 0 ? `line ${v.line} ${timesWord(v.times)}, ${v.degrees === 720 ? "a 720" : v.seven20 ? `a ${v.degrees}` : `spin ${v.degrees}`}` : `line ${v.line}`;
  const sand = v.sand > 0 ? `, less ${v.sand} for the sand` : "";
  // T5 r2 (looker-first-timer 8): a Rattled foe's half again was left out of the reckoning ("Lands for 33 (line 13
  // ×1.75, spin 540)" for 22 times 1.5).
  const rattled = Object.values(v.lands).some((n) => n > (v.raw ?? n)) ? ", half again on a Rattled foe" : "";
  const on = Object.entries(v.lands);
  const all = new Set(on.map(([, n]) => n));
  const what = all.size <= 1 ? `${on[0]?.[1] ?? 0}` : on.map(([uid, n]) => `${n} on ${v.foes[uid] ?? `foe ${uid}`}`).join(", ");
  const only = on.length === 1 && v.grabbedBy !== null ? ` on ${v.grabbedBy}` : "";
  return `Lands for ${what}${only} (${how}${sand}${rattled}).`;
}

/** What each end of the turn costs, as the text game says it under the line: the landing's, then the ride's. */
function endsLines(v: LineView): readonly string[] {
  const e = v.ends;
  if (e === null || e === undefined) return [];
  const out: string[] = [];
  const lands = Object.entries(e.land);
  const takes = (n: number): string => (n === 0 ? "you take nothing" : `you take ${n}`);
  if (lands.length > 0) {
    const all = new Set(lands.map(([, n]) => n));
    out.push(all.size === 1 ? `  If you land: ${takes(lands[0]![1])}.` : `  If you land: ${lands.map(([uid, n]) => `on ${v.foes[uid] ?? `foe ${uid}`} ${takes(n)}`).join("; ")}.`);
  }
  const r = e.ride;
  if (r !== null) {
    const at = r.by === null ? "" : r.hit > 0 ? ` at ${r.by}'s hit of ${r.hit}` : ` at ${r.by}'s act`;
    const meets = r.meets === "bail" ? `, and the line bails${at}` : r.meets === "hold" ? `, and a Hold keeps the line${at}` : r.meets === "save" ? `, and Marble Bearings saves the line${at}` : ", and the line holds";
    out.push(`  If you ride on: ${takes(r.takes)}${meets}.`);
  }
  return out;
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
    // T5 r2 (looker-screen S12, looker-first-timer 8): "Ridden 1" beside each foe's "Ridden +2" named two numbers one
    // word, and read as what riding on would do; it says the line's state now, in turns.
    if (v.ridden > 0) lines.push(`  The line has ridden ${v.ridden === 1 ? "1 turn" : `${v.ridden} turns`}: every hit on you is ${v.closing} more (each foe's Ridden).`);
    // T5 r2 (looker-first-timer 6): Hold had no sentence on the fight screen.
    if (v.hold > 0) lines.push(`  Hold: ${v.hold} left. The first hit of their turn that would bail the line spends one, and the line holds through that turn.`);
    lines.push(...endsLines(v));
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
      return `The line rides on: it has ridden ${ev.n === 1 ? "1 turn" : `${ev.n} turns`}.`;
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
