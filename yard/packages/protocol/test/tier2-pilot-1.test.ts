// Tier 2, pilot 1 (yard/notes/tier2-pilot-1.md): fifteen newcomers played Act
// 1 and named what the screen left out or said badly. Each test here is one
// of those items, checked on the real rules: the screen now gives the fact,
// and the fact is true.

import { describe, expect, it } from "vitest";
import type { BoardView, EventBlock, Game, GameState, LeadId, StudyView } from "@yard/core";
import { cardUid, legalActions, newRun, observe, seed, spendAction, step } from "@yard/core";
import { actionNames, narrate, parseCommand, renderObservation, shownCardTexts, statusNoteKey } from "../src/index.ts";
import { BITER, POST, act, caseOf, edit, enc, encounterOf, end, flat, gameWith, noir, screen, skill, start, starter } from "./truth/helpers.ts";
import { caseId } from "@yard/core";

const lines = (s: GameState, game: Game = noir) => renderObservation(observe(game, s)).split("\n");

describe("wording 3: an action that does nothing is named, with 0 and why (rule 155, decision 1 of 2026-12-04)", () => {
  // Big Sal's Back Office: two Ducks' keys fill Talk terms on turn 1, so Sal stands beside his boy (encounter v2 6.4;
  // one boy since tune-fights, 2026-12-06). He came in during your turn, so he sits enemy turn 1 out (rule 54, BRIEF
  // 5.8), opens with Shakedown on enemy turn 2, and his Call the Boys on turn 3 brings no one.
  const turn2 = end(noir, start(noir, { case: "big_sals_back_office", deck: ["duck", "duck", "duck", "duck", "duck", "duck", "duck", "duck", "duck", "duck"] }), [1, 2]);
  const turn3 = end(noir, turn2, []);

  it("Big Sal's Call the Boys with the Goons at their cap", () => {
    // On turn 2 he is just in no more, and still shows the Shakedown he showed as he came in (rule 53).
    expect(screen(noir, turn2).enemies.find((e) => e.name === "Big Sal")).toMatchObject({ justIn: false, intent: { action: "shakedown" } });
    const v = screen(noir, turn3);
    expect(v.enemies.filter((e) => e.name === "Goon")).toHaveLength(1);
    const sal = v.enemies.find((e) => e.name === "Big Sal")!;
    // Rule 155: its glyph with 0 (a Goon's face, none coming), and its sentence as written, so its cap shows.
    expect(sal.intent).toMatchObject({ text: "Call the Boys: 1 Goon arrives, up to 1 Goon", nothing: "noEffect", parts: [{ part: "arrives", arrivals: [{ name: "Goon", count: 0 }] }] });
    expect(lines(turn3).find((l) => l.startsWith("  Big Sal"))).toMatch(/; “Call the Boys: 1 Goon arrives, up to 1 Goon” does nothing now: it would change nothing \(rule 155\)$/);
    // It does nothing indeed: no Goon arrives in the enemy turn.
    const after = act(noir, turn3, spendAction([]));
    expect(screen(noir, after.state).enemies.filter((e) => e.name === "Goon")).toHaveLength(1);
  });

  it("a Scene's Quiet is not named: it never does anything", () => {
    expect(screen(noir, turn2).scene.intent).toBeNull();
    expect(lines(turn2)).toContain("Scene: Sal's Office; does nothing");
  });
});

describe("missing information 7 and wording 17: what moves a number", () => {
  const game = gameWith({ cases: [caseOf("t2_exposed", { enemies: [BITER], steps: [{ key: "big", goals: [{ goal: "symbols", accepts: ["boot"], count: 40 }] as never }] })] });
  const s = edit(start(game, { case: "t2_exposed", deck: ["duck", "duck", "duck", "duck", "duck", "duck"] }), (c) => {
    enc(c).player.statuses.exposed = 1;
  });

  it("an intent says which statuses its hit counts that differ from the screen's (rule 47): your Exposed gone", () => {
    const biter = screen(game, s).enemies[0]!;
    expect(biter.intent?.parts).toEqual([{ part: "hit", how: null, hits: 1, perHit: 3, byThen: [{ status: "exposed", on: "you", stacks: 0 }] }]);
    expect(lines(s, game).find((l) => l.startsWith("  Bite"))).toContain("intends Bite 3 (counts your Exposed 0 by then, rule 47)");
    // Regression (Pelagic's lead, 2026-12-22): three strikes said "its Grown 7 and its Grown 7 and its Grown 7". Strikes that count alike say it once.
    const obs = observe(game, s);
    const strikes = (stacks: readonly number[]): string => {
      const v = obs.screen as ReturnType<typeof screen>;
      const enemies = v.enemies.map((e, i) => (i > 0 ? e : { ...e, intent: { ...e.intent!, parts: stacks.map((n) => ({ part: "hit" as const, how: null, hits: 1, perHit: 3, byThen: [{ status: "exposed" as const, on: "you" as const, stacks: n }] })) } }));
      return renderObservation({ ...obs, screen: { ...v, enemies } } as typeof obs);
    };
    expect(strikes([0, 0, 0])).toContain("(counts your Exposed 0 by then, rule 47)");
    expect(strikes([2, 1, 1])).toContain("(counts your Exposed 2 and your Exposed 1 by then, rule 47)");
    // The hit lands as shown: 3, and no Exposed after your turn ends.
    const hits = flat(act(game, s, spendAction([])).events).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
    expect(hits).toEqual([3]);
  });

  it("each status on the board gets one note saying what it does, once per encounter in the brief form", () => {
    expect(lines(s, game)).toContain("Note: Exposed makes its owner take 50% more attack damage, and loses 1 stack at the end of its owner's side's turn, though an enemy keeps its Exposed the first time after you put Exposed on it (rules 74, 76).");
    expect(lines(s, game).filter((l) => l.startsWith("Note: Grit"))).toEqual([]);
    const known = new Set(shownCardTexts(observe(game, s)));
    expect(known.has(statusNoteKey("exposed"))).toBe(true);
    expect(renderObservation(observe(game, s), { known })).not.toContain("Note: Exposed");
  });
});


describe("wording 5: a card that cannot be played, and a refused command, say why", () => {
  const s = start(noir, { case: "ninth_street_shakedown", deck: ["jab", "rough_up", "snoop", "duck", "jab", "duck"] });

  it("too little energy (rule 15)", () => {
    const broke = edit(s, (c) => {
      enc(c).player.energy = 1;
    });
    const rough = screen(noir, broke).hand.find((h) => h.name === "Rough Up")!;
    expect(rough.playable).toBe(false);
    expect(rough.why).toBe("it costs 2 energy and you have 1 (rule 15)");
    expect(lines(broke).find((l) => l.includes("Rough Up #2"))).toMatch(/\[cannot play: it costs 2 energy and you have 1 \(rule 15\)\]$/);
    const obs = observe(noir, broke);
    expect(parseCommand("play Rough Up #2 -> Mugger 1", actionNames(obs), obs)).toEqual({
      ok: false,
      error: `"play Rough Up #2 -> Mugger 1" cannot be done now: Rough Up #2 cannot be played now: it costs 2 energy and you have 1 (rule 15)`,
    });
  });

  it("no enemy to target (rule 71), and a scry waiting", () => {
    const empty = edit(s, (c) => {
      enc(c).enemies = [];
    });
    expect(screen(noir, empty).hand.find((h) => h.name === "Jab")!.why).toBe("it targets an enemy and none is on the board (rule 71)");
    const scrying = act(noir, s, { t: "play", card: cardUid(3), target: null }).state;
    expect(enc(scrying).pending?.choice.choice).toBe("scryPlace");
    expect(screen(noir, scrying).hand.every((h) => h.why === "finish the scry first")).toBe(true);
  });

  it("every card the screen marks can be played is played, and every card it refuses is refused", () => {
    for (const st of [s, edit(s, (c) => void (enc(c).player.energy = 0))]) {
      const legal = legalActions(noir, st);
      for (const h of screen(noir, st).hand) expect(h.why === null, h.name).toBe(legal.some((l) => l.action.t === "play" && l.action.card === h.uid));
    }
  });

  it("a target that is not on the board, a spend over the limit, and `show` typed as an action", () => {
    const obs = observe(noir, s);
    const named = actionNames(obs);
    expect(parseCommand("play Jab #1 -> Goon 7", named, obs)).toMatchObject({ ok: false, error: expect.stringContaining("Goon 7 is not on the board") });
    expect(parseCommand("spend Jab #1 + Duck #4 + Jab #5", named, obs)).toMatchObject({ ok: false, error: expect.stringContaining("your spend limit is 2 this turn") });
    expect(parseCommand("show", named, obs)).toMatchObject({ ok: false, error: expect.stringContaining(`"show" is not an action here`) });
    // Without the screen, the old answer stands.
    expect(parseCommand("show", named)).toMatchObject({ ok: false, error: expect.stringContaining("unknown command") });
  });
});

describe("wording 8: wilds lost are not called spent symbols, and a Fill says it happened", () => {
  const filler = skill("t2_filler", [], [{ op: "fill", n: 1 }]);
  const game = gameWith({ cards: [filler], cases: [caseOf("t2_defeat", { enemies: [POST], steps: [{ key: "beat_it", goals: [{ goal: "defeat", enemy: POST }] as never }] })] });
  const s = start(game, { case: "t2_defeat", deck: ["t2_filler", "jab", "snoop", "duck", "jab"] });

  it("a Fill on a step that takes no symbols", () => {
    const r = act(game, s, { t: "play", card: cardUid(1), target: null });
    expect(narrate(r.events, observe(game, s), observe(game, r.state))).toContain("1 Fill wild lost: no step could take it.");
  });

  it("the Floor's wild after two spent cards", () => {
    const r = act(game, s, spendAction([cardUid(2), cardUid(3)]));
    const said = narrate(r.events, observe(game, s), observe(game, r.state));
    expect(said).toContain("2 spent symbols lost: no step could take them.");
    expect(said).toContain("None of the cards you spent fit: you get 1 wild.");
    expect(said).toContain("1 wild lost: no step could take it.");
  });
});

describe("wording 14: a Junk card an enemy adds names the enemy and the pile", () => {
  it("the Ragpicker's Rags puts a Bruise in your discard pile", () => {
    const game = gameWith({ cases: [caseOf("t2_rags", { enemies: ["ragpicker" as never], steps: [{ key: "big", goals: [{ goal: "symbols", accepts: ["boot"], count: 40 }] as never }] })] });
    const s = edit(start(game, { case: "t2_rags", deck: ["duck", "duck", "duck", "duck", "duck", "duck"] }), (c) => {
      enc(c).enemies[0]!.intent = { action: "rags" as never, hesitate: false };
    });
    const r = act(game, s, spendAction([]));
    expect(narrate(r.events, observe(game, s), observe(game, r.state))).toContain("Ragpicker: Bruise goes into your discard pile (it leaves at the end of the case).");
    // It went to the discard pile, as the intent said ("Rags: adds a Bruise to your discard pile").
    const moves = flat(r.events).filter((e) => e.e === "cardMoved" && e.from === "deck");
    expect(moves.map((e) => (e.e === "cardMoved" ? e.to : null))).toEqual(["discard"]);
  });
});

describe("missing information 4: a flag says what it records (rule 103)", () => {
  it("as it is set", () => {
    const obs = observe(noir, newRun(noir, { seed: seed(1), difficulty: "regular" }));
    const events: EventBlock[] = [{ block: "reward", label: "", children: [{ e: "flag", flag: "cufflink" as never }] }];
    expect(narrate(events, obs, obs)).toEqual(["Flag set: *cufflink*: You took a cufflink off Mr. Ashworth's desk."]);
  });
});

describe("the lead board (rules 116, 120, 122)", () => {
  const board = (day: number, leads: { lead: string; lastDay: number }[]): GameState => {
    const s = newRun(noir, { seed: seed(11), difficulty: "regular", forced: {} });
    s.screen = { screen: "board" };
    s.run.day = day;
    s.run.leads = leads.map((l) => ({ lead: l.lead as LeadId, lastDay: l.lastDay, soured: false }));
    s.run.offered = leads.map((l) => l.lead as LeadId);
    // A mid-act board: a lead already followed this act, so a day off may be taken (rule 109, ruling 22).
    s.run.actLog = { followed: 1, lastOffDuty: 0 };
    return s;
  };
  const view = (s: GameState) => observe(noir, s).screen as BoardView;
  const SORKIN = "a1_8_sorkin_writes_everything_down";
  const BAND = "a1_8b_a_wedding_band";

  it("missing information 6: two leads to one case say so", () => {
    const s = board(5, [{ lead: SORKIN, lastDay: 8 }, { lead: BAND, lastDay: 7 }, { lead: "a1_3_chalk_on_the_water_tower", lastDay: 8 }]);
    const v = view(s);
    expect(v.leads.find((l) => l.lead === SORKIN)!.sameCase).toEqual(["A Wedding Band"]);
    expect(v.leads.find((l) => l.lead === BAND)!.sameCase).toEqual(["Sorkin Writes Everything Down"]);
    expect(v.leads.find((l) => l.lead === "a1_3_chalk_on_the_water_tower")!.sameCase).toEqual([]);
    expect(lines(s)).toContain("    Leads to the same case as A Wedding Band, and a case is played only once (rule 122).");
  });

  it("wording 9: the lead tomorrow's new lead pushes off a full board is marked, and is the one pushed", () => {
    const s = board(6, [
      { lead: "a1_1_wine_cellar", lastDay: 8 },
      { lead: "a1_3_chalk_on_the_water_tower", lastDay: 9 },
      { lead: "a1_6_ninth_street", lastDay: 9 },
      { lead: SORKIN, lastDay: 10 },
    ]);
    expect(view(s).leads.filter((l) => l.pushedOutNext).map((l) => l.lead)).toEqual(["a1_1_wine_cellar"]);
    expect(lines(s).find((l) => l.includes("Open until day 8"))).toContain("Tomorrow's new lead pushes it off the board if the board is still full then (rule 116).");
    const r = step(noir, s, { t: "offDuty", what: "rest" });
    if (!r.ok) throw new Error("rest refused");
    const gone = flat(r.events).flatMap((e) => (e.e === "leadGone" ? [{ lead: e.lead, why: e.why }] : []));
    expect(gone).toEqual([{ lead: "a1_1_wine_cellar", why: "pushedOut" }]);
    // With room on the board, nothing is marked.
    expect(view(board(6, [{ lead: "a1_1_wine_cellar", lastDay: 8 }])).leads.some((l) => l.pushedOutNext)).toBe(false);
  });

  it("missing information 11: day 11 says why only the midpoint can be followed (rule 120)", () => {
    const mid = "a1_midpoint_the_jungle_under_the_viaduct";
    const s = board(11, [{ lead: mid, lastDay: 11 }, { lead: SORKIN, lastDay: 11 }]);
    expect(view(s).mustFollow).toEqual({ lead: mid, rule: 120 });
    expect(lines(s)).toContain("  Today you can only follow The Jungle Under the Viaduct: the act's midpoint lead must be followed on day 11 if it is still open (rule 120).");
    expect(legalActions(noir, s).filter((l) => l.action.t !== "mech").map((l) => l.key)).toEqual([`follow:${mid}`]);
    expect(view(board(10, [{ lead: mid, lastDay: 11 }, { lead: SORKIN, lastDay: 11 }])).mustFollow).toBeNull();
  });
});

describe("missing information 10: Study says it ends after the last upgrade", () => {
  it("and it does", () => {
    let s = newRun(noir, { seed: seed(3), difficulty: "regular" });
    // Day 4, after a lead: a day off may be taken (rule 109, ruling 22).
    s = { ...s, screen: { screen: "board" }, run: { ...s.run, day: 4, actLog: { followed: 1, lastOffDuty: 0 } } };
    const r = step(noir, s, { t: "offDuty", what: "study" });
    if (!r.ok) throw new Error("study refused");
    expect(lines(r.state)).toContain(`Study: 2 upgrades left. Study ends by itself after the last one, or now with "finish studying". Upgraded, they read:`);
    let st = r.state;
    for (let i = 0; i < 2; i++) {
      const up = (observe(noir, st).screen as StudyView).upgrades[0]!;
      const next = step(noir, st, { t: "upgrade", card: up.uid });
      if (!next.ok) throw new Error("upgrade refused");
      st = next.state;
    }
    expect(st.screen.screen).not.toBe("study");
  });
});

// 2026-12-03: the bill replaced the spend penalty, and Hair of the Dog no longer stops Drunk dropping, so the lock
// pilot 1 lost a run to (Hair of the Dog with Drunk 4: spend limit 0 for the rest of the encounter) cannot happen.
describe("missing information 18 and H1: pilot 1's lock under Hair of the Dog is gone", () => {
  const s = edit(start(noir, { case: "ninth_street_shakedown", deck: ["jab", "duck", "snoop", "duck", "jab", "duck", "jab", "duck", "jab", "duck"], relics: ["hair_of_the_dog"] }), (c) => {
    enc(c).player.drunk = 4;
  });

  it("at Drunk 4 the spend limit stays 2, the screen gives the debuff and the next turn's Drunk, and Drunk drops", () => {
    const v = screen(noir, s);
    expect(v.spendLimit).toBe(2);
    expect(lines(s)).toContain("You: Energy 3/3, Block 0, Drunk 4, Spend limit 2");
    expect(lines(s)).toContain("Next turn reads Drunk 4: 20% miss, 20% dead symbols; then Drunk 3: 20% miss, 0% dead symbols (rule 172).");
    const next = end(noir, s);
    expect([screen(noir, next).drunk, screen(noir, next).spendLimit]).toEqual([3, 2]);
  });

  it("at Drunk 2 with no enemy adding Drunk, nothing of the next turn's Drunk is shown", () => {
    const plain = edit(start(noir, { case: "ninth_street_shakedown", deck: ["jab", "duck", "snoop", "duck", "jab", "duck"] }), (c) => {
      enc(c).player.drunk = 2;
    });
    expect(screen(noir, plain).drinking.next).toBeNull();
    expect(lines(plain).some((l) => l.startsWith("Next turn:"))).toBe(false);
  });
});

// Regression (tune-midcheck, 2026-12-06): a row shows a named enemy as "the Ragman's yard man (Mugger) 4", and the
// command typed as the row reads it was refused; only "the Ragman's yard man 4" was taken. Since the first game numbers a
// foe only beside a twin, its row reads "Fritz Haller (Mugger)", and that was refused too, as "not on the board".
describe("a target typed as its row shows it", () => {
  it("is taken with the kind after a cast name, with its number or, where the row shows none, without, and names the same play", () => {
    for (let n = 1; n <= 20; n++) {
      // The Anchor's Mugger shows as Fritz Haller (the Debtors carry no names since the words build, BUILD-WORDS W7).
      const s = encounterOf(noir, starter(noir, caseId("closing_time_at_the_anchor")), n);
      const obs = observe(noir, s);
      const named = actionNames(obs);
      const v = obs.screen;
      if (v.view !== "encounter") continue;
      const who = v.enemies.find((e) => e.cast !== null);
      const plain = who === undefined ? undefined : named.find((a) => a.name.endsWith(` -> ${who.cast} ${who.uid}`));
      if (who === undefined || plain === undefined) continue;
      const row = `${who.cast} (${who.name})`;
      expect(renderObservation(obs).split("\n")).toContainEqual(expect.stringMatching(new RegExp(`^ {2}${row.replace(/[()]/g, "\\$&")}: `)));
      for (const target of [row, `${row} ${who.uid}`, who.cast!]) {
        const typed = plain.name.replace(` -> ${who.cast} ${who.uid}`, ` -> ${target}`);
        expect(parseCommand(typed, named, obs)).toEqual({ ok: true, legal: plain.legal });
      }
      return;
    }
    throw new Error("no named enemy could be targeted");
  });
});

// The look (2026-12-12): a spend that closes the case dropped the symbol only the optional step would take, with no line,
// twice (the Ashworth Study's cufflink, the Brakeman's notebook). It goes to the optional step by itself since 2026-12-22.
describe("a closing spend puts what the case has no use for on the optional step (rule 42)", () => {
  const game = gameWith({
    cases: [{ ...caseOf("t2_close", { enemies: [POST], steps: [{ key: "the_door", goals: [{ goal: "symbols", accepts: ["boot"], count: 1 }] as never }] }), optional: { key: "the_cufflink" as never, name: "the_cufflink", goal: { goal: "symbols", accepts: ["key"] as never, count: 1 }, reward: [] } }],
  });
  // Jab [boot] closes the door; Duck's key only the optional step takes.
  const s = start(game, { case: "t2_close", deck: ["jab", "duck", "snoop", "snoop", "snoop"] });

  it("spent without the optional step first: the key goes on it and nothing is lost", () => {
    const keyCard = screen(game, s).hand.find((h) => h.name === "Duck")!.uid;
    const bootCard = screen(game, s).hand.find((h) => h.name === "Jab")!.uid;
    const r = act(game, s, spendAction([cardUid(bootCard), cardUid(keyCard)]));
    expect(r.state.screen.screen).not.toBe("encounter");
    const said = narrate(r.events, observe(game, s), observe(game, r.state));
    expect(said.some((l) => l.includes("lost"))).toBe(false);
    expect(said).toContain("The_cufflink is filled.");
  });

  it("with the optional step first nothing is lost and nothing is said of it", () => {
    const keyCard = screen(game, s).hand.find((h) => h.name === "Duck")!.uid;
    const bootCard = screen(game, s).hand.find((h) => h.name === "Jab")!.uid;
    const r = act(game, s, spendAction([cardUid(bootCard), cardUid(keyCard)], true));
    const said = narrate(r.events, observe(game, s), observe(game, r.state));
    expect(said.some((l) => l.includes("lost"))).toBe(false);
    expect(said.some((l) => l.includes("goes first"))).toBe(false);
  });
});
