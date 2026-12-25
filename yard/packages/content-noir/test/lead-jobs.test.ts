// The kinds of lead (fights.md 7): what a stamp on the board says of the pay is what the case pays, and whoever it brings into a
// place keeps to the place's own rules. Played through the real `step` from the board.

import { describe, expect, it } from "vitest";
import type { ActNo, GameState, JobId } from "@yard/core";
import { SCHEMA, contentHash, createLog, encSim, enemyDef, initialRun, leadId, nobodyCalls, observe, progressSteps, seed, touchable } from "@yard/core";
import { CASH_UP_FRONT, NEIGHBOR, OLD_FILE, QUIET_JOB, RUSH_JOB, noir } from "../src/index.ts";
import { packs } from "../src/acts.ts";
import { act, edit, enc, end, see as seeOf, setHand } from "./verify/helpers.ts";

/** A board with this one lead on it, come as `id` so many days ago; two cards of the deck close the fight between them. */
function board(id: JobId, { waited = 0, lead = "a1_the_ice_house", act: no = 1 }: { waited?: number; lead?: string; act?: ActNo } = {}): GameState {
  const run = initialRun(noir, { seed: seed(4), difficulty: "regular", forced: {}, flags: [] });
  Object.assign(run, { act: no, day: 9, hp: 40, leads: [{ lead: leadId(lead), lastDay: 11, soured: false, job: { id, since: 9 - waited } }] });
  nobodyCalls(noir, run);
  const s: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
  return as(as(s, 1, "case_file"), 2, "spit_on_your_hands");
}
/** This card of the deck is another. */
const as = (s: GameState, uid: number, card: string): GameState => edit(s, (c) => { c.run.deck[uid as never] = { ...c.run.deck[uid as never]!, card: card as never }; });
const follow = (s: GameState): GameState => act(noir, s, { t: "follow", lead: s.run.leads[0]!.lead, route: null }).state;
const healed = (s: GameState): GameState => edit(s, (c) => { c.run.hp = c.run.maxHp; });
const see = (s: GameState) => seeOf(s, noir);
const hitters = (s: GameState): readonly number[] => see(s).incoming.bySource.flatMap((x) => (x.actor === null || x.total === 0 ? [] : [x.actor]));
const reached = (s: GameState): readonly number[] => touchable(encSim({ game: noir, state: s, log: createLog(false) })).map((e) => e.uid);

describe("what a kind of lead says it pays", () => {
  /** The fight closed by its steps on this turn, so many of them beaten before that: the gold and the cards it paid. */
  const closed = (s: GameState, down = 0, turn = 1): readonly [number, number] => {
    const after = end(noir, edit(setHand(s, [1, 2]), (c) => {
      const e = enc(c) as unknown as { turn: number; enemies: { enemy: never; cast: null }[]; defeated: unknown[] };
      e.turn = turn;
      for (const x of e.enemies.splice(0, down)) e.defeated.push({ enemy: x.enemy, cast: x.cast });
      for (const st of progressSteps(enc(c).progress)) for (const g of st.def.goals) if (g.goal === "symbols") st.placed = g.count - 1;
    }), [1, 2]);
    expect(after.run.lastEncounter?.way).toBe("cracked");
    const { screen } = after;
    return [after.run.gold - s.run.gold, screen.screen === "reward" && screen.queue[0]?.choice === "card" ? (screen.queue[0].picks ?? 1) : 0];
  };
  const dollars = (s: GameState): number[] => { const v = observe(noir, s).screen; return v.view === "board" ? (v.leads[0]!.reward ?? "").match(/\d+/g)!.map(Number) : []; };

  it("Cash Up Front is paid as you take it and not again; an Old File pays more for every day it has waited", () => {
    const cash = board(CASH_UP_FRONT), [least, most] = dollars(cash), taken = follow(cash), paid = taken.run.gold - cash.run.gold;
    expect([paid >= least!, paid <= most!, closed(taken)]).toEqual([true, true, [0, 0]]);
    const [today, later] = [board(OLD_FILE), board(OLD_FILE, { waited: 3 })];
    for (const s of [today, later]) expect(closed(follow(s))).toEqual([dollars(s)[0], 1]);
    expect(dollars(later)[0]).toBeGreaterThan(dollars(today)[0]!);
  });

  it("a Quiet Job pays only with nobody beaten down, and a Rush Job its cards only while it is early", () => {
    const quiet = follow(board(QUIET_JOB)), rush = follow(board(RUSH_JOB));
    expect(closed(quiet, 1)).toEqual([0, 0]);
    expect([closed(quiet)[0] > 0, closed(quiet)[1]]).toEqual([true, 2]);
    expect([closed(rush, 0, 1)[1], closed(rush, 0, 9)[1]]).toEqual([2, 0]);
  });
});

describe("whoever a kind of lead brings keeps to the rules of the place", () => {
  // The lead's player, 2026-12-22: one goon knocked out closed the fire, and Lottie's door was never opened.
  it("a man in the fire on Tar Street closes nothing by his fall: Lottie is still in there", () => {
    const s = edit(as(setHand(follow(board(NEIGHBOR, { lead: "a1_7_tar_street" })), [1]), 1, "jab"), (c) => { enc(c).enemies[0]!.hp = 1; });
    const after = act(noir, s, { t: "play", card: 1 as never, target: enc(s).enemies[0]!.uid }).state;
    expect([enc(after).enemies.length, enc(after).outcome]).toEqual([0, null]);
  });

  // Regression (2026-12-24, a player's question proved on the page): Five on the Stairs says "Only the front man can be hit,
  // and only he hits", and the man more of Cash Up Front hit from the back of the line, where no card could be aimed at him.
  it("nobody hits you whom no card can reach, in any case, whatever its lead came as; only in the light's own dark do they", () => {
    let hits = 0;
    for (const p of packs) for (const [id, kinds] of Object.entries(p.jobs ?? {})) for (const k of kinds) {
      const kind = noir.content.jobs!.kinds[k]!, lead = Object.values(noir.content.leads).find((l) => l.target.kind === "case" && l.target.case === id);
      if ((kind.more === undefined && kind.waits === undefined) || id === "the_breakwater_light" || lead === undefined) continue;
      let s = follow(board(k, { waited: 4, lead: lead.id, act: p.act.act }));
      for (let t = 1; t < 6 && s.screen.screen === "encounter"; t++) {
        const out = hitters(s).filter((uid) => !reached(s).includes(uid) && enemyDef(noir.content, enc(s).enemies.find((e) => e.uid === uid)!.enemy).untouchable !== true);
        expect(out, `${id} as ${k}, turn ${t}`).toEqual([]);
        hits += hitters(s).length;
        s = end(noir, healed(s));
      }
    }
    expect(hits).toBeGreaterThan(50);
  });

  it("on the stairs he waits until he is in front, and then he hits and can be hit", () => {
    let s = follow(board(CASH_UP_FRONT, { lead: "a1_five_on_the_stairs" }));
    const goon = enc(s).enemies.find((e) => e.enemy === "goon")!.uid;
    for (let t = 2; t <= 4; t++) { s = end(noir, healed(s)); expect([hitters(s).includes(goon), reached(s).includes(goon)]).toEqual([false, false]); }
    // The man before him falls, and he is in front at once.
    const line = enc(s).enemies;
    const two = as(edit(setHand(s, [1]), (c) => { (enc(c) as { enemies: unknown[] }).enemies = structuredClone([line[0]!, line.at(-1)!]); enc(c).enemies[0]!.hp = 1; }), 1, "jab");
    const front = act(noir, two, { t: "play", card: 1 as never, target: line[0]!.uid }).state;
    expect([hitters(front), reached(front)]).toEqual([[goon], [goon]]);
    // Regression (2026-12-24): with the man before him bleeding out as he comes to swing, the goon's move is rolled only then,
    // and the page said one of them with its numbers.
    const { incoming } = see(edit(two, (c) => { enc(c).enemies[0]!.statuses = { ...enc(c).enemies[0]!.statuses, bleeding: 3 }; }));
    expect([incoming.total, incoming.unknown]).toEqual([0, [{ why: "foundOut" }]]);
  });
});
