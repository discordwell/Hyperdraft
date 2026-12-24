// The cards of 2026-12-24, each by what it does to a fight: the real `step`, the deck dealt in its listed order.

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { blowOf } from "../wiki/reads.ts";
import { Play } from "./questions/first.ts";

const CUTS = "cut cut cut cut cut";
const rests = (p: Play, foe: string): boolean => p.foe(foe).intent === null || p.foe(foe).intent!.hesitate === true;
/** What it does in its first turns, and what each costs her with nothing on. */
function orderOf(room: string, foe: string, turns: number): { readonly moves: readonly string[]; readonly costs: readonly number[] } {
  const p = Play.at(room, CUTS), moves: string[] = [], costs: number[] = [];
  for (let k = 0; k < turns; k++) { p.enc.player.block = 0; moves.push(p.shows(foe)); const { hp } = p; p.end(); costs.push(hp - p.hp); }
  return { moves, costs };
}

describe("Have Another Go", () => {
  it("brings the next move now and none next turn, and the foe goes on from there", () => {
    const { moves, costs } = orderOf("a1_watchman", "watchman", 3), p = Play.at("a1_watchman", `twomoves ${CUTS}`.slice(0, -4)).play("twomoves");
    p.enc.player.block = 0;
    expect(p.mark("watchman", "Two moves")).toBeDefined();
    const { hp } = p;
    p.end();
    expect(hp - p.hp).toBe(costs[0]! + costs[1]!);
    expect([rests(p, "watchman"), p.mark("watchman", "Has had its turn") !== undefined]).toEqual([true, true]);
    const then = p.hp;
    p.end();
    expect([then - p.hp, p.shows("watchman"), rests(p, "watchman")]).toEqual([0, moves[2], false]);
  });
  it("counts both blows in what is coming, and is played once on a foe", () => {
    const p = Play.at("a1_watchman", "twomoves twomoves brace comeon cut"), first = p.card("brace").text;
    p.play("twomoves");
    expect(p.card("brace").text).not.toBe(first);
    expect([p.card("twomoves").playable, p.card("twomoves").why]).toEqual([false, "Nobody here has a move to make."]);
  });
  it("gives a foe that made no move for it its next turn", () => {
    const p = Play.at("a1_trapjaw", "twomoves cut plate cut wait").end().play("twomoves", "trapjaw").play("wait", "trapjaw").end();
    expect(rests(p, "trapjaw")).toBe(false);
  });
  // Loy in the Squire's shell puts a card of theirs in her first hand, which Play.at does not know.
  it.each(Object.keys(game.content.cases).filter((c) => c !== "a3_loy_squire"))("ends the turn and the next in %s, on one foe and on all of them", (room) => {
    const act = Number(/^a(\d)/.exec(room)?.[1] ?? 1) as 1 | 2 | 3;
    for (const id of ["twomoves", "twomoves+"]) {
      const p = Play.at(room, `${id} cut cut cut cut`, { act, hard: true });
      p.state.run.hp = p.state.run.maxHp = 9999;
      if (p.card(id).playable === false) continue;
      p.play(id);
      const { screen } = p.obs, marked = screen.view === "encounter" ? screen.enemies.filter((e) => e.traits?.some((t) => t.name === "Two moves")).map((e) => e.uid) : [];
      p.end();
      for (const { uid } of p.enc.enemies.filter((e) => marked.includes(e.uid))) {
        const e = p.enc.enemies.find((x) => x.uid === uid)!;
        expect(e.intent === null || e.intent.hesitate === true, `${e.enemy} rests`).toBe(true);
      }
      p.end(2);
    }
  });
});

describe("Missed Me", () => {
  it("pays for what was thrown and did not hurt, if the turn ended Soft", () => {
    const charge = blowOf("watchman", "charge");
    const at = (deck: string): Play => { const p = Play.at("a1_watchman", deck); while (p.shows("watchman") !== "charge") p.end(); p.enc.player.block = 0; return p; };
    const p = at("missedme slip cut cut cut").play("missedme").play("slip"), { hp } = p;
    expect(p.view.bets).toEqual([5]);
    p.end();
    expect([p.hp, p.might]).toEqual([hp, Math.floor(charge / 5)]);
    // All of it hurt: nothing.
    const bare = at("missedme cut cut cut cut").play("missedme").end();
    expect(bare.might).toBe(0);
    // Shell on as the turn ends: nothing, though it stopped the blow.
    const worn = at("missedme plate cut cut cut").play("missedme").play("plate").end();
    expect(worn.might).toBe(0);
  });
  it("counts the half that the Bit of Fence keeps off her, and pays more on the better side", () => {
    const at = (id: string): Play => { const p = Play.at("a1_watchman", `${id} cut cut cut cut`, { relics: ["wedge"] }); while (p.shows("watchman") !== "charge") p.end(); p.enc.player.block = 0; return p.play(id).end(); };
    const charge = blowOf("watchman", "charge"), kept = charge - Math.floor(charge / 2);
    expect([at("missedme").might, at("missedme+").might]).toEqual([Math.floor(kept / 5), Math.floor(kept / 3)]);
  });
});

describe("One Is Plenty", () => {
  it("draws a card more for each limb missing in place of one fewer", () => {
    const deck = (id: string) => `${id} arm arm cut plate plate plate cut cut cut cut cut cut`;
    const hand = (id: string, plays: boolean) => { const p = Play.at("a1_watchman", deck(id)); if (plays) p.play(id); return p.play("arm").play("arm").end().hand.length; };
    expect([hand("plenty", false), hand("plenty", true), hand("plenty+", true)]).toEqual([3, 7, 9]);
  });
});

describe("Get My Wind Back", () => {
  const thick = (deck: string, relics: readonly string[] = []): Play => { const p = Play.at("a1_watchman", deck, { relics }); p.enc.player.block = 30; return p; };
  it("gives energy and cards for the next moult in place of Might, once", () => {
    const p = thick("windback windback cut cut plate plate plate plate cut").play("windback");
    expect([p.view.moult.gets, p.view.moult.might, p.view.moult.per]).toEqual([3, 0, 10]);
    expect(p.card("windback").why).toBe("Your next moult gives energy already.");
    const { energy, hand } = p, held = hand.length;
    p.moult();
    expect([p.energy, p.hand.length, p.might]).toEqual([energy - 1 + 3, held + 3, 0]);
    expect(p.view.moult.gets).toBeUndefined();
    p.end();
    p.enc.player.block = 20;
    expect(p.gives).toBeGreaterThan(0);
  });
  it("gives more on the better side, and counts old Shell twice", () => {
    const p = thick("windback+ cut cut cut plate plate plate plate plate plate").play("windback+");
    expect(p.view.moult.gets).toBe(4);
    const old = Play.at("a1_watchman", "windback cut cut cut plate plate");
    old.enc.player.block = 30;
    (old.enc.mech!["moult" as never] as { old: number }).old = 30;
    expect(old.play("windback").view.moult.gets).toBe(6);
  });
  it("comes with the next hand where the moult came after her turn", () => {
    const run = (deck: string) => { const p = thick(deck).play("windback").play("halfway").end(); return { energy: p.energy, cards: p.hand.length, might: p.might, shed: p.view.shedMost }; };
    const got = run("windback halfway cut cut plate plate plate plate plate plate plate plate plate plate"), n = Math.floor((2 * got.shed) / 10);
    expect(n).toBeGreaterThan(0);
    // A hand holds ten.
    expect(got).toMatchObject({ energy: 3 + n, cards: Math.min(10, 5 + n), might: 0 });
  });
  it("makes the Bloody Apron pay energy, and the Trophy Cord nothing", () => {
    const p = Play.at("a1_watchman", "windback cut cut cut plate plate plate plate plate plate plate", { relics: ["apron", "cord"] });
    p.state.run.mech = { ...p.state.run.mech, moult: { ...(p.state.run.mech?.["moult" as never] as object), trophies: 3 } } as never;
    p.enc.player.block = 15;
    const mech = p.enc.mech!["moult" as never] as { old: number; things: { lost: number } };
    mech.old = 15;
    mech.things.lost = 15;
    p.play("windback");
    expect([p.view.moult.gets, p.view.moult.cord, p.view.moult.might]).toEqual([4, 0, 0]);
    const { energy } = p;
    p.moult();
    expect([p.energy - energy + 1, p.might]).toEqual([4, 0]);
  });
});

describe("That Got Your Attention", () => {
  it("pays an energy and a card when a moult brings on a foe that was not attacking, once a turn", () => {
    const fresh = Play.at("a1_watchman", "attention split plate cut cut plate plate cut cut cut cut").play("attention"), { energy, hand } = fresh;
    expect(fresh.view.moult.smells.length).toBe(1);
    const n = hand.length;
    fresh.moult();
    expect([fresh.shows("watchman"), fresh.energy, fresh.hand.length]).toEqual(["lunge", energy - 1 + 1, n + 1]);
    fresh.play("plate").play("split");
    expect([fresh.energy, fresh.hand.length]).toEqual([energy - 1, n + 1 - 2]);
  });
  it("pays with the next hand for a moult that waited for the turn to begin", () => {
    const deck = (id: string) => `${id} halfway plate cut cut ${"plate ".repeat(12)}`.trim(), paid: number[] = [];
    for (const room of Object.keys(game.content.cases).filter((c) => c.startsWith("a1_"))) {
      const at = (id: string): Play => { const p = Play.at(room, deck(id)); p.state.run.hp = p.state.run.maxHp = 9999; return p.play(id).play("halfway").end(); };
      const without = at("mend"), withIt = at("attention"), come = withIt.view.smelt.length;
      expect([withIt.energy - without.energy, withIt.hand.length - without.hand.length], room).toEqual([come, come]);
      paid.push(come);
    }
    expect(Math.max(...paid)).toBeGreaterThan(0);
  });
  it("on the better side the blow it was drawing back never comes", () => {
    const next = (id: string): readonly [boolean, string, string] => {
      const p = Play.at("a1_watchman", `${id} plate plate cut cut`).play(id).moult(), sign = p.mark("watchman", "Next turn") !== undefined;
      p.end();
      const first = p.shows("watchman");
      return [sign, first, p.end().shows("watchman")];
    };
    const { moves } = orderOf("a1_watchman", "watchman", 4);
    expect(next("attention")).toEqual([true, moves[1], moves[2]]);
    expect(next("attention+")).toEqual([false, moves[2], moves[3]]);
  });
  it("does not take what a foe turns to by itself as a turn begins for one that comes", () => {
    for (const room of Object.keys(game.content.cases).filter((c) => c !== "a3_loy_squire")) {
      const act = Number(/^a(\d)/.exec(room)?.[1] ?? 1) as 1 | 2 | 3, p = Play.at(room, "attention cut plate cut cut cut cut cut cut cut cut cut", { act, hard: true });
      p.state.run.hp = p.state.run.maxHp = 9999;
      if (p.card("attention").playable === false) continue;
      p.play("attention");
      for (let k = 0; k < 4 && p.fighting; k++) { p.end(); if (p.fighting) expect((p.enc.mech!["moult" as never] as { came?: unknown }).came, `${room}, turn ${p.enc.turn}`).toBeUndefined(); }
    }
  });
});

describe("Keep the Scraps", () => {
  it("stands what she has no room for in front of her, and lets no full shell refuse a card that gives Shell", () => {
    const p = Play.at("a1_watchman", "scraps plate plate takedoor cut").play("scraps");
    p.enc.player.block = 30;
    // Regression: it said "Gain 0 Shell" on a full shell, and put 7 in front of her.
    expect(p.card("plate").text).toBe("Gain 7 Shell.");
    p.play("plate").play("plate");
    expect([p.shell, p.view.stand?.hp]).toEqual([30, 14]);
    Object.assign(p.enc.player, { energy: 9 });
    expect(p.play("takedoor").view.stand?.hp).toBe(28);
  });
  it("takes Shell that a smaller shell has no room for; on the better side what breaks it goes no further", () => {
    const p = Play.at("a1_watchman", "scraps door plate cut cut", { hp: 60 });
    Object.assign(p.enc.player, { energy: 9, block: 30 });
    p.enc.player.statuses.grit = 1;
    p.play("scraps").play("door");
    expect([p.shell, p.view.stand?.hp]).toEqual([15, 15]);
    const into = (id: string): number => {
      const q = Play.at("a1_watchman", `${id} plate cut cut cut`).play(id);
      while (q.shows("watchman") !== "charge") q.end();
      Object.assign(q.enc.player, { energy: 9, block: 30 });
      if (!q.hand.includes("plate")) return NaN;
      return 30 - q.play("plate").end().shell;
    };
    const charge = blowOf("watchman", "charge");
    expect([into("scraps"), into("scraps+")]).toEqual([charge - 7, 0]);
  });
});

describe("On Second Thoughts", () => {
  it("turns all her Might into Shell, past what her shell holds, and is refused where it would give none", () => {
    const at = (id: string, relics: readonly string[] = []): Play => { const p = Play.at("a1_watchman", `${id} plate cut cut cut`, { relics }); p.enc.player.statuses.grit = 10; p.enc.player.block = 0; return p; };
    for (const [id, each] of [["second", 5], ["second+", 8]] as const) {
      const p = at(id);
      expect(p.card(id).text).toContain(`(${10 * each})`);
      expect([p.play(id).shell, p.might]).toEqual([10 * each, 0]);
    }
    for (const relic of ["grease", "rasp"]) expect([at("second", [relic]).card("second").playable, relic]).toEqual([false, relic]);
    // Regression (player 11, 2026-12-24): "Gain 0 Shell" never said which of fifteen relics kept it off her.
    expect(Play.at("a1_watchman", "plate cut cut cut cut", { relics: ["rasp"] }).card("plate").why).toBe("The Wallfish's Tongue: no Shell.");
    const slept = Play.at("a1_watchman", "plate cut cut cut cut", { relics: ["bed"] });
    expect([slept.card("plate").why ?? null, (slept.moult(), slept.card("plate").why)]).toEqual([null, "Camp Bed: no Shell."]);
    const none = Play.at("a1_watchman", "second plate cut cut cut");
    expect(none.card("second").why).toBe("It would give you no Shell.");
  });
});

describe("Out Through the Hole", () => {
  it("the foe that breaks the last of her Shell misses with the rest; on the better side all of them do", () => {
    const costs = (id: string | null): readonly [number, number] => {
      const p = Play.at("a1_pismires", `${id ?? "cut"} plate cut cut cut`, { hard: true });
      if (id !== null) p.play(id);
      p.enc.player.block = 1;
      const { hp } = p, { enemies } = p.enc;
      p.end();
      return [hp - p.hp, enemies.length];
    };
    const [all] = costs(null), [plain] = costs("hole"), [better] = costs("hole+");
    expect(plain).toBeLessThanOrEqual(all);
    expect(better).toBeLessThan(plain);
  });
  it("a foe of many hits breaks her with one and misses with the others", () => {
    const p = Play.at("a1_forty", "hole plate cut cut cut", { hard: true });
    for (let k = 0; k < 6; k++) {
      const hits = p.seen("forty_legs").intent?.parts.find((x) => x.part === "hit") as { hits: number; perHit: number } | undefined;
      if (hits !== undefined && hits.hits > 2) {
        if (p.hand.includes("hole")) p.play("hole");
        p.enc.player.block = 1;
        const { hp } = p;
        expect(hp - p.end().hp).toBeLessThanOrEqual(hits.perHit);
        return;
      }
      p.end();
    }
    throw new Error("it never hit more than twice");
  });
});

describe("Leave the Claw In It", () => {
  /** An old shell of `cast` Shell lies there, and she has no Shell on: whoever hits, hits that one first. */
  const left = (hand: string, cast = 4, room = "a1_watchman", given: Parameters<typeof Play.at>[2] = {}): Play => {
    const p = Play.at(room, hand, given);
    (p.enc.mech!["moult" as never] as { cast: number }).cast = cast;
    p.enc.player.block = 0;
    return p;
  };
  const asked = (p: Play): readonly string[] => (p.view.goIn ?? []).map((uid) => p.state.run.deck[uid]!.card);
  const puts = (p: Play, id: string): Play => p.does({ t: "chooseCard", card: p.enc.piles.hand.find((h) => p.state.run.deck[h.uid]!.card === id)!.uid });
  const attacks = (p: Play, foe: string): Play => { for (let k = 0; k < 6 && p.seen(foe).intent?.parts.every((x) => x.part !== "hit"); k++) p.end(); return p; };

  it("asks for an attack of the hand, one, and it goes to the discard pile; the better side takes all of them", () => {
    const p = left("loaded crusher cut plate shoulder").play("loaded");
    expect(asked(p)).toEqual(["crusher", "cut"]);
    puts(p, "crusher");
    expect([p.enc.pending, p.view.stand?.hp, p.view.stand?.in?.length, p.hand]).toEqual([null, 4, 1, ["cut", "plate", "shoulder"]]);
    expect(p.enc.piles.discard.map((uid) => p.state.run.deck[uid]!.card)).toContain("crusher");
    const all = puts(puts(left("loaded+ crusher cut plate shoulder").play("loaded+"), "cut"), "crusher");
    expect([all.enc.pending, all.view.stand?.in?.length]).toEqual([null, 2]);
  });
  it("is a plain old shell stood up where she has no attack, or puts none in", () => {
    expect(left("loaded plate plate plate").play("loaded").enc.pending).toBeNull();
    const none = left("loaded cut plate").play("loaded").does({ t: "doneChoosing" });
    expect([none.view.stand?.hp, none.view.stand?.in]).toEqual([4, undefined]);
  });
  it("the foe that breaks it takes the blow with the Might she has by then, and what is left of the hit goes on to her", () => {
    const p = attacks(left("loaded cut plate plate", 4), "watchman"), blow = blowOf("watchman", p.shows("watchman"));
    (p.enc.mech!["moult" as never] as { cast: number }).cast = 4;
    p.enc.player.block = 0;
    p.enc.player.energy = 3;
    if (!p.hand.includes("loaded")) throw new Error(`no card for it: ${p.hand.join(" ")}`);
    puts(p.play("loaded"), "cut");
    p.enc.player.statuses.grit = 3;
    const { hp } = p.foe("watchman"), her = p.hp;
    p.end();
    expect([hp - p.foe("watchman").hp, her - p.hp, p.view.stand]).toEqual([6 + 3, blow - 4, null]);
  });
  it("one that falls to it in the middle of its move does not hit again", () => {
    const p = left("loaded crusher cut plate", 1, "a1_forty", { hard: true });
    for (let k = 0; k < 8; k++) {
      const hits = p.seen("forty_legs").intent?.parts.find((x) => x.part === "hit") as { hits: number; perHit: number } | undefined;
      if (hits !== undefined && hits.hits > 1 && p.hand.includes("loaded") && p.hand.includes("crusher")) {
        (p.enc.mech!["moult" as never] as { cast: number }).cast = 1;
        p.enc.player.block = 0;
        puts(p.play("loaded"), "crusher").weak("forty_legs");
        const { hp } = p;
        p.end();
        expect(p.won).toBe(true);
        expect(hp - p.hp).toBeLessThanOrEqual(hits.perHit - 1);
        return;
      }
      p.enc.player.block = 30;
      p.end();
    }
    throw new Error("it never hit twice with both cards in the hand");
  });
  it("goes with the shell where no foe breaks it", () => {
    const p = puts(left("loaded cut topple plate").play("loaded"), "cut").play("topple");
    expect(p.view.stand).toBeNull();
  });
  it("keeps what is in it when more is put on to it", () => {
    const p = puts(left("loaded cut drag plate").play("loaded"), "cut").play("drag");
    expect([p.view.stand?.hp, p.view.stand?.in?.length]).toEqual([4 + 9, 1]);
  });
  it("Put My Back Out takes her Might only as it goes off; the Sledgehammer makes a dear blow land twice", () => {
    const takes = (card: string, relics: readonly string[]): readonly [number, number] => {
      const p = left(`loaded ${card} plate plate`, 1, "a1_pismires", { hard: true, relics });
      puts(p.play("loaded"), card);
      p.enc.player.statuses.grit = 2;
      for (const e of p.enc.enemies) Object.assign(e, { hp: 200, maxHp: 200 });
      p.end();
      return [800 - p.enc.enemies.slice(0, 4).reduce((n, e) => n + e.hp, 0), p.might];
    };
    expect(takes("backout", [])).toEqual([7 + 5 * 2, 0]);
    const [once, might] = takes("crusher", []), [twice] = takes("crusher", ["sledge"]);
    expect([might, twice]).toEqual([2, 2 * once]);
  });
});

describe("the three of the first build", () => {
  it("Give It Time to Set: Shell from last turn stops two or three for one, new Shell one for one and first", () => {
    const at = (id: string): Play => { const p = Play.at("a1_watchman", `${id} plate plate cut cut`).play(id); while (p.shows("watchman") !== "charge") p.end(); return p; };
    const charge = blowOf("watchman", "charge");
    for (const [id, each] of [["setting", 2], ["setting+", 3]] as const) {
      const p = at(id);
      p.enc.player.block = 30;
      (p.enc.mech!["moult" as never] as { old: number }).old = 30;
      expect(30 - p.end().shell).toBe(Math.ceil(charge / each));
    }
  });
  it("Catch Him on the Backswing: the blow shown for next turn, only while she is Soft", () => {
    const p = Play.at("a1_watchman", "backswing backswing+ plate cut cut");
    while (p.mark("watchman", "Next turn") === undefined) p.end();
    p.enc.player.block = 0;
    const { hp } = p.foe("watchman"), next = blowOf("watchman", "charge");
    p.play("backswing");
    expect(hp - p.foe("watchman").hp).toBeGreaterThanOrEqual(next);
  });
  it("You Should See the New One: 2 Might for each limb that grows back", () => {
    const p = Play.at("a1_watchman", "newone arm arm plate cut").play("newone").play("arm").play("arm"), { gives } = p;
    expect(p.moult().might).toBe(gives + 4);
  });
});
