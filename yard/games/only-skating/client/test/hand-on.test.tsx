// Which card of her hand is looked at, and which one a press takes, while the keys, a mouse and a thumb take turns (hand-on.ts).

import type { PointerEvent, ReactNode } from "react";
import { act, useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import type { HandLies } from "../hand-on.ts";
import { HAND_PLACE, KEPT_MS, SETS_OUT_MS, useHandOn } from "../hand-on.ts";
import { usePageCame } from "../pointed.ts";
import { HAND_ROW } from "../table.tsx";
import { stands } from "./page.tsx";

const ROOM = 1300, IN_HAND = {};
/** The hand's element, as wide as its row and at the page's left edge. */
const ZONE = { offsetWidth: ROOM, getBoundingClientRect: () => ({ left: 0, width: ROOM }), contains: (x: unknown) => x === IN_HAND } as unknown as HTMLDivElement;
/** What a pointer is on: a card's place in the row. */
class Place {
  readonly uid: number;
  constructor(uid: number) { this.uid = uid; }
  closest = () => this;
  getAttribute = (name: string) => (name === HAND_PLACE ? String(this.uid) : null);
}
const at = (clientX: number, target: unknown = null, pointerType = "mouse") => ({ type: "pointerdown", pointerType, clientX, clientY: 700, timeStamp: performance.now(), target }) as unknown as PointerEvent;
const upTo = (n: number): readonly number[] => Array.from({ length: n }, (_, i) => i + 1);
afterEach(() => void vi.useRealTimers());

/** Her hand with these cards on a page of its own; `within`: what the page has it in, `room`: how wide that lets it lie. */
async function handOf(first: readonly number[], rules = HAND_ROW, within = (hand: ReactNode): ReactNode => hand, room = ROOM) {
  let on!: ReturnType<typeof useHandOn>, lies!: HandLies, holds!: (cards: readonly number[]) => void, lifts!: (uid: number | null) => void;
  const Hand = () => {
    const [cards, setCards] = useState(first), [up, setUp] = useState<number | null>(null);
    [holds, lifts, on] = [setCards, setUp, useHandOn()];
    on.zone.ref.current = ZONE;
    lies = on.lay(cards, room, rules, up, false);
    return null;
  };
  const page = await stands(within(<Hand />));
  vi.stubGlobal("Element", Place);
  return {
    ...page,
    /** The card that is up. */
    up: () => (lies.at < 0 ? null : lies.row.uids[lies.at]!),
    lies: () => lies,
    holds: (cards: readonly number[]) => act(async () => holds(cards)),
    plays: (left: readonly number[]) => act(async () => (lifts(null), holds(left))),
    lifts: (uid: number) => act(async () => lifts(uid)),
    comes: (e: PointerEvent) => act(async () => on.zone.onPointerEnter(e)),
    moves: (e: PointerEvent) => act(async () => on.zone.onPointerMove(e)),
    leaves: () => act(async () => on.zone.onPointerLeave(at(0))),
    /** The focus comes to a card, and whether the browser shows it (`:focus-visible`): it does for the keys, and not after a press. */
    focused: (uid: number, seen: boolean) => act(async () => on.focused(uid, { target: { matches: () => seen } as unknown as HTMLElement })),
    /** A thumb comes down here, and what it picks up. */
    thumb: async (x: number, uid: number) => {
      let picks: number | null = null;
      await act(async () => void (picks = on.finger(at(x, new Place(uid), "touch"))));
      return picks;
    },
  };
}

// Regressions: the neighbour of the card pointed at was played by its number, and the card under the pointer lay flat from then
// on, however the pointer moved on it (2026-12-23); a Scry answered by the mouse gave the focus back to the first card, which
// stood up under no pointer (2026-12-24).
it("the card the pointer rests on is up again once another was played by its number, and one the page gives the focus back to is up for the keys alone", async () => {
  const h = await handOf(upTo(5)), third = h.lies().row.spots[2]!;
  await h.focused(1, false);
  expect(h.up()).toBeNull();
  await h.moves(at(third.x + third.w / 2));
  expect(h.up()).toBe(3);
  await h.focused(4, true);
  expect(h.up()).toBe(4);
  await h.holds([1, 2, 3, 5, 6]);
  expect(h.up()).toBe(3);
  await h.leaves();
  expect(h.up()).toBeNull();
});

// Regression (2026-12-24): a card was lifted and put back, and the mouse went off it as it came home. What the mouse was on had
// gone from the page, so the hand was never told, and the card stood up from then on.
it("no card is up under a mouse that has gone, though the hand was not told that it left", async () => {
  const h = await handOf(upTo(5));
  await h.comes(at(ROOM / 2, IN_HAND));
  await h.tells("pointermove", at(ROOM / 2, IN_HAND));
  expect(h.up()).toBe(3);
  await h.tells("pointermove", at(6, {}));
  expect(h.up()).toBeNull();
});

// Regression (2026-12-24): the stop of the map she went on by lay where the second card of the fight came to lie. It stood up,
// and the fight's first page told what playing it would do.
it("a fight that comes brings no card up under a mouse that only lies there", async () => {
  let goes!: (page: string) => void;
  const Page = (props: { readonly children: ReactNode }) => (usePageCame(), props.children);
  const Pages = ({ hand }: { readonly hand: ReactNode }) => {
    const [page, setPage] = useState("map");
    goes = setPage;
    return <Page key={page}>{page === "fight" && hand}</Page>;
  };
  const h = await handOf(upTo(5), HAND_ROW, (hand) => <Pages hand={hand} />);
  for (const kind of ["pointermove", "pointerdown"]) await h.tells(kind, at(ROOM / 2));
  await act(async () => goes("fight"));
  await h.comes(at(ROOM / 2));
  expect(h.up()).toBeNull();
  await h.tells("pointermove", at(ROOM / 2 + 6));
  await h.moves(at(ROOM / 2 + 6));
  expect(h.up()).toBe(3);
});

type Drawn = ReadonlyMap<number, { readonly x: number; readonly w: number }>;
/** The row as it is to stand: where each card begins, and how wide it is. */
const drawnOf = ({ row, way, at: up }: HandLies): Drawn => new Map(row.uids.map((uid, i) => [uid, i === up ? way! : { x: row.spots[i]!.x + (way?.by[i] ?? 0), w: row.spots[i]!.w }]));
/** The row as the page draws it `share` of the way from one to the next, and which card is seen at `x`, the one `up` over the others. */
const between = (a: Drawn, b: Drawn, share: number): Drawn => new Map([...a].map(([uid, p]) => [uid, { x: p.x + (b.get(uid)!.x - p.x) * share, w: p.w + (b.get(uid)!.w - p.w) * share }]));
const seen = (row: Drawn, up: number | null, x: number) => [...row].filter(([, p]) => x >= p.x && x < p.x + p.w).map(([uid]) => uid).reduce<number | null>((top, uid) => (top !== null && top === up ? top : uid), null);
const mouse = (row: Drawn, up: number | null, x: number) => ((uid) => at(x, uid === null ? null : new Place(uid)))(seen(row, up, x));

// Regression (2026-12-24; somebody's first run won, 2026-12-25): Powerslide+ was pressed in a hand of ten and Body Armour+
// beside it was played. The row was still on its way, for cards that came or for the one the mouse had just left, and the press
// went to the card that was to stand there.
it("a mouse picks up the card it presses, at its middle and at both edges in sight, while the others go aside or come", async () => {
  const h = await handOf(upTo(10)), drawn = () => drawnOf(h.lies());
  /** Presses each card where it is seen, the hand trembling as it comes down. */
  const presses = async (row: Drawn, up: number | null, again: () => Promise<void>) => {
    for (const uid of row.keys()) {
      const xs = Array.from({ length: ROOM }, (_, x) => x).filter((x) => seen(row, up, x) === uid);
      if (uid !== up) for (const [x, to] of [[xs[1]!, -2], [xs[xs.length >> 1]!, 2], [xs.at(-2)!, 2]] as const) {
        await again();
        await h.comes(mouse(row, up, x));
        await h.moves(mouse(row, up, x));
        await h.moves(mouse(row, up, x + to));
        expect(h.lies().under(mouse(row, up, x + to), false), `${uid} pressed at ${x}, ${up ?? "none"} left`).toBe(uid);
      }
    }
  };
  const rest = drawn();
  for (const from of [1, 5, 10]) for (const share of [0, 0.5, 1]) {
    const onto = async () => (await h.leaves(), await h.moves(mouse(rest, null, rest.get(from)!.x + 40)));
    await onto();
    await presses(between(rest, drawn(), share), from, onto);
  }
  // Four come to a hand of six, and those stand where they stood.
  await h.leaves();
  await h.holds(upTo(6));
  const six = drawn();
  await h.holds(upTo(10));
  await presses(six, null, h.leaves);
});

// Regression (played by mouse, 2026-12-28): one quick move from LAND to the middle of 540+, a press, and Ledge Hog+ beside it was played. It had gone aside
// for a card the mouse had passed before, and lay there still.
it("a card is picked up where it was seen as the mouse set out for it, however many that passes on its way; and one the mouse stays on comes up", async () => {
  vi.useFakeTimers();
  // As wide as a page of 1500 has it: each lies over the next, and all of them go aside for one that comes up.
  const h = await handOf(upTo(10), HAND_ROW, undefined, 1000), rest = drawnOf(h.lies()), middle = (uid: number): number => (rest.get(uid)!.x + (rest.get(uid + 1)?.x ?? Infinity)) / 2;
  for (const share of [0, 0.25, 0.5, 0.75, 1]) for (const way of [[9, 8, 7, 6, 5, 4, 3], [9, 7, 5, 3], [10, 8, 7, 5, 4, 2], [1, 3, 5, 8]]) {
    await h.leaves();
    let row = rest;
    for (const [i, uid] of way.entries()) {
      const from = i === 0 ? 0 : middle(way[i - 1]!), press = () => mouse(row, h.up(), middle(uid));
      await h.moves({ ...press(), movementX: middle(uid) - from, movementY: 12 });
      if (uid === way.at(-1)) expect(h.lies().under(press(), false), `${share} of the way`).toBe(uid);
      row = between(row, drawnOf(h.lies()), share);
    }
    await act(async () => void vi.advanceTimersByTime(100));
    expect(h.up()).toBe(way.at(-1));
  }
});

// Regression (played by thumb at 844 by 390, 2026-12-24): each card played had the others spread anew at once, and the thumb
// already on its way to Ollie picked up Board Up. Nobody moves till it has let the hand be, and then a press means the card
// that was there as it set out.
it("cards keep their places for the thumb that has played one, and a press as they close up means the one it saw there", async () => {
  vi.useFakeTimers();
  const h = await handOf(upTo(7), { ...HAND_ROW, whole: Infinity }), wait = (ms: number) => act(async () => void vi.advanceTimersByTime(ms));
  /** Where each card is seen, and which is seen at `x`. */
  const seen = () => (({ row, way }) => new Map(row.uids.map((uid, i) => [uid, row.spots[i]!.x + (way?.by[i] ?? 0)])))(h.lies()), under = (x: number) => [...seen()].findLast(([, from]) => x >= from)?.[0];
  const press = async (x: number) => { const picks = await h.thumb(x, under(x)!); await h.tells("pointerup", {}); return picks; };
  /** One of `was` that another stands over by now. */
  const moved = (was: ReadonlyMap<number, number>) => [...was].find(([uid, x]) => ![uid, undefined].includes(under(x + 10)))!;
  await press(seen().get(3)! + 10);
  await h.lifts(3);
  const was = seen();
  was.delete(3);
  await h.plays([1, 2, 4, 5, 6, 7]);
  expect(seen()).toEqual(was);
  await wait(KEPT_MS - 100);
  // A thumb on the hand meanwhile: they wait for it, and as long again.
  expect(await h.thumb(was.get(7)! + 10, 7)).toBe(7);
  await wait(2 * KEPT_MS);
  await h.tells("pointerup", {});
  await wait(KEPT_MS - 100);
  expect(seen()).toEqual(was);
  await wait(100);
  expect(seen()).not.toEqual(was);
  // The thumb that set out before they closed up comes down where another stands now.
  const [uid, x] = moved(was);
  await wait(SETS_OUT_MS - 50);
  expect(await press(x + 10)).toBe(uid);
  await wait(100);
  expect(await press(x + 10)).toBe(under(x + 10));
  // On a page slow to draw they are seen to close up later than they do, and the thumb goes by what it sees.
  vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => setTimeout(() => f(performance.now()), SETS_OUT_MS));
  const stood = seen();
  stood.delete(5);
  await press(stood.get(6)! + 10);
  await h.holds([1, 2, 4, 6, 7]);
  await wait(KEPT_MS);
  const [late, from] = moved(stood);
  await wait(2 * SETS_OUT_MS + 100);
  expect(await press(from + 10)).toBe(late);
  await wait(SETS_OUT_MS);
  expect(await press(from + 10)).toBe(under(from + 10));
});

// Regression (tried at each corner, 2026-12-24): a card come up large is drawn over its neighbours' places, and there the
// pointer was on the neighbour: taken near its edge, the other one came along.
it.each([2, 5, 10])("the card come up is the one the pointer is on, and the one a press takes, to the last px of its either edge: of %i, each comes up in turn, both ways", async (n) => {
  const cards = upTo(n), h = await handOf(cards), { spots } = h.lies().row, [left, right] = [spots[0]!.x + 2, spots.at(-1)!.x + spots.at(-1)!.w - 2];
  for (const [from, by, order] of [[left, 3, cards], [right, -3, cards.toReversed()]] as const) {
    const up: number[] = [];
    for (let x: number = from; x >= left && x <= right; x += by) {
      await h.moves(at(x));
      const uid = h.up();
      if (uid === null) continue;
      if (up.at(-1) !== uid) up.push(uid);
      const { way, under } = h.lies();
      expect([x >= way!.x && x < way!.x + way!.w, under(at(x), false)], `${uid} up at ${x}`).toEqual([true, uid]);
    }
    expect(up).toEqual(order);
  }
  const mid = spots[n >> 1]!;
  await h.leaves();
  await h.moves(at(mid.x + mid.w / 2));
  const uid = h.up()!, { x, w } = h.lies().way!;
  for (const px of [x + 1, x + w - 1, x + w / 2]) {
    await h.moves(at(px));
    expect([h.up(), h.lies().under(at(px), false)]).toEqual([uid, uid]);
  }
});
