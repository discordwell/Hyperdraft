// The pages of a run between its fights: the title, the chart, the coves, the shops, the dark water and the end.

import { expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../../packages/core/src/index.ts";
import { turnsOf } from "../../../../packages/lookback/src/fight.ts";
import { answer, lookBack } from "../../../../packages/lookback/src/look.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { playLesson } from "../../../../packages/shell/src/lesson/play.ts";
import type { Told } from "../../../../packages/shell/src/lookback/talk.ts";
import { NO_PAST, withRun } from "../../../../packages/shell/src/session/past.ts";
import { memoryStore, writePast } from "../../../../packages/shell/src/session/save.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { buttons } from "../../content/economy.ts";
import { game } from "../../content/index.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";
import type { On } from "./on-page.tsx";
import { FORMS, WINDOWS, onPage, tagsWith, valueOf } from "./on-page.tsx";

const { engine } = client;
const legalAt = (state: GameState) => engine.legal(engine.observe(state as Shape["state"]));
const go = (state: GameState, key: string): GameState => {
  const r = engine.step(state as Shape["state"], key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
};
/** Every page of a whole run, of a fight its first, sailed by the first way that leads somewhere, its fights won at a blow. */
function voyage(difficulty: Difficulty, seed: number): readonly GameState[] {
  let state: GameState = engine.newRun({ seed, difficulty, variant: null }, engine.profiles.fresh);
  const pages: GameState[] = [];
  for (let n = 0; n < 900 && state.screen.screen !== "over"; n++) {
    state = structuredClone(state);
    Object.assign(state.run, { hp: Math.ceil(state.run.maxHp / 2), gold: 60 });
    if (state.screen.screen !== "encounter" || pages.at(-1)?.screen.screen !== "encounter") pages.push(state);
    if (state.screen.screen === "encounter") for (const e of state.screen.enc.enemies) Object.assign(e, { hp: 1, block: 0 });
    const keys = legalAt(state).map((l) => l.key as string), pick = (what: RegExp) => keys.find((k) => what.test(k));
    state = go(state, pick(/^play:\d+:e/) ?? pick(/^play/) ?? pick(/^endTurn/) ?? pick(/^take/) ?? (n % 2 === 0 ? pick(/^mech|^offDuty|^buy/) : undefined) ?? pick(/^travel/) ?? keys[0]!);
  }
  return pages;
}
const kindOf = ({ screen }: GameState, keys: readonly string[]): "shop" | "reward" | "map" | "cove" | "dark" | "fight" =>
  screen.screen === "fence" ? "shop" : screen.screen === "reward" ? "reward" : screen.screen === "encounter" ? "fight" : keys.some((k) => k.startsWith("offDuty")) ? "cove" : keys.some((k) => k.startsWith("travel")) ? "map" : "dark";
/** The first page of each kind there is on a coast, of a voyage. */
const kinds = (pages: readonly GameState[]) => new Map([...pages].reverse().filter((state) => (state.run.map?.at ?? null) !== null).map((state) => [kindOf(state, legalAt(state).map((l) => l.key)), state] as const));

const NAMED = { shop: "the shop", cove: "the cove", reward: "the reward", map: "the map" } as const;
// KEEP 18 (2026-12-24, 2026-12-26)
it.each(["regular", "hard"] as const)("Undo takes back every deed at a stop on %s, says where it leads, and stops at Pip's sailing", (difficulty) => {
  const wrong: string[] = [], seen = new Set<string>();
  for (const state of [2, 3].flatMap((seed) => voyage(difficulty, seed))) {
    const legal = legalAt(state), stop = kindOf(state, legal.map((l) => l.key));
    if (stop === "fight") continue;
    for (const { key, action: a } of legal) {
      const deed = `${stop}: ${a.t} ${a.t === "mech" ? a.payload.split(":")[0] : ""}`.trim();
      if (seen.has(deed)) continue;
      seen.add(deed);
      const p = onPage(state), was = p.store.obs()!, page = p.html("desk");
      p.press(key);
      // The next stop is one of its own. On Hard the last choice before the next coast stands too: it shows what lies there.
      if (a.t === "travel" || (difficulty === "hard" && (was.run.act !== p.store.obs()!.run.act || (was.run.map === undefined && p.store.obs()!.run.map !== undefined)))) {
        if (p.store.undo()) wrong.push(`${deed}: goes back, though Pip is past it`);
        continue;
      }
      const line = valueOf(tagsWith(p.html("desk"), 'data-control="undo"')[0] ?? "", "data-tip-line"), [, to = "", what] = /^Back to (.+): before you (.+)\.$/.exec(line) ?? [];
      if (what === undefined || (stop in NAMED ? to !== NAMED[stop as keyof typeof NAMED] : !page.includes(to))) wrong.push(`${deed}: Undo says "${line}"`);
      p.store.undo();
      p.store.settleNow();
      const back = p.store.obs()!;
      if (JSON.stringify([back.run, back.screen, back.road]) !== JSON.stringify([was.run, was.screen, was.road])) wrong.push(`${deed}: not as it was`);
    }
  }
  expect(wrong).toEqual([]);
  for (const deed of ["shop: buyCard", "shop: buyRelic", "shop: removeCard", "shop: leaveFence", "cove: offDuty", "cove: mech bed", "reward: takeCard", "map: travel"]) expect([...seen]).toContain(deed);
});

// KEEP 18 (2026-12-24, 2026-12-26)
it.each(["regular", "hard"] as const)("what a shop sold can be taken back on the map too, till Pip sails on, on %s", (difficulty) => {
  const p = onPage(voyage(difficulty, 2).find((state) => legalAt(state).some((l) => l.key.startsWith("buyCard")))!), was = p.store.obs()!.run;
  for (const what of [/^buyCard/, /^leaveFence/]) p.press(what);
  expect([p.store.undo(), p.store.undo(), p.store.obs()!.run]).toEqual([true, true, was]);
  for (const what of [/^buyCard/, /^leaveFence/, /^travel/]) p.press(what);
  while (p.store.undo());
  expect(p.store.obs()!.run.gold).toBeLessThan(was.gold);
});

// KEEP 20 (2026-12-24): "sometimes when you're taking a card, you have to decide on the map".
it("brings the map over every page of a run and leaves the page as it was, with the same four signs in the same order on each", () => {
  const pages = kinds(voyage("hard", 2));
  expect([...pages.keys()].sort()).toEqual(["cove", "dark", "fight", "map", "reward", "shop"]);
  for (const [kind, state] of pages) for (const on of Object.keys(WINDOWS) as On[]) {
    const p = onPage(state), was = p.html(on), legal = p.store.getSnapshot().model.legal.map((l) => l.key), where = `${kind} on a ${on}`;
    expect(tagsWith(was, "data-control").map((tag) => valueOf(tag, "data-control")).filter((c) => /^(deck|map|rules|settings)$/.test(c)), where).toEqual(["deck", "map", "rules", "settings"]);
    if (kind === "map") continue;
    expect(was, where).not.toContain('data-region="chart"');
    p.store.openDrawer("map");
    expect(p.html(on), where).toContain('data-region="chart"');
    expect(p.store.getSnapshot().model.legal.map((l) => l.key), where).toEqual(legal);
    p.store.cancel();
    expect(p.html(on) === was, `${where}, once the map is gone`).toBe(true);
  }
});

// KEEP 21 (2026-12-24)
it.each(["regular", "hard"] as const)("starts a run on %s with one press on the title, and no lesson comes unasked", (difficulty) => {
  const p = onPage(null, { storage: memoryStore() });
  for (const on of FORMS) for (const control of ["new-regular", "new-hard", "lesson"]) expect(tagsWith(p.html(on), `data-control="${control}"`), `${control} on a ${on}`).toHaveLength(1);
  p.store.send({ kind: "newRun", difficulty, variant: null });
  p.store.closeIntro();
  expect(p.store.obs()!.run.difficulty).toBe(difficulty);
  for (const what of [/^takeRelic/, /^travel/]) p.press(what);
  expect([p.store.obs()!.screen.view, p.store.lesson(), p.store.inTutorial()]).toEqual(["encounter", null, null]);
});

// KEEP 21 (2026-12-24)
it("plays the Tutorial through its three waters to its end, and the run stands as it stood", async () => {
  const { store, clock, press } = onPage(null, { storage: memoryStore() });
  store.newRun("regular", { seed: 1, intro: false });
  const run = store.obs();
  playLesson(store as unknown as Store<GameShape>);
  for (const plays of [["First Light", "Afterglow"], ["First Light", "Cocoon", "End turn"], ["Cocoon", "First Light"]]) {
    for (const name of plays) {
      const { screen } = store.obs()!, uid = screen.view === "encounter" ? screen.hand.find((c) => c.name === name)?.uid : undefined;
      press(name === "End turn" ? /^endTurn:/ : new RegExp(`^play:${uid}(:|$)`));
      clock.advance(1_000);
      await Promise.resolve();
    }
    expect(store.lesson(), plays.join(", ")).toMatchObject({ good: true });
    store.lesson()!.buttons.find((b) => /^(?:Next|Done)$/.test(b.word))!.go();
  }
  expect([store.lesson(), store.obs()]).toEqual([null, run]);
});

// KEEP 55 (2026-12-22): a relic too dear, a card removed and a bed showed no price.
it.each(FORMS)("tells on a %s the price that is then paid, of all a shop sells, with an empty purse too, and of a cove's bed", (on) => {
  const stops = kinds(voyage("hard", 2));
  for (const [stop, purses] of [["shop", [999, 0]], ["cove", [999]]] as const) {
    const at = (gold: number): GameState => { const state = structuredClone(stops.get(stop)!); state.run.gold = gold; return state; }, rich = at(999), prices = new Map<string, number>();
    for (const { key, action: a } of legalAt(rich)) {
      const price = rich.run.gold - go(rich, key).run.gold;
      if (price > 0) prices.set(a.t === "removeCard" ? a.t : key, price);
    }
    expect(prices.size, stop).toBeGreaterThan(stop === "shop" ? 4 : 0);
    for (const purse of purses) {
      const html = onPage(at(purse)).html(on), told = [...prices.values()];
      for (const [what, price] of prices) expect(html.match(new RegExp(`aria-label="(?:[^"]* )?${buttons(price)}[ "]`, "g"))?.length ?? 0, `${what} for ${price}, with ${purse}`).toBeGreaterThanOrEqual(told.filter((n) => n === price).length);
    }
  }
});

// KEEP 57 (2026-12-22): "I want to try streaking on these runs."
it("keeps a streak: the title says how many are won in a row, and a lost run's end that it is over", () => {
  const storage = memoryStore(), wins = Array.from({ length: 3 }).reduce<typeof NO_PAST>((past) => withRun(past, { won: true, difficulty: "hard", at: null, where: null, by: null }).past, NO_PAST);
  writePast(storage, client.ns, wins);
  const p = onPage(null, { storage }), said = () => /[^>]*3 in a row[^<]*/.exec(p.html("desk"))?.[0];
  const before = said();
  expect(before).toBeDefined();
  p.store.newRun("hard", { seed: 1, intro: false });
  for (let n = 0; n < 400 && p.store.obs()!.screen.view !== "over"; n++) p.press(p.store.getSnapshot().model.legal.some((l) => l.action.t === "endTurn") ? "endTurn:" : /./);
  expect(said()).toBeDefined();
  expect(said()).not.toBe(before);
});

// KEEP 23 (2026-12-24)
it("names a card that would have won to one who only ended turns", async () => {
  const s = Session.newRun<Shape>(client, { seed: 5, difficulty: "regular", variant: null }, { mode: "run", store: memoryStore(), profile: engine.profiles.fresh }), deck = new Set<string>();
  while (s.obs().screen.view !== "over") {
    for (const c of s.obs().run.deck) deck.add(c.name);
    const keys = s.legal().map((l) => l.key as string);
    s.act(keys.find((k) => /^(endTurn|travel)/.test(k)) ?? keys[0]!);
  }
  const lost = s.lostFight()!, rules = { engine, game }, turns = turnsOf(rules, lost)!, told: Told[] = [];
  let ms = 0;
  await lookBack(rules, lost, { now: () => ms, tell: (t) => told.push(t), ask: async (_doing, _of, jobs) => jobs.map((job) => ((ms += job.t === "play" ? 900 : 0), answer(rules, turns, job))) });
  expect(told.at(-1)!.end).toBe("found");
  // Another line says what would have carried Pip through the last turn: that is not yet the fight won.
  const { lines } = told.at(-1)!, turn = lines.find((line) => /^Turns? \d/.test(line)) ?? "";
  expect([...deck].some((name) => turn.includes(name))).toBe(true);
  expect(Number(/the other way (\d+)/.exec(lines.join(" "))?.[1])).toBeGreaterThan(0);
});
