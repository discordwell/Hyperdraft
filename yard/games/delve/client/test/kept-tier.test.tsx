// A tier a card keeps for the fight is on its face (A4 r2 fixer, 2026-12-19; LN449: "no edge carries a mark the player
// cannot see"; LN450: "a mark a card counts is something the screen shows"). Hone, Keld's Mark and Keld's Heirloom give
// a card a tier for the rest of the fight (ops/edges.ts `tierKeep`, `CourseState.kept`), where "worked" was the mark
// before. The Work fired the card at that tier, and its face in the hand said its own: the kept tier was the one thing
// about the card the screen never showed until it was laid. Keld's Stamp's Picks too: their words said the tier they
// fire at and no dig, and their faces said their own tier and a dig. Held here: in the hand, a card's face shows the
// tier it fires at laid alone on the first free block, and the face's words say why.

import { describe, expect, it } from "vitest";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import type { CardFaceView, CaseId, GameState, RelicId } from "../../../../packages/core/src/index.ts";
import { cloneState, observe, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { RISE } from "../../content/statuses.ts";
import { preview } from "../../mechanics/course/forecast.ts";
import { keepsakeId } from "../../mechanics/course/keepsakes.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { payloadOf } from "../../mechanics/course/row.ts";
import { cardText, neverRaised } from "../../mechanics/course/words.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import type { CourseView } from "../../mechanics/course/words.ts";
import { besideWords } from "../course.tsx";
import { nextFace } from "../peek.tsx";
import { tierPinned } from "../skin.tsx";
import { faceOf } from "../table.tsx";
import { turnOf } from "../turn.tsx";
import { cardFace, upgradesOf } from "../wiki.tsx";

/** The meadow's first fight. */
const FIGHT = Object.values(game.content.cases).find((c) => c.act === 1)!.id;

/** A fight whose deck is `cards` at stone, every card in the first hand, the foes standing through every Work. */
function fight(cards: readonly KindKey[], relics: readonly string[] = []): GameState {
  const deck = cards.map((k) => ({ card: kindId(k) as never, upgraded: false, tier: 1 }));
  const s = cloneState(encounterState(game, { caseId: FIGHT as CaseId, difficulty: "hard", soured: false, deck, relics: relics as RelicId[], flags: [], hp: 90 }, 3));
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  for (const e of s.screen.enc.enemies) e.hp = 999;
  return s;
}

/** The fight's course. */
function courseOf(s: GameState): CourseState {
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  return s.screen.enc.mech![COURSE] as unknown as CourseState;
}

/** The hand's card of kind `k`, as the hand draws it. */
function inHand(s: GameState, k: KindKey): CardFaceView & { readonly uid: number } {
  const o = observe(game, s);
  if (o.screen.view !== "encounter") throw new Error("no fight");
  const c = o.screen.hand.find((h) => h.card === kindId(k));
  if (c === undefined) throw new Error(`${k} is not in the hand`);
  return c as CardFaceView & { readonly uid: number };
}

/** Lays `ks` from the hand left to right from block 0 and Works; the fight at the next turn's start. */
function work(s: GameState, ks: readonly KindKey[]): GameState {
  const row = ks.map((k, at) => ({ uid: inHand(s, k).uid as number, at }));
  const r = step(game, s, { t: "endTurn", payload: payloadOf(row) });
  if (!r.ok) throw new Error(`the row ${ks.join(", ")} was refused`);
  return r.state;
}

/** All a face says. */
const said = (f: CardFace): string => `${f.first ?? ""} ${f.text}`.trim();

/** The tier the hand's face of kind `k` shows, and the tier the Work fires it at laid alone on block 0. */
function shownAndFired(s: GameState, k: KindKey): { readonly shown: number; readonly fired: number; readonly line: string; readonly words: string } {
  const c = inHand(s, k);
  const f = faceOf(c, c.uid as number, observe(game, s));
  const shown = tierPinned(f.face.pinned);
  // The first block nothing stands on: Keld's Mark keeps its own (2026-12-22).
  const standing = courseOf(s).built.map((b) => b.at);
  const at = [0, 1, 2, 3].find((b) => !standing.includes(b))!;
  const p = preview(game, s, payloadOf([{ uid: c.uid as number, at }]));
  const fired = p?.fires.find((x) => x.uid === (c.uid as number))?.tier ?? NaN;
  return { shown, fired, line: said(f.face), words: f.said.line };
}

/** The tiers the fight keeps for an edge: its own, and every edge's (Keld's Mark). */
const keptOf = (s: GameState, uid: number): number => {
  const c = courseOf(s);
  return (c.kept?.[String(uid)] ?? 0) + (c.edgeUp ?? 0);
};

describe("a tier kept for the fight is on the card's face in the hand (LN449, LN450)", () => {
  it("a plain Pick shows the tier it fires at, its own", () => {
    const s = fight(["pick", "brace", "brace", "brace", "brace"]);
    expect(shownAndFired(s, "pick")).toMatchObject({ shown: 1, fired: 1 });
  });

  it.each<[string, readonly KindKey[], KindKey]>([
    ["Hone, the next card", ["hone", "pick"], "pick"],
    ["Keld's Mark, every edge", ["mark", "pick"], "pick"],
    ["Keld's Heirloom, itself as it fires", ["heirloom"], "heirloom"],
  ])("%s: back in the hand, the card shows the tier it keeps, and its words say it keeps it this fight", (_, row, k) => {
    const s = work(fight([...row, ...Array<KindKey>(5 - row.length).fill("brace")]), row);
    const uid = inHand(s, k).uid as number;
    expect(keptOf(s, uid), "the fight keeps a level for it").toBe(1);
    const got = shownAndFired(s, k);
    expect([got.shown, got.fired]).toEqual([2, 2]);
    expect(got.words).toMatch(/for the rest of this fight/);
    // Its peek is the card the forge would make, one tier up from its own (the Heirloom two), with no tier of this fight's in it.
    const c = inHand(s, k);
    const up = nextFace(c, c.uid as number, observe(game, s));
    expect(tierPinned(up?.face.pinned)).toBe(k === "heirloom" ? 3 : 2);
  });

  // 2026-12-22 (LN456: no lasting mark the player cannot see): what lasts, and what counts as an edge for one Work, is drawn.
  it("a honed card says so on its face: laid right of a Hone before Work, and in the hand after", () => {
    const s = fight(["hone", "pick", "brace", "brace", "brace"]);
    const pick = inHand(s, "pick");
    const row = [{ uid: inHand(s, "hone").uid as number, at: 0 }, { uid: pick.uid as number, at: 1 }];
    const turn = turnOf(game, s, row)!;
    expect(turn.after.honed).toEqual({ [pick.uid]: 1 });
    const laid = faceOf(pick, pick.uid as number, observe(game, s), 1, 1, undefined, null, undefined, true, turn.after.honed?.[pick.uid as number]);
    const later = work(s, ["hone", "pick"]);
    const back = inHand(later, "pick");
    const inHandNow = faceOf(back, back.uid as number, observe(game, later));
    for (const f of [laid, inHandNow]) {
      expect(f.face.text).toContain("Gains a level each time.");
      expect(f.said.line).toContain("it gains a level each time it activates, for the rest of this fight");
    }
    expect(faceOf(pick, pick.uid as number, observe(game, s)).face.text).not.toContain("each time");
  });

  it("Keld's Heirloom, honed, says its own gain and the Hone's", () => {
    const s = fight(["hone", "heirloom", "brace", "brace", "brace"]);
    const back = inHand(work(s, ["hone", "heirloom"]), "heirloom");
    const text = faceOf(back, back.uid as number, observe(game, work(s, ["hone", "heirloom"]))).face.text;
    expect(text).toMatch(/Returns next turn, a level higher\.\nGains a level each time\./);
  });

  it("a card after Draw the Edge is counted on the row, and what a Keld's Mark will give the edges is said before Work and stands by it after, beside the course (2026-12-23)", () => {
    const s = fight(["drawedge", "drive", "mark", "pick", "brace"]);
    const at = (k: KindKey, block: number) => ({ uid: inHand(s, k).uid as number, at: block });
    const drive = at("drive", 1);
    expect(turnOf(game, s, [at("drawedge", 0), drive])!.drawn).toEqual({ [drive.uid]: 2 });
    expect(turnOf(game, s, [drive])!.drawn).toEqual({});
    const mark = at("mark", 0);
    expect(turnOf(game, s, [mark, at("pick", 1)])!.after.edgesUp).toEqual({ [mark.uid]: 1 });
    expect(turnOf(game, s, [mark])!.after.edgesUp).toEqual({});
    const stone = (observe(game, work(s, ["mark", "pick"])).screen as unknown as { readonly mech: Record<string, CourseView> }).mech[COURSE]!.beside[0]!;
    expect(stone).toMatchObject({ uid: mark.uid, edgesUp: 1 });
    expect(besideWords({ name: stone.name, look: "spike", n: 1, edgesUp: stone.edgesUp! }, null).line).toContain("It has given your tools a level, kept for the rest of this fight.");
  });

  it("Keld's Stamp: a Pick's face shows the tier it fires at and no dig, as its words say", () => {
    const s = fight(["pick", "brace", "brace", "brace", "brace"], [keepsakeId("stamp")]);
    const got = shownAndFired(s, "pick");
    expect([got.shown, got.fired]).toEqual([2, 2]);
    expect(got.line).not.toMatch(/\bdig\b/);
    expect(got.words).not.toMatch(/for the rest of this fight/);
  });
});

// Regression (a player at the hosted copy, 2026-12-22: "Cards in the hand don't show what the Rise adds to them now; he had
// to lay one to see it"). A hand card's hit says what it deals with the Rise Wren has, as it does once it is laid.
describe("Wren's Rise is on the hits of the cards in the hand", () => {
  const risen = (s: GameState, n: number): GameState => {
    const q = cloneState(s);
    if (q.screen.screen !== "encounter") throw new Error("no fight");
    q.screen.enc.player.statuses[RISE] = n;
    return q;
  };
  const inTheHand = (s: GameState, k: KindKey) => {
    const c = inHand(s, k);
    return faceOf(c, c.uid as number, observe(game, s));
  };

  it("a Pick in the hand says the hit it deals once laid, and why on its hover", () => {
    const s = risen(fight(["pick", "brace", "brace", "brace", "brace"]), 2);
    const pick = inHand(s, "pick");
    const uid = pick.uid as number;
    const turn = turnOf(game, s, [{ uid, at: 0 }])!;
    const laid = faceOf(pick, uid, observe(game, s), 1, undefined, turn.counted[uid], null, turn.dealt[uid] ?? []);
    const hand = inTheHand(s, "pick");
    expect(said(hand.face)).toBe(said(laid.face));
    expect(hand.said.line).toContain("Your Rise adds 2 to each hit.");
    const plain = inTheHand(risen(s, 0), "pick");
    expect(said(plain.face)).not.toBe(said(hand.face));
    expect(plain.said.line).not.toContain("Rise");
  });

  // Regression (2026-12-23): Cave-In said "They take 2 and lose their next move." for a stop that hits nobody.
  it("is not on a stop that hits nobody", () => {
    const [plain, up] = [0, 2].map((n) => inTheHand(risen(fight(["cavein", "brace", "brace", "brace", "brace"]), n), "cavein").face);
    expect(up!.first).not.toBe(plain!.first);
    expect(up!.text).toBe(plain!.text);
  });

  it("says it of each hit of several, once for a hit a count makes, and not on a card that hits nothing", () => {
    const line = (k: KindKey, n: number) => said(inTheHand(risen(fight([k, "brace", "brace", "brace", "brace"]), n), k).face);
    expect(line("brace", 2)).toBe(line("brace", 0));
    for (const k of Object.keys(KINDS) as KindKey[]) {
      const ops = KINDS[k].course.ops ?? [];
      const own = ops.filter((o) => ["hit", "hits", "hitPer", "hitStanding", "stone", "hitStatus", "hitPerStatuses", "hitGuard", "cairnfall", "topple", "robWalls"].includes(o.op));
      expect(line(k, 2) !== line(k, 0), k).toBe(own.length > 0 || ops.some((o) => o.op === "spendOre" || o.op === "hitBack"));
    }
  });
});

// A raise adds to every card (2026-12-22): a card that lifts the next one lifts it more at each metal from bluesilver up,
// and the count is read at the metal the forge gave the card, so a lift on the row changes the tier it fires at and not
// that count. What the forge offers, the wiki's row of tiers and a card lifted on the row each say so.
describe("what a raise gives is shown before it is bought", () => {
  const LIFTERS = [["cairn", "the next one 1 more", "the next one 2 more"], ["swing", "gains a level", "gains 2 levels"]] as const;

  it.each(LIFTERS)("%s: the forge's offer says the lift, and each metal's face on the wiki draws one more", (key, first, second) => {
    const at = (tier: number): string => cardText(game, game.content.cards[kindId(key)]!, tier, [])!;
    expect(at(1)).not.toContain(first);
    expect(at(2)).toContain(first);
    expect(at(3)).toContain(second);
    const raised = upgradesOf(cardFace(kindId(key))!, null)!;
    expect(new Set(raised.map(said)).size).toBe(raised.length);
    const s = fight([key, "brace", "brace", "brace", "brace"]);
    const c = inHand(s, key);
    const up = nextFace(c, c.uid as number, observe(game, s))!;
    expect(said(up.face)).toBe(said(raised.find((f) => f.tier === 2)!));
    expect(up.said.line).toContain(first);
  });

  // Regression (2026-12-22, a fresh player on Hard): Struck Lode's right-click showed three raised cards, each the card it
  // was, and nothing said no forge raises it. Temper was the other. The Heirloom's right-click showed raises of one tier.
  // 2026-12-23: the right-click with no raised face says it ("No further upgrade."), and the forge's list.
  it("a right-click shows the raises the forge makes and no other, and none for a card no forge raises", () => {
    const none: string[] = [];
    for (const def of Object.values(game.content.cards)) {
      if (def.type === "junk") continue;
      const face = cardFace(def.id)!;
      const shown = [face, ...upgradesOf(face, null)!];
      expect(new Set(shown.map(said)).size, def.name).toBe(shown.length);
      expect(neverRaised(game, def.id), def.name).toBe(shown.length === 1);
      if (shown.length === 1) none.push(def.name);
    }
    expect(none).toContain("Struck Lode");
    expect(upgradesOf(cardFace(kindId("heirloom"))!, null)!.map((f) => f.tier)).toEqual([3, 4]);
  });

  it("a Swing Through a Cairn lifts fires a tier up and still says what its own metal gives", () => {
    const s = fight(["cairn", "swing", "brace", "brace", "brace"]);
    const laid = [inHand(s, "cairn"), inHand(s, "swing"), inHand(s, "brace")].map((c, at) => ({ uid: c.uid as number, at }));
    const fires = preview(game, s, payloadOf(laid))!.fires;
    const tierOf = (i: number): number | undefined => fires.find((f) => f.uid === laid[i]!.uid)?.tier;
    expect([tierOf(1), tierOf(2)]).toEqual([2, 2]);
    const swing = game.content.cards[kindId("swing")]!;
    expect(cardText(game, swing, 2, [], 1)).toBe(cardText(game, swing, 1, []));
  });
});
