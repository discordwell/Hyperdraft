// A figure's intent as chips over its head (ui-v2 D1 to D5; game.ts `Intent`), in place of a sentence. The owner,
// 2026-12-04 (BRIEF 5.4): "Damage can be indicated by a symbol and then you can show if they're going to inflict a
// debuff", "a bullet symbol and then 2x10". Each chip is a glyph and the engine's number, "2×" small before it for
// several hits; its words are a tooltip away (hover, long-press, focus). An intent the player cannot read from where
// they stand is one dashed stamp with a question mark.
//
// The page contract (page.ts): the row says whose it is (`data-intent-of`); each chip its glyph, number and times.

import type { CSSProperties } from "react";
import type { FigureId, Intent, IntentChip } from "../../game.ts";
import { useForm } from "../../app/box.ts";
import { useSnap, useStore } from "../../app/context.tsx";
import { asText } from "../../theme/text.ts";
import { Glyph, useGlyphTitle } from "../Glyph.tsx";
import { arrivedStyle, useAlong } from "../presence.ts";
import { useTip } from "../Tip.tsx";
import { ChipFace, Struck, chipRoom, useDeskLeast, useNamePx, usePlateText } from "./PlateParts.tsx";

/** What an unread intent's stamp says. */
// A person's words (ask T7-offer-words, the third game's cold read: two of three readers did not read "What it will do
// cannot be seen from here.").
export const UNREAD_TIP = { title: "Hidden", line: "Its next move is hidden." } as const;

/**
 * The unread stamp's glyph name: the stamp is a chip with this glyph and no number (`data-chip-glyph`), so the facts
 * read a hidden intent as a chip on any game (ask T7-unread-chip: it read as an intent with no chip, and screen.glyphs
 * failed every page with one). A game whose glyph set has one by this name has it drawn in the stamp; else a "?".
 */
export const UNREAD_GLYPH = "unread";

/** The page contract's attributes of a chip (page.ts): its glyph, its number and how many times. */
const chipAttrs = (c: IntentChip) => ({ "data-chip-glyph": c.glyph, "data-chip-n": c.n ?? undefined, "data-chip-times": c.times, "data-chip-of": c.of, "data-chip-idle": c.idle === true ? "" : undefined, "data-chip-misses": c.misses === true ? "" : undefined });

/** How faint a chip is drawn that nothing comes of (`IntentChip.idle`). */
const IDLE: CSSProperties = { opacity: 0.45 };
/** Hits that are counted up as you play (`per`), while there are none. */
const UNCOUNTED: CSSProperties = { opacity: 0.62 };
/** What will not come (`misses`): gray under the line through it. */
const MISSES: CSSProperties = { opacity: 0.62, filter: "grayscale(1)" };

/** A chip that is lit: its count has come to what it counts up to (`IntentChip.of`), or it is how the row ends (`then`). */
const reached = (c: IntentChip): boolean => c.then === true || (c.n !== null && c.of !== undefined && c.n >= c.of);
const LIT: CSSProperties = { background: "var(--hot)", color: "var(--on-hot)" };

/** A chip in words. Its number said once: a tip that already says it is the whole label (the HG cold read: "Hit 6. Swing: 6 damage."). */
const chipSaid = (c: IntentChip, title: string): string =>
  c.n !== null && c.of === undefined && c.tip.includes(String(c.n)) ? c.tip : `${title}${c.n === null ? "" : ` ${c.times > 1 ? `${c.times} times ` : ""}${c.n}${c.of === undefined ? "" : ` of ${c.of}`}`}. ${c.tip}`;

/** A chip's number as it is drawn, for what measures it; nothing for a chip with none. */
export const chipNumber = (c: Pick<IntentChip, "n" | "times" | "of">): string => (c.n === null ? "" : `${c.times > 1 ? `${c.times}×` : ""}${c.n}${c.of === undefined ? "" : `/${c.of}`}`);

/** How many turns off a blow is (`IntentChip.turns`): an arrow for each, as small as the "×". */
function TurnsOff(props: { readonly n: number }) {
  return (
    <svg data-chip-turns={props.n} viewBox={`0 0 ${7 * props.n + 1} 10`} aria-hidden="true" style={{ height: "0.55em", width: "auto", marginLeft: "0.2em", fill: "currentColor" }}>
      {Array.from({ length: props.n }, (_, k) => <path key={k} d={`M${7 * k + 1} 0.5l6 4.5l-6 4.5z`} />)}
    </svg>
  );
}

/** The arrow before what comes once the row is done (`IntentChip.then`). */
const Then = (props: { readonly u: number }) => (
  <svg viewBox="0 0 7 10" aria-hidden="true" style={{ height: 11 * props.u, width: "auto", fill: "currentColor" }}>
    <path d="M0.5 0.5l6 4.5l-6 4.5z" />
  </svg>
);

/** A chip's number, "2×" small before it for several hits; what is counted up as you play stands after it, its glyph and its count. */
function ChipNumber(props: { readonly chip: IntentChip; readonly u: number }) {
  const c = props.chip;
  const phone = useForm() === "phone", least = useDeskLeast();
  if (c.n === null) return null;
  if (c.per !== undefined)
    return (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 2 * props.u }}>
        {c.n}
        <span style={{ fontSize: `max(0.7em, ${phone ? asText(11) : `${least}px`})` }}>×</span>
        <Glyph name={c.per} size={Math.max(12, 18 * props.u)} />
        {c.times}
      </span>
    );
  return (
    <span>
      {c.times > 1 && <span style={{ fontSize: `max(0.7em, ${phone ? asText(11) : `${least}px`})` }}>{c.times}×</span>}
      {c.plus === true && "+"}
      {c.n}
      {c.of !== undefined && `/${c.of}`}
      {c.turns !== undefined && <TurnsOff n={c.turns} />}
    </span>
  );
}

/** One chip: its glyph, how many times, and the number that lands. */
export function IntentChipView(props: { readonly chip: IntentChip; readonly u: number }) {
  const c = props.chip;
  const title = useGlyphTitle(c.glyph);
  const tip = useTip({ title, line: c.tip }, c.page === undefined ? {} : { page: c.page });
  const chip = (
    <ChipFace glyph={c.glyph} u={props.u} dashed={c.later === true} struck={c.misses === true} label={chipSaid(c, title)} attrs={{ ...tip, ...chipAttrs(c) }} {...(reached(c) ? { face: LIT } : {})} {...(c.idle === true || c.misses === true ? { style: c.idle === true ? IDLE : MISSES } : c.per !== undefined && c.times === 0 ? { style: UNCOUNTED } : {})}>
      <ChipNumber chip={c} u={props.u} />
      {c.ends !== undefined && <Glyph name={c.ends} size={Math.max(12, 20 * props.u)} />}
    </ChipFace>
  );
  if (c.then !== true) return chip;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 3 * props.u }}>
      <Then u={props.u} />
      {chip}
    </span>
  );
}

/** The room between two chips of a joined row, at a scale of 1. */
export const JOINED_GAP = 4;

/** One chip of a joined row: its glyph and its number on the row's plate, with no frame nor press of its own; its name under it where the row asks (`named`). */
function JoinedChip(props: { readonly chip: IntentChip; readonly u: number; readonly named: boolean }) {
  const c = props.chip;
  const title = useGlyphTitle(c.glyph), namePx = useNamePx();
  return (
    <span {...chipAttrs(c)} role="img" aria-label={chipSaid(c, title)} style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", ...(c.idle === true ? IDLE : c.misses === true ? MISSES : {}) }}>
      <span style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 2 * props.u, ...(reached(c) ? { ...LIT, borderRadius: 4 * props.u, padding: `0 ${3 * props.u}px` } : {}) }}>
        {c.then === true && <Then u={props.u} />}
        <Glyph name={c.glyph} size={Math.max(12, 20 * props.u)} />
        <ChipNumber chip={c} u={props.u} />
        {c.ends !== undefined && <Glyph name={c.ends} size={Math.max(12, 20 * props.u)} />}
        {c.misses === true && <Struck u={props.u} />}
      </span>
      {props.named && (
        <span className="small" data-label-of={c.glyph} style={{ fontSize: namePx(props.u) }}>
          {title}
        </span>
      )}
    </span>
  );
}

/**
 * The unread stamp: a dashed square with the game's unread glyph, else a "?". With Names on it writes its name under
 * it, as every chip does (ChipFace). Regression (ask T7-unread-name, the second game's slice, 2026-12-09): on a hall
 * where every foe's intent was the stamp, Names on named no intent.
 */
function UnreadStamp(props: { readonly u: number; readonly says?: string | undefined }) {
  const said = { ...UNREAD_TIP, line: props.says ?? UNREAD_TIP.line }, tip = useTip(said);
  const store = useStore();
  const labels = useSnap().shell.settings.labels;
  const glyph = store.game.glyphs[UNREAD_GLYPH];
  const fs = usePlateText(), namePx = useNamePx();
  const phone = useForm() === "phone";
  const s = 28 * props.u;
  return (
    <span {...tip} data-intent-unread="true" data-chip-glyph={UNREAD_GLYPH} role="img" aria-label={`${said.title}. ${said.line}`} style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", ...(phone ? chipRoom(s, labels) : {}) }}>
      <span className="display" style={{ width: s, height: s, display: "inline-grid", placeItems: "center", border: `${1.5 * props.u}px dashed var(--chip-frame)`, borderRadius: 4 * props.u, background: "var(--chip)", color: "var(--on-chip)", fontSize: fs(20 * props.u), lineHeight: 1 }}>
        {glyph !== undefined ? <Glyph name={UNREAD_GLYPH} size={Math.max(12, 20 * props.u)} /> : "?"}
      </span>
      {labels && (
        <span className="small" data-label-of={UNREAD_GLYPH} style={{ fontSize: namePx(props.u), whiteSpace: "nowrap" }}>
          {glyph?.title ?? UNREAD_TIP.title}
        </span>
      )}
    </span>
  );
}

/**
 * A figure's intent: its chips in the order they run, or the unread stamp. Nothing for a figure with none.
 *
 * `joined`: the row as one plate and one press, whose attributes these are (a `useTip`'s), its chips with no frame nor
 * press of their own. For a row wider than its place on a phone, where each chip is a tap wide; what the press opens
 * lists every chip. Regression (delve, 2026-12-22): a boss's five chips lay over the numbers of the foes beside it.
 * `named`: with Names on a joined row writes its chips' names too, where the game has the room for them. Regression
 * (a card game on a phone, 2026-12-22): Names on changed nothing in a fight whose rows are all joined.
 */
export function IntentRow(props: { readonly figure: FigureId; readonly intent: Intent | null; readonly u: number; readonly style?: CSSProperties; readonly joined?: object | undefined; readonly named?: boolean }) {
  const i = props.intent;
  const fs = usePlateText();
  const phone = useForm() === "phone";
  const names = useSnap().shell.settings.labels && props.named === true;
  const u = props.u;
  // Its figure first: an intent never stands over an empty spot (ui/presence.ts).
  const arrived = useAlong(props.figure);
  if (i === null || (!i.unread && i.chips.length === 0)) return null;
  if (props.joined !== undefined && !i.unread)
    return (
      <div {...props.joined} role="group" data-intent-of={props.figure} data-intent-joined="" aria-label="Intent" style={{ ...(phone ? chipRoom(26 * u, false) : {}), display: "flex", alignItems: "center", ...props.style, ...arrivedStyle(arrived) }}>
        <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: JOINED_GAP * u, minHeight: 26 * u, padding: `${1 * u}px ${4 * u}px`, background: "var(--chip)", color: "var(--on-chip)", border: `${1.5 * u}px solid var(--chip-frame)`, borderRadius: 6 * u, fontSize: fs(18 * u), lineHeight: 1, whiteSpace: "nowrap" }}>
          {i.chips.map((c, k) => (
            <JoinedChip key={k} chip={c} u={u} named={names} />
          ))}
        </span>
      </div>
    );
  return (
    <div role="group" data-intent-of={props.figure} aria-label={i.unread ? UNREAD_TIP.title : "Intent"} style={{ display: "flex", alignItems: "flex-end", gap: 6 * props.u, ...props.style, ...arrivedStyle(arrived) }}>
      {i.unread ? <UnreadStamp u={props.u} says={i.says} /> : i.chips.map((c, k) => <IntentChipView key={k} chip={c} u={props.u} />)}
    </div>
  );
}
