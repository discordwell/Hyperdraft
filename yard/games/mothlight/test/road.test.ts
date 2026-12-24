import { expect, it } from "vitest";
import type { ActNo, GameState, MapStop, Profile, RunSetup } from "../../../packages/core/src/index.ts";
import { LAST_STOP, bossCase, caseAt, createLog, legalAction, makeMap, mapFaults, newRun, observe, relicId, seed, startEncounter, step, stopAt } from "../../../packages/core/src/index.ts";
import { cardKey } from "../content/cards.ts";
import { game } from "../content/index.ts";
import type { Change } from "../content/road.ts";
import { AMBUSH_FLAME, BED, SALE, choices } from "../content/road.ts";
import { answersAt, carriedWords, chartDrawn, choiceAt, choiceHere, reachOf, roadOf, waitingAt } from "../mechanics/road.ts";
import type { Lantern } from "../mechanics/wick.ts";
import { flameOf, lanternOf } from "../mechanics/wick.ts";

const ACTS = [1, 2, 3] as const;

function act(state: GameState, key: string): GameState {
  const entry = legalAction(game, state, key);
  if (!entry) throw new Error(`No ${key} among ${observe(game, state).legal.map(l => l.key).join(", ")}`);
  const result = step(game, state, entry.action);
  if (!result.ok) throw new Error(result.rejected.reason);
  return result.state;
}

/** A run standing on a stop of an act's chart, hurt, with gold, a deck worth burning from, and its lantern lit so many fights in a row. */
function standing(n: number, on: ActNo, find: (stop: MapStop, state: GameState) => boolean, lit = 3): { state: GameState; stop: MapStop } | null {
  const good = Object.values(game.content.cards).filter(card => card.rarity === "rare").slice(0, 2).map(card => card.id);
  const deck = [...["beam", "beam", "beam", "fold", "fold", "fold", "soot"].map(key => cardKey(key)), ...good].map(card => ({ card, upgraded: false }));
  const state = act(newRun(game, { seed: seed(n), difficulty: "hard", deck, relics: [relicId("moth_jar")] }), "leaveRelic");
  const { run } = state;
  run.act = on;
  run.map = makeMap(game, run, on);
  run.hp = 30;
  run.gold = 200;
  run.mech = { ...run.mech, wick: { ...lanternOf(run), lit, last: "lit" } as unknown as Lantern };
  const stop = run.map.stops.find(s => find(s, state));
  if (stop === undefined) return null;
  run.map = { ...run.map, at: stop.id, taken: wayTo(run.map.stops, stop) };
  return { state, stop };
}
function wayTo(stops: readonly MapStop[], stop: MapStop): string[] {
  const before = stops.find(s => s.to.includes(stop.id));
  return before === undefined ? [stop.id] : [...wayTo(stops, before), stop.id];
}
function first(on: ActNo, find: (stop: MapStop, state: GameState) => boolean, lit?: number) {
  for (let n = 1; n <= 200; n++) { const found = standing(n, on, find, lit); if (found !== null) return found; }
  throw new Error("no chart has it");
}

// Regression (three guests, 2026-12-23: "one way on after the first fight"): 55 stops in 100 had one way on, and two charts in 450 never two such in a row.
it("seldom leaves a stop with one way on", () => {
  let forced = 0, stops = 0, free = 0;
  for (let n = 1; n <= 40; n++) for (const on of ACTS) {
    const all = makeMap(game, newRun(game, { seed: seed(n), difficulty: "hard" }).run, on).stops, one = (s: MapStop) => s.row < 8 && s.to.length === 1;
    forced += all.filter(one).length;
    stops += all.filter(s => s.row < 8).length;
    if (!all.some(s => one(s) && one(all.find(x => x.id === s.to[0])!))) free++;
  }
  expect(forced / stops).toBeLessThan(0.45);
  expect(free).toBeGreaterThan(40);
});

// A stranger, 2026-12-23: "The hard fight was two of the bird I had just beaten."
it("deals no hard fight that is made of the act's ordinary foes only", () => {
  const foesAt = (id: string) => game.content.cases[id as never]!.enemies.map((e) => e.enemy);
  for (const act of [1, 2, 3] as const) {
    const plain = new Set(Object.values(game.content.cases).filter((c) => c.act === act && c.tier === "normal").flatMap((c) => foesAt(c.id)));
    const dealt = new Set(Array.from({ length: 40 }, (_, n) => makeMap(game, newRun(game, { seed: seed(n), difficulty: "hard" }).run, act).stops.filter((s) => s.kind === "hard").map((s) => s.case!)).flat());
    expect([...dealt].filter((id) => foesAt(id).every((foe) => plain.has(foe))), `act ${act}`).toEqual([]);
    expect(dealt.size, `act ${act}`).toBeGreaterThanOrEqual(4);
  }
});

it("draws a chart for every act that keeps its own rules", () => {
  for (let n = 1; n <= 20; n++) for (const on of ACTS) {
    const map = makeMap(game, newRun(game, { seed: seed(n), difficulty: "hard" }).run, on);
    expect(mapFaults(game, map), `run ${n}, act ${on}`).toEqual([]);
    expect(map.stops.filter(s => s.kind === "hard").length).toBeGreaterThanOrEqual(2);
    // The last fork is between a cove and something else.
    for (const s of map.stops.filter(x => x.row === 7 && x.to.length > 1)) expect(new Set(s.to.map(id => map.stops.find(x => x.id === id)!.kind)).size, `run ${n}, act ${on}, ${s.id}`).toBeGreaterThan(1);
  }
});

it("shows what waits in the dark water as far as the lantern reaches", () => {
  const { state, stop } = first(2, s => s.row === 1, 0);
  const secrets = (at: GameState) => observe(game, at).run.map!.stops.filter(s => s.kind === "unknown").map(s => s.row);
  const hidden = state.run.map!.stops.filter(s => ["dark", "ambush"].includes(s.kind) && s.row > stop.row).map(s => s.row);
  expect(secrets(state).sort()).toEqual(hidden.sort());
  const lit = structuredClone(state);
  lit.run.mech!["wick"] = { ...lanternOf(state.run), lit: 2, last: "lit" } as unknown as Lantern;
  expect(reachOf(2)).toBe(3);
  expect(Math.min(...secrets(lit), 99)).toBeGreaterThan(stop.row + 3);
});

it("names who waits at each fight the lantern shows, and who comes after them, and the beacon's always", () => {
  const { state } = first(2, s => s.row === 0, 9);
  const { stops } = observe(game, state).run.map!;
  const named = (lit: boolean) => stops.filter(s => s.kind === "fight" && (s.name !== undefined) === lit).map(s => s.name);
  expect(named(false), "a lit lantern leaves no fight of the act unnamed").toEqual([]);
  expect(new Set(named(true))).toContain("Barnacle, then Wax Acolyte");
  const dark = observe(game, first(2, s => s.row === 0, 0).state).run.map!.stops;
  expect(dark.filter(s => s.kind === "fight" && s.row > 0 && s.name !== undefined)).toEqual([]);
  expect(dark.at(-1)!.name).toBe(stops.at(-1)!.name);
  expect(dark.at(-1)!.name).toBeTruthy();
});

it("has each act's keepers all met at its beacon, and calls two of them by the name of their fight", () => {
  const met = new Map<string, string>();
  for (let n = 1; n <= 60; n++) for (const on of ACTS) {
    const { run } = newRun(game, { seed: seed(n), difficulty: "hard" });
    run.act = on;
    run.map = makeMap(game, run, on);
    met.set(bossCase(game, run), waitingAt(game, run, null, run.map.stops.at(-1)!)!);
  }
  expect([...met.keys()].sort()).toEqual(Object.values(game.content.cases).filter(c => c.tier === "boss").map(c => c.id).sort());
  expect(met.get("moth_2_choirs")).toBe("The Two Choirs");
  expect(met.get("moth_2_organ")).toBe("The Drowned Organ");
});

// Regression (a test player, 2026-12-22): the dark's Flame came on top, and struck a first hand of 4 cards for 44 at the least.
/** An ambush whose way there leaves from a fight: a stop in the dark would ask for its answer first. */
const ambushed = (s: MapStop, state: GameState): boolean => s.kind === "ambush" && state.run.map!.stops.find(x => x.to.includes(s.id))!.kind === "fight";

it("starts an ambush's foes with the Flame its stop says, or with what the dark gives where that is more", () => {
  for (const on of ACTS) {
    const { state, stop } = first(on, ambushed, 0);
    const before = state.run.map!.stops.find(s => s.to.includes(stop.id))!;
    state.run.map = { ...state.run.map!, at: before.id, taken: state.run.map!.taken.slice(0, -1) };
    const fight = act(state, `travel:${stop.id}`);
    const says = observe(game, fight).run.map!.stops.find(s => s.id === stop.id)!.says;
    if (fight.screen.screen !== "encounter") throw new Error(fight.screen.screen);
    const flames = fight.screen.enc.enemies.map(e => e.statuses.grit ?? 0);
    const dark = (game.content.cases[fight.screen.enc.caseId]!.mech?.["foes"] as { dark: number } | undefined)?.dark ?? 0;
    expect(says).toContain(`each foe starts with at least ${AMBUSH_FLAME[on]} Flame`);
    expect(new Set(flames)).toEqual(new Set([Math.max(AMBUSH_FLAME[on], dark)]));
  }
});

// Regression (a guest, 2026-12-22): Slack Water's 4 Flame and an ambush's 4 struck for 65 on turn 1, against 70 most health.
it("an ambush's Flame and an answer's do not add up, and the stop says what is left", () => {
  for (const [waits, flame] of [[1, 4], [4, 4], [6, 6]] as const) {
    const { state, stop } = first(3, ambushed, 1);
    const before = state.run.map!.stops.find(s => s.to.includes(stop.id))!;
    state.run.map = { ...state.run.map!, at: before.id, taken: state.run.map!.taken.slice(0, -1) };
    const lantern = state.run.mech!["wick"] as { road?: unknown };
    lantern.road = { ...roadOf(state.run), omens: [{ fights: 2, foes: { flame: waits }, from: "Slack Water", act: 3 }] };
    const says = observe(game, state).run.map!.stops.find(s => s.id === stop.id)!.says;
    expect(says).toContain(waits >= 4 ? "no Flame on top of what waits already" : "each foe starts with at least 4 Flame");
    const fight = act(state, `travel:${stop.id}`);
    if (fight.screen.screen !== "encounter") throw new Error(fight.screen.screen);
    expect(new Set(fight.screen.enc.enemies.map(e => e.statuses.grit ?? 0))).toEqual(new Set([flame]));
  }
});

// A guest at 6 health chose a hard fight that opens with 26, and the chart had not said so (2026-12-22).
it("says what each fight you can go to opens with, and it does", () => {
  let told = 0, wide = 0;
  for (const on of ACTS) for (const lit of [0, 3]) for (let n = 1; n <= 12; n++) {
    const found = standing(n, on, s => s.row === 4, lit);
    if (found === null) continue;
    let { state } = found;
    if (choiceHere(state.run, state.run.mech!["wick"]!) !== null) continue;
    if (state.run.map!.stops.find(s => s.id === found.stop.id)!.kind !== "fight") continue;
    for (const s of observe(game, state).run.map!.stops) {
      const says = /(?:(\d+) to )?(\d+|no) damage on turn 1/.exec(s.says);
      const health = /(\d+) health; /.exec(s.says);
      expect(health !== null, s.says).toBe(says !== null);
      expect(says !== null, `${s.id}: ${s.says}`).toBe(found.stop.to.includes(s.id) && ["fight", "hard", "ambush"].includes(s.kind) && s.name !== undefined);
      if (says === null) continue;
      told++;
      const screen = observe(game, act(state, `travel:${s.id}`)).screen;
      if (screen.view !== "encounter") throw new Error(screen.view);
      const most = says[2] === "no" ? 0 : Number(says[2]), least = says[1] === undefined ? most : Number(says[1]);
      // And the health that waits there: of those who stand, and of those who come after them (the hard fights of Act 2 ended 51 of 62 beginners, 2026-12-24).
      const stand = screen.enemies.reduce((n, e) => n + e.hp, 0);
      if (s.name!.includes(", then ")) expect(Number(health![1]), s.name).toBeGreaterThan(stand);
      else expect(Number(health![1]), s.name).toBeGreaterThanOrEqual(stand);
      expect(screen.incoming.total, `act ${on}, ${s.name}`).toBeGreaterThanOrEqual(least);
      expect(screen.incoming.total, `act ${on}, ${s.name}`).toBeLessThanOrEqual(most);
      if (says[1] !== undefined) wide++;
    }
  }
  expect(told).toBeGreaterThan(10);
  expect(wide).toBeGreaterThan(0);
  expect(wide).toBeLessThan(told);
});

/** What an answer's change does, told apart from the page's words: the run before and after. */
function check(change: Change, was: GameState, is: GameState, burned: number | null): void {
  const [a, b] = [was.run, is.run];
  const cards = (run: typeof a, key?: string) => Object.values(run.deck).filter(c => key === undefined || c.card === cardKey(key)).length;
  const tiers = (run: typeof a) => Object.values(run.deck).reduce((n, c) => n + c.tier, 0);
  switch (change.do) {
    case "gold": return expect(b.gold - a.gold).toBe(change.n);
    case "allGold": return expect(b.gold).toBe(0);
    case "health": return expect(b.hp).toBe(change.n === "all" ? b.maxHp : Math.min(b.maxHp, a.hp + change.n));
    case "mostHealth": return expect(b.maxHp - a.maxHp).toBe(change.n);
    case "lantern": {
      expect(lanternOf(b).lit).toBe(Math.max(1, lanternOf(a).lit));
      const more = roadOf(b).omens.slice(roadOf(a).omens.length).reduce((n, omen) => n + (omen.you?.flame ?? 0), 0);
      return expect(flameOf(lanternOf(b).lit) + more).toBe(flameOf(lanternOf(a).lit + change.n));
    }
    case "lanternOut": expect(lanternOf(b).lit).toBe(0); return change.goldEach === undefined ? undefined : expect(b.gold - a.gold).toBe(change.goldEach * lanternOf(a).lit);
    case "card": { const got = Object.values(b.deck).find(c => a.deck[c.uid] === undefined && c.card !== cardKey("soot"))!; expect(game.content.cards[got.card]!.rarity).toBe(change.rarity); return expect(got.tier).toBe(change.better ? 1 : 0); }
    case "relic": return expect(b.relics.length - a.relics.length).toBe(1);
    case "soot": return expect(cards(b, "soot") - cards(a, "soot")).toBe(change.n);
    case "burn": expect(b.deck[burned as never]).toBeUndefined(); return expect(a.deck[burned as never]!.card).not.toBe(cardKey("soot"));
    case "better": return expect(tiers(b) - tiers(a)).toBeGreaterThanOrEqual(change.n);
    case "everyBetter": return expect(Object.values(b.deck).filter(c => c.card === cardKey(change.card)).every(c => c.tier === 1)).toBe(true);
    case "sail": return expect(observe(game, is).legal.filter(l => l.key.startsWith("travel:"))).toHaveLength(b.map!.stops.filter(s => s.row === b.map!.stops.find(x => x.id === b.map!.at)!.row + 1).length);
    case "omen": return expect(roadOf(b).omens.at(-1)).toMatchObject(change.omen);
  }
}

it.each(choices.map(c => [c.name, c] as const))("%s: every answer does what its lines say", (_, choice) => {
  for (const answer of choice.answers) {
    // Going on to any stop needs a stop that is out of reach.
    const { state, stop } = first(choice.act, (s, st) => choiceAt(st.run, s)?.id === choice.id && (!answer.does.some(d => d.do === "sail") || s.to.length < st.run.map!.stops.filter(x => x.row === s.row + 1).length));
    const view = answersAt(game, state.run, state.run.mech!["wick"]!, stop, choice).find(a => a.id === answer.id)!;
    expect(view.not, answer.says).toBeNull();
    expect(view.lines.length).toBeGreaterThanOrEqual(answer.does.length);
    const key = observe(game, state).legal.map(l => l.key).find(k => k === `mech:wick:${answer.id}` || k.startsWith(`mech:wick:${answer.id}:`))!;
    const after = act(structuredClone(state), key);
    for (const change of answer.does) check(change, state, after, view.burns === null ? null : Number(key.split(":").at(-1)));
    expect(choiceHere(after.run, after.run.mech!["wick"]!)).toBeNull();
    expect(observe(game, after).legal.every(l => l.key.startsWith("travel:"))).toBe(true);
  }
});

it.each(choices.map(c => [c.name, c] as const))("%s: you may sail on, and nothing comes of it", (_, choice) => {
  const { state } = first(choice.act, (s, st) => choiceAt(st.run, s)?.id === choice.id);
  const after = act(structuredClone(state), "mech:wick:on");
  for (const of of ["hp", "maxHp", "gold", "deck", "relics"] as const) expect(after.run[of]).toEqual(state.run[of]);
  expect(roadOf(after.run).omens).toEqual(roadOf(state.run).omens);
  expect(observe(game, after).legal.every(l => l.key.startsWith("travel:"))).toBe(true);
});

// Regression (a first player, 2026-12-22): Slack Water had named two cards to upgrade, and offered two others on arrival.
it("what a stop has named stays named when a card or a relic joins the run on the way", () => {
  const named = (state: GameState, stop: MapStop, choice: Omit<(typeof choices)[number], "act">) => answersAt(game, state.run, state.run.mech!["wick"]!, stop, choice).map(a => a.lines.map(l => l.text).join());
  let kept = 0, all = 0;
  for (const choice of choices.filter(c => c.answers.some(a => a.does.some(d => ["better", "relic"].includes(d.do))))) {
    const { state, stop } = first(choice.act, (s, st) => choiceAt(st.run, s)?.id === choice.id);
    const before = named(state, stop, choice);
    for (const relic of ["honey", "gaff", "kite"]) {
      const later = structuredClone(state);
      later.run.relics.push(relicId(`moth_${relic}`));
      all++;
      if (JSON.stringify(named(later, stop, choice)) === JSON.stringify(before)) kept++;
    }
  }
  // Another relic stands there only where the one held was the one named.
  expect(all - kept).toBeLessThan(all / 10);
});

it("a run meets the fights the last one did not", () => {
  const pool = Object.values(game.content.cases).filter(c => c.act === 1 && c.tier === "normal").map(c => c.id);
  // Every other one, so that some of the lighter fights, which alone stand on the first rows, are among those not met.
  const last = pool.filter((_, i) => i % 2 === 0);
  const profile: Profile = { runsPlayed: 1, coldOpensSeen: [], met: Object.fromEntries(last.map(c => [c, 1])) };
  const again = (n: number, before: Pick<RunSetup, "profile">) => {
    const { run } = newRun(game, { seed: seed(n), difficulty: "hard", ...before });
    return makeMap(game, run, 1).stops.filter(s => s.row === 0 && s.kind === "fight" && last.includes(s.case!)).map(s => s.case);
  };
  const runs = Array.from({ length: 10 }, (_, i) => i + 1);
  for (const n of runs) expect(again(n, { profile }), `run ${n}: what the last run met, on the first stops`).toEqual([]);
  // A player's first run deals them there too.
  expect(runs.flatMap(n => again(n, {})).length).toBeGreaterThan(0);
});

/** A run standing before a choice, at a stop from which every stop of the next row is in reach, or not. */
const before = (id: string, all: boolean, lit?: number) => {
  const choice = choices.find(c => c.id === id)!;
  return { choice, ...first(choice.act, (s, st) => choiceAt(st.run, s)?.id === id && (s.to.length === st.run.map!.stops.filter(x => x.row === s.row + 1).length) === all, lit) };
};
const viewOf = (state: GameState, stop: MapStop, id: string, answer: string) => answersAt(game, state.run, state.run.mech!["wick"]!, stop, choices.find(c => c.id === id)!).find(a => a.id === answer)!;

it("an answer that does more than open the next row can be given where every stop is in reach already, and says and does only the rest", () => {
  for (const [id, answer] of [["wake", "after"], ["moths", "fly"]] as const) {
    const { state, stop } = before(id, true);
    const view = viewOf(state, stop, id, answer);
    expect(view.not, answer).toBeNull();
    expect(view.lines.map(line => line.icon)).toEqual(["health", "better"]);
    const after = act(structuredClone(state), `mech:wick:${answer}`);
    expect(Object.values(after.run.deck).filter(c => c.tier > state.run.deck[c.uid]!.tier)).toHaveLength(1);
  }
  // Where nothing else would come of it, it cannot be given, and says why.
  const swim = before("gap", true);
  expect(viewOf(swim.state, swim.stop, "gap", "swim").not).toBe("You can reach every stop already");
});

it("a lantern with one light buys no card, relic, upgrade, gold or health for good", () => {
  let asked = 0;
  for (const choice of choices) for (const answer of choice.answers) {
    const gone = answer.does.find(change => change.do === "lanternOut");
    if (gone === undefined || gone.do !== "lanternOut" || answer.does.every(change => change.do === "lanternOut" || change.do === "health")) continue;
    if (gone.goldEach !== undefined) continue;
    asked++;
    const one = first(choice.act, (s, st) => choiceAt(st.run, s)?.id === choice.id, 1);
    expect(viewOf(one.state, one.stop, choice.id, answer.id).not, `${choice.name}: ${answer.says}`).toBe("Yours has one light");
    const three = first(choice.act, (s, st) => choiceAt(st.run, s)?.id === choice.id, 3);
    expect(viewOf(three.state, three.stop, choice.id, answer.id).not, `${choice.name}: ${answer.says}`).toBeNull();
  }
  expect(asked).toBeGreaterThan(3);
});

// Regression (a first player, 2026-12-22): five lights went out at an answer with the money for it in hand, and the relic that keeps them had said nothing.
it("Lamplighter's Fee keeps the lantern at an answer that would put it out, and says so", () => {
  const { state, stop } = first(3, (s, st) => choiceAt(st.run, s)?.id === "slack", 3);
  const choice = choices.find(c => c.id === "slack")!;
  const line = (at: GameState) => answersAt(game, at.run, at.run.mech!["wick"]!, stop, choice).find(a => a.id === "wait")!.lines[0]!.text;
  expect(line(state)).toBe("Your lantern goes out, and its 4 Flame with it");
  state.run.relics.push(relicId("moth_fee"));
  expect(line(state)).toBe("Pay 1 button, and your lantern stays lit");
  const after = act(structuredClone(state), "mech:wick:wait");
  expect([lanternOf(after.run).lit, after.run.gold]).toEqual([3, state.run.gold - 1]);
  state.run.gold = 0;
  expect(lanternOf(act(state, "mech:wick:wait").run).lit).toBe(0);
});

// Regression (a first player, 2026-12-22): the Old Shark's card came plain to a lit lantern.
it("Reading Lamp upgrades the card an answer gives, as the answer says", () => {
  const { state, stop } = first(3, (s, st) => choiceAt(st.run, s)?.id === "shark", 3);
  state.run.relics.push(relicId("moth_reading"));
  const said = answersAt(game, state.run, state.run.mech!["wick"]!, stop, choices.find(c => c.id === "shark")!).find(a => a.id === "tooth")!.lines.find(l => l.card !== undefined)!;
  const after = act(state, "mech:wick:tooth");
  const got = Object.values(after.run.deck).find(c => state.run.deck[c.uid] === undefined)!;
  expect([said.text.endsWith("+"), said.card, got.tier]).toEqual([true, { id: got.card, tier: 1 }, 1]);
});

it("draws the act's chart from the same number and the same ways before and after an answer opens the next row", () => {
  const { state } = before("moths", false);
  const after = act(structuredClone(state), "mech:wick:fly");
  expect(after.run.map!.stops).not.toEqual(state.run.map!.stops);
  expect(chartDrawn(after.run)).toEqual(chartDrawn(state.run));
});

it("an answer that waits in the next fights is there in each of them, and then no more", () => {
  const { state } = first(1, (s, st) => choiceAt(st.run, s)?.id === "net", 0);
  let run = act(state, "mech:wick:drag");
  const fight = () => {
    const kase = Object.values(game.content.cases).find(c => c.act === 1 && c.tier === "normal")!;
    startEncounter({ game, state: run, log: createLog(false) }, { caseId: kase.id, soured: false, street: null });
    const screen = observe(game, run).screen;
    if (screen.view !== "encounter") throw new Error(screen.view);
    const seen = { bleeding: screen.enemies.map(e => e.statuses["bleeding"] ?? 0), hand: screen.hand.length };
    if (run.screen.screen !== "encounter") throw new Error();
    for (const foe of run.screen.enc.enemies) foe.hp = 1;
    run = act(run, observe(game, run).legal.find(l => l.action.t === "play" && l.action.target !== null)!.key);
    return seen;
  };
  const [one, two, three] = [fight(), fight(), fight()];
  expect(one.bleeding.every(n => n === 5) && two.bleeding.every(n => n === 5)).toBe(true);
  expect(three.bleeding.every(n => n === 0)).toBe(true);
  expect([one.hand, two.hand]).toEqual([three.hand - 1, three.hand - 1]);
});

// Regression (a stranger, 2026-12-23): "Soot" alone beside a dustbin read as the camp taking a Soot away; the answer gives one.
it("says of a Soot that is given that it is one more", () => {
  const { state, stop } = first(1, (s, st) => choiceAt(st.run, s)?.id === "falselight");
  const rob = answersAt(game, state.run, state.run.mech!["wick"]!, stop, choices.find(c => c.id === "falselight")!).find(a => a.lines.some(l => l.icon === "soot"))!;
  expect(rob.lines.find(l => l.icon === "soot")).toMatchObject({ cost: true, sums: [["soot", "+1 Soot"]] });
});

it("the lantern's line names the Flame the next fight really starts with", () => {
  const { state, stop } = first(1, (s, st) => choiceAt(st.run, s)?.id === "falselight", 0);
  const line = answersAt(game, state.run, state.run.mech!["wick"]!, stop, choices.find(c => c.id === "falselight")!)[0]!.lines[1]!.text;
  const lit = act(state, "mech:wick:take");
  startEncounter({ game, state: lit, log: createLog(false) }, { caseId: caseAt(lit.run.map!, lit.run.map!.stops.find(s => s.kind === "fight")!)!, soured: false, street: null });
  const screen = observe(game, lit).screen;
  if (screen.view !== "encounter") throw new Error(screen.view);
  expect(line).toContain(` ${screen.statuses["grit"]} Flame`);
  expect(flameOf(2, game)).toBe(screen.statuses["grit"]);
});

it("no cove rests or beds who carries the Anchor Chain, and its other choice is there", () => {
  const { state, stop } = first(1, s => s.kind === "cove");
  state.run.day = stop.row + 1;
  const keys = () => observe(game, state).legal.map(l => l.action).flatMap(a => (a.t === "offDuty" ? [a.what] : a.t === "mech" ? [a.payload] : []));
  expect(keys()).toEqual(expect.arrayContaining(["rest", "study", "bed"]));
  state.run.relics.push(relicId("moth_chain"));
  expect(keys()).toEqual(["study"]);
});

it("sells one night in a warm bed at a cove, as good as a rest, and the cove's choice is still there", () => {
  const { state, stop } = first(1, s => s.kind === "cove");
  state.run.day = stop.row + 1;
  const keys = (at: GameState) => observe(game, at).legal.map(l => l.key);
  expect(keys(state)).toContain("mech:wick:bed");
  const at = (change: Partial<GameState["run"]>) => { const s = structuredClone(state); Object.assign(s.run, change); return s; };
  const slept = act(at({ hp: 20, maxHp: 64, gold: 100 }), "mech:wick:bed");
  expect([slept.run.hp, slept.run.gold]).toEqual([43, 100 - 10]);
  expect(lanternOf(slept.run).lit).toBe(lanternOf(state.run).lit);
  expect(keys(slept)).toEqual(keys(state).filter(key => key !== "mech:wick:bed"));
  const rested = act(slept, "offDuty:rest");
  expect(rested.run.hp).toBe(64);
  expect(keys(rested).every(key => key.startsWith("travel:"))).toBe(true);
  // One hurt by less than a night pays for what is missing.
  const near = act(at({ hp: 60, maxHp: 64, gold: 100 }), "mech:wick:bed");
  expect([near.run.hp, near.run.gold]).toEqual([64, 100 - 2]);
  // As far as the buttons go: 2 of them for 5 health.
  const short = act(at({ hp: 20, maxHp: 64, gold: 2 * BED.asks }), "mech:wick:bed");
  expect([short.run.hp, short.run.gold]).toEqual([20 + 2 * BED.for, 0]);
  expect(keys(at({ gold: 0 }))).not.toContain("mech:wick:bed");
  expect(keys(at({ hp: state.run.maxHp }))).not.toContain("mech:wick:bed");
  const warm = act(at({ relics: [relicId("moth_stone")] }), "mech:wick:bed");
  expect(lanternOf(warm.run).lit).toBe(lanternOf(state.run).lit + 3);
});

// Regression (a reading, 2026-12-23): the Harbour Cat's 3 Flame for "each foe" of the next fight went to the Harbour Master, who
// strikes eight times a turn: 24 more health lost each turn, for 5 buttons, with nothing on the page to say so.
it("Flame an answer leaves for the foes of the next fight passes over a boss, says so, and waits for the fight after", () => {
  for (const on of ACTS) {
    const { state, stop } = first(on, s => s.kind === LAST_STOP, 1);
    const before = state.run.map!.stops.find(s => s.to.includes(stop.id))!;
    state.run.map = { ...state.run.map!, at: before.id, taken: state.run.map!.taken.slice(0, -1) };
    const meets = (omens: readonly unknown[]) => {
      const run = structuredClone(state);
      (run.run.mech!["wick"] as { road?: unknown }).road = { ...roadOf(run.run), omens };
      const fight = act(run, `travel:${stop.id}`);
      if (fight.screen.screen !== "encounter") throw new Error(fight.screen.screen);
      return { flame: fight.screen.enc.enemies.map(e => e.statuses.grit ?? 0), left: roadOf(fight.run).omens };
    };
    const cat = { fights: 1, foes: { flame: 3 }, from: "The Harbour Cat", act: on }, named = { fights: "beacon", foes: { flame: 6 }, from: "Slack Water", act: on };
    const bare = meets([]);
    expect(meets([cat])).toEqual({ flame: bare.flame, left: [cat] });
    expect(meets([named]).flame).toEqual(bare.flame.map(n => n + 6));
  }
  for (const choice of choices) for (const answer of choice.answers) for (const change of answer.does) {
    if (change.do !== "omen" || change.omen.fights === "beacon" || change.omen.foes?.flame === undefined) continue;
    const { state, stop } = first(choice.act, (s, st) => choiceAt(st.run, s)?.id === choice.id);
    expect(viewOf(state, stop, choice.id, answer.id).lines.map(l => l.text)).toContain(`In your next fight, bosses aside, each foe starts with ${change.omen.foes.flame} more Flame`);
  }
});

// Regression (a stranger, 2026-12-23): the event promised "start your next fight with 3 Flame", and the chart then said "1 more Flame".
it("says on the chart the Flame an answer promised", () => {
  const { state, stop } = first(1, (s, st) => choiceAt(st.run, s)?.id === "falselight"), r = state.run.mech!["wick"]!;
  for (const lit of [0, 2]) {
    const lantern = { ...(r as object), lit } as never, choice = choiceAt(state.run, stop)!;
    const said = answersAt(game, state.run, lantern, stop, choice).find((a) => a.id === "take")!.lines.map((l) => l.text).join(" ").match(/next fight with (\d+) Flame/)![1];
    const after = { ...(r as object), lit: Math.max(1, lit), road: { ...roadOf(state.run), omens: [{ fights: 1, you: { flame: lit === 0 ? 1 : 2 }, from: "here", act: 1 }] } } as never;
    expect(carriedWords(after, null, game)).toEqual([`next fight: you start with ${said} Flame`]);
  }
});

it("counts the fight that is on among those an omen waits in", () => {
  const omen = (fights: number | "beacon", flame = false) => ({ road: { ...roadOf(first(1, s => s.kind === "cove").state.run), omens: [{ fights, foes: flame ? { flame: 4 } : { bleeding: 4 }, from: "here", act: 1 }] } }) as never;
  const said = (fights: number | "beacon", fight?: "beacon" | "before", flame?: boolean) => carriedWords(omen(fights, flame), fight)[0]!.split(":")[0];
  expect([1, 2, 3, "beacon" as const].map(n => said(n))).toEqual(["next fight", "next 2 fights", "next 3 fights", "at the beacon"]);
  expect([1, 2, 3, "beacon" as const].map(n => said(n, "before"))).toEqual(["this fight", "this fight and the next", "this fight and the next 2", "at the beacon"]);
  expect(said("beacon", "beacon")).toBe("this fight");
  expect([undefined, "before" as const, "beacon" as const].map(fight => said(1, fight, true))).toEqual(["next fight, bosses aside", "this fight", "next fight, bosses aside"]);
});

// Regression (a guest, 2026-12-23): a wreck showed a Firefly Jar on day 1, was steered for, and held a Wind Chime on day 4.
it("a wreck holds what it showed, whatever the run is shown or takes on the way, and in Act 1 nothing rare", () => {
  const rare = Object.values(game.content.cards).find(card => card.rarity === "rare")!.id;
  for (const on of ACTS) for (let n = 1; n <= 12; n++) {
    const at = standing(n, on, stop => stop.kind === "wreck");
    if (at === null) continue;
    const holds = (state: GameState) => answersAt(game, state.run, state.run.mech!["wick"]!, at.stop, choiceAt(state.run, at.stop)!).flatMap(a => a.lines.flatMap(l => (l.relic === undefined ? [] : [l.relic])));
    const first = holds(at.state), later = structuredClone(at.state);
    expect(first).toHaveLength(2);
    if (on === 1) expect(first.map(id => game.content.relics[relicId(id)]!.rarity)).not.toContain("rare");
    const other = Object.values(game.content.relics).filter(r => !first.includes(r.id) && r.rarity === "common").map(r => r.id);
    later.run.shown = { act: on, relics: [...first, ...other.slice(0, 4)], first: [] } as unknown as NonNullable<GameState["run"]["shown"]>;
    later.run.deck = { ...later.run.deck, ...Object.fromEntries(Object.values(later.run.deck).slice(0, 1).map(card => [999, { ...card, uid: 999, card: rare }])) } as GameState["run"]["deck"];
    expect(holds(later), `act ${on}, run ${n}`).toEqual(first);
  }
});

/** A run at the first shop of a chart, with its lantern lit so many fights in a row and what it carries. */
function atShop(lit: number, relics: string[] = []): GameState {
  for (let n = 1; n < 40; n++) {
    const state = act(newRun(game, { seed: seed(n), difficulty: "hard", relics: relics.map(key => relicId(`moth_${key}`)) }), "leaveRelic");
    const { stops } = state.run.map!, shop = stops.find(s => s.kind === "shop"), before = stops.find(s => shop !== undefined && s.to.includes(shop.id));
    if (shop === undefined || before === undefined) continue;
    state.run.map = { ...state.run.map!, at: before.id, taken: wayTo(stops, before), done: true } as unknown as NonNullable<GameState["run"]["map"]>;
    state.run.mech = { ...state.run.mech, wick: { ...lanternOf(state.run), lit, last: lit > 0 ? "lit" : "out" } as unknown as Lantern };
    if (observe(game, state).legal.some(l => l.key === `travel:${shop.id}`)) return act(state, `travel:${shop.id}`);
  }
  throw new Error("no chart has a shop");
}

it("a shop buys one light after another at its price, says what the next fight then starts with, and nothing keeps the last one lit", () => {
  const sells = (state: GameState) => { const { screen } = observe(game, state); return screen.view === "fence" ? screen.hub?.find(h => h.key === "mech:wick:sellLight") : undefined; };
  expect(sells(atShop(0))).toBeUndefined();
  for (const relics of [[], ["fee"]]) {
    let state = atShop(6, relics); const seen = { act: 1, row: stopAt(state.run.map!)!.row + reachOf(6) };
    for (let lit = 6; lit > 0; lit--) {
      expect(sells(state)!.price).toBe(lit === 1 ? "your lantern goes out" : `your next fight starts with ${flameOf(lit - 1)} Flame, not ${flameOf(lit)}`);
      const after = act(state, "mech:wick:sellLight");
      expect([after.run.gold - state.run.gold, lanternOf(after.run).lit, after.screen.screen]).toEqual([SALE.each, lit - 1, "fence"]);
      state = after;
    }
    expect(sells(state)).toBeUndefined();
    // What the light had shown of the way stays shown, and every light sold hangs on the trader's rail.
    expect(roadOf(state.run)).toMatchObject({ seen, sold: 6 });
  }
});
