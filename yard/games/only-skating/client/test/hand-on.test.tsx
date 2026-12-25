// Which card of her hand is looked at while the keys and a resting pointer take turns (hand-on.ts).

import type { PointerEvent, ReactNode } from "react";
import { act, useState } from "react";
import { expect, it, vi } from "vitest";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import type { HandLies } from "../hand-on.ts";
import { HAND_PLACE, KEPT_MS, SETS_OUT_MS, useHandOn } from "../hand-on.ts";
import { usePageCame } from "../pointed.ts";
import { HAND_ROW } from "../table.tsx";

const ROOM = 1300;
/** The focus as it comes to a card, and whether the browser shows it (`:focus-visible`): it does for the keys, and not after a press. */
const focus = (seen: boolean) => ({ target: { matches: () => seen } as unknown as HTMLElement });
/** The hand's element, as wide as its row and at the page's left edge. */
const ZONE = { offsetWidth: ROOM, getBoundingClientRect: () => ({ left: 0, width: ROOM }), contains: (x: unknown) => x === IN_HAND } as unknown as HTMLDivElement;
const IN_HAND = {};

// Regression (played by hand, 2026-12-23): the neighbour of the card pointed at was played by its number, and the card under
// the pointer lay flat from then on, however the pointer moved on it.
it("the card the pointer rests on is up again once another was played by its number", async () => {
  let on!: ReturnType<typeof useHandOn>, lies!: HandLies, holds!: (cards: readonly number[]) => void;
  const Hand = () => {
    const [cards, setCards] = useState<readonly number[]>([1, 2, 3, 4, 5]);
    holds = setCards;
    on = useHandOn();
    on.zone.ref.current = ZONE;
    lies = on.lay(cards, ROOM, HAND_ROW, null, false);
    return null;
  };
  const up = () => (lies.at < 0 ? null : lies.row.uids[lies.at]);
  await mounted(<Hand />);
  const third = lies.row.spots[2]!;
  await act(async () => on.zone.onPointerMove({ pointerType: "mouse", clientX: third.x + third.w / 2, target: null } as unknown as PointerEvent));
  expect(up()).toBe(3);
  await act(async () => on.focused(4, focus(true)));
  expect(up()).toBe(4);
  await act(async () => holds([1, 2, 3, 5, 6]));
  expect(up()).toBe(3);
  await act(async () => on.zone.onPointerLeave({ pointerType: "mouse" } as unknown as PointerEvent));
  expect(up()).toBeNull();
});

// Regression (a machine that fidgets, 2026-12-24): a card was lifted and put back, and the mouse went off it as it came home. What
// the mouse was on had gone from the page, so the hand was never told, and the card stood up from then on.
it("no card is up under a mouse that has gone, though the hand was not told that it left", async () => {
  let on!: ReturnType<typeof useHandOn>, lies!: HandLies;
  const Hand = () => {
    on = useHandOn();
    on.zone.ref.current = ZONE;
    lies = on.lay([1, 2, 3, 4, 5], ROOM, HAND_ROW, null, false);
    return null;
  };
  const { tells } = await mounted(<Hand />);
  const mouse = (clientX: number, target: object) => ({ pointerType: "mouse", clientX, clientY: 700, target }) as unknown as PointerEvent;
  await act(async () => on.zone.onPointerEnter(mouse(ROOM / 2, IN_HAND)));
  await tells("pointermove", mouse(ROOM / 2, IN_HAND));
  expect(lies.at).toBe(2);
  await tells("pointermove", mouse(6, {}));
  expect(lies.at).toBe(-1);
});

// Regression (a machine that leaves the mouse where it pressed, 2026-12-24): the stop of the map she went on by lay where the
// second card of the fight came to lie. It stood up, and the fight's first page told what playing it would do.
it("a fight that comes brings no card up under a mouse that only lies there", async () => {
  let on!: ReturnType<typeof useHandOn>, lies!: HandLies, goes!: (page: "map" | "fight") => void;
  const Hand = () => {
    on = useHandOn();
    on.zone.ref.current = ZONE;
    lies = on.lay([1, 2, 3, 4, 5], ROOM, HAND_ROW, null, false);
    return null;
  };
  const Page = (props: { readonly children: ReactNode }) => (usePageCame(), props.children);
  const Pages = () => {
    const [page, setPage] = useState<"map" | "fight">("map");
    goes = setPage;
    return <Page key={page}>{page === "fight" && <Hand />}</Page>;
  };
  const { tells, of } = await mounted(<Pages />);
  const mouse = (clientX: number) => ({ pointerType: "mouse", clientX, clientY: 700, target: null }) as unknown as PointerEvent;
  await tells("pointermove", mouse(ROOM / 2));
  await tells("pointerdown", mouse(ROOM / 2));
  await act(async () => goes("fight"));
  await act(async () => on.zone.onPointerEnter(mouse(ROOM / 2)));
  expect(lies.at).toBe(-1);
  expect(of("body")[0]).toHaveProperty("data-mouse-lies");
  await tells("pointermove", mouse(ROOM / 2 + 6));
  await act(async () => on.zone.onPointerMove(mouse(ROOM / 2 + 6)));
  expect(lies.at).toBe(2);
  expect(of("body")[0]).not.toHaveProperty("data-mouse-lies");
});

// Regression (Act 1 played on the page, 2026-12-24): a Scry answered by the mouse gave the focus back to the first card, which stood up
// under no pointer, and the energy beside the hand said 2 for 3.
it("a card the page gives the focus back to comes up for the keys, and not for one who has the mouse", async () => {
  let on!: ReturnType<typeof useHandOn>, lies!: HandLies;
  const Hand = () => {
    on = useHandOn();
    on.zone.ref.current = ZONE;
    lies = on.lay([1, 2, 3], ROOM, HAND_ROW, null, false);
    return null;
  };
  await mounted(<Hand />);
  await act(async () => on.focused(1, focus(false)));
  expect(lies.at).toBe(-1);
  await act(async () => on.focused(1, focus(true)));
  expect(lies.at).toBe(0);
});

// Regression (a machine that fidgets, 2026-12-24; somebody's first run won, 2026-12-25): Powerslide+ was pressed in a hand of ten and
// Body Armour+ beside it was played. The row was still on its way, for cards that came or for the one the mouse had just left, and
// the press went to the card that was to stand there.
it("a mouse picks up the card it presses, at its middle and at both edges in sight, while the others go aside or come", async () => {
  let on!: ReturnType<typeof useHandOn>, lies!: HandLies, holds!: (cards: readonly number[]) => void;
  const ten = Array.from({ length: 10 }, (_, i) => i + 1);
  const Hand = () => {
    const [cards, setCards] = useState<readonly number[]>(ten);
    holds = setCards;
    on = useHandOn();
    on.zone.ref.current = ZONE;
    lies = on.lay(cards, ROOM, HAND_ROW, null, false);
    return null;
  };
  await mounted(<Hand />);
  class Place {
    readonly uid: number;
    constructor(uid: number) {
      this.uid = uid;
    }
    closest = () => this;
    getAttribute = () => String(this.uid);
  }
  vi.stubGlobal("Element", Place);
  type Drawn = ReadonlyMap<number, { readonly x: number; readonly w: number }>;
  const drawn = (): Drawn => new Map(lies.row.uids.map((uid, i) => [uid, i === lies.at ? lies.way! : { x: lies.row.spots[i]!.x + (lies.way?.by[i] ?? 0), w: lies.row.spots[i]!.w }]));
  /** The row as the page draws it `share` of the way from one to the next, the card `up` over the others, and which is seen at `x`. */
  const between = (a: Drawn, b: Drawn, share: number): Drawn => new Map([...a].map(([uid, p]) => [uid, { x: p.x + (b.get(uid)!.x - p.x) * share, w: p.w + (b.get(uid)!.w - p.w) * share }]));
  const seen = (row: Drawn, up: number | null, x: number) => [...row].filter(([, p]) => x >= p.x && x < p.x + p.w).map(([uid]) => uid).reduce<number | null>((top, uid) => (top !== null && top === up ? top : uid), null);
  const mouse = (row: Drawn, up: number | null, x: number) => ((uid) => ({ pointerType: "mouse", clientX: x, target: uid === null ? null : new Place(uid) }) as unknown as PointerEvent)(seen(row, up, x));
  /** Presses each card where it is seen, the hand trembling as it comes down, and tells what was picked up. */
  const presses = async (row: Drawn, up: number | null, again: () => Promise<void>) => {
    for (const uid of row.keys()) {
      const xs = Array.from({ length: ROOM }, (_, x) => x).filter((x) => seen(row, up, x) === uid);
      if (uid !== up) for (const [x, to] of [[xs[1]!, -2], [xs[xs.length >> 1]!, 2], [xs.at(-2)!, 2]] as const) {
        await again();
        await act(async () => (on.zone.onPointerEnter(mouse(row, up, x)), on.zone.onPointerMove(mouse(row, up, x))));
        await act(async () => on.zone.onPointerMove(mouse(row, up, x + to)));
        expect(lies.under(mouse(row, up, x + to), false), `${uid} pressed at ${x}, ${up ?? "none"} left`).toBe(uid);
      }
    }
  };
  const off = () => act(async () => on.zone.onPointerLeave({ pointerType: "mouse" } as unknown as PointerEvent));
  const rest = drawn();
  for (const from of [1, 5, 10]) for (const share of [0, 0.5, 1]) {
    const onto = async () => (await off(), await act(async () => on.zone.onPointerMove(mouse(rest, null, rest.get(from)!.x + 40))));
    await onto();
    await presses(between(rest, drawn(), share), from, onto);
  }
  // Four come to a hand of six, and those stand where they stood.
  await off();
  await act(async () => holds(ten.slice(0, 6)));
  const six = drawn();
  await act(async () => holds(ten));
  await presses(six, null, off);
});

// Regression (played by thumb at 844 by 390, 2026-12-24): each card played had the others spread anew at once, and the thumb
// already on its way to Ollie picked up Board Up. Nobody moves till it has let the hand be, and then a press means the card
// that was there as it set out.
it("cards keep their places for the thumb that has played one, and a press as they close up means the one it saw there", async () => {
  vi.useFakeTimers();
  try {
    let on!: ReturnType<typeof useHandOn>, lies!: HandLies, plays!: (left: readonly number[]) => void, lifts!: (uid: number | null) => void;
    const Hand = () => {
      const [cards, setCards] = useState<readonly number[]>([1, 2, 3, 4, 5, 6, 7]), [up, setUp] = useState<number | null>(null);
      [plays, lifts] = [setCards, setUp];
      on = useHandOn();
      on.zone.ref.current = ZONE;
      lies = on.lay(cards, ROOM, { ...HAND_ROW, whole: Infinity }, up, false);
      return null;
    };
    const { tells } = await mounted(<Hand />);
    class Place {
      readonly uid: number;
      constructor(uid: number) {
        this.uid = uid;
      }
      closest = () => this;
      getAttribute = (name: string) => (name === HAND_PLACE ? String(this.uid) : null);
    }
    vi.stubGlobal("Element", Place);
    /** Where each card is seen, and which is seen at `x`. */
    const seen = () => new Map(lies.row.uids.map((uid, i) => [uid, lies.row.spots[i]!.x + (lies.way?.by[i] ?? 0)]));
    const at = (x: number) => lies.row.uids[lies.row.spots.findLastIndex((_, i) => x >= [...seen().values()][i]!)]!;
    const press = (x: number) => act(async () => on.finger({ type: "pointerdown", clientX: x, timeStamp: performance.now(), target: new Place(at(x)) } as unknown as PointerEvent));
    const wait = (ms: number) => act(async () => void vi.advanceTimersByTime(ms));

    // A tap lifts the third, a tap on the stage plays it.
    await press(seen().get(3)! + 10);
    await tells("pointerup", {});
    await act(async () => lifts(3));
    const was = seen();
    was.delete(3);
    await act(async () => (lifts(null), plays([1, 2, 4, 5, 6, 7])));
    expect(seen()).toEqual(was);
    await wait(KEPT_MS - 100);
    // A thumb on the hand meanwhile: they wait for it, and as long again.
    let on7: number | null = null;
    await act(async () => void (on7 = on.finger({ type: "pointerdown", clientX: was.get(7)! + 10, timeStamp: performance.now(), target: new Place(7) } as unknown as PointerEvent)));
    expect(on7).toBe(7);
    await wait(2 * KEPT_MS);
    expect(seen()).toEqual(was);
    await tells("pointerup", {});
    await wait(KEPT_MS - 100);
    expect(seen()).toEqual(was);
    await wait(100);
    expect(seen()).not.toEqual(was);

    // The thumb that set out before they closed up comes down where another stands now.
    const moved = [...was].find(([uid, x]) => ![uid, undefined].includes(at(x + 10)))!;
    const thumb = () => on.finger({ type: "pointerdown", clientX: moved[1] + 10, timeStamp: performance.now(), target: new Place(at(moved[1] + 10)) } as unknown as PointerEvent);
    await wait(SETS_OUT_MS - 50);
    let picks: number | null = null;
    await act(async () => void (picks = thumb()));
    expect(picks).toBe(moved[0]);
    await tells("pointerup", {});
    await wait(100);
    await act(async () => void (picks = thumb()));
    expect(picks).toBe(at(moved[1] + 10));
    await tells("pointerup", {});

    // On a page slow to draw they are seen to close up later than they do, and the thumb goes by what it sees.
    vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => setTimeout(() => f(performance.now()), SETS_OUT_MS));
    const stood = seen();
    stood.delete(5);
    await press(stood.get(6)! + 10);
    await tells("pointerup", {});
    await act(async () => plays([1, 2, 4, 6, 7]));
    await wait(KEPT_MS);
    const gone = [...stood].find(([uid, x]) => ![uid, undefined].includes(at(x + 10)))!;
    const late = () => on.finger({ type: "pointerdown", clientX: gone[1] + 10, timeStamp: performance.now(), target: new Place(at(gone[1] + 10)) } as unknown as PointerEvent);
    await wait(2 * SETS_OUT_MS + 100);
    await act(async () => void (picks = late()));
    expect(picks).toBe(gone[0]);
    await tells("pointerup", {});
    await wait(SETS_OUT_MS);
    await act(async () => void (picks = late()));
    expect(picks).toBe(at(gone[1] + 10));
  } finally {
    vi.useRealTimers();
  }
});

// Regression (tried at each corner, 2026-12-24): a card come up large is drawn over its neighbours' places, and there the
// pointer was on the neighbour: taken near its edge, the other one came along.
it.each([2, 5, 10])("the card come up is the one the pointer is on, and the one a press takes, wherever it is drawn: of %i, each comes up in turn, both ways", async (n) => {
  let on!: ReturnType<typeof useHandOn>, lies!: HandLies;
  const cards = Array.from({ length: n }, (_, i) => i + 1);
  const Hand = () => {
    on = useHandOn();
    on.zone.ref.current = ZONE;
    lies = on.lay(cards, ROOM, HAND_ROW, null, false);
    return null;
  };
  const up = () => (lies.at < 0 ? null : lies.row.uids[lies.at]!);
  await mounted(<Hand />);
  const at = (x: number) => ({ pointerType: "mouse", clientX: x, target: null }) as unknown as PointerEvent;
  const swept = async (from: number, to: number): Promise<number[]> => {
    const seen: number[] = [];
    for (let x = from; from < to ? x <= to : x >= to; x += from < to ? 3 : -3) {
      await act(async () => on.zone.onPointerMove(at(x)));
      const uid = up();
      if (uid === null) continue;
      if (seen.at(-1) !== uid) seen.push(uid);
      const { way } = lies, inside = x >= way!.x && x < way!.x + way!.w;
      expect(inside, `${uid} up at ${x} lies under the pointer`).toBe(true);
      expect(lies.under(at(x), false)).toBe(uid);
    }
    return seen;
  };
  const { spots } = lies.row, first = spots[0]!, last = spots.at(-1)!;
  expect(await swept(first.x + 2, last.x + last.w - 2)).toEqual(cards);
  expect(await swept(last.x + last.w - 2, first.x + 2)).toEqual([...cards].reverse());
  // Up, it keeps the pointer to the last px of its either edge.
  const mid = spots[n >> 1]!;
  await act(async () => on.zone.onPointerLeave(at(0)));
  await act(async () => on.zone.onPointerMove(at(mid.x + mid.w / 2)));
  const uid = up()!, { x, w } = lies.way!;
  for (const px of [x + 1, x + w - 1, x + w / 2]) {
    await act(async () => on.zone.onPointerMove(at(px)));
    expect([up(), lies.under(at(px), false)]).toEqual([uid, uid]);
  }
});
