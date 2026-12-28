// What is read of a thing in the water when it is pointed at (the owner's measure, 2026-12-23: a thing explains itself in
// one or two plain sentences, never to be read twice). Of whoever has something to do this turn it is what will happen,
// in its order and by name, read off the engine's own run of the turn: what it does and what comes of that, then what comes
// after. What its card says is for one that waits: with an order it is one press away.

import { andList } from "../../../../packages/core/src/index.ts";
import { idOf } from "../../mechanics/fall/data.ts";
import { game } from "../../content/index.ts";
import { NO_PLACE, behindSaid, bodyWord, hushedSaid } from "../../mechanics/fall/observe.ts";
import { KIT_FIXED } from "../../mechanics/fall/run.ts";
import { fallTuning } from "../../mechanics/fall/tuning.ts";
import { numberWord } from "../../mechanics/fall/words.ts";
import type { StrikeRef } from "../../mechanics/types.ts";
import { falls } from "../after.tsx";
import type { After, FollowerView } from "../shape.tsx";
import { statusLine } from "../table.tsx";
import type { Board, Fish, Kin, Lane } from "./board.ts";
import { broodsBy } from "./board.ts";
import { goesFor } from "./gloves.ts";
import { marksOf } from "./pins.ts";
import type { Own } from "./own.ts";
import { byHunter } from "./stand.ts";

type Names = (id: number) => string;
export const capital = (s: string): string => s.replace(/^./, (c) => c.toUpperCase());
/** One or two sentences; what is over that goes unsaid, so the first are what matters most. */
const said = (...lines: readonly (string | null)[]): string => lines.filter((x): x is string => x !== null && x !== "").slice(0, 2).join(" ");
const afterOf = (b: Board): After | null => b.outcome?.after ?? null;
const foeOf = (b: Board, uid: number): string => (b.hunter?.uid === uid ? "the hunter" : (b.kin.find((k) => k.uid === uid)?.name ?? "a small one"));
const strikeOf = (b: Board, ref: StrikeRef): { readonly lane: Lane; readonly lands: After["hunt"][number] | null } | null => {
  const lane = b.lanes.find((l) => l.ref === ref);
  return lane === undefined ? null : { lane, lands: afterOf(b)?.hunt.find((x) => x.ref === ref) ?? null };
};

// ---- hers ----------------------------------------------------------------------------------------------------------------

/**
 * What a follower does, by its card's own words, with what they count as it stands now; of a young one, what it waits for.
 * Regression (the player of 2026-12-22): on the floor its tooltip had its numbers and its strike, and never what it does.
 */
function cardSaid(f: Pick<FollowerView, "kind" | "text" | "young" | "counts" | "holds" | "eats">): string {
  if (f.young !== null) return `It is young: it has its full body and words once it has eaten ${f.young} more food.`;
  // Their card has no words, and three players asked who they are (2026-12-28).
  if (f.kind === idOf(KIT_FIXED)) return "Carmine chased them off the whale. They came back to fight him with you.";
  // A ghost: a careful reader learned it when the order to eat was refused (2026-12-25).
  if (f.text === "") return f.eats ? "" : "It guards like any other, but it never eats.";
  const text = `${/[.!?)]$/.test(f.text) ? f.text : `${f.text}.`}${f.holds.length === 0 ? "" : ` It holds ${andList(f.holds)}.`}`;
  return f.counts.length === 0 ? text : `${text} (${f.counts.map((c) => `${c.n} ${c.says}`).join(", ")})`;
}

/** What the plan does with one of hers: what it does, then what it takes for it or that it sinks. Null where nothing happens to it. */
function turnSaid(f: Fish, b: Board, name: Names): string | null {
  const a = afterOf(b);
  const x = a?.followers[f.id];
  if (a === null || x === undefined) return null;
  // Where she falls in the hunt's turn nothing is known past her own turn's end.
  const known = !falls(a);
  const sinks = x.dies === "end" || (x.dies === "hunt" && known);
  const takes = sinks || !known ? 0 : x.takes;
  const does: string[] = [];
  if (x.eats > 0) {
    const young = f.view.young === null ? null : f.view.young - x.eats;
    does.push(`eats ${x.eats} food${young !== null ? (young > 0 ? `, and needs ${young} more to be grown` : ", and is grown") : f.order.kind === "e" && x.body !== null && takes === 0 ? ` and is ${bodyWord(x.body)}` : ""}`);
  } else if (f.order.kind === "e") does.push("goes to eat, and finds no food");
  if (x.lands.length > 0) does.push(`strikes ${x.lands.map((l) => `${l.at === "h" ? "the hunter" : foeOf(b, l.at)} for ${l.n}${l.past > 0 ? `, and ${l.past} goes through to the hunter` : ""}`).join(", then ")}`);
  else if (f.order.kind === "s" && x.dies === null) does.push(b.verdict === "wins" ? "strikes once the hunter is beaten" : "strikes, and does nothing to the hunter");
  const guards = f.order.guards === undefined ? null : strikeOf(b, f.order.guards);
  // Behind one that stops all of it, it meets nothing.
  const before = guards?.lands?.guards.some((g) => g.follower === f.id) === false ? (guards.lands.guards.at(-1)?.follower ?? null) : null;
  if (guards !== null && known) does.push(before !== null ? `stands behind ${name(before)}${sinks ? "" : ", who stops the strike"}` : `guards you from ${foeOf(b, guards.lane.foe)}'s strike for ${guards.lands?.lands ?? guards.lane.amount}`);
  if (f.pulled !== null && known) does.push(`is pulled in front of ${foeOf(b, strikeOf(b, f.pulled)?.lane.foe ?? 0)}'s strike`);
  const comes = sinks ? "sinks" : takes > 0 ? `takes ${takes}${guards === null && x.lands.length > 0 ? " back" : ""}` : null;
  if (does.length === 0) return comes === null ? null : `It ${comes} ${x.dies === "end" ? "as your turn ends" : "in the hunt's turn"}.`;
  return `${capital(does.join(", then "))}${comes === null ? "" : `${/, /.test(does.at(-1)!) ? "," : ""} and ${comes}`}.`;
}

/** Of one that would strike more often if it were still her biggest when the strikes come (Rent Book). */
const FEWER = "Another is your biggest by then, so it strikes once less.";

/** Whether a tired one may still stand before a strike: no order but that is open to it. */
export type May = { readonly guard: boolean };

export function fishSaid(f: Fish, b: Board, name: Names, may: May): string {
  const turn = f.eaten !== null ? "The hunter eats it as its turn begins." : f.goes === "in" ? "The hunter swallows it." : turnSaid(f, b, name);
  const ends = f.dies !== null || f.eaten !== null || f.goes === "in";
  const sting = f.stings === null || ends ? null : f.stings.sinks ? `its Sting takes ${f.stings.n} as your next turn starts, and it sinks` : `its Sting takes ${f.stings.n} as your next turn starts`;
  const next = sting === null ? (f.crowded && !ends ? `it ${NO_PLACE}` : null) : sting;
  if (turn !== null) return said(turn, next === null && f.order.kind === "s" && f.dies === null && f.times < f.view.strikes ? FEWER : null, next === null ? (f.doubt && !ends ? "A dark strike may pull it in front of you." : null) : `Then ${next}.`);
  const { view: v } = f;
  const aboard = f.riders.filter((g) => !g.pale).map((g) => g.name);
  const serve = f.lent.filter((g) => !g.comes).map((g) => g.name);
  const changed = v.damage > 0 ? `It has ${v.damage} damage on it until your next turn.` : v.plate.powerIs === "printed" && v.plate.toughnessIs === "printed" ? null : `Its own numbers are ${bodyWord(v.printed)}.`;
  const more = [
    next === null ? null : `${capital(next)}.`,
    f.tapped ? (may.guard ? "It is tired, so it can only guard this turn." : "It is tired, so it does nothing this turn.") : null,
    v.last ? "It leaves as this turn ends, so it can guard nothing." : null,
    v.slimed ? "It is slimed: it has half its power until it eats." : null,
    f.doubt ? "A dark strike may pull it in front of you." : null,
    f.fresh ? "It joined this turn, so it can only guard." : null,
    v.holes > 0 ? `${v.holes} power and ${v.holes} toughness are bitten out of it, for this fight.` : null,
    serve.length > 0 ? `${andList(serve)} ${serve.length === 1 ? "serves" : "serve"} it too, from another's back.` : null,
    aboard.length > 0 ? `It carries ${andList(aboard)}.` : null,
    // A phone player took two back with Jet Away and looked for them in the hand (2026-12-28).
    v.card === null ? "It has no card, so off the floor it is gone." : null,
    changed,
  ].find((x) => x !== null) ?? null;
  return said(`${cardSaid(v)}${v.shoalBy === null ? "" : ` ${v.shoalBy} gives it Shoal.`}`, more);
}

// ---- the hunt's ----------------------------------------------------------------------------------------------------------

const mealSaid = (e: NonNullable<Kin["eats"]>, hunter: boolean): string =>
  e.kept ? "goes to eat, and Blot keeps it from the food" : e.n === 0 ? "goes to eat, and finds no food" : `eats ${e.n} food${hunter ? (e.gives > 0 ? ` and is ${e.gives} stronger for it` : "") : e.body === null ? "" : ` and is ${bodyWord(e.body)}`}`;

/**
 * Whom a kin's strike lands on, and for how much. One of a pack that goes by blood may bite its own hunter, or nobody.
 * Regression (2026-12-24): of a Silky that circled, neither she nor Gloves having bled, its box said that it strikes her for 2.
 */
function kinStrikes(k: Kin, b: Board, name: Names): string {
  const goes = goesFor(b, k.uid);
  if (goes === null) return strikesHer(k, b, name);
  if (goes.him === null) return goes.her ? strikesHer(k, b, name) : "bites nobody, for nobody bleeds this turn";
  return `bites the hunter for ${goes.him}${goes.her ? `, and ${strikesHer(k, b, name)}` : ""}`;
}
function strikesHer(k: Kin, b: Board, name: Names): string {
  const s = strikeOf(b, k.uid);
  const n = s?.lands?.lands ?? s?.lane.amount ?? k.view.now.power;
  const bites = s?.lands?.bites ?? null;
  if (bites !== null) return `bites ${n} power and ${n} toughness out of ${name(bites)}, for this fight`;
  const guards = s?.lands?.guards ?? [];
  if (guards.length === 0) return `strikes you for ${n}`;
  return `strikes ${andList(guards.map((g) => name(g.follower)))} for ${n}${s!.lands!.reaches > 0 ? `, and ${s!.lands!.reaches} reaches you` : ""}`;
}

/** Of one that is a part of the hunter: what her strikes leave of it, then what it does. */
function partSaid(k: Kin, b: Board, name: Names): string {
  const x = afterOf(b)?.foes[k.uid];
  const sinks = x?.dies === "end";
  const touch = k.view.threads > 0 ? `, and whoever strikes it is Stung ${k.view.threads}` : "";
  const first = sinks ? b.hunter?.own?.word === "parts" && b.hunter.own.hushed === 0 ? "Your strikes sink it, and the others strike harder." : "Your strikes sink it." : (x?.loses ?? 0) > 0 ? `Your strikes take ${x!.loses} of its ${k.plate.toughness}${touch}.` : `Let a follower go over it to strike it${touch}.`;
  // Said from the first turn, on which it does nothing yet: she would not know why to strike it (by hand, 2026-12-27).
  const broods = k.does === "brood" ? `Then it makes every strike of the others ${broodsBy(b)} harder, for good.` : /^kin_brood/.test(k.foe.enemy as string) ? "From the next turn on it makes every strike of the others harder, turn after turn." : null;
  return said(first, sinks ? null : broods !== null ? broods : k.does === "strike" ? `Then it ${strikesHer(k, b, name)}.` : null);
}

export function kinSaid(k: Kin, b: Board, name: Names): string {
  if (k.part) return partSaid(k, b, name);
  const a = afterOf(b);
  const x = a?.foes[k.uid];
  const known = a !== null && !falls(a);
  const sting = k.stings === null ? null : `its Sting takes ${k.stings.n}${k.stings.sinks ? ", and it sinks" : ""}`;
  if (k.dazzled) return said(statusLine("dazzled"), sting === null ? null : `Then ${sting}.`);
  const touched = k.view.threads > 0 ? `what touches it is Stung ${k.view.threads}` : null;
  const block = k.holds === null ? null : k.holds.why === "held" ? `It is held out before ${name(k.holds.fish)}` : k.holds.why === "saves" ? `It throws itself before ${name(k.holds.fish)} to save the hunter` : `It blocks ${name(k.holds.fish)}`;
  const loses = a?.followers[k.holds?.fish ?? -1]?.lands.filter((l) => l.at === k.uid).reduce((n, l) => n + l.n - l.past, 0) ?? 0;
  const first = block !== null
    ? `${block}${x?.dies === "end" ? " and sinks" : loses > 0 ? `, takes ${loses} and lives` : ""}`
    : `It ${k.tapped ? "is tired and cannot block" : k.view.canBlock ? (b.fish.some((f) => f.order.kind === "s") ? "can block, but never where it would sink for nothing" : "can block one of yours") : "cannot block this turn"}${touched === null ? "" : `, and ${touched}`}`;
  if (x?.dies === "end") return said(`${first}.`);
  if (k.eaten !== null) return said(`${first}.`, "Then the hunter eats it.");
  const end = known && x?.dies === "hunt" ? " and sinks" : "";
  const next = k.does === "strike" ? `it ${kinStrikes(k, b, name)}${end}` : k.does === "eat" && k.eats !== null ? `it ${mealSaid(k.eats, false)}` : k.does === "wait" || k.does === "nothing" ? "it waits" : k.does === "hidden" ? "comes what nobody can read" : null;
  if (sting !== null) return said(`${first}.`, `Then ${sting}${k.stings!.sinks || next === null ? "" : ` and ${next}`}.`);
  return said(`${first}.`, next === null ? (k.foe.intent === null ? null : `Next: ${k.foe.intent.text}.`) : `Then ${next}.`);
}

const TIMES = ["", "", "twice", "three times", "four times", "five times", "six times", "seven times", "eight times"];

/** Only what it does next: its life, each strike and what all of them take are said where they stand. */
export function hunterSaid(b: Board, otherwise: string): string {
  const h = b.hunter!;
  if (h.does === "hidden") return "Its next move is hidden.";
  const strikes = b.lanes.filter((l) => byHunter(l.ref) && !l.hidden);
  const all = strikes.map((l) => l.amount);
  const same = all.every((n) => n === all[0]);
  const parts = [
    h.eats === null ? null : mealSaid(h.eats, true),
    all.length === 0 ? null : all.length === 1 ? `strikes for ${all[0]}` : `strikes ${TIMES[all.length] ?? `${all.length} times`}, for ${same ? `${all[0]} each` : andList(all.map(String))}`,
  ].filter((x) => x !== null);
  if (parts.length === 0) return h.foe.intent === null ? otherwise : `Next: ${h.foe.intent.text}.`;
  return `After your turn it ${parts.join(", then ")}.`;
}

// ---- a strike -------------------------------------------------------------------------------------------------------------

/** What else a strike does to whoever is in its way. */
const ALSO: Readonly<Record<string, string>> = {
  beckon: "It pulls your smallest rested follower before it.",
  gape: "What it sinks leaves no food.",
  sword: "A guard that lives keeps his sword.",
};

/** Whoever of hers at home, told nothing, would stop the most of a strike. */
const thickest = (b: Board): Fish | null =>
  b.fish.filter((f) => f.order.kind === "w" && !f.tapped && !f.view.last && f.dies === null).reduce<Fish | null>((best, f) => (best === null || f.plate.toughness > best.plate.toughness ? f : best), null);

/**
 * A strike by its own numbers. Regression (a stranger, 2026-12-23, over a strike of 4 with Bosun before it: "0 reaches
 * you. A strike with Through goes on past a guard"): whether this one goes through, and how much of it, took two fights
 * and three guards to learn. So the sum the rule makes is said of this strike, with whoever stands before it, or who would.
 */
export function strikeSaid(lane: Lane, b: Board, name: Names): string {
  if (lane.hidden) return "Its strike is dark: how hard it comes, and what it does, cannot be read.";
  const h = afterOf(b)?.hunt.find((x) => x.ref === lane.ref) ?? null;
  const flags = marksOf(lane);
  const also = flags.flatMap((g) => ALSO[g] ?? [])[0] ?? null;
  const n = h?.lands ?? lane.lands;
  if (h?.bites != null) return `It bites ${n} power and ${n} toughness out of ${name(h.bites)}, for this fight.`;
  const { through } = fallTuning(game);
  const less = (i: number): number => through[Math.min(i, through.length - 1)] ?? 0;
  const guards = h?.guards ?? [];
  if (!flags.includes("through")) {
    if (guards.length === 0) return said(`One guard stops all of it, however small; with none, ${n} reaches you.`, also);
    const [g] = guards;
    return said(`${name(g!.follower)} stops all of it, and ${b.fish.find((f) => f.id === g!.follower)?.dies === "hunt" ? "sinks" : `takes ${g!.takes}`}.`, also);
  }
  if (guards.length === 0) {
    const best = thickest(b);
    return said(`It goes through a guard, but loses the guard's toughness and ${less(0)} more${best === null || flags.includes("beckon") ? "" : `: ${behindSaid(best.name, Math.max(0, n - best.plate.toughness - less(0)))}`}.`, also);
  }
  const who = andList(guards.map((g) => name(g.follower)));
  const fell = guards.filter((g) => b.fish.find((f) => f.id === g.follower)?.dies === "hunt");
  if (fell.length === 0 && guards.length === 1 && h!.reaches === 0) return said(`${who} stops all of it and lives: only more than its toughness and ${less(0)} would go through.`, also);
  const off = guards.length === 1 ? `its ${guards[0]!.takes} toughness and ${less(0)} more` : `their toughness and ${guards.reduce((sum, _, i) => sum + less(i), 0)} more`;
  return said(`It goes through ${who}, but loses ${off}: ${h!.reaches} reaches you.`, also ?? (fell.length === 0 ? null : fell.length === guards.length && guards.length > 1 ? "All of them sink." : `${andList(fell.map((g) => name(g.follower)))} ${fell.length === 1 ? "sinks" : "sink"}.`));
}

/** The food: whose it is, and what the turn leaves of it. */
export function foodSaid(b: Board, now: number): string {
  const a = afterOf(b);
  const { each, change } = b.food.pays;
  const first = `Both sides eat from it: a follower put here eats up to ${numberWord(fallTuning(game).eat)}.`;
  const pays = each === 0 ? null : `Each food can pay ${each} mana of a cost, but none of its colours.${change === 0 ? "" : ` What is left of the last one pays ${change} more this turn.`}`;
  const { food } = b.mana;
  const then = `${food === 0 ? "" : ` As your next turn starts, ${food === 1 ? "it turns" : "they turn"} into ${food} mana.`}${b.bait.comes === 0 ? "" : ` ${b.bait.comes} more ${b.bait.comes === 1 ? "falls" : "fall"} as your next turn starts.`}`;
  return said(pays ?? first, a === null || falls(a) || (a.fall === now && !a.hidden && then === "") ? null : `This turn leaves ${a.fall}${a.hidden ? ", or more if a dark strike kills" : ""}.${then}`);
}

// ---- the turn's end ---------------------------------------------------------------------------------------------------------

/** What the turn that wins costs her, or 0: the price on YOU WIN. */
export const winCosts = (b: Board): number => (b.verdict === "wins" ? turnCosts(b) : 0);
/** The health that goes as the turn ends, where it does not end her. */
export const turnCosts = (b: Board): number => (b.verdict !== "dies" && !b.playing ? Math.max(0, b.maren.hp - b.maren.after) : 0);

/**
 * YOU WIN's own words: that it is won, and whether the hunt still strikes before it is. Regression (a stranger, 2026-12-23):
 * they pressed END TURN at once under YOU WIN and lost 24 health to Gloves, whom his own pack finished after his strikes;
 * "I thought my fish strike first and a dead hunter strikes no more", which is so only where hers are what kills it.
 */
export function winSaid(b: Board): string {
  const h = b.hunter;
  const n = winCosts(b);
  const seen = b.lanes.filter((l) => l.comes && !l.hidden);
  // A hunter its Sting finishes as the hunt's turn starts has no strike left, dark or not.
  const dark = b.doubt && h?.stings?.sinks !== true;
  const goes = h?.leaves === true ? "leaves" : "falls";
  const strikes = !dark && seen.every((l) => byHunter(l.ref)) ? `${h?.name} still strikes, and ${goes}` : `The hunt still strikes, and ${h?.name} ${goes}`;
  const how =
    h === null ? null
    : seen.length === 0 && !dark ? `${h.name} ${goes} before the hunt strikes you${n > 0 ? `, but this turn costs you ${n} health` : ""}.`
    : `${strikes} only after that: ${dark ? "how hard the dark strike comes cannot be read" : n > 0 ? `this turn costs you ${n} health` : "none of it costs you health"}.`;
  return said("If you end the turn now, you win.", how);
}

/** A boss's own rule, whole; of a pack that bites, how much each of those that stand bites for (the lead, 2026-12-23, of a stranger who saw whom it bites "but not HOW MUCH"). */
export function ruleSaid(own: Own, b: Board): string {
  const bites = own.word === "blood" ? b.kin.filter((k) => goesFor(b, k.uid) !== null).map((k) => k.view.now.power) : [];
  const [least, most] = [Math.min(...bites), Math.max(...bites)];
  const each = bites.length === 0 ? own.says : own.says.replace(/\.$/, `, for ${least === most ? least : `${least} to ${most}`}${bites.length > 1 ? " each" : ""}.`);
  return [each, own.hushed > 0 ? hushedSaid(own.hushed) : own.now, own.later].filter((x) => x !== null).join(" ");
}
