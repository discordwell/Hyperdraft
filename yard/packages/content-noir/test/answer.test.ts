// Answering an enemy (core engine/answer.ts), and what the two fights built on it add: a rival who cannot be hit and
// takes the case home, and a man who stands behind a clerk.

import { describe, expect, it } from "vitest";
import type { CardUid, EnemyUid, GameState } from "@yard/core";
import { legalActions, observe } from "@yard/core";
import { act, blow, edit, enc, end, noir, play, start } from "./verify/helpers.ts";

const answers = (s: GameState): string[] => legalActions(noir, s).map((l) => l.key).filter((k) => k.startsWith("answer:"));
const answer = (s: GameState, enemy: number, card: number | null): GameState => act(noir, s, { t: "answer", enemy: enemy as EnemyUid, card: card as CardUid | null }).state;
const purse = (s: GameState, gold: number): GameState => edit(s, (x) => void (x.run.gold = gold));
const hp = (s: GameState, uid: number): number => enc(s).enemies.find((e) => e.uid === uid)?.hp ?? 0;

describe("an intent you can answer with a card", () => {
  // Uids 1 to 5 are the first hand; the Bouncer is enemy 1 and swings on turn 1.
  const s = start(noir, { case: "last_call_at_the_gilded_bell", deck: ["duck", "jab", "gumshoe", "duck", "snoop", ...Array<string>(6).fill("jab")] });

  it("takes any card with his symbol, or a wild, and nothing else", () => {
    expect(answers(s)).toEqual(["answer:e1:1", "answer:e1:3", "answer:e1:4"]);
  });

  it("stops his blow, uses one of the turn's pitches and gives the case nothing", () => {
    const t = answer(s, 1, 1);
    const limit = (x: GameState): number => { const o = observe(noir, x).screen; return o.view === "encounter" ? o.spendLimit : -1; };
    expect(limit(t)).toBe(limit(s) - 1);
    expect(answers(t)).toEqual([]);
    expect(enc(t).progress).toEqual(enc(s).progress);
    // The dry squad dick beside him still swings.
    expect(end(noir, t).run.hp - end(noir, s).run.hp).toBe(blow("bouncer", "bounce"));
  });

  // Regression (2026-12-24): "Whenever you spend a card with a lens" was said of a card given him too, and nothing came of it.
  it("is a spend for whatever you hold that waits for one", () => {
    const deck = ["duck", "jab", "gumshoe", "duck", "snoop", ...Array<string>(6).fill("jab")];
    const next = (relics: string[], card: number): number => enc(end(noir, answer(start(noir, { case: "last_call_at_the_gilded_bell", deck, relics }), 1, card))).piles.hand.length;
    expect([next(["monocle"], 3), next(["monocle"], 1), next([], 3)]).toEqual([6, 5, 5]);
  });

  it("is gone with the pitches: with every one used, no card is taken", () => {
    let t = s;
    for (const card of [1, 3, 4]) if (answers(t).includes(`answer:e1:${card}`)) t = edit(answer(t, 1, card), (x) => void (enc(x).enemies[0]!.intent = enc(s).enemies[0]!.intent));
    expect(answers(t)).toEqual([]);
  });
});

describe("The Other Detective", () => {
  const s = purse(start(noir, { case: "the_other_detective", deck: Array<string>(12).fill("jab") }), 40);

  it("has her fourth box as her second turn ends, and the case pays nothing", () => {
    const t = end(noir, s);
    expect(enc(t).progress.meter?.filled).toBe(2);
    const over = end(noir, t);
    expect(over.screen.screen).not.toBe("encounter");
    expect(over.run.lastEncounter?.way).toBe("unpaid");
    expect(over.run.gold).toBe(40);
  });

  it("sits out a turn for 10, then for 15, and asks nothing you have not got", () => {
    const once = answer(s, 1, null);
    expect(once.run.gold).toBe(30);
    expect(answers(once)).toEqual([]);
    const next = end(noir, once);
    expect(enc(next).progress.meter?.filled).toBe(0);
    const twice = answer(next, 1, null);
    expect(twice.run.gold).toBe(15);
    expect(answers(end(noir, twice))).toEqual([]);
  });

  // The screen said "beat the 2 standing to close the case", and one of the two was her.
  it("cannot be aimed at, and is not among those to beat", () => {
    const aims = legalActions(noir, s).filter((l) => l.key.startsWith("play:")).map((l) => l.key.split(":").at(-1));
    expect([...new Set(aims)]).toEqual(["e2"]);
    const v = observe(noir, edit(s, (x) => enc(x).waves.forEach((w) => void (w.came = 1)))).screen;
    expect(v.view === "encounter" && [v.fightThrough, v.ifCleared]).toEqual([null, null]);
  });
});

describe("Nobody Move", () => {
  // Agnes is enemy 1, Lonnie Pike enemy 2. Uid 1 is a Sweet Talk, 2 to 5 Jabs.
  const s = start(noir, { case: "nobody_move", deck: ["sweet_talk", ...Array<string>(11).fill("jab")] });

  it("a hit on Pike lands on Agnes while he is calm and shakes him, and the next lands on him", () => {
    const tags = (from: GameState) => { const v = observe(noir, from).screen; return v.view === "encounter" ? (v.enemies[1]!.traits ?? []).map((t) => t.id) : null; };
    const once = play(noir, s, 2, 2), twice = play(noir, once, 3, 2);
    expect([hp(once, 1) < hp(s, 1), hp(once, 2)]).toEqual([true, hp(s, 2)]);
    expect([hp(twice, 1), hp(twice, 2) < hp(s, 2)]).toEqual([hp(once, 1), true]);
    expect([tags(s), tags(once)]).toEqual([["behind_her"], []]);
  });

  it("its sign is ticked while the way to him is open, and struck out once nobody stands in front of him", () => {
    const sign = (from: GameState) => (observe(noir, from).screen as unknown as { mech: { case: { says: { short: string; sign: { off?: true; done?: true } } } } }).mech.case.says;
    const gone = edit(s, (x) => void (enc(x).enemies = enc(x).enemies.filter((e) => e.uid !== 1)));
    expect([s, play(noir, s, 2, 2), gone].map((x) => [sign(x).short, sign(x).sign.done, sign(x).sign.off])).toEqual([
      ["Shake him to hit him", undefined, undefined],
      ["He's Shaken now", true, undefined],
      ["Nobody stands in front of him", undefined, true],
    ]);
  });

  it("a card that shakes him first spares her", () => {
    const t = play(noir, play(noir, s, 1, 2), 2, 2);
    expect([hp(t, 1), hp(t, 2) < hp(s, 2)]).toEqual([hp(s, 1), true]);
  });

  it("what a relic does to everybody is no hit he can hide from: she takes her share of it and not his", () => {
    // Two-Headed Coin: 3 to everybody for each Paired card drawn.
    const t = end(noir, start(noir, { case: "nobody_move", deck: Array<string>(12).fill("jab"), relics: ["two_headed_coin"] }));
    const [her, him] = [hp(s, 1) - hp(t, 1), hp(s, 2) - hp(t, 2)];
    expect(her).toBeGreaterThan(0);
    expect(him).toBe(her);
  });

  it("pays no relic once she is down", () => {
    const pays = (from: GameState): string[] => {
      const t = play(noir, edit(from, (x) => { const pike = enc(x).enemies.find((e) => e.uid === 2)!; pike.hp = 1; (pike.statuses as Record<string, number>)["shaken"] = 1; }), 5, 2);
      if (t.screen.screen !== "reward") throw new Error(t.screen.screen);
      return t.screen.queue.map((c) => c.choice);
    };
    const down = play(noir, edit(s, (x) => void (enc(x).enemies[0]!.hp = 1)), 2, 1);
    expect(pays(s)).toContain("eliteRelic");
    expect(pays(down)).not.toContain("eliteRelic");
  });
});

// Regression (a player, 2026-12-24): "Each lens you spend holds one still" at Lindauer's, where a lens given to the one in
// the Doorway holds nobody; the Wire Chief hears a key spent on the case, and not one you give to him.
describe("a room's rule about the symbols you spend", () => {
  it("says 'on the case' wherever a man there takes a symbol too", () => {
    const takes = (enemy: string): boolean => {
      const { pattern } = noir.content.enemies[enemy as never] as { readonly pattern: unknown };
      return /"answer":\{"symbol":"(?!wild)/.test(JSON.stringify(pattern));
    };
    const rules = Object.values(noir.content.cases).flatMap((c) => {
      const said = (c.mech?.["case"] as { readonly says?: { readonly line: string; readonly more?: string } } | undefined)?.says, line = `${said?.line ?? ""} ${said?.more ?? ""}`;
      return /(symbol|lens|key|boot|lips|book)[^.]* spen[dt]/.test(line) && [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].some((s) => takes(s.enemy)) ? [line] : [];
    });
    expect(rules.length).toBeGreaterThanOrEqual(2);
    expect(rules.filter((line) => !line.includes("on the case"))).toEqual([]);
  });
});

// Regression (played on Hard, 2026-12-24): Stumpy Regan was given Mrs. Abernathy's glass, the page struck out his swing and
// said that he does nothing this turn, and he hit for 8 all the same.
describe("a man whose answer is the room's own deed", () => {
  it("keeps his move where the deed says so, and nowhere else", () => {
    const wrong: string[] = [];
    const seen = new Set<string>();
    for (const c of Object.values(noir.content.cases)) {
      let s = start(noir, { case: c.id, deck: Array.from({ length: 4 }, () => ["shorthand", "sweet_talk", "snoop", "duck", "jab"]).flat(), hp: 9999 });
      for (let turn = 0; turn < 3 && s.screen.screen === "encounter"; turn++) {
        for (const key of answers(s).filter((k) => !k.endsWith(":ahead") && !k.endsWith(":gold"))) {
          const [, foe, card] = key.split(":");
          const uid = Number(foe!.slice(1));
          const o = observe(noir, s).screen;
          const does = o.view === "encounter" ? o.enemies.find((e) => e.uid === uid)?.answer : undefined;
          const acts = does !== undefined && does.symbol !== null && does.does?.acts === true;
          const after = answer(s, uid, Number(card));
          const he = after.screen.screen === "encounter" ? observe(noir, after).screen : null;
          const his = he?.view === "encounter" ? he.enemies.find((e) => e.uid === uid)?.intent : undefined;
          const moves = his !== null && his !== undefined && his.parts.length > 0;
          seen.add(c.id);
          if (moves !== acts) wrong.push(`${c.id} ${key}: ${his?.text}`);
        }
        s = end(noir, s);
      }
    }
    expect(seen.size).toBeGreaterThan(10);
    expect(wrong).toEqual([]);
  });
});
