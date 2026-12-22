// Acts 2 and 3 (docs/yard/noir/bible/acts/act2-staged.md, act3-staged.md, run-whole.md, 2026-12-06): the counts the
// plan budgets, and the mechanisms the acts brought to the engine, each held to the case that uses it.

import { describe, expect, it } from "vitest";
import type { CaseDef, EnemyId, FlagId, LeadDef, RunState } from "@yard/core";
import { caseSteps, createLog, endingPanels, initialRun, newRun, seed, startDay } from "@yard/core";
import { content, noir } from "../src/index.ts";
import { anchor } from "../../content-anchor/src/index.ts";
import { edit, enc, end, start } from "./verify/helpers.ts";

const casesOf = (act: number) => Object.values(content.cases).filter((c) => c.act === act);
const leadsOf = (act: number) => Object.values(content.leads).filter((l) => l.act === act);
const regulars = (act: number) => Object.values(content.enemies).filter((e) => e.acts.includes(act as 1 | 2 | 3) && e.role !== "elite" && e.role !== "boss");
const stepOf = (c: CaseDef | undefined, key: string) => {
  if (c === undefined) throw new Error("no case");
  return caseSteps(c).find((s) => s.key === key)!;
};
const DUCKS = Array<string>(12).fill("duck");

describe("the plan's counts (act2-staged.md section 13, act3-staged.md section 2)", () => {
  // Story v2 C3 to C5 (Her Mark 4b): the Deep Shift, the Diver and Act 2's Pale Crawler join the regulars; Mayor Hale is
  // the boss; the late case makes four spine cases; Section Four leaves the pool for the cold open, with its consequence.
  it("Act 2: 11 regular types of its own and Act 1's Goon, 3 elites, 1 boss; 4 spine cases, 9 variant cases, 8 street cases; 1 chain lead and no consequence", () => {
    expect(regulars(2).filter((e) => e.acts.length === 1).map((e) => e.id).sort()).toEqual([
      "bookkeeper", "bootlegger", "bouncer", "deep_shift", "diver", "flatfoot", "pale_crawler_act2", "picket_captain", "precinct_dick", "sandhog", "torpedo",
    ]);
    expect(regulars(2).map((e) => e.id)).toContain("goon");
    expect(Object.values(content.enemies).filter((e) => e.acts.includes(2) && e.role === "elite")).toHaveLength(3);
    expect(Object.values(content.enemies).filter((e) => e.acts.includes(2) && e.role === "boss").map((e) => e.id)).toEqual(["mayor_hale"]);
    expect(casesOf(2).filter((c) => !c.street)).toHaveLength(13);
    expect(casesOf(2).filter((c) => c.street)).toHaveLength(8);
    expect(leadsOf(2).filter((l) => l.kind === "followUp")).toHaveLength(1);
    expect(leadsOf(2).filter((l) => l.cold.cold === "consequence")).toEqual([]);
  });

  // Story v2 C9 and C10 (Her Mark 4c): Graves is the early elite; Alderman Ashworth is the boss with his Reflection, and
  // the Ashworth House is one case for each kit, ten in all; Hale's Act 3 kind, his Shadow, the Long Stair and the Spur
  // are gone, so one kind is named Mayor Hale (Act 2's).
  it("Act 3: 7 regular types of its own beside the shared Sewer Rat, 3 elites, Ashworth and his Reflection; 2 spine cases and the house's 10 forms, 6 variant cases, 8 street cases; no chain, no consequence", () => {
    expect(regulars(3).filter((e) => e.acts.length === 1)).toHaveLength(7);
    expect(regulars(3).map((e) => e.id)).toContain("sewer_rat");
    expect(Object.values(content.enemies).filter((e) => e.acts.includes(3) && e.role === "elite").map((e) => e.id).sort()).toEqual(["graves", "penhallow", "vail"]);
    expect(Object.values(content.enemies).filter((e) => e.acts.includes(3) && e.role === "boss").map((e) => e.id).sort()).toEqual(["ashworth", "ashworths_reflection"]);
    expect(casesOf(3).filter((c) => !c.street)).toHaveLength(18);
    expect(casesOf(3).filter((c) => c.tier === "boss").map((c) => c.id).sort()).toEqual([
      "the_ashworth_house_bell_candle", "the_ashworth_house_bell_candle_chalk", "the_ashworth_house_bell_candle_chant", "the_ashworth_house_bell_chalk", "the_ashworth_house_bell_chant",
      "the_ashworth_house_bell_chant_chalk", "the_ashworth_house_candle_chalk", "the_ashworth_house_candle_chant", "the_ashworth_house_candle_chant_chalk", "the_ashworth_house_chant_chalk",
    ]);
    expect(casesOf(3).filter((c) => c.street)).toHaveLength(8);
    expect(leadsOf(3).filter((l) => l.kind === "followUp" || l.cold.cold === "consequence")).toEqual([]);
    expect(Object.values(content.enemies).filter((e) => e.name === "Mayor Hale").map((e) => e.id)).toEqual(["mayor_hale"]);
  });

  it("rule 186: each act's card is its number and name with no quoted line (story v3 7: ON ACCOUNT, BLACK WATER, THE LONG NIGHT)", () => {
    expect(content.acts.map((a) => [a.name, a.card ?? null])).toEqual([
      ["On Account", null],
      ["Black Water", null],
      ["The Long Night", null],
    ]);
  });
});

describe("rules 44 and 142: a Rewrite that only asks more", () => {
  it("the Bouncer bars the Bell's back way on turn 1: Out the back asks 5 of boot or key", () => {
    const s = end(noir, start(noir, { case: "last_call_at_the_gilded_bell", deck: DUCKS }));
    const back = enc(s).progress.beats[1]!.steps[0]!;
    expect(back.def.goals).toEqual([{ goal: "symbols", accepts: ["boot", "key"], count: 5 }]);
  });

  it("the Bookkeeper cooks the payroll figure on turn 1: it fills when he is defeated, or with 4 of book", () => {
    const s = end(noir, start(noir, { case: "rosa_hears_things", deck: DUCKS }));
    const figure = enc(s).progress.beats[2]!.steps[0]!;
    expect(figure.def.goals).toEqual([{ goal: "defeat", enemy: "bookkeeper" }, { goal: "symbols", accepts: ["book"], count: 4 }]);
  });
});

describe("the flood reads its water (meterFilled, run-whole.md section 9: Build it; flood.test.ts holds the rest)", () => {
  it("Hale opens the gate on turn 1, so the water does 3 + 2 when the room acts, and nothing else hits", () => {
    const s0 = start(noir, { case: "sluice_gate_nine", deck: DUCKS });
    const before = s0.run.hp;
    const s = end(noir, s0);
    expect(enc(s).progress.meter?.filled).toBe(1);
    // Hale's Open the Gate and the Divers' Stand Between hit nothing; the water's 5.
    expect(before - s.run.hp).toBe(5);
  });
});

// Story v2 C3, C4 and R2's content (Her Mark 4b): Act 2's spine as the plan rebuilds it, in the words table's words.
describe("Act 2's spine (story v2 C3 and C4, rule 107)", () => {
  const act2 = content.acts[1]!;
  const leadOf = (id: string) => content.leads[id as LeadDef["id"]]!;
  const caseOf = (id: string) => content.cases[id as CaseDef["id"]]!;

  it("Last Call at the Gilded Bell is a pool lead, A2-10, lifespan 2, cold vanish, and its case keeps its numbers with Dot out of it", () => {
    const lead = leadOf("a2_10_last_call_at_the_gilded_bell");
    expect([lead.kind, lead.title, lead.lifespan, lead.cold, lead.target]).toEqual(["pool", "Last Call at the Gilded Bell", 2, { cold: "vanish" }, { kind: "case", case: "last_call_at_the_gilded_bell" }]);
    expect(act2.pool).toContain(lead.id);
    expect(act2.pool).not.toContain("a2_9_section_four");
    expect(content.leads["a2_9_section_four" as LeadDef["id"]]).toBeUndefined();
    const bell = caseOf("last_call_at_the_gilded_bell");
    expect(bell.people.map((p) => p.who)).toEqual(["benny"]);
    expect(caseSteps(bell).map((x) => [x.name, x.goals])).toEqual([
      ["The coat check", [{ goal: "symbols", accepts: ["lens", "lips"], count: 4 }]],
      ["Out the back", [{ goal: "symbols", accepts: ["boot", "key"], count: 4 }]],
    ]);
    expect([bell.enemies.map((e) => e.enemy), bell.waves.map((w) => [w.enemies.map((e) => e.enemy), w.turn])]).toEqual([
      ["bouncer", "precinct_dick"],
      [[["flatfoot"], 2], [["flatfoot", "torpedo"], [4, 5]]],
    ]);
    expect(content.flags["cave_in_unanswered" as FlagId]).toBeUndefined();
  });

  it("the midpoint is Down Number Nine: its lead names it, Nell at the cage, the Miner's line, its steps, and Say Nell's name heals 5 and brings Walt home", () => {
    expect(act2.midpoint).toBe("a2_midpoint_down_number_nine");
    expect(leadOf(act2.midpoint).target).toEqual({ kind: "case", case: "down_number_nine" });
    const nine = caseOf("down_number_nine");
    expect([nine.name, nine.place.plate, nine.people, nine.opening]).toEqual([
      "Down Number Nine", "bg/case/down_number_nine", [{ who: "nell", at: 0.06 }],
      { who: { by: "enemy", enemy: "sandhog" }, says: "Turn that lamp out. They don't like the light down here." },
    ]);
    // Her Mark 5 (Act 2 on Hard): one Deep Shift moved from the first wave to the last (spine.ts says why).
    expect(nine.enemies.map((e) => e.enemy)).toEqual(["deep_shift", "sandhog"]);
    expect(nine.waves.map((w) => [w.enemies.map((e) => e.enemy), w.turn, w.via ?? null])).toEqual([[["pale_crawler_act2"], 3, "old_workings"], [["deep_shift", "deep_shift"], [4, 5], null]]);
    expect(nine.beats.map((b) => b.steps.map((x) => `${x.name}: ${x.goals.map((g) => (g.goal === "symbols" ? `${g.count} of ${g.accepts.join(" or ")}` : `defeat ${String(g.enemy)}`)).join(", or ")}`))).toEqual([
      ["Down the cage: 3 of key"],
      ["What the deep shift digs: 3 of lens or book", "Talk the miner out: defeat sandhog, or 3 of lips"],
      ["Up before the shift change: 4 of boot or key"],
    ]);
    expect(nine.optional).toEqual({ key: "say_nells_name", name: "Say Nell's name", goal: { goal: "symbols", accepts: ["lips"], count: 1 }, reward: [{ op: "heal", amount: 5 }, { op: "setFlag", flag: "walt_home" }] });
  });

  it("Down Number Nine plays: Say Nell's name heals 5 and brings Walt home; talking the Miner out sends him up the ladder", () => {
    const deck = ["sweet_talk", "duck", ...Array<string>(10).fill("sweet_talk")];
    const s0 = start(noir, { case: "down_number_nine", deck, hp: 40 });
    // The first turn's lips go to the optional step first (the key to the cage): it fills on one, heals 5, sets walt_home.
    const s1 = end(noir, s0, [1, 2], true);
    expect(enc(s1).progress.optional?.filled).toBe(true);
    expect(s1.run.flags).toContain("walt_home");
    const nine = content.cases["down_number_nine" as CaseDef["id"]]!;
    // The first wave's hits on turn 1: a Deep Shift's Dig 10 and the Miner's Pick 9 (Her Mark 5 moved the second Deep
    // Shift to the last wave).
    expect(s1.run.hp).toBe(s0.run.hp + 5 - (10 + 9));
    // Beat 2's talk: filled, every Miner leaves.
    const s2 = edit(s1, (c) => {
      const e = enc(c);
      e.progress.beats[0]!.steps[0]!.filled = true;
      e.progress.beats[1]!.steps.find((x) => x.key === "talk_the_miner_out")!.placed = 2;
    });
    const s3 = end(noir, s2, [Number(enc(s2).piles.hand[0]!.uid)]);
    expect(enc(s3).progress.beats[1]!.steps.find((x) => x.key === "talk_the_miner_out")!.filled).toBe(true);
    expect(enc(s3).enemies.map((e) => e.enemy)).not.toContain("sandhog");
    expect(nine.optional?.name).toBe("Say Nell's name");
  });

  // Story v2 C7 (Her Mark 4b): the calendar's flags are named for what they say (the special police, the strike broken),
  // not for a Coyle who asks or a Dunne who pays; every reader follows, and no flag keeps an old id. A plant of the old
  // id at the flag's definition passed every other test.
  it("Act 2's calendar is special_police from day 5 and strike_broken from day 9, and no flag keeps the old ids", () => {
    const act2 = content.acts.find((a) => a.act === 2)!;
    expect((act2.calendar ?? []).map((c) => [c.from, c.flag])).toEqual([[5, "special_police"], [9, "strike_broken"]]);
    expect(Object.keys(content.flags)).not.toContain("coyle_asking");
    expect(Object.keys(content.flags)).not.toContain("dunne_paying");
    expect(Object.keys(content.flags)).not.toContain("cave_in_unanswered");
    const read = new Set(leadsOf(2).flatMap((l) => l.reads.map(String)));
    expect([...read].filter((f) => f === "coyle_asking" || f === "dunne_paying")).toEqual([]);
    expect(read.has("special_police") && read.has("strike_broken")).toBe(true);
  });

  // Regression (the Her Mark 4b look, finding 1): day 5's mark said "One of them joins every case." beside the special
  // police, while the man it adds is a Bootlegger, a Goon, a Union Man, a Precinct Dick, a Flatfoot or a Miner by the case.
  // The mark may say one of them joins only when every man it adds is a special policeman (a Torpedo, the split's ruling
  // 15, the tuning wave's); until then it says one more man, as day 9's does.
  it("day 5's mark says one more man joins while the men it adds are of several kinds, not the special police", () => {
    const joiners = new Set(
      Object.values(content.cases)
        .filter((c) => c.act === 2)
        .flatMap((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)])
        .filter((s) => s.ifFlag === "special_police")
        .map((s) => String(s.enemy)),
    );
    const meaning = content.flags["special_police" as FlagId]!.meaning;
    expect(joiners.size).toBeGreaterThan(1);
    const everyOneAGunman = [...joiners].every((k) => k === "torpedo");
    expect(everyOneAGunman || !/One of them/.test(meaning), `${meaning} beside ${[...joiners].join(", ")}`).toBe(true);
    expect(meaning).toMatch(/joins every case\.$/);
  });

  it("Act 2's late case is the Last Rally, on day 11; Acts 1 and 3 have none", () => {
    expect(content.acts.map((a) => a.lateCase ?? null)).toEqual([null, "union_hall_the_last_rally", null]);
    const day11 = (act: 1 | 2 | 3) => {
      const s = newRun(noir, { seed: seed(3), difficulty: "regular" });
      s.run.act = act;
      s.run.day = 11;
      s.run.leads = [];
      startDay({ game: noir, state: s, log: createLog(false) });
      return s.screen.screen === "encounter" ? s.screen.enc.caseId : s.screen.screen;
    };
    expect([day11(1), day11(2), day11(3)]).toEqual(["board", "union_hall_the_last_rally", "board"]);
  });

  // The owner, 2026-12-06 (BRIEF 5.14), of the fight that opened each later act: "Right now it thrusts you after each act
  // straight into a battle". Rules 107 and 114.
  it("Acts 2 and 3 open on their boards, never on a fight: three leads on day 1, the act's first case among them, and a fourth on day 2; Act 1 opens on its cold open", () => {
    const morning = (act: 1 | 2 | 3, n: number) => {
      const s = newRun(noir, { seed: seed(n), difficulty: "regular" });
      Object.assign(s.run, { act, day: 1, leads: [], offered: [] });
      startDay({ game: noir, state: s, log: createLog(false) });
      return s;
    };
    for (let n = 1; n <= 20; n++) {
      expect(morning(1, n).screen.screen).toBe("encounter");
      for (const act of [2, 3] as const) {
        const s = morning(act, n);
        expect([s.screen.screen, s.run.leads.length], `act ${act}, seed ${n}`).toEqual(["board", 3]);
        const to = s.run.leads.map((l) => content.leads[l.lead]!.target).flatMap((t) => (t.kind === "case" ? [t.case] : []));
        expect(to).toContain(content.acts[act - 1]!.coldOpens[0]);
        s.run.day = 2;
        startDay({ game: noir, state: s, log: createLog(false) });
        expect([s.screen.screen, s.run.leads.length], `act ${act}, seed ${n}, day 2`).toEqual(["board", 4]);
      }
    }
  });

  it("the Last Rally: Dunne on his own figure says the opening and shouts from the floor as the men's debts fill; Gorski and Dot in the reverse shot; the pin pays 10 gold", () => {
    const rally = caseOf("union_hall_the_last_rally");
    expect([rally.name, rally.place.plate]).toEqual(["The Last Rally", "bg/case/union_hall_thursday_night"]);
    expect(rally.opening).toEqual({ who: { by: "person", person: "dunne" }, says: "That's a company man, boys. Throw him out." });
    expect(content.people["dunne" as never]).toEqual({ id: "dunne", name: "Harlan Dunne" });
    expect(content.enemies["dunne" as EnemyId]).toBeUndefined();
    expect(rally.people.map((p) => [p.who, p.figure ?? null])).toEqual([["dunne", null]]);
    // Dunne is off the reverse shot (the told last wave stood on him there); his shout comes with his face beside it.
    expect(rally.beats[1]!.people!.map((p) => [p.who, p.figure ?? null])).toEqual([["chairman", "person.chairman_seated"], ["dot", "person.dot_clerk"]]);
    const debts = rally.beats[1]!.steps[0]!;
    expect([debts.name, debts.line]).toEqual(["The men's debts", { who: { by: "person", person: "dunne" }, says: "Go on, sit down in Number Nine! I hope you drown down there." }]);
    expect(debts.onFill.map((op) => op.op)).toEqual(["flee", "swapAction"]);
    expect(rally.optional?.reward).toEqual([{ op: "reward", grant: { grant: "gold", amount: 10 } }, { op: "setFlag", flag: "lapel_lamp" }]);
  });
});

describe("rule 145 (run-whole.md R7): one act-long Chalked Palm a case", () => {
  it("Every Death in Harrow chalks twice on turn 2: the first stays the act, the second leaves with the encounter", () => {
    let s = start(noir, { case: "every_death_in_harrow", deck: DUCKS });
    s = end(noir, end(noir, s));
    const palms = Object.values(s.run.deck).filter((c) => c.card === "chalked_palm").map((c) => c.lifetime).sort();
    expect(palms).toEqual(["act", "encounter"]);
  });
});

describe("rule 140: an enemy reacts to a step that filled while it stood", () => {
  // Found playing the text game (acts-build, 2026-12-06): the Guest from Below that Serve the papers calls out of the
  // mirror left at once, by its own "when any step fills", reacting to the step that brought it. Story v2 C8: the papers
  // ask 6, started at 4 here by lapel_lamp and three exhibits.
  it("the Ball's rupture: the Faceless Guest that serving the papers calls stays in the room", () => {
    const s0 = start(noir, { case: "the_civic_improvement_ball", deck: Array<string>(12).fill("sweet_talk"), flags: ["lapel_lamp", "letter_found", "sorkin_tickets", "survey_read"] });
    const s = end(noir, s0, [1, 2]);
    expect(enc(s).progress.beats[0]!.steps[0]!.filled).toBe(true);
    expect(enc(s).enemies.map((e) => e.enemy)).toContain("guest_from_below");
  });
});

describe("the ending (act3-staged.md section 3.10, run-whole.md R9)", () => {
  const run = (flags: string[]): RunState => ({ ...initialRun(noir, { seed: seed(1), difficulty: "regular", forced: {} }), flags: flags as FlagId[] });

  // Story v3 7.4 (the owner, 2026-12-08: the hook is Ida's carbon): the doorstep on every won run, Ida and Dot on one picture.
  // Regression (Her Mark stage 1's look, defect 3): the doorstep followed the Ledger alone, so "Nothing now, Ma." needed
  // the documents. The court plays just before it, Augie's narration saying what voided her carbon.
  it("the Ledger, the court, then Ida's doorstep on every won run, then the last image by joe_put_down", () => {
    const court = [{ name: "Augie", says: "I swore to what I'd witnessed, and the court threw out every debt in his books.", narrated: true }];
    const doorstep = [{ name: "Ida Pruitt", says: "What's it say?" }, { name: "Dot Pruitt", says: "Nothing now, Ma." }];
    const plain = endingPanels(noir, run([]));
    expect(plain.map((p) => p.panel)).toEqual(["panel.ledger", "panel.end.court", "panel.doorstep_home", "panel.last_image"]);
    expect(plain[1]!.lines).toEqual(court);
    expect(plain[2]!.lines).toEqual(doorstep);
    const home = endingPanels(noir, run(["joe_put_down"]));
    expect(home.map((p) => p.panel)).toEqual(["panel.ledger", "panel.end.court", "panel.doorstep_home", "panel.last_image_alone"]);
    expect(home.map((p) => p.lines)).toEqual([[], court, doorstep, []]);
  });

  it("reads the anchor's ending as it was written, one line or none a picture (its content hash is pinned)", () => {
    const anchorRun = (flags: string[]): RunState => ({ ...initialRun(anchor, { seed: seed(1), difficulty: "regular", forced: {} }), flags: flags as FlagId[] });
    const slot = anchor.content.acts[2]!.ending![1]![0]!;
    const said = slot.says !== null && "who" in slot.says ? slot.says.says : null;
    expect(endingPanels(anchor, anchorRun(["dot_willing"])).map((p) => p.lines)).toEqual([[], [{ name: "Dot Pruitt", says: said }], []]);
    expect(endingPanels(anchor, anchorRun([])).map((p) => p.lines)).toEqual([[], [], []]);
  });
});

describe("the Man in the Rain remembers how he went", () => {
  it("Say his name fills by naming him (he walks) or by his defeat (joe_put_down)", () => {
    const say = stepOf(content.cases["the_man_in_the_rain" as CaseDef["id"]], "say_his_name");
    expect(say.goals[0]).toEqual({ goal: "defeat", enemy: { cast: "the man in the rain" } });
    expect(JSON.stringify(say.onFill)).toContain("joe_put_down");
  });
});
