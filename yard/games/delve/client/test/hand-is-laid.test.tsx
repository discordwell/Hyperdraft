// A card in the hand says what the same card says laid on an empty course, whatever keepsakes are held.
//
// Regression (a fresh player, 2026-12-22): with Night's Bargain every card in the hand still said its old tier and numbers,
// Keld's Heirloom 3 and 12 where it was 4 and 24 once laid. The hand's face knew one keepsake by name, Keld's Stamp
// (keepsakes.ts `faceTiers`), and the laid face read the Work, where five give tiers. Held here for every keepsake of the
// pack, so a new one cannot come in past it: the hand, the peek, a reward, the trader's and the forge's tiles all read one
// source.

import { describe, expect, it } from "vitest";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import type { CardFaceView, GameState, Observation, RelicId } from "../../../../packages/core/src/index.ts";
import { cloneState, observe } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { BLINDED } from "../../content/statuses.ts";
import { cardData } from "../../mechanics/course/data.ts";
import { KEEP, keepsakeId } from "../../mechanics/course/keepsakes.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";
import { laidWords, rowFace } from "../course.tsx";
import { nextFace } from "../peek.tsx";
import type { CourseView } from "../../mechanics/course/words.ts";
import type { DelveObs } from "../shape.tsx";
import { tierPinned } from "../skin.tsx";
import { faceOf, fireMarks, liftWords } from "../table.tsx";
import { turnOf } from "../turn.tsx";
import { upgradesOf } from "../wiki.tsx";

const RELICS = Object.keys(game.content.relics) as RelicId[];
const KEYS = (Object.keys(KINDS) as KindKey[]).filter((k) => cardData(game, kindId(k)) !== null);
/** A move that hits, an edge, a wall, a Cairn and a dig: what a keepsake's words name. */
const SOME: readonly KindKey[] = ["hammer", "adze", "wall", "cairn", "pick", "mattock", "heirloom"];

const kept = (key: string): RelicId => keepsakeId(key as never) as string as RelicId;

/** The meadow's first fight with these cards in the hand and these keepsakes held: the course bare, the foes standing through every Work, two noises heard and a status on the front foe. */
function fight(cards: readonly (readonly [KindKey, number])[], relics: readonly RelicId[]): GameState {
  const deck = cards.map(([k, tier]) => ({ card: kindId(k), upgraded: true, tier }));
  const s = cloneState(encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck, relics: [...relics], flags: [], hp: 70 }, 7));
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const { enc } = s.screen;
  for (const e of enc.enemies) e.hp = 999;
  enc.enemies[0]!.statuses = { [BLINDED]: 1 } as never;
  (enc.mech![NOISE] as unknown as { marks: number }).marks = 2;
  (enc.mech![COURSE] as unknown as CourseState).built = [];
  return s;
}

const view = (o: Observation, k: KindKey): CardFaceView & { readonly uid: number } => {
  if (o.screen.view !== "encounter") throw new Error("no fight");
  return o.screen.hand.find((h) => h.card === kindId(k)) as unknown as CardFaceView & { readonly uid: number };
};

/** All a face says. */
const said = (f: CardFace): string => `${f.first ?? ""} ${f.text}`.trim();

/** The face of `k` in the hand and laid alone on the second block (what one block alone adds, Stepping Stone's and Double Hook's on the first, is the preview's). */
function both(s: GameState, k: KindKey): { /** All their faces say, and the tier their frames' notches say. */ readonly hand: string; readonly laid: string; readonly tiers: readonly number[]; readonly handWords: string; readonly laidWords: string; /** How often the Work fires it, and all its tooltip says once laid. */ readonly fires: number; readonly tip: string } {
  const inner = observe(game, s);
  const c = view(inner, k);
  const row = [{ uid: c.uid, at: 1 }];
  const hand = faceOf(c, c.uid, inner);
  const o = { inner, row, turn: turnOf(game, s, row) } as unknown as DelveObs;
  const laid = rowFace(o, c.uid)!;
  return { hand: said(hand.face), laid: said(laid.face), tiers: [tierPinned(hand.face.pinned), tierPinned(laid.face.pinned)], handWords: hand.said.line, laidWords: laid.said.line, fires: fireMarks(o.turn!.fires).get(c.uid)?.times ?? 0, tip: laidWords(o, c.uid, laid.said).line };
}

/** The keepsakes that fire a card at a higher tier wherever it is laid, with what each gives an edge, a Pick and any other card here. */
const LIFTS: Readonly<Record<string, readonly [edge: number, pick: number, other: number]>> = { bargain: [1, 1, 1], heavyhammer: [1, 1, 0], stamp: [0, 1, 0], echostone: [2, 2, 2], box: [1, 1, 1] };

describe("a card in the hand says what it says laid on an empty course", () => {
  it("under every keepsake: its tier, its numbers and its words", () => {
    const tiers = SOME.flatMap((k) => [1, 2].map((tier) => [k, tier] as const));
    // The cards whose two faces say one thing with no keepsake held: the others count something the Work alone knows.
    const same = tiers.filter(([k, tier]) => ((f) => f.hand === f.laid && f.handWords === f.laidWords)(both(fight([[k, tier]], []), k)));
    expect(new Set(same.map(([k]) => k)).size, "most cards say one thing").toBeGreaterThanOrEqual(5);
    const again = new Set<string>();
    for (const relic of RELICS)
      for (const [k, tier] of same) {
        const f = both(fight([[k, tier]], [relic]), k), at = `${k} at level ${tier} under ${relic}`;
        // The hand cannot know which edge of a Work comes first, which a Two-Headed Hammer fires once more: laid, its hit counts
        // both fires, and the words say there are two.
        if (f.fires <= 1) expect([f.hand, f.handWords, f.tiers[0]], at).toEqual([f.laid, f.laidWords, f.tiers[1]]);
        else expect([again.add(relic).size, f.tip.includes(` This Work activates it ${f.fires} times.`)], `${at}: ${f.tip}`).toEqual([1, true]);
      }
    expect([...again]).toEqual([kept("bellows")]);
  });

  // Regression (2026-12-23): the gloves' 1 was on the sign of a laid card and in no word of it, and nowhere in the hand.
  it("what is added to each hit is in its number and in a sentence of its own, laid or not", () => {
    for (const [key, words, n] of [["masongloves", `Your keepsakes add ${KEEP.masongloves.hits} to each hit.`, KEEP.masongloves.hits], ["gloves", `Your Rise adds ${KEEP.gloves.rise} to each hit.`, KEEP.gloves.rise]] as const) {
      const bare = both(fight([["pick", 1]], []), "pick"), f = both(fight([["pick", 1]], [kept(key)]), "pick");
      const hit = (line: string): number => Number(/^Hit (\d+)/.exec(line)![1]);
      expect([hit(f.hand), hit(f.laid)], key).toEqual([hit(bare.hand) + n, hit(bare.laid) + n]);
      expect([f.handWords.includes(words), f.laidWords.includes(words), bare.handWords.includes("to each hit")], key).toEqual([true, true, false]);
    }
  });

  it("its tier, for the whole pool, under each keepsake that lifts one, and says why", () => {
    for (const [key, [edge, pick, other]] of Object.entries(LIFTS))
      for (const k of KEYS) {
        const f = both(fight([[k, 1]], [kept(key)]), k);
        const lift = k === "pick" ? pick : cardData(game, kindId(k))!.kind === "edge" ? edge : other;
        expect(f.tiers, `${k} under ${key}`).toEqual([1 + lift, 1 + lift]);
        expect(f.handWords.includes(liftWords(Math.max(1, lift))), `${k} under ${key}: ${f.handWords}`).toBe(lift > 0);
      }
  });

  it("so does the card offered, the card raised and its page, by what holds in every fight", () => {
    const relics = [kept("bargain")];
    for (const k of SOME) {
      const o = observe(game, fight([[k, 1]], relics));
      const c = view(o, k);
      // A card that is not in the deck: a reward's three and the trader's.
      expect(said(faceOf(c, 9999, o).face), k).toBe(said(faceOf(c, c.uid, o).face));
      const up = nextFace(c, c.uid, o);
      const next = upgradesOf(faceOf(c, c.uid, o).face, { obs: { inner: o }, shown: null } as never)![0];
      if (up === null) continue;
      const then = both(fight([[k, up.tier]], relics), k);
      expect([tierPinned(up.face.pinned), said(up.face)], k).toEqual([then.tiers[0], then.hand]);
      expect(then.tiers[0], k).toBe(up.tier + 1);
      expect(next === undefined ? null : said(next), k).toBe(said(up.face));
    }
  });

  it("counts them once with a tier the card keeps", () => {
    const s = fight([["hammer", 1]], [kept("bargain")]);
    const uid = view(observe(game, s), "hammer").uid;
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    (s.screen.enc.mech![COURSE] as unknown as CourseState).kept = { [String(uid)]: 2 };
    const f = both(s, "hammer");
    expect([f.tiers, f.hand]).toEqual([[4, 4], f.laid]);
  });

  // The first fight's hint and the text game read it (`CourseView.reach`): it read the card's own metal, and said no card
  // could dig a seam that a keepsake's tier digs.
  it("and digs the seam by the course's own word where the Work digs it", () => {
    for (const relic of [null, ...Object.keys(LIFTS).filter((k) => k !== "stamp")]) {
      let some = 0;
      for (const metal of [2, 3, 4, 5]) {
        const s = fight([["pick", 1]], relic === null ? [] : [kept(relic)]);
        if (s.screen.screen !== "encounter") throw new Error("no fight");
        const c = s.screen.enc.mech![COURSE] as unknown as CourseState;
        c.seam = { ...c.seam, metal: metal as never };
        const o = observe(game, s);
        const { uid } = view(o, "pick");
        const row = [{ uid, at: c.len - 1 }];
        const dug = (turnOf(game, s, row)!.dug[uid] ?? []).some((n) => n > 0);
        const said = (o.screen as unknown as { readonly mech: { readonly [COURSE]: CourseView } }).mech[COURSE].reach.some((r) => r.uid === uid);
        expect(said, `a stone Pick on ${metal} under ${relic}`).toBe(dug);
        if (dug) some++;
      }
      expect(some, `${relic}`).toBeGreaterThan(0);
    }
  });
});
