// What a card reads, shown and not said: while one is pointed at, or picked up, the cards it reads and changes wear a rim of
// moss, in the hand and on the row (as asked, 2026-12-23: "a Temper: every tool; a Cairn: every card to its right").
//
// A card in the hand lights the kinds it names. A reach ("the next card", "to its right") is lit from where the card lies.

import { useEffect, useState } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { cardData } from "../mechanics/course/data.ts";
import { keptData } from "../mechanics/course/keepsakes.ts";
import { isCairn, isLight, isOtherWall, isWall } from "../mechanics/course/ops/counts.ts";
import { digsAnywhere } from "../mechanics/course/ops/dig.ts";
import { idleAt } from "../mechanics/course/tiers.ts";
import type { CourseCardData, CourseOp, Count, Laid } from "../mechanics/types.ts";
import type { DelveObs } from "./shape.tsx";
import { heldBy } from "./named.tsx";
import { ZONE } from "./shape.tsx";
import { INK } from "./skin.tsx";
import { playedGame } from "./table.tsx";

/** The cards a card may name by what they are. */
type Kind = "wall" | "thrown" | "cairn" | "light" | "tool" | "digger" | "rubble" | "hand";
/** What an op reads: every card of a kind; and from where its card lies, the next one, all to its right, or all to its left, of a kind or any. */
type Reads = { readonly kind?: Kind; readonly reach?: "next" | "right" | "left" };

const OF_COUNT: Readonly<Partial<Record<Count, Kind>>> = { wall: "wall", cairn: "cairn", light: "light", edges: "tool", hand: "hand" };
const kindOf = (count: Count): readonly Reads[] => (OF_COUNT[count] === undefined ? [] : [{ kind: OF_COUNT[count] }]);

/** What one op reads of the other cards: by its own name where that says it, else by its count and its reach. */
function opReads(op: CourseOp): readonly Reads[] {
  switch (op.op) {
    case "edgeTier":
      return [{ kind: "tool", reach: op.at ?? "right" }];
    case "marks":
    case "edgesFromHand":
      return [{ kind: "tool" }];
    case "fireHand":
      return [{ kind: "hand" }];
    case "topple":
      return [{ kind: "thrown", reach: "left" }];
    case "mendWalls":
      return [op.at === "all" ? { kind: "wall" } : { kind: "wall", reach: op.at }];
    case "foldMend":
    case "robWalls":
    case "stagger":
    case "lampWalls":
    case "rebuild":
    case "reachToWalls":
      return [{ kind: "wall" }];
    case "cairnfall":
      return [{ kind: "cairn" }];
    case "exhaustJunk":
      return [{ kind: "rubble" }];
    case "digMore":
    case "digAll":
      return [{ kind: "digger" }];
    case "climb":
      return [{ reach: "right" }];
    case "spendOre":
      return op.then.flatMap(opReads);
    default:
      return [...("count" in op && typeof op.count === "string" ? kindOf(op.count) : []), ...("at" in op && (op.at === "next" || op.at === "right") ? [{ reach: op.at }] : [])];
  }
}

/** Whether a card is of a kind. */
function isA(kind: Kind, data: CourseCardData | null, inHand: boolean, junk: boolean): boolean {
  if (kind === "hand") return inHand;
  if (kind === "rubble") return junk;
  if (data === null) return false;
  if (kind === "wall") return isWall(data);
  if (kind === "thrown") return isOtherWall(data);
  if (kind === "cairn") return isCairn(data);
  if (kind === "light") return isLight(data);
  if (kind === "tool") return data.kind === "edge";
  return kind === "digger" && (data.digs !== undefined || data.ops.some(digsAnywhere));
}

/** The cards the card `uid` reads or changes as the row lies: those it names, wherever they are, and those its words reach from where it lies. */
function cardsRead(o: DelveObs, uid: number): readonly number[] {
  const { course, widths } = o.turn ?? {}, game = playedGame(o.inner);
  if (course === undefined || widths === undefined) return [];
  const deck = new Map(o.inner.run.deck.map((c) => [c.uid as unknown as number, c.card as string]));
  // As her keepsakes leave it: under Cairn Mortar a wall is a Cairn, under Mossy Cairn a Cairn digs (2026-12-26, BRIEF 5.180).
  const dataOf = (x: number): CourseCardData | null => {
    const card = deck.get(x) ?? "", data = cardData(game, card);
    return data === null ? null : keptData(heldBy(o), data, card);
  };
  const own = dataOf(uid), metal = o.inner.run.deck.find((c) => (c.uid as unknown as number) === uid)?.tier ?? 0;
  if (own === null) return [];
  // What stands on more than one block is told on each of them: it lies from its first on.
  const stands = new Map<number, number[]>();
  for (const b of course.blocks) if (b.stands !== null) stands.set(b.stands.uid, [...(stands.get(b.stands.uid) ?? []), b.at]);
  const row: readonly Laid[] = [...o.row, ...[...stands].flatMap(([x, on]) => (o.row.some((l) => l.uid === x) ? [] : [{ uid: x, at: on[0]! }]))];
  const laid = new Map(row.map((l) => [l.uid, l.at])), hand = handOf(o.inner).filter((x) => !laid.has(x));
  const at = laid.get(uid), end = at === undefined ? 0 : at + (stands.get(uid)?.length ?? widths[uid] ?? 1);
  const right = row.filter((l) => l.at >= end && l.uid !== uid).sort((a, b) => a.at - b.at);
  const within = (reach: Reads["reach"]): readonly number[] =>
    at === undefined ? [] : reach === "next" ? right.filter((l) => l.at === end).map((l) => l.uid) : reach === "right" ? right.map((l) => l.uid) : row.filter((l) => l.at < at).map((l) => l.uid);
  const reads = [...own.ops, ...(own.onBuild ?? []), ...(own.onFace ?? [])].filter((op) => !idleAt(op, metal)).flatMap(opReads);
  const more: readonly Reads[] = own.wall?.healthPer === undefined ? [] : kindOf(own.wall.healthPer.count);
  const lit = [...reads, ...more].flatMap(({ kind, reach }) => {
    // In the hand a card with a kind and a reach lights the kind in the hand and on the row: any of them may come to lie there.
    const among = reach === undefined || (at === undefined && kind !== undefined) ? [...laid.keys(), ...hand] : within(reach);
    return kind === undefined ? among : among.filter((x) => isA(kind, dataOf(x), !laid.has(x), game.content.cards[deck.get(x) as never]?.type === "junk"));
  });
  return [...new Set(lit)].filter((x) => x !== uid);
}

const handOf = (o: Observation): readonly number[] => (o.screen.view === "encounter" ? o.screen.hand.map((h) => h.uid as unknown as number) : []);

/** The card an element is of: one of the hand, one laid, or the thing that stands on a block. */
function cardAt(from: EventTarget | null, o: DelveObs): number | null {
  const el = from instanceof Element ? from.closest("[data-hand-card],[data-card-uid][data-card-zone],[data-block]") : null;
  if (el === null) return null;
  const uid = el.getAttribute("data-hand-card") ?? el.getAttribute("data-card-uid");
  return uid !== null ? Number(uid) : (o.turn?.course.blocks[Number(el.getAttribute("data-block"))]?.stands?.uid ?? null);
}

/** The rims: a style over the cards read, so no card draws again for the pointer. `picked`: the card picked up, which stands for the one pointed at. */
export function ReadsLit(props: { readonly o: DelveObs; readonly picked: number | null }) {
  const { o, picked } = props, [over, setOver] = useState<number | null>(null);
  useEffect(() => {
    const point = (e: Event) => setOver(cardAt(e.target, o));
    document.addEventListener("pointerover", point);
    document.addEventListener("focusin", point);
    return () => {
      document.removeEventListener("pointerover", point);
      document.removeEventListener("focusin", point);
    };
  }, [o]);
  const uid = picked ?? over, lit = uid === null ? [] : cardsRead(o, uid);
  if (lit.length === 0) return null;
  const on = (x: number): string => {
    const stands = o.turn?.course.blocks.find((b) => b.stands?.uid === x && !o.row.some((l) => l.uid === x));
    return stands === undefined ? `[data-card-uid="${x}"][data-card-zone="${ZONE.hand}"],[data-card-uid="${x}"][data-card-zone^="block:"]` : `[data-block="${stands.at}"]`;
  };
  return <style data-reads-lit={lit.join(" ")}>{`${lit.map(on).join(",")} { outline: 4px solid ${INK.moss}; outline-offset: -1px; border-radius: 12px; }`}</style>;
}
