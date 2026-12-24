// The small card on a phone: a card's name and all its words, with no picture. It is what a finger drags, and what stands
// over Wren's side of the stage while a card is picked up, so its words, both forecasts and the foes are seen at once
// (as asked, 2026-12-23: "the small card with its name and ALL its words, no picture").
//
// Its letters are never smaller than `SMALL.words`: a card with more to say is taller, and its foot stays where it was
// (as asked, 2026-12-23: "it grows upward, never the letters smaller").

import type { CSSProperties } from "react";
import type { CardFace, Rect } from "../../../../packages/shell/src/game.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { FirstSaid, RestSaid } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { plusesOf } from "../../../../packages/shell/src/ui/card/name.ts";
import { Pluses } from "../card.tsx";
import { HERO } from "../shape.tsx";
import { cardFrame } from "../skin.tsx";
import type { FightLayout } from "../table.tsx";
import { firstEms, nameEms } from "../type.ts";
import { GAP } from "./fight.tsx";
import { wrap } from "./rect.tsx";

/** Its sizes: its words, the first thing it does, its name and the least of that; a line of its words; its frame, what it keeps round them, and the least it is wide in the air. `beside`: what stands between its name and the first thing on one line. */
export const SMALL = { words: 15, first: 18, name: 16, nameLeast: 12, line: 1.1, frame: 3, pad: { x: 7, y: 4 }, gap: 3, held: 140, beside: 8 } as const;

type Said = Pick<CardFace, "title" | "upgraded" | "plus" | "first" | "text">;
const roomIn = (w: number): number => w - 2 * (SMALL.frame + SMALL.pad.x);
/** The room its pluses take, as large as a short name's letters however long its own is. */
const plusW = (face: Pick<Said, "upgraded" | "plus">): number => nameEms(plusesOf(face)) * SMALL.name;

/** The size its name stands at, on one line with its pluses behind it: the largest that fits. */
export function smallName(face: Pick<Said, "title" | "upgraded" | "plus">, w: number): number {
  return Math.max(SMALL.nameLeast, Math.min(SMALL.name, Math.floor(((2 * (roomIn(w) - plusW(face))) / nameEms(face.title)) - 0.1) / 2));
}

/** Its words, on a low page one thing after another. */
const runOn = (text: string, low: boolean): string => (low ? text.replaceAll("\n", " ") : text);

/**
 * How tall a card stands as a small one `w` wide, reckoned as rect.tsx reckons a line. `low`: on a page too low
 * for it, the first thing it does stands on its name's line where both fit, its words run on in one paragraph, and it
 * keeps less round them.
 */
export function smallTall(face: Said, w: number, low = false): number {
  const room = roomIn(w), px = smallName(face, w), first = face.first ?? "";
  const lines = face.text === "" ? 0 : runOn(face.text, low).split("\n").reduce((n, s) => n + wrap(s, SMALL.words, room).lines, 0);
  // A number in the first thing is 1.62 times its letters.
  const wide = firstEms(first, 1.62) * SMALL.first, top = first === "" ? 0 : Math.ceil(wide / room) * SMALL.first * (/\d/.test(first) ? 1.5 : 1.05);
  const name = px * 1.1, words = lines * SMALL.words * SMALL.line;
  if (!low) return Math.ceil(2 * (SMALL.frame + SMALL.pad.y) + name + SMALL.gap + top + words);
  const one = first !== "" && nameEms(face.title) * px + plusW(face) + SMALL.beside + wide <= room;
  return Math.ceil(2 * SMALL.frame + SMALL.pad.y + (one ? Math.max(name, top) : name + top) + words);
}

export function SmallCard(props: { readonly face: CardFace; readonly w: number; readonly low?: boolean; readonly style?: CSSProperties }) {
  const { face, w, low = false } = props, px = smallName(face, w), notches = useStore().skin.card?.pinned;
  const name = (
    <div className="display" data-small-name="" style={{ fontSize: px, lineHeight: 1.1, whiteSpace: "nowrap" }}>
      {face.title}
      <Pluses of={face} px={SMALL.name} />
    </div>
  );
  const first = (face.first ?? "") !== "" && <FirstSaid words={face.first!} was={face.was?.first} stopped={face.stopped === true} size={SMALL.words} tips={false} />;
  return (
    <div data-small-card={face.uid} data-tier={face.tier} aria-hidden="true" style={{ position: "relative", boxSizing: "border-box", width: w, flex: "none", padding: `${low ? SMALL.pad.y / 2 : SMALL.pad.y}px ${SMALL.pad.x}px`, border: `${SMALL.frame}px solid var(--card-frame)`, borderRadius: "var(--radius-card)", background: "var(--card)", color: "var(--on-card)", boxShadow: "0 4px 0 var(--ink)", ...cardFrame(face.tier ?? 0), ...props.style }}>
      {!low && name}
      <div className="card-text" data-words="rules" data-worded="" data-broken="" style={{ marginTop: low ? 0 : SMALL.gap, fontSize: SMALL.words, lineHeight: SMALL.line, "--first": `${SMALL.first}px` } as CSSProperties}>
        <div>
          {low ? <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", columnGap: SMALL.beside }}>{name}{first}</div> : first}
          <RestSaid first={low ? "" : (face.first ?? "")} rest={runOn(face.text, low)} lines={Infinity} was={face.was === undefined ? undefined : runOn(face.was.text, low)} size={SMALL.words} tips={false} names="after" />
        </div>
      </div>
      {face.pinned !== undefined && <span style={{ position: "absolute", left: -SMALL.frame, top: -SMALL.frame }}>{notches?.(face.pinned, 80, { form: "phone", w })}</span>}
    </div>
  );
}

/**
 * Where a card picked up stands: over Wren, as wide as her plate and its foot on it, the same place for every card of
 * every fight, clear of the foes (`foes`: how far left any of them or their next moves reach), of the plates and of the
 * blocks (as asked, 2026-12-23). One too tall for the page's height there is wider, as far as the foes, and one still too
 * tall says its name and the first thing it does on one line (`low`).
 */
export function pickedAt(l: Pick<FightLayout, "course" | "figures">, face: Said, foes: number): Rect & { readonly low: boolean } {
  const plate = l.figures.find((f) => f.id === HERO)!.plate;
  const foot = Math.min(l.course.y, ...l.figures.map((f) => f.plate.y)) - 4, most = Math.max(plate.w, foes - GAP - plate.x);
  const room = foot - PICKED_TOP, low = smallTall(face, most) > room;
  let w = plate.w;
  while (w < most && smallTall(face, w, low) > room) w = Math.min(most, w + 4);
  const h = Math.min(smallTall(face, w, low), room);
  return { x: plate.x, y: foot - h, w, h, low };
}
/** The room kept over it. */
export const PICKED_TOP = 4;
