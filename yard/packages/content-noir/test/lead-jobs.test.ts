// The kinds of lead (fights.md 7): what each stamp pays, risks and changes, played through the real `step` from the board.

import { describe, expect, it } from "vitest";
import type { ActNo, GameState, JobId } from "@yard/core";
import { SCHEMA, cardUid, caseId, contentHash, createLog, enemyDef, encSim, endTurnPlan, initialRun, leadId, legalActions, newRun, nobodyCalls, observe, progressSteps, publicSample, seed, spendAction, spendPayload, startEncounter, step, touchable } from "@yard/core";
import { CASH_UP_FRONT, ERRAND, EVIDENCE, LESSON, NEIGHBOR, OLD_FILE, QUIET_JOB, RUSH_JOB, noir } from "../src/index.ts";
import { packs } from "../src/acts.ts";
import { act, edit, enc, end, play, scryKeepAll, setHand } from "./verify/helpers.ts";

/** Day `day`'s board with one lead on it, come as `id` so many days ago; two cards of the deck close the fight between them. */
function board(id: JobId, more: { waited?: number; inKind?: number; day?: number; act?: 1 | 2 | 3; lead?: string } = {}): GameState {
  const run = initialRun(noir, { seed: seed(4), difficulty: "regular", forced: {}, flags: [] });
  run.day = more.day ?? 6;
  run.deck[1 as never] = { ...run.deck[1 as never]!, card: "case_file" as never };
  run.deck[2 as never] = { ...run.deck[2 as never]!, card: "spit_on_your_hands" as never };
  run.hp = 40;
  run.leads = [{ lead: leadId(more.lead ?? "a1_the_ice_house"), lastDay: 11, soured: false, job: { id, since: run.day - (more.waited ?? 0), ...(more.inKind === undefined ? {} : { inKind: more.inKind }) } }];
  return { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
}
const shown = (s: GameState) => {
  const o = observe(noir, s);
  if (o.screen.view !== "board") throw new Error("not the board");
  return o.screen.leads[0]!;
};
const follow = (s: GameState): GameState => act(noir, s, { t: "follow", lead: s.run.leads[0]!.lead, route: null }).state;
/** The fight closed by its steps this turn, whoever is standing still standing; `down` of them beaten before that. */
const closed = (s: GameState, down = 0, turn = 1): GameState => {
  const ready = edit(setHand(s, [1, 2]), (c) => {
    const e = enc(c) as unknown as { turn: number; enemies: { enemy: never; cast: null }[]; defeated: unknown[] };
    e.turn = turn;
    for (const x of e.enemies.splice(0, down)) e.defeated.push({ enemy: x.enemy, cast: x.cast });
    for (const st of progressSteps(enc(c).progress)) for (const g of st.def.goals) if (g.goal === "symbols") st.placed = g.count - 1;
  });
  const after = end(noir, ready, [1, 2]);
  expect(after.run.lastEncounter?.way).toBe("cracked");
  return after;
};
const cardsOffered = (s: GameState): number => (s.screen.screen === "reward" && s.screen.queue[0]?.choice === "card" ? (s.screen.queue[0].picks ?? 1) : 0);

describe("the kinds of lead", () => {
  it("are listed only for ordinary cases that are there and have no pay of their own", () => {
    for (const p of packs) for (const [id, kinds] of Object.entries(p.jobs ?? {})) {
      const c = noir.content.cases[id as never] as (typeof noir.content.cases)[never] | undefined;
      expect(c, id).toMatchObject({ act: p.act.act, tier: "normal" });
      expect(c!.pays, id).toBeUndefined();
      for (const k of kinds) expect(noir.content.jobs!.kinds[k], `${id} ${k}`).toBeDefined();
    }
  });

  it("the people a kind brings can be drawn and met in every case it is listed for", () => {
    let met = 0;
    for (const p of packs) for (const [id, kinds] of Object.entries(p.jobs ?? {})) for (const k of kinds) {
      if (noir.content.jobs!.kinds[k]!.more === undefined && noir.content.jobs!.kinds[k]!.waits === undefined) continue;
      const lead = Object.values(noir.content.leads).find((l) => l.target.kind === "case" && l.target.case === id);
      if (lead === undefined) continue;
      const here = board(k, { waited: 4, day: 9, lead: lead.id });
      here.run.act = p.act.act;
      nobodyCalls(noir, here.run);
      let s = follow(here);
      met++;
      for (let t = 0; t < 5 && s.screen.screen === "encounter"; t++) {
        expect(observe(noir, s).screen.view, `${id} as ${k}`).toBe("encounter");
        s = end(noir, edit(s, (c) => { c.run.hp = c.run.maxHp; }), []);
      }
    }
    expect(met).toBeGreaterThan(20);
  });

  it("the board never shows two of a kind, but for the hard cases' own", () => {
    const seen = new Set<string>();
    for (let n = 1; n <= 12; n++) {
      let s = newRun(noir, { seed: seed(n), difficulty: "hard" });
      for (let i = 0; i < 1500 && s.screen.screen !== "over"; i++) {
        if (s.screen.screen === "board") {
          const kinds = s.run.leads.flatMap((l) => (l.job === undefined ? [] : [l.job.id]));
          expect(new Set(kinds).size, `seed ${n}, act ${s.run.act}, day ${s.run.day}: ${kinds.join(", ")}`).toBe(kinds.length);
          for (const k of kinds) seen.add(k);
          s = edit(s, (c) => { c.run.hp = c.run.maxHp; });
        }
        const legal = legalActions(noir, s);
        const r = step(noir, s, legal[(i * 31 + n * 7) % legal.length]!.action);
        if (!r.ok) throw new Error("refused");
        s = r.state;
      }
    }
    // Several came, so two of a kind could have.
    expect(seen.size).toBeGreaterThan(2);
  });

  // The lead's player, 2026-12-22: one goon knocked out closed the fire, and Lottie's door was never opened.
  it("a man in the fire on Tar Street closes nothing by his fall: Lottie is still in there", () => {
    const fire = follow(board(NEIGHBOR, { lead: "a1_7_tar_street" }));
    const s = edit(setHand(fire, [1]), (c) => { c.run.deck[1 as never] = { ...c.run.deck[1 as never]!, card: "jab" as never }; enc(c).enemies[0]!.hp = 1; });
    const after = act(noir, s, { t: "play", card: 1 as never, target: enc(s).enemies[0]!.uid }).state;
    expect([after.screen.screen, enc(after).enemies.length, enc(after).outcome]).toEqual(["encounter", 0, null]);
  });

  it("Cash Up Front is paid as you take it, brings one more man, and pays nothing at the end", () => {
    const s = board(CASH_UP_FRONT);
    expect(shown(s).reward).toBe("$26 to $38 as you take it");
    const plain = follow(board(LESSON));
    const f = follow(s);
    const paid = f.run.gold - s.run.gold;
    expect(paid).toBeGreaterThanOrEqual(26);
    expect(paid).toBeLessThanOrEqual(38);
    // He comes in with the last of them, or stands beside the first where nobody comes later.
    const people = (x: GameState): number => {
      let s = edit(x, (c) => { c.run.hp = 900; });
      for (let t = 0; t < 6; t++) s = end(noir, s, []);
      return enc(s).arrived.length;
    };
    expect(people(f)).toBe(people(plain) + 1);
    const after = closed(f);
    expect([after.run.gold, cardsOffered(after)]).toEqual([f.run.gold, 0]);
  });

  it("a Quiet Job pays twice over and two cards with nobody beaten down, and nothing with anybody", () => {
    const f = follow(board(QUIET_JOB));
    const quiet = closed(f);
    expect(quiet.run.gold - f.run.gold).toBeGreaterThanOrEqual(24);
    expect(cardsOffered(quiet)).toBe(2);
    const loud = closed(f, 1);
    expect([loud.run.gold - f.run.gold, cardsOffered(loud)]).toEqual([0, 0]);
  });

  it("a Rush Job pays two cards by turn 3, and 10 gold later", () => {
    const f = follow(board(RUSH_JOB));
    expect(cardsOffered(closed(f, 0, 3))).toBe(2);
    const late = closed(f, 0, 4);
    expect([late.run.gold - f.run.gold, cardsOffered(late)]).toEqual([10, 0]);
  });

  it("a Neighbor pays in kind: a night's Rest, a card made better, 4 max health", () => {
    const rest = follow(board(NEIGHBOR, { inKind: 0 }));
    expect(closed(rest).run.hp - rest.run.hp).toBeGreaterThan(15);
    expect(closed(follow(board(NEIGHBOR, { inKind: 1 }))).screen.screen).toBe("study");
    const dinner = follow(board(NEIGHBOR, { inKind: 2 }));
    expect(closed(dinner).run.maxHp - dinner.run.maxHp).toBe(4);
  });

  it("Evidence turns up the exhibit its lead names", () => {
    const s = board(EVIDENCE, { inKind: 1 });
    expect(shown(s).reward).toBe("$5 to $10 and a map of the chalked doors");
    expect(closed(follow(s)).run.flags).toContain("tuesdays_map");
  });

  it("a Crook's Errand puts one of his men beside the act's boss", () => {
    const s = board(ERRAND);
    expect(shown(s).job?.says).toBe("A Mugger of his stands beside this act's boss.");
    const after = edit(closed(follow(s)), (c) => { c.screen = { screen: "board" }; });
    startEncounter({ game: noir, state: after, log: createLog(false) }, { caseId: caseId("captain_royce"), soured: false, street: null });
    const fight = after;
    expect(enc(fight).tier).toBe("boss");
    expect(enc(fight).enemies.map((e) => e.enemy)).toContain("mugger");
  });

  it("an Old File pays 10 gold more for each day it has waited, and brings one more man every second day", () => {
    const [today, later] = [board(OLD_FILE), board(OLD_FILE, { waited: 3 })];
    expect([shown(today).reward, shown(later).reward]).toEqual(["$10 and a card", "$40 and a card"]);
    expect([shown(today).job?.more, shown(later).job?.more]).toEqual([0, 1]);
    const f = follow(later);
    expect(closed(f).run.gold - f.run.gold).toBe(40);
  });

  // Regression (2026-12-24, a first player's day in Tar Street: "won, no word of the card that got better"): of the cards
  // that closed it together, the one with the highest number in the deck was made better, not the one put in last.
  it("A Lesson makes the card better that was put in last, and the turn's plan says which before it ends", () => {
    const ready = edit(setHand(follow(board(LESSON)), [1, 2]), (c) => {
      for (const st of progressSteps(enc(c).progress)) for (const g of st.def.goals) if (g.goal === "symbols") st.placed = g.count - 1;
    });
    for (const [put, last] of [[[1, 2], 2], [[2, 1], 1]] as const) {
      const cards = put.map((n) => cardUid(n));
      const payload = spendPayload(cards, false, {}, true);
      expect(endTurnPlan(noir, publicSample(noir, ready, seed(7)), payload)!.betters, `${put}`).toBe(last);
      const after = act(noir, ready, spendAction(cards, false, {}, true)).state;
      expect([1, 2].map((n) => after.run.deck[n as never]!.tier - ready.run.deck[n as never]!.tier), `${put}`).toEqual([1, 2].map((n) => (n === last ? 1 : 0)));
    }
  });

  it("A Lesson passes over a card that has no better", () => {
    const ready = edit(setHand(follow(board(LESSON)), [1, 2]), (c) => {
      c.run.deck[2 as never] = { ...c.run.deck[2 as never]!, tier: 1 };
      for (const st of progressSteps(enc(c).progress)) for (const g of st.def.goals) if (g.goal === "symbols") st.placed = g.count - 1;
    });
    const after = act(noir, ready, spendAction([cardUid(1), cardUid(2)], false, {}, true)).state;
    expect([1, 2].map((n) => after.run.deck[n as never]!.tier)).toEqual([1, 1]);
  });

  it("A Lesson upgrades the card that closes the case for good", () => {
    const after = closed(follow(board(LESSON)));
    expect([after.run.deck[1 as never]!.tier, after.run.deck[2 as never]!.tier]).toEqual([0, 1]);
  });
});

// Regression (2026-12-24, a player's question proved on the page): Five on the Stairs says "Only the front man can be hit,
// and only he hits", and the man more of Cash Up Front hit from the back of the line, where no card could be aimed at him.
describe("the man more a kind of lead brings stands in the place's own order", () => {
  /** That lead followed, come as `id`, `turns` turns on at full health. */
  const inside = (lead: string, id: JobId, act_: ActNo, turns: number, waited = 4): GameState => {
    const here = board(id, { waited, day: 9, lead });
    here.run.act = act_;
    nobodyCalls(noir, here.run);
    let s = follow(here);
    for (let t = 1; t < turns; t++) s = end(noir, edit(s, (c) => { c.run.hp = c.run.maxHp; }), []);
    return s;
  };
  const see = (s: GameState) => {
    const { screen } = observe(noir, s);
    if (screen.view !== "encounter") throw new Error("the fight is over");
    return screen;
  };
  const hitters = (s: GameState): readonly number[] => see(s).incoming.bySource.flatMap((x) => (x.actor === null || x.total === 0 ? [] : [x.actor]));
  const reached = (s: GameState): readonly number[] => touchable(encSim({ game: noir, state: s, log: createLog(false) })).map((e) => e.uid);

  it("on the stairs he waits like the rest of them until he is in front, and then he hits and can be hit", () => {
    let s = inside("a1_five_on_the_stairs", CASH_UP_FRONT, 1, 1);
    const goon = enc(s).enemies.find((e) => e.enemy === "goon")!.uid;
    expect(enc(s).enemies.at(-1)!.uid).toBe(goon);
    for (let t = 2; t <= 5; t++) {
      s = end(noir, edit(s, (c) => { c.run.hp = c.run.maxHp; }), []);
      expect([hitters(s), reached(s)], `turn ${t}`).toEqual([[enc(s).enemies[0]!.uid], [enc(s).enemies[0]!.uid]]);
      // 4, and 2 for each of the five behind him: the goon is one of them.
      expect(see(s).incoming.total).toBe(14);
    }
    // The man before him falls, and he is in front at once.
    const line = enc(s).enemies;
    const two = edit(setHand(s, [1]), (c) => {
      (enc(c) as { enemies: unknown[] }).enemies = structuredClone([line[0]!, line.at(-1)!]);
      enc(c).enemies[0]!.hp = 1;
      c.run.deck[1 as never] = { ...c.run.deck[1 as never]!, card: "jab" as never };
    });
    const front = act(noir, two, { t: "play", card: 1 as never, target: enc(two).enemies[0]!.uid }).state;
    expect([hitters(front), reached(front)]).toEqual([[goon], [goon]]);
    // Regression (2026-12-24): with the man before him bleeding out as he comes to swing, the goon's move is rolled only then,
    // and the page said one of them with its numbers.
    const bleeds = edit(two, (c) => { enc(c).enemies[0]!.statuses = { ...enc(c).enemies[0]!.statuses, bleeding: 3 }; });
    expect([see(bleeds).incoming.total, see(bleeds).incoming.unknown]).toEqual([0, [{ why: "foundOut" }]]);
  });

  it("nobody hits you whom no card can reach, whatever the lead came as; only in the light's own dark do they", () => {
    let hits = 0;
    for (const p of packs) for (const [id, kinds] of Object.entries(p.jobs ?? {})) for (const k of kinds) {
      const kind = noir.content.jobs!.kinds[k]!;
      if ((kind.more === undefined && kind.waits === undefined) || id === "the_breakwater_light") continue;
      const lead = Object.values(noir.content.leads).find((l) => l.target.kind === "case" && l.target.case === id);
      if (lead === undefined) continue;
      let s = inside(lead.id, k, p.act.act, 1);
      for (let t = 1; t < 7 && s.screen.screen === "encounter"; t++) {
        const out = hitters(s).filter((uid) => !reached(s).includes(uid) && enemyDef(noir.content, enc(s).enemies.find((e) => e.uid === uid)!.enemy).untouchable !== true);
        expect(out, `${id} as ${k}, turn ${t}`).toEqual([]);
        hits += hitters(s).length;
        s = end(noir, edit(s, (c) => { c.run.hp = c.run.maxHp; }), []);
      }
    }
    expect(hits).toBeGreaterThan(50);
  });

  it("on the ward a noisy turn holds him still with the others", () => {
    // Three visitors' turn, and he came in with the last of them.
    const s = edit(inside("a1_visiting_hours", NEIGHBOR, 1, 4), (c) => { enc(c).player.energy = 20; enc(c).turnState.played = 0; });
    const goon = enc(s).enemies.find((e) => e.enemy === "goon")!.uid;
    expect(hitters(s)).toContain(goon);
    const need = enc(s).enemies.length + 1;
    const loud = act(noir, edit(setHand(s, [1]), (c) => { c.run.deck[1 as never] = { ...c.run.deck[1 as never]!, card: "duck" as never }; enc(c).turnState.played = need - 1; }), { t: "play", card: 1 as never, target: null }).state;
    expect(hitters(loud)).toEqual([]);
    expect(end(noir, loud, []).run.hp).toBe(loud.run.hp);
  });

  it("in the Roxy he can't see you while the picture runs, and does nothing till it is out", () => {
    // A long picture: thirty cards more in the draw pile.
    const dark = end(noir, edit(inside("a2_49_the_roxy", OLD_FILE, 2, 1), (c) => {
      for (let uid = 100; uid < 130; uid++) {
        c.run.deck[uid as never] = { ...c.run.deck[1 as never]!, card: "jab" as never };
        enc(c).piles.unseen.push(cardUid(uid));
      }
    }), []);
    const extra = enc(dark).enemies.filter((e) => enemyDef(noir.content, e.enemy).pattern!.ruled !== true).map((e) => e.uid);
    expect(extra.length).toBeGreaterThan(0);
    expect(hitters(dark).filter((uid) => extra.includes(uid as never))).toEqual([]);
    expect(see(dark).enemies.filter((e) => extra.includes(e.uid)).map((e) => e.traits?.find((t) => t.id === "cant_see_you")?.says)).toEqual(extra.map(() => "Once your draw pile is empty, he can."));
    // The last of the picture run out: everybody can.
    const out = end(noir, edit(dark, (c) => { c.run.hp = c.run.maxHp; enc(c).piles.discard.push(...enc(c).piles.unseen.splice(0)); }), []);
    expect(see(out).enemies.filter((e) => e.traits?.some((t) => t.id === "cant_see_you"))).toEqual([]);
    expect(enc(out).enemies.filter((e) => extra.includes(e.uid)).map((e) => e.intent?.action)).not.toContain("hesitate");
  });

  it("at Lindauer's he comes nearer step by step like the dummies, and a scry holds him with them", () => {
    const s = edit(inside("a3_63_after_hours_at_lindauers", CASH_UP_FRONT, 3, 4), (c) => { c.run.hp = c.run.maxHp; });
    const him = see(s).enemies.find((e) => e.enemy === "masked_guest")!;
    expect(him.traits?.map((t) => t.id)).toContain("steps_off");
    const far = (x: GameState): number | undefined => see(x).enemies.find((e) => e.uid === him.uid)?.traits?.find((t) => t.id === "steps_off")?.n;
    const seer = enc(s).piles.hand[0]!.uid as number;
    const ready = edit(s, (c) => { c.run.deck[seer as never] = { ...c.run.deck[seer as never]!, card: "peephole" as never }; });
    const scried = scryKeepAll(noir, play(noir, ready, seer));
    expect([far(s)! - far(end(noir, s, []))!, far(s)! - far(end(noir, scried, []))!]).toEqual([1, 0]);
  });
});
