// What the wiki says of a run, a room, a thing and a mark is what the game does (KEPT.md: bugs 50 to 53 and 58, rulings 58 and 69).
// The answers to a player's questions are played in wiki-questions.test.ts.

import { describe, expect, it } from "vitest";
import type { ActionKey, EncSim, GameState } from "../../../packages/core/src/index.ts";
import { caseSlots, fenceActions, legalAction, legalActions, mechState, newRun, relicText, rollFenceStock, seed, step } from "../../../packages/core/src/index.ts";
import { countRefs, encounterState, rand } from "../../../packages/sim/src/index.ts";
import { describeWaves } from "../../../packages/wiki/src/cases.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { coreDeal, corePlan } from "../../../packages/wiki/src/plan/core.ts";
import { held } from "../../../packages/wiki/src/plan/held.ts";
import { oddsAlong } from "../../../packages/wiki/src/plan/odds.ts";
import { usualRoute } from "../../../packages/wiki/src/plan/plan.ts";
import { story } from "../bible/story.ts";
import { ONE_HAND, PIECES, pieceCaseId } from "../content/fights.ts";
import { HARD_PUSH, hardBlowOf, risenBlowOf } from "../content/hard.ts";
import { game } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import { freeCards } from "../mechanics/cage/bag.ts";
import type { Kind, KindKey } from "../mechanics/cage/cards.ts";
import { KINDS, KIND_KEYS, kindId } from "../mechanics/cage/cards.ts";
import { caseDataOf, sizeIn, thingDataOf } from "../mechanics/cage/data.ts";
import { saysOf } from "../mechanics/cage/foes/index.ts";
import { hardBlowIn } from "../mechanics/cage/port.ts";
import type { CageState, RungPay } from "../mechanics/types.ts";
import { CAGE, GATE_WAYS } from "../mechanics/types.ts";
import { entries } from "../wiki/entries.ts";
import { HOW, hints } from "../wiki/hints.ts";
import { FROM_THE_WIKI } from "../wiki/notice.ts";
import { dare, hardMore } from "../wiki/pack.ts";
import { caseParts, enemyParts, oneHandPays, runParts } from "../wiki/parts.ts";
import { own } from "../wiki/plan.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import { T, reading, terms } from "../wiki/terms.ts";
import { read } from "./helpers/cage-fixture.ts";

const cases = Object.values(game.content.cases);
const enemy = (id: string) => game.content.enemies[id as keyof typeof game.content.enemies]!;
const linesOf = (parts: readonly { readonly lines: readonly string[] }[]): string[] => parts.flatMap((p) => [...p.lines]);

describe("the plan of a run", () => {
  const source: PlanSource = { game, wiki: { title: "Everybody Back In" }, art: { card: (id) => `card/${id}`, relic: (id) => `relic/${id}` } };
  const plan = corePlan(source, own);
  /** Whether one line in the open at a stop holds all of these numbers. */
  const tells = (stop: string, ...ns: readonly number[]): boolean => plan.stops.find((s) => s.id === stop)!.gives!.some((line) => ns.every((n) => line.match(/\d+/g)?.includes(String(n)) === true));

  it("says in the open how many Hard fights stand, how many one way passes, and from how many cards on the last boss hits harder", () => {
    const sum = (of: (a: (typeof plan.acts)[number]) => number): number => plan.acts.reduce((n, a) => n + of(a), 0);
    const [stand, least, most] = [sum((a) => a.holds["hard"]!.least), sum((a) => a.passes!["hard"]!.least), sum((a) => a.passes!["hard"]!.most)];
    expect([tells("hard", stand, least, most, stand - most), tells("boss", stand, stand - most, stand - least), tells("boss", freeCards(game)!)]).toEqual([true, true, true]);
  });

  it("keeps who is behind an Unknown, and the last act's own rooms and its boss in both forms, behind the press", () => {
    const open = JSON.stringify([plan.acts.map(({ hidden: _, ...a }) => a), plan.stops.map(({ hidden: _, ...s }) => s)]), last = game.content.acts.at(-1)!.act;
    const names = [...ONE_HAND.flat().map((c) => game.content.cases[c]!), ...cases.filter((c) => c.act === last)].map((c) => c.name);
    expect(names.length).toBeGreaterThan(30);
    expect([...names, "Doorman"].filter((n) => open.includes(n))).toEqual([]);
  });

  it("gives each room one hand long its own prizes behind the press", () => {
    const shut = linesOf(plan.stops.find((s) => s.id === "odd")!.hidden!);
    for (const c of ONE_HAND.flat()) expect(shut).toContain(`${game.content.cases[c]!.name}: one hand long. ${oneHandPays(game, c)}`);
  });

  // The page works them out as it is read: counted in draws, for a clock says nothing on a full machine.
  it("has the odds of anything in it after a few thousand draws", () => {
    const route = usualRoute(plan);
    for (const { id } of plan.things) {
      let draws = 0;
      const pools = new Proxy(plan.pools, { get: (of, pool: string) => (draws++, of[pool]) });
      oddsAlong({ ...plan, pools }, route, id);
      expect(draws, id).toBeLessThan(20_000);
    }
  });

  it("agrees with four hundred runs dealt by the game", { timeout: 300_000 }, () => {
    expect(held(plan, coreDeal(source, own), { runs: 400 }).apart).toEqual([]);
  });
});

describe("the page of a room one hand long", () => {
  const PAYS: Readonly<Record<RungPay["pays"], RegExp>> = { money: /prize money/, page: /made better/, off: /out of your deck/, trophy: /troph(?:y|ies)/, copy: /second/ };

  it("names each of its own prizes, and no other fight's page does", () => {
    for (const c of cases) {
      const { oneHand } = caseDataOf(game, c.id), says = oneHandPays(game, c.id);
      expect(says === null, c.name).toBe(oneHand === undefined);
      for (const r of oneHand?.rungs ?? []) expect(says, c.name).toMatch(PAYS[r.pays.pays]);
    }
  });

  it("says whose own question is not asked in it", () => {
    let said = 0;
    for (const id of new Set(ONE_HAND.flat())) {
      const names = [...new Set((caseDataOf(game, id).plain ?? []).filter((e) => saysOf(e, false) !== null))].map((e) => enemy(e).name.replace(/^The /, ""));
      const [line = ""] = linesOf(caseParts(game, id)).filter((l) => l.includes("in here only"));
      expect([id, line === "", names.filter((n) => !line.includes(n))]).toEqual([id, names.length === 0, []]);
      said += names.length;
    }
    expect(said).toBeGreaterThan(0);
  });
});

it("the Shop takes one card a visit out of the deck, and the run's page says so", () => {
  const run = newRun(game, { seed: seed(1), difficulty: "hard" });
  const at: GameState = { ...run, screen: { screen: "fence", stock: { ...rollFenceStock(game, run.run), removalPrice: 0 } } };
  const outs = (s: GameState) => fenceActions(game, s).filter((a) => a.t === "removeCard");
  expect(outs(at).length).toBeGreaterThan(1);
  const after = step(game, at, outs(at)[0]!);
  expect(after.ok && outs(after.state)).toEqual([]);
  expect(linesOf(runParts(game)).filter((l) => l.includes("takes one card a visit out of your deck"))).toHaveLength(1);
});

describe("what Hard adds in Acts 2 and 3", () => {
  it("is a harder push on the page of a thing that has one, by the act where it is met in others too", () => {
    const push = (id: string): string => linesOf(enemyParts(game, id)).find((l) => l.startsWith("In the cage it pushes"))!, plain = (id: string): number => thingDataOf(game, id)!.push;
    expect(push("beast_a2_security")).toContain(`On Hard it pushes with ${plain("beast_a2_security") + HARD_PUSH[1]}.`);
    expect(push("beast_rats")).toContain(`On Hard it pushes with ${plain("beast_rats") + HARD_PUSH[1]} in Act 2.`);
    expect(push(game.content.cases[pieceCaseId({ key: "gorillas" })]!.enemies[0]!.enemy)).not.toContain("On Hard");
  });

  it("is a harder blow on the page of each thing whose moves have one, and of no other", () => {
    const blow = (id: string): string[] => linesOf(enemyParts(game, id)).filter((l) => l.startsWith("On Hard, each of its moves"));
    const says = (id: string): string => /hits (?:up to )?(\d+) harder/.exec(blow(id)[0] ?? "")?.[1] ?? "nothing";
    const gate = hardBlowOf(3, { key: "a3_gate", kind: "boss" }).blow!;
    expect(["one", "two", "chains", "fire"].map((k) => says(`beast_a3_gate_${k}`))).toEqual([gate, ...GATE_WAYS.map((w) => risenBlowOf(w).blow ?? gate)].map(String));
    // Those who come in later too, those only Hard brings and those another calls.
    const met = (id: string) => cases.filter((c) => caseDataOf(game, c.id).oneHand === undefined && [...caseSlots(c).map((e) => e.enemy as string), ...(caseDataOf(game, c.id).calls ?? [])].includes(id));
    for (const e of Object.values(game.content.enemies)) if (met(e.id).length > 0) expect(blow(e.id).length, e.name).toBe(met(e.id).some((c) => sizeIn(game, c.id, e.id)?.asIs !== true && hardBlowIn(game, c, e.id, 1, 3) > 0) ? 1 : 0);
  });

  it("is one more at the door on the page of each room that has him, and all of it on the run's", () => {
    for (const c of cases) expect(describeWaves(game, c).filter((l) => l.startsWith("On Hard")).length > 0, c.name).toBe((c.hardWaves ?? []).length > 0);
    expect(runParts(game).find((p) => p.title === "Hard")!.lines).toEqual(expect.arrayContaining([...hardMore]));
  });
});

it("the page of the dares tells every kind of bet the cards make, and what each pays", () => {
  const bets = new Set(Object.values(game.content.cards).flatMap((c) => (c.type === "junk" ? [] : c.base.effect.flatMap((o) => ("id" in o && o.id === "dare" && "ev" in o ? [String(o.ev)] : [])))));
  const page = terms.terms.find((t) => t.id === T.dare)!.page.join(" ");
  const said: Readonly<Record<string, string>> = { bet: `${dare.paysPerHead} prize money for each thing`, betTight: `on bars to spare pays ${dare.tightPays}`, betClean: `on a calm cage ${dare.cleanPays}`, betEmpty: `on an empty hand ${dare.emptyPays}` };
  expect([...bets].filter((b) => said[b] === undefined || !page.includes(said[b]))).toEqual([]);
});

describe("an SCP is credited", () => {
  it("with its page, a trophy too, and linked on that trophy's own", () => {
    const scps = Object.values(game.content.relics).filter((r) => r.number !== undefined);
    expect(scps.length).toBeGreaterThan(0);
    expect(scps.filter((r) => entries.relics?.[r.id]?.source?.page.endsWith(`/${r.number!.toLowerCase()}`) !== true).map((r) => r.name)).toEqual([]);
  });

  it("with the acts it is met in, and whether in one fight or more", () => {
    const met = new Map<string, Map<number, Set<string>>>();
    for (const p of PIECES.filter((x) => x.kind !== "probe")) {
      const c = game.content.cases[pieceCaseId(p)]!;
      for (const id of [...caseSlots(c), ...(c.hardWaves ?? []).flatMap((w) => w.enemies)].map((e) => e.enemy as string).concat(caseDataOf(game, c.id).calls ?? [])) {
        const page = FROM_THE_WIKI[id]?.page.split("/").at(-1);
        if (page === undefined) continue;
        const acts = met.get(page) ?? new Map<number, Set<string>>();
        met.set(page, acts.set(p.act, (acts.get(p.act) ?? new Set()).add(c.id)));
      }
    }
    const wrong = (story.strings ?? []).flatMap((s) => {
      const said = /(A fight|Fights) of Acts? ([\d, and]+?) (?:is|are) based on it/.exec(s.text), acts = met.get(s.path.split("/").at(-1)!);
      // SCP-3125 is behind the last fight's door, and in no room of its own.
      if (said === null || s.path.endsWith("scp-3125")) return [];
      const fights = [...(acts?.values() ?? [])].reduce((n, x) => n + x.size, 0), is = [fights === 1 ? "A fight" : "Fights", ...[...(acts?.keys() ?? [])].sort()].join();
      return is === [said[1], ...said[2]!.match(/\d/g)!].join() ? [] : [`${s.path}: ${said[0]}, and it is ${is}`];
    });
    expect(wrong).toEqual([]);
  });
});

// 2026-12-28, as asked: these five each say what they do, and what they go with is his to find.
it("nothing says what the five finds go with that leave it unsaid", () => {
  const five = (["sticky_fingers", "top_hat", "newton", "baby_monitor", "oven_mitts"] as const).map(trophyId), { cards, relics } = game.content;
  const names = (self: string): string[] => [...Object.values(cards), ...Object.values(relics)].flatMap((x) => (x.id === self ? [] : [x.name]));
  const said = five.flatMap((id) => [relicText({ game, combat: null }, relics[id]!), ...QUESTIONS[`r:${id}`]!.map((q) => q.a)].flatMap((line) => names(id).flatMap((n) => (line.includes(n) ? [`${relics[id]!.name}: ${line}`] : []))));
  const rows = [...Object.keys(cards).map((id) => `c:${id}` as const), ...Object.keys(relics).map((id) => `r:${id}` as const)].flatMap((to) => entries.goes!(to).map((r) => ({ to, with: r.with })));
  expect(rows.length).toBeGreaterThan(0);
  expect([said, rows.filter((r) => five.some((id) => r.to === `r:${id}` || r.with.includes(`r:${id}`)))]).toEqual([[], []]);
  expect(five.filter((id) => JSON.stringify(hints).includes(relics[id]!.name))).toEqual([]);
});

it("the hints name nobody where a player reads who has not met it", () => {
  const early = [...[...HOW.turn, ...HOW.hard, ...HOW.run].map((s) => `${s.head} ${s.text}`), ...hints.ways.flatMap((w) => w.lines), ...hints.mistakes].join(" ");
  expect(Object.values(game.content.enemies).map((f) => f.name).filter((name) => early.includes(name))).toEqual([]);
});

// The rest of each list is read off the engine as the wiki is built.
describe("the page of a mark or a count lists who makes it", () => {
  const REFS = countRefs(game), COUNT: Readonly<Record<string, string>> = { chills: "creeped", "counts-as-2": "guest", "used-up": "used" };
  const total = (v: unknown): number => (typeof v === "number" ? v : Object.values((v ?? {}) as Record<string, number>).reduce((a, b) => a + b, 0));
  const cageOf = (es: EncSim): CageState => es.enc.mech![CAGE] as unknown as CageState;
  /** How much of it a fight holds. Hype and the turn's Loud are counted only with a card in the hand that reads them, so they are read off the cage. */
  function holds(es: EncSim, term: string): number {
    if (term === "block") return es.enc.player.block;
    if (term === "hype" || term === "loud") return term === "hype" ? cageOf(es).hype : cageOf(es).noise;
    const ref = REFS.find((r) => r.key === `cage.${COUNT[term] ?? term}`);
    if (ref === undefined) throw new Error(`no count for ${term}`);
    return total(ref.def.read(es, mechState(es, ref.module) as never));
  }
  /** A fight, the most of each it held in its last step (what a turn's end gives may be gone by the next turn), and how many are in the cage and shut in. */
  type At = { readonly s: GameState; readonly most: readonly number[]; readonly who: string };
  function at(s: GameState, terms: readonly string[], most: readonly number[] = []): At | null {
    if (s.screen.screen !== "encounter") return null;
    const es = read(s, game), { inCage, cells } = cageOf(es);
    return { s, most: terms.map((term, i) => Math.max(most[i] ?? 0, holds(es, term))), who: `${inCage.length} ${cells.length}` };
  }
  function stepped(from: At | null, key: ActionKey, terms: readonly string[]): At | null {
    const l = from === null ? null : legalAction(game, from.s, key);
    let most: readonly number[] = [];
    const r = l === null ? null : step(game, from!.s, l.action, { events: false, betweenTurns: (es) => void (most = terms.map((term) => holds(es, term))) });
    return r?.ok === true ? at(r.state, terms, most) : null;
  }

  it("each card and trophy it names as making it later, or only sometimes, does in some fight", { timeout: 300_000 }, () => {
    const r = rand(8), rooms = cases.filter((c) => c.enemies.length > 1), left = new Map<string, { readonly card: string | null; readonly terms: Set<string> }>();
    for (const { ref, term } of reading.unseen!) (left.get(ref.id) ?? left.set(ref.id, { card: ref.kind === "card" ? ref.id : null, terms: new Set() }).get(ref.id)!).terms.add(term);
    const any = (s: GameState): ActionKey => {
      const legal = legalActions(game, s), plays = legal.filter((l) => l.action.t !== "endTurn"), from = plays.length > 0 && r.below(6) > 0 ? plays : legal;
      return from[r.below(from.length)]!.key;
    };
    for (let n = 1; n <= 600 && left.size > 0; n++)
      for (const [id, { card, terms: open }] of left) {
        // Bury the Tape makes the count of used-up cards only by what it takes back being used up again.
        const room = rooms[r.below(rooms.length)]!, terms = [...open], others = open.has("used-up") ? KIND_KEYS.filter((k: KindKey) => (KINDS[k] as Kind).usedUp === true) : KIND_KEYS;
        const deck = [...(card === null ? [] : [card, card, card]), ...Array.from({ length: 9 }, () => kindId(others[r.below(others.length)]!))].map((k) => ({ card: k as never, upgraded: false, tier: r.below(2) }));
        const start = (relics: readonly string[]): GameState => encounterState(game, { caseId: room.id, difficulty: "regular", soured: false, deck, relics: relics as never, flags: [], hp: 70, act: room.act }, n);
        // Two fights played alike, but that in one of them the card was played or the trophy is held.
        let without = at(start([]), terms), mine = card === null ? at(start([id]), terms) : null;
        for (let i = 0; i < 24 && without !== null && open.size > 0; i++) {
          const { s } = without, play = mine !== null || card === null ? undefined : legalActions(game, s).find((l) => l.action.t === "play" && s.run.deck[l.action.card]!.card === card)?.key;
          if (play !== undefined && r.below(2) === 0) {
            mine = stepped(without, play, terms);
            while (mine?.s.screen.screen === "encounter" && mine.s.screen.enc.pending !== null) mine = stepped(mine, any(mine.s), terms);
          } else {
            const key = any(s);
            [mine, without] = [stepped(mine, key, terms), stepped(without, key, terms)];
          }
          if (mine === null || without === null) continue;
          // Once another is in the cage or shut in than without the trophy, whatever else is not the same is none of its making.
          if (card === null && mine.who !== without.who) break;
          for (const [k, term] of terms.entries()) if (mine.most[k]! > without.most[k]!) open.delete(term);
        }
        if (open.size === 0) left.delete(id);
      }
    expect([...left].map(([id, x]) => `${id} makes ${[...x.terms]}`)).toEqual([]);
  });
});
