// Case pages and the flags page say, in plain sentences, what the content does.

import { describe, expect, it } from "vitest";
import type { ActNo, CaseDef, CaseId, CaseTier, Game, PatternDef } from "@yard/core";
import { actionId, enemyId, enemyMaxHp, dollars, fightHeal, observe, stepKey } from "@yard/core";
import { noir } from "@yard/content-noir";
import { renderObservation } from "@yard/protocol";
import { encounterState } from "@yard/sim";
import { game as delve } from "../../../games/delve/content/index.ts";
import { plainSentence } from "../src/behaviour.ts";
import { caseFacts, describeScene, describeWaves, flagFacts, foesOf, openingFlags, paysText } from "../src/cases.ts";
import { foesSaid } from "../src/plan/words.ts";

const scene = (id: string) => describeScene(noir, noir.content.cases[id as CaseId]!.scene.pattern!).sentences.map(plainSentence);

describe("Scene sentences", () => {
  // Encounter v2 batch B2 (2026-12-04) gave the Ashworth study's lights to the Butler, and the maintainer's ruling 27
  // (2026-12-04) the trolley's car barn to the wave that boards there: the sentence for a Scene's one turn is read off a
  // pattern made for it.
  it("say what the Scene does on which turn, and that it does nothing otherwise", () => {
    const quiet = { id: actionId("quiet"), name: "Quiet", effect: [] };
    const barn = { id: actionId("the_car_barn"), name: "The car barn", effect: [{ op: "setFlag" as const, flag: "fire_unanswered" as never }] };
    const third: PatternDef = { actions: [quiet, barn], opener: [quiet.id, quiet.id, barn.id], then: { kind: "cycle", order: [quiet.id] }, swaps: [] };
    expect(describeScene(noir, third).sentences.map(plainSentence)[0]).toMatch(/^Turn 3: The car barn: /);
    expect(describeScene(noir, third).sentences.map(plainSentence)[1]).toBe("On other turns it does nothing.");
  });

  it("say what a wave does the first time it comes in (ruling 27: the car barn as the dry agents board)", () => {
    const facts = caseFacts(noir).find((c) => c.def.id === "rye_on_the_trolley_act2")!;
    // Wave 1: wave 0 is the man the calendar brings from day 9 (rule 185).
    // The Rewrite by its step's name (Words.rewriteBy, 4d item 3), where the chassis says "Rewrite step 2 to 6 of key or book".
    expect(facts.waves[1]).toContain('The first time it comes in, "Before the next stop" turns into "Off at the car barn" (6 of key or book).');
  });

  it("word a repeating Scene and a swap into doing nothing", () => {
    // tune-summons (2026-12-06; the owner, BRIEF 5.13): the drain keeps up to 4 rats, was 6.
    expect(scene("wine_cellar")).toEqual(["Every turn, at random: 1 Sewer Rat arrives, up to 4 Sewer Rats (about 50%) or 2 Sewer Rats arrive, up to 4 Sewer Rats (about 50%)."]);
    // The Jungle's Scene as it stood before batch B2: a second Buzzard on turn 1, sent away by "Not a bull".
    const arrive = { id: actionId("second_buzzard"), name: "Another Buzzard", effect: [{ op: "summon" as const, enemy: enemyId("jungle_buzzard"), count: 1, upTo: null }] };
    const quiet = { id: actionId("quiet"), name: "Quiet", effect: [] };
    const swapping: PatternDef = { actions: [arrive, quiet], opener: [arrive.id], then: { kind: "cycle", order: [quiet.id] }, swaps: [{ when: { swap: "stepFilled", step: stepKey("not_a_bull") }, from: arrive.id, to: quiet.id }] };
    expect(describeScene(noir, swapping).sentences.map(plainSentence)).toContain("Once the step “Not a cop” has filled, it does nothing in place of 1 Jungle Buzzard arrives.");
  });

  // Review R37: a Scene's pick goes through the same odds as an enemy's, so its first pick is given apart too.
  it("give a random Scene's first turn apart when its odds differ from the later turns'", () => {
    const pattern = noir.content.cases["wine_cellar" as CaseId]!.scene.pattern!;
    if (pattern.then.kind !== "pick") throw new Error("the Wine Cellar's Scene picks at random");
    const [one, two] = pattern.then.options;
    const notTwice = { ...pattern, then: { kind: "pick" as const, options: [one!, { ...two!, notTwice: true }] as const } };
    expect(describeScene(noir, notTwice).sentences.map(plainSentence)).toEqual([
      "Turn 1, at random: 1 Sewer Rat arrives, up to 4 Sewer Rats (about 50%) or 2 Sewer Rats arrive, up to 4 Sewer Rats (about 50%).",
      "From turn 2 on, at random: 1 Sewer Rat arrives, up to 4 Sewer Rats (about 65%) or 2 Sewer Rats arrive, up to 4 Sewer Rats (about 35%).",
      "It never does Rats twice in a row.",
    ]);
  });
});

describe("wave sentences (rules 176-182)", () => {
  const facts = caseFacts(noir);
  const waves = (id: string) => facts.find((c) => c.def.id === id)!.waves;

  it("say when each later wave comes in on its own, who it brings, and what clearing the room does after the last", () => {
    expect(waves("somebodys_been_in_her_room")).toEqual([
      "Turn 2, or sooner if the room is cleared (rule 180): 1 Ragpicker comes in.",
      "Turn 4 or 5, by a coin tossed as turn 3's intents show (rule 178), or sooner if the room is cleared (rule 180): 1 Ragpicker and 1 Mugger come in. It is the last wave: clear the room after it and the case is passed (rule 181).",
    ]);
    // Rule 176: Talk terms calls the next wave, and Big Sal, one of a kind, is named alone.
    expect(waves("big_sals_back_office")).toEqual([
      "Turn 2, or sooner if the room is cleared (rule 180) or a step calls the next wave (“Talk terms”, rule 176): Big Sal comes in.",
      "Turn 5 or 6, by a coin tossed as turn 4's intents show (rule 178), or sooner if the room is cleared (rule 180) or a step calls the next wave (“Talk terms”, rule 176): 1 Goon and 1 Mugger come in (the Mugger from day 9 (rule 185)). It is the last wave, and it comes in again each time the room is cleared, up to 40 times, stronger each time no step has filled in between (rule 182).",
    ]);
    expect(waves("the_ledger_cage")).toEqual(["When the room is cleared (rule 180): 2 Ragpickers come in. It is the last wave, and it comes in again each time the room is cleared, up to 40 times, stronger each time no step has filled in between (rule 182)."]);
    // Encounter v2 batch B2: the bulls one at a time, and the Goon a wave of his own between them (wave 0 the razor man
    // the calendar brings from day 9, rule 185).
    expect(waves("the_jungle_under_the_viaduct")[0]).toBe("Turn 2, or sooner if the room is cleared (rule 180): 1 Mack comes in (the Mack from day 9 (rule 185)).");
    expect(waves("the_jungle_under_the_viaduct")[2]).toBe("When the room is cleared (rule 180): 1 Goon comes in (the Goon only if nobody answered the fire on Tar Street).");
    expect(waves("smoke_over_tar_street")).toEqual([]);
  });
});

// Regression (review R33): a step's on-fill effect (rule 138) was on no page, then on case pages in the wiki's own
// words, without the swaps the screen names ("Every Debtor flees").
// Regression (2026-12-22, hyperdraft's readers of Delve!): one who planned a run had to open the page of every fight of an
// act for its foes and how much each can take.
describe("a fight's foes in a line", () => {
  const { cases, enemies } = noir.content;
  const line = (c: CaseDef): string => foesSaid(c.name, foesOf(noir, c), { health: "HP", named: (f) => f.name });
  // One day's health, whatever the content's own cellar has by the day (`grows`): the test below reads a case that grows.
  const { grows: _, ...base } = cases["wine_cellar" as CaseId]!;
  const slot = (enemy: string, more: Partial<CaseDef["enemies"][number]> = {}): CaseDef["enemies"][number] => ({ enemy: enemyId(enemy), cast: null, ownStep: null, ...more });
  const plain: CaseDef = { ...base, name: "A Room", enemies: [], waves: [], scene: { ...base.scene, pattern: null } };
  const hp = (id: string, difficulty: "regular" | "hard", c: CaseDef = plain): number => enemyMaxHp(noir, { difficulty, day: 1 }, enemies[enemyId(id)]!, c);

  it("names each kind once with its number, and its health on Hard only where that is another", () => {
    const rat = hp("sewer_rat", "regular"), man = hp("victor", "regular");
    expect(hp("sewer_rat", "hard")).toBe(rat);
    expect(hp("victor", "hard")).not.toBe(man);
    expect(line({ ...plain, enemies: [slot("sewer_rat"), slot("victor"), slot("sewer_rat")] })).toBe(`Sewer Rat ×2 (${rat} each), Victor (${man}, on Hard ${hp("victor", "hard")}).`);
  });

  it("says of those who come in later when they do, and of one who may not come at all when he does", () => {
    const rat = hp("sewer_rat", "regular");
    const waves = [{ ...base.waves[0]!, turn: 2, enemies: [slot("sewer_rat")] }, { ...base.waves[0]!, turn: null, enemies: [slot("sewer_rat", { ifFists: 3 })] }] as CaseDef["waves"];
    expect(line({ ...plain, enemies: [slot("sewer_rat")], waves })).toBe(`Sewer Rat (${rat}). On turn 2, or once the room is clear: Sewer Rat (${rat}). Once the room is clear: Sewer Rat (${rat}, only if you have closed 3 ordinary cases by beating everybody).`);
  });

  // 2026-12-23: core's `hardWaves`.
  it("says of those who come in on Hard alone that it is so, with Hard's health, in the line and among the waves", () => {
    const c: CaseDef = { ...plain, enemies: [slot("sewer_rat")], hardWaves: [{ ...base.waves[0]!, turn: 2, enemies: [slot("victor")] }] };
    expect(line(c)).toBe(`Sewer Rat (${hp("sewer_rat", "regular")}). On Hard, on turn 2, or once the room is clear: Victor (${hp("victor", "hard")}).`);
    expect(describeWaves(noir, c)).toEqual([expect.stringMatching(/^On Hard, as turn 2 starts, or sooner if the room is cleared \(rule 180\): Victor comes in\. It is the last wave/)]);
  });

  // 2026-12-23: the one more foe of Delve!'s ordinary rooms may stand there before the room's own second wave has come.
  it("calls no wave the last while one before it still waits for the cleared room", () => {
    const said = (id: string) => describeWaves(delve, delve.content.cases[id as never]!);
    const both = said("delve_fight_8"), alone = said("delve_fight_13");
    expect([both.length, alone.length]).toEqual([2, 1]);
    expect(both[0]).toMatch(/ It is the last wave on Regular\.$/);
    expect(both[1]).toMatch(/^On Hard, as turn 2 starts, .* The fight is won once the room is clear and nobody is left to come \(rule 181\)\.$/);
    expect(alone[0]).toContain("It is the last wave: clear the room after it and the fight is won (rule 181).");
  });

  it("names those a move of the fight calls in, where none of them is there already", () => {
    // The Ragman's own move brings Debtors.
    const man = `The Ragman (${hp("ragman", "regular")}, on Hard ${hp("ragman", "hard")})`, debtor = `Debtor (${hp("debtor", "regular")})`;
    expect(line({ ...plain, enemies: [slot("ragman")] })).toBe(`${man}. May be called in: ${debtor}.`);
    expect(line({ ...plain, enemies: [slot("ragman"), slot("debtor")] })).toBe(`${man}, ${debtor}.`);
  });

  it("gives the health of the first and the last day a foe may be met on, where a later day has more", () => {
    const on = (c: CaseDef, day: number): number => enemyMaxHp(noir, { difficulty: "regular", day }, enemies[c.enemies[0]!.enemy]!, c);
    const grows = Object.values(cases).filter((c) => c.grows !== undefined && c.enemies.length > 0).find((c) => on(c, c.grows!.days[1]) > on(c, c.grows!.days[0]))!;
    const [first, last] = grows.grows!.days;
    expect(foesOf(noir, grows)[0]!.foes[0]!.health).toBe(`${on(grows, first)} to ${on(grows, last)}`);
  });

  it("gives the health the game's own module sets a foe to in this fight (2026-12-23, Only Skating's Bailiffs)", () => {
    const c = { ...plain, enemies: [slot("ragman")] };
    expect(foesOf(noir, c, (id, at) => (id === "ragman" && at === c.id ? "160" : null))[0]!.foes[0]).toMatchObject({ health: "160" });
    expect(foesOf(noir, c, () => null)).toEqual(foesOf(noir, c));
  });

  it("says the health alone of one who gives the fight its name, and nothing of a fight with nobody in it", () => {
    const alone = { ...plain, name: enemies[enemyId("victor")]!.name, enemies: [slot("victor")] };
    expect(line(alone)).toBe(`${hp("victor", "regular")} HP, on Hard ${hp("victor", "hard")}.`);
    expect(foesOf(noir, plain)).toEqual([]);
  });
});

describe("on-fill sentences", () => {
  const facts = caseFacts(noir);
  const steps = (id: string) => facts.find((c) => c.def.id === id)!.steps;

  it("are the screen's, swaps included", () => {
    // The steps and moves by the words table's names (2026-12-09).
    expect(steps("the_ledger_cage").find((s) => s.name === "Read out their debts")!.onFill).toBe("When it fills, every Debtor flees and the Ragman fights another way.");
    // tune-midcheck T1 (2026-12-06): on the Roofs he is warned, and the swaps are already his from turn 1.
    expect(steps("the_roofs").find((s) => s.name === "Read out their debts")!.onFill).toBe("When it fills, every Debtor flees.");
    expect(steps("sorkins_vault").find((s) => s.name === "Read out their debts")!.onFill).toBe("When it fills, every Debtor flees and the Ragman fights another way.");
    expect(steps("smoke_over_tar_street").find((s) => s.name === "The jammed door")!.onFill).toBe("When it fills, the Fire does “Flames: 8 damage to you” instead of “Smoke: 4 damage to you”.");
    expect(steps("big_sals_back_office").find((s) => s.name === "Talk terms")!.onFill).toBe("When it fills, the next wave comes in.");
    expect(steps("the_jungle_under_the_viaduct")[0]!.onFill).toBe("When it fills, every Jungle Buzzard flees and every Pickpocket flees.");
  });

  it("are printed word for word on the text screen of each case's first turn", () => {
    const deck = noir.content.starterDeck.map((card) => ({ card, upgraded: false }));
    const withOnFill = facts.filter((c) => c.steps.some((s) => s.onFill !== null));
    // Batches B3 and B4 (2026-12-04): the coal chute blocked stops the rats (a Scene swap,
    // rule 139), and Stanley walks when he is talked out.
    expect(withOnFill.filter((c) => c.def.act === 1).map((c) => c.def.id)).toEqual(expect.arrayContaining([
      "big_sals_back_office", "rats_in_the_coal_cellar_act1", "shell_game_act1", "smoke_over_tar_street", "sorkins_vault",
      "the_jungle_under_the_viaduct", "the_ledger_cage", "the_roofs", "the_school_on_cable_street",
    ]));
    for (const c of withOnFill) {
      const screen = renderObservation(observe(noir, encounterState(noir, { caseId: c.def.id, difficulty: "regular", soured: false, deck, relics: [], flags: openingFlags(noir, c.def), hp: 70 }, 7))).split("\n");
      // The Tin Derby deals its horses' symbols, so the page can't name them and the screen does. The page says a step's
      // size on both settings ("3 (4 on Hard)") and the screen the one being played.
      const line = (s: (typeof c.steps)[number]) => (l: string) => l.includes(`${s.name}: ${s.text.replace(/the symbol it is dealt.*$/, "").replace(/ \(\d+ on Hard\)/g, "")}`);
      for (const s of c.steps) if (s.onFill !== null) expect(screen.find(line(s)), c.def.id).toMatch(new RegExp(`\\. ${s.onFill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`));
    }
  });
});

describe("case facts", () => {
  const ashworth = caseFacts(noir).find((c) => c.def.id === "ashworth_study")!;

  it("name every lead that reaches the case, and its route", () => {
    expect(ashworth.reachedBy).toEqual([
      "“Mr. Ashworth's Letter”, a follow-up lead, which joins the board when you close Down in the Wine Cellar, by its route “The Ashworth Study” (the other route closes, rule 147): open 2 days on Regular, and if it goes cold: The butler burns the letter.",
      "Its lead can come as Quiet Job or Evidence, which says what it pays, risks and changes (the manual, “Kinds of lead”).",
    ]);
  });
});

describe("a boss's page in a game with a map", () => {
  it("says that a run meets one of several, where its act has several, and nothing of it where the act has one", () => {
    const [first, second] = delve.content.acts, reached = (g: Game, id: CaseId): readonly string[] => caseFacts(g).find((c) => c.def.id === id)!.reachedBy;
    const [, ...later] = delve.content.acts, meets = (...bosses: readonly (typeof first & object)["boss"][]): Game => ({ ...delve, content: { ...delve.content, acts: [{ ...first!, others: { ...first!.others, bosses } }, ...later] } });
    expect(reached(meets(), first!.boss.fallback).join(" ")).not.toContain("a run meets one of them");
    expect(reached(meets(second!.boss), first!.boss.fallback).join(" ")).toContain("every path ends there. The act has 2, and a run meets one of them: one you have not met yet, or the one you met longest ago.");
  });
});

describe("the late case's page (rule 107; Her Mark 4b, R2)", () => {
  it("says it is reached as Act 2's late case on day 11, and by no lead", () => {
    const late = noir.content.acts.find((a) => a.act === 2)?.lateCase;
    expect(late).toBeDefined();
    expect(caseFacts(noir).find((c) => c.def.id === late)!.reachedBy).toEqual(["Act 2's late case, on day 11 (rule 107), one of 2: the one you have not met first."]);
  });
});

describe("flag facts", () => {
  const facts = new Map(flagFacts(noir).map((f) => [f.id as string, f]));

  it("say what sets a flag and what it changes", () => {
    const fire = facts.get("fire_unanswered")!;
    expect(fire.setBy).toEqual([{ says: "the lead “Smoke Over Tar Street” going cold", act: 1 }]);
    expect(fire.changes[0]!.says).toContain("The Jungle Under the Viaduct");
  });

  // joe_named waited for Act 3's reader until it landed (2026-12-06); the Man in the Rain reads it now.
  it("say what a later act's case does with an Act 1 flag", () => {
    expect(facts.get("joe_named")!.changes).toContainEqual({ says: "in The Man in the Rain, the step “Say his name” starts with 3 progress", act: 3 });
  });

  // Regression (2026-12-22): Delve!'s flags page said "Stand in the Dark" and "Stand in the Dark", a move kept under its old id too.
  it("name a foe's move that reads the flag once, whatever ids it stands under", () => {
    const goon = noir.content.enemies[enemyId("goon")]!;
    const reads = (id: string, name: string) => ({ id: actionId(id), name, effect: [{ op: "if" as const, cond: { cond: "flag" as const, flag: "joe_named" as never, set: true }, then: [], else: goon.pattern.actions[0]!.effect }] });
    const enemies = { ...noir.content.enemies, [goon.id]: { ...goon, pattern: { ...goon.pattern, actions: [...goon.pattern.actions, reads("one", "Look Away"), reads("old", "Look Away"), reads("two", "Stand Aside")] } } };
    const told = flagFacts({ ...noir, content: { ...noir.content, enemies } } as Game).find((f) => f.id === "joe_named")!.changes.map((l) => l.says).filter((s) => s.includes("Look Away"));
    expect(told).toHaveLength(1);
    expect(told[0]).toContain("in “Look Away” and “Stand Aside”, as its page says");
  });
});

// Regression (wiki-v2 look, defect 1): every boss case said it paid gold, a relic and a card "and more besides", with a
// heal; the last act's boss wins the run and pays nothing (rule 102, core closeCase), and an earlier boss pays its heal of
// missing HP, 1 of 3 boss relics and 1 of 3 rares (rule 101).
describe("what a case pays", () => {
  const facts = caseFacts(noir);
  const eco = noir.content.economy;
  const last = Math.max(...noir.content.acts.map((a) => a.act));
  const healed = (act: ActNo): string => {
    const { regular, hard } = fightHeal(noir.content, act);
    return `${regular} HP (Hard ${hard})`;
  };

  it("is nothing for the last act's boss, which wins the run", () => {
    const bosses = facts.filter((c) => c.def.tier === "boss" && c.def.act === last);
    expect(bosses.length).toBeGreaterThan(0);
    for (const c of bosses) expect(c.pays, c.def.name).toBe("Nothing: closing it wins the run (rule 102)");
  });

  it("is rule 101's boss relics and rares for an earlier act's boss, the boss relic counted once, and then rule 186's heal of missing HP between the acts", () => {
    const bosses = facts.filter((c) => c.def.tier === "boss" && c.def.act < last);
    expect(new Set(bosses.map((c) => c.def.act))).toEqual(new Set([1, 2]));
    for (const c of bosses) {
      expect(c.pays, c.def.name).toBe(`${dollars(eco.gold.boss)}; heal ${healed(c.def.act)}; 1 of 3 boss relics; 1 of 3 rare cards; then ${eco.bossHealMissing.regular / 100}% of your missing HP between the acts (Hard ${eco.bossHealMissing.hard / 100}%) (rules 100, 101 and 186)`);
    }
  });

  // Rule 100's take (teeth, 2026-12-07): every elite case of every act adds it (the maintainer's ruling, 2026-12-07,
  // teeth-check: Act 1's three alone had it), a power first; since the one tuning (2026-12-08, BRIEF 5.19) it is the
  // elite's one card choice, of five. The wiki had left the power take out.
  it("is gold, the heal and a card for any other case, an elite's choice of relics and its take, one choice of five", () => {
    const elites = facts.filter((c) => c.def.tier === "elite");
    expect(new Set(elites.map((c) => c.def.act))).toEqual(new Set([1, 2, 3]));
    const normal = facts.find((c) => c.def.tier === "normal")!;
    // Acts 2 and 3 pay their own gold (content ActDef `gold`).
    const elite = (act: ActNo) => `${dollars(noir.content.acts.find((a) => a.act === act)?.gold?.elite ?? eco.gold.elite)}; heal ${healed(act)}; a choice of ${eco.eliteRelicOffer} relics`;
    for (const c of elites) expect(c.pays, c.def.name).toBe(`${elite(c.def.act)}; its take, 1 of 5 cards (a power, a rare and 3 at elite odds), or skip (rules 96 and 100)`);
    expect(normal.pays).toBe(`${dollars(eco.gold.normal)}; heal ${healed(normal.def.act)}; 1 of 3 cards, or skip (rules 96 and 100)`);
  });

  // LN540 (BRIEF 5.56): a tier's gold may be a range (core content `Gold`); the page says it as one, never as an object.
  it("says a tier's gold range as a range", () => {
    const ranged: Game = { ...noir, content: { ...noir.content, economy: { ...eco, gold: { normal: { min: 10, max: 20 }, elite: { min: 25, max: 35 }, boss: { min: 95, max: 105 } } } } };
    const at = (tier: CaseTier) => paysText(ranged, Object.values(noir.content.cases).find((c) => c.tier === tier && c.act === 1)!);
    expect(at("normal")).toMatch(/^\$10 to \$20; /);
    expect(at("elite")).toMatch(/^\$25 to \$35; /);
    expect(at("boss")).toMatch(/^\$95 to \$105; /);
  });

  // Regression (the fourth game's W1, 2026-12-21): a Hard fight that offers one keepsake said "a choice of 1 keepsakes".
  it("says an elite's one relic as one, not a choice of one", () => {
    const single: Game = { ...noir, content: { ...noir.content, economy: { ...eco, eliteRelicOffer: 1 } } };
    const elite = paysText(single, Object.values(noir.content.cases).find((c) => c.tier === "elite" && c.act === 1)!);
    expect(elite).toContain("; 1 relic; ");
    expect(elite).not.toContain("a choice of 1");
  });

  // Regression (2026-12-25): a case that also gives a card made better, one thrown out or a pick of cards had its money alone on its page.
  it("says all that a way of ending it gives, not its money alone", () => {
    const giving = Object.values(noir.content.cases).filter((c) => c.pays?.some((w) => w.gives?.some((g) => g.grant !== "more")));
    expect(giving.length).toBeGreaterThan(0);
    for (const c of giving) {
      const bare = c.pays!.map(({ gives: _, ...way }) => way);
      expect(paysText(noir, c), c.name).not.toBe(paysText(noir, { ...c, pays: bare }));
    }
  });
});
