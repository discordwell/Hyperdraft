// One thing of a turn changed and the rest left as it was (the owner, 2026-12-24: "change one thing at a time and leave the
// rest as it was. The other positions of the lever, one card laid and not played or played and not laid, one card left
// out, another target"). Every change is made of keys the page itself offers there (Engine.legal), so nothing is said that
// a player could not have done, and no game is named: what a card can do else is what its engine lists for it.

import { evaluate } from "../../sim/src/eval.ts";
import { outcomeKey, simIn } from "../../sim/src/model.ts";
import type { ActionKey, GameShape, StateOf } from "../../shell/src/engine.ts";
import { offeredAs } from "../../shell/src/engine.ts";
import type { Part, Rules } from "./fight.ts";
import { asked, cameOf, fightOn, markOf, packOf, playedIn, shuffled } from "./fight.ts";
import { ownTurn, taken, turnEnd } from "./play.ts";

/**
 * What is other in a changed turn. `end`: the turn ended another way. `other`: the same card, at another foe or place or
 * used another way. `out`: one thing left out. `more`: one thing done besides. `for`: one card in another's place. `freed`:
 * one thing left out, and the turn ended another way with what it saved. `turn`: the turn as the strong player would play it,
 * whole, or with what it can do without left out. `order`: the same as such a turn, where only the order is another.
 */
export type ChangeKind = "other" | "end" | "out" | "more" | "for" | "freed" | "turn" | "order";

/** The kinds from the smallest change to the largest, a turn by what is other in it: of two that win as much the smaller is told. */
const SIZE: Readonly<Record<Exclude<ChangeKind, "turn">, number>> = { other: 1, end: 1, out: 2, more: 2, for: 3, freed: 4, order: 4 };
export const sizeOf = <G extends GameShape>(c: Change<G>): number => (c.kind === "turn" ? 4 + c.was.length + c.now.length : SIZE[c.kind]);

/** A step as it is told: its key and the state it is taken on. */
export type Said<G extends GameShape> = { readonly key: ActionKey; readonly on: StateOf<G> };

export type Change<G extends GameShape> = {
  readonly kind: ChangeKind;
  /** The part of the turn it lies in (fight.ts `Part`): it is played on from there. */
  readonly part: number;
  /** The part's keys with the change in them. */
  readonly keys: readonly ActionKey[];
  /** What was done and is not, and what is done in its place. */
  readonly was: readonly Said<G>[];
  readonly now: readonly Said<G>[];
  /** The cards `now` uses, where each of its steps is about one: a card picked for what another asks is no such card. */
  readonly about: readonly number[];
};

/** The card an action is about, by its number in the deck, or null: the pack's plays name it, and an engine's own actions name it as `card`, or wrap the pack's. */
export function cardOf(action: unknown): number | null {
  if (typeof action !== "object" || action === null) return null;
  const a = action as { readonly card?: unknown; readonly action?: unknown };
  return typeof a.card === "number" ? a.card : cardOf(a.action);
}

/** Whose doing an action is where it is about no card, as the engine names it (`who`): of a helper that is given one order a turn, another order is the same thing done otherwise, as another place is to a card. */
const whoOf = (action: unknown): string | null => (action as { readonly who?: string } | null)?.who ?? null;

/** Shuffles the strong player is asked for a whole turn of its own on. */
const WHOLE_TURNS = 2;
/** Two ends of a turn no further apart than this are as good as each other, in health (packages/sim eval.ts). */
const AS_GOOD = 1;
/** Changes of one kind to one card that are played on at most: the same card on three places more says little new. */
const ALIKE_MOST = 3;

type Option = { readonly key: ActionKey; readonly card: number | null; readonly who: string | null; readonly ends: boolean };

/** What can be done on a state, each with the card it is about or whose doing it is, and whether it ends the turn. */
function optionsOf<G extends GameShape>(r: Rules<G>, on: StateOf<G>): readonly Option[] {
  const before = markOf(r, on);
  return r.engine.legal(r.engine.observe(on)).flatMap(({ key, action }) => {
    const s = r.engine.step(on, key);
    return s.ok ? [{ key, card: cardOf(action), who: whoOf(action), ends: cameOf(r, before, s.state) === "ended" && endsTurn(action) }] : [];
  });
}

/** Whether an action is the end of the turn itself, and not a blow that ended the fight. */
function endsTurn(action: unknown): boolean {
  const a = action as { readonly t?: unknown; readonly action?: unknown } | null;
  return a?.t === "endTurn" || (typeof a?.action === "object" && endsTurn(a.action));
}

/** Whether two keys are one action: the end of a turn is the same one however the player had laid his hand (shell engine.ts `offeredAs`). */
const isOne = (a: string, b: string): boolean => offeredAs(a) === offeredAs(b);
/** Another end of the turn, with the hand as he had laid it for his own. */
const laidSo = (key: ActionKey, own: ActionKey): ActionKey => `${key}${own.slice(offeredAs(own).length)}` as ActionKey;

/** The changes of one part of a turn. */
function inPart<G extends GameShape>(r: Rules<G>, part: Part<G>, at: number): Change<G>[] {
  const out: Change<G>[] = [];
  const { taken: did } = part, keys = did.map((t) => t.key);
  const add = (kind: ChangeKind, next: readonly ActionKey[], was: readonly Said<G>[], now: readonly Said<G>[], card: number | null = null) => out.push({ kind, part: at, keys: next, was, now, about: card === null ? [] : [card] });
  const options = did.map((t) => optionsOf(r, t.on));
  const last = did.at(-1)!, ends = options.at(-1)!.filter((o) => o.ends && !isOne(o.key, last.key)).map((o) => ({ ...o, key: laidSo(o.key, last.key) }));
  if (part.ends) for (const o of ends) add("end", [...keys.slice(0, -1), o.key], [last], [{ key: o.key, on: last.on }]);
  // The last of a part ends the turn, or is what showed something hidden: it can be another thing, and cannot be left out.
  const steps = part.ends ? did.slice(0, -1) : did;
  const its = steps.map((t, i) => options[i]!.find((o) => o.key === t.key));
  const cards = its.map((o) => o?.card ?? null), whose = its.map((o) => o?.who ?? null);
  for (const [i, t] of steps.entries()) {
    const before = keys.slice(0, i), after = keys.slice(i + 1);
    for (const o of options[i]!) {
      if (o.key === t.key || o.ends) continue;
      const now = [{ key: o.key, on: t.on }];
      if ((o.card !== null && o.card === cards[i]) || (o.who !== null && o.who === whose[i])) add("other", [...before, o.key, ...after], [t], now, o.card);
      // A card that is used later in the turn is not in another's place there: it is the same turn in another order.
      else if (o.card !== null && !cards.includes(o.card)) add("for", [...before, o.key, ...after], [t], now, o.card);
    }
    // Nor can the answer to what a card asks.
    if ((!part.ends && i === steps.length - 1) || asked(r, t.on)) continue;
    add("out", [...before, ...after], [t], []);
    if (!part.ends) continue;
    // What it cost may pay for another end of the turn that was out of reach.
    const freed = taken(r, part.start, [...before, ...after.slice(0, -1)]);
    if (freed.left > 0 || freed.came !== "goes on") continue;
    for (const o of optionsOf(r, freed.state)) if (o.ends && !isOne(o.key, last.key) && !ends.some((e) => isOne(e.key, o.key))) add("freed", [...before, ...after.slice(0, -1), o.key], [t, last], [{ key: o.key, on: freed.state }]);
  }
  if (part.ends) for (const o of options.at(-1)!) if (!o.ends && (o.card === null || !cards.includes(o.card)) && (o.who === null || !whose.includes(o.who))) add("more", [...keys.slice(0, -1), o.key, last.key], [], [{ key: o.key, on: last.on }], o.card);
  return out;
}

/** The steps of `keys` from a state, each with what it is taken on, or null where one of them cannot be. */
function steps<G extends GameShape>(r: Rules<G>, from: StateOf<G>, keys: readonly ActionKey[]): readonly Said<G>[] | null {
  const out: Said<G>[] = [];
  let on = from;
  for (const key of keys) {
    const s = r.engine.step(on, key);
    if (!s.ok) return null;
    out.push({ key, on });
    on = s.state;
  }
  return out;
}

/** The turn as the strong player goes on with it, on a few shuffles: where nothing smaller does it, this is what does. */
function wholeTurns<G extends GameShape>(r: Rules<G>, part: Part<G>, at: number): Change<G>[] {
  const did = part.taken.map((x) => x.key);
  return Array.from({ length: WHOLE_TURNS }, (_, k) => k).flatMap((k): Change<G>[] => {
    const own = ownTurn(r, shuffled(r, part.start, k));
    const whole = r.engine.pack === undefined ? (own as readonly ActionKey[]) : r.engine.pack.route(part.start, own);
    // The least of it that leaves as much: what it can do without is left out, one step after another, as long as the rest can be done.
    const { looks } = lookAt(r, part, whole, WHOLE_TURNS);
    let least = whole;
    for (let i = 0; i < least.length - 1; ) {
      const without = [...least.slice(0, i), ...least.slice(i + 1)];
      if (steps(r, part.start, without) !== null && lookAt(r, part, without, WHOLE_TURNS).looks >= looks - AS_GOOD) least = without;
      else i++;
    }
    return [whole, least].flatMap((keys): Change<G>[] => {
      const all = steps(r, part.start, keys);
      if (all === null) return [];
      const now = all.filter((x) => !did.some((k) => isOne(k, x.key)));
      const uses = now.filter((x) => !asked(r, x.on)), cards = uses.flatMap((x) => cardOf(r.engine.legal(r.engine.observe(x.on)).find((l) => l.key === x.key)?.action) ?? []);
      // Where it only goes as far as something hidden, the turn is still open there: what he did besides and still can is not left out.
      const open = part.ends && taken(r, part.start, keys).came !== "ended";
      const was = part.taken.filter((x) => !keys.some((k) => isOne(k, x.key)) && !(open && r.engine.step(all.at(-1)!.on, x.key).ok));
      if (was.length === 0 && now.length === 0) return [{ kind: "order", part: at, keys, was, now: all, about: [] }];
      return [{ kind: "turn", part: at, keys, was, now, about: cards.length === uses.length ? cards : [] }];
    });
  });
}

/** Every change there is of a part of a turn, the smallest first, some of them the same in what they come to. */
export const everyChange = <G extends GameShape>(r: Rules<G>, part: Part<G>, at: number): readonly Change<G>[] => [...inPart(r, part, at), ...wholeTurns(r, part, at)].sort((a, b) => sizeOf(a) - sizeOf(b));

/** What a part of a turn comes to on a few shuffles: what it leaves standing, how good that looks (packages/sim eval.ts), and on how many of them the player still stands. `goesOn`: the strong player had the rest of the turn. */
export type Look = { readonly same: string; readonly looks: number; readonly lives: number; readonly goesOn: boolean };

/**
 * `onTo`: how many steps the strong player thinks ahead to bring the part's turn to its end where these keys leave it open (a
 * card that asks something, or drew one). Without that such a turn is looked at before the foes have struck, and looks
 * better than any that ended. Regression (2026-12-24): a last turn "would have been lived through" by a card that saved nobody.
 */
export function lookAt<G extends GameShape>(r: Rules<G>, part: Part<G>, keys: readonly ActionKey[], shuffles: number, onTo: number | null = null): Look {
  const ended = Array.from({ length: shuffles }, (_, k) => {
    const { state, came } = taken(r, shuffled(r, part.start, k), keys, onTo ?? undefined);
    const goesOn = onTo !== null && part.ends && came !== "ended", pack = goesOn ? turnEnd(r, state, onTo) : packOf(r, state);
    const over = pack.screen.screen === "over" && pack.screen.result === "lost";
    if (fightOn(pack) === null) return { same: `${over ? "lost" : "won"}|${pack.run.hp}`, value: over ? -1000 : 1000 + pack.run.hp, lives: over ? 0 : 1, goesOn };
    const es = simIn(playedIn(r, part.start), pack);
    return { same: outcomeKey(es), value: evaluate(es), lives: pack.run.hp > 0 ? 1 : 0, goesOn };
  });
  return { same: ended.map((e) => e.same).join("\n"), looks: ended.reduce((a, e) => a + e.value, 0) / ended.length, lives: ended.reduce((a, e) => a + e.lives, 0), goesOn: ended.some((e) => e.goesOn) };
}

/**
 * The changes worth playing on, by what each came to (`looks`, in the order of `all`): each leaves something else standing
 * than the turn as it was (`did`) and than any smaller change. At most `most`, those whose end of the turn looks
 * best, and the strong player's own turn always among them.
 */
export function worthTrying<G extends GameShape>(all: readonly Change<G>[], looks: readonly Look[], did: Look, most: number): readonly { readonly change: Change<G>; readonly look: Look }[] {
  const seen = new Set([did.same]);
  const apart = all.flatMap((change, i) => {
    const look = looks[i]!;
    if (seen.has(look.same)) return [];
    seen.add(look.same);
    return [{ change, look }];
  });
  const strong = ({ change: c }: { readonly change: Change<G> }): boolean => c.kind === "turn" || c.kind === "order";
  const whole = apart.filter(strong), alike = new Map<string, number>();
  const rest = apart.filter((x) => !strong(x)).sort((x, y) => y.look.looks - x.look.looks).filter(({ change: c }) => {
    const like = [c.kind, ...c.was.map((x) => x.key), "|", ...c.about.map(String)].join();
    alike.set(like, (alike.get(like) ?? 0) + 1);
    return alike.get(like)! <= ALIKE_MOST;
  });
  return [...rest.slice(0, Math.max(0, most - whole.length)), ...whole];
}
