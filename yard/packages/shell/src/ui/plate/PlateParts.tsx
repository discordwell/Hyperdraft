// The parts of a plate under a figure (ui-v2 D6 to D8): health as two numbers and a bar in the owner's ink, Block as a
// shield at the bar's left (spent before health), and the status row, Street Fighter style (the owner, 2026-12-04,
// BRIEF 5.4: "I just want to do it Street Fighter style, where you have your status conditions under your character").
// No names and no words: each part's words are its tooltip.
//
// The page contract (page.ts): a number says the engine's field it shows (`data-value-of`, named by `valueField`, which
// the game's `FactsTable.truth` names the same way); a status chip says its owner and glyph (`data-status-of`,
// `data-status`), its count its text.

import type { CSSProperties, ReactNode, Ref } from "react";
import { useState } from "react";
import type { FigureId, PlateModel, StatusChip as StatusChipModel } from "../../game.ts";
import { useForm } from "../../app/box.ts";
import { useSnap, useStore } from "../../app/context.tsx";
import { levelOf } from "../../stage/level.ts";
import { speedFactor } from "../../stage/timing.ts";
import { METRICS, PHONE, pressRoom } from "../../theme/css.ts";
import { useTextPx } from "../text-px.ts";
import { Glyph, useGlyphTitle } from "../Glyph.tsx";
import type { TipWords } from "../Tip.tsx";
import { useTip } from "../Tip.tsx";
import { Fill } from "./Fill.tsx";
import { termNamed, termPage, useTerms } from "../../wiki/terms.ts";

/** The fields a plate's numbers show, as the game's `FactsTable.truth` names them. */
export const valueField = {
  hp: (figure: FigureId): string => `${figure}.hp`,
  maxHp: (figure: FigureId): string => `${figure}.maxHp`,
  block: (figure: FigureId): string => `${figure}.block`,
} as const;

/** The bar: health filled in the owner's ink (ShellTokens.plate.health), over the trough. */
/**
 * `after`: the health the turn leaves (PlateModel.after): what it takes is drawn hatched on the bar itself, so the bar
 * shows both what the figure has and what it will have.
 */
export function HpBar(props: { readonly hp: number; readonly max: number; readonly owner: string; readonly height: number; readonly label: string; readonly after?: number | undefined; readonly soon?: PlateModel["soon"]; readonly part?: number; readonly notch?: PlateModel["notch"]; /** In a hung plate's row, as short as the row leaves it, or (true) a line along the plate's foot, under its numbers (`rowFit`). */ readonly low?: boolean }) {
  const max = Math.max(1, props.max);
  const hp = Math.max(0, Math.min(props.hp, max));
  const left = props.after === undefined ? hp : Math.max(0, Math.min(props.after, hp));
  const cuts = props.part === undefined ? [] : Array.from({ length: Math.ceil(max / props.part) - 1 }, (_, i) => (i + 1) * props.part!);
  return (
    <span role="img" aria-label={props.label} data-hp-bar={props.owner} style={{ flex: 1, height: props.height, border: "1.5px solid var(--plate-frame)", borderRadius: 3, background: "var(--hp-trough)", position: "relative", display: "block", minWidth: props.low === undefined ? 36 : 0, /* A mark's sign stands over the bar. */ overflow: props.notch === undefined ? "hidden" : "visible", ...(props.low === true ? { flex: "none", border: "none" } : {}) }}>
      <Fill share={hp / max} sure={left / max} ink={`var(--hp-${props.owner})`} ends />
      {left < hp && <span data-hp-lost={hp - left} style={{ position: "absolute", left: `${(100 * left) / max}%`, top: 0, bottom: 0, width: `${(100 * (hp - left)) / max}%`, opacity: 0.6, background: `repeating-linear-gradient(-55deg, var(--hp-${props.owner}) 0 3px, transparent 3px 6px)` }} />}
      {props.soon !== undefined && (
        <span data-hp-soon={props.owner} style={{ position: "absolute", left: `${(100 * Math.max(0, props.soon.hp - props.soon.loses)) / max}%`, top: 0, bottom: 0, width: `${(100 * Math.min(props.soon.hp, props.soon.loses)) / max}%`, background: "repeating-linear-gradient(135deg, var(--hp-trough) 0 3px, transparent 3px 6px)" }} />
      )}
      {cuts.map((at) => (
        <span key={at} data-hp-cut={at} style={{ position: "absolute", left: `${(100 * at) / max}%`, top: 0, bottom: 0, width: 2, marginLeft: -1, background: "var(--plate-frame)" }} />
      ))}
      {props.notch !== undefined && (
        <span data-hp-notch={props.notch.hp} style={{ position: "absolute", left: `${(100 * props.notch.hp) / max}%`, top: -2, bottom: -2, width: 2, marginLeft: -1, background: "var(--on-plate)" }}>
          <span style={{ position: "absolute", left: "50%", bottom: "100%", transform: "translateX(-50%)", display: "block" }}>{props.notch.drawn}</span>
        </span>
      )}
    </span>
  );
}

/**
 * A plate part's text size: as the plate's `u` gives it, and on a phone never under `PHONE.text` (theme/css.ts), so a
 * game may draw its plates at any `u` there.
 */
export function usePlateText(): (px: number) => number {
  const phone = useForm() === "phone";
  const desk = useDeskLeast(), as = useTextPx();
  const least = phone ? as(PHONE.text) : desk;
  return (px) => Math.max(least, px);
}

/** The least a name under a glyph is printed at with Names on. */
export function useNameLeast(): number {
  const phone = useForm() === "phone", { named } = useStore().skin.tokens.plate;
  return phone ? 11 : (named ?? 11);
}

/** The size a chip's name is printed at under it with Names on, by the chip's `u`. */
export function useNamePx(): (u: number) => number {
  const least = useNameLeast(), as = useTextPx();
  return (u) => Math.max(as(least), 11 * u);
}

/** The least a number on a desk's plate is drawn at, in design px: the skin's own, or the least anything one reads there is, as large as the player has it. */
export const useDeskLeast = (): number => {
  const as = useTextPx();
  return as(useStore().skin.tokens.plate.least ?? METRICS.deskSize.xs);
};

/** The size of a health's most, after its number. */
const mostSize = (u: number): number => Math.max(12, 14 * u);

/** A digit's width in a hung plate's row, as a share of its size. */
const ROW_DIGIT = 0.5;
/** The shortest bar that says how much is left, and the shield beside a bar drawn low, in units of `u`. */
const BAR_LEAST = 24;
const LOW_SHIELD = 0.8;

/**
 * How a hung plate's one row stands in `w`, decided by all it may ever hold (its Block and what the turn leaves it too),
 * so nothing in it moves house as they come and go. Where a bar is too short to read it is a line along the plate's foot
 * (`low`); where the shield finds no room it takes the most's (`tight`); in less than that the row is drawn smaller (`u`).
 * Regression (pictures at 667 by 375 and 1024 by 768, 2026-12-23): in a plate 84 to 106 px wide what the turn leaves
 * stood under the next plate, and with Block up the bar ran out of it over the lever.
 */
export function rowFit(w: number, max: number, u: number, fs: (px: number) => number): { readonly u: number; readonly low: boolean; readonly tight: boolean; readonly shield: number } {
  const n = String(max).length;
  const gap = 6 * u;
  const least = 11 * u + 4 + n * fs(22 * u) * ROW_DIGIT + 8 * u + gap + Math.max(38 * u, 12 * u + n * fs(20 * u) * ROW_DIGIT);
  const most = (n + 0.6) * fs(mostSize(u)) * ROW_DIGIT;
  const bar = gap + BAR_LEAST * u;
  const low = w < least + most + bar;
  const shield = low ? LOW_SHIELD * u : u;
  const guard = 28 * shield + gap;
  const tight = w < least + most + guard + (low ? 0 : bar);
  const need = least + (tight ? Math.max(most, guard) : most + guard);
  return { u: u * Math.min(1, w / need), low, tight, shield: shield * Math.min(1, w / need) };
}

/** "47/70": health large, the most small after it, on their own dark back so they read over any picture. */
export function HpNumbers(props: { readonly figure: FigureId; readonly hp: number; readonly max: number; readonly u: number; /** The health's figures all of one width and room kept for as many as the most has: nothing beside them moves as they count. */ readonly still?: boolean; /** The most is not written: its room is another's (`rowFit`). */ readonly bare?: boolean }) {
  const fs = usePlateText();
  return (
    <span className="display" style={{ fontSize: fs(22 * props.u), lineHeight: 1, whiteSpace: "nowrap", flex: "none", color: "var(--on-plate)", background: "var(--hp-back)", padding: `${1 * props.u}px ${4 * props.u}px`, borderRadius: 4 * props.u }}>
      <span data-value-of={valueField.hp(props.figure)} style={props.still === true ? { display: "inline-block", minWidth: `${String(props.max).length}ch`, textAlign: "right", fontVariantNumeric: "tabular-nums" } : undefined}>
        {props.hp}
      </span>
      {props.bare !== true && (
        <span data-value-of={valueField.maxHp(props.figure)} style={{ fontSize: fs(mostSize(props.u)) }}>
          /{props.max}
        </span>
      )}
    </span>
  );
}

/**
 * What the turn leaves the figure with (PlateModel.after), after its health: "▸ 12", or its glyph for one that falls. Its
 * words are the plate's tooltip.
 */
export function HpAfter(props: { readonly figure: FigureId; readonly after: NonNullable<PlateModel["after"]>; readonly u: number }) {
  const fs = usePlateText();
  const { hp, glyph, mark } = props.after;
  return (
    <span className="display" data-after-of={props.figure} data-after={hp ?? "?"} {...(glyph === undefined ? {} : { "data-after-glyph": glyph })} style={{ display: "inline-flex", alignItems: "center", gap: 3 * props.u, fontSize: fs(20 * props.u), lineHeight: 1, whiteSpace: "nowrap", flex: "none" }}>
      <svg width={9 * props.u} height={13 * props.u} viewBox="0 0 9 13" aria-hidden="true" style={{ flex: "none", opacity: 0.8 }}>
        <path d="M1 1L8 6.5L1 12Z" style={{ fill: "currentColor" }} />
      </svg>
      {glyph !== undefined ? <Glyph name={glyph} size={Math.max(16, 24 * props.u)} /> : <span>{`${mark ?? ""}${hp ?? ""}`}</span>}
    </span>
  );
}

/**
 * The room at the end of a plate's one row for what the turn leaves (`Plate` `hung`): as wide for any number up to the
 * figure's most as for its glyph, so the bar beside it keeps its length as the number changes; it opens and closes as the
 * shield's does, the bar giving way.
 */
export function AfterRoom(props: { readonly figure: FigureId; readonly max: number; readonly after: PlateModel["after"]; readonly u: number; readonly gap: number }) {
  const { motion, speed } = useSnap().shell.settings;
  const fs = usePlateText();
  const ms = levelOf(motion) === "off" ? 0 : ROOM_MS * speedFactor[speed];
  const { u, after } = props;
  const digits = String(props.max).length + (after?.mark === undefined ? 0 : 1);
  return (
    <span className="display" style={{ flex: "none", display: "flex", justifyContent: "flex-end", overflow: "hidden", fontSize: fs(20 * u), fontVariantNumeric: "tabular-nums", width: after === undefined ? 0 : `max(${38 * u}px, calc(${12 * u}px + ${digits}ch))`, marginLeft: after === undefined ? -props.gap : 0, ...(ms === 0 ? {} : { transition: `width ${ms}ms ease-out, margin-left ${ms}ms ease-out` }) }}>
      {after !== undefined && <HpAfter figure={props.figure} after={after} u={u} />}
    </span>
  );
}

/** Block's shield with its number on it, at the bar's left (ui-v2 D6). */
/** How wide the shield's number may run, in units of the plate's `u`: its body narrowed where the digits' feet stand. */
const SHIELD_ROOM = 18;
/** A digit's width in a display face, as a share of its size: the widest of the faces the games draw (delve's). */
const DIGIT_EM = 0.62;

/**
 * The shield's number's size, by its digits: 19 for one, and for more as large as the shield holds them (14.5 for two,
 * 9.7 for three, by `u`). Regression (ask T7-shield-digits, the second game's slice, 2026-12-09): it was 19 whatever
 * its digits, so a Guard of 10 stood past the shield's edges in delve's face, and 100 in any.
 */
export function shieldFontSize(n: number, u: number): number {
  const digits = String(Math.abs(Math.round(n))).length;
  return u * Math.min(19, SHIELD_ROOM / (digits * DIGIT_EM));
}

/** The shield's width: a number kept larger than it holds (skin `plate.least`) widens it. On a phone it is 28 wide whatever it says. */
function useShieldWidth(): (n: number, u: number) => number {
  const fs = usePlateText();
  const phone = useForm() === "phone";
  return (n, u) => 28 * u * (phone ? 1 : Math.max(1, fs(shieldFontSize(n, u)) / shieldFontSize(n, u)));
}

export function BlockShield(props: { readonly figure: FigureId; readonly n: number; readonly u: number; readonly tip: TipWords; /** What is written in it in the number's place (game.ts `PlateModel.blockThen`). */ readonly drawn?: ReactNode }) {
  const tip = useTip(props.tip);
  const fs = usePlateText();
  const phone = useForm() === "phone";
  const s = 28 * props.u;
  const wide = useShieldWidth()(props.n, props.u);
  const shield = (
    <>
      <svg width={wide} height={s * 1.07} viewBox="0 0 24 26" preserveAspectRatio="none" style={phone ? { position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)" } : { position: "absolute", inset: 0 }} aria-hidden="true">
        <path d="M12 1L22 5V12C22 18 17.5 22.5 12 25C6.5 22.5 2 18 2 12V5Z" style={{ fill: "currentColor", stroke: "var(--chip-frame)", strokeWidth: 1.5 }} />
      </svg>
      <span className="display" data-value-of={props.drawn === undefined ? valueField.block(props.figure) : undefined} style={{ position: "relative", fontSize: fs(shieldFontSize(props.n, props.u)), lineHeight: 1, color: "var(--on-chip)", paddingBottom: 2 }}>
        {props.drawn ?? props.n}
      </span>
    </>
  );
  // On a phone it is tapped for its words: its press area a tap's size round it, where it stands (theme/css.ts `pressRoom`).
  return (
    <span {...tip} role="img" aria-label={props.tip.title} style={{ position: "relative", width: wide, height: s * 1.07, flex: "none", display: "inline-grid", placeItems: "center", color: "var(--chip)", ...(phone ? { ...pressRoom({ w: s, h: s * 1.07 }), boxSizing: "content-box" } : {}) }}>
      {shield}
    </span>
  );
}

/** How long the shield's room beside the health takes to open and to close, in ms at Normal. */
const ROOM_MS = 140;

/**
 * Block's shield while there is some. Its room opens as it comes and closes as it goes: it pushed the health 30 px aside
 * and the statuses down between two frames (filmed 2026-12-23). `gap`: the row's, which opens and closes with it.
 */
export function Shield(props: { readonly figure: FigureId; readonly n: number; readonly u: number; readonly tip: TipWords; readonly gap: number; readonly then?: ReactNode }) {
  const { motion, speed } = useSnap().shell.settings;
  const phone = useForm() === "phone";
  const there = props.n > 0;
  const wide = useShieldWidth()(props.n, props.u);
  const ms = levelOf(motion) === "off" ? 0 : ROOM_MS * speedFactor[speed];
  const [at, set] = useState<{ readonly there: boolean; readonly how: "opens" | "shuts" | null }>({ there, how: null });
  const now = at.there === there ? at : { there, how: ms === 0 ? null : there ? ("opens" as const) : ("shuts" as const) };
  if (now !== at) set(now);
  // One that is not there yet hangs on the plate's corner: nothing in the plate moves for it.
  if (!there && now.how === null)
    return props.then === undefined ? null : (
      <span aria-hidden="true" style={{ position: "absolute", left: -8 * props.u, top: -22 * props.u, zIndex: 1, pointerEvents: "none" }}>
        <BlockShield figure={props.figure} n={0} u={props.u} tip={props.tip} drawn={props.then} />
      </span>
    );
  return (
    <span
      onAnimationEnd={() => set({ there, how: null })}
      style={{ flex: "none", width: wide, transformOrigin: "0 50%", ...(phone ? {} : { marginBlock: -3 * props.u }), ...(now.how === null ? {} : { "--shut": `${-props.gap}px`, animation: `yard-${now.how} ${ms}ms ease-out forwards`, pointerEvents: "none" }) } as CSSProperties}
    >
      <BlockShield figure={props.figure} n={props.n} u={props.u} tip={props.tip} {...(props.then === undefined ? {} : { drawn: props.then })} />
    </span>
  );
}

/** A chip's look: its glyph and what follows it, in the chip's ink, a dashed edge for a chip not yet true. */
/**
 * On a phone a chip is tapped for its words: its box is a tap's size, the chip drawn in its middle, and it takes no more
 * of its row's height than its ink (the room above and below is given back), so a status row stands as on desk. The
 * room given back lies over what stands next to it, so the box is drawn over it (positioned): regression (shell-mend,
 * 2026-12-20; the bench's `screen.phone-press-size`): a plate's second row of statuses had its top 2 px under the
 * health bar (positioned, so drawn over the chips' room), each chip 44x42 to a finger.
 */
export function chipRoom(drawnHigh: number, labels: boolean): CSSProperties {
  const y = labels ? 0 : Math.max(0, (PHONE.tap - drawnHigh) / 2);
  return { position: "relative", minWidth: PHONE.tap, minHeight: PHONE.tap, justifyContent: "center", marginTop: -y, marginBottom: -y };
}

/** The line through what will not come. */
export const Struck = ({ u }: { readonly u: number }) => <span aria-hidden="true" data-struck="" style={{ position: "absolute", left: -3 * u, right: -3 * u, top: "calc(50% - 1px)", height: Math.max(2, 2.5 * u), borderRadius: 2, background: "currentColor", transform: "rotate(-10deg)" }} />;

export function ChipFace(props: { readonly glyph: string; readonly u: number; readonly dashed?: boolean; readonly struck?: boolean; readonly attrs?: object; readonly children?: ReactNode; readonly style?: CSSProperties; /** The chip itself, inside its room. */ readonly face?: CSSProperties; readonly label: string }) {
  const snap = useSnap();
  const title = useGlyphTitle(props.glyph);
  const fs = usePlateText();
  const phone = useForm() === "phone";
  const u = props.u;
  const labels = snap.shell.settings.labels, namePx = useNamePx();
  return (
    <span
      {...props.attrs}
      role="img"
      aria-label={props.label}
      style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", ...(phone ? chipRoom(26 * u, labels) : {}), ...props.style }}
    >
      <span
        className="display"
        style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 2 * u, minHeight: 26 * u, padding: `${1 * u}px ${5 * u}px`, background: "var(--chip)", color: "var(--on-chip)", border: `${1.5 * u}px ${props.dashed === true ? "dashed" : "solid"} var(--chip-frame)`, borderRadius: 6 * u, fontSize: fs(18 * u), lineHeight: 1, ...props.face }}
      >
        <Glyph name={props.glyph} size={Math.max(12, 20 * u)} />
        {props.children}
        {props.struck === true && <Struck u={u} />}
      </span>
      {labels && (
        <span className="small" data-label-of={props.glyph} style={{ fontSize: namePx(u), whiteSpace: "nowrap" }}>
          {title}
        </span>
      )}
    </span>
  );
}

/** One status chip under its owner: its glyph and its count, its words a tooltip. */
export function StatusChip(props: { readonly figure: FigureId; readonly chip: StatusChipModel; readonly u: number }) {
  const c = props.chip;
  const glyphTitle = useGlyphTitle(c.glyph);
  const title = c.title ?? glyphTitle;
  // A status the game's terms name (the YARD kit's design 2.2) is a thing whose page is the term's: a mouse's click opens
  // it in the game's wiki (the owner, 2026-12-19: "if I click on the keyword it opens up the wiki page"), but where the
  // chip stands in a control (a plate that takes an aim), whose click is its own; its held explanation has a way there
  // (ui/Tip.tsx `useTip`, `clickGoesToPage`; the kit's GRAMMAR.md rules 4 and 6).
  const terms = useTerms();
  const term = c.page !== undefined ? null : (termNamed(terms, title) ?? terms?.terms.find((t) => t.glyph === c.glyph) ?? null);
  const page = c.page ?? (term === null ? null : termPage(term.id));
  const tip = useTip({ title, line: c.tip }, page === null ? {} : { page });
  const toPage = term === null ? {} : { "data-term-of": term.id };
  // By the status's name, not its id (the HG cold read: "2 grit. Adds to each hit it makes."). A state on or off draws
  // its glyph alone, a hit's bonus what it adds (StatusChip.shown).
  const count = c.shown === "none" ? null : c.shown === "adds" ? `+${c.n}` : String(c.n);
  return (
    <ChipFace glyph={c.glyph} u={props.u} label={`${title}${count === null ? "" : ` ${count}`}. ${c.tip}`} attrs={{ ...tip, ...toPage, "data-status-of": props.figure, "data-status": c.glyph, ...(c.shown === undefined ? {} : { "data-status-count": c.shown }) }}>
      {c.line !== undefined ? <span style={{ whiteSpace: "nowrap" }}>{c.line}</span> : count !== null && <span>{count}</span>}
    </ChipFace>
  );
}

/** The status row (ui-v2 D6): each status now with its count, under the figure's bar. One with words in it runs on past the plate: a second row would stand on what is under it. */
export function StatusRow(props: { readonly figure: FigureId; readonly statuses: readonly StatusChipModel[]; readonly u: number; readonly row?: Ref<HTMLSpanElement> }) {
  return (
    <span ref={props.row} data-status-row={props.figure} style={{ display: "flex", flexWrap: props.statuses.some((c) => c.line !== undefined) ? "nowrap" : "wrap", gap: 4 * props.u, minHeight: 27 * props.u, alignItems: "center" }}>
      {props.statuses.map((c) => (
        <StatusChip key={c.glyph} figure={props.figure} chip={c} u={props.u} />
      ))}
    </span>
  );
}
