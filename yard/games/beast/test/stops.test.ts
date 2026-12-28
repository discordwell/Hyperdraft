// What a stop of the map gives him: a fight's pay and its room's bonus, the cards he may take, the Shop and the Rest (KEPT.md, bugs 46
// and 55, rulings 25, 26, 28, 29, 63 and 64, promise 3).

import { describe, expect, it } from "vitest";
import type { Action, CaseId, GameState, LegalAction } from "../../../packages/core/src/index.ts";
import { LAST_STOP, aheadOf, caseId, cloneState, createCard, createLog, defOf, encSim, fenceActions, finishEncounter, gameForRun, legalActions, newRun, nextStops, observe, rewardCards, rngKeys, rollCardOffer, rollFenceStock, seed, startEncounter, step, workable } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/index.ts";
import { encounterState, makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { fightId, trophyId } from "../content/keys.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KINDS, KIND_KEYS, STARTER, kindId } from "../mechanics/cage/cards.ts";
import { caseDataOf } from "../mechanics/cage/data.ts";
import { cagePort } from "../mechanics/cage/port.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import { act, read } from "./helpers/cage-fixture.ts";

const FRESH = newRun(game, { seed: seed(1), difficulty: "regular" });
const CASE = (key: string): CaseId => caseId(`beast_${key}`);
const cases = Object.values(game.content.cases);
/** The run on its first row, that fight behind him and its next stop of this kind. */
function onTheWay(kind: string, change: (s: GameState, stop: { case: string | null }) => void = () => {}): { readonly s: GameState; readonly go: Action } {
  const s = cloneState(FRESH), map = s.run.map!;
  map.at = map.stops.find((x) => x.row === 0)!.id;
  map.taken.push(map.at);
  s.run.closed.push(CASE("lockers"));
  s.run.day = 2;
  s.screen = { screen: "board" };
  const stop = nextStops(map)[0]! as { id: string; kind: string; case: string | null };
  [stop.kind, stop.case] = [kind, null];
  change(s, stop);
  return { s, go: { t: "travel", stop: stop.id } as Action };
}
const stepped = (s: GameState, a: Action): GameState => {
  const r = step(game, s, a);
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
};

/** A fight of the room won, its things in these cells: what the text told of it before it was over, his run after it, and the prize money it paid. */
function won(key: string, { cells = [["x", "y"]], day = 1 }: { readonly cells?: readonly (readonly string[])[]; readonly day?: number } = {}): { readonly told: readonly string[]; readonly s: GameState; readonly paid: number } {
  const { s } = onTheWay("fight"), { act: at, tier } = game.content.cases[CASE(key)]!;
  [s.run.act, s.run.day, s.run.hp] = [at, day, 40];
  // The key of its draws, as the map gives it: a boss's by its room alone.
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: CASE(key), soured: false, street: tier === "boss" ? null : { act: at, day } });
  const es = encSim({ game, state: s, log: createLog(false) }), before = s.run.gold;
  (es.enc.mech![CAGE] as unknown as CageState).cells = cells.map((kinds) => ({ heads: kinds.length, kinds, classes: kinds.map(() => "safe" as const), row: 1, hundred: false }));
  const { screen } = observe(game, s), told = screen.view === "encounter" ? (screen.mechLines ?? []) : [];
  es.enc.outcome = "victory";
  finishEncounter(es);
  return { told, s, paid: s.run.gold - before };
}
const inRoom = (key: string): readonly string[] => game.content.cases[CASE(key)]!.enemies.map((x) => x.enemy);

describe("a fight's prize money", () => {
  // LN540, 2026-12-20: a Hard fight paid less than a plain one, and then 6 on top, every time.
  it("is more for a Hard fight and more again for a boss, in the range the map says before, drawn a fight at a time", () => {
    const { stops } = observe(game, FRESH).run.map!, range = (kind: string) => stops.find((s) => s.kind === kind)!.pays!.goldRange!;
    // In rooms without a bonus, so that nothing but the cells and the kind of fight pays.
    const plain = won("drain").paid, hard = Array.from({ length: 8 }, (_, i) => won("eyes", { day: i + 1 }).paid - plain), boss = won("boss").paid - plain;
    expect([hard.filter((n) => n < range("hard").min || n > range("hard").max), boss >= range(LAST_STOP).min && boss <= range(LAST_STOP).max]).toEqual([[], true]);
    expect([range("hard").min > 0, range(LAST_STOP).min > range("hard").max, new Set(hard).size > 1]).toEqual([true, true, true]);
    expect(stops.filter((s) => s.kind === "fight" && s.pays?.goldRange !== undefined)).toEqual([]);
  });
});

describe("a room's bonus", () => {
  const steps = cases.flatMap((c) => ((x) => (x === undefined ? [] : [{ c, judge: x.judge, all: [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].map((e) => e.enemy as string) }]))(caseDataOf(game, c.id).step));

  // LN325. And one in place of the prize money stands in no room of one thing, whose money is 1 whatever he does (2026-12-22).
  it("asks for more than the fight does, and can be met", () => {
    expect(steps.length).toBeGreaterThan(9);
    for (const { c, judge, all } of steps) {
      if (judge.judge !== "clean") expect([c.name, all.length > 1]).toEqual([c.name, true]);
      if (judge.judge === "first" || judge.judge === "last") expect([c.name, all.filter((e) => e !== judge.thing).length > 0 && all.includes(judge.thing)]).toEqual([c.name, true]);
      // Who comes in once the first are shut in is never behind one door with them.
      if (judge.judge === "one-cell") expect([c.name, c.waves]).toEqual([c.name, []]);
    }
  });

  // 2026-12-22: it was a page of other cards, dealt once he had taken one of the first.
  it("that is a card has him take two of the same cards, and none after them", () => {
    const thing = (steps.find((x) => x.c.id === CASE("crates"))!.judge as { readonly thing: string }).thing, others = inRoom("crates").filter((e) => e !== thing);
    const takes = (s: GameState): LegalAction[] => (s.screen.screen === "reward" ? legalActions(game, s).filter((l) => l.action.t === "takeCard") : []);
    const met = won("crates", { cells: [others, [thing]] }).s, lost = won("crates", { cells: [[thing], others] }).s, offered = takes(met).length;
    expect(offered).toBe(takes(lost).length);
    expect(takes(stepped(lost, takes(lost)[0]!.action))).toEqual([]);
    const one = stepped(met, takes(met)[0]!.action), two = stepped(one, takes(one)[0]!.action);
    expect([takes(one).length, takes(two).length, Object.keys(two.run.deck).length]).toEqual([offered - 1, 0, Object.keys(met.run.deck).length + 2]);
  });

  // 2026-12-23: taking it kept the cells and the money alone, and what a deal carries on was gone.
  it("taken in place of the prize money leaves all the fight carries on to the next one", () => {
    const { s } = won("barricade", { cells: [inRoom("barricade")] }), carried = { last: ["beast_moth"], better: 2 };
    Object.assign(s.run.mech![CAGE] as object, carried);
    const { cells } = s.run.mech![CAGE] as { readonly cells?: unknown }, after = stepped(s, legalActions(game, s).find((l) => l.action.t === "mech")!.action);
    expect(after.run.mech![CAGE]).toMatchObject({ ...carried, cells });
    expect((after.run.mech![CAGE] as { readonly owed?: unknown }).owed).toBeUndefined();
  });
});

it("a tip taken for the prize money gives it back and names the nearest Fight ahead that he does not know yet, and that is the one he meets there", () => {
  const { s, paid } = won("barricade", { cells: [inRoom("barricade")] }), after = cloneState(stepped(s, legalActions(game, s).find((l) => l.action.t === "mech")!.action)), map = after.run.map!;
  const unknown = (x: GameState): string[] => observe(game, x).run.map!.stops.filter((k) => k.kind === "fight" && k.name === undefined && aheadOf(map, map.at!).has(k.id)).map((k) => k.id);
  const [told, ...more] = unknown(s).filter((id) => !unknown(after).includes(id)), rowOf = (id: string): number => map.stops.find((x) => x.id === id)!.row;
  expect([paid > 0, s.run.gold - after.run.gold, rowOf(told!), more]).toEqual([true, paid, Math.min(...unknown(s).map(rowOf)), []]);
  const { name } = observe(game, after).run.map!.stops.find((x) => x.id === told)!;
  map.at = map.stops.find((x) => x.to.includes(told!))!.id;
  const { screen } = stepped({ ...after, screen: { screen: "board" } }, { t: "travel", stop: told! } as Action);
  expect(screen.screen === "encounter" && game.content.cases[screen.enc.caseId]!.name).toBe(name);
});

describe("a fight on the map", () => {
  // 2026-12-22: a stop is dealt its room as he comes in, and it was dealt again over the one a tip had named.
  it("that was named before is the one he meets there", () => {
    const { s, go } = onTheWay("fight", (at) => void (at.run.map!.dealt = { [nextStops(at.run.map!)[0]!.id]: CASE("prizes") })), { screen } = stepped(s, go);
    expect(screen.screen === "encounter" && screen.enc.caseId).toBe(CASE("prizes"));
  });

  // 2026-12-13, 12-20: a cell kept the row and not the act, so one shut on Act 1's row 9 had held for no days on Act 2's row 2.
  it("of a later act shuts its cells on a later day than any of the act before", () => {
    const rowIn = (at: number, day: number): number => {
      const { s, go } = onTheWay("odd", (x, stop) => {
        [x.run.act, x.run.day] = [at as typeof x.run.act, day];
        stop.case = cases.find((c) => c.act === at && c.tier === "normal")!.id;
      });
      return cagePort(read(stepped(s, go), game), null).row();
    };
    expect(rowIn(2, 1)).toBeGreaterThan(rowIn(1, game.content.map!.rows));
    expect(rowIn(3, 1)).toBeGreaterThan(rowIn(2, game.content.map!.rows));
  });
});

// A reader, 2026-12-26: under the cards a boss gives stood "2 at least, 5 at most", as in any other fight, and there they are always three.
it("the cards he chooses from are as many as the fight says before it is won, and the least and the most of them are its own", () => {
  for (const key of ["drain", "eyes", "boss"]) {
    const each = [1, 2, 3, 4, 5, 6].map((heads) => {
      const { told, s } = won(key, { cells: [Array.from({ length: heads }, () => "x")] }), says = told.find((l) => l.includes("choose from"))!.match(/\d+/g)!.map(Number);
      // A Hard room's trophies come before its cards.
      for (let st = s; st.screen.screen === "reward"; st = stepped(st, legalActions(game, st)[0]!.action)) {
        const [head] = st.screen.queue;
        if (head?.choice === "card") return { cards: says[0], span: [says[1], says.at(-1)], given: head.options.length };
      }
      throw new Error(`${key} gives no cards`);
    });
    const given = each.map((x) => x.given);
    expect([key, each.map((x) => x.cards)]).toEqual([key, given]);
    for (const { span } of each) expect([key, span]).toEqual([key, [Math.min(...given), Math.max(...given)]]);
  }
});

// 2026-12-17.
it("a boss offers rares alone, a Hard room more of them than a plain fight, and each common he is offered brings one nearer", () => {
  const { offerOdds, rarePity } = game.content.economy;
  expect([offerOdds.elite.rare > offerOdds.normal.rare, rarePity.perCommon > 0]).toEqual([true, true]);
  for (const n of [1, 2, 3]) {
    const offer = rollCardOffer(game, { ...FRESH.run, seed: seed(n) }, rngKeys.firstChoice(), "boss").map((o) => game.content.cards[o.card]!.rarity);
    expect([offer.length > 1, new Set(offer)]).toEqual([true, new Set(["rare"])]);
  }
});

// As asked, 2026-12-27.
it("Just a Rehearsal is offered and sold until he has one, and then never, and nothing makes two of it", () => {
  const id = kindId("just_a_rehearsal"), one = cloneState(FRESH);
  createCard(one.run, id, 0, "run", "test/one" as Parameters<typeof createCard>[4]);
  const [met, sold] = [FRESH, one].map(({ run }) => Array.from({ length: 400 }, (_, n) => ({ ...run, seed: seed(n + 1) }))).map((runs) => [
    runs.some((run) => rollCardOffer(game, run, rngKeys.firstChoice(), "boss").some((o) => o.card === id)),
    runs.some((run) => JSON.stringify(rollFenceStock(game, run)).includes(id)),
    workable(game, runs[0]!, "copy").some((c) => c.card === id),
  ]);
  expect([met, sold]).toEqual([[true, true, false], [false, false, false]]);
});

describe("the Shop", () => {
  // LN538, LN541, 2026-12-19: its shelf held cards one was offered anywhere.
  it("sells two cards on a shelf of their own that one finds nowhere else, other ones from visit to visit", () => {
    const own = new Set<string>(), found = new Set<string>([...rewardCards(game).map((c) => c.id), ...game.content.starterDeck]), pairs = new Set<string>();
    for (const n of [1, 2, 3, 4])
      for (const fenceVisits of [1, 2, 3]) {
        const run = { ...FRESH.run, seed: seed(n), fenceVisits }, { cards, secondShelf = [] } = rollFenceStock(gameForRun(game, run), run);
        for (const c of cards) found.add(c.offer.card);
        for (const c of secondShelf) own.add(c.offer.card);
        pairs.add(secondShelf.map((c) => c.offer.card).sort().join());
        expect(new Set(secondShelf.map((c) => c.offer.card)).size).toBe(2);
      }
    expect([[...own].filter((c) => found.has(c)), pairs.size > 2]).toEqual([[], true]);
  });

  // LN153, LN255 and the plan's fourteenth promise: the starter's cards could never leave, and then the last of them could.
  it("takes out any copy of Put Up Bars, Duck and Hello, Everybody! but the last, and says why", () => {
    const KEPT: readonly KindKey[] = ["put_up_bars", "duck", "hello"];
    const kept = (k: KindKey): boolean => { const c = game.content.cards[kindId(k)]!; return c.type !== "junk" && c.kept === true; };
    expect(KIND_KEYS.filter(kept)).toEqual(KEPT);
    const at = (deck: GameState["run"]["deck"]): GameState => ({ ...FRESH, run: { ...FRESH.run, deck, gold: 999 }, screen: { screen: "fence", stock: { ...rollFenceStock(game, FRESH.run), removalPrice: 0 } } }) as GameState;
    const outs = (s: GameState, k: KindKey): number => fenceActions(game, s).filter((a) => a.t === "removeCard" && defOf(game, s.run, a.card).id === kindId(k)).length;
    const has = (k: KindKey): number => STARTER.filter((x) => x === k).length, whole = at(FRESH.run.deck);
    expect(["surprise" as const, ...KEPT].map((k) => outs(whole, k))).toEqual([has("surprise"), ...KEPT.map((k) => (has(k) > 1 ? has(k) : 0))]);
    // One of each of the three.
    const one = at(Object.fromEntries(Object.entries(FRESH.run.deck).filter(([, c], i, all) => c.card === kindId("surprise") || all.findIndex(([, x]) => x.card === c.card) === i)));
    expect(["surprise" as const, ...KEPT].map((k) => outs(one, k))).toEqual([has("surprise"), 0, 0, 0]);
    const [bars, duck, hello] = KEPT.map((k) => KINDS[k].name);
    expect(renderObservation(observe(game, whole))).toContain(`Never your last ${bars}, ${duck} or ${hello}`);
  });

  it("so a deck of those three alone wins a fight", () => {
    const deck = STARTER.filter((k) => k !== "surprise").map((k) => ({ card: kindId(k), upgraded: false }));
    let s: GameState = encounterState(game, { caseId: fightId("moths"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 1);
    for (const bot = makeBot(game, { bot: "t2" }); s.screen.screen === "encounter"; ) s = act(s, bot.decide(observe(game, s), publicModel(game, s)).key, game).state;
    expect(s.run.lastEncounter?.result).toBe("victory");
  });
});

// LN125, LN319. Reading Glasses are the one trophy that acts here alone.
it("a Rest has him sleep or read, one or the other, and Reading Glasses have him read one more", () => {
  const rest = (what: "rest" | "study", glasses = false): readonly [number, number] => {
    const { s: board, go } = onTheWay("rest", (x) => {
      x.run.hp = 30;
      if (glasses) x.run.relics.push(trophyId("reading_glasses"));
    });
    let s = stepped(stepped(board, go), { t: "offDuty", what } as Action);
    while (s.screen.screen === "study") s = stepped(s, legalActions(game, s).find((l) => l.action.t === "upgrade")!.action);
    expect(legalActions(game, s).filter((l) => l.action.t === "offDuty")).toEqual([]);
    return [s.run.hp - 30, Object.values(s.run.deck).filter((c) => c.tier > 0).length];
  };
  const [healed, none] = rest("rest"), [still, read_] = rest("study");
  expect([healed > 0, none, still, read_ > 0]).toEqual([true, 0, 0, true]);
  expect(rest("study", true)).toEqual([0, read_ + 1]);
});
