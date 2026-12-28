// What she pays with: the sources laid, each a token over the shell cup her mana stands in, and how mana comes into it. A
// source goes from where its card was let go to its place there, and a drop of its colour falls from it into the cup; as
// her turn comes round every one of them lets a drop fall; and what a card gives comes from where that was let go. The
// number counts each drop as it is in. What is paid is gone from it at once. After the sources stand as many empty places as
// she may still lay this turn.

import type { CSSProperties, ReactNode } from "react";
import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { andList } from "../../../packages/core/src/index.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { Point, Rect } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { numberWord } from "../mechanics/fall/words.ts";
import { COLOUR_WORD } from "../mechanics/types.ts";
import { eitherOf } from "../skin/marks.ts";
import { cup } from "../skin/ui.ts";
import type { Laying } from "./board/live.ts";
import { live } from "./board/live.ts";
import { CHIP, Count } from "./count.tsx";
import { landed, nudge, swim } from "./offered.tsx";
import type { Colour, FallView, GlyphName } from "./shape.tsx";
import { SPARED, THING, VALUE, ZONE } from "./shape.tsx";
import { StoneToken } from "./stones.tsx";
import { TERM } from "./table.tsx";

const COLOURS: readonly Colour[] = ["glow", "drift", "heat"];

const word = (c: string): string => `${c[0]!.toUpperCase()}${c.slice(1)}`;

/** The pool as a play leaves it. */
type Left = Pick<FallView, "manaNow" | "mana" | "sources" | "lays" | "blind" | "dry" | "foodMana">;

/** The mana's words: all she may spend now, and what each colour holds. */
export function manaLine(fall: Pick<Left, "manaNow" | "mana" | "foodMana">): string {
  const each = [...COLOURS.filter((c) => fall.mana[c] > 0).map((c) => `${fall.mana[c]} ${COLOUR_WORD[c]}`), ...(fall.mana.any > 0 ? [`${fall.mana.any} of any colour`] : [])];
  const either = fall.manaNow - COLOURS.reduce((n, c) => n + fall.mana[c], fall.mana.any);
  if (either > 0) each.push(`${either} from a source of two colours, of either`);
  // No "seam" (the module's word for a two-colour source, which no player is told; the first-timer's reading).
  // A player met 20 of any colour as Carmine's fight began, and never learned from where (P39, 2026-12-28).
  const { foodMana: f } = fall;
  return `${each.length === 0 ? "No mana to spend now." : `To spend now: ${andList(each)}.`}${f === null ? "" : ` ${f.by} turned ${f.n} food into mana as this turn started.`}`;
}

/** Her sources of two colours with a mana still to give, by their pair: each pays for either, as a price takes it. */
function eithers(f: Pick<Left, "sources">): ReadonlyMap<GlyphName, number> {
  const all = f.sources.filter((s) => !s.rested && s.colours.length === 2).map((s) => eitherOf(s.colours));
  return new Map([...new Set(all)].map((g) => [g, all.filter((x) => x === g).length]));
}

/** The mana of one kind in the cup: `each` a bead, its number there for who does not see them; else one bead and the number, the bead smaller and closer where four kinds must lie in the cup (`tight`). `goes`: how many of them the play in the hand spends, faint while it is held. */
function Beads(props: { readonly glyph: GlyphName; readonly n: number; readonly goes: number; readonly each: boolean; readonly tight?: boolean; readonly title: string; readonly line: string; readonly field?: string; readonly thing?: string; readonly size: number; readonly quiet: boolean }) {
  const { glyph, n, each, title, line, size, quiet } = props;
  const style: CSSProperties = { color: "var(--paper)", minWidth: 0, minHeight: 0, flex: "none", gap: 2 };
  const thing = props.thing === undefined ? {} : { thing: props.thing };
  if (!each && (props.tight === true || glyph === "any-colour")) {
    return (
      <Count n={null} title={title} said={`${title} ${n}`} line={line} {...thing} size={size} quiet={quiet} style={{ ...style, gap: 1 }}>
        <Glyph name={glyph} size={props.tight === true ? Math.round(size * 0.75) : size} />
        <span data-value-of={props.field}>{n}</span>
      </Count>
    );
  }
  if (!each) return <Count glyph={glyph} n={n} title={title} line={line} {...(props.field === undefined ? {} : { field: props.field })} {...thing} size={size} quiet={quiet} style={style} />;
  return (
    <Count n={null} title={title} said={`${title} ${n}`} line={line} {...thing} size={size} quiet={quiet} style={{ ...style, gap: 3, ...(quiet ? { display: "contents" } : {}) }}>
      {Array.from({ length: n }, (_, i) => <span key={i} data-goes={i >= n - props.goes ? "" : undefined} style={{ display: "grid", opacity: i >= n - props.goes ? 0.3 : 1 }}><Glyph name={glyph} size={size} /></span>)}
      <span className="sr-only" data-value-of={props.field}>{n}</span>
    </Count>
  );
}

/** The skin's shell cup (skin/ui.ts `cup`), the mana's ground (L61). */
const CUP_SVG = cup();
/**
 * The mana as the packet draws it (L61; packet-lime-mat.md sections 3 and 5, the table's "Mana" row): lit beads in a
 * shell's cup, all she may spend now as the big number in it, and under that a bead for each, in its colour, a pearl for mana
 * of any; past a few, one of a colour with its count. Of one kind alone it is that bead and the number, as a card's cost is.
 * A count at each colour beside the sum of them was read as three things to pay with (two first looks, 2026-12-23). With a
 * play in the hand the number says what it leaves, and the beads it spends are faint (a stranger, 2026-12-23, saw too late
 * that a card had taken all the Glow).
 */
function ManaCup(props: { readonly fall: FallView; readonly then: Left | null; readonly w: number; readonly h: number; readonly quiet: boolean }) {
  const { fall } = props;
  const pool = COLOURS.filter((c) => fall.mana[c] > 0);
  const then = props.then === null || props.then.manaNow === fall.manaNow ? null : props.then.manaNow;
  const goes = (c: Colour | "any"): number => (props.then === null ? 0 : Math.max(0, fall.mana[c] - props.then.mana[c]));
  const either = eithers(fall), left = props.then === null ? either : eithers(props.then);
  const kinds = pool.length + either.size + (fall.mana.any > 0 ? 1 : 0);
  const only = kinds > 1 ? null : (pool[0] ?? [...either.keys()][0] ?? (fall.mana.any > 0 ? "any-colour" : "generic"));
  const few = fall.manaNow <= (props.quiet ? 4 : 6);
  const beads = only !== null ? 1 : few ? fall.manaNow : kinds;
  // The disc of the one kind there is, what she has, and what a play leaves of it, in the cup's width: "20 → 15" ran into itself there (2026-12-24).
  const row = (only === null ? 0 : 1) + 0.64 * (then === null ? String(fall.manaNow).length : 0.8 * String(fall.manaNow).length + 1.6 + String(then).length);
  // On a phone all of it stands in one row, as large as the cup is wide: the beads three quarters of the number, a count at each past a few.
  const wide = 0.75 * (beads + (only === null && !few ? 0.7 * kinds : 0)) + 0.64 * String(fall.manaNow).length + (then === null ? 0 : 1.4 + 0.64 * String(then).length);
  const big = props.quiet ? Math.max(PHONE.text, Math.floor(Math.min(props.h * 0.68, 20, (props.w * 0.84 - 2 * beads) / wide))) : Math.round(Math.min(Math.min(props.h * (only === null ? 0.36 : 0.44), only === null ? 30 : 36) * (then === null ? 1 : 0.8), (props.w * 0.8 - 6) / row));
  const tight = !props.quiet && kinds > 3;
  const bead = props.quiet ? Math.round(big * 0.75) : Math.max(PHONE.text, Math.round(props.h * 0.2));
  const kindsIn = only !== null ? null : (
    <>
      {pool.map((c) => <Beads key={c} glyph={c} n={fall.mana[c]} goes={goes(c)} each={few} tight={tight} title={word(c)} line={`${word(c)} mana in the pool.`} field={VALUE.mana(c)} thing={THING.term(c)} size={bead} quiet={props.quiet} />)}
      {[...either].map(([g, n]) => <Beads key={g} glyph={g} n={n} goes={n - (left.get(g) ?? 0)} each={few} tight={tight} title={g.split("-").map(word).join(" or ")} line="Mana of a source of two colours. It pays for one of them." size={bead} quiet={props.quiet} />)}
      {fall.mana.any > 0 && <Beads glyph="any-colour" n={fall.mana.any} goes={goes("any")} each={few} tight={tight} title="Any colour" line="Mana of any colour in the pool." size={bead} quiet={props.quiet} />}
    </>
  );
  return (
    <div data-region="mana" style={{ position: "relative", width: props.w, height: props.h, flex: "none" }}>
      <svg aria-hidden="true" viewBox="-76 -54 152 108" preserveAspectRatio="none" width={props.w} height={props.h} style={{ position: "absolute", inset: 0 }} dangerouslySetInnerHTML={{ __html: CUP_SVG }} />
      <span className="row" style={{ position: "absolute", left: "8%", right: "8%", ...(only === null && !props.quiet ? { top: "21%" } : { top: "14%", bottom: "8%" }), justifyContent: "center", alignItems: "center", gap: props.quiet ? 2 : 3, flexWrap: "nowrap", fontSize: big, lineHeight: 1, color: "var(--game-glow)" }}>
        {only !== null && (
          <span aria-hidden="true" style={{ display: "grid", placeItems: "center", flex: "none", color: "var(--paper)" }}>
            <Glyph name={only} size={big} />
            {pool[0] !== undefined && <span className="sr-only" data-value-of={VALUE.mana(pool[0])}>{fall.mana[pool[0]]}</span>}
          </span>
        )}
        {props.quiet && kindsIn}
        <Count n={fall.manaNow} title="Mana" line={manaLine(fall)} field={VALUE.manaNow} thing={THING.term(TERM.mana)} size={big} quiet={props.quiet} style={{ minWidth: 0, minHeight: 0, flex: "none", ...(then === null ? {} : { color: "var(--paper)", fontSize: props.quiet ? big : Math.round(big * 0.8) }) }} />
        {then !== null && <span className="display" data-mana-then={then} style={{ whiteSpace: "nowrap", marginLeft: ".08em", wordSpacing: "-.1em" }}>→ {then}</span>}
      </span>
      {!props.quiet && kindsIn !== null && <div style={{ position: "absolute", display: "flex", left: "4%", right: "4%", top: "57%", gap: few || kinds > 3 ? 3 : 6, justifyContent: "center", alignItems: "center", lineHeight: 1 }}>{kindsIn}</div>}
    </div>
  );
}

/** What that sign says. */
const nextLine = (all: number | null, more: number): string =>
  all !== null ? `Your sources give nothing in your next turn. It starts with ${all} mana.` : more === 0 ? "" : `Your next turn starts with ${more} more mana, of any colour.`;

/**
 * The mana that comes with her next turn, on the cup's edge: dashed, as what is still to come, with the sign of a round. `all`: all she starts it with, where
 * her sources skip it (King Tide), before she lets the card go. On any other turn `more`: what comes beside what her sources give (Harpoon Head, Oil Flask,
 * what is kept over).
 */
function NextMana(props: { readonly all: number | null; readonly more: number; readonly size: number; readonly quiet: boolean }) {
  const { all, more, size } = props;
  const tip = useTip({ title: "Next turn", line: nextLine(all, more) });
  if (all === null && more === 0) return null;
  const n = all ?? more;
  return (
    <span data-mana-next={n} {...(props.quiet ? { "aria-hidden": true } : tip)} className="display" style={{ position: "absolute", ...(props.quiet ? { left: -6, top: -Math.round(size * 0.7), pointerEvents: "none" } : { right: "calc(100% - 8px)", top: 2 }), display: "inline-flex", alignItems: "center", gap: 3, height: Math.round(size * 1.42), padding: `0 ${Math.round(size * 0.42)}px`, boxSizing: "border-box", borderRadius: size, border: "2px dashed var(--paper)", background: "var(--ink)", color: "var(--paper)", fontSize: size, fontWeight: 850, lineHeight: 1, whiteSpace: "nowrap", zIndex: 2 }}>
      <Glyph name="round" size={Math.round(size * 0.92)} />{all === null ? "+" : ""}{n}
    </span>
  );
}

export type Laid = { readonly tokens: readonly Rect[]; readonly cupH: number };
/** How the sources' tokens lie over the mana's cup: their places in `rect`, and the cup's height. */
export function sourcesAt(rect: Rect, n: number, size: number, phone: boolean): Laid {
  // On a phone they stand in one row, one over another past what it holds, so none lies on the water over it.
  const perRow = phone ? Math.max(1, n) : Math.max(1, Math.floor((rect.w + 3) / (size + 3)));
  const rows = Math.ceil(n / perRow);
  const step = size + (phone && n > 1 ? Math.min(3, (rect.w - n * size) / (n - 1)) : 3);
  const cupH = Math.max(phone ? 28 : 36, Math.min(Math.round(rect.w * 0.6), rect.h - rows * (size + 3) - 4));
  const top = rect.y + rect.h - cupH - 4 - rows * (size + 3) + 3;
  return { cupH, tokens: Array.from({ length: n }, (_, i): Rect => {
    const row = Math.floor(i / perRow);
    const wide = step * (Math.min(perRow, n - row * perRow) - 1) + size;
    return { x: rect.x + (rect.w - wide) / 2 + (i % perRow) * step, y: top + row * (size + 3), w: size, h: size };
  }) };
}

/**
 * How many sources a turn takes, and what is left of this one's: the words of an empty place over the cup and of a source in
 * the hand that finds none (asked for by the lead, 2026-12-23: a stranger did not see that a turn takes one).
 */
export function laysLine(fall: Pick<FallView, "lays" | "laysEach">): string {
  const { first, later } = fall.laysEach;
  const many = `${numberWord(later)} ${later === 1 ? "source" : "sources"} a turn, ${numberWord(first)} on your first.`;
  return `${many[0]!.toUpperCase()}${many.slice(1)} ${fall.lays === 0 ? "You have laid this turn's." : `You may lay ${numberWord(fall.lays)} now.`}`;
}

/** A source's name, as a player says it (the cold read read "Source drift"). */
export const sourceName = (colours: readonly Colour[]): string => `${colours.map((c) => COLOUR_WORD[c]).join(" or ")} source`;

/**
 * The sources laid, each a round token of its colours (a rested one dim), over the mana's cup. On a phone the sources
 * and the mana are one anchor of words a finger finds (LN4011: each token and each count was under a tap), its line
 * saying each source and the pool; on a desk each part has its own.
 */
export function Sources(props: {
  readonly fall: FallView;
  readonly rect: Rect;
  readonly size: number;
  readonly laid: Laid;
  /** Places kept after the sources, for those she may still lay: as many as are open now, or will be once what plays is told. */
  readonly room: number;
  /** What is left to spend after the play she holds. */
  readonly then: Left | null;
  /** The mana that waits for her next turn beside what they give, as the turn stands planned with what she holds. */
  readonly next: number;
  /** Whether a step is being told, her turn, and by how much every time here is multiplied (offered.tsx `paceOf`). */
  readonly telling: boolean;
  readonly turn: number;
  readonly pace: number;
}) {
  const { rect, size, pace } = props;
  const phone = useForm() === "phone";
  const { tokens, cupH } = props.laid;
  const cupW = phone ? rect.w - 8 : Math.min(rect.w, Math.round(cupH * 1.75));
  const cupX = (rect.w - cupW) / 2;
  const { fall, beads, over } = usePour(props);
  const stones = fall.stones.colours ?? [];
  // King Tide: none of them gives anything this turn, or none will in the next with the card in her hand played.
  const dryNext = (props.then ?? fall).dry.next;
  const allNext = dryNext === null ? null : Math.max(dryNext, props.next);
  const tip = useTip({ title: "Sources and mana", line: [manaLine(fall), nextLine(allNext, props.next), fall.lays === 0 ? "You have laid this turn's sources." : `You may lay ${numberWord(fall.lays)} more ${fall.lays === 1 ? "source" : "sources"} this turn.`].filter((x) => x !== "").join(" ") }, { page: THING.term(TERM.source) });
  // The source she holds is seen in the place it would take; one that a card lays beside the turn's own takes none.
  const coming = props.then === null || props.then.lays >= fall.lays ? [] : props.then.sources.filter((s) => !fall.sources.some((x) => x.card === s.card)).map((s) => s.colours);
  // Against one that blinds her (rules 9: The Flasher), what gives nothing this turn, and what gives nothing in the next with the card in her hand played.
  const dark = fall.blind?.now ?? [];
  const soon = (props.then ?? fall).blind?.next ?? [];
  const dry = fall.dry.now ? "dark" : dryNext !== null ? "soon" : null;
  const lit = (colours: readonly Colour[]): Lit => (dry ?? (colours.length > 2 ? "lit" : colours.every((c) => dark.includes(c)) ? "dark" : colours.every((c) => soon.includes(c)) ? "soon" : "lit"));
  const cell = (r: Rect): CSSProperties => ({ ...at({ ...r, x: r.x - rect.x, y: r.y - rect.y }), ...(pace === 0 ? {} : { transition: `left ${120 * pace}ms ease-out, top ${120 * pace}ms ease-out` }) });
  const cupEl = useRef<HTMLDivElement>(null);
  const newest = useRef<HTMLDivElement>(null);
  const last = fall.sources.at(-1)?.card ?? null;
  const was = useRef({ last, n: fall.sources.length });
  useLayoutEffect(() => {
    if (fall.sources.length > was.current.n && last !== was.current.last && props.telling) nudge(newest.current, pace);
    was.current = { last, n: fall.sources.length };
  }, [last, fall.sources.length]);
  const cupAt: Rect = { x: rect.x + cupX, y: rect.y + rect.h - cupH, w: cupW, h: cupH };
  return (
    <>
      <div {...(phone ? tip : {})} {...SPARED} data-zone={ZONE.sources} style={at(rect)}>
        {fall.sources.map((s, i) => <div key={s.card} ref={s.card === last ? newest : null} style={cell(tokens[i]!)}><Lid lit={lit(s.colours)} size={size}><SourceToken card={s.card} colours={s.colours} rested={s.rested} lit={lit(s.colours)} dry={dry !== null} size={size} quiet={phone} /></Lid></div>)}
        {stones.map((c, i) => <div key={`stone-${i}`} style={cell(tokens[fall.sources.length + props.room + i]!)}><Lid lit={lit([c])} size={size}><StoneToken nth={i} colour={c} size={size} quiet={phone} /></Lid></div>)}
        {Array.from({ length: fall.lays }, (_, i) => <div key={`open-${fall.sources.length + i}`} style={cell(tokens[fall.sources.length + i]!)}><Socket line={laysLine(fall)} holds={coming[i] ?? null} size={size} quiet={phone} pace={props.telling ? pace : 0} /></div>)}
        <div ref={cupEl} style={{ position: "absolute", left: cupX, bottom: 0 }}>
          <ManaCup fall={fall} then={props.then} w={cupW} h={cupH} quiet={phone} />
          <NextMana all={allNext} more={props.next} size={phone ? PHONE.text : 17} quiet={phone} />
        </div>
      </div>
      <OnItsWay {...props} />
      {beads.map((b) => (
        <Falls key={b.id} bead={b} cup={cupAt} pace={pace} onIn={() => {
          answers(cupEl.current, b.colour, pace);
          // One of several is a little higher than the one before it.
          landed("drips", Math.round(b.after / MS.apart));
          over(b.id);
        }} />
      ))}
    </>
  );
}

/** Whether what gives a colour gives it: "dark", she is blinded to it now; "soon", she will be, as things stand. */
type Lit = "lit" | "soon" | "dark";
/** A source or a stone that is dark, or will be: struck through with the pale stripes of all that is about to be lost, then black, with a lid shut over it. */
function Lid(props: { readonly lit: Lit; readonly size: number; readonly children: ReactNode }) {
  const { lit, size } = props;
  return (
    <span data-lit={lit === "lit" ? undefined : lit} style={{ position: "relative", display: "block", width: size, height: size }}>
      {props.children}
      {lit !== "lit" && (
        <svg aria-hidden="true" viewBox="0 0 28 28" width={size} height={size} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
          {lit === "dark" ? (
            <>
              <circle cx="14" cy="14" r="14" style={{ fill: "var(--ink)", opacity: 0.86 }} />
              <path d="M5 12.5 Q14 21.5 23 12.5 M8.4 16 L6.6 19 M14 17.6 V21.2 M19.6 16 L21.4 19" style={{ fill: "none", stroke: "var(--paper)", strokeWidth: 2.2, strokeLinecap: "round" }} />
            </>
          ) : (
            <>
              <clipPath id="lid-soon"><circle cx="14" cy="14" r="13" /></clipPath>
              <g clipPath="url(#lid-soon)"><path d="M-4 14 L14 -4 M0 22 L22 0 M6 28 L28 6 M14 32 L32 14" style={{ stroke: "var(--ink)", strokeWidth: 4, opacity: 0.82 }} /></g>
              <circle cx="14" cy="14" r="14" style={{ fill: "none", stroke: "var(--game-hunt)", strokeWidth: 2.2 }} />
            </>
          )}
        </svg>
      )}
    </span>
  );
}
/** A source laid: a round token of its colours. `quiet`: a part of the phone's one anchor, no card a finger presses. */
function SourceToken(props: { readonly card: number; readonly colours: readonly Colour[]; readonly rested: boolean; readonly lit: Lit; readonly dry: boolean; readonly size: number; readonly quiet: boolean }) {
  const name = sourceName(props.colours);
  const tip = useTip({ title: name, line: `It gives one ${props.colours.map((c) => COLOUR_WORD[c]).join(" or ")} mana a turn${props.dry ? (props.lit === "dark" ? ", but your sources skip this turn" : ", but your sources skip your next turn") : props.lit === "dark" ? ", but you are blind to it this turn" : props.lit === "soon" ? ", but none next turn: you have spent most on it" : props.rested ? "; spent this turn" : ""}.` }, { page: THING.term(TERM.source) });
  const card = props.quiet ? {} : { "data-card-uid": props.card, "data-card-zone": ZONE.sources };
  return (
    <span {...(props.quiet ? {} : tip)} {...card} role="img" aria-label={name} data-rested={props.rested ? "" : undefined} style={{ ...CHIP, width: props.size, height: props.size, borderRadius: props.size / 2, display: "flex", alignItems: "center", justifyContent: "center", opacity: props.rested ? 0.45 : 1, boxSizing: "border-box" }}>
      <Gives colours={props.colours} size={props.size} />
    </span>
  );
}
const Gives = (props: { readonly colours: readonly Colour[]; readonly size: number }) => <Glyph name={eitherOf(props.colours)} size={Math.round(props.size * 0.74)} />;

/** An empty place for a source she may still lay: dashed, as every place that takes something. `holds`: the colours of the one she holds, faint in it. */
function Socket(props: { readonly line: string; readonly holds: readonly Colour[] | null; readonly size: number; readonly quiet: boolean; readonly pace: number }) {
  const { holds, size, pace } = props;
  const tip = useTip({ title: "Room for a source", line: props.line }, { page: THING.term(TERM.source) });
  const el = useRef<HTMLSpanElement>(null);
  // A new turn's is seen to open.
  useLayoutEffect(() => {
    if (pace > 0) el.current?.animate([{ transform: "scale(.1)", opacity: 0 }, { transform: "scale(1.35)", opacity: 1, offset: 0.55 }, { transform: "scale(1)" }], { duration: 320 * pace, easing: "ease-out" });
  }, []);
  return (
    <span ref={el} {...(props.quiet ? {} : tip)} role="img" aria-label="Room for a source" data-source-room={holds === null ? "" : holds.join("+")} style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", width: size, height: size }}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} style={{ position: "absolute", inset: 0 }}>
        <circle cx="12" cy="12" r="10.6" style={{ fill: "color-mix(in srgb, var(--ink) 38%, transparent)", stroke: holds === null ? "var(--paper)" : `var(--game-${holds[0]!})`, strokeWidth: 1.8, strokeDasharray: "3.7 2.96" }} />
      </svg>
      {holds !== null && <span style={{ position: "relative", display: "flex", opacity: 0.6 }}><Gives colours={holds} size={size} /></span>}
    </span>
  );
}


// ---- on its way into the cup ------------------------------------------------------------------------------------------------

/** How long a source takes from where its card was let go to its place (beats.tsx `lays`); a drop of its mana from there into the cup, and one from out in the water; and how long after each other several fall, in ms at Normal. */
const MS = { falls: 90, comes: 230, apart: 45 } as const;
type Tint = Colour | "any";
const TINTS: readonly Tint[] = [...COLOURS, "any"];
const tint = (c: Tint): string => (c === "any" ? "var(--paper)" : `var(--game-${c})`);
/** A drop of mana on its way: from its source, or from out in the water. */
type Bead = { readonly id: number; readonly colour: Tint; readonly from: Point; readonly ms: number; readonly after: number };
/** What stood when the pool was last read, the turn it was last filled on, and what has come since and is still under way. */
type Pour = { readonly fall: FallView; readonly filled: number; readonly beads: readonly Bead[]; readonly made: number };

const middle = (r: Rect): Point => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
const samePool = (a: FallView, b: FallView): boolean => a.manaNow === b.manaNow && a.sources.map((x) => x.card).join() === b.sources.map((x) => x.card).join() && TINTS.every((c) => a.mana[c] === b.mana[c]);

/** Where the drops of what has come into the pool set out from, and in what colours. `anew`: her turn fills it from all she has. */
function poured(from: FallView, to: FallView, anew: boolean, laid: Laid): readonly Omit<Bead, "id">[] {
  const { sources } = to;
  const of = (i: number): Bead["from"] => middle(laid.tokens[i] ?? laid.tokens.at(-1)!);
  const falls = (i: number, colours: readonly Colour[], nth: number): Omit<Bead, "id"> => ({ colour: colours[0] ?? "any", from: of(i), ms: MS.falls, after: nth * MS.apart });
  if (anew) return [...sources.flatMap((s, i) => (s.rested ? [] : [{ i, colours: s.colours }])), ...(to.stones.colours ?? []).map((c, i) => ({ i: laid.tokens.length - to.stones.n + i, colours: [c] }))].map(({ i, colours }, nth) => falls(i, colours, nth));
  const isNew = sources.flatMap((s, i) => (s.rested || from.sources.some((x) => x.card === s.card) ? [] : [falls(i, s.colours, 0)]));
  if (isNew.length > 0) return isNew;
  const water = live.springs ?? live.letGo ?? { x: laid.tokens[0]?.x ?? 0, y: 0 };
  return TINTS.flatMap((c) => Array.from({ length: Math.max(0, to.mana[c] - from.mana[c]) }, () => c)).slice(0, 6).map((colour, i) => ({ colour, from: water, ms: MS.comes, after: i * MS.apart }));
}

/** The pool as it is seen: what is paid is gone at once, and what comes is in it as each drop of that is. */
function usePour(o: { readonly fall: FallView; readonly laid: Laid; readonly telling: boolean; readonly turn: number; readonly pace: number }): { readonly fall: FallView; readonly beads: readonly Bead[]; readonly over: (id: number) => void } {
  const { fall, turn, pace } = o;
  const [s, set] = useState<Pour>({ fall, filled: turn, beads: [], made: 0 });
  let now = s;
  if (!samePool(fall, s.fall)) {
    const rose = fall.manaNow > s.fall.manaNow;
    const anew = rose && turn > s.filled;
    const comes = rose && pace > 0 && (anew || o.telling) ? poured(s.fall, fall, anew, o.laid).map((b, i): Bead => ({ ...b, id: s.made + i })) : [];
    now = { fall, filled: anew ? turn : s.filled, beads: rose ? [...s.beads, ...comes] : [], made: s.made + comes.length };
    set(now);
  }
  const over = useCallback((id: number) => set((x) => ({ ...x, beads: x.beads.filter((b) => b.id !== id) })), []);
  const { beads } = now;
  const less = (n: number, by: readonly Bead[]): number => Math.max(0, n - by.length);
  const mana = beads.length === 0 ? fall.mana : (Object.fromEntries(TINTS.map((c) => [c, less(fall.mana[c], beads.filter((b) => b.colour === c))])) as FallView["mana"]);
  return { fall: { ...fall, mana, manaNow: less(fall.manaNow, beads) }, beads, over };
}

const BEAD = 17;
/** A drop of mana, on its way into the cup. */
function Falls(props: { readonly bead: Bead; readonly cup: Rect; readonly pace: number; readonly onIn: () => void }) {
  const { bead, cup, pace } = props;
  const el = useRef<HTMLSpanElement>(null);
  const box = (p: Point, size: number): Rect => ({ x: p.x - size / 2, y: p.y - size / 2, w: size, h: size });
  // One that has far to come is larger, so that it is seen to come.
  const home = box(bead.from, bead.ms > MS.falls ? BEAD * 1.6 : BEAD);
  useLayoutEffect(() => {
    if (el.current === null) return;
    const falls = swim(el.current, home, home, box({ x: cup.x + cup.w / 2, y: cup.y + cup.h * 0.3 }, BEAD * 0.8), { ms: bead.ms * pace, after: bead.after * pace, ease: "in", over: true });
    falls.onfinish = props.onIn;
    return () => falls.cancel();
  }, []);
  return <span ref={el} aria-hidden="true" data-mana-falls={bead.colour} style={{ position: "absolute", left: home.x, top: home.y, width: home.w, height: home.h, boxSizing: "border-box", zIndex: "var(--z-flight)", pointerEvents: "none", borderRadius: "50%", border: "2px solid var(--ink)", background: `radial-gradient(circle at 34% 30%, var(--paper) 0 16%, ${tint(bead.colour)} 34%)` }} />;
}

/** The cup gives as a drop falls into it, and a ring of its colour goes out over it. */
function answers(cup: HTMLElement | null, colour: Tint, pace: number): void {
  if (cup === null || pace === 0) return;
  nudge(cup.querySelector(`[data-value-of="${VALUE.manaNow}"]`), pace);
  const ring = document.createElement("span");
  Object.assign(ring.style, { position: "absolute", left: "18%", right: "18%", top: "10%", height: "44%", borderRadius: "50%", border: `3px solid ${tint(colour)}`, pointerEvents: "none" });
  ring.setAttribute("aria-hidden", "true");
  cup.append(ring);
  ring.animate([{ transform: "scale(.2)", opacity: 1 }, { transform: "scale(1.25)", opacity: 0 }], { duration: 260 * pace, easing: "ease-out" }).onfinish = () => ring.remove();
}

/** A source on its way from where its card was let go to its place over the cup: the token it will be, large as it comes out of the card. */
function OnItsWay(props: Parameters<typeof Sources>[0]) {
  const { fall, rect, size, pace } = props;
  const phone = useForm() === "phone";
  const all = useSyncExternalStore(live.subscribe, live.laying, live.laying).filter((x) => !fall.sources.some((s) => s.card === x.card));
  const { tokens } = sourcesAt(rect, fall.sources.length + Math.max(1, props.room) + fall.stones.n, size, phone);
  return all.map((x) => <Goes key={x.id} {...x} to={tokens[fall.sources.length]!} phone={phone} pace={pace} />);
}
function Goes(props: Laying & { readonly to: Rect; readonly phone: boolean; readonly pace: number }) {
  const { to, phone, from } = props;
  const el = useRef<HTMLSpanElement>(null);
  const big = phone ? 44 : 78;
  const home: Rect = { x: from.x - big / 2, y: from.y - big / 2, w: big, h: big };
  useLayoutEffect(() => {
    if (el.current === null) return;
    const goes = swim(el.current, home, home, to, { ms: Math.max(1, props.ms - 24), ease: "in", over: true });
    return () => goes.cancel();
  }, []);
  return (
    <span ref={el} aria-hidden="true" data-source-goes={props.card} style={{ position: "absolute", left: home.x, top: home.y, zIndex: "var(--z-flight)", pointerEvents: "none" }}>
      <SourceToken card={props.card} colours={props.colours} rested={false} lit="lit" dry={false} size={big} quiet />
    </span>
  );
}
