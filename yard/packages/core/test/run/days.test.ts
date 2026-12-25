// The days of a run without a map, and what the first game's rules say of them that no example of its wiki plays: 125, 145, 158, 187 to 191
// (KEPT.md, bugs 13, 14, 29 and 30).

import { describe, expect, it } from "vitest";
import type { ActDef, BoardView, CaseDef, CaseId, FindDef, Game, GameState, KitPiece, LeadId } from "../../src/index.ts";
import { cardId, cloneState, createCard, createLog, encSim, observe, rngKeys, rollCardOffer, runEffect } from "../../src/index.ts";
import { finishEndedEncounters } from "../../src/engine/step.ts";
import { partsOf } from "../../src/parts.ts";
import { endDay } from "../../src/run/days.ts";
import { effectiveCase, enemyMaxHp } from "../../src/run/difficulty.ts";
import { playCase } from "../../src/run/leads.ts";
import { noir } from "../../../content-noir/src/index.ts";
import { changed, keys, press, start } from "../play.ts";

const game = noir as unknown as Game;
const SEEDS = Array.from({ length: 30 }, (_, i) => i + 1);
const act = (n: number): ActDef => game.content.acts[n - 1]!;
const of = (state: GameState) => ({ game, state, log: createLog(false) });
const after = (s: GameState, does: (sim: ReturnType<typeof of>) => void): GameState => {
  const sim = of(cloneState(s));
  does(sim);
  return sim.state;
};
const won = (s: GameState): GameState => after(s, (sim) => {
  if (sim.state.screen.screen === "encounter") sim.state.screen.enc.outcome = "victory";
  finishEndedEncounters(sim);
});
/** On to the next page of leads: every fight won, everything offered left. */
function home(s: GameState): GameState {
  for (let i = 0; i < 60 && s.screen.screen !== "board" && s.screen.screen !== "over"; i++) s = s.screen.screen === "encounter" ? won(s) : press(game, s, keys(game, s).at(-1)!).s;
  return s;
}
const board = (s: GameState): BoardView => observe(game, s).screen as BoardView;
const at = (n: number, act: 1 | 2 | 3, day: number, change: (run: GameState["run"]) => void = () => {}, difficulty: "regular" | "hard" = "regular"): GameState =>
  changed(home(start(game, n, difficulty)), (s) => (Object.assign(s.run, { act, day, leads: [] }), change(s.run)));
const toDay = (s: GameState): GameState => after(s, endDay);

// 2026-12-22: on Hard the last three days were all spoken for, and a day off was still shown as left.
it.each(["regular", "hard"] as const)("a day off that is shown as left can be taken, on every day of an act (%s)", (difficulty) => {
  const due = [act(1).midpoint, act(1).elites[0]!];
  for (const n of SEEDS.slice(0, 3))
    for (let s = home(start(game, n, difficulty)); s.screen.screen === "board" && s.run.act === 1; ) {
      const shown = board(s).offDutyUsable;
      const ways = keys(game, s).filter((k) => !k.startsWith("offDuty") || k === "offDuty:rest").map((k) => ({ k, rests: k === "offDuty:rest" ? 1 : 0, then: home(press(game, s, k).s) }));
      const left = ways.map(({ rests, then }) => rests + (then.screen.screen === "board" && then.run.act === 1 ? board(then).offDutyUsable : 0));
      expect(Math.max(...left), `seed ${n}, day ${s.run.day}`).toBe(shown);
      // What has to be followed is left as long as it can be, and every other run takes no day off before it must.
      const other = ways.filter(({ k, rests }) => !due.some((l) => k.includes(l)) && (n % 2 === 0 || rests === 0)), from = other.length > 0 ? other : ways;
      s = from[(n + s.run.day) % from.length]!.then;
    }
});

// 2026-12-04, ruling 22: "Days off are earned, not taken up front." And a lead pays a card or a keepsake where it says so and nowhere
// else: one gone sour pays no card (rule 118).
it("no day off comes before an act's first lead, and a lead pays the card and the keepsakes it says, gone sour too", () => {
  const met = new Set<string>();
  for (const n of SEEDS.slice(0, 8)) {
    const s = home(start(game, n)), rests = (x: GameState) => keys(game, x).some((k) => k.startsWith("offDuty"));
    expect([rests(s), board(s).offDutyLeft > 0], `seed ${n}`).toEqual([false, true]);
    for (const soured of [false, true])
      for (const lead of [...act(1).pool, ...act(1).elites].filter((l) => game.content.leads[l]!.target.kind === "case")) {
        const on = changed(s, (x) => void (x.run.leads = [{ lead, lastDay: 9, soured }])), [pays] = board(on).leads[0]!.pays;
        if (pays!.says !== undefined) continue; // it pays by how it ends
        const { screen } = won(press(game, on, `follow:${lead}`).s), got = screen.screen === "reward" ? [...screen.queue, ...screen.later] : [];
        expect(["eliteRelic", "card"].map((what) => got.some((c) => c.choice === what)), `${lead} ${soured}`).toEqual([pays!.relic, pays!.card || pays!.takes.length > 0]);
        met.add(`${pays!.relic} ${pays!.card}`);
      }
  }
  expect(met.size).toBeGreaterThan(2);
});

// 2026-12-11: one driver came on two days of an act with the same words, one that had gone cold came as the new lead of the same
// morning, and whoever walked the street met him too.
it("a lead that tells one event does not come again while others are left", () => {
  const street = act(3).street.filter((l) => game.content.leads[l] !== undefined);
  const caseOf = (l: LeadId): CaseDef => { const { target } = game.content.leads[l]!; return game.content.cases[target.kind === "case" ? target.case : target.routes[0].case]!; };
  const once = street.filter((l) => caseOf(l).once === true);
  expect(once.length).toBeGreaterThan(1);
  const came = (told: readonly LeadId[], cold: readonly LeadId[] = []): Set<LeadId> => new Set(SEEDS.flatMap((n) => toDay(at(n, 3, 6, (run) => Object.assign(run, { closed: told.map((l) => caseOf(l).id), offered: [...act(3).pool, ...act(3).elites, act(3).midpoint, ...cold] }))).run.leads.map((l) => l.lead)));
  expect([...came([once[0]!]), ...came([], [once[0]!])]).not.toContain(once[0]);
  const met = new Set(SEEDS.map((n) => {
    let s = at(n, 3, 6, (run) => Object.assign(run, { offDutyLeft: 0, closed: [caseOf(once[0]!).id] }));
    // Who calls at the door is answered first.
    for (let i = 0; i < 5 && !keys(game, s).includes("walkBeat"); i++) s = press(game, s, keys(game, s).at(-1)!).s;
    return (press(game, s, "walkBeat").s.screen as { enc: { caseId: CaseId } }).enc.caseId;
  }));
  expect([met.has(caseOf(once[0]!).id), met.size > 1]).toEqual([false, true]);
  expect(came([]).size).toBeGreaterThan(1);
  expect(came(once).size).toBeGreaterThan(0);
});

describe("a hot tip (rule 187)", () => {
  const tip = [{ op: "tip" }] as const;
  const ctx = { source: { src: "case" }, target: null, subject: null, paired: false } as const;
  const fills = (s: GameState): GameState => after(s, (sim) => runEffect(encSim(sim), tip, ctx, null));
  const fight = (offered: readonly LeadId[]): GameState => after(at(3, 1, 5, (run) => Object.assign(run, { offered: [...offered] })), (sim) => playCase(sim, act(1).coldOpens[0]!, false));
  const says = (s: GameState) => partsOf({ es: encSim(of(cloneState(s))), ctx, how: null, now: null }, tip);

  it("brings a hard lead the next day, for that day", () => {
    const next = home(won(fills(fight([])))), [lead] = next.run.leads.filter((l) => l.tip === true);
    expect([act(1).elites.includes(lead!.lead), lead!.lastDay, next.run.day]).toEqual([true, 6, 6]);
    expect(toDay(next).run.leads.map((l) => l.lead)).not.toContain(lead!.lead);
  });
  // 2026-12-09: a tip that took the act's last one said "15 gold." while he came the next day.
  it("says so until the case closes, and pays 15 gold where none is left to bring", () => {
    const all = act(1).elites, one = fight(all.slice(1)), none = fight(all);
    expect([says(one), says(fills(one))]).toEqual([[{ part: "tip", gold: null }], [{ part: "tip", gold: null }]]);
    expect([says(none), fills(none).run.gold - none.run.gold]).toEqual([[{ part: "tip", gold: 15 }], 15]);
  });
});

describe("the kit (rules 189 to 191)", () => {
  const finds = Object.values(game.content.cases).filter((c) => c.act === 3 && c.find !== undefined);
  const plain = finds.filter((c) => c.tier !== "elite" && c.find!.kind !== "book"), kinds = ["bell", "candle", "chant", "chalk"] as const;
  const piece = (kind: FindDef["kind"]): KitPiece => ({ ...plain.find((c) => c.find!.kind === kind)!.find!, from: "carried", elite: false });
  const closes = (kit: readonly KitPiece[], kase: CaseDef): GameState => won(after(at(3, 3, 5, (run) => Object.assign(run, { kit: [...kit], gold: 0 })), (sim) => playCase(sim, kase.id, false)));
  const held = (s: GameState) => s.run.kit!.map((p) => p.kind);

  it("takes what a case holds where it has none of the kind, and is paid 15 gold for a second", () => {
    for (const kase of plain) {
      const other = kinds.find((k) => k !== kase.find!.kind)!, has = closes([piece(kase.find!.kind)], kase), takes = closes([piece(other)], kase);
      expect([held(takes), held(has), has.run.gold - takes.run.gold], kase.name).toEqual([[other, kase.find!.kind], [kase.find!.kind], 15]);
    }
  });
  it("holds three and the book, and asks which of four stays behind", () => {
    for (const kase of plain.slice(0, 3)) {
      const three = kinds.filter((k) => k !== kase.find!.kind), s = closes(three.map(piece), kase);
      expect(keys(game, s)).toEqual([...three, kase.find!.kind].map((k) => `leavePiece:${k}`));
      expect(held(press(game, s, `leavePiece:${three[1]}`).s)).toEqual([three[0], three[2], kase.find!.kind]);
    }
    const book = finds.find((c) => c.find!.kind === "book")!;
    expect(held(closes(kinds.slice(0, 3).map(piece), book))).toEqual([...kinds.slice(0, 3), "book"]);
  });
  it("gives the piece of its kind for a hard case's", () => {
    const elites = finds.filter((c) => c.tier === "elite");
    expect(elites.length).toBeGreaterThan(0);
    for (const kase of elites) expect(closes([piece(kase.find!.kind)], kase).run.kit).toEqual([{ ...kase.find, from: kase.id, elite: true }]);
  });
  it("starts with the chalk a step of the first act left on her", () => {
    const { when } = act(3).carried![0]!, flag = (when[0] as { flag: string }).flag;
    const into = (flags: string[]) => toNextAct(at(3, 2, 12, (run) => Object.assign(run, { flags })));
    expect([into([]).run.kit, into([flag]).run.kit!.map((p) => [p.kind, p.from])]).toEqual([[], [["chalk", "carried"]]]);
  });
});

/** The act's boss beaten, and on to the act after. */
function toNextAct(s: GameState): GameState {
  const { act: was } = s.run;
  s = after(s, (sim) => playCase(sim, act(was).boss.fallback, false));
  for (let i = 0; i < 40 && s.run.act === was; i++) s = s.screen.screen === "encounter" ? won(s) : press(game, s, keys(game, s).at(-1)!).s;
  return s;
}

it("rule 145: a card that is there for an act stays through its boss's gifts and is gone as the next starts", () => {
  const palm = cardId("chalked_palm"), has = (s: GameState) => Object.values(s.run.deck).some((c) => c.card === palm);
  const s = changed(at(3, 1, 12), (x) => void createCard(x.run, palm, 0, "act", "start"));
  const gifts = won(after(s, (sim) => playCase(sim, act(1).boss.fallback, false)));
  expect([gifts.screen.screen, has(gifts), has(toNextAct(s))]).toEqual(["reward", true, false]);
});

it("rule 158: a lead that would sour on the boss's day is gone instead, and says so", () => {
  const lead = Object.values(game.content.leads).find((l) => l.act === 1 && l.cold.cold === "sour")!.id;
  const s = (day: number, lastDay: number) => at(3, 1, day, (run) => void (run.leads = [{ lead, lastDay, soured: false }]));
  expect([board(s(9, 9)), board(s(11, 11))].map((b) => b.leads[0]!.goesCold.cold)).toEqual(["sours", "vanishes"]);
  expect([toDay(s(9, 9)), toDay(s(11, 11))].map((x) => x.run.leads.filter((l) => l.lead === lead).map((l) => l.soured))).toEqual([[true], []]);
});

it("rule 125: cards come raised from the second act on, more of them in the third, and no rare one does", () => {
  const { run } = at(3, 1, 5), raised = [1, 2, 3].map((n) => Array.from({ length: 300 }, (_, i) => rollCardOffer(game, { ...run, act: n as 1 }, rngKeys.offer(`x${i}` as never), "elite")).flat());
  const share = raised.map((all) => all.filter((o) => o.tier > 0).length / all.length);
  expect([share[0], share[1]! > 0.1, share[2]! > share[1]! + 0.1]).toEqual([0, true, true]);
  expect(raised.flat().filter((o) => o.tier > 0 && game.content.cards[o.card]!.rarity === "rare")).toEqual([]);
});

describe("Hard", () => {
  // 2026-12-10: a fight won by clearing the room got a step that was not there, and threw as it began.
  it("leaves a fight without a step as it is, in every act and gone sour too", () => {
    const some = Object.values(game.content.cases)[0]!, bare = { ...some, id: "bare" as CaseId, beats: [] } as unknown as CaseDef;
    const g = { ...game, content: { ...game.content, cases: { ...game.content.cases, bare } } } as Game, { run } = start(game, 1, "hard");
    for (const n of [1, 2, 3] as const) for (const soured of [false, true]) expect(effectiveCase(g, { ...run, act: n }, bare.id, soured).beats).toEqual([]);
  });
  // 2026-12-23: a game cut the health of a hard fight of three ordinary foes twice, and nothing changed.
  it("reaches the ordinary foes of a hard fight where its game says everybody", () => {
    const foe = Object.values(game.content.enemies).find((e) => e.role === "minion")!, { run } = start(game, 1);
    const hp = (more: object) => enemyMaxHp(game, run, { ...foe, hp: 100 }, { tier: "elite", beats: [], grows: { days: [1, 1], healthBps: [8000, 8000], ...more } });
    expect([hp({}), hp({ everybody: true })]).toEqual([100, 80]);
  });
});
