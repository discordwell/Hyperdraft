// The line's data on content and its check (unit line-turn; promises 5 and 19). Each promise's example is a function of
// the game it reads, so a break runs the same example on a planted copy and sees it fail.

import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { ActionCardDef, CardDef, Content, Game, Json, Mechanic } from "../../../packages/core/src/index.ts";
import { caseId, enemyId } from "../../../packages/core/src/index.ts";
import { plan } from "../bible/plan.ts";
import { STARTER, card } from "../content/keys.ts";
import { CARD_DEFS, KINDS } from "../mechanics/line/cards.ts";
import { caseLineOf, cardLineOf, foeLineOf, lineCheck } from "../mechanics/line/data.ts";
import { line } from "../mechanics/line/index.ts";
import type { CardLine } from "../mechanics/types.ts";
import { LINE } from "../mechanics/types.ts";
import { failsAsExample, fixture, FOE, FX, withContent, withLine } from "./helpers/fixture.ts";

/** A card's definition in the game. */
const defIn = (game: Game, key: string): CardDef => game.content.cards[card(key as never)]!;

/** The game with one card's line data changed (the face kept as it is). */
function withCardLine(key: string, change: (d: CardLine) => CardLine, game: Game = fixture): Game {
  const def = defIn(game, key) as ActionCardDef;
  const data = def.mech![LINE] as unknown as CardLine;
  const planted: ActionCardDef = { ...def, mech: { ...def.mech, [LINE]: change(data) as unknown as Json } };
  return withContent((c: Content) => ({ ...c, cards: { ...c.cards, [def.id]: planted } }), game);
}

const codes = (game: Game): string[] => lineCheck(game).map((f) => f.code);

/** Promise 5: no reader is of the kind it counts, and no reader counts what a starter card raises. */
function promise5(game: Game): void {
  expect(codes(game).filter((c) => c === "line.reader-own-kind" || c === "line.reads-starter")).toEqual([]);
  const own: Record<string, string | null> = { grinds: "grind", flips: "flip", held: "grab", spinning: "spin", bails: null, gifts: null };
  for (const def of Object.values(game.content.cards)) {
    if (def === undefined) continue;
    const d = cardLineOf(game, def);
    if (d?.reader === undefined) continue;
    if (d.reader.count === "kinds") expect(d.kind, `${def.name} reads kinds of trick and must be plain`).toBeNull();
    else expect(d.kind === null || d.kind !== own[d.reader.count], `${def.name} is a ${d.kind} and reads ${d.reader.count}`).toBe(true);
  }
}

/** Promise 19: the starter holds no kind, no spin and no Hold, and the check finds none there. */
function promise19(game: Game): void {
  expect(codes(game).filter((c) => c.startsWith("line.starter-"))).toEqual([]);
  for (const id of game.content.starterDeck) {
    const d = cardLineOf(game, game.content.cards[id]!);
    if (d === null) continue;
    expect([d.kind, d.half ?? 0, d.hold ?? 0], game.content.cards[id]!.name).toEqual([null, 0, 0]);
  }
}

describe("the line's data", () => {
  it("reads each card's, foe's and fight's line data", () => {
    expect(cardLineOf(fixture, defIn(fixture, "pop_out"))).toMatchObject({ key: "pop_out", trick: true, kind: null, adds: [3, 6], reader: { count: "grinds", per: [6, 7] } });
    expect(cardLineOf(fixture, defIn(fixture, "brace"))).toBeNull();
    expect(foeLineOf(fixture, FOE.boss)).toEqual({ party: "conscripts", role: "boss" });
    expect(caseLineOf(fixture, caseId(FX.rail))).toEqual({ spot: "rail" });
  });

  it("finds nothing wrong with the probe pack's cards on the fixture", () => {
    expect(lineCheck(fixture)).toEqual([]);
  });

  /** The gate's mechanic.contract on a game: its faults, none when it passes. */
  const contract = async (game: Game): Promise<readonly { readonly code: string }[]> => {
    const check = (await import("../../../harness/checks/mechanic/contract.check.ts")).default;
    const v = await check.run(game, { gameId: "only-skating", plan, root: fileURLToPath(new URL("../../..", import.meta.url)), stamp: {} as never, workers: 1, plant: null });
    return v.state === "pass" ? [] : ((v as { readonly faults?: readonly { readonly code: string }[] }).faults ?? [{ code: v.state }]);
  };

  it("passes the gate's mechanic.contract on the fixture: the members' types, both checks, every card's words and the probe's walks", async () => {
    expect(await contract(fixture)).toEqual([]);
  });

  it("break: an end of the turn that does least which the line refuses with a line open, caught by mechanic.contract", async () => {
    const refused: Mechanic = { ...(line as unknown as Mechanic), endTurn: { ...line.endTurn!, none: () => "" } };
    expect((await contract(withLine(refused))).map((f) => f.code)).toContain("mechanic.read");
  });

  it("names a card whose data does not parse, a face that disagrees with it, a foe's unknown word, a fight with no spot", () => {
    const broken = withCardLine("ollie", (d) => ({ ...d, kind: "swim" as never }));
    expect(lineCheck(broken).map((f) => [f.code, f.path])).toContainEqual(["line.card-data", `cards.${card("ollie")}`]);
    const face = withCardLine("kickflip", (d) => ({ ...d, adds: [9, 12] }));
    expect(lineCheck(face).find((f) => f.code === "line.card-face")?.message).toMatch(/adds 7 to the line, its line data 9/);
    const word = withContent((c) => {
      const e = c.enemies[FOE.plain]!;
      const swing = e.pattern.actions[0];
      return { ...c, enemies: { ...c.enemies, [FOE.plain]: { ...e, pattern: { ...e.pattern, actions: [{ ...swing, effect: [{ op: "mech", id: LINE, ev: "moonwalk", n: 1 }] }] } } } };
    });
    expect(lineCheck(word).map((f) => f.code)).toContain("line.foe-op");
    const spotless = withContent((c) => ({ ...c, cases: { ...c.cases, [caseId(FX.rail)]: { ...c.cases[caseId(FX.rail)]!, mech: {} } } }));
    expect(lineCheck(spotless).map((f) => [f.code, f.path])).toContainEqual(["line.case-data", `cases.${caseId(FX.rail)}`]);
    const partyless = withContent((c) => ({ ...c, enemies: { ...c.enemies, [enemyId("fx_plain")]: { ...c.enemies[enemyId("fx_plain")]!, mech: { [LINE]: { party: "pirates" } } } } }));
    expect(lineCheck(partyless).map((f) => f.code)).toContain("line.foe-data");
  });

  it("promise 5: a reader is never of the kind it counts, and no card counts a card the starter holds", () => {
    promise5(fixture);
    // Every scaler of 13.7 is a reader here, each plain.
    const readers = CARD_DEFS.filter((d) => cardLineOf(fixture, d)?.reader !== undefined).map((d) => d.id);
    expect(readers.sort()).toEqual(["everybody_falls", "hang_on", "late_flip", "mixtape", "owe_it", "pop_out", "roll_away"].map((k) => card(k as never)).sort());
  });

  it("break: Pop Out made a grind, caught by promise 5 (lineCheck)", () => {
    const planted = withCardLine("pop_out", (d) => ({ ...d, kind: "grind" }));
    expect(lineCheck(planted).map((f) => f.code)).toContain("line.reader-own-kind");
    failsAsExample(() => promise5(planted));
  });

  it("break: a Mixtape of a kind, which would read itself alone, caught by promise 5", () => {
    failsAsExample(() => promise5(withCardLine("mixtape", (d) => ({ ...d, kind: "flip" }))));
  });

  it("promise 19: the starter holds no kind, no spin and no Hold", () => {
    promise19(fixture);
    expect([...new Set(STARTER)].map((k) => KINDS[k].trick?.kind ?? null)).toEqual([null, null, null]);
  });

  it("break: a Kick Turn dealt in the starter, caught by promise 19 and by promise 5 (Late Flip would count it)", () => {
    const planted = withContent((c) => ({ ...c, starterDeck: [...c.starterDeck, card("kick_turn")] }));
    expect(lineCheck(planted).map((f) => f.code)).toEqual(expect.arrayContaining(["line.starter-kind", "line.starter-spin", "line.reads-starter"]));
    failsAsExample(() => promise19(planted));
    failsAsExample(() => promise5(planted));
  });
});
