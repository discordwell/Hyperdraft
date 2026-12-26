// Answering an enemy with a card (core engine/answer.ts).

import { describe, expect, it } from "vitest";
import type { CardUid, EnemyUid, GameState } from "@yard/core";
import { legalActions, observe } from "@yard/core";
import { act, enc, end, noir, see, start } from "./verify/helpers.ts";

const answers = (s: GameState): string[] => legalActions(noir, s).map((l) => l.key).filter((k) => k.startsWith("answer:"));
const answer = (s: GameState, enemy: number, card: number): GameState => act(noir, s, { t: "answer", enemy: enemy as EnemyUid, card: card as CardUid }).state;
// Uids 1 to 5 are the first hand; the Bouncer is enemy 1 and swings on turn 1.
const DECK = ["duck", "jab", "gumshoe", "duck", "snoop", ...Array<string>(6).fill("jab")];
const bell = (relics: string[] = []): GameState => start(noir, { case: "last_call_at_the_gilded_bell", deck: DECK, relics });

describe("a man who can be given a card", () => {
  it("takes one with his symbol or a wild: it stops his blow, is one of the turn's pitches and gives the case nothing", () => {
    const s = bell(), t = answer(s, 1, 1);
    expect(answers(s)).toEqual(["answer:e1:1", "answer:e1:3", "answer:e1:4"]);
    expect([see(t).spendLimit, answers(t), enc(t).progress]).toEqual([see(s).spendLimit! - 1, [], enc(s).progress]);
    expect(end(noir, t).run.hp - end(noir, s).run.hp).toBe(see(s).incoming.total - see(t).incoming.total);
    expect(see(t).incoming.total).toBeLessThan(see(s).incoming.total);
  });

  // Regression (2026-12-24): "Whenever you spend a card with a lens" was said of a card given him too, and nothing came of it.
  it("has it spent, for whatever you hold that waits for one", () => {
    const next = (relics: string[], card: number): number => enc(end(noir, answer(bell(relics), 1, card))).piles.hand.length;
    expect(next(["monocle"], 3) - next([], 3)).toBe(1);
    expect(next(["monocle"], 1)).toBe(next([], 3));
  });

  // The screen said "beat the 2 standing to close the case", and one of the two was her.
  it("and cannot be hit, is not among those to beat", () => {
    const s = start(noir, { case: "the_other_detective", deck: Array<string>(12).fill("jab") });
    expect([...new Set(legalActions(noir, s).filter((l) => l.key.startsWith("play:")).map((l) => l.key.split(":").at(-1)))]).toEqual(["e2"]);
    enc(s).waves.forEach((w) => void (w.came = 1));
    expect([see(s).fightThrough, see(s).ifCleared]).toEqual([null, null]);
  });
});

// Regression (a player, 2026-12-24): "Each lens you spend holds one still" at Lindauer's, where a lens given to the one in
// the Doorway holds nobody; the Wire Chief hears a key spent on the case, and not one you give to him.
it("a room's rule about the symbols you spend says 'on the case' wherever a man there takes a symbol too", () => {
  const takes = (enemy: string): boolean => /"answer":\{"symbol":"(?!wild)/.test(JSON.stringify((noir.content.enemies[enemy as never] as { readonly pattern: unknown }).pattern));
  const rules = Object.values(noir.content.cases).flatMap((c) => {
    const said = (c.mech?.["case"] as { readonly says?: { readonly line: string; readonly more?: string } } | undefined)?.says, line = `${said?.line ?? ""} ${said?.more ?? ""}`;
    return /(symbol|lens|key|boot|lips|book)[^.]* spen[dt]/.test(line) && [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].some((s) => takes(s.enemy)) ? [line] : [];
  });
  expect(rules.length).toBeGreaterThan(1);
  expect(rules.filter((line) => !line.includes("on the case"))).toEqual([]);
});

// Regression (played on Hard, 2026-12-24): Stumpy Regan was given Mrs. Abernathy's glass, the page struck out his swing and
// said that he does nothing this turn, and he hit for 8 all the same.
it("a man whose answer is the room's own deed keeps his move where the deed says so, and nobody else does", () => {
  const wrong: string[] = [], met = new Set<string>();
  const him = (s: GameState, uid: number) => (s.screen.screen === "encounter" ? see(s).enemies.find((e) => e.uid === uid) : undefined);
  for (const c of Object.values(noir.content.cases)) {
    let s = start(noir, { case: c.id, deck: Array.from({ length: 4 }, () => ["shorthand", "sweet_talk", "snoop", "duck", "jab"]).flat(), hp: 9999 });
    for (let turn = 0; turn < 3 && s.screen.screen === "encounter"; turn++, s = end(noir, s)) {
      for (const [key, foe, card] of answers(s).map((k) => [k, ...k.split(":").slice(1)] as const)) {
        if (Number.isNaN(Number(card)) || key.endsWith(":ahead")) continue;
        const uid = Number(foe!.slice(1)), does = him(s, uid)?.answer, his = him(answer(s, uid, Number(card)), uid)?.intent;
        met.add(c.id);
        if (((his?.parts.length ?? 0) > 0) !== (does !== undefined && does.symbol !== null && does.does?.acts === true)) wrong.push(`${c.id} ${key}: ${his?.text}`);
      }
    }
  }
  expect(met.size).toBeGreaterThan(10);
  expect(wrong).toEqual([]);
});
