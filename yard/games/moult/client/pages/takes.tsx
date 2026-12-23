// What a won fight leaves to choose from, where it is cards: her own entry lies open, and beside it, under one another,
// the entries that could be written into it. Pointed at, one has its place opened in hers; taken, the pen
// writes it there, and the leaf turns.

import type { ReactNode, RefObject } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { CardFaceView } from "../../../../packages/core/src/index.ts";
import type { ActionKey, CardFace } from "../../../../packages/shell/src/game.ts";
import { useForm } from "../../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { upgradesOf } from "../pack.tsx";
import { faceOf } from "../table.tsx";
import type { Owned } from "./deck.tsx";
import { EntryFace, INITIAL, Initial, LINE, TITLE, nameOf } from "./entry.tsx";
import { upgradeHint } from "./face.tsx";
import type { Laid } from "./hers.tsx";
import { Hers, MARGIN, linesOf } from "./hers.tsx";
import { INK } from "../inks.ts";
import { useTipOn } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { FRIEZE, onPhone, roomOf, unitOf } from "./page.tsx";

type Offered = CardFaceView & { readonly card: string };
/** All of it, px: where it begins, her lines, the line over the entries, how high one is, how large its words, its name in those, and its miniature are, and the line under them. */
type Look = { readonly top: number; readonly h: number; readonly side: number; readonly between: number; readonly hers: Laid; readonly k: number; readonly head: number; readonly each: number; readonly apart: number; readonly name: number; readonly e: number; readonly title: number; readonly mini: number; readonly foot: number };

/** How wide a letter of the words is, in their own size, with what a line loses at its end; the lines on a phone are longer, and lose less. */
const LETTER = 0.495, LONG = 0.49;
/** The same of a name. */
const NAMED = 0.55;
/** How many letters the longest of the texts and of the names has. */
type Longest = { readonly text: number; readonly name: number };
/** The words of the longest as large as `most` and every name on one line, beside a miniature as wide as they leave, `minis` at the most and at the least; or else as large as they go in. */
function sizeFor(longest: Longest, w: number, h: number, name: number, most: number, minis: readonly [most: number, least: number], letter = LETTER): { readonly e: number; readonly title: number; readonly mini: number } {
  // The initial and the spaces beside the words are as wide as this many of their sizes.
  const beside = (e: number, mini: number): number => w - mini - (INITIAL + 1.24) * e, named = (e: number, mini: number): number => beside(e, mini) / (longest.name * NAMED * e);
  const goes = (e: number, mini: number): boolean => (name + Math.ceil((longest.text * letter * e) / beside(e, mini)) * LINE) * e <= h;
  for (let mini = minis[0]; mini >= minis[1]; mini -= 4) if (goes(most, mini) && named(most, mini) >= TITLE) return { e: most, title: TITLE, mini };
  let e = most;
  while (e > most / 2 && !goes(e, minis[1])) e -= 0.25;
  return { e, title: Math.min(TITLE, named(e, minis[1])), mini: minis[1] };
}

/** `lines`: how many her entry comes to with one more in it. */
export function layTakes(box: Props["box"], n: number, longest: Longest, lines: number, strip: boolean): Look {
  const room = roomOf(box);
  if (onPhone(box)) {
    const top = 4, h = room.h - top - 4, side = 12, between = 16, head = 34, foot = 44, apart = 4.6, name = 1.85, k = 0.46, pitch = 25.4, rows = Math.floor(h / pitch), colW = 206;
    const each = (h - head - foot - n * apart) / n, wide = room.w - 2 * side - MARGIN * k - colW - between;
    return { top, h, side, between, k, head, hers: { pitch, rows, cols: 1, colW, gap: 0 }, each, apart, foot, name, ...sizeFor(longest, wide, each, name, 17.5, [Math.min(104, (each - 6) * 1.5), 66], LONG) };
  }
  const u = unitOf(box), top = (strip ? FRIEZE + 24 : 44) * u, h = room.h - top - 20 * u, side = 30 * u, head = 66 * u, foot = 56 * u, apart = 13 * u;
  const one = lines <= Math.floor(h / (48 * u)), name = one ? 2.25 : 1.85, between = (one ? 84 : 44) * u, pitch = one ? 48 * u : Math.max(27 * u, Math.min(44 * u, h / Math.ceil(lines / 2))), rows = Math.floor(h / pitch + 0.01);
  const hers: Laid = { pitch, rows, cols: one ? 1 : 2, colW: (one ? 420 : 324) * u, gap: 14 * u };
  const each = Math.min(230 * u, (h - head - foot - n * apart) / n), wide = room.w - 2 * side - MARGIN * u - hers.cols * hers.colW - (hers.cols - 1) * hers.gap - between;
  return { top, h, side, between, k: u, head, hers, each, apart, foot, name, ...sizeFor(longest, wide, each, name, (one ? 28 : 26.4) * u, [Math.min((one ? 250 : 200) * u, (each - 10 * u) * 1.5), 130 * u]) };
}

export function Takes(props: { readonly box: Props["box"]; readonly deck: readonly Owned[]; readonly cards: readonly { readonly of: Offered; readonly k: ActionKey | null }[]; /** The one she has just taken, while the page is held for the pen. */ readonly took: string | null; readonly strip: boolean; readonly none: ReactNode; readonly paid: ReactNode }) {
  const { box, deck, cards, took } = props, phone = onPhone(box), head = useRef<HTMLElement>(null), from = useRef<HTMLSpanElement>(null), [aim, setAim] = useState<string | null>(null), [told, setTold] = useState<string | null>(null);
  const could = cards.find((c) => c.of.card === (took ?? told ?? aim)) ?? null, one = (id: string, on: boolean) => (was: string | null): string | null => (on ? id : was === id ? null : was), as = (of: Offered): Owned => ({ ...of, uid: -1 }) as unknown as Owned;
  const lines = Math.max(...cards.map((c) => linesOf(deck, as(c.of)).length));
  const look = layTakes(box, cards.length, { text: Math.max(...cards.map((c) => c.of.text.length)), name: Math.max(...cards.map((c) => nameOf(faceOf(c.of, 0)).length)) }, lines, props.strip);
  return (
    <div className="m-takes" data-taking={took === null ? undefined : ""} style={{ left: look.side, right: look.side, top: look.top, height: look.h, columnGap: look.between, ["--h" as string]: `${look.k}px`, ["--e" as string]: `${look.e}px`, ["--mini" as string]: `${look.mini}px`, ["--apart" as string]: `${look.apart}px`, ["--name" as string]: look.name, ["--title" as string]: look.title }}>
      <Hers deck={deck} could={could === null ? null : as(could.of)} writes={took !== null} laid={look.hers} h={look.h} k={look.k} told={phone ? { now: told !== null && took === null, from } : null} />
      <div className="m-could" data-zone="reward">
        <header ref={head} style={{ height: look.head }}><h1 className="m-rubric">Take a card</h1>{props.paid}</header>
        {cards.map((c, i) => <Could key={c.of.card} card={c.of} uid={1000 + i} k={c.k} look={look} by={phone ? from : props.strip ? head : undefined} on={could === c} onAim={(on) => setAim(one(c.of.card, on))} onTold={(on) => { if (phone) setTold(one(c.of.card, on)); }} />)}
        <div className="m-foot" style={{ height: look.foot }}>{props.none}</div>
      </div>
    </div>
  );
}

/** A finger is off it before its press is one: so long the place stays open for that, ms. */
const TAPS_MS = 120;

/** One that could be written in. What points at it opens its place, a finger as it comes down; its press takes it. */
function Could(props: { readonly card: Offered; readonly uid: number; readonly k: ActionKey | null; readonly look: Look; /** What its meanings hang from, where that is not the entry, so that they lie on nobody's words: the head, and they are over the picture, or on a phone her own list. */ readonly by: RefObject<HTMLElement | null> | undefined; readonly on: boolean; readonly onAim: (on: boolean) => void; readonly onTold: (on: boolean) => void }) {
  const { k, look, onAim, onTold } = props, face = faceOf(props.card, props.uid), store = useStore(), form = useForm(), ups = upgradesOf(face) ?? [];
  const words = { title: (k === null ? undefined : store.nameOf(k)) ?? face.title, line: ups.length > 0 ? upgradeHint(form) : "", held: "", beside: form === "phone" ? { key: nameOf(face), node: <Becomes face={face} up={ups[0]} /> } : undefined };
  const tip = useTipOn(words, face.text, props.by === undefined ? {} : { anchor: () => props.by!.current! }), told = tip["aria-describedby"] !== undefined;
  useLayoutEffect(() => { onTold(told); }, [told]);
  return (
    <div data-tip-clear="others"
      className="m-one" data-on={props.on ? "" : undefined} onPointerEnter={() => onAim(true)} onPointerDown={() => onAim(true)} onPointerLeave={(e) => void (e.pointerType === "mouse" ? onAim(false) : setTimeout(() => onAim(false), TAPS_MS))}
      onFocus={(e) => { if (e.target.matches(":focus-visible")) onAim(true); }} onBlur={() => onAim(false)}
    >
      <ActionButton actionKey={k} className="m-card" tip={tip}><EntryFace face={face} h={look.each} e={look.e} k={Math.max(0.5, look.k)} /></ActionButton>
    </div>
  );
}

/** What a finger that holds one is told first: what it becomes, written as an entry, with its new words marked. */
const Becomes = (props: { readonly face: CardFace; readonly up: CardFace | undefined }): ReactNode => (
  <>
    <span className="m-becomes-head">{props.up === undefined ? "No further upgrade." : "Upgraded"}</span>
    {props.up !== undefined && (
      <span className="m-entry m-becomes" data-kind={props.up.kind} data-rarity={props.up.rarity}>
        <Initial cost={props.up.cost} />
        <b className="m-entry-name">{nameOf(props.up)}</b>
        <span className="m-entry-says" data-words="rules"><RulesText text={props.up.text} was={props.face.text} size={15} tips={false} /></span>
      </span>
    )}
  </>
);

export const TAKES_CSS = `
.m-takes { position: absolute; display: flex; }
.m-could { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.m-could > header { flex: none; display: flex; align-items: center; justify-content: space-between; gap: calc(28 * var(--u)); padding-bottom: calc(6 * var(--u)); box-sizing: border-box; }
/* A rubric: what is to be done here, in red. */
.m-page .m-rubric { font-size: calc(58 * var(--u)); color: ${INK.hornDark}; white-space: nowrap; } .m-page .m-rubric::first-letter { background: none; color: inherit; padding: 0; margin: 0; box-shadow: none; }
.m-one { flex: none; margin-bottom: var(--apart); }
.m-one > .m-card.m-card { width: 100%; font-weight: 500; translate: none; } .m-one > .m-card.m-card:disabled { cursor: default; }
.m-one > .m-card:focus-visible { outline: none; } .m-one:has(> .m-card:focus-visible) .m-slip path { stroke-width: 3; }
.m-one[data-on] { position: relative; z-index: 1; } .m-one[data-on] .m-slip { opacity: 1; }
.m-could .m-entry-name { white-space: nowrap; }
.m-could .m-entry-mini { width: var(--mini); height: calc(var(--mini) / 1.5); }
.m-could .m-foot { flex: none; align-items: center; justify-content: flex-start; min-height: 0; padding-left: calc(${INITIAL} * var(--e)); }
.m-could .m-way:not(.m-main) { white-space: nowrap; text-decoration: underline ${INK.horn} 3px; text-underline-offset: 6px; } .m-could .m-way:hover:not(:disabled):not(.m-main) { text-decoration-color: ${INK.iron}; }
.m-could .m-rubric { flex: none; }
/* The name of a jar goes on two lines where there is no room for one. Beside a deck of two columns the longest needs all there is. */
.m-takes:has(.m-ruled + .m-ruled) .m-could > header { gap: calc(8 * var(--u)); } .m-takes:has(.m-ruled + .m-ruled) .m-could .m-paid { gap: calc(8 * var(--u)); } .m-takes:has(.m-ruled + .m-ruled) .m-rubric { font-size: calc(54 * var(--u)); }
.m-could .m-paid { flex: 0 1 auto; min-width: 0; white-space: normal; line-height: 1.05; gap: calc(26 * var(--u)); } .m-could .m-paid > span { text-wrap: balance; gap: max(6px, calc(9 * var(--u))); } .m-could .m-paid > span:first-child { flex: none; } .m-could .m-foot .m-way { padding-left: calc(.62 * var(--e)); }
/* On a phone what is said of one lies on her list, under the line it would have there, no wider and no longer than that leaves. Its name stands on the page twice already. */
.tip:has(.m-becomes-head) { width: 254px !important; max-height: calc(100% - 66px) !important; }
.tip:has(.m-becomes-head) > .display, .tip:has(.m-becomes-head) > [data-tip-head] > .display { position: absolute; width: 1px !important; height: 1px; overflow: hidden; clip-path: inset(50%); }
.tip:has(.m-becomes-head) > [data-tip-head] { position: relative !important; margin-bottom: -44px !important; background: none !important; }
.tip:has(.m-becomes-head) :is([data-tip-wiki], [data-tip-close]) { margin-top: 2px !important; }
.tip:has(.m-becomes-head) [data-tip-terms] { display: none !important; }
.m-becomes-head { display: flex; align-items: center; min-height: 48px; max-width: 120px; line-height: 1.1; font-size: 15px; font-style: italic; }
.m-becomes { --e: 15px; --name: 1.85; margin: 4px 0 8px; } .m-becomes .m-entry-name { height: auto; min-height: calc(var(--name) * var(--e)); }
[data-form="phone"] .m-rubric { font-size: 24px; } [data-form="phone"] .m-could > header { padding: 0; gap: 14px; } [data-form="phone"] .m-could .m-paid [data-glyph="gold"] { width: 25px; height: 25px; }
`;
