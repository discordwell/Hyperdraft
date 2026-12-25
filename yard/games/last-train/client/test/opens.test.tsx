// How a fight opens and how the last one ends, on the page's own store and the shell's real replay (2026-12-21, two
// players' looks at the build): nothing of a fight is played behind a card or before its foes stand there drawn, the
// Devil says his line before the train runs, and he says one as he falls, before the end page. Also what the client's
// engine tells of a blow on a carriage and of a card laid over a loaded one.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { firstFight } from "../facts.tsx";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { createCard, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape, LogEntry } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, WAIT_MOST_MS, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { PresenceContext } from "../../../../packages/shell/src/ui/presence.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FightKey, FittingKey } from "../../content/keys.ts";
import { card, fight as fightId, fitting } from "../../content/keys.ts";
import type { Act } from "../../mechanics/types.ts";
import { fightStart, trainOf } from "../../players/record.ts";
import { beatBoss, take, walkTo, winFight } from "../../test/helpers/chart-walk.ts";
import { gameWith } from "../../test/helpers/own-cards.ts";
import { Fight } from "../fight.tsx";
import { client } from "../index.tsx";
import { seamPictures } from "../pages.tsx";
import { comingOf } from "../arrival.ts";
import { lastWordsOf } from "../said.ts";
import type { LtEvent, LtState, Shape } from "../shape.tsx";
import { FIG, layKey } from "../shape.tsx";
import { RUN } from "../sheet/layout.ts";

/** A page's clock that a test moves, not a held one: the page waits for its figures on it as in the browser. */
class RunningClock extends ManualClock {
  override frozen(): boolean {
    return false;
  }
}

/** The page's store on `inner`, with a stage that has drawn nothing yet. */
function opened(inner: GameState): { readonly store: Store<Shape>; readonly clock: ManualClock; readonly run: (ms: number) => Promise<void> } {
  const clock = new RunningClock();
  const store = new Store<Shape>({ game: client, clock, storage: null, strict: true, randomSeed: () => 1, replayer: createReplayer });
  store.hasStage = true;
  store.loadFixture({ inner, seam: [] });
  store.setPresent([]);
  return { store, clock, run: async (ms) => { for (let t = 0; t < ms; t += 50) { clock.advance(50); await Promise.resolve(); } } };
}

/** The page's box in the owner's window. */
function desk() {
  const b = boxFor({ w: 1728, h: 934 }, "desk", true);
  if (!b.ok) throw new Error("no box");
  return b.box;
}

/** How many lines are said over the fight's page while these figures stand on its stage. */
function linesSaid(store: Store<Shape>, present: readonly string[]): number {
  const page = createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box: desk(), model: store.getSnapshot().model, send: sendOf(store) }));
  return (renderToStaticMarkup(createElement(PresenceContext.Provider, { value: new Set(present) }, page)).match(/data-caption=""/g) ?? []).length;
}

/** The turn the page's fight shows: 0 before its first turn starts, null off a fight. */
const turnShown = (store: Store<Shape>): number | null => store.getSnapshot().model.view?.inner.encounter?.turn ?? null;
const foesShown = (store: Store<Shape>): readonly string[] => (store.getSnapshot().model.view?.inner.encounter?.enemies ?? []).map((e) => FIG.foe(e.uid as number) as string);

/**
 * The run one press from a fight that opens under pictures: the next act's first, under the act's card. The act opens on
 * its chart now, and no step of a run ends in a fight under pictures; the page still holds one back that does, so this
 * is asked on a chart that goes straight on to it (`straightOn`).
 */
function beforePicture(): { readonly state: GameState; readonly key: ActionKey } {
  let s = beatBoss(newRun(game, { seed: seed(21), difficulty: "regular" })).state;
  for (let i = 0; i < 40; i++) {
    const legal = observe(game, s).legal.filter((l) => l.action.t !== "mech");
    const key = (legal.find((l) => /^(skip|leave|done|finish)/.test(l.key)) ?? legal[0]!).key as string as ActionKey;
    const r = client.engine.step({ inner: s, seam: [] }, key);
    if (!r.ok) throw new Error(r.reason);
    if (r.state.inner.screen.screen === "encounter" && r.state.seam.length > 0) return { state: s, key };
    s = r.state.inner;
  }
  throw new Error("no fight opens on a picture");
}
/** Runs `body` on a chart whose new act goes straight into its first fight. */
async function straightOn(body: () => Promise<void>): Promise<void> {
  const map = game.content.map as { waits?: readonly string[] };
  const { waits } = map;
  map.waits = ["rooms"];
  try {
    await body();
  } finally {
    map.waits = waits!;
  }
}

/** Buck's cards left by the switch, where he holds them out: the ways on open after them. */
const pastBuck = (s: GameState): GameState => {
  const left = observe(game, s).legal.find((l) => l.action.t === "mech" && l.action.payload === "buck:pass");
  return left === undefined ? s : take(s, left.key).state;
};

/** The run back on the chart, each page left as it is, Buck's cards left and a station's drink taken. */
function toChart(from: GameState): GameState {
  let s = from.screen.screen === "encounter" ? winFight(from).state : from;
  for (let i = 0; i < 60 && s.screen.screen !== "board"; i++) {
    const legal = observe(game, s).legal;
    s = take(s, (legal.find((l) => /^(skip|leave|done|finish)/.test(l.key)) ?? legal[0]!).key).state;
  }
  s = pastBuck(s);
  return observe(game, s).legal.some((l) => l.key === "offDuty:rest") ? take(s, "offDuty:rest").state : s;
}

/** The run on the chart, one press from the act's boss. */
function beforeBoss(): { readonly state: GameState; readonly key: ActionKey } {
  const dealt = newRun(game, { seed: seed(21), difficulty: "regular" });
  const { deal } = dealt.run;
  // The Hangman and his Hook Car: the act's boss who does not come alone, so that every foe is waited for.
  const s: GameState = { ...dealt, run: { ...dealt.run, deal: { ...deal!, places: { ...deal!.places, 1: { ...deal!.places[1]!, boss: fightId("a1_hangman") } } } } };
  const stops = s.run.map!.stops;
  const boss = stops.find((x) => x.to.length === 0)!;
  const there = toChart(walkTo(s, stops.find((x) => x.to.includes(boss.id))!.id).state);
  const way = observe(game, there).legal.find((l) => l.action.t === "travel" && l.action.stop === boss.id)!;
  return { state: there, key: way.key as string as ActionKey };
}

const flat = (xs: readonly LogEntry<LtEvent>[]): LtEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/** The step a key takes on the client's engine, told as the page plays it. */
function told(s: LtState, key: string): { readonly state: LtState; readonly events: LtEvent[] } {
  const before = client.engine.observe(s);
  const r = client.engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return { state: r.state, events: flat(client.engine.shown(r.log, before, client.engine.observe(r.state)) as readonly LogEntry<LtEvent>[]) };
}

const start = (key: FightKey, deck: readonly CardKey[], o: { readonly relics?: readonly FittingKey[]; readonly foeHp?: number } = {}): LtState => {
  const inner = structuredClone(fightStart(game, { caseId: fightId(key), deck: deck.map((k) => ({ card: card(k), tier: 0 })), relics: (o.relics ?? []).map(fitting), hp: 80, maxHp: 80, flatcars: 5, seed: 3 })) as GameState;
  if (o.foeHp !== undefined && inner.screen.screen === "encounter") for (const e of inner.screen.enc.enemies) (e as { hp: number }).hp = o.foeHp;
  return { inner, seam: [] };
};
const keysOf = (s: LtState): string[] => client.engine.legal(client.engine.observe(s)).map((l) => l.key as string);
const handOf = (s: LtState): number[] => (s.inner.screen.screen === "encounter" ? s.inner.screen.enc.piles.hand.map((h) => h.uid as number) : []);

describe("a fight opens once it can be seen", () => {
  // Regression (a film, 2026-12-23): 2.9 s went by from the press to a card in the hand. The foes came one after another, and
  // the hand waited until the last of them was drawn; no press hurried any of it.
  it("deals the hand as the foes ride in, however many come and whether they are drawn yet or not", async () => {
    // Her first, which Buck's cards are left for.
    const s = newRun(game, { seed: seed(21), difficulty: "regular" });
    const key = observe(game, s).legal.find((l) => l.key.endsWith(":pass"))!.key as string as ActionKey;
    const { store, run } = opened(s);
    store.press(key);
    store.setPresent([FIG.hero]);
    await run(RUN.all + 700);
    expect(foesShown(store).length).toBeGreaterThan(0);
    expect(turnShown(store)).toBe(1);
  });

  it("plays nothing of the fight behind the pictures over it, however long they stand", () =>
    straightOn(async () => {
      const { state, key } = beforePicture();
      const { store, run } = opened(state);
      expect(store.press(key)).toBeNull();
      store.setPresent([FIG.hero]);
      const pictures = seamPictures(store.getSnapshot().model.shown ?? store.getSnapshot().model.obs);
      expect(pictures.length).toBeGreaterThan(0);
      for (let n = 0; n < pictures.length; n++) {
        await run(20_000);
        expect(turnShown(store) ?? 0, `picture ${n + 1}`).toBe(0);
        store.send({ kind: "local", msg: { t: "seam" } });
      }
    }));

  it("waits for every foe to stand there drawn, then for the boss's line, and only then lets the train run", async () => {
    const { state, key } = beforeBoss();
    const { store, run } = opened(state);
    store.press(key);
    store.setPresent([FIG.hero]);
    await run(4000);
    expect(foesShown(store).length).toBeGreaterThan(0);
    expect(turnShown(store), "no foe is drawn yet").toBe(0);
    expect(linesSaid(store, [FIG.hero]), "nobody speaks over an empty line").toBe(0);
    expect(linesSaid(store, [FIG.hero, ...foesShown(store)])).toBeGreaterThan(0);
    // A press goes on from the line, never from a foe who is not there.
    store.press("endTurn:" as ActionKey);
    await run(2000);
    expect(turnShown(store)).toBe(0);
    store.setPresent([FIG.hero, ...foesShown(store)]);
    const enc = store.getSnapshot().model.shown?.inner.screen ?? store.getSnapshot().model.obs!.inner.screen;
    if (enc.view !== "encounter") throw new Error("no fight");
    await run(4000);
    expect(turnShown(store)).toBeGreaterThan(0);
  });

  it("goes on a moment after the boss stands there when nobody presses", async () => {
    const { state, key } = beforeBoss();
    const { store, run } = opened(state);
    store.press(key);
    await run(RUN.all + 1000);
    expect(foesShown(store)).toHaveLength(2);
    store.setPresent([FIG.hero, ...foesShown(store)]);
    const enc = store.getSnapshot().model.shown?.inner.screen ?? store.getSnapshot().model.obs!.inner.screen;
    if (enc.view !== "encounter") throw new Error("no fight");
    await run(comingOf(enc, store.getSnapshot().shell.settings, false)!.holds - 200);
    expect(turnShown(store)).toBe(0);
    await run(4000);
    expect(turnShown(store)).toBeGreaterThan(0);
  });

  // Regression (a film with the motion off, 2026-12-23): his first turn was told before the page was drawn, so his name
  // stood on no board and he said nothing; at the instant speed too.
  it.each([{ motion: "reduced" }, { speed: "instant" }] as const)("draws a boss who does not ride in (%o) with his name beside him, and only then deals the hand, at once", async (patch) => {
    const { state, key } = beforeBoss();
    const { store, run } = opened(state);
    store.setSettings(patch);
    store.press(key);
    store.setPresent([FIG.hero]);
    await run(RUN.all + 1000);
    expect(foesShown(store)).toHaveLength(2);
    expect(turnShown(store)).toBe(0);
    const page = createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box: desk(), model: store.getSnapshot().model, send: sendOf(store) }));
    expect(renderToStaticMarkup(page)).toContain("data-name-board");
    store.setPresent([FIG.hero, ...foesShown(store)]);
    await run(200);
    expect(turnShown(store)).toBe(1);
  });
});

describe("a turn hurried to its end", () => {
  // Regression (a film, 2026-12-23): END TURN pressed again and again went past the winning shot, the blow and the fall.
  it("stops at the shot that wins the fight, and shows it at its own pace once the page has drawn what stood before it", async () => {
    let s = newRun(game, { seed: seed(21), difficulty: "regular" });
    s = structuredClone(take(s, observe(game, s).legal.find((l) => l.key.endsWith(":pass"))!.key).state);
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    // Everyone falls to one shot, and a carriage is laid for each of them.
    const foes = s.screen.enc.enemies;
    for (const e of foes) (e as { hp: number }).hp = 1;
    const shoots = s.screen.enc.piles.hand.filter((h) => String(s.run.deck[h.uid as never]!["card" as never]) === (card("headbutt") as string));
    expect(shoots.length).toBeGreaterThanOrEqual(foes.length);
    const { store, run } = opened(s);
    store.setPresent([FIG.hero, ...foesShown(store)]);
    for (const [i] of foes.entries()) {
      store.press(layKey({ card: shoots[i]!.uid as unknown as number, flatcar: i + 1 }));
      await run(1500);
    }
    const alive = (): number => (store.getSnapshot().model.view?.inner.encounter?.enemies ?? []).filter((e) => e.hp > 0).length;
    expect(alive()).toBe(foes.length);
    for (let i = 0; i < 4; i++) store.press("endTurn:" as ActionKey);
    expect(store.getSnapshot().model.near).toBe(true);
    expect(alive()).toBe(1);
    await run(300);
    expect(alive(), "it waits for the page").toBe(1);
    sendOf(store)({ kind: "local", msg: { t: "near" } });
    await run(150);
    expect(alive(), "the shot is on its way").toBe(1);
    await run(1500);
    expect(alive()).toBe(0);
    expect(store.getSnapshot().model.land).toBeDefined();
  });
});

describe("a foe the opening pass fells", () => {
  // Regression (found in a played run, 2026-12-21): the first pass of a train with cards on its Berths felled a Coyote
  // before the player's first turn; the page never drew him, the fight waited for him to be drawn, and it never opened.
  it("is drawn and stands there before he falls, and the fight opens", async () => {
    const s = structuredClone(toChart(firstFight(game, newRun(game, { seed: seed(5), difficulty: "regular" })))) as GameState;
    const berths = ["coal_shovel", "steam_hammer", "double_shift"] as const;
    const uids = berths.map((k) => createCard(s.run, card(k), 1, "run", "start") as unknown as number);
    s.run.relics.push(...(["first_class_berth", "brass_bell"] as const).map(fitting));
    const train = s.run.mech!["train" as never] as unknown as Record<string, unknown>;
    train["berths"] = { berth_1: uids[0], berth_2: uids[1], berth_3: uids[2] };
    train["flatcars"] = 5;
    let found = false;
    for (const l of observe(game, s).legal.filter((x) => x.action.t === "travel")) {
      const { store, run } = opened(s);
      expect(store.press(l.key as string)).toBeNull();
      if (store.getSnapshot().model.obs!.inner.screen.view !== "encounter") continue;
      for (let i = 0; i < 9 && client.views.over(store.getSnapshot().model) !== null; i++) store.send({ kind: "local", msg: { t: "seam" } });
      await run(RUN.all + 1000);
      const after = new Set((store.getSnapshot().model.obs!.inner.screen as { enemies: readonly { uid: unknown }[] }).enemies.map((e) => FIG.foe(e.uid as number) as string));
      const felled = foesShown(store).filter((id) => !after.has(id));
      if (felled.length === 0) continue;
      found = true;
      const drawn = client.views.stage(store.getSnapshot().model, desk())!.figures.map((f) => f.id as string);
      expect(drawn).toEqual(expect.arrayContaining(felled));
      store.setPresent([FIG.hero, ...foesShown(store)]);
      await run(12_000);
      expect(turnShown(store)).toBe(1);
      expect(foesShown(store)).toEqual([...after]);
    }
    expect(found, "a fight whose foe falls to the opening pass").toBe(true);
  });

  it("holds up no fight for ever: a figure that never comes is waited for once, for so long", async () => {
    const { state, key } = beforeBoss();
    const { store, run } = opened(state);
    store.press(key as string);
    await run(WAIT_MOST_MS + 5000);
    expect(turnShown(store)).toBeGreaterThan(0);
  });
});

describe("a scene over the chart", () => {
  it("is seen once: it does not stand over the page again as the run travels on", async () => {
    let s = newRun(game, { seed: seed(5), difficulty: "regular" });
    for (let i = 0; i < 40 && (s.screen.screen !== "board" || s.run.map!.scenes === undefined); i++) s = s.screen.screen === "encounter" ? winFight(s).state : take(s, (observe(game, s).legal.find((l) => /^(skip|leave)/.test(l.key)) ?? observe(game, s).legal[0]!).key).state;
    const { store, run } = opened(s);
    const over = (): string | undefined => client.views.over(store.getSnapshot().model)?.name;
    expect(over()).toBe("scene:1");
    const gift = (): string | undefined => store.getSnapshot().legal.find((l) => (l.key as string).endsWith("buck:pass"))?.key;
    for (let i = 0; i < 9 && over() !== undefined && over() !== "scene:3"; i++) store.send({ kind: "local", msg: { t: "seam" } });
    // The last picture holds out Buck's cards, and stands until they are answered.
    expect(gift()).toBeDefined();
    expect(store.press(gift()!)).toBeNull();
    await run(1000);
    expect(over()).toBeUndefined();
    // The answer opens the run's first fight.
    expect(store.getSnapshot().model.obs!.inner.screen.view).toBe("encounter");
    for (let i = 0; i < 20; i++) {
      expect(over(), `${i * 100} ms on`).toBeUndefined();
      await run(100);
    }
  });
});

describe("the last boss's fall", () => {
  // Off his horse he is on the train, and the fight goes on (foes/act3.ts `then`).
  it("is told after what he says as he falls, and off his horse he says nothing yet", () => {
    const s = start("a3_devil", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"], { foeHp: 3 });
    const butt = (at: typeof s): string => keysOf(at).find((k) => k.startsWith("play:"))!;
    const thrown = told(s, butt(s));
    expect(thrown.events.map((e) => e.e)).toContain("defeated");
    expect(thrown.events.map((e) => e.e)).not.toContain("words");
    const aboard = thrown.state;
    const { screen } = aboard.inner;
    if (screen.screen !== "encounter") throw new Error("the fight ended with him off his horse");
    const { events } = told({ ...aboard, inner: { ...aboard.inner, screen: { ...screen, enc: { ...screen.enc, enemies: screen.enc.enemies.map((e) => ({ ...e, hp: 3 })) } } } }, butt(aboard));
    const said = events.findIndex((e) => e.e === "words");
    const fell = events.findIndex((e) => e.e === "defeated");
    expect(fell).toBeGreaterThan(0);
    expect(said).toBe(fell - 1);
    expect(events[said]).toMatchObject(lastWordsOf(fightId("a3_devil") as string)!);
  });

  it("leaves every other foe to fall without a word", () => {
    const s = start("a1_heelers", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"], { foeHp: 3 });
    const { events } = told(s, keysOf(s).find((k) => k.startsWith("play:"))!);
    expect(events.some((e) => e.e === "defeated")).toBe(true);
    expect(events.some((e) => e.e === "words")).toBe(false);
  });
});

describe("a foe's blow on a carriage", () => {
  // Regression (two players' looks, 2026-12-21): the carriage was gone before any number stood, and one number over Daisy
  // was all that was said of a blow her Block and the carriage had both met.
  it("is told as it is taken: her Block spent, what the carriage takes, the carriage knocked loose, and the rest on her", () => {
    let s = start("a1_heelers", ["graze", "cowcatcher", "headbutt", "headbutt", "headbutt"]);
    const kind = (u: number) => String(s.inner.run.deck[u as never]!["card" as never]);
    const lay = handOf(s).find((u) => kind(u) === (card("headbutt") as string))!;
    // From turn 3 on one heeler bites her and the other goes for the carriage: a Cowcatcher and a Graze last past the first and not the second.
    for (let turn = 1; turn < 3; turn++) s = told(s, "endTurn:").state;
    for (const u of handOf(s).filter((x) => kind(x) !== (card("headbutt") as string))) s = told(s, `play:${u}`).state;
    s = told(s, layKey({ card: lay, flatcar: 1 }) as string).state;
    const { events } = told(s, keysOf(s).find((x) => x.startsWith("endTurn:"))!);
    const at = (test: (e: LtEvent) => boolean) => events.findIndex(test);
    const hit = at((e) => e.e === "hit" && ((e as { taken?: number }).taken ?? 0) > 0);
    expect(hit).toBeGreaterThanOrEqual(0);
    const blow = events[hit] as unknown as { amount: number; absorbed: number; taken: number };
    const block = at((e) => e.e === "block" && (e as { unit: { unit: string }; delta: number }).unit.unit === "player" && (e as { delta: number }).delta === -blow.absorbed);
    const soak = at((e) => e.e === "soak");
    const loose = at((e) => e.e === "mech" && (e as { ev: string }).ev === "loose");
    expect(blow.absorbed).toBeGreaterThan(0);
    expect([block, soak].map((x) => x - hit)).toEqual([1, 2]);
    expect(events[soak]).toEqual({ e: "soak", flatcar: 1, n: blow.taken });
    expect(loose).toBeGreaterThan(soak);
    const through = blow.amount - blow.absorbed - blow.taken;
    expect(events.filter((e) => e.e === "through").map((e) => (e as { n: number }).n)).toEqual(through > 0 ? [through] : []);
  });
});

describe("the Rail Gang's hit on her, with a carriage that meets it", () => {
  /** Its number, and what the page is told of it: a Cowhand of these acts laid, and the turn ended. No card of the pack does either yet. */
  const blow = (coupled: readonly Act[]): { readonly n: number; readonly events: readonly LtEvent[] } => {
    const own = gameWith({ cowhand: { coupled } }, {}, game);
    const s = structuredClone(fightStart(own, { caseId: fightId("a2_gang"), deck: Array.from({ length: 5 }, () => ({ card: card("cowhand"), tier: 0 as const })), relics: [], hp: 80, maxHp: 80, flatcars: 5, seed: 3 })) as GameState;
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    s.screen.enc.enemies.splice(1);
    const r = step(own, s, { t: "endTurn", payload: `${s.screen.enc.piles.hand[0]!.uid}@1` });
    if (!r.ok) throw new Error(r.rejected.reason);
    const seen = (x: GameState) => ({ inner: observe(own, x) }) as Parameters<typeof client.engine.shown>[1];
    const events = flat(client.engine.shown(r.events as never, seen(s), seen(r.state)) as readonly LogEntry<LtEvent>[]);
    const at = events.findIndex((e) => e.e === "hit" && (e as { target: { unit: string } }).target.unit === "player");
    return { n: (events[at] as unknown as { amount: number }).amount, events: events.slice(at) };
  };
  const named = (events: readonly LtEvent[], ...names: string[]) => events.map((e) => (e.e === "mech" ? (e as { ev: string }).ev : e.e)).filter((n) => names.includes(n));

  it("that lands 4 softer, tells what reaches her and no carriage's part in it", () => {
    const { n, events } = blow([{ do: "while", what: "softer", n: 4 }]);
    expect(events.filter((e) => e.e === "through")).toEqual([{ e: "through", n: n - 4 }]);
    expect(named(events, "soak", "saved", "loose")).toEqual([]);
  });

  // Regression (filmed, 2026-12-25): nothing was told of it, so whoever threw it was never seen to land it, nor to come back from it.
  it("that comes to nothing, tells it as one stopped whole", () => {
    const { n, events } = blow([{ do: "while", what: "softer", n: 99 }]);
    expect(events[0]).toMatchObject({ e: "hit", amount: n, absorbed: n, taken: 0 });
    expect(named(events, "soak", "saved", "loose", "through", "hp")).toEqual([]);
  });

  it("that a carriage takes whole, tells what the carriage takes, then its going, and nothing on her", () => {
    const { n, events } = blow([{ do: "while", what: "saves" }]);
    expect(events.filter((e) => e.e === "soak")).toEqual([{ e: "soak", flatcar: 1, n }]);
    expect(named(events, "soak", "saved", "through")).toEqual(["soak", "saved"]);
  });
});

describe("a card laid over a loaded carriage (Swing Coupling)", () => {
  it("gives the old card back to the hand at once, to play or lay this turn", () => {
    let s = start("a2_gang", ["headbutt", "headbutt", "headbutt", "brace", "brace", "rivet_gun"], { relics: ["swing_coupling"] });
    const old = handOf(s)[0]!;
    s = told(s, layKey({ card: old, flatcar: 1 }) as string).state;
    s = told(s, keysOf(s).find((k) => k.startsWith("endTurn:"))!).state;
    const next = handOf(s)[0]!;
    const { state, events } = told(s, layKey({ card: next, flatcar: 1 }) as string);
    expect(trainOf(state.inner)!.cars["1"]).toBe(next);
    expect(handOf(state)).toContain(old);
    expect(client.engine.observe(state).lays).toEqual([]);
    expect(events.some((e) => e.e === "cardMoved" && (e as { card: number }).card === old && (e as { to: string }).to === "hand")).toBe(true);
    expect(keysOf(state).some((k) => k.startsWith(`play:${old}`) || k === (layKey({ card: old, flatcar: 2 }) as string))).toBe(true);
  });
});
