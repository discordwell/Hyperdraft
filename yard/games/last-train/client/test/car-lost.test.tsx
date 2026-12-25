// A car taken off the train says why, and a boarded car's chip stands under its own car (early slice, verifier r1
// finding 7: the Brand Inspector's car 1 had its chip pushed out under the tender, beside Daisy's plate, and a turn
// later the car was gone with no cause on the screen; the Hangman's hook took a car the same way). And a fight won says
// what it paid (finding 6: the reward's page said nothing of the scrip, the healing or the flatcar).
// From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/car-lost.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import type { Block, Log } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { THROUGH, TRAIN } from "../../mechanics/types.ts";
import { aspectOf } from "../art.tsx";
import type { EnemyView, GameState, Observation } from "../../../../packages/core/src/index.ts";
import { cloneState, enemyId, observe } from "../../../../packages/core/src/index.ts";
import { foeDataOf } from "../../mechanics/train/data.ts";
import { take, winFight } from "../../test/helpers/chart-walk.ts";
import { DIFFICULTIES, between, inFight, standing } from "../../test/helpers/road-stops.ts";
import { engine } from "../engine.tsx";
import { game } from "../../content/index.ts";
import { RATTLED, STRENGTH } from "../../content/foes.ts";
import { movesOf } from "../../../../packages/wiki/src/behaviour.ts";
import { card, fight } from "../../content/keys.ts";
import { turnAhead } from "../../mechanics/train/forecast.ts";
import { trainTuning } from "../../mechanics/train/tuning.ts";
import { fightStart } from "../../players/record.ts";
import { hookLoadRect, lostLine } from "../fight.tsx";
import { glyphs } from "../glyphs.tsx";
import { enemyPlate, holdsFor, hookedBy, hookedLine, trainLine } from "../table.tsx";
import { trainLayout } from "../layout.tsx";
import { payWords, unasked } from "../offer.tsx";
import type { LtEvent, Shape } from "../shape.tsx";
import { ART } from "../shape.tsx";
import { lostBy, slice, wonBy } from "../slice.tsx";

const mech = (ev: string, flatcar: number, card: number, n = 0): LtEvent => ({ e: "mech", by: TRAIN, ev, n, about: { block: flatcar - 1, card } }) as unknown as LtEvent;
const act = (label: string, children: Log<LtEvent>): Block<LtEvent> => ({ block: "enemyAct", label, children });

describe("a carriage the last step took off", () => {
  it("is read from the step's log with the foe whose act took it", () => {
    const log: Log<LtEvent> = [{ block: "turn", label: "", children: [act("The Brand Inspector", [mech("loose", 1, 7)]), act("Hook Car", [mech("hook", 4, 9)])] }, mech("couple", 2, 5)];
    expect(lostBy(log)).toEqual([
      { flatcar: 1, card: 7, how: "loose", by: "The Brand Inspector" },
      { flatcar: 4, card: 9, how: "hook", by: "Hook Car" },
    ]);
  });

  it("says how it went and where its card is", () => {
    expect(lostLine({ flatcar: 1, card: 7, how: "loose", by: "The Brand Inspector" }, "Headbutt")).toEqual({ title: "Carriage 1: destroyed", line: "The Brand Inspector destroyed it: a hit got past your Block. Headbutt went to your discard pile." });
    expect(lostLine({ flatcar: 4, card: 9, how: "hook", by: "Hook Car" }, "Brace").line).toMatch(/^Hook Car hooked it off the train\. Brace rides with that foe until it falls/);
  });

  it("says her own card did it, where no foe did", () => {
    expect(lostBy([{ block: "play", label: "", children: [mech("loose", 2, 7)] } as unknown as LtEvent])).toEqual([{ flatcar: 2, card: 7, how: "loose", by: null }]);
    expect(lostLine({ flatcar: 2, card: 7, how: "loose", by: null }, "Brace").line).toBe("One of your own cards destroyed it. Brace went to your discard pile.");
  });

  it("tipped, dropped into the canyon or kicked off, it is taken off the page's train and says so", () => {
    const by = "Cow Tipper";
    for (const [ev, line] of [
      ["tip", "Cow Tipper tipped it off the rails."],
      ["cut", "Cow Tipper dropped it into the canyon."],
      ["kick", "Cow Tipper kicked it off the train."],
    ] as const) {
      const lost = lostBy([act(by, [mech(ev, 2, 7)])]);
      expect(lost).toEqual([{ flatcar: 2, card: 7, how: ev, by }]);
      expect(lostLine(lost[0]!, "Brace").line).toBe(`${line} Brace went to your discard pile.`);
    }
  });

  // Regression (a player's run on Hard, 2026-12-23): Salvage Hook had put the card back in the hand, and the mark said the discard pile.
  it("says its card came back to the hand, where it did", () => {
    const back = { e: "mech", by: TRAIN, ev: "returned", n: 0, about: { card: 7 } } as unknown as LtEvent;
    const lost = lostBy([act("Claim Jumper", [mech("loose", 1, 7), back, mech("loose", 2, 8)])]);
    expect(lost.map((l) => l.back ?? false)).toEqual([true, false]);
    expect(lostLine(lost[0]!, "Double-Header").line).toBe("Claim Jumper destroyed it: a hit got past your Block. Double-Header came back to your hand.");
  });
});

// Regression (T7 r2 looker-rules 2, first-timer 4, looker-screen 10): the Hook Car's intent said only that it takes the
// rear car, the card on the hook vanished, the Hangman's engine gained 3 Strength a card with no word why, and the
// hooked car's mark still said the card rode the hook after the hook car fell.
describe("the Hangman's hook", () => {
  const step = trainTuning(game).hangmanStep;

  it("says on its intent what the cards it holds do to the engine, by the train's tuning", () => {
    expect(trainLine("hook:rear", 0, "")).toBe(`takes your back carriage off the train. The Hangman Express hits ${step} harder for it, until the Hook Car falls`);
  });

  // Regression: the plate had no picture for Rattled, and read its turns as damage: "deals that much less".
  it("says of a Rattled foe that its hits deal a quarter less for that many turns, with a picture of its own", () => {
    const heeler = { uid: 2, enemy: "heeler", name: "Heeler", hp: 20, maxHp: 20, block: 0, statuses: { [RATTLED]: 2 }, intent: null } as unknown as EnemyView;
    const [chip, ...more] = enemyPlate(heeler, null, false, []).statuses;
    expect([chip!.n, chip!.tip, more.length]).toEqual([2, "Each of its hits deals a quarter less, for that many turns.", 0]);
    expect(glyphs[chip!.glyph as keyof typeof glyphs]?.title).toBe("Rattled");
  });

  it("says on the engine's Strength how much of it the hook gives", () => {
    const hangman = { uid: 2, enemy: "hangman", name: "The Hangman Express", hp: 75, maxHp: 75, block: 0, statuses: { [STRENGTH]: 1 + step }, intent: null } as unknown as EnemyView;
    const tips = enemyPlate(hangman, null, false, ["Brace"]).statuses.map((c) => c.tip);
    expect(tips).toEqual([`Each of its hits deals that much more. ${step} of it is for the carriage hooked off your train.`]);
    expect(enemyPlate(hangman, null, false, []).statuses.map((c) => c.tip)).toEqual(["Each of its hits deals that much more."]);
    const hookCar = { ...hangman, uid: 3, enemy: "hook_car", name: "Hook Car" } as unknown as EnemyView;
    expect(enemyPlate(hookCar, null, false, ["Brace"]).statuses.map((c) => c.tip)).toEqual(["Each of its hits deals that much more."]);
  });

  it("shows the cards it holds over the Hook Car's plate, and says what they do", () => {
    expect(hookedLine(["Brace"])).toEqual({ title: "Hooked: Brace", line: `The Hangman Express hits ${step} harder for each. Beat the Hook Car, and the card drops into your discard pile.` });
    const plate = { x: 900, y: 600, w: 230, h: 76 };
    const r = hookLoadRect(plate, 2);
    expect(r.y + r.h).toBeLessThanOrEqual(plate.y);
    expect(r.x).toBeGreaterThanOrEqual(plate.x);
    expect(r.x + r.w).toBeLessThanOrEqual(plate.x + plate.w);
  });

  // Regression (found as the page was joined, 2026-12-22): the Widow's hook took a carriage, and no page showed whose it
  // was or why she hit harder.
  it("says the same of Her Hook, for the Widow", () => {
    const hers = holdsFor("her_hook")!;
    expect(hookedLine(["Brace"], hers).line).toBe(`The Widow hits ${step} harder for each. Beat Her Hook, and the card drops into your discard pile.`);
    expect(trainLine("hook:rear", 0, "", hers)).toContain(`The Widow hits ${step} harder for it, until Her Hook falls`);
    const widow = { uid: 2, enemy: "hangmans_widow", name: "The Widow", hp: 75, maxHp: 75, block: 0, statuses: { [STRENGTH]: step }, intent: null } as unknown as EnemyView;
    expect(enemyPlate(widow, null, false, ["Brace"], null, hers).statuses.map((c) => c.tip)).toEqual([`Each of its hits deals that much more. ${step} of it is for the carriage hooked off your train.`]);
    expect(holdsFor("rustler")).toBeNull();
    // A Vulture holds what it takes for all of them.
    expect(trainLine("hook:rear", 0, "", holdsFor("vulture"))).toContain(`Every Vulture hits ${step} harder for it, until this Vulture falls`);
  });

  it("shows on each of her two hooks the cards that one took, and on the Hook Car all of his", () => {
    const train = { hook: ["Brace", "Graze"], holders: [4, 5] };
    expect([hookedBy(train, 4, "her_hook"), hookedBy(train, 5, "her_hook"), hookedBy({ hook: ["Brace"], holders: [4] }, 5, "her_hook")]).toEqual([["Brace"], ["Graze"], []]);
    expect(hookedBy({ hook: ["Brace", "Graze"], holders: [null, null] }, 3, "hook_car")).toEqual(["Brace", "Graze"]);
  });

  it("marks a hooked carriage's card as dropped once the Hook Car has fallen", () => {
    expect(lostLine({ flatcar: 4, card: 9, how: "hook", by: "Hook Car" }, "Brace", false).line).toBe("Hook Car hooked it off the train. That foe fell, and Brace dropped into your discard pile.");
  });
});

// BRIEF B5.15: every enemy shows its attack pattern on hover and in the wiki, not only some. Its signs are coming.test.tsx's.
describe("a foe's hover", () => {
  it("says the order its moves come in as its wiki page does where no row of signs is given it, in the smoke too", () => {
    const bull = { uid: 2, enemy: "yard_bull", name: "Yard Bull", hp: 40, maxHp: 44, block: 0, statuses: {}, intent: { name: "Bull Rush", text: "Bull Rush: 10 damage", parts: [] } } as unknown as EnemyView;
    const order = `Its moves go in order: ${game.content.enemies[bull.enemy]!.pattern.actions.map((a) => a.name).join(", then ")}, then round again.`;
    expect(enemyPlate(bull, null, false).tip).toBe(`Health 40 of 44.\n${order}`);
    expect(enemyPlate(bull, null, true).tip).toBe(`Health 40 of 44.\n${order}`);
  });

  // Regression (a player's run on Hard, 2026-12-23): two Sawyers each said they destroy the back carriage, and one went.
  it("says a foe takes no carriage where another takes the same one first", () => {
    // The two take turns, so both are set to saw at once here.
    const { cases } = game.content;
    const saws = fight("a3_saws");
    const both = { ...game, content: { ...game.content, cases: { ...cases, [saws]: { ...cases[saws]!, enemies: cases[saws]!.enemies.map(({ skip: _, ...foe }) => foe) } } } };
    const s = fightStart(both, { caseId: saws, deck: Array.from({ length: 10 }, () => ({ card: card("brace"), tier: 0 })), hp: 80, maxHp: 80, flatcars: 4, seed: 5 });
    const o = observe(both, s).screen as unknown as { readonly enemies: readonly EnemyView[]; readonly hand: readonly { readonly uid: number }[] };
    const tips = (lever: string): readonly string[] => {
      const turn = turnAhead(both, s, `${o.hand[0]!.uid}@1,${o.hand[1]!.uid}@2${lever}`)!;
      return o.enemies.filter((e) => String(e.enemy) === "sawyer").map((e) => enemyPlate(e, null, false, [], turn).intent!.chips[0]!.tip!);
    };
    const each = "Timber: destroys your back carriage, if you Highball or go Wide open this turn.";
    expect(tips(":hb")).toEqual([each, `${each} Another foe takes carriage 2 first, so it takes none.`]);
    const none = `${each}\nNothing comes of it this turn.`;
    expect(tips("")).toEqual([none, none]);
  });

  // Regression (a stranger's look, 2026-12-24): on the turn the Foreman would fell her, before a Sawyer saws, the saw's sign
  // was lit with the lever at rest, as if she lost a carriage by ending her turn.
  it("says nothing comes of a saw without a Highball on a turn she falls in too", () => {
    const s = fightStart(game, { caseId: fight("a3_saws"), deck: Array.from({ length: 10 }, () => ({ card: card("headbutt"), tier: 0 })), hp: 3, maxHp: 80, flatcars: 4, seed: 5 });
    const o = observe(game, s).screen as unknown as { readonly enemies: readonly EnemyView[]; readonly hand: readonly { readonly uid: number }[] };
    const saw = (lever: string) => {
      const turn = turnAhead(game, s, `${o.hand[0]!.uid}@1${lever}`)!;
      expect([turn.daisy.falls, turn.acts.map((a) => a.foe)]).toEqual([true, [o.enemies[0]!.uid]]);
      return enemyPlate(o.enemies.find((e) => String(e.enemy) === "sawyer")!, null, false, [], turn).intent!.chips[0]!;
    };
    expect([saw("").idle, saw("").tip]).toEqual([true, expect.stringContaining("Nothing comes of it this turn.")]);
    expect(saw(":hb").idle).toBeUndefined();
  });
});

describe("a carriage's mark", () => {
  const fight = { inner: { screen: { view: "encounter", case: { id: "a1_heelers" }, enemies: [] }, run: { act: 1, day: 2, hp: 50 } } } as unknown as Shape["obs"];
  const step = (action: unknown, shown: Log<LtEvent>) => ({ key: "k", action, before: fight, after: fight, shown, lines: [], ended: null }) as never;
  const lost = { flatcar: 1, card: 7, how: "loose" as const, by: "The Brand Inspector" };
  const local = { aim: null, rest: null, seamAt: 0, lost: [lost] };

  it("stays through the turn it is seen in, a card played after it included", () => {
    expect(slice.onStep!(step({ t: "inner", action: { t: "play", card: 3, target: null } }, []), local).lost).toEqual([lost]);
  });

  it("goes at the whistle, and a new loss takes its place", () => {
    expect(slice.onStep!(step({ t: "inner", action: { t: "endTurn", payload: "" } }, []), local).lost).toBeUndefined();
    expect(slice.onStep!(step({ t: "inner", action: { t: "endTurn", payload: "" } }, [act("Hook Car", [mech("hook", 4, 9)])]), local).lost).toEqual([{ flatcar: 4, card: 9, how: "hook", by: "Hook Car" }]);
  });
});

describe("a boarded carriage's chip", () => {
  it("stands under its own carriage at every size, not under the tender", () => {
    for (const [w, h] of [[1024, 768], [1280, 720], [1440, 900], [1920, 1080]] as const) {
      const b = boxFor({ w, h }, "desk", true);
      if (!b.ok) throw new Error(`${w}x${h}`);
      const cars: Record<string, string> = { "1": ART.car("headbutt"), "2": ART.empty, "3": ART.empty, "4": ART.empty };
      const l = trainLayout(b.box, { flatcars: 4, cars, foes: [{ uid: 1, kind: "brand_inspector", place: { at: "aboard", flatcar: 1 } }] }, aspectOf);
      const car = l.cars[0]!;
      const mid = car.chip.x + car.chip.w / 2;
      expect(mid, `${w}x${h}`).toBeGreaterThanOrEqual(car.box.x);
      expect(mid, `${w}x${h}`).toBeLessThanOrEqual(car.box.x + car.box.w);
    }
  });
});

describe("a fight won", () => {
  const obs = (screen: unknown): Shape["obs"] => ({ inner: { screen } }) as unknown as Shape["obs"];
  const ev = (e: unknown): LtEvent => e as LtEvent;

  it("pays what its log says after the fight ends: the scrip and the healing", () => {
    const log: Log<LtEvent> = [
      ev({ e: "hp", unit: { unit: "player" }, delta: -5, after: 60, cause: "damage" }),
      ev({ e: "encounterEnded", result: "victory", way: null, turn: 4 }),
      ev({ e: "gold", delta: 15, after: 114 }),
      ev({ e: "hp", unit: { unit: "player" }, delta: 6, after: 66, cause: "heal" }),
    ];
    expect(wonBy(obs({ view: "encounter", case: { name: "Heelers" } }), obs({ view: "reward" }), log)).toEqual({ fight: "Heelers", gold: 15, heal: 6 });
  });

  // Regression (a player's run, 2026-12-23): the tab took the fight's pay, and the page showed none and said nothing.
  it("says what of its pay the tab took, and that it is paid off when that is not all of it", () => {
    const paid = (took: number) => wonBy(obs({ view: "encounter", case: { name: "Heelers" } }), obs({ view: "reward" }), [ev({ e: "encounterEnded", result: "victory", way: null, turn: 4 }), ev({ e: "gold", delta: 34, after: 132 }), ev({ e: "gold", delta: -took, after: 132 - took })])!;
    expect([paid(34), paid(20)].map((w) => [payWords(w).n, payWords(w).tab])).toEqual([["+34", "to the tab"], ["+34", "20 to the tab: paid off"]]);
  });

  it("names the card and the fitting that paid a part of it, each with its own number, which come to the whole", () => {
    const at = inFight(between({ hp: 40, cards: ["train_robbery", "train_robbery"], fittings: ["cow_magnet", "breakfast_shovel"] }), "a1_gate");
    const { state, events } = winFight(at);
    const page = (inner: GameState) => engine.observe({ inner, seam: [] });
    const won = wonBy(page(at), page(state), events as unknown as Log<LtEvent>)!;
    const { line } = payWords(won).tip;
    const [fight, ...parts] = line.match(/\d+/g)!.map(Number);
    expect(line).toBe(`${fight} for the fight, ${parts[0]} from Cow Magnet, ${parts[1]} from Train Robbery.`);
    expect([fight! + parts[0]! + parts[1]!, state.run.gold - at.run.gold]).toEqual([won.gold, won.gold]);
    expect(won.pays!.map((p) => [p.name, p.heal > 0])).toEqual([["Cow Magnet", false], ["Breakfast Shovel", true], ["Train Robbery", false]]);
  });

  // Regression (a player's run, 2026-12-23): the fitting the Bum Steer's fight paid was on the bar and nowhere on the page.
  it("names a fitting the fight paid without asking", () => {
    const won = wonBy(obs({ view: "encounter", case: { name: "Heelers" } }), obs({ view: "reward" }), [ev({ e: "encounterEnded", result: "victory", way: null, turn: 4 }), ev({ e: "gold", delta: 11, after: 70 }), ev({ e: "relic", relic: "pressure_gauge" as never })])!;
    expect(won.fittings).toEqual(["pressure_gauge"]);
    const o = { run: { relics: [{ relic: "bigger_whistle", name: "Bigger Whistle", text: "" }, { relic: "pressure_gauge", name: "Pressure Gauge", text: "" }] } } as unknown as Observation;
    expect(unasked(won, o).map((x) => x.relic)).toEqual(["pressure_gauge"]);
  });

  // Regression (a player's run, 2026-12-23): the page drew the train the run rides with most often, without the gun that won.
  it("remembers the train that won it, the cards laid on its last turn too", () => {
    const before = { ...obs({ view: "encounter", case: { name: "Heelers" } }), lays: [{ flatcar: 2, card: 8 }], fight: { train: { flatcars: [{ flatcar: 1, card: { uid: 7 } }, { flatcar: 2, card: null }, { flatcar: 3, card: null }] } }, billed: [7] };
    (before.inner as unknown as { run: unknown }).run = { deck: [{ uid: 7, card: "buffalo_gun" }, { uid: 8, card: "ratchet" }] };
    const won = wonBy(before as unknown as Shape["obs"], obs({ view: "reward" }), [ev({ e: "encounterEnded", result: "victory", way: null, turn: 4 })])!;
    expect(won.train).toEqual([{ kind: "buffalo_gun", billed: true }, { kind: "ratchet", billed: false }, { kind: null, billed: false }]);
  });

  it("is no fight won on a step that stays in the fight or ends on a loss", () => {
    expect(wonBy(obs({ view: "encounter", case: { name: "Heelers" } }), obs({ view: "encounter" }), [])).toBeNull();
    expect(wonBy(obs({ view: "encounter", case: { name: "Heelers" } }), obs({ view: "over" }), [])).toBeNull();
  });
});

// T7 r2 first-timer 13: after a hard fight the fitting's page and the card's page after it had no heading.
describe("a fight's pay as its reward's heading", () => {
  it("stays through every page of the reward, and goes once the reward is done", () => {
    const won = { fight: "The Brand Inspector", gold: 30, heal: 6 };
    const reward = { inner: { screen: { view: "reward" }, run: { act: 1, day: 4, hp: 50 } } } as unknown as Shape["obs"];
    const board = { inner: { screen: { view: "board" }, run: { act: 1, day: 5, hp: 50 } } } as unknown as Shape["obs"];
    const local = { aim: null, rest: null, seamAt: 0, won };
    const take = (after: Shape["obs"]) => ({ key: "k", action: { t: "inner", action: { t: "takeRelic", relic: "x" } }, before: reward, after, shown: [], lines: [], ended: null }) as never;
    expect(slice.onStep!(take(reward), local).won).toEqual(won);
    expect(slice.onStep!(take(board), local).won).toBeUndefined();
  });
});

// T7 r2 first-timer 1: a hit that took a car looked the same as a hit on Daisy, so a turn that cost no health read as a
// lucky one until the car was gone.
describe("a hit aimed at a carriage", () => {
  it("wears the carriage's hit glyph, says which carriage, and says the train's rule, as the facts state it", async () => {
    const { intentOf } = await import("../table.tsx");
    const { heldChip } = await import("../facts.tsx");
    const part = { part: "hit", how: "bite", hits: 1, perHit: 8, byThen: [], flags: ["car:rear"] } as const;
    const intent = { name: "Nip the Heels", text: "", parts: [part] } as never;
    const chip = intentOf(intent, false)!.chips[0]!;
    expect(chip.glyph).toBe("car-hit");
    expect(chip.tip).toContain("Nip the Heels: 8 damage to your back carriage.");
    expect(chip.tip).toContain("What your Block doesn't stop destroys the carriage.");
    expect(heldChip(part as never).glyph).toBe("car-hit");
    // Regression (a player's look, 2026-12-24): of a hit that goes through, it said both that what a carriage can't take
    // goes on to the next one and that Daisy takes it.
    const through = intentOf({ ...(intent as object), parts: [{ ...part, flags: ["car:rear", THROUGH] }] } as never, false)!.chips[0]!;
    expect(through.tip).toContain("Nip the Heels: 8 damage to your back carriage.");
    expect(through.tip).toContain("What your Block doesn't stop destroys one carriage after the other.");
    expect(through.tip).not.toMatch(/next one|Block destroys the carriage/);
    const onDaisy = intentOf({ name: "Snap", text: "", parts: [{ ...part, flags: undefined }] } as never, false)!.chips[0]!;
    expect(onDaisy.glyph).toBe("hit");
    expect(onDaisy.tip).toBe("Snap: 8 damage.");
  });
});

describe("what a foe has of its own", () => {
  // Regression: a foe in the air took half of every card's damage, and one that pricks cost her health at each hit, with
  // nothing on the fight's page to say so.
  it("is a badge on its plate for every foe that has any, each with a sign of its own and its rule", async () => {
    const { badgeOf } = await import("../table.tsx");
    const signs = new Map<string, string>();
    for (const [kind, difficulty] of Object.keys(game.content.enemies).flatMap((k) => (["regular", "hard"] as const).map((d) => [k, d] as const))) {
      const data = foeDataOf(game, enemyId(kind), difficulty)!;
      // What the Company Town throws is on its bar, at half its health (ahead.test.tsx holds it there).
      // What the Riverboat Queen bets stands over her as a count, beside what she hits for (queen.test.tsx).
      // What Doctor Sulfur hands her is in her hand (show.test.tsx).
      const { at: _at, role: _role, town: _town, throws: _throws, bets: _bets, bottles: _bottles, ...own } = data;
      const badge = badgeOf(data);
      expect([kind, badge?.signs.length ?? 0, badge?.rules.length ?? 0], difficulty).toEqual([kind, Object.keys(own).length, Object.keys(own).length]);
      for (const s of badge?.signs ?? []) {
        expect(Object.keys(glyphs), kind).toContain(s.glyph);
        signs.set(s.glyph, s.title);
      }
    }
    expect(new Set(signs.values()).size).toBe(signs.size);
    expect(badgeOf(foeDataOf(game, enemyId("fence")))!.rules.join(" ")).toContain("each time you hit it, with a card or a carriage, you lose 2 health");
    expect(badgeOf(foeDataOf(game, enemyId("ramrod")))!.rules.join(" ")).toContain("call in a Fence Rider");
  });

  // Regression (a player's runs on Hard, 2026-12-23): the Fence Rider was said to come with 15 health and came with 18, the
  // Fence with 20 and came with 24; and Death's hand took a tenth off every foe but the ones that came in later.
  it("says the health its helper then comes with, on both difficulties, and with Death's hand shaken", async () => {
    const { badgeOf } = await import("../table.tsx");
    for (const difficulty of DIFFICULTIES)
      for (const [room, helper] of [["a1_drive", "fence_rider"], ["a2_wire", "fence"]] as const)
        for (const owed of [{}, { deaths_hand: { run: true } as const }]) {
          let s = inFight(standing("find", { act: room === "a1_drive" ? 1 : 2, difficulty, train: { owed } }), room);
          const caller = room === "a1_drive" ? "ramrod" : "wire_stringer";
          const said = Number(/ with (\d+) health/.exec(badgeOf(engine.observe({ inner: s, seam: [] }).fight!.foes[caller])!.rules.join(" "))![1]);
          const came = (): number | undefined => (s.screen.screen === "encounter" ? s.screen.enc.enemies.find((e) => e.enemy === helper)?.maxHp : undefined);
          for (let i = 0; i < 6 && came() === undefined; i++) {
            s = cloneState(s);
            s.run.hp = s.run.maxHp;
            s = take(s, observe(game, s).legal.map((l) => l.key).find((k) => k.startsWith("endTurn"))!).state;
          }
          expect([difficulty, helper, came()]).toEqual([difficulty, helper, said]);
        }
  });
});

describe("a foe that came in this turn", () => {
  // Regression: the Devil, felled by a card, came back showing a hit that did not come till the turn after.
  it("says its move is for next turn", () => {
    const [name, foe] = Object.entries(game.content.enemies)[0]!;
    const e = { uid: 1, enemy: name, name: foe.name, hp: 10, maxHp: 10, block: 0, statuses: {}, justIn: true, intent: { action: (foe.pattern.actions[0] as { id: unknown }).id, name: "Snap", text: "Snap: 8 damage.", parts: [{ part: "hit", how: "bite", hits: 1, perHit: 8, byThen: [] }] } } as unknown as EnemyView;
    const plate = enemyPlate(e, null, false);
    expect(plate.intent!.chips[0]!.tip).toBe("Next turn. Snap: 8 damage.");
    expect(enemyPlate({ ...e, justIn: false }, null, false).intent!.chips[0]!.tip).toBe("Snap: 8 damage.");
  });
});

describe("a foe's word to the train", () => {
  // Regression (played, 2026-12-22): one about to kick a carriage off showed the 48 it throws the brake for, which it does
  // only from the front carriage, and eight different words showed the one plain sign.
  it("has a sign of its own, the same on its plate, to the facts and on the wiki, and a number only where the word deals or takes it now", async () => {
    const { intentOf } = await import("../table.tsx");
    const { heldChip } = await import("../facts.tsx");
    const { wikiData } = await import("../../wiki/index.ts");
    const { glyphs } = await import("../glyphs.tsx");
    const evs = [...new Set(Object.values(game.content.enemies).flatMap((d) => movesOf(d!.pattern).flatMap((m) => m.effect.flatMap((op) => (op.op === "mech" && op.id === TRAIN ? [op.ev] : [])))))];
    expect(evs.length).toBeGreaterThan(15);
    const drawn = new Map(evs.map((ev) => {
      const part = { part: "mech", by: TRAIN, ev, n: 48, text: "does it" } as never;
      const chip = intentOf({ name: "Move", text: "", parts: [part] } as never, false)!.chips[0]!;
      expect(heldChip(part), ev).toEqual({ glyph: chip.glyph, n: chip.n, times: 1 });
      expect(Object.keys(glyphs), ev).toContain(chip.glyph);
      const [on] = wikiData.mechChips!({ op: "mech", id: TRAIN, ev, n: 48 } as never);
      expect([on?.glyph, on?.n === ""], ev).toEqual([chip.glyph, chip.n === null]);
      expect(wikiData.glyphs![chip.glyph], ev).toBeDefined();
      return [ev.split(":")[0]!, { glyph: chip.glyph, n: chip.n }] as const;
    }));
    expect([...drawn.values()].filter((d) => d.glyph === "act")).toEqual([]);
    expect([drawn.get("kick"), drawn.get("call")]).toEqual([{ glyph: "kick", n: null }, { glyph: "arrive", n: null }]);
    // Those four deal the same thing: a hit, for each of something or for what the carriages dealt.
    const apart = [...drawn].filter(([w]) => !["bill", "pack", "copies", "serve"].includes(w)).map(([, d]) => d.glyph);
    expect(new Set(apart).size).toBe(apart.length);
  });
});

// Regression (a player's look, 2026-12-22): the struck-out move of a foe about to fall read "0" and "0".
describe("the move of a foe that falls before it can act", () => {
  it("shows what it was with no number, and says its words", async () => {
    const { intentOf } = await import("../table.tsx");
    const parts = [{ part: "hit", how: "flame", hits: 0, perHit: 0, byThen: [] }, { part: "status", status: "grit", stacks: 0, on: "self" }];
    const chips = intentOf({ name: "Splash", text: "Splash: 13 damage and gains 1 Strength", nothing: "falls", parts } as never, false)!.chips;
    expect(chips.map((c) => [c.glyph, c.n])).toEqual([["hit", null], ["grit", null]]);
    for (const c of chips) expect(c.tip).toBe("Splash: 13 damage and gains 1 Strength. It falls before it can act.");
  });
});
