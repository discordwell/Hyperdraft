// A card of the hand on a phone. At rest it is its picture, its numbers and its name, which ten cards side by side have
// room for; its whole rule is on the large card a tap brings (held.tsx).

import type { PointerEvent } from "react";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { cardLabel } from "../../../../packages/core/src/index.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import type { Says } from "../../../../packages/shell/src/page.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { UiButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { swallowReleaseClick } from "../../../../packages/shell/src/ui/click.ts";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import type { HandSlot } from "../../../../packages/shell/src/ui/hand.ts";
import { whenHeld } from "../../../../packages/shell/src/ui/hold.ts";
import { useTextFactor } from "../../../../packages/shell/src/ui/text-px.ts";
import { tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Lock } from "../locks.tsx";
import { Marked } from "../marked.tsx";
import type { Took } from "../turn-end.ts";
import type { HandCard } from "../table.tsx";
import { faceOf } from "../table.tsx";
import { marksOf } from "./marks.ts";

const faces = new WeakMap<HandCard, CardFace>();
/** The card's face with none of the frame's own marks on it: what stands on it at rest is drawn here. */
export function restFace(card: HandCard): CardFace {
  let face = faces.get(card);
  if (face === undefined) faces.set(card, (face = Object.assign(faceOf(card), { glyph: null })));
  return face;
}

/** How narrow a name may be pressed before its letters are too thin to read: past that its words are broken. */
const NARROWEST = 0.76;

const VOWEL = /[aeiouy]/i;
/** Two letters a syllable opens with, and two that close one: no line ends between them. */
const OPENS = /^([bcdfgkpt][lr]|s[chklmnptw]|[cpstw]h|tw)$/i, CLOSES = /^(ng|ck|gh)$/i;

/** Words made of two that the rule under this would break elsewhere. */
const MADE_OF: Readonly<Record<string, number>> = { Groundswell: 6, Shellback: 5, Breakers: 5, Breakwater: 5, Tinderbox: 6, Lightkeeper: 5, Soundings: 5, Mooring: 4 };

/** A word broken once, as near its middle as it is said in two: Search-light, Tinder-box. */
export function halved(word: string): string {
  const made = MADE_OF[word.replace("+", "")];
  if (made !== undefined) return `${word.slice(0, made)}\u00ad${word.slice(made)}`;
  let best = 0, off = Infinity;
  for (let i = 3; i <= word.length - 3; i++) {
    const [a, b, c] = [word[i - 1]!, word[i]!, word[i + 1]!];
    if (VOWEL.test(b) || OPENS.test(a + b) || CLOSES.test(a + b)) continue;
    const open = VOWEL.test(a);
    if (open && !VOWEL.test(c) && !OPENS.test(b + c)) continue;
    const away = Math.abs(i - word.length / 2) + (open ? 1 : 0);
    if (away < off) [best, off] = [i, away];
  }
  return best === 0 ? word : `${word.slice(0, best)}\u00ad${word.slice(best)}`;
}

/** A name of three words or more on two lines, broken where the longer of them is shortest: Fan the / Wick. */
export function onTwo(words: readonly string[]): string {
  const at = (i: number) => [words.slice(0, i).join("\u00a0"), words.slice(i).join("\u00a0")] as const;
  const longer = (i: number) => Math.max(...at(i).map((line) => line.length));
  return at(words.reduce((best, _, i) => (i > 0 && longer(i) < longer(best) ? i : best), 1)).join(" ");
}

export function Rest({ card, width, live, one }: { readonly card: HandCard; readonly width: number; readonly live: boolean; /** Played, it leaves 1 energy. */ readonly one?: boolean | undefined }) {
  const fx = useStore().fx;
  const flying = () => fx.flying(card.uid);
  const hidden = useSyncExternalStore(fx.subscribe, flying, flying);
  const title = cardLabel(card), words = title.split(" ");
  const name = useRef<HTMLSpanElement>(null), larger = useTextFactor();
  const room = width - 8, set = `${title} ${room}`;
  const marks = marksOf(card.text, one), said = marks.map((m) => m.n).join();
  // Two numbers one over the other leave the name two lines, or they would stand under the cost.
  const stacked = width < 66 && marks.length > 1;
  const [thin, setThin] = useState({ set: "", broken: false });
  const broken = thin.set === set && thin.broken;
  // Broken, it took more lines than stand here (Strike a Mat-ch): it stays whole, however narrow.
  const whole = stacked && words.length > 1 || thin.set === set && !thin.broken;
  useLayoutEffect(() => {
    const el = name.current;
    if (el === null) return;
    el.style.transform = el.style.fontSize = "";
    const press = room / el.scrollWidth;
    if (press < NARROWEST && !broken && !whole) setThin({ set, broken: true });
    else if (broken && el.scrollHeight > el.clientHeight + 2) setThin({ set, broken: false });
    else if (press < 1) el.style.transform = `scaleX(${press})`;
    else if (larger > 1) {
      // For a player who has the text larger, as much larger as its longest line has room for: no line breaks elsewhere.
      const words = document.createRange(), all = el.getBoundingClientRect().width / el.offsetWidth;
      words.selectNodeContents(el);
      const grow = Math.min(larger, (room - 2) / (Math.max(1, ...[...words.getClientRects()].map((r) => r.width)) / all));
      if (grow > 1) el.style.fontSize = `${parseFloat(getComputedStyle(el).fontSize) * grow}px`;
    }
  }, [set, room, broken, whole, larger]);
  const numbers = useRef<HTMLSpanElement>(null);
  // A number is pressed narrower until all of it is in sight: 10×23 cut by the next card would read 10×2.
  useLayoutEffect(() => {
    for (const el of numbers.current?.querySelectorAll<HTMLElement>("[data-mark]") ?? []) el.style.transform = el.offsetWidth > room + 2 ? `scaleX(${(room + 2) / el.offsetWidth})` : "";
  }, [said, room]);
  return (
    <span aria-hidden="true" className="ph-rest" data-spine-marks="" style={{ width, visibility: hidden ? "hidden" : "visible" }}>
      {card.cost !== null && <span className="ph-cost display" data-live={live ? "" : undefined}>{card.cost}</span>}
      <span className="ph-art">
        <Art artKey={`card/${card.card}`} w={96} h={64} />
      </span>
      <span ref={numbers} className="ph-marks display">
        {marks.length === 0 ? (
          <Glyph name={card.type === "habit" ? "habit" : card.type === "junk" ? "junk" : "later"} size={16} />
        ) : (
          marks.slice(0, width < 66 ? 2 : 3).map((m) => (
            <span key={m.glyph} data-mark={m.glyph} style={m.n.length > 4 ? { fontSize: 13, letterSpacing: "-0.03em" } : undefined}>
              <Glyph name={m.glyph} size={13} />
              {m.n}
            </span>
          ))
        )}
      </span>
      <span ref={name} data-spine-name="" className="display ph-name" data-wide={width >= 78 ? "" : undefined}>
        {broken ? words.map(halved).join(" ") : words.length > 2 ? onTwo(words) : title}
      </span>
    </span>
  );
}

/** How long a finger stands on a card before that is lifted under it, in ms, and how far it may stray meanwhile, in window px. */
const HELD_MS = 300, STRAY = 6;

/** Lifts the card a finger is held on while it is still down, and it stays up as it is let go; before that the finger drags or taps. */
function liftsHeld(e: PointerEvent, lift: () => void): void {
  const { pointerId: id, clientX: x, clientY: y } = e, all = { capture: true } as const;
  let held = false;
  const callOff = whenHeld(e.timeStamp, HELD_MS, () => { held = true; lift(); });
  const move = (m: globalThis.PointerEvent): void => { if (m.pointerId === id && !held && Math.hypot(m.clientX - x, m.clientY - y) >= STRAY) stop(); };
  const up = (u: globalThis.PointerEvent): void => { if (u.pointerId !== id) return; if (held) swallowReleaseClick(); stop(); };
  const stop = (): void => {
    callOff();
    window.removeEventListener("pointermove", move, all);
    window.removeEventListener("pointerup", up, all);
    window.removeEventListener("pointercancel", stop, all);
  };
  window.addEventListener("pointermove", move, all);
  window.addEventListener("pointerup", up, all);
  window.addEventListener("pointercancel", stop, all);
}

export function HandCardButton(props: {
  readonly card: HandCard;
  readonly slot: HandSlot;
  readonly z: number;
  readonly lifted: boolean;
  /** It can be played or chosen now. */
  readonly live: boolean;
  /** Played now, it leaves 1 energy. */
  readonly one: boolean;
  /** It lies low in the water: it can't be paid for, or played for another reason. */
  readonly low: boolean;
  readonly says: Says | null;
  /** The Verger's lock on it (locks.tsx). */
  readonly lock: number | "sprung" | null;
  /** The sign of who takes it as the turn ends (marked.tsx). */
  readonly taken: Took["by"] | null;
  readonly onPick: () => void;
  readonly onDrag: ((e: PointerEvent<HTMLDivElement>) => void) | undefined;
}) {
  const { card, slot: r } = props;
  // However long it is held, the face opens no words of its own: the card is lifted, and the large one says them all. It
  // was only as the finger let go: a second's hold showed nothing (filmed 2026-12-23).
  return (
    <div className="ph-slot" data-uid={card.uid} data-cant={props.low ? "true" : undefined} onPointerDown={(e) => { tips.touchCancel(e); if (e.pointerType === "touch" && !props.lifted) liftsHeld(e, props.onPick); }} data-tip-through="" data-flies="" data-lifted={props.lifted ? "" : undefined} style={{ left: r.x, top: r.y, width: r.w, height: r.h, zIndex: props.z }}>
      <UiButton control="aim" label={card.name} selected={props.lifted} onClick={props.onPick} attrs={{ "data-fan": "hand" }} style={{ position: "absolute", inset: 0, padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0 }}>
        <Card face={restFace(card)} w={r.w} h={r.h} zone="hand" playable={props.live} kindWord={false} selected={props.lifted} spine says={props.says} onPointerDown={props.onDrag} />
      </UiButton>
      <Rest card={card} width={r.inSight} live={props.live} one={props.one} />
      <Lock on={props.lock} size={30} seen={r.inSight} />
      <Marked by={props.taken} size={19} seen={r.inSight} />
    </div>
  );
}
