// Act 3 as story v2 C8 and C9 rebuild it (Her Mark 4c), in the words table's words: the Ball served on Ashworth, Discovery
// in the Reading Room with the book, Graves in Ashworth's Mirrors, every find of the kit (rule 190), and the people the
// art run painted and the wave stages. The house (C10) is house.test.ts's.

import { describe, expect, it } from "vitest";
import type { CaseDef, CaseId, FlagId, Person } from "@yard/core";
import { caseSteps, createLog, newRun, peopleAt, seed, startDay } from "@yard/core";
import { exhibitFlags } from "../src/exhibits.ts";
import { content, noir } from "../src/index.ts";
import { BALL_EXHIBITS } from "../src/act3/spine.ts";
import { enc, printed, start } from "./verify/helpers.ts";

const caseOf = (id: string): CaseDef => {
  const c = content.cases[id as CaseId];
  if (c === undefined) throw new Error(`no case ${id}`);
  return c;
};
const DUCKS = Array<string>(12).fill("duck");
const peopleIn = (c: CaseDef): Person[] => c.beats.flatMap((_, i) => peopleAt(c, i));

describe("the Ball (story v2 C8): Serve the papers, served on Ashworth", () => {
  const ball = caseOf("the_civic_improvement_ball");
  const serve = (flags: readonly string[]) => enc(start(noir, { case: ball.id, deck: DUCKS, flags: [...flags] })).progress.beats[0]!.steps[0]!;
  const exhibits = (n: number) => BALL_EXHIBITS.slice(0, n);

  it("asks 5 of boot or lips, and starts at 0, 2 and 3 with 0, 2 and 5 exhibits, and 1 more with lapel_lamp (rule 141)", () => {
    const step = caseSteps(ball).find((s) => s.key === "serve_the_papers")!;
    expect([step.name, printed(step.goals)]).toEqual(["Serve the papers", [{ goal: "symbols", accepts: ["boot", "lips"], count: 5 }]]);
    expect([0, 2, 5].map((n) => serve(exhibits(n)).placed)).toEqual([0, 2, 3]);
    expect([0, 2, 5].map((n) => serve([...exhibits(n), "lapel_lamp"]).placed)).toEqual([1, 3, 4]);
    // Every exhibit and the pin: still 3 from the group, so 4.
    expect(serve([...BALL_EXHIBITS, "lapel_lamp"]).placed).toBe(4);
  });

  // Story v2 C1 (Her Mark 4d): sal_page, the plan's eighth exhibit, which wave c's ruling 9 left for Act 1's C1.
  it("starts from the exhibits Acts 1 and 2 set, each a flag of the game with a name, at 1 each up to 3", () => {
    // Those the cases set, and those a kind of lead or a caller gives (exhibits.ts).
    expect([...BALL_EXHIBITS].sort()).toEqual(["coyle_pages", "hill_signed", "letter_found", "payroll_figure", "plates_read", "sal_page", "sorkin_tickets", "survey_read", "sids_testimony", "burial_slip", ...exhibitFlags.map((f) => f.id)].sort());
    for (const f of BALL_EXHIBITS) expect(content.flags[f as FlagId]?.name, f).toBeDefined();
    const step = caseSteps(ball).find((s) => s.key === "serve_the_papers")!;
    expect(step.startFrom).toEqual([{ flags: BALL_EXHIBITS, amount: 1, cap: 3 }]);
    expect(step.startProgress).toEqual([{ flag: "lapel_lamp", amount: 1 }]);
  });

  // Story v2 C1 (Her Mark 4d): a run that closed Big Sal (his close sets sal_page, act1-leads.test.ts) starts the papers
  // one higher while it holds fewer than three other exhibits; with three the cap holds.
  it("starts one higher for Big Sal's ledger page beside two other exhibits, and no higher beside three", () => {
    const others = BALL_EXHIBITS.filter((f) => f !== "sal_page");
    expect(serve(others.slice(0, 2)).placed).toBe(2);
    expect(serve([...others.slice(0, 2), "sal_page"]).placed).toBe(3);
    expect(serve(others.slice(0, 3)).placed).toBe(3);
    expect(serve([...others.slice(0, 3), "sal_page"]).placed).toBe(3);
  });

  // Task item 2 and the split's rulings 5 and 7 (the look, "He is alive again"): the built Ball stood the person Hale at
  // the lectern under his name. Now nobody named Hale stands in it; Ashworth is at the lectern, his portrait beside him.
  it("stands no one named Hale; Ashworth at the lectern is the step's subject and says both his lines as a person", () => {
    const named = peopleIn(ball).map((p) => content.people[p.who]!.name);
    expect(named.filter((n) => /\bHale\b/.test(n))).toEqual([]);
    expect(peopleIn(ball).some((p) => p.who === "hale")).toBe(false);
    expect(ball.people).toEqual([
      { who: "ashworth", at: { x: 0.88, lift: 0.08 }, figure: "person.ashworth_lectern" },
      { who: "hale_crepe", at: { x: 0.52, lift: 0.08 } },
    ]);
    // The Her Mark 4c look, finding 7: at 0.84 the footman, the second of the two in the room (the stage's row of two
    // stands at 0.62 and 0.77), stood in front of the lectern and hid half of Ashworth. He stands clear of that spot by
    // a figure's width.
    expect(ball.enemies).toHaveLength(2);
    const lectern = ball.people[0]!.at;
    expect(typeof lectern === "number" ? lectern : lectern.x).toBeGreaterThanOrEqual(0.77 + 0.1);
    const serve = ball.beats[0]!.steps[0]!;
    expect(serve.subject).toEqual({ person: "ashworth" });
    expect(ball.opening).toEqual({ who: { by: "person", person: "ashworth" }, says: "Ambrose Hale gave his whole life to this city." });
    expect(serve.line).toEqual({ who: { by: "person", person: "ashworth" }, says: "Thank you, Mr. Sloane. I'll read every word." });
    // Beat 2 opens on the wordless panel, with nobody at the lectern: he has gone into the glass.
    const dark = ball.beats[1]!;
    expect([dark.panel, dark.line, peopleAt(ball, 1).map((p) => p.who)]).toEqual(["panel.ball", undefined, ["hale_crepe"]]);
    expect(content.people["ashworth" as never]!.name).toBe("Alderman Ashworth");
  });

  it("turns the way out into Back away from the mirror as the papers are served, and brings the glass's wave", () => {
    const serve = ball.beats[0]!.steps[0]!;
    expect(printed(serve.onFill)).toEqual([{ op: "call" }, { op: "rewriteStep", step: { step: "key", key: "out_the_side_door" }, to: { name: "Back away from the mirror", goals: [{ goal: "symbols", accepts: ["book"], count: 2 }], onFill: [], startProgress: [] } }]);
  });
});

describe("Discovery (story v2 C8): the Reading Room gives the book", () => {
  const room = caseOf("the_reading_room");

  it("Read one more page names Joe and pays a second card choice (rule 41, STORY 10.3)", () => {
    expect(room.optional).toEqual({
      key: "page_nine", name: "Read one more page", goal: { goal: "symbols", accepts: ["lens"], count: 1 },
      reward: [{ op: "setFlag", flag: "joe_named" }, { op: "reward", grant: { grant: "card", tier: "normal" } }],
    });
  });

  it("gives the book, the Trust's books, on page one's picture; sets no flag as it closes", () => {
    expect(room.find).toEqual({ kind: "book", name: "The Trust's books", picture: "piece/page_one" });
    expect(room.onClose).toEqual([]);
    expect(Object.keys(content.flags)).not.toContain("rent_roll_read");
  });

  it("seats Dot at the long table with the ledgers in every beat, the books her step is worked on", () => {
    expect(room.beats.map((_, i) => peopleAt(room, i))).toEqual([[{ who: "dot", at: 0.08, figure: "person.dot_ledgers" }], [{ who: "dot", at: 0.08, figure: "person.dot_ledgers" }]]);
  });
});

describe("Ashworth's Mirrors (story v2 C9): Graves at the door", () => {
  const mirrors = caseOf("ashworths_mirrors");
  const graves = content.enemies["graves" as never]!;

  it("Graves waits in the hall, says the opening, and is the step to defeat", () => {
    expect(mirrors.opening?.who).toEqual({ by: "enemy", enemy: "graves" });
    expect(mirrors.waves[0]!.enemies.map((e) => e.enemy)).toEqual(["graves"]);
    expect(mirrors.waves[0]!.waits).toBeDefined();
    const defeat = caseSteps(mirrors).find((s) => s.key === "defeat_graves")!;
    expect([defeat.name, defeat.goals]).toEqual(["Defeat Graves", [{ goal: "defeat", enemy: "graves" }]]);
    expect(caseSteps(mirrors).map((s) => s.key)).not.toContain("defeat_alderman_ashworth");
  });

  // Carving Knife 18 since Her Mark 5's whole run (2026-12-12): Act 3's hits a quarter more.
  it("is the elite Graves, 100 HP: Look You Over, then Carving Knife 18, Bar the Door, Carving Knife, Ring for Help", () => {
    expect([graves.name, graves.role, graves.hp, graves.acts]).toEqual(["Graves", "elite", 100, [3]]);
    const name = (id: string) => graves.pattern.actions.find((a) => a.id === id)!.name;
    expect(graves.pattern.opener.map(name)).toEqual(["Look You Over"]);
    expect(graves.pattern.then.kind === "cycle" ? graves.pattern.then.order.map(name) : []).toEqual(["Carving Knife", "Bar the Door", "Carving Knife", "Ring for Help"]);
    expect(graves.pattern.actions.find((a) => a.id === "carving_knife")!.effect).toEqual([{ op: "attack", amount: 18, times: 1 }]);
    expect(graves.pattern.actions.find((a) => a.id === "ring_for_help")!.effect).toEqual([{ op: "summon", enemy: "guest_from_below", count: 1, upTo: 1 }]);
    expect(graves.pattern.swaps.map((s) => [s.when, name(s.to)])).toEqual([
      // Once the mirror is broken nobody comes out of it for him.
      [{ swap: "stepFilled", step: "break_it" }, "Hesitate"],
      [{ swap: "flag", flag: "letter_found" }, "Hesitate"],
      [{ swap: "flag", flag: "letter_burned" }, "Stand Firm"],
    ]);
  });
});

describe("the finds (story v2 C9, rule 190): what each case gives the kit", () => {
  const finds = Object.values(content.cases).filter((c) => c.find !== undefined);

  it("names each by the words table, each a kind and a picture", () => {
    expect(Object.fromEntries(finds.map((c) => [c.id, c.find]))).toEqual({
      the_reading_room: { kind: "book", name: "The Trust's books", picture: "piece/page_one" },
      lot_thirty_one: { kind: "book", name: "The Trust's books", picture: "piece/page_one" },
      the_midnight_reading: { kind: "chant", name: "The last hymn on the air" },
      the_man_in_the_rain: { kind: "chalk", name: "Yellow chalk" },
      the_lamplighters_round: { kind: "candle", name: "A lamplighter's taper", picture: "piece/taper" },
      stop_press: { kind: "chant", name: "A hymn verse" },
      ashworths_mirrors: { kind: "bell", name: "A service bell" },
      the_athenaeum_choir: { kind: "chant", name: "The choir's hymn" },
      every_death_in_harrow: { kind: "candle", name: "A black candle" },
      rats_in_the_coal_cellar_act3: { kind: "candle", name: "A tallow candle", picture: "piece/tallow" },
      coffee_in_the_jungle_act3: { kind: "chalk", name: "Tuesday's chalk", picture: "piece/tuesday_chalk" },
      the_last_car_up_the_hill_act3: { kind: "bell", name: "A trolley bell", picture: "piece/trolley_bell" },
    });
  });

  it("are in Act 3 only: the two midpoints, seven pool and street cases and the three elites; the Ball, the truck and the house carry none", () => {
    expect(finds.every((c) => c.act === 3)).toBe(true);
    expect(finds.filter((c) => c.tier === "elite").map((c) => c.id).sort()).toEqual(["ashworths_mirrors", "every_death_in_harrow", "the_athenaeum_choir"]);
    expect(finds.filter((c) => c.tier === "normal" && c.id !== "the_reading_room" && c.id !== "lot_thirty_one")).toHaveLength(7);
    for (const id of ["the_civic_improvement_ball", "a_truck_off_pier_nine_act3"]) expect(caseOf(id).find, id).toBeUndefined();
    expect(Object.values(content.cases).filter((c) => c.tier === "boss" && c.find !== undefined)).toEqual([]);
  });
});

describe("the people the art run painted, staged (story v2 C9, the split's rulings 13 and 14)", () => {
  it("the laundry truck has its own driver, the steps' subject, not Act 1's", () => {
    const truck = caseOf("a_truck_off_pier_nine_act3");
    expect(peopleIn(truck).map((p) => p.who)).toEqual(["laundry_driver", "laundry_driver", "laundry_driver"]);
    expect(caseSteps(truck).flatMap((s) => (s.subject !== undefined && "person" in s.subject ? [s.subject.person] : []))).toEqual(["laundry_driver", "laundry_driver"]);
  });

  it("the marked man stands on the Last Car, and Spot the marked man is worked on him", () => {
    const car = caseOf("the_last_car_up_the_hill_act3");
    expect(car.people.map((p) => p.who)).toEqual(["marked_man"]);
    expect(caseSteps(car).find((s) => s.key === "spot_the_marked_man")!.subject).toEqual({ person: "marked_man" });
  });

  it("the black candle stands at Every Death in Harrow, where the art run staged it", () => {
    expect(caseOf("every_death_in_harrow").people).toEqual([{ who: "black_candle", at: 0.46 }]);
  });

  it("names each with the words written for it under VOICE.md", () => {
    const name = (id: string) => content.people[id as never]!.name;
    expect(["ashworth", "hale_crepe", "laundry_driver", "marked_man", "black_candle"].map(name)).toEqual(["Alderman Ashworth", "The mayor's portrait", "The laundry driver", "The marked man", "The black candle"]);
  });
});

// The Her Mark 4c look, finding 3: A Truck Off Pier Nine came on day 5 and again on day 11 with the same driver saying
// the same words, and the Dead Cart's widow on days 9, 10 and 11. Each of Act 3's street cases tells one event (C9 gave
// each its own person), so each is `once` (rule 122): it comes back only when no unplayed street case of the act is left.
describe("Act 3's street (rule 122): each tells one event, so none comes back while another is fresh", () => {
  it("marks every Act 3 street case once, and no other act's", () => {
    const street = Object.values(content.cases).filter((c) => c.street);
    expect(street.filter((c) => c.act === 3).every((c) => c.once === true)).toBe(true);
    expect(street.filter((c) => c.act === 3)).toHaveLength(6);
    expect(street.filter((c) => c.act !== 3 && c.once === true).map((c) => c.id)).toEqual([]);
    expect(Object.values(content.cases).filter((c) => !c.street && c.once !== undefined).map((c) => c.id)).toEqual([]);
  });

  it("the truck, played on day 5, is never day 10's street lead while another street case is unplayed", () => {
    const act = content.acts[2]!;
    const truckCase = "a_truck_off_pier_nine_act3" as CaseId;
    const truck = act.street.find((l) => { const t = content.leads[l]!.target; return t.kind === "case" && t.case === truckCase; })!;
    expect(truck).toBeDefined();
    const drawn = new Set<string>();
    for (let n = 1; n <= 80; n++) {
      const s = newRun(noir, { seed: seed(n), difficulty: "regular" });
      s.run.act = 3;
      s.run.day = 10;
      s.run.leads = [];
      // Every pool lead offered already, so the day's new lead is a street lead (rule 149).
      s.run.offered = [...act.pool, act.midpoint, ...act.elites];
      s.run.closed = [truckCase];
      startDay({ game: noir, state: s, log: createLog(false) });
      for (const l of s.run.leads) drawn.add(l.lead);
    }
    expect(drawn.has(truck)).toBe(false);
    expect([...drawn].every((l) => act.street.includes(l as never))).toBe(true);
    expect(drawn.size).toBeGreaterThan(3);
  });
});
