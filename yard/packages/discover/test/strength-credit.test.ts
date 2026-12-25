// Lost health names its card (HS-a; HQ's not-built 3). Core's `loseHp` named no source, so a module's loss with no hit
// (the third game's press takes a foe's nerve) reached the balance read's crediting as Bleeding, and the strength
// measure read the third game's starter work as untrusted. A module names the card (`loseHp(es, unit, n, by)`), the `hp`
// event keeps it, and the strength measure credits it to the card. On the herd fixture, Prod's loss is the module's.

import { describe, expect, it } from "vitest";
import type { Game, Mechanic } from "@yard/core";
import { caseId, loseHp } from "@yard/core";
import { makeBot } from "@yard/sim";
import { walkStep } from "../src/walk-step.ts";
import { creditNamedLoss, starterWork } from "../src/strength.ts";
import type { Build, Gauntlet } from "../src/types.ts";
import { RUMMAGE, herd, herdGame } from "../../sim/test/contract/herd.ts";

/**
 * The herd fixture with a card whose module takes the foe's health itself (core loseHp), as the third game's press
 * takes a foe's nerve, and names the card that made the loss.
 */
const PROD = "scaffold_prod";
const prodCard = { id: PROD, name: "Prod", rarity: "common", archetype: "neutral", type: "skill", symbols: [], base: { cost: 0, keywords: [], effect: [{ op: "mech", id: "herd", ev: "prod", n: 5, target: { sel: "chosen" } }] }, upgraded: { cost: 0, keywords: [], effect: [{ op: "mech", id: "herd", ev: "prod", n: 5, target: { sel: "chosen" } }] } };
const withProd = (named: boolean): Game => {
  const apply: NonNullable<Mechanic["cardOp"]>["apply"] = (es, s, ev, n, at) => {
    if (ev !== "prod") return herd.cardOp!.apply(es, s, ev, n, at);
    if (at.target !== null) loseHp(es, { unit: "enemy", uid: at.target }, n, named ? { src: "card", card: at.card, attack: false } : undefined);
  };
  const g = herdGame as unknown as Game;
  return { ...g, content: { ...g.content, cards: { ...g.content.cards, [PROD]: prodCard } } as never, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, defining: { ...herd, cardOp: { ...herd.cardOp!, text: (ev, n, said) => (ev === "prod" ? `it loses ${n}` : herd.cardOp!.text(ev, n, said)) , apply } } } } };
};
const prodGame = withProd(true);

const starter: Build = { deck: [PROD, PROD, PROD, PROD, RUMMAGE, PROD].map((c) => [c, false] as const), relics: [] };
const gauntlet: Gauntlet = { fights: [{ case: caseId("scaffold_first"), difficulty: "regular", hp: 60 }], shuffles: 4, seedBase: 4_100_000, death: 24 };
const work = (game: Game) => starterWork({ game, bot: makeBot(game, { bot: "t2" }), starter, gauntlet, credit: walkStep as never });
const total = (w: ReturnType<typeof work>, name: string) => w.dealt.reduce((a, d) => a + (d[name] ?? 0), 0);

/** The herd as it was: its prod took the foe's health and named nothing. */
const unnamed = withProd(false);

describe("a module card's lost health is credited to the card", () => {
  // Bug 2026-12-11: health lost to a card through a game's own rules was told as no card's.
  it("Prod's loss is Prod's work, none of it Bleeding", () => {
    const w = work(prodGame);
    expect(total(w, "Prod")).toBeGreaterThan(0);
    expect(total(w, "Bleeding")).toBe(0);
  });

  it("credited once: the loss is taken out of the log the balance read's crediting walks", () => {
    const seen: [string, number][] = [];
    const log = [{ block: "play", children: [{ e: "hp", unit: { unit: "enemy", uid: 9 }, delta: -5, after: 25, cause: "bleeding", by: { src: "card", card: 1, attack: false } }, { e: "hp", unit: { unit: "enemy", uid: 9 }, delta: -2, after: 23, cause: "bleeding" }] }];
    const before = { run: { deck: { 1: { card: PROD } } } } as never;
    const rest = creditNamedLoss(prodGame, before, log, (s, n) => void seen.push([s, n]));
    expect(seen).toEqual([["Prod", 5]]);
    expect(JSON.stringify(rest)).not.toContain('"by"');
    expect(JSON.stringify(rest)).toContain('"delta":-2');
  });
});

describe("the planted absence: a module that names no card", () => {
  it("its loss is read as Bleeding, put on no card of the starter", () => {
    const w = work(unnamed);
    expect(total(w, "Prod")).toBe(0);
    expect(total(w, "Bleeding")).toBeGreaterThan(0);
  });
});
