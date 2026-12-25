// What lies between two fights: the first hand, the shops, what is handed out, what the map promises and what is said. Each was met by a
// player, on the day before its name (December 2026).

import { expect, it } from "vitest";
import type { GameState, LogEntry, MapStop, RelicId } from "../../../packages/core/src/index.ts";
import { deckCards, legalActions, observe, relicPool, seed, step } from "../../../packages/core/src/index.ts";
import { EVENTS } from "../content/events.ts";
import { asks } from "../content/relics.ts";
import { tracks } from "../content/tracks.ts";
import { cameAt, eventAt } from "../mechanics/road.ts";
import { gives, promised } from "../mechanics/things.ts";
import { fumble } from "../players/blind.ts";
import { N } from "../wiki/reads.ts";
import { can, cardOf, does, enc, game, hand, inFight, shell, view } from "./helpers/fight.ts";
import { chose, first, into, meets, onward, run, stops, to, win } from "./helpers/run.ts";

const { cards, enemies, relics } = game.content, ON = ["regular", "hard"] as const, SEEDS = Array.from({ length: 40 }, (_, k) => k + 1);

// Filmed on Hard: a card that does nothing, the Crusher and three Plates.
it("23: the first hand of a run has the Crusher, a Cut and a Plate in it, and no junk", () => {
  const poor = ON.flatMap((on) => SEEDS.map((n) => {
    let s = run(on, n);
    while (!inFight(s)) s = does(s, () => true);
    return hand(s);
  })).filter((has) => !["crusher", "cut", "plate"].every((c) => has.includes(c)) || has.some((c) => cards[c as never]!.type === "junk"));
  expect(poor).toEqual([]);
});

// 25: "All you walk in with counts double on turn 1": of 27 Shell only 15 did, for the Shell that events had given her came after.
it("25: with the Oilcloth Cover the Shell an event has her walk in with counts double too", () => {
  const at = chose("trestle", 1), bare = shell(meets(at, "a1_watchman")), s = structuredClone(at);
  s.run.relics = ["cover" as RelicId];
  const walks = meets(s, "a1_watchman");
  expect([bare > N.wears, shell(walks), view(walks).moult.might]).toEqual([true, bare + 5, Math.floor((2 * (bare + 5)) / N.per)]);
});

// The second shop of an act came two rows after the first, and she had 8 pearls.
it("23: from one shop to the next are four rows at least, by every road", () => {
  const near = SEEDS.flatMap((n) => ([1, 2, 3] as const).flatMap((act) => {
    const { stops: all } = tracks(game, seed(n), act, {}), after = (s: MapStop) => all.filter((o) => s.to.includes(o.id));
    return all.filter((s) => s.kind === "shop").filter((shop) => { let on = after(shop); return [1, 2, 3].some(() => { const is = on.some((s) => s.kind === "shop"); on = on.flatMap(after); return is; }); }).map((s) => `${n}, act ${act}: ${s.id}`);
  }));
  expect(near).toEqual([]);
});

const EVERY = ["common", "uncommon", "rare", "boss", "fence"] as const;
const handedOut = (s: GameState, act: number): readonly RelicId[] => relicPool(game, { ...s.run, act: act as never }, EVERY);
// Shell Puller was the only pay of a hard fight while the Horn of the Stag made every moult free.
it("23: a relic made empty by one she owns is not handed out", () => {
  const empty = Object.entries(asks).flatMap(([id, { emptiedBy = [] }]) => emptiedBy.map((by) => [id, by] as const));
  expect(empty.length).toBeGreaterThan(0);
  expect(empty.filter(([id, by]) => { const s = run(); s.run.relics.push(by as RelicId); return !(by in relics) || handedOut(s, 2).includes(id as RelicId); })).toEqual([]);
});
// Drover's Blanket came the stop after he had left it in a chest; four more in a chest, after a fight and at an event.
it("23: a relic she had in sight and left does not come again in that act, and may in the next", () => {
  const sights: Readonly<Record<string, (s: GameState) => readonly RelicId[]>> = {
    chest: (s) => (s.screen.screen === "reward" ? (s.screen.queue[0] as { readonly options: readonly RelicId[] }).options : []),
    shop: (s) => (s.screen.screen === "fence" ? s.screen.stock.relics.map((r) => r.relic) : []),
    event: (s) => (eventAt(game, s)?.choices ?? []).flatMap((c) => c.gets.flatMap((g) => g.relic ?? [])),
  };
  for (const [kind, sight] of Object.entries(sights)) {
    const at = first((n) => { const s = run("hard", n), stop = stops(s, kind).find((x) => sight(into(s, x)).length > 0); return stop === undefined ? s : into(s, stop); }, (s) => sight(s).length > 0), seen = sight(at), left = does(at, (l) => /leave/i.test(l.key));
    expect([1, 2].map((act) => seen.filter((r) => handedOut(left, act).includes(r))), kind).toEqual([[], seen]);
  }
});

// "Upgrade Plate and Cut" with four of each did one of each, and nothing was shown.
it("23: what a choice at an event says is what it does to the deck, and what is shown after", () => {
  const has = (s: GameState) => deckCards(s.run), better = (s: GameState): number => has(s).filter((c) => c.tier > 0).length;
  for (const { id, act } of EVENTS) {
    const s = to(first((n) => run("hard", n), (x) => stops(x, "event").length > 0), "event");
    Object.assign(s.run, { act, hp: 30 });
    Object.assign(s.run.mech!["moult"] as object, { met: EVENTS.filter((e) => e.id !== id).map((e) => ({ act: 0, stop: "", event: e.id, choice: "leave" })) });
    const here = eventAt(game, s)!;
    expect(here.id).toBe(id);
    for (const c of here.choices.filter((x) => x.key !== null)) {
      const went = does(s, (l) => l.key === c.key), came = cameAt(game, went)!, up = came.gets.flatMap((x) => x.cards ?? []), texts = (x: typeof c | typeof came) => [x.label, ...x.pays, ...x.gets].map((p) => (typeof p === "string" ? p : p.text));
      expect([texts(came), better(went) - better(s)], `${id}: ${c.label}`).toEqual([texts(c), up.length]);
      // Of a card she has more of it says how many it takes.
      for (const { id: card } of up) if (has(s).filter((x) => x.card === card).length > 1) expect(c.gets.map((g) => g.text).join(" ")).toMatch(new RegExp(`(an?|one|\\d of your) ${cards[card]!.name}`));
    }
  }
});

/** A run at the stop before the first of this kind, with these relics on, and what the map says of it there. */
function before(kind: string, on: readonly string[]) {
  const from = first((n) => { const s = run("hard", n); s.run.relics.push(...(on as readonly RelicId[])); return s; }, (s) => stops(s, kind).length > 0), stop = stops(from, kind)[0]!, says = observe(game, from).run.map!.stops.find((s) => s.id === stop.id)!.says;
  Object.assign(from.run, { hp: 40 });
  return { from, there: into(from, stop), says: (promised(game, from.run, kind, says) ?? says).toLowerCase() };
}
// Under the Dealer's Contract the map promised a card for every fight, and no fight left one.
it("23: what the map says a stop gives is what it gives, whatever relics she has on", () => {
  for (const on of [[], ["contract"], ["thumb"], ["creel"], ["cuirass"], ["contract", "thumb"]]) for (const kind of ["fight", "hard"]) {
    const { from, there, says } = before(kind, on);
    let s = win(there), card = false;
    while (s.screen.screen === "reward") { card ||= s.screen.queue[0]?.choice === "card"; s = does(s, (l) => l.key.startsWith("takeRelic") || l.key === "skipCard"); }
    const got = s.run.relics.length - from.run.relics.length, pearls = s.run.gold - there.run.gold, [, least, most] = /(\d+) to (\d+) pearls/.exec(says) ?? [null, 0, 0];
    expect([card, got, pearls >= Number(least) && pearls <= Number(most)], says).toEqual([/a card/.test(says), /two relics/.test(says) ? 2 : /a relic\b/.test(says) ? 1  : 0, true]);
    // The list beside the map says it in two words.
    expect(gives(game, from.run, kind), says).toBe(kind === "hard" ? ["", "a relic", "two relics"][got] : card ? "a card" : "a jar");
  }
  for (const on of [[], ["bolt"], ["grindstone"]]) {
    const { there, says } = before("rest", on), study = does(there, (l) => l.key === "offDuty:study").screen;
    // The Bolt has upgraded all she has.
    const left = on.includes("bolt") ? 0 : study.screen === "study" ? study.left : 0;
    expect([can(there, (l) => l.key === "offDuty:rest"), left], says).toEqual([/heal/.test(says), Number(/make (\d+) card/.exec(says)?.[1] ?? 0)]);
  }
});
// It forced two relics on her of the three it named.
it("23: with the Dealer's Contract she chooses each of the two relics out of three", () => {
  let s = win(before("hard", ["contract"]).there);
  const laid: number[] = [];
  while (s.screen.screen === "reward") {
    const lies = legalActions(game, s).filter((l) => l.key.startsWith("takeRelic"));
    if (lies.length > 0) laid.push(lies.length);
    s = does(s, (l) => l.key === (lies[0]?.key ?? "skipCard"));
  }
  expect(laid).toEqual([3, 3]);
});

/** What is said aloud in a fight's log: the words in “ ”. */
const aloud = (log: readonly LogEntry[]): string[] => log.flatMap((x) => ("block" in x ? aloud(x.children) : "told" in x && typeof x.told === "string" ? [...x.told.matchAll(/“[^”]+”/g)].map((m) => m[0]) : []));
/** Everything said to her in one run, won by the road with the most events, and where it ends. */
function said(n: number): { readonly heard: readonly string[]; readonly end: GameState } {
  const heard: string[] = [], hear = (x: string | null | undefined): void => { if (x) heard.push(x); };
  let s = run("regular", n), was = "";
  for (let k = 0; k < 6000 && s.screen.screen !== "over"; k++) {
    const at = `${s.run.act}/${s.run.map?.at ?? ""}/${s.screen.screen}`, legal = legalActions(game, s), all = new Map(s.run.map?.stops.map((x) => [x.id as string, x]) ?? []), here = eventAt(game, s);
    const most = (id: string): number => { const x = all.get(id)!; return (x.kind === "event" ? 1 : 0) + Math.max(0, ...x.to.map(most)); };
    if (inFight(s)) { s.run.hp = s.run.maxHp; for (const e of enc(s).enemies) Object.assign(e, { hp: Math.min(e.hp, 1), block: 0 }); }
    else if (at !== was) for (const scene of observe(game, s).run.map?.scenes ?? []) for (const p of scene.panels) for (const l of p.lines) hear(l.says);
    hear(here?.says);
    was = at;
    const blow = inFight(s) ? legal.find(({ action: a }) => a.t === "play" && a.target !== null && cards[cardOf(s, a.card) as never]?.type === "attack")?.key ?? fumble(game, s, observe(game, s), () => 0) : null;
    const ways = legal.filter((l) => l.action.t === "travel"), key = blow ?? ways.sort((a, b) => most(b.key.slice(7)) - most(a.key.slice(7)))[0]?.key ?? here?.choices.find((c) => c.key !== null)?.key ?? (legal.find((l) => l.action.t === "leaveFence") ?? legal[0]!).key;
    const went = step(game, s, legal.find((l) => l.key === key)!.action);
    if (!went.ok) throw new Error(`refused: ${key}`);
    if (key.startsWith("mech:moult:event")) hear(cameAt(game, went.state)?.after);
    heard.push(...aloud(went.events));
    s = went.state;
  }
  return { heard, end: s };
}
// Hamo Pask said "I'm shut Friday." at two stalls of one act, word for word.
it("23: nobody says a thing twice in a run", () => {
  for (const n of [1, 4]) {
    const { heard, end } = said(n);
    expect([end.screen.screen, end.run.hp > 0, heard.length > 10, heard.filter((x, i) => heard.indexOf(x) !== i)], `seed ${n}`).toEqual(["over", true, true, []]);
  }
});

// The Wallfish's note was five paragraphs long: "I read it twice".
it("23: a rule of a foe is two short sentences at most on the fight's page", () => {
  const long = Object.values(enemies).flatMap((e) => (e.traits ?? []).filter(({ says }) => says.length > 150 || says.split(/[.!?](?:\s|$)/).filter(Boolean).length > 2).map(({ says }) => `${e.name}: ${says}`));
  expect(long).toEqual([]);
});
