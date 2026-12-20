// The words' bench (unit line-words, T4 round 4): the scaffold's chassis with cards of its own carrying `mech.line`, in
// the shapes 6.3's pack words (synthesis 6.3): a plain card, a plain card whose fix prints a symbol, a trick of each kind,
// two-kind tricks, a reader of every count the plan names, each card act, Block and a draw, a card that exhausts and one
// that stays in hand (Pocket). Its
// one module words them with `words.ts` `dataWords` and states them with `scales.ts` `dataScales`, reading `mech.line`
// as written, so the words and the gate's reading of them are tested before the pool and the line's parser land. The
// numbers are the bench's own; the pack's are the pool's. Every card here is the bench's: no name is the pack's.

import type { ActionCardDef, CardDef, CardFace, Game, Json, Keyword, Mechanic, Op } from "../../../../packages/core/src/index.ts";
import { cardId, indexById } from "../../../../packages/core/src/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";
import { dataScales } from "../../mechanics/line/scales.ts";
import { dataWords } from "../../mechanics/line/words.ts";
import type { CardAct, CardLine, Kind, LineTuning, Reader, ReaderCount, SkateGameTuning, Symbols } from "../../mechanics/types.ts";
import { LINE } from "../../mechanics/types.ts";
import { LINE_TUNING } from "../../mechanics/line/tuning.ts";

const trick = (n: number): Op => ({ op: "mech", id: LINE, ev: "trick", n });
const act = (a: CardAct, n = 1): Op => ({ op: "mech", id: LINE, ev: a, n });
const block = (amount: number): Op => ({ op: "block", amount });
const draw = (n: number): Op => ({ op: "draw", n });
const energy = (n: number): Op => ({ op: "gainEnergy", n });
const face = (cost: number, effect: readonly Op[], keywords: readonly Keyword[] = []): CardFace => ({ cost, keywords: [...keywords], effect: [...effect] });

/** A bench card: its key, its kind, both faces, and its line data (points and symbols by tier, a reader). */
type Bench = {
  readonly key: string;
  readonly kind: Kind | null;
  readonly base: CardFace;
  readonly upgraded: CardFace;
  readonly symbols: readonly [Symbols, Symbols];
  readonly reader?: Reader;
  readonly acts?: readonly CardAct[];
};

const reads = (count: ReaderCount, pays: Reader["pays"], per: readonly [number, number]): Reader => ({ count, pays, per });

/** The bench's cards. `none`: a card with no line data, which the chassis words. */
const BENCH: readonly Bench[] = [
  { key: "plain", kind: null, base: face(1, [trick(6)]), upgraded: face(0, [trick(6)]), symbols: [{}, {}] },
  { key: "plain_block", kind: null, base: face(1, [trick(4), block(4)]), upgraded: face(1, [trick(4), block(4)]), symbols: [{}, { hands: 1 }] },
  { key: "flip_one", kind: "flip", base: face(1, [trick(9)]), upgraded: face(1, [trick(9), draw(1)]), symbols: [{ flip: 1 }, { flip: 1 }] },
  { key: "flip_draw", kind: "flip", base: face(1, [trick(8), draw(1)]), upgraded: face(0, [trick(8), draw(1)]), symbols: [{ flip: 1 }, { flip: 1 }] },
  { key: "flip_grind", kind: "flip", base: face(1, [trick(6), block(3)]), upgraded: face(0, [trick(6), block(3)]), symbols: [{ flip: 1, grind: 1 }, { flip: 1, grind: 1 }] },
  { key: "spin_flip", kind: "spin", base: face(1, [trick(5)]), upgraded: face(1, [trick(5)]), symbols: [{ spin: 1, flip: 1 }, { spin: 2, flip: 1 }] },
  { key: "spin_three", kind: "spin", base: face(2, [trick(6)]), upgraded: face(1, [trick(6)]), symbols: [{ spin: 3 }, { spin: 3 }] },
  { key: "hands_two", kind: "hands", base: face(1, [trick(3)]), upgraded: face(1, [trick(3)]), symbols: [{ hands: 2 }, { hands: 3 }] },
  { key: "hands_grind", kind: "hands", base: face(2, [trick(8), block(4)]), upgraded: face(2, [trick(8), block(4)]), symbols: [{ grind: 1, hands: 1 }, { grind: 1, hands: 2 }] },
  { key: "wind", kind: "spin", base: face(1, [trick(3), act("windUp")]), upgraded: face(1, [trick(3), act("windUp", 2)]), symbols: [{ spin: 1 }, { spin: 1 }], acts: ["windUp"] },
  { key: "crust", kind: "grind", base: face(2, [trick(0), act("scabOver"), block(6)]), upgraded: face(1, [trick(0), act("scabOver"), block(6)]), symbols: [{ grind: 2 }, { grind: 2 }], acts: ["scabOver"] },
  { key: "hang", kind: "hands", base: face(2, [trick(6), act("deathGrip")]), upgraded: face(1, [trick(6), act("deathGrip")]), symbols: [{ hands: 3 }, { hands: 3 }], acts: ["deathGrip"] },
  { key: "spin_reader", kind: "spin", base: face(1, [trick(3)]), upgraded: face(0, [trick(3)]), symbols: [{ spin: 1 }, { spin: 1 }], reader: reads("otherSpins", "points", [3, 3]) },
  { key: "grind_wall", kind: "grind", base: face(1, [trick(0)]), upgraded: face(1, [trick(0)]), symbols: [{ grind: 1 }, { grind: 2 }], reader: reads("otherGrinds", "block", [3, 3]) },
  { key: "grind_reader", kind: "grind", base: face(1, [trick(2), block(2)]), upgraded: face(1, [trick(2), block(2)]), symbols: [{ grind: 1 }, { grind: 1, hands: 1 }], reader: reads("otherGrinds", "points", [4, 4]) },
  { key: "flip_reader", kind: "flip", base: face(1, [trick(3)]), upgraded: face(1, [trick(3), draw(1)]), symbols: [{ flip: 1 }, { flip: 1 }], reader: reads("otherFlips", "points", [5, 5]) },
  { key: "grip_reader", kind: "hands", base: face(1, [trick(2)]), upgraded: face(0, [trick(2)]), symbols: [{ hands: 1 }, { hands: 1 }], reader: reads("handsWithGrip", "points", [4, 4]) },
  { key: "grip_wall", kind: "hands", base: face(1, [trick(3)]), upgraded: face(1, [trick(3)]), symbols: [{ hands: 1 }, { hands: 1, grind: 1 }], reader: reads("handsWithGrip", "block", [2, 2]) },
  { key: "mix_reader", kind: "flip", base: face(1, [trick(2)]), upgraded: face(1, [trick(2)]), symbols: [{ flip: 1 }, { flip: 1, spin: 1 }], reader: reads("kinds", "points", [3, 3]) },
  { key: "ride_reader", kind: null, base: face(1, [trick(2)]), upgraded: face(1, [trick(2)], ["pocket"]), symbols: [{}, { hands: 1 }], reader: reads("paidRides", "points", [8, 8]) },
  { key: "block_reader", kind: null, base: face(1, [trick(0)]), upgraded: face(0, [trick(0)]), symbols: [{}, {}], reader: reads("grindBlock", "points", [0.5, 0.5]) },
  { key: "god_reader", kind: null, base: face(1, [trick(3)]), upgraded: face(1, [trick(3), draw(1)]), symbols: [{}, {}], reader: reads("blessings", "points", [3, 3]) },
  { key: "debt_reader", kind: null, base: face(1, [trick(4)]), upgraded: face(0, [trick(4)]), symbols: [{}, {}], reader: reads("debtsLetGo", "points", [6, 6]) },
  { key: "burst", kind: "flip", base: face(0, [trick(4), energy(1)], ["exhaust"]), upgraded: face(0, [trick(4), energy(2)], ["exhaust"]), symbols: [{ flip: 1 }, { flip: 1 }] },
];

/** The bench's key prefix: a content id holds no word of the title or a cast name. */
const PREFIX = "bench_";
export const benchId = (key: string) => cardId(`${PREFIX}${key}`);

function cardOf(b: Bench): ActionCardDef {
  const data: CardLine = {
    key: b.key,
    kind: b.kind,
    points: [pointsOf(b.base), pointsOf(b.upgraded)],
    symbols: [b.symbols[0], b.symbols[1]],
    ...(b.reader === undefined ? {} : { reader: b.reader }),
    ...(b.acts === undefined ? {} : { acts: b.acts }),
  };
  const printed = Object.keys(b.symbols[0]).length > 0;
  return {
    id: benchId(b.key),
    name: b.key,
    rarity: "common",
    archetype: "neutral",
    type: printed ? "attack" : "skill",
    symbols: [],
    base: b.base,
    upgraded: b.upgraded,
    mech: { [LINE]: data as unknown as Json },
  };
}

function pointsOf(f: CardFace): number {
  const op = f.effect.find((o) => o.op === "mech" && o.ev === "trick");
  return op !== undefined && op.op === "mech" && typeof op.n === "number" ? op.n : 0;
}

/** A card with no line data, worded by the chassis: Block and a draw. */
const CHASSIS: ActionCardDef = { id: benchId("chassis"), name: "chassis", rarity: "common", archetype: "neutral", type: "skill", symbols: [], base: face(1, [block(5)]), upgraded: face(1, [block(5), draw(1)]) };

/** The line data a bench card carries, read as written. */
export const benchLine = (c: CardDef): CardLine | null => (c.type === "junk" ? null : ((c.mech?.[LINE] as unknown as CardLine | undefined) ?? null));

/** The bench's one module: the line's words and statement over the data as written (no fight: it is never played). */
export const benchModule: Mechanic = {
  id: LINE,
  role: "defining",
  secondWay: false,
  writes: [LINE],
  tuning: {},
  rules: [],
  check: () => [],
  hooks: {},
  cardText: (game, c, tier, held) => {
    const d = benchLine(c);
    return d === null || c.type === "junk" || c.type === "habit" ? null : dataWords(game, c, d, tier, held);
  },
  scales: (_game, c) => dataScales(benchLine(c)),
};

/** The bench as a game, at the line's tuning `t` (defaults: the session arm). */
export function benchGame(t: Partial<LineTuning> = {}): Game {
  const tuning = { ...scaffold.content.tuning, mech: { line: { ...LINE_TUNING, ...t } } } as unknown as SkateGameTuning;
  const cards = indexById([...BENCH.map(cardOf), CHASSIS]);
  return { ...scaffold, content: { ...scaffold.content, tuning, cards }, rules: { ...scaffold.rules, mechanics: { defining: benchModule } } } as Game;
}

/** A bench card in a game. */
export const benchCard = (game: Game, key: string): ActionCardDef => game.content.cards[benchId(key)] as ActionCardDef;
