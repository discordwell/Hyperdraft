// A hand card's text shows what playing it now would do (rules 16, 68):
// counted with the card out of the hand and its cost paid, each part read
// after the parts before it, and a number no one can know yet printed as its
// rule (review R1, R2, R30).

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { cardText, cardUid, enemyUid, legalActions, observe, spendAction } from "@yard/core";
import { renderObservation } from "../../src/index.ts";
import type { CardDef } from "@yard/core";
import { checkPlay, told } from "./checks.ts";
import { act, bigStep, caseOf, edit, enc, flat, gameWith, noir, POST, rand, screen, start } from "./helpers.ts";

const begin = (deck: string[]) => start(noir, { case: "ninth_street_shakedown", deck });
const textOf = (s: GameState, uid: number, game = noir) => screen(game, s).hand.find((h) => h.uid === uid)!.text;

/** Leaves the case's first enemies standing, as many as `hps` has numbers, each at his number. */
const only = (c: GameState, hps: readonly number[]): void => {
  const e = enc(c);
  e.enemies = e.enemies.slice(0, hps.length).map((x, i) => ({ ...x, hp: hps[i]! }));
};

/** Plays the card, answers any choice with the first legal answer, and returns every event. */
function playOut(s: GameState, uid: number, target: number | null, game = noir) {
  const r = act(game, s, { t: "play", card: cardUid(uid), target: target === null ? null : enemyUid(target) });
  const events = flat(r.events);
  let state = r.state;
  while (state.screen.screen === "encounter" && enc(state).pending !== null) {
    const next = act(game, state, legalActions(game, state)[0]!.action);
    events.push(...flat(next.events));
    state = next.state;
  }
  return { state, events };
}

describe("hand card numbers", () => {
  it("Hit Him with Everything counts the other cards' symbols, not its own book: it shows 4 hits and deals 4, on the observation and the text screen", () => {
    const s = begin(["theory", "jab", "snoop", "duck", "jab"]);
    expect(textOf(s, 1)).toBe("Deal 4 damage 4 times.");
    expect(renderObservation(observe(noir, s))).toContain("Hit Him with Everything #1 (1) [boot, book]: Deal 4 damage 4 times. [Deal 4 damage, and again for each different symbol among the other cards in your hand.]");
    expect(playOut(s, 1, 1).events.filter((e) => e.e === "hit").map((e) => e.e === "hit" && e.amount)).toEqual([4, 4, 4, 4]);
  });

  it("a Paired Pass the Hat does not count itself among the Paired cards in your hand", () => {
    const s = begin(["jab", "pass_the_hat", "duck", "snoop", "jab"]);
    expect(screen(noir, s).hand.find((h) => h.uid === 2)?.paired).toBe(true);
    expect(textOf(s, 2)).toBe("Gain 8 Block.");
    const after = observe(noir, playOut(s, 2, null).state).screen;
    expect(after.view === "encounter" && after.block).toBe(8);
  });

  it("Throw the Book at Him's hits follow its own Exhaust choice, so the screen prints the rule", () => {
    const s = begin(["throw_the_book", "snoop", "snoop", "snoop", "snoop"]);
    expect(textOf(s, 1)).toContain("Exhaust up to 4 cards from your hand. Deal 6 damage, and again for each card Exhausted this case. Exhaust.");
  });

  it("Cast a Wide Net's Shaken follows its own scry, so the screen prints the rule, not the window's size before it", () => {
    const s = begin(["cast_a_wide_net", "jab", "duck", "snoop", "jab", "duck", "snoop", "jab"]);
    expect(textOf(s, 1)).toBe("Scry 3. Apply 1 Shaken to all enemies for each different symbol in your window.");
  });

  it("Clear Your Head's energy follows its own Exhaust choice, so the screen prints the rule", () => {
    const s = begin(["clear_your_head", "jab", "duck", "snoop", "jab", "duck"]);
    expect(textOf(s, 1)).not.toMatch(/Gain \d+ energy\./);
    expect(textOf(s, 1)).toContain("Gain 1 energy for each card Exhausted this case.");
  });

  it("a Habit in hand prints its passive's count as the rule: the energy it reads is not known until the turn ends", () => {
    const s = begin(["rainy_day_fund", "jab", "snoop", "duck", "jab"]);
    expect(textOf(s, 1)).toBe("At the end of your turn, gain 3 Block for each energy you have.");
    const played = playOut(s, 1, null).state;
    expect(screen(noir, played).habits[0]!.text).toBe("At the end of your turn, gain 6 Block.");
  });

  it("Sucker Punch shows its hits after its own Exposed, the same on every target: 4 three times", () => {
    const s = begin(["sucker_punch", "jab", "snoop", "duck", "jab"]);
    expect(textOf(s, 1)).toBe("Apply 1 Exposed. Deal 4 damage 3 times.");
    expect(playOut(s, 1, 2).events.filter((e) => e.e === "hit").map((e) => e.e === "hit" && e.amount)).toEqual([4, 4, 4]);
  });

  it("under Hip Flask the first Drink card reads Drink 0, after a scry too, and adds no Drunk; the next reads Drink again", () => {
    const s = start(noir, { case: "ninth_street_shakedown", deck: ["shot_of_rye", "coffee_royale", "shot_of_rye", "duck", "jab", "snoop", "jab", "duck"], relics: ["hip_flask"] });
    expect(textOf(s, 1)).toBe("Gain 1 energy. Drink 0.");
    expect(textOf(s, 2)).toMatch(/Scry \d+\. Draw 1 card\. Drink 0\.$/);
    const played = playOut(s, 1, null).state;
    expect(enc(played).player.drunk).toBe(0);
    expect(textOf(played, 3)).toBe("Gain 1 energy. Drink.");
    expect(textOf(begin(["shot_of_rye", "jab", "duck", "snoop", "jab"]), 1)).toBe("Gain 1 energy. Drink.");
  });

  // Regression (2026-12-24): with a step asking one more, and with only somebody to beat left, the card still said Fill 2.
  it("Fill says as much of it as goes anywhere: what the steps still ask, held for later ones where nobody but a man is in the way, and 0 where nothing takes it", () => {
    const beat = { key: "beat_him", goals: [{ goal: "defeat", enemy: POST, cast: null }] as never };
    const asks = (count: number) => ({ key: `asks_${count}`, goals: [{ goal: "symbols", accepts: ["boot"], count }] as never });
    const says = (id: string, steps: Parameters<typeof caseOf>[1]["steps"], beats?: number[][]) => {
      const game = gameWith({ cases: [caseOf(id, { enemies: [POST], steps, ...(beats === undefined ? {} : { beats }) })] });
      const s = start(game, { case: id, deck: ["stool_pigeon", "jab", "jab", "jab", "jab"] });
      const { events } = playOut(s, 1, null, game);
      const went = events.reduce((n, e) => n + (e.e === "placed" ? e.n : e.e === "held" ? e.added : 0), 0);
      return [/Fill (\d+)/.exec(textOf(s, 1, game))?.[1], String(went)];
    };
    expect(says("fill_room", [asks(5), beat])).toEqual(["2", "2"]);
    expect(says("fill_one", [asks(1), beat])).toEqual(["1", "1"]);
    expect(says("fill_held", [beat, asks(5)])).toEqual(["2", "2"]);
    expect(says("fill_none", [beat])).toEqual(["0", "0"]);
  });

  it("Fill on the optional step shows what it places while it is open, and says there is none before and after", () => {
    expect(textOf(begin(["off_the_books", "jab", "duck", "snoop", "jab"]), 1)).toBe("Does nothing now: no optional step is open. Exhaust.");
    const s = start(noir, { case: "chalk_on_the_water_tower", deck: ["off_the_books", "off_the_books", "jab", "duck", "snoop"] });
    expect(textOf(s, 1)).toBe("Fill 1 on the optional step. Exhaust.");
    const played = playOut(s, 1, null);
    expect(played.events.filter((e) => e.e === "placed").map((e) => e.e === "placed" && [e.optional, e.n])).toEqual([[true, 1]]);
    expect(textOf(played.state, 2)).toBe("Does nothing now: no optional step is open. Exhaust.");
    expect(playOut(played.state, 2, null).events.filter((e) => e.e === "placed")).toEqual([]);
  });

  it("Bar Brawl under Lead Pipe shows each hit as it lands when a kill between two hits gives Grit: 4, 6 and 6, then 6 and 8, then 8", () => {
    const deck = ["bar_brawl", "jab", "duck", "snoop", "jab"];
    const hp = (s: GameState, ...hps: number[]) => edit(s, (c) => only(c, hps));
    const rats = (relics: string[], ...hps: number[]) => hp(start(noir, { case: "rats_in_the_coal_cellar_act1", deck, relics }), ...hps);
    // The first rat falls to the first hit (Grit 2), the second to its second hit (Grit 4).
    const s = rats(["lead_pipe"], 4, 9, 30);
    expect(textOf(s, 1)).toBe("Deal 4, 6 and 6 damage to all enemies, then 6 and 8, then 8.");
    expect(playOut(s, 1, null).events.filter((e) => e.e === "hit").map((e) => e.e === "hit" && e.amount)).toEqual([4, 6, 6, 6, 8, 8]);
    // Without a kill, or without Lead Pipe, nothing changes between hits and the text stays as printed.
    expect(textOf(rats(["lead_pipe"], 30, 30, 30), 1)).toBe("Deal 4 damage to all enemies 3 times.");
    expect(textOf(rats([], 4, 9, 30), 1)).toBe("Deal 4 damage to all enemies 3 times.");
  });

  // Found by the screen's truth test on the doubled pool's merged cards (2026-12-20): a hit after a trigger drew unseen
  // cards between two hits was listed from the copy's guess at those cards, "27, 27, 36, 45 and 45" where 36 landed three
  // times.
  // On turn 1 the hand reads "Deal 5 damage." for 2 energy, and one who points at it learns that it grows (2026-12-22).
  it("a counted number has its rule beside it: Knock Down, Drag Out on turns 1 and 2, Tip-Off, Snap Judgment", () => {
    const quiet = gameWith({ cases: [caseOf("ht_quiet", { enemies: [POST], steps: [bigStep()] })] });
    const s = start(quiet, { case: "ht_quiet", deck: ["knock_down_drag_out", "tip_off", "snap_judgment", "shot_of_rye", "jab", "knock_down_drag_out", "duck", "duck", "duck", "duck"] });
    const words = (x: GameState, uid: number) => { const h = screen(quiet, x).hand.find((c) => c.uid === uid)!; return h.rule === undefined ? [h.text] : [h.text, h.rule]; };
    expect(words(s, 1)).toEqual(["Deal 5 damage.", "Deal 5 damage once for each turn of this case."]);
    // Nobody is about to attack: at 0 the words alone say what it waits on.
    expect(words(s, 2)).toEqual(["Draw 1 card for each enemy about to attack. Once a turn."]);
    expect(words(act(quiet, s, { t: "play", card: cardUid(4), target: null }).state, 3)).toEqual(["Fill 1. Exhaust.", "Fill 1 for each card you played this turn."]);
    expect(words(act(quiet, s, spendAction([])).state, 6)).toEqual(["Deal 5 damage twice.", "Deal 5 damage once for each turn of this case."]);
  });

  // Regression (a player, 2026-12-24): with 2 Grit, Haymaker read "Deal 23 damage (15, plus 3 for each Grit you have)", and
  // Grit's own 2 was in the total and not in the sum. No card says a sum in the hand: its number is what the play does, and
  // how it is worked out stands beside it as printed.
  it("no card in the hand says a sum, with every status on or none: each number is what the play does, and one it counts has its rule beside it", () => {
    const cards = Object.values(noir.content.cards).filter((c) => c.type !== "junk");
    const bad: string[] = [];
    let ruled = 0;
    for (const on of [false, true])
      for (const upgraded of [false, true])
        for (const c of cards) {
          if (!on && !/"per":/.test(JSON.stringify(c))) continue;
          const s = edit(start(noir, { case: "ninth_street_shakedown", deck: [c.id, "jab", "duck", "snoop", "sweet_talk", "duck", "duck", "duck", "duck", "duck"], hp: 60 }), (t) => {
            if (upgraded) t.run.deck[cardUid(1)] = { ...t.run.deck[cardUid(1)]!, tier: 1 };
            const { player, enemies } = enc(t);
            player.energy = 6;
            if (!on) return;
            player.block = 7;
            for (const x of [player, ...enemies]) Object.assign(x.statuses, { grit: 2, exposed: 1, shaken: 1, bleeding: 2 });
          });
          const seen = observe(noir, s);
          const card = screen(noir, s).hand.find((h) => h.uid === 1);
          if (card === undefined) continue;
          for (const text of [card.text, ...(card.against ?? []).map((a) => a.text)]) if (/\([^)]*(for each|equal to)/.test(text)) bad.push(`${c.name}: ${text}`);
          const printed = cardText({ game: noir, combat: null }, c, upgraded);
          // Why it does less now stands behind its rule, or alone.
          const rule = card.less === undefined ? card.rule : card.rule?.replace(card.less, "").trim();
          if (rule !== undefined && rule !== "") {
            ruled++;
            if (!printed.includes(rule.split(". ")[0]!) || !/for each|equal to/.test(rule)) bad.push(`${c.name}: its rule is ${rule}`);
          } else if (/^(?!At |Whenever |When |Spent)[^.]*(for each|equal to)/.test(printed) && !/for each|equal to/.test(card.text) && card.miss === null) bad.push(`${c.name}: "${card.text}" says nothing of "${printed}"`);
          const r = rand(1);
          for (const l of legalActions(noir, s)) if (l.action.t === "play" && l.action.card === card.uid) bad.push(...checkPlay(told, seen, card, l, s, r));
        }
    expect(bad.slice(0, 12)).toEqual([]);
    expect(ruled).toBeGreaterThan(20);
  });

  it("Public Record beside a Habit that draws on a kill prints its rule when a kill between two hits draws a card nobody has seen", () => {
    const face = { cost: 1, keywords: [], effect: [], passives: { triggers: [{ on: "enemyDefeated", when: null, effect: [{ op: "draw", n: 1 }] }], statics: [] } } as const;
    const drawsOnKill: CardDef = { id: "ht_draws_on_kill" as CardDef["id"], name: "Draws on a Kill", rarity: "rare", archetype: "neutral", type: "habit", symbols: ["book"], base: face, upgraded: face };
    const g = gameWith({ cards: [drawsOnKill] });
    const deck = ["public_record", "ht_draws_on_kill", "jab", "duck", "snoop", "sweet_talk", "case_file", "gumshoe", "jab", "duck"];
    const rats = (...hps: number[]) => {
      const s = edit(start(g, { case: "rats_in_the_coal_cellar_act1", deck }), (c) => only(c, hps));
      return playOut(s, 2, null, g).state;
    };
    // The first rat falls to the first hit, and the Habit draws from the unseen pile: the next hits read a hand
    // that holds a card the player cannot know.
    const s = rats(1, 30, 30);
    expect(enc(s).piles.window).toEqual([]);
    expect(textOf(s, 1, g)).toBe("Deal 6 damage to all enemies for each different symbol in your hand.");
    const hits = playOut(s, 1, null, g).events.filter((e) => e.e === "hit").map((e) => (e.e === "hit" ? e.amount : 0));
    expect(hits).toHaveLength(3);
    expect(hits[1]).toBe(hits[2]);
    // With no kill nothing is drawn between two hits, so the number is known and is what lands.
    const calm = rats(30, 30, 30);
    const n = Number(/^Deal (\d+) damage to all enemies\.$/.exec(textOf(calm, 1, g))?.[1]);
    expect(n).toBeGreaterThan(0);
    expect(playOut(calm, 1, null, g).events.filter((e) => e.e === "hit").map((e) => e.e === "hit" && e.amount)).toEqual([n, n, n]);
  });
});

// Rule 76 (2026-12-06, BRIEF 5.8): the Exposed you put on an enemy is kept at the coming drop, and the screen says so.
describe("the kept Exposed on the screen", () => {
  it("a blow marked to miss says Miss once, in place of all its hits; two branches that come to the same are said once", () => {
    const s = edit(begin(["double_cross", "bar_brawl", "jab", "snoop", "duck"]), (c) => {
      for (const h of enc(c).piles.hand) if (h.uid <= 2) h.miss = true;
    });
    expect(textOf(s, 1)).toBe("Miss.");
    expect(textOf(s, 2)).toBe("Miss.");
  });

  it("Rough Up's Exposed is marked as kept until the enemy turn's drop, and lasts into the next turn", () => {
    const s = playOut(begin(["rough_up", "jab", "duck", "snoop", "jab"]), 1, 1).state;
    const o = observe(noir, s);
    const v = o.screen;
    if (v.view !== "encounter") throw new Error("not in an encounter");
    const hit = v.enemies[0]!;
    expect(hit).toMatchObject({ exposedFresh: true, statuses: { exposed: 1 } });
    expect(renderObservation(o)).toContain("Exposed 1 (none lost this enemy turn, rule 76)");
    const next = act(noir, s, spendAction([])).state;
    const n = observe(noir, next).screen;
    if (n.view !== "encounter") throw new Error("not in an encounter");
    expect(n.enemies.find((e) => e.uid === hit.uid)).toMatchObject({ exposedFresh: false, statuses: { exposed: 1 } });
  });
});
