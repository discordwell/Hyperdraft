// What a held card marks on the page (mechanics/train/marks.ts), held to what the game then does as the card is really
// played or coupled there: every card of the game, both sides, as printed and better, on trains of several lengths, with
// places empty in front, between and behind. A card that comes to the game is held to it with no line written here.

import { expect, it } from "vitest";
import type { CardUid, EnemyUid } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { turnAhead } from "../mechanics/train/forecast.ts";
import type { Marks } from "../mechanics/train/marks.ts";
import { AS_EVER, marksAt } from "../mechanics/train/marks.ts";
import type { TrainView } from "../mechanics/train/view.ts";
import type { Act, Hires } from "../mechanics/types.ts";
import { flatActs } from "../mechanics/types.ts";
import type { Fight, Named, Ride } from "./helpers/card-fights.ts";
import { ride } from "./helpers/card-fights.ts";
import { edit, read, trainIn } from "./helpers/train-fixture.ts";

const KEYS = Object.keys(KINDS) as CardKey[];
const PILE: readonly CardKey[] = Array.from({ length: 12 }, (_, i): CardKey => (i % 2 === 0 ? "brace" : "coal_shovel"));
const inOrder = (ns: Iterable<number>): number[] => [...new Set(ns)].sort((a, b) => a - b);

/** A fight with these carriages loaded, by their numbers, eight of them in all: the hand's first card is the one held. */
function train(held: Named, on: Readonly<Record<number, Named>>, o: Ride = {}): Fight {
  const places = Object.keys(on).map(Number);
  const f = ride({ energy: 9, foes: 2, heat: 6, block: 5, draw: PILE, ...o, hand: [held, ...(o.hand ?? ["brace", "cinder"])], cars: places.map((n) => on[n]!) });
  return { ...f, s: edit(f.s, (_es, t) => void (t.cars = Object.fromEntries(places.map((n, i) => [String(n), f.cars[i]! as number]))), f.game) };
}
const all = (n: Named, ...places: number[]): Readonly<Record<number, Named>> => Object.fromEntries(places.map((p) => [p, n]));
const cardAt = (f: Fight, i = 0): number => f.hand[i]! as number;
const foesOf = (f: Fight): number[] => read(f.s, f.game).enc.enemies.map((e) => e.uid as number);
/** The marks of the held card: over a carriage, over a foe by its place, or over the open ground. */
const over = (f: Fight, on: number | null, foe: number | null = null): Marks => marksAt(f.game, f.s, cardAt(f) as CardUid, on, foe === null ? null : (foesOf(f)[foe - 1]! as EnemyUid));

type To = { readonly unit: string; readonly uid?: number };
type Ev = { readonly e: string; readonly by?: string; readonly ev?: string; readonly n?: number; readonly about?: { readonly card?: number; readonly block?: number; readonly foe?: number }; readonly target?: To; readonly unit?: To; readonly block?: string; readonly children?: readonly Ev[] };

/** What an act of the player did to the train and the foes, by the events the page is told: a play, or the end of the turn as far as the foes' own. */
function didBy(f: Fight, key: string): Marks {
  const l = legalAction(f.game, f.s, key);
  const r = l === null ? null : step(f.game, f.s, l.action);
  if (r === null || !r.ok) throw new Error(`${key} is refused`);
  const card = cardAt(f);
  const was = trainIn(f.s, f.game);
  const stood = new Map(Object.entries(was.cars).map(([n, uid]) => [uid, Number(n)]));
  const [cards, foes, places]: number[][] = [[], [], []];
  const goes = new Map<number, number>();
  const better: number[] = [];
  const [hires, again]: [Hires[], { foe: number; turns: number }[]] = [[], []];
  let lost = false;
  const walk = (events: readonly Ev[]): void => {
    for (const e of events) {
      if (e.children !== undefined) walk(e.children);
      const to = e.e === "hit" ? e.target : e.e === "status" ? e.unit : undefined;
      if (to?.unit === "enemy") foes!.push(to.uid!);
      if (e.e !== "mech" || e.by !== "train") continue;
      const flatcar = (e.about?.block ?? -1) + 1;
      if (e.ev === "swap") cards!.push(...[...stood].filter(([, n]) => n === flatcar || n === e.n).map(([uid]) => uid));
      if (e.ev === "off") foes!.push(e.about!.foe!);
      if (e.ev === "again") again.push({ foe: e.about!.foe!, turns: e.n! });
      if (e.ev === "hire") hires.push({ foe: e.about!.foe!, blow: e.n!, flatcar: flatcar > 0 ? flatcar : null });
      const uid = e.about?.card;
      // Second Wind stands on the train itself, played.
      if (e.ev === "couple" && uid === card && key.startsWith("play:")) places!.push(flatcar);
      if (uid === undefined || uid === card) continue;
      if (e.ev === "loose" || e.ev === "uncouple") lost = true;
      // The cows of a carriage destroyed climb on by themselves.
      if (["firing", "light", "out", "tuned", "loose", "uncouple"].includes(e.ev!) || (e.ev === "cows" && !lost)) cards!.push(uid);
      if (e.ev === "tuned") better.push(uid);
      if (e.ev !== "couple") continue;
      if (was.cars[String(flatcar)] === undefined) places!.push(flatcar);
      if (f.hand.includes(uid as CardUid)) goes.set(flatcar, uid);
    }
  };
  walk((r.events[0] as unknown as Ev).children!);
  if (key.startsWith("play:") && r.state.screen.screen === "encounter") cards!.push(...trainIn(r.state, f.game).resting.filter((uid) => !was.resting.includes(uid)));
  const view = observe(f.game, r.state).screen;
  const starts = key.startsWith("play:") ? (view.view === "encounter" ? (view.mech!["train"] as unknown as TrainView).starts : AS_EVER) : turnAhead(f.game, f.s, key.slice("endTurn:".length))!.starts;
  return { carriages: inOrder(cards!.flatMap((uid) => stood.get(uid) ?? [])), foes: inOrder(foes!), places: inOrder(places!), goes: [...goes].sort((a, b) => a[0] - b[0]).map(([flatcar, card]) => ({ card, flatcar })), better: inOrder(better.flatMap((uid) => stood.get(uid) ?? [])), hires, again, next: starts.hand && starts.passes === 1 ? null : starts };
}

/** Whether a side names carriages it leaves as they are: it copies one, or holds of some. No event tells of those. */
const onlyNames = (side: readonly Act[]): boolean => flatActs(side).some((a) => a.do === "copy" || a.do === "sitOut" || (a.do === "couple" && a.from === "cinder") || (a.do === "while" && ("who" in a || a.what === "mirror" || a.what === "deadMirror" || a.what === "cowsGive")));

/** Each way a held card can be let go: over a foe or the open ground, and on the first, the last and a middle one of the empty carriages. */
function* waysOf(f: Fight): Generator<{ readonly key: string; readonly said: Marks; readonly side: "played" | "coupled"; readonly foe: number | null }> {
  const card = cardAt(f);
  for (const { key } of legalActions(f.game, f.s).filter((l) => l.key === `play:${card}` || l.key.startsWith(`play:${card}:`))) {
    const foe = /:e(\d+)/.exec(key)?.[1];
    yield { key, said: marksAt(f.game, f.s, card as CardUid, null, foe === undefined ? null : (Number(foe) as EnemyUid)), side: "played", foe: foe === undefined ? null : Number(foe) };
  }
  const { cars, flatcars } = trainIn(f.s, f.game);
  const empty = Array.from({ length: flatcars }, (_, i) => i + 1).filter((n) => cars[String(n)] === undefined);
  for (const n of new Set([empty[0], empty[empty.length >> 1], empty.at(-1)])) if (n !== undefined) yield { key: `endTurn:${card}@${n}`, said: over(f, n), side: "coupled", foe: null };
}

/** The trains a card is held over, by the places loaded: as printed on each of them, and better on the one with gaps in it. */
const TRAINS: readonly (readonly [tier: 0 | 1, places: readonly number[]])[] = [[0, []], [0, [2]], [0, [1, 2, 3, 4, 5]], [1, [2, 4, 5]]];

// The owner, 5.148: what a held card marks is what it then does. The others here are Braces: they touch no carriage and no
// foe, so all that is done to one is this card's doing.
it("what a held card marks is what it then does, on every train", () => {
  const met = { carriages: 0, foes: 0, places: 0 };
  for (const key of KEYS)
    for (const [tier, places] of TRAINS) {
      const f = train(tier === 1 ? `${key}+` : key, all("brace", ...places), places.length === 3 ? { cows: { 1: 2, 3: 1 }, alight: { 2: 2 } } : {});
      const kept = JSON.stringify(f.s);
      for (const { key: act, said, side, foe } of waysOf(f)) {
        const did = didBy(f, act);
        const where = `${key} ${tier} on ${places.join(" ")}, ${act}`;
        // The foe it is held over is lit, and not marked.
        const real = { ...did, foes: did.foes.filter((x) => x !== foe) };
        const named = onlyNames(KINDS[key][side][tier]);
        expect({ where, ...said, ...(named ? { carriages: said.carriages.filter((n) => did.carriages.includes(n)) } : {}) }).toEqual({ where, ...real });
        for (const of of ["carriages", "foes", "places"] as const) if (said[of].length > 0) met[of]++;
      }
      expect(JSON.stringify(f.s), key).toBe(kept);
    }
  for (const of of ["carriages", "foes", "places"] as const) expect(met[of], of).toBeGreaterThan(10);
});

// What another carriage does as it is set off is that one's: it is no mark of this card. So here every mark is to come true,
// and what comes true besides is not asked.
it("and in any company every mark comes true", () => {
  const bad: string[] = [];
  KEYS.forEach((key, i) => {
    const tier = (i % 2) as 0 | 1;
    const near = (k: number): Named => `${KEYS[(i * 7 + k * 31) % KEYS.length]!}${k % 2 === 0 ? "+" : ""}`;
    const f = train(tier === 1 ? `${key}+` : key, { 1: near(1), 2: near(2), 4: near(3), 5: near(4) }, { cows: { 2: 1 }, alight: { 3: 2 } });
    for (const { key: act, said, side, foe } of waysOf(f)) {
      const did = didBy(f, act);
      for (const of of ["carriages", "foes", "places"] as const) {
        if (of === "carriages" && onlyNames(KINDS[key][side][tier])) continue;
        const not = said[of].filter((n) => !did[of].includes(n) && n !== foe);
        if (not.length > 0) bad.push(`${key} ${tier} beside ${[1, 2, 3, 4].map(near).join(" ")}, ${act}: ${of} ${not.join(" ")}`);
      }
    }
  });
  expect(bad).toEqual([]);
});
