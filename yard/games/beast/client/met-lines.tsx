// The line a thing or a room says of itself the first time a browser meets it (2026-12-23, asked for so: "one short line
// stands under the thing like a caption in a video when it is met for the FIRST time, and goes with the first card; never
// again in that browser, but in its tip"). It is for what no picture can say. A line stands from when it is first given
// until his next card, and this browser never says one of its key again. Where nothing is kept, a frame or a test, none is said.

import { useEffect, useRef } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Namespace } from "../../../packages/shell/src/game.ts";
import { storageKey } from "../../../packages/shell/src/game.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import type { KeyValueStore } from "../../../packages/shell/src/session/save.ts";
import type { CageThing } from "../mechanics/cage/words.ts";
import { stepSays } from "../mechanics/cage/words.ts";
import type { CageView } from "./shape.tsx";

export type MetLine = {
  /** What the browser remembers it by, one word. */
  readonly key: string;
  readonly text: string;
  /** The thing it stands under, by uid; null for the room's own. */
  readonly under: number | null;
  /** Said in every fight, whatever this browser has met: a fact of the fight and no lesson. */
  readonly always?: true;
};

const metKey = (ns: Namespace): string => storageKey(ns, "met");
/** Those said on this page, for a browser that refuses to keep them. */
const here = new Set<string>();

export function readMet(storage: KeyValueStore | null, ns: Namespace): ReadonlySet<string> {
  try {
    return new Set([...here, ...(storage?.getItem(metKey(ns)) ?? "").split(" ").filter((key) => key !== "")]);
  } catch {
    return new Set(here);
  }
}

function keepMet(storage: KeyValueStore | null, ns: Namespace, keys: readonly string[]): void {
  const all = readMet(storage, ns);
  for (const key of keys) here.add(key);
  try {
    storage?.setItem(metKey(ns), [...new Set([...all, ...keys])].join(" "));
  } catch {
    // Kept for this page only.
  }
}

/** The lines of the things in a fight that have one, by what each asks: the first loose one of a kind says it. The words are as asked for, 2026-12-23. */
const SAYS: Readonly<Record<string, string>> = {
  masked: "He burns open the last cell you shut.",
  director: "Block all of it, or she hits harder.",
};
export function metOf(things: readonly Pick<CageThing, "uid" | "inCage" | "plain" | "foe">[]): readonly MetLine[] {
  const asks = things.filter((x) => !x.inCage && x.plain !== true && x.foe !== undefined && x.foe.spent !== true);
  return Object.entries(SAYS).flatMap(([key, text]) => {
    const one = asks.find((x) => x.foe!.ask === key);
    return one === undefined ? [] : [{ key, text, under: one.uid }];
  });
}

/**
 * The room's bonus, said in every fight of a room that has one (as asked, 2026-12-23): what it asks and what it pays as the
 * fight starts, and that it is done once it is, which for most is as the fight is won (`paid`: the win has paid it). One
 * that is missed says nothing. Its words by its name are with what the cage pays (pay.tsx `payTip`).
 */
export function bonusOf(step: CageView["step"], paid: boolean): readonly MetLine[] {
  if (step === undefined || (step.now === "lost" && !paid)) return [];
  const done = paid || step.now === "kept" || step.now === "met";
  return [{ key: done ? "bonus-done" : "bonus", text: `Bonus: ${stepSays(paid ? { ...step, now: "met" } : step)}`, under: null, always: true }];
}

/** What tells one of his cards from the next: the turn, and the cards in his hand. */
export const cardsNow = (turn: number, hand: readonly { readonly uid: unknown }[]): string => `${turn}:${hand.map((c) => String(c.uid)).join()}`;

type Foot = { readonly x: number; readonly y: number };
/** The longest a line is in one row, and about how wide a letter is, in its letters' own size. */
const ROW = 34, LETTER = 0.47;
/** `cards`: what changes with each card he plays (`cardsNow`). `foot`: the middle of a line's lower edge, by what it stands under; null where that is not on the page. `room`: what it stays inside of, across. `waits`: a door is on its way, and nothing is said until it is told. */
export function MetLines(props: { readonly lines: readonly MetLine[]; readonly waits?: boolean; readonly cards: string; readonly foot: (under: number | null) => Foot | null; readonly room: { readonly x: number; readonly w: number }; readonly px: number }) {
  const store = useStore(), kept = store.deviceStore(), ns = store.game.ns;
  // The cards each line here came with; null for one that is met.
  const came = useRef(new Map<string, string | null>());
  const always = useRef(new Set<string>());
  const news = props.waits === true ? [] : props.lines.filter((l) => !came.current.has(l.key));
  if (news.length > 0) {
    const met = readMet(kept, ns);
    for (const l of news) came.current.set(l.key, l.always !== true && (kept === null || met.has(l.key)) ? null : props.cards);
    for (const l of news) if (l.always === true) always.current.add(l.key);
  }
  useEffect(() => {
    const gone = [...came.current].flatMap(([key, cards]) => (cards === null || cards === props.cards ? [] : [key]));
    if (gone.length === 0) return;
    for (const key of gone) came.current.set(key, null);
    const met = gone.filter((key) => !always.current.has(key));
    if (met.length > 0) keepMet(kept, ns, met);
  }, [props.cards, kept, ns]);
  const { px, room } = props;
  if (props.waits === true) return null;
  /** The lines laid so far, so that none lies on another: a room's bonus stands over the line of whoever is in it. */
  const laid: { readonly x: number; readonly half: number; readonly top: number }[] = [];
  return props.lines.map((l) => {
    const at = came.current.get(l.key) === props.cards ? props.foot(l.under) : null;
    if (at === null) return null;
    // Its own width, about, so that it never hangs off the picture; a long one has a row for each of its sentences.
    const rows = l.text.length * LETTER > Math.min((room.w * 0.9) / px, ROW) ? l.text.split(/(?<=\.) (?=[A-Z])/) : [l.text];
    const half = Math.min(room.w / 2, (Math.max(...rows.map((r) => r.length)) * px * LETTER) / 2 + px);
    const x = Math.min(room.x + room.w - half, Math.max(room.x + half, at.x));
    const y = Math.min(at.y, ...laid.filter((o) => Math.abs(o.x - x) < o.half + half).map((o) => o.top - 4));
    laid.push({ x, half, top: y - px * (rows.length * 1.25 + 0.32) });
    return (
      <p key={l.key} {...{ [ATTR.caption]: "" }} data-met-line={l.key} style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -100%)", margin: 0, padding: `${px * 0.16}px ${px * 0.6}px`, borderRadius: "var(--radius)", background: "var(--caption, var(--ink))", color: "var(--on-caption, var(--paper))", fontSize: px, lineHeight: 1.25, whiteSpace: "pre", textAlign: "center", pointerEvents: "none", zIndex: "var(--z-live)" }}>
        <span data-words="line">{rows.join("\n")}</span>
      </p>
    );
  });
}
