// Acts 2 and 3 (docs/yard/noir/bible/acts/act2-staged.md, act3-staged.md, run-whole.md, 2026-12-06): the counts the
// plan budgets, and the mechanisms the acts brought to the engine, each held to the case that uses it.

import { describe, expect, it } from "vitest";
import type { ActionId, CaseDef, EnemyId, FlagId, RunState } from "@yard/core";
import { caseSteps, createLog, encSim, endingPanels, initialRun, progressSteps, refreshSwappedIntents, seed } from "@yard/core";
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
  it("Act 2: 8 regular types of its own and Act 1's Goon, 3 elites, 1 boss; 3 spine cases, 9 variant cases, 8 street cases; 1 chain and 1 consequence lead", () => {
    expect(regulars(2).filter((e) => e.acts.length === 1)).toHaveLength(8);
    expect(regulars(2).map((e) => e.id)).toContain("goon");
    expect(Object.values(content.enemies).filter((e) => e.acts.includes(2) && e.role === "elite")).toHaveLength(3);
    expect(Object.values(content.enemies).filter((e) => e.acts.includes(2) && e.role === "boss")).toHaveLength(1);
    expect(casesOf(2).filter((c) => !c.street)).toHaveLength(12);
    expect(casesOf(2).filter((c) => c.street)).toHaveLength(8);
    expect(leadsOf(2).filter((l) => l.kind === "followUp")).toHaveLength(1);
    expect(leadsOf(2).filter((l) => l.cold.cold === "consequence")).toHaveLength(1);
  });

  it("Act 3: 7 regular types of its own beside the shared Sewer Rat, 3 elites, Hale and his Shadow; 4 spine cases (two boss forms), 6 variant cases, 8 street cases; no chain, no consequence", () => {
    expect(regulars(3).filter((e) => e.acts.length === 1 && e.id !== "hales_shadow")).toHaveLength(7);
    expect(regulars(3).map((e) => e.id)).toContain("sewer_rat");
    expect(Object.values(content.enemies).filter((e) => e.acts.includes(3) && e.role === "elite")).toHaveLength(3);
    expect(casesOf(3).filter((c) => !c.street)).toHaveLength(10);
    expect(casesOf(3).filter((c) => c.tier === "boss").map((c) => c.id).sort()).toEqual(["the_long_stair", "the_spur"]);
    expect(casesOf(3).filter((c) => c.street)).toHaveLength(8);
    expect(leadsOf(3).filter((l) => l.kind === "followUp" || l.cold.cold === "consequence")).toEqual([]);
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

describe("the flood reads its water (meterFilled, run-whole.md section 9: Build it)", () => {
  it("Dunne opens the sluice on turn 1, so the water does 3 + 2 when the room acts", () => {
    const s0 = start(noir, { case: "sluice_gate_nine", deck: DUCKS });
    const before = s0.run.hp;
    const s = end(noir, s0);
    expect(enc(s).progress.meter?.filled).toBe(1);
    // Dunne's Open the Sluice hits nothing; the Sandhog's Pick 9 and the flood's 7.
    expect(before - s.run.hp).toBe(9 + 5);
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
  // Found playing the text game (acts-build, 2026-12-06): the Guest from Below that Serve the subpoena calls out of the
  // mirror left at once, by its own "when any step fills", reacting to the step that brought it.
  it("the Ball's rupture: the Faceless Guest that serving the subpoena calls stays in the room", () => {
    const s0 = start(noir, { case: "the_civic_improvement_ball", deck: Array<string>(12).fill("sweet_talk"), flags: ["lapel_lamp"] });
    const s = end(noir, s0, [1, 2]);
    expect(enc(s).progress.beats[0]!.steps[0]!.filled).toBe(true);
    expect(enc(s).enemies.map((e) => e.enemy)).toContain("guest_from_below");
  });
});

describe("Mayor Hale: the lamp's swaps cover each action's case form (act3-staged.md section 2.4)", () => {
  // Found by the wiki's simulated fights (2026-12-06, the first random play to reach that order): with Dot talked down
  // (her swapAction, Harrow Endures -> Harrow Endures, Alone), smashing the black lamp left "Harrow Endures, Alone" on
  // show, 1 Grit, where the lamp makes Harrow Endures "Harrow Remembers", 12 twice.
  it("Harrow Endures, Alone on show becomes Harrow Remembers once the lamp is smashed", () => {
    const s = edit(start(noir, { case: "the_long_stair", deck: DUCKS }), (c) => {
      const e = enc(c);
      e.swaps.push({ actor: { actor: "enemy", enemy: "hale" as EnemyId }, from: "harrow_endures" as ActionId, to: "harrow_endures_alone" as ActionId });
      e.enemies.find((x) => x.enemy === "hale")!.intent = { action: "harrow_endures_alone" as ActionId, hesitate: false };
      progressSteps(e.progress).find((x) => x.key === "smash_the_black_lamp")!.filled = true;
    });
    refreshSwappedIntents(encSim({ game: noir, state: s, log: createLog(false) }));
    expect(enc(s).enemies.find((x) => x.enemy === "hale")?.intent?.action).toBe("harrow_remembers");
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
    const home = endingPanels(noir, run(["dot_willing", "joe_put_down"]));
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
