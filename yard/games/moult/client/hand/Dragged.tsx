// The card as it is dragged: the slip, whole, and over a foe only what it takes to know it by, clear of his numbers. The
// shell draws its own card there (ui/DragLayer.tsx) and gives it its place, by its own middle, wherever it was taken (the
// owner, 2026-12-24, brief 5.148); this is drawn over that one, which is not seen.

import type { CSSProperties, ReactNode } from "react";
import { useSyncExternalStore } from "react";
import type { Point, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import type { DragBack, DragState } from "../../../../packages/shell/src/ui/drag.ts";
import { drags, drawnAt, heldAt } from "../../../../packages/shell/src/ui/drag.ts";
import type { HandCard } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { TABLE } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { blowSaid, perCrack } from "../../mechanics/words.ts";
import { nameOf } from "../pages/entry.tsx";
import { Entry, EntrySlip, wordedOf } from "./Entry.tsx";
import type { EntrySpot, Form, Measure } from "./lay.ts";
import { PHONE_SLIP, WORDS_PX, slipIn, slipOf } from "./lay.ts";

/** Over a foe it is its cost and its name alone and hangs above its middle, or above the finger, so that he, what he is about to do and what it would do to him can be read. */
export const OVER_A_FOE = { w: 168, h: 46, above: 24 } as const;
/** A finger's card hangs over the finger. */
const FINGER = 22;

/** How far the slip over a foe is cut round its entry. */
const CUT = { side: 9, up: 8, down: 4 } as const;
/** What it lands for stands beside it, each hit and how many: how large they are written, and what is round them. */
const LANDS_PX = { hit: 28, times: 18, apart: 3, pad: 11, line: 1.5 } as const;
/** How far that reaches past the slip's entry: at the page's edge the number of times was cut off (a player, 2026-12-27). */
const besideOf = (blow: { readonly n: number; readonly times: number } | null, measure: Measure): number =>
  blow === null ? CUT.side : CUT.side - 2 + 2 * (LANDS_PX.pad + LANDS_PX.line) + measure(`${blow.n}`, LANDS_PX.hit, "pen") + (blow.times > 1 ? LANDS_PX.apart + measure(`\u00d7${blow.times}`, LANDS_PX.times, "pen") : 0);
/** Off the signs over the foes, which it lay under with its name (a player, 2026-12-27): right over them, clear of the finger and of what is said at his feet, or where the picture ends right under them. */
function offSigns(r: Rect, beside: number, signs: readonly Rect[], top: number): Rect {
  const on = signs.filter((s) => s.x < r.x + r.w + beside && r.x - CUT.side < s.x + s.w && s.y < r.y + r.h + CUT.down && r.y - CUT.up < s.y + s.h);
  if (on.length === 0) return r;
  const over = Math.min(...on.map((s) => s.y)) - r.h - CUT.down - 2, under = Math.max(...on.map((s) => s.y + s.h)) + CUT.up + 2;
  return { ...r, y: over - CUT.up >= top ? over : under };
}

/** How large a jar hangs at the mouse, and over a finger. */
const JAR = { desk: 76, phone: 58 } as const;

/** A slip in the air: as large as it was raised in the row. */
const slipFor = (card: HandCard, spot: EntrySpot, measure: Measure) => {
  const says = wordedOf(card.face);
  return spot.lifted === undefined ? slipOf(says, PHONE_SLIP.w, PHONE_SLIP.px, PHONE_SLIP.most, undefined, measure) : slipIn(says, spot.lifted, spot.as.form !== "long", undefined, measure);
};

/**
 * The box a thing stands in as it is taken up, by where the press is and where it was seen: a slip by the spot it was taken at,
 * a jar (`spot` null) by its middle; over a finger either hangs whole.
 */
export function takenUp(card: HandCard, spot: EntrySpot | null, press: Point, seen: Rect, phone: boolean, measure: Measure): Rect {
  const jar = phone ? JAR.phone : JAR.desk, { w, h }: Size = spot === null ? { w: jar, h: jar } : slipFor(card, spot, measure);
  if (phone) return { x: press.x - w / 2, y: press.y - FINGER - h, w, h };
  const [across, down] = spot === null || !(seen.w > 0 && seen.h > 0) ? [0.5, 0.5] : [(press.x - seen.x) / seen.w, (press.y - seen.y) / seen.h];
  return { x: press.x - across * w, y: press.y - down * h, w, h };
}

export function Dragged(props: { readonly cards: readonly HandCard[]; /** What she carries in jars, and which picture is whose. */ readonly jars: readonly HandCard[]; readonly pictures: ReadonlyMap<number, string>; /** The places of the cards in the row. */ readonly spots: readonly EntrySpot[]; /** Where the signs over the foes stand, where the picture begins, and how far to the right there is room. */ readonly clear: readonly Rect[]; readonly top: number; readonly right: number; readonly phone: boolean; readonly measure: Measure }): ReactNode {
  const held = useSyncExternalStore(drags.subscribe, drags.get, drags.get), back = useSyncExternalStore(drags.subscribe, drags.getBack, drags.getBack);
  const uid = held?.uid ?? back?.uid, jar = props.jars.find((c) => c.uid === uid), card = jar ?? props.cards.find((c) => c.uid === uid);
  if (card === undefined || uid === undefined) return null;
  const hides = <style>{`:is([data-drag-ghost="${uid}"], [data-drag-back="${uid}"]) > * { visibility: hidden !important; }`}</style>;
  if (jar !== undefined) return <>{hides}<HeldJar card={jar} picture={props.pictures.get(uid)!} held={held} back={back} phone={props.phone} /></>;
  // Let go over nothing, it goes back into its place as any slip does (ui/hand/moves.ts).
  if (held === null) return hides;
  const laid = slipFor(card, props.spots[props.cards.indexOf(card)]!, props.measure), face = { ...card.face, uid: -1 };
  const small = held.over !== null && held.over !== TABLE, said = small ? blowSaid(face.text) : null, blow = said === null ? null : { n: said.n, times: perCrack(face.text) ? 1 : said.times }, foot = props.phone ? held.y - (held.at ?? held).y : 0;
  const lies = heldAt(drawnAt(held, small ? { ...OVER_A_FOE, above: OVER_A_FOE.above + foot } : laid)), beside = besideOf(blow, props.measure);
  const r = small ? offSigns({ ...lies, x: Math.min(lies.x, props.right - beside - lies.w) }, beside, props.clear, props.top) : lies;
  return (
    <>
      {hides}
      {/* What is played flies from here (stage/fx/fx.ts `played`). */}
      <div data-peek="" data-peek-of={uid} data-slip="dragged" aria-hidden="true" style={{ ...AIR, ...(small ? UNDER : {}), left: r.x, top: r.y, width: r.w, height: r.h }}>
        {small ? (
          <>
            <Entry face={{ ...face, marks: [] }} w={r.w} h={r.h} written={SHORT} paint cut measure={props.measure} />
            {blow !== null && <span data-lands={blow.n} className="display" style={LANDS}>{blow.n}{blow.times > 1 && <small style={{ fontSize: LANDS_PX.times, marginLeft: LANDS_PX.apart }}>&times;{blow.times}</small>}</span>}
          </>
        ) : <EntrySlip face={face} laid={laid} paint zone="drag" />}
      </div>
    </>
  );
}

/** A jar hangs as it stands in its place, by its middle, and says what it does until it is over a foe. Drawn as a card it was a cost of 0 with half a name under it (a film, 2026-12-24). */
function HeldJar(props: { readonly card: HandCard; readonly picture: string; readonly held: DragState | null; readonly back: DragBack | null; readonly phone: boolean }): ReactNode {
  const { held, back, phone, card } = props, size = phone ? JAR.phone : JAR.desk;
  const drawn = <Art artKey={`jar/${props.picture}`} w={size} h={size} fit="contain" style={{ width: size, height: size, display: "block" }} />;
  if (held === null) {
    if (back === null || back.home === null) return null;
    const from = { x: back.x + back.w / 2, y: back.y + back.h / 2 }, to = back.home;
    return <div key={back.id} data-slip="home" aria-hidden="true" style={{ ...AIR, left: from.x - size / 2, top: from.y - size / 2, animation: `yard-home ${back.ms}ms cubic-bezier(.3, .1, .2, 1) both`, ...({ "--home-x": `${to.x + to.w / 2 - from.x}px`, "--home-y": `${to.y + to.h / 2 - from.y}px`, "--home-size": Math.min(1, to.w / size), "--home-begins": back.begins } as CSSProperties) }}>{drawn}</div>;
  }
  const over = held.over !== null && held.over !== TABLE, r = heldAt(drawnAt(held, { w: size, h: size }));
  return (
    <div data-peek="" data-peek-of={card.uid} data-slip="dragged" aria-hidden="true" style={{ ...AIR, ...(over ? UNDER : {}), left: r.x, top: r.y, width: size, height: size }}>
      {drawn}
      {!over && (
        <span style={{ position: "absolute", ...(phone ? { bottom: 0 } : { top: 0 }), right: size + 8, width: "max-content", maxWidth: 236, boxSizing: "border-box", padding: "5px 10px 6px", background: "var(--chip)", color: "var(--on-chip)", border: "1.5px solid var(--chip-frame)", fontSize: phone ? 16 : 18, lineHeight: 1.22 }}>
          <span className="display" style={{ display: "block" }}>{nameOf(card.face)}</span>
          {card.face.text}
        </span>
      )}
    </div>
  );
}
const SHORT: Form = { form: "close", px: WORDS_PX[0], head: { beside: true, lines: 2 }, whole: false };
/** What each hit of it lands for on him: with his health alone she had to work it out (player 10, 2026-12-24). */
const LANDS: CSSProperties = { position: "absolute", left: "100%", top: -CUT.up, bottom: -CUT.down, marginLeft: CUT.side - 2, padding: `0 ${LANDS_PX.pad}px`, display: "flex", alignItems: "center", fontSize: LANDS_PX.hit, lineHeight: 1, background: "var(--chip)", color: "var(--on-chip)", border: `${LANDS_PX.line}px solid var(--chip-frame)` };
const AIR: CSSProperties = { position: "absolute", zIndex: "var(--z-flight)", pointerEvents: "none" };
/** Whatever is said of the play over him lies on it. */
const UNDER: CSSProperties = { zIndex: "calc(var(--z-live) - 1)" };
