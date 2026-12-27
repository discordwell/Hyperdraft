// What a won fight leaves to choose from, where it is cards: her own entry lies open, and beside it, under one another,
// the entries that could be written into it. Pointed at, one has its place opened in hers, and stands over them all with
// what it is made better and what its words mean (place.tsx), as any of hers does; taken, the pen writes it there, and the
// leaf turns.

import type { ReactNode } from "react";
import { useLayoutEffect, useState } from "react";
import type { CardFaceView } from "../../../../packages/core/src/index.ts";
import type { ActionKey, CardFace } from "../../../../packages/shell/src/game.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { faceOf } from "../table.tsx";
import type { Owned } from "./deck.tsx";
import { EntryFace, INITIAL, LINE, TITLE, nameOf } from "./entry.tsx";
import type { Grows } from "./grown.ts";
import { asItIs } from "./grown.ts";
import { useGrows } from "./grows.ts";
import type { Laid } from "./hers.tsx";
import { Hers, MARGIN, linesOf } from "./hers.tsx";
import { INK } from "../inks.ts";
import { useTipOn } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { FRIEZE, onPhone, roomOf, unitOf } from "./page.tsx";
import { Place } from "./place.tsx";
import { Becomes } from "./said.tsx";
import { changed } from "./whole.tsx";

type Offered = CardFaceView & { readonly card: string };
/** All of it, px: where it begins, her lines, the line over the entries, how high one is, how large its words, its name in those, and its miniature are, and the line under them. */
type Look = { readonly top: number; readonly h: number; readonly side: number; readonly between: number; readonly hers: Laid; readonly k: number; readonly head: number; readonly each: number; readonly apart: number; readonly name: number; readonly e: number; readonly title: number; readonly mini: number; readonly foot: number };

/** How wide a letter of the words is, in their own size, the bold ones among them. */
const LETTER = 0.482;
/** The lines a text comes to where so many letters go into one: word by word, for a word that goes into the next line leaves its room empty (reckoned by its letters alone, one of four lines had been given three, and its last word lay under the next one's name: a player, 2026-12-27). */
export function linesAt(text: string, letters: number): number {
  let lines = 1, on = 0;
  for (const word of text.split(" ")) {
    if (on > 0 && on + 1 + word.length > letters) { lines++; on = word.length; } else on += (on > 0 ? 1 : 0) + word.length;
  }
  return lines;
}
/** The same of a name. */
const NAMED = 0.55;
/** The texts, and how many letters the longest of the names has. */
type Longest = { readonly texts: readonly string[]; readonly name: number };
/** The words of the longest as large as `most` and every name on one line, beside a miniature as wide as they leave, `minis` at the most and at the least; or else as large as they go in. */
function sizeFor(longest: Longest, w: number, h: number, name: number, most: number, minis: readonly [most: number, least: number]): { readonly e: number; readonly title: number; readonly mini: number } {
  // The initial and the spaces beside the words are as wide as this many of their sizes.
  const beside = (e: number, mini: number): number => w - mini - (INITIAL + 1.24) * e, named = (e: number, mini: number): number => beside(e, mini) / (longest.name * NAMED * e);
  const goes = (e: number, mini: number): boolean => (name + Math.max(...longest.texts.map((t) => linesAt(t, beside(e, mini) / (LETTER * e)))) * LINE) * e <= h;
  for (let mini = minis[0]; mini >= minis[1]; mini -= 4) if (goes(most, mini) && named(most, mini) >= TITLE) return { e: most, title: TITLE, mini };
  let e = most;
  while (e > most / 2 && !goes(e, minis[1])) e -= 0.25;
  return { e, title: Math.min(TITLE, named(e, minis[1])), mini: minis[1] };
}

/** `lines`: how many her entry comes to with one more in it. */
export function layTakes(box: Props["box"], n: number, longest: Longest, lines: number, grows: Grows = asItIs): Look {
  const room = roomOf(box);
  if (onPhone(box)) {
    const top = 4, h = room.h - top - 4, side = 12, between = 14, head = 34, foot = 44, apart = 4.6, name = 1.85, k = 0.46, pitch = 25.4, rows = Math.floor(h / pitch), colW = 212;
    const each = (h - head - foot - n * apart) / n, wide = room.w - 2 * side - MARGIN * k - colW - between;
    return { top, h, side, between, k, head, hers: { pitch, letters: 16, rows, fill: rows, cols: 1, colW, gap: 0 }, each, apart, foot, name, ...sizeFor(longest, wide, each, name, grows(17.5, true), [Math.min(104, (each - 6) * 1.5), 62]) };
  }
  const u = unitOf(box), top = (FRIEZE + 24) * u, h = room.h - top - 20 * u, side = 30 * u, head = 66 * u, foot = 56 * u, apart = 13 * u;
  // One column for as long as it can be read, and only a longer list takes a second.
  const least = Math.max(23.5 * u, 20.5), one = lines <= Math.floor(h / least), pitch = Math.max(least, Math.min((one ? 48 : 30) * u, h / Math.ceil(one ? lines : lines / 2))), rows = Math.floor(h / pitch + 0.01);
  const hers: Laid = { pitch, letters: Math.max(0.57 * pitch, Math.min(0.67 * pitch, one ? grows(18.5 * u, false) : 18.5 * u), 14), rows, fill: one ? rows : Math.ceil(lines / 2), cols: one ? 1 : 2, colW: one ? Math.max(340 * u, 8.75 * pitch) : 250 * u, gap: 14 * u }, name = 2.25, between = (one ? 84 : 44) * u;
  const each = Math.min(230 * u, (h - head - foot - n * apart) / n), wide = room.w - 2 * side - MARGIN * u - hers.cols * hers.colW - (hers.cols - 1) * hers.gap - between;
  return { top, h, side, between, k: u, head, hers, each, apart, foot, name, ...sizeFor(longest, wide, each, name, grows(28 * u, false), [Math.min(250 * u, (each - 10 * u) * 1.5), 130 * u]) };
}

export function Takes(props: { readonly box: Props["box"]; readonly deck: readonly Owned[]; readonly relics: readonly string[]; readonly cards: readonly { readonly of: Offered; readonly k: ActionKey | null }[]; /** The one she has just taken, while the page is held for the pen. */ readonly took: string | null; readonly none: ReactNode; readonly paid: ReactNode }) {
  const { box, deck, cards, took } = props, phone = onPhone(box), [aim, setAim] = useState<string | null>(null), [told, setTold] = useState<string | null>(null);
  const could = cards.find((c) => c.of.card === (took ?? told ?? aim)) ?? null, one = (id: string, on: boolean) => (was: string | null): string | null => (on ? id : was === id ? null : was), as = (of: Offered): Owned => ({ ...of, uid: -1 }) as unknown as Owned;
  const lines = Math.max(...cards.map((c) => linesOf(deck, as(c.of)).length));
  const look = layTakes(box, cards.length, { texts: cards.map((c) => c.of.text), name: Math.max(...cards.map((c) => nameOf(faceOf(c.of, 0)).length)) }, lines, useGrows()), u = unitOf(box), [near, setNear] = useState<CardFace | null>(null);
  return (<>
    {!phone && near !== null && took === null && (
      <div className="m-over" style={{ left: 20 * u, top: 2 * u }}>
        <Place face={near} n={1} relics={props.relics} next="better" size={{ w: roomOf(box).w - 40 * u, h: (FRIEZE - 4) * u }} form="over" u={u} zone="reward" />
      </div>
    )}
    <div onPointerLeave={() => setNear(null)} className="m-takes" data-taking={took === null ? undefined : ""} style={{ left: look.side, right: look.side, top: look.top, height: look.h, columnGap: look.between, ["--h" as string]: `${look.k}px`, ["--e" as string]: `${look.e}px`, ["--mini" as string]: `${look.mini}px`, ["--apart" as string]: `${look.apart}px`, ["--name" as string]: look.name, ["--title" as string]: look.title }}>
      <Hers deck={deck} could={could === null ? null : as(could.of)} writes={took !== null} laid={look.hers} h={look.h} k={look.k} narrow={phone} onNear={(f) => setNear(changed(f, props.relics))} says={phone && told !== null && took === null} />
      <div className="m-could" data-zone="reward">
        <header style={{ height: look.head }}><h1 className="m-rubric">Take a card</h1>{props.paid}</header>
        {cards.map((c, i) => <Could key={c.of.card} card={c.of} uid={1000 + i} k={c.k} look={look} relics={props.relics} phone={phone} on={could === c} onAim={(on) => { setAim(one(c.of.card, on)); if (on) setNear(changed(faceOf(c.of, 0), props.relics)); }} onTold={(on) => setTold(one(c.of.card, on))} />)}
        <div className="m-foot" style={{ height: look.foot }}>{props.none}</div>
      </div>
    </div>
  </>);
}

/** A finger is off it before its press is one: so long the place stays open for that, ms. */
const TAPS_MS = 120;

/** One that could be written in. What points at it opens its place, a finger as it comes down; its press takes it. */
function Could(props: { readonly card: Offered; readonly uid: number; readonly k: ActionKey | null; readonly look: Look; readonly relics: readonly string[]; readonly phone: boolean; readonly on: boolean; readonly onAim: (on: boolean) => void; readonly onTold: (on: boolean) => void }) {
  const { k, look, onAim, onTold, phone } = props, face = faceOf(props.card, props.uid), store = useStore();
  // On a desk the strip over them says it of the one pointed at, so only a right click opens it here.
  const tip = useTipOn({ title: (k === null ? undefined : store.nameOf(k)) ?? face.title, line: "", held: "", beside: { key: nameOf(face), node: <Becomes face={face} relics={props.relics} /> } }, face.text, { hovers: phone }), told = tip["aria-describedby"] !== undefined;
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

export const TAKES_CSS = `
.m-takes { position: absolute; display: flex; } .m-over { position: absolute; z-index: 2; }
.m-could { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.m-could > header { flex: none; display: flex; align-items: center; justify-content: flex-start; gap: calc(44 * var(--u)); padding-bottom: calc(6 * var(--u)); box-sizing: border-box; }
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
/* The name of a jar goes on two lines where there is no room for one. */
.m-could .m-paid { flex: 0 1 auto; min-width: 0; white-space: normal; line-height: 1.05; gap: calc(26 * var(--u)); } .m-could .m-paid > span { text-wrap: balance; gap: max(6px, calc(9 * var(--u))); } .m-could .m-paid > span:first-child { flex: none; } .m-could .m-foot .m-way { padding-left: calc(.62 * var(--e)); }
[data-form="phone"] .m-rubric { font-size: 24px; } [data-form="phone"] .m-could > header { padding: 0; gap: 14px; } [data-form="phone"] .m-could .m-paid [data-glyph="gold"] { width: 25px; height: 25px; }
`;
