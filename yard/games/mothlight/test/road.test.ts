import { expect, it } from "vitest";
import type { ActNo, FenceView, GameState, MapStop, Profile } from "../../../packages/core/src/index.ts";
import { LAST_STOP, NEW_PROFILE, caseId, createLog, makeMap, mapFaults, newRun, observe, profileAfterRun, relicId, seed, startEncounter } from "../../../packages/core/src/index.ts";
import { cardKey } from "../content/cards.ts";
import { game } from "../content/index.ts";
import type { Choice } from "../content/road.ts";
import { choices } from "../content/road.ts";
import { choiceAt, companyOf, roadOf } from "../mechanics/road.ts";
import { begin, enc, flame, legal, page, play, wick } from "./table.ts";

const ACTS = [1, 2, 3] as const;
const chart = (n: number, act: ActNo) => makeMap(game, newRun(game, { seed: seed(n), difficulty: "hard" }).run, act).stops;
const wayTo = (stops: readonly MapStop[], stop: MapStop): string[] => {
  const before = stops.find((s) => s.to.includes(stop.id));
  return before === undefined ? [stop.id] : [...wayTo(stops, before), stop.id];
};

type Find = (stop: MapStop, state: GameState) => boolean;
type Done = ReturnType<typeof roadOf>["done"];
type Has = { readonly lit?: number; readonly relics?: readonly string[]; readonly done?: Done };
/** What a run did in the act before for a choice to wait in this one. */
const earned = (c: Choice): Done => Object.entries(c.after ?? {}).slice(0, 1).map(([choice, answers]) => ({ act: c.act - 1, stop: "0", choice, answer: answers[0]! }));
const asked = (s: GameState, stop: MapStop): string | undefined => choiceAt(s.run, s.run.mech?.["wick"] ?? null, stop)?.id;
/** A run standing on the first stop of a chart that `find` takes: hurt, with buttons and cards worth burning, its lantern lit so many fights in a row. */
function standing(n: number, act: ActNo, find: Find, { lit = 3, relics = ["jar"], done = [] }: Has = {}): { state: GameState; stop: MapStop } | null {
  const rare = Object.values(game.content.cards).filter((c) => c.rarity === "rare").slice(0, 2).map((c) => c.id);
  const deck = [...["beam", "beam", "beam", "fold", "fold", "fold", "soot"].map(cardKey), ...rare].map((card) => ({ card, upgraded: false }));
  const state = play(newRun(game, { seed: seed(n), difficulty: "hard", deck, relics: relics.map((r) => relicId(`moth_${r}`)) }), "leaveRelic");
  const map = makeMap(game, state.run, act);
  Object.assign(state.run, { act, map, hp: 30, gold: 200 });
  wick(state, { lit, last: lit > 0 ? "lit" : "out", road: { ...roadOf(state.run), done } });
  const stop = map.stops.find((s) => find(s, state));
  if (stop === undefined) return null;
  state.run.map = { ...map, at: stop.id, taken: wayTo(map.stops, stop) };
  return { state, stop };
}
function first(act: ActNo, find: Find, has?: Has) {
  for (let n = 1; n <= 200; n++) { const found = standing(n, act, find, has); if (found !== null) return found; }
  throw new Error("no chart has it");
}
/** The same run one stop earlier. */
function stepBack(state: GameState): GameState {
  const { stops, taken } = state.run.map!, before = stops.find((s) => s.id === taken.at(-2))!;
  return { ...state, run: { ...state.run, map: { ...state.run.map!, at: before.id, taken: taken.slice(0, -1) } } };
}
const seen = (state: GameState, stop: MapStop) => observe(game, state).run.map!.stops.find((s) => s.id === stop.id)!;
const nextRow = (state: GameState, stop: MapStop): number => state.run.map!.stops.filter((s) => s.row === stop.row + 1).length;

// ---- an answer ---------------------------------------------------------------------------------------------------

type Start = { flame: number; energy: number; hand: number; foesFlame: number; foesBleeding: number };
/** What the next three ordinary fights begin with, one after another, and what a beacon would. The lantern is the run's in the first alone. */
function ahead(state: GameState): Start[] {
  const start = (s: GameState): Start => {
    const p = page(s), on = p.enemies[0]!.statuses;
    return { flame: flame(s), energy: p.energy, hand: p.hand.length, foesFlame: on["grit"] ?? 0, foesBleeding: on["bleeding"] ?? 0 };
  };
  const starts: Start[] = [];
  let s = structuredClone(state);
  for (let i = 0; i < 3; i++) {
    begin(s, "1_steps");
    starts.push(start(s));
    enc(s).enemies[0]!.hp = 1;
    s = wick(play(s, legal(s).find((k) => /^play:\d+:/.test(k))!), { lit: 3, last: "lit" });
  }
  return [...starts, start(begin(structuredClone(state), "1_beacon"))];
}

/** What came of an answer, held against sailing on. */
function came(on: GameState, after: GameState, stop: MapStop) {
  const a = on.run, b = after.run, name = (c: { card: string; tier: number }) => game.content.cards[c.card as never]!.name + "+".repeat(c.tier);
  const isNew = Object.values(b.deck).filter((c) => a.deck[c.uid] === undefined), soot = cardKey("soot");
  // A relic it gave does what it does in the fights to come, and that is the relic's.
  const was = ahead(on), is = ahead({ ...after, run: { ...b, relics: a.relics } });
  return {
    buttons: b.gold - a.gold, health: b.hp - a.hp, most: b.maxHp - a.maxHp,
    got: [...isNew.filter((c) => c.card !== soot).map(name), ...b.relics.slice(a.relics.length).map((r) => game.content.relics[r]!.name)],
    soot: isNew.filter((c) => c.card === soot).length,
    burned: Object.values(a.deck).filter((c) => b.deck[c.uid] === undefined).length,
    better: Object.values(b.deck).filter((c) => c.tier > (a.deck[c.uid]?.tier ?? 9)).map((c) => game.content.cards[c.card]!.name).sort(),
    carried: (observe(game, after).run.carried ?? []).join("; "), flame: is[0]!.flame,
    any: legal(after).length === nextRow(after, stop),
    ahead: is.map((s, i) => Object.fromEntries(Object.entries(s).map(([k, n]) => [k, n - was[i]![k as keyof Start]])) as Start),
  };
}
type Came = ReturnType<typeof came>;

const count = (n: string | undefined): number => (n === undefined || n === "A" ? 1 : Number(n));
/** Which of the fights ahead a line speaks of: the beacon, or so many of the next, a beacon among them unless bosses are left out. */
const fights = (n: string | undefined, noBoss = false): number[] => [...Array.from({ length: count(n) }, (_, i) => i), ...(noBoss ? [] : [3])];
/** How many cards more or fewer the first hand of a dark fight is, which the lantern's own words say. */
const darker = (on: GameState): number => ahead(wick(structuredClone(on), { lit: 0, last: "out" }))[0]!.hand - ahead(on)[0]!.hand;
/** What an answer's line promises, by its words. */
const READ: readonly (readonly [RegExp, (want: Came, m: RegExpMatchArray, on: GameState) => void])[] = [
  [/^(Gain|Pay) (\d+) buttons?(: .*|, and your lantern stays lit)?$/, (w, m) => { w.buttons += Number(m[2]) * (m[1] === "Pay" ? -1 : 1); }],
  [/^Give all your buttons \((\d+)\)$/, (w, m) => { w.buttons -= Number(m[1]); }],
  [/^(Lose|Heal) (\d+)(?: health)?$/, (w, m) => { w.health += Number(m[2]) * (m[1] === "Lose" ? -1 : 1); }],
  [/^Heal to full$/, (w, _, on) => { w.health += on.run.maxHp - on.run.hp; }],
  [/^Lose (\d+) max health$/, (w, m) => { w.most -= Number(m[1]); }],
  [/^Gain (\d+) max health, and heal as much$/, (w, m) => { w.most += Number(m[1]); w.health += Number(m[1]); }],
  [/^(A|\d+) Soot joins? your deck$/, (w, m) => { w.soot += count(m[1]); }],
  [/^Get (.+)$/, (w, m) => { w.got.push(m[1]!); }],
  [/^Remove (?:a card of your choice|an uncommon or rare card) from your deck$/, (w) => { w.burned += 1; }],
  [/^Upgrade every (.+) \((\d+)\)$/, (w, m) => { w.better.push(...Array.from({ length: Number(m[2]) }, () => m[1]!)); }],
  [/^Upgrade (?!every)(.+)$/, (w, m) => { w.better.push(...m[1]!.split(/, | and /)); }],
  [/^Go on to any stop of the next row$/, (w) => { w.any = true; }],
  [/^Your lantern goes out, and its (\d+) Flame with it$/, (w, m, on) => { for (const i of fights("1")) { w.ahead[i]!.flame -= Number(m[1]); w.ahead[i]!.hand += darker(on); } }],
  [/^Start your next fight with (\d+) Flame, not (\d+)$/, (w, m) => { for (const i of fights("1")) w.ahead[i]!.flame += Number(m[1]) - Number(m[2]); }],
  [/^In your next (?:(\d+) )?fights?(, bosses aside)?, each foe there from the start has (\d+) (more Flame|Bleeding)$/, (w, m) => { for (const i of fights(m[1], m[2] !== undefined)) w.ahead[i]![m[4] === "Bleeding" ? "foesBleeding" : "foesFlame"] += Number(m[3]); }],
  [/^In your next (?:(\d+) )?fights?, you start with (\d+) more (energy|Flame)$/, (w, m) => { for (const i of fights(m[1])) w.ahead[i]![m[3] === "energy" ? "energy" : "flame"] += Number(m[2]); }],
  [/^In your next (?:(\d+) )?fights?, you draw (\d+) (fewer|more) cards? on turn 1$/, (w, m) => { for (const i of fights(m[1])) w.ahead[i]!.hand += Number(m[2]) * (m[3] === "more" ? 1 : -1); }],
  [/^Her answer waits in Act 3$/, () => {}],
  [/^Against .+, you start with (\d+) more Flame$/, (w, m) => { w.ahead[3]!.flame += Number(m[1]); }],
  [/^The .+ starts with (\d+) (more Flame|Bleeding)$/, (w, m) => { w.ahead[3]![m[2] === "Bleeding" ? "foesBleeding" : "foesFlame"] += Number(m[1]); }],
];
const NOTHING = { flame: 0, energy: 0, hand: 0, foesFlame: 0, foesBleeding: 0 };

// KEEP 3, 38, 39 (2026-12-25): every line of every answer, with the relics that change one too, and nothing it does not say.
it.each(choices.map((c) => [c.name, c] as const))("%s: an answer does what its lines say, and sailing on does nothing", (_, choice) => {
  const sails = choice.answers.some((a) => a.does.some((d) => d.do === "sail"));
  const { state, stop } = first(choice.act, (s, st) => asked(st, s) === choice.id && (!sails || s.to.length < nextRow(st, s)), { done: earned(choice) });
  const on = play(structuredClone(state), "mech:wick:on");
  for (const of of ["hp", "maxHp", "gold", "deck", "relics"] as const) expect(on.run[of], "sailing on").toEqual(state.run[of]);
  for (const relics of [[], ["fee", "reading"]]) for (const { id, says } of choice.answers) {
    const s = structuredClone(state);
    s.run.relics.push(...relics.map((r) => relicId(`moth_${r}`)));
    const line = seen(s, stop).says.split("\n").find((l) => l.startsWith(`${says}: `));
    if (line === undefined) throw new Error(`the chart does not name "${says}"`);
    const on = play(s, "mech:wick:on"), after = play(s, legal(s).find((k) => `${k}:`.startsWith(`mech:wick:${id}:`))!);
    const got = came(on, after, stop);
    const want: Came = { buttons: 0, health: 0, most: 0, got: [], soot: 0, burned: 0, better: [], any: stop.to.length === nextRow(s, stop), ahead: Array.from({ length: 4 }, () => ({ ...NOTHING })), carried: got.carried, flame: got.flame };
    for (const said of line.slice(says.length + 2).replace(/\.$/, "").split(". ")) {
      const read = READ.find(([words]) => words.test(said));
      if (read === undefined) throw new Error(`no reading for "${said}"`);
      read[1](want, said.match(read[0])!, on);
    }
    want.better.sort();
    expect(got, `${line} Holding ${relics.join(" and ") || "neither relic"}.`).toEqual(want);
    // The run's own line counts the Flame of the next fight as it then is.
    const flames = [...got.carried.matchAll(/(\d+) Flame for you|next (?:\d+ )?fights?: you start with (\d+) more Flame/g)].reduce((n, m) => n + Number(m[1] ?? m[2]), 0);
    expect(flames, `${line} Then the run says: ${got.carried}`).toBe(got.flame);
  }
});

// KEEP 38 (2026-12-22): the cards an answer had named for upgrading were others on arrival.
it("what a stop has named stays named when a relic joins the run on the way", () => {
  for (const choice of choices) {
    const { state, stop } = first(choice.act, (s, st) => asked(st, s) === choice.id, { done: earned(choice) }), { says } = seen(state, stop);
    for (const relic of ["honey", "gaff", "kite"].map((r) => relicId(`moth_${r}`)).filter((r) => !says.includes(game.content.relics[r]!.name))) {
      const later = structuredClone(state);
      later.run.relics.push(relic);
      expect(seen(later, stop).says, `${choice.name}, with ${game.content.relics[relic]!.name}`).toBe(says);
    }
  }
});

// ---- the chart ---------------------------------------------------------------------------------------------------

// KEEP 4 (2026-12-25): who waits, who comes after them, their health, and what they open with; a chart in the dark names the beacon's keeper alone.
it("the chart says of each fight in reach who stands in it and what it opens with", () => {
  let told = 0, more = 0;
  for (const act of ACTS) for (const row of [1, 4, 8]) for (const lit of [0, 3]) for (let n = 1; n <= 8; n++) {
    const found = standing(n, act, (s) => s.row === row && s.kind === "fight", { lit });
    if (found === null) continue;
    // The fight that stood there is over, and its day.
    found.state.run.day = found.stop.row + 2;
    for (const at of observe(game, found.state).run.map!.stops.filter((s) => found.stop.to.includes(s.id))) {
      const says = /(\d+) health(?:, then (\d+))?; (?:(\d+) to )?(\d+|no) damage on turn 1/.exec(at.says), where = `act ${act}, run ${n}, lit ${lit}, ${at.name}: ${at.says}`;
      if (says === null) { expect(at.name === undefined || !["fight", "hard", "ambush"].includes(at.kind), where).toBe(true); continue; }
      told++;
      const { enemies, incoming, mech } = page(play(found.state, `travel:${at.id}`)), [stand, then] = at.name!.split(", then ");
      const most = says[4] === "no" ? 0 : Number(says[4]);
      expect(incoming.total, where).toBeLessThanOrEqual(most);
      expect(incoming.total, where).toBeGreaterThanOrEqual(Number(says[3] ?? most));
      if (at.kind !== LAST_STOP || enemies.length === 1) expect(enemies.filter((e) => !stand!.includes(e.name)).map((e) => e.name), where).toEqual([]);
      const health = enemies.reduce((sum, e) => sum + e.hp, 0);
      expect(Number(says[1]), where).toBe(health);
      if (then === undefined) continue;
      more++;
      const signs = JSON.stringify(mech!["foes"]);
      expect(then.split(/, | and /).filter((name) => !signs.includes(name.replace(/^\d+ /, ""))), where).toEqual([]);
      expect(Number(says[2]), where).toBeGreaterThan(0);
    }
  }
  expect([told > 0, more > 0]).toEqual([true, true]);
});

/** The number the chart tells by these words of the fight at a stop. */
const toldAt = (s: GameState, id: string): number => Number(/(\d+) health[;,]/.exec(observe(game, s).run.map!.stops.find((x) => x.id === id)!.says)?.[1]);
// KEEP 70 (2026-12-27): of a beacon only its pay was told until the day before it, and whether to rest there hangs on who guards it.
it("the chart tells the health of a beacon's guard from the act's first day", () => {
  for (const act of ACTS) {
    const last = (s: GameState) => toldAt(s, observe(game, s).run.map!.stops.find((x) => x.kind === LAST_STOP)!.id);
    const first = standing(1, act, (s) => s.row === 0)!.state, there = standing(1, act, (s) => s.row === 8)!.state;
    expect([act, last(first)]).toEqual([act, last(there)]);
    expect(last(first)).toBeGreaterThan(80);
  }
});

// KEEP 70 (2026-12-25): from a cove 99 health was told of the next fight, and 110 stood there: the night turns the day, and foes grow with it.
it("the chart tells the health of the next fight as it stands after the night at a cove", () => {
  let met = 0;
  for (let n = 1; n <= 60 && met < 6; n++) {
    const found = standing(n, 1, (s, { run }) => s.kind === "cove" && s.row > 2 && s.row < 8 && s.to.some((id) => run.map!.stops.find((x) => x.id === id)!.kind === "fight"));
    if (found === null) continue;
    found.state.run.day = found.stop.row + 1;
    const night = play(found.state, "offDuty:rest");
    for (const id of found.stop.to.filter((to) => legal(night).includes(`travel:${to}`) && night.run.map!.stops.find((x) => x.id === to)!.kind === "fight")) {
      met++;
      expect(toldAt(found.state, id), `run ${n}, ${id}`).toBe(page(play(night, `travel:${id}`)).enemies.reduce((sum, e) => sum + e.hp, 0));
    }
  }
  expect(met).toBeGreaterThan(0);
});

// KEEP 70 (2026-12-25): a shop said "2 Flame, not 3" of a light, by the lantern alone, and the fight began with 4.
it("a shop says the Flame the next fight starts with, with and without the light it buys", () => {
  const { state, stop } = first(1, (s, { run }) => s.kind === "shop" && s.to.some((id) => run.map!.stops.find((x) => x.id === id)!.kind === "fight"), { lit: 3 });
  for (const omens of [[], [{ fights: 1, you: { flame: 2 } }], [{ fights: 1, you: { flame: 2 } }, { fights: 3, you: { flame: 4 } }, { fights: "beacon", you: { flame: 8 } }]]) {
    const from = stepBack(wick(structuredClone(state), { road: { ...roadOf(state.run), omens: omens.map((o) => ({ ...o, from: "A Lit Window", act: 1 })) } }));
    const shop = play(from, `travel:${stop.id}`), says = /(\d+) Flame, not (\d+)/.exec((observe(game, shop).screen as FenceView).hub!.find((h) => h.key === "mech:wick:sellLight")!.price)!;
    const starts = (s: GameState): number => { const left = play(s, "leaveFence"); return flame(left.screen.screen === "encounter" ? left : play(left, legal(left).find((k) => k.startsWith("travel:") && left.run.map!.stops.find((x) => x.id === k.slice(7))!.kind === "fight")!)); };
    expect([starts(play(shop, "mech:wick:sellLight")), starts(shop)], JSON.stringify(omens)).toEqual([Number(says[1]), Number(says[2])]);
  }
});

const isAmbush: Find = (s, { run }) => s.kind === "ambush" && run.map!.stops.find((x) => x.to.includes(s.id))!.kind === "fight";
const foesFlame = (s: GameState): number[] => page(s).enemies.map((e) => e.statuses["grit"] ?? 0);

// KEEP 4, 33 (2026-12-22): Slack Water's Flame and an ambush's, or the dark's and an ambush's, were added up, and a first turn killed.
it("of an ambush's Flame, an answer's and the dark's the foes get the greatest, and the chart says so", () => {
  for (const act of ACTS) for (const lit of [0, 3]) {
    const { state, stop } = first(act, isAmbush, { lit }), from = stepBack(state);
    const shown = (s: GameState) => seen(wick(structuredClone(s), { lit: 3, last: "lit" }), stop).says, own = Number(/each foe there from the start has at least (\d+) Flame/.exec(shown(from))![1]);
    const kase = state.run.map!.stops.find((s) => s.id === stop.id)!.case!;
    const plain = (s: GameState) => {
      const at = structuredClone(s);
      startEncounter({ game, state: at, log: createLog(false) }, { caseId: caseId(kase), soured: false, street: null });
      return foesFlame(at);
    };
    for (const waits of [0, own - 1, own + 2]) {
      const s = structuredClone(from);
      if (waits > 0) wick(s, { road: { ...roadOf(s.run), omens: [{ fights: 2, foes: { flame: waits }, from: "Slack Water", act }] } });
      const where = `act ${act}, lit ${lit}, ${waits} waiting on top of ${own}: ${shown(s)}`;
      expect(foesFlame(play(s, `travel:${stop.id}`)), where).toEqual(plain(s).map((n) => Math.max(n, own)));
      expect(shown(s).includes("no Flame on top of what waits already"), where).toBe(waits >= own);
    }
  }
});

// KEEP 4 (2026-12-23): a wreck showed a Firefly Jar on day 1, was steered for, and held a Wind Chime on day 4.
it("a wreck holds what it showed, whatever the run is shown or takes on the way", () => {
  const { relics } = game.content;
  for (const act of ACTS) for (let n = 1; n <= 12; n++) {
    const at = standing(n, act, (s) => s.kind === "wreck");
    if (at === null) continue;
    const { says } = seen(at.state, at.stop), held = Object.values(relics).filter((r) => says.includes(`Get ${r.name}`)).map((r) => r.id), later = structuredClone(at.state);
    expect(held.length, says).toBeGreaterThan(0);
    const others = Object.values(relics).filter((r) => !held.includes(r.id) && r.rarity === "common").map((r) => r.id);
    later.run.relics.push(others[0]!);
    later.run.shown = { act, relics: [...held, ...others.slice(1, 5)], first: [] } as unknown as NonNullable<GameState["run"]["shown"]>;
    expect(seen(later, at.stop).says, `act ${act}, run ${n}`).toBe(says);
    const took = play(later, legal(later).find((k) => k.startsWith("mech:wick:"))!).run.relics.slice(later.run.relics.length);
    expect(held, `act ${act}, run ${n}`).toEqual(expect.arrayContaining(took));
  }
});

// KEEP 6, 40 (2026-12-23, three guests: "one way on after the first fight").
it("every stop leads on, no way meets one fight twice, and fewer than half the stops have one way on", () => {
  let one = 0, all = 0;
  for (let n = 0; n < 40; n++) for (const act of ACTS) {
    const { run } = newRun(game, { seed: seed(n), difficulty: "hard" }), map = makeMap(game, run, act), before = map.stops.filter((s) => s.row < 8);
    expect(mapFaults(game, map), `run ${n}, act ${act}`).toEqual([]);
    one += before.filter((s) => s.to.length === 1).length;
    all += before.length;
  }
  expect(one).toBeLessThan(all / 2);
});

// KEEP 56 (2026-12-23).
it("a chart deals no hard fight made of the act's ordinary foes alone", () => {
  const foes = (id: string) => game.content.cases[id as never]!.enemies.map((e) => e.enemy);
  for (const act of ACTS) {
    const plain = new Set(Object.values(game.content.cases).filter((c) => c.act === act && c.tier === "normal").flatMap((c) => foes(c.id)));
    const dealt = new Set(Array.from({ length: 40 }, (_, n) => chart(n, act).flatMap((s) => (s.kind === "hard" ? [s.case!] : []))).flat());
    expect(dealt.size, `act ${act}`).toBeGreaterThan(1);
    expect([...dealt].filter((id) => foes(id).every((foe) => plain.has(foe))), `act ${act}`).toEqual([]);
  }
});

/** The act's stops of dark water, a row at a time. */
const darkRows = (s: GameState): MapStop[][] => { const dark = s.run.map!.stops.filter((x) => x.kind === "dark"); return [...new Set(dark.map((x) => x.row))].sort((a, b) => a - b).map((row) => dark.filter((x) => x.row === row)); };

// KEEP 73 (2026-12-27).
it.each(choices.filter((c) => c.after !== undefined).map((c) => [c.name, c] as const))("%s waits for whoever earned it, in the first dark water they sail to, once", (_, choice) => {
  for (let n = 1; n <= 6; n++) {
    const at = (done: Done) => standing(n, choice.act, (s) => s.kind === "dark", { done })!.state, never = at([]), run = at(earned(choice));
    expect(darkRows(never).flat().map((s) => asked(never, s)), `run ${n}, not earned`).not.toContain(choice.id);
    const [first, second = []] = darkRows(run);
    for (const s of [...first!, ...second]) expect(asked(run, s), `run ${n}, ${s.id}`).toBe(choice.id);
    const met = standing(n, choice.act, (s) => s.kind === "dark", { done: [...earned(choice), { act: choice.act, stop: first![0]!.id, choice: choice.id, answer: "on" }] })!.state;
    expect(darkRows(met).flat().filter((s) => asked(met, s) === choice.id).map((s) => s.id), `run ${n}, met`).toEqual([first![0]!.id]);
  }
});

// KEEP 73 (2026-12-28): "Her answer waits in Act 3", and with two others to come back it was on no way at all of 145 charts in 400.
it("who was promised in words waits before any other who comes back", () => {
  const done = [["net", "cut"], ["bottle", "write"], ["jar", "open"]].map(([choice, answer], i) => ({ act: 1 as const, stop: `${i}`, choice: choice!, answer: answer! }));
  for (let n = 1; n <= 40; n++) { const { state } = standing(n, 3, (s) => s.kind === "dark", { done })!; expect(new Set(darkRows(state)[0]!.map((s) => asked(state, s))), `run ${n}`).toEqual(new Set(["reply"])); }
});

// KEEP 74 (2026-12-28).
it("whoever Pip helped is at every cove from then on, the last met first and three at most, and nobody else", () => {
  const kind: Readonly<Record<string, readonly string[]>> = { cat: ["follow", "play"], net: ["cut"], jar: ["open"], bottle: ["read", "write"], hermit: ["give"], moths: ["give"] };
  const company = (...met: readonly (readonly [choice: string, answer: string])[]) => companyOf(first(3, (s) => s.kind === "cove", { done: met.map(([choice, answer], i) => ({ act: choices.find((c) => c.id === choice)!.act, stop: `${i}`, choice, answer })) }).state.run.mech!["wick"]!);
  for (const c of choices.filter((x) => x.after === undefined)) for (const answer of [...c.answers.map((a) => a.id), "on"]) expect(company([c.id, answer]).length, `${c.id}, ${answer}`).toBe(kind[c.id]?.includes(answer) === true ? 1 : 0);
  expect(company(["cat", "play"], ["net", "cut"], ["jar", "open"], ["moths", "give"])).toEqual(["moths", "moth", "jelly"]);
  // Met again, the cat is the last met.
  expect(company(["cat", "play"], ["net", "cut"], ["jar", "open"], ["stowaway", "sleep"])).toEqual(["cat", "moth", "jelly"]);
});

// KEEP 17 (2026-12-25): one player's runs, each lost where it began.
it("the next run meets another keeper, other first fights and other choices in the dark water than the last", () => {
  for (let n = 1; n <= 12; n++) {
    const start = (k: number, profile: Profile) => play(newRun(game, { seed: seed(k), difficulty: "hard", profile }), "leaveRelic");
    const keeper = (s: GameState) => observe(game, s).run.map!.stops.at(-1)!.name;
    let last = start(n, NEW_PROFILE);
    last = play(last, legal(last).find((k) => k.startsWith("travel:"))!);
    const next = start(n + 100, profileAfterRun(NEW_PROFILE, last, game));
    expect(keeper(next), `run ${n}`).not.toBe(keeper(last));
    expect(next.run.map!.stops.filter((s) => s.row === 0).map((s) => s.case), `run ${n}`).not.toContain(enc(last).caseId);
    // Four of an act's choices met: a chart asks the others first, and those four only once they are used up.
    const met = game.content.map!.asks![1]!.filter((_, i) => i % 3 !== n % 3).slice(0, 4), known = structuredClone(last);
    known.run.asked = met;
    const again = start(n + 100, profileAfterRun(NEW_PROFILE, known, game)), rows = darkRows(again), fresh = game.content.map!.asks![1]!.length - met.length;
    // A new one in every row while there are any, and on no way the same twice.
    for (const [i, row] of rows.entries()) if (i < fresh) expect(row.some((s) => !met.includes(asked(again, s)!)), `run ${n}, row ${i}`).toBe(true);
    const all = rows.map((row) => [...new Set(row.map((s) => asked(again, s)))]).flat();
    expect(new Set(all).size, `run ${n}`).toBe(all.length);
  }
});
