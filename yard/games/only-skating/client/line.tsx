// The line and its two ends (T7 r1, the fight unit, 2026-12-14; shape.tsx `End`, `LineTurn`). The packet's section 4 and
// the mechanic page's sections 2 and 3:
//
// - `Line`, under Scuff's plate: a chip for each trick in it (its kind's glyph and what it adds), its count, the spin
//   dial in degrees with its multiplier, Ridden, Hold (full and spent), the sand and the spot. It is the zone a trick
//   flies to (`data-zone="line"`) and the control a landing's drag starts on (`data-control="line"`): dragged onto a foe,
//   it lands there.
// - `LandMark`, at a foe's feet: a rose ring with what the line lands for on that foe, the button that lands it. Its
//   claims (`data-says`) are the engine's own step on a copy (turn.tsx): the health it takes off each foe, and what their
//   turn then takes off her.
// - `Sticker`, the kicktail at the band's right: "End turn", with the ride's glyph beside it while a line is open
//   (decision 2 of the architect's report). It shows what a ride meets (a bail, a Hold spent, the save) as a glyph, the
//   sentence behind its hover. Off, with why, while she cannot ride with a line open: the landing marks are the way on.
//
// Words at rest: none but the sticker's two. Every number is the engine's, every sentence behind a hover (L74, L108).

import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { useId } from "react";
import type { ActionKey, CardFace, FigureId, Point, Rect } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { designRect, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { arrivedStyle, useArrived } from "../../../packages/shell/src/ui/presence.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { End, GlyphName, LineTurn, LineView, SpotShape, TrickView } from "./shape.tsx";
import { CONTROL, FIG, VALUE, ZONE, foeOfFigure, readEnd, spotGlyph } from "./shape.tsx";
import { kindGlyph } from "./table.tsx";

/** The uid the line's drag carries: no card of a run has it (core numbers cards from 1). */
export const LINE_UID = 0;

const SPOT_WORDS: Readonly<Record<SpotShape, string>> = { stairs: "stairs", gap: "a gap", rail: "a rail", ledges: "ledges", bowl: "a bowl", ramp: "a ramp", floor: "a floor" };
const KIND_PLURAL = { flip: "Flips", grind: "Grinds", grab: "Grabs", spin: "Spin tricks" } as const;

/** A multiplier as the page writes it: "×4", "×1.75". */
const times = (x: number): string => `×${Number(x.toFixed(2))}`;

/** The landing ends open now, by the foe each lands on. */
export function landings(turn: LineTurn | null): ReadonlyMap<number, End> {
  return new Map((turn?.ends ?? []).flatMap((e) => (e.kind === "land" && e.foe !== null ? [[e.foe, e] as const] : [])));
}

/** The landing the line takes when it is dropped on `target` (a foe's `data-drop`): the end on that foe, or none. */
export function landingAt(ends: ReadonlyMap<number, End>, target: string | null): End | undefined {
  const foe = target === null ? null : foeOfFigure(target as FigureId);
  return foe === null ? undefined : ends.get(foe);
}

/** What the line is drawn as while it is dragged: a taped cut-out of it, its count and spin. */
export function lineFace(line: LineView): CardFace {
  return { uid: LINE_UID, title: "Line", text: `${line.line}${line.half > 0 ? ` ${times(line.times)}` : ""}`, kind: "line", rarity: "starter", art: null, glyph: "line", cost: null, upgraded: false };
}

/** A small number with its glyph, with the tooltip that says it. `valueOf` names the field the facts' truth gives. */
function Count(props: { readonly glyph: GlyphName; readonly n: number | string; readonly valueOf?: string; readonly title: string; readonly line: string; readonly style?: CSSProperties | undefined; readonly children?: ReactNode }) {
  const tip = useTip({ title: props.title, line: props.line });
  return (
    <span {...tip} role="img" aria-label={`${props.title}: ${props.n}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: "var(--fs-lg)", lineHeight: 1, ...props.style }}>
      <Glyph name={props.glyph} size={20} />
      <span data-value-of={props.valueOf}>{props.n}</span>
      {props.children}
    </span>
  );
}

/** The room the line's counts take beside its chips at most (the spot, the count, the spin, Ridden, Hold, the sand). */
export const COUNTS_W = 420;

/**
 * The room the counts a line draws now take beside its chips (the row's padding, the spot, the count and the spin once
 * dealt, Ridden, Hold and the sand where they stand, a gap between each), at most COUNTS_W. T7 r2 (looker-screen 4): the
 * row kept COUNTS_W for every count, so at 1024 by 768 a line of five tricks drew its chips too narrow for their
 * numbers, the line a 720 needs and a player most wants to read.
 */
export function countsW(v: Pick<LineView, "ridden" | "hold" | "sand">, dealt: boolean): number {
  const items = [28, ...(dealt ? [60, 110] : [32]), ...(v.ridden > 0 ? [52] : []), ...(v.hold > 0 ? [52] : []), ...(v.sand > 0 ? [60] : [])];
  return Math.min(COUNTS_W, 20 + items.reduce((a, b) => a + b, 0) + 10 * items.length);
}
const CHIP_GAP = 4;
const CHIP_MOST = 54;
const CHIP_LEAST = 24;
/** The least width a chip draws its number in, beside a smaller glyph under 40. */
const CHIP_NUMBER = 34;

/**
 * The tricks drawn as chips in `room` px, oldest first, and the newest the row has no room for, drawn as one chip with
 * their count: each chip as wide as the row holds them, from CHIP_MOST down to CHIP_LEAST, so no chip is cut.
 */
export function chipsIn(room: number, tricks: readonly TrickView[]): { readonly shown: { readonly tricks: readonly TrickView[]; readonly w: number }; readonly more: readonly TrickView[] } {
  const n = tricks.length;
  const fits = (k: number) => Math.floor((room - CHIP_GAP * Math.max(0, k - 1)) / Math.max(1, k));
  if (n === 0 || fits(n) >= CHIP_LEAST) return { shown: { tricks, w: Math.min(CHIP_MOST, Math.max(CHIP_LEAST, fits(n))) }, more: [] };
  const k = Math.max(0, Math.floor((room + CHIP_GAP) / (CHIP_LEAST + CHIP_GAP)) - 1);
  return { shown: { tricks: tricks.slice(0, k), w: CHIP_LEAST }, more: tricks.slice(k) };
}

/** The newest tricks the row has no room for, as one dashed chip: what they add together, their names behind the hover. */
function MoreChip(props: { readonly tricks: readonly TrickView[] }) {
  const adds = props.tricks.reduce((n, t) => n + t.adds, 0);
  const tip = useTip({ title: `${props.tricks.length} more tricks`, line: `${props.tricks.map((t) => t.name).join(", ")}. Together they add ${adds}.` });
  return (
    <span {...tip} role="img" aria-label={`${props.tricks.length} more tricks, +${adds}`} className="display" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 30, height: 30, padding: "0 4px", flex: "none", background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke-hair) dashed var(--chip-frame)", borderRadius: 4, fontSize: "var(--fs-md)", lineHeight: 1 }}>
      +{adds}
    </span>
  );
}

/** One trick in the line: its kind's glyph and what it adds now, its name behind the hover. */
function TrickChip(props: { readonly trick: TrickView; readonly w: number }) {
  const t = props.trick;
  const kind = t.kind === null ? "A plain trick" : `A ${t.kind}`;
  const tip = useTip({ title: t.name, line: `${kind}. It adds ${t.adds} to the line.` });
  return (
    <span {...tip} role="img" aria-label={`${t.name}: adds ${t.adds} to the line`} className="display" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 2, width: props.w, minWidth: 0, height: 30, flex: "none", overflow: "hidden", background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke-hair) solid var(--chip-frame)", borderRadius: 4, fontSize: "var(--fs-md)", lineHeight: 1 }}>
      <Glyph name={kindGlyph(t.kind)} size={props.w >= 40 ? 18 : 14} />
      {props.w >= CHIP_NUMBER && <span>+{t.adds}</span>}
    </span>
  );
}

/** The spin dial: degrees and the multiplier; a 720 or more ringed twice. */
function SpinDial(props: { readonly line: LineView }) {
  const v = props.line;
  const line = v.half === 0 ? "No spin yet. Each half turn makes the landing deal a quarter more, and a 720 deals four times the line." : v.seven20 ? `A ${v.degrees}: the landing deals ${Number(v.times.toFixed(2))} times the line, and while you owe it lets your oldest debt go.` : `Spin ${v.degrees}: the landing deals ${Number(v.times.toFixed(2))} times the line. A 720 deals four times.`;
  return (
    <Count glyph="spin" n={v.degrees} valueOf={VALUE.spin} title="Spin" line={line} style={v.seven20 ? { outline: "var(--stroke-heavy) double var(--hot)", outlineOffset: 2, borderRadius: 4 } : undefined}>
      <span style={{ fontSize: "var(--fs-sm)" }}>°{v.half > 0 ? ` ${times(v.times)}` : ""}</span>
    </Count>
  );
}

/** The spot: its shape's glyph, struck out while it is closed. */
function Spot(props: { readonly line: LineView }) {
  const s = props.line.spot;
  const where = SPOT_WORDS[s.shape];
  const line = s.open ? `Where this fight is skated. ${KIND_PLURAL[s.kind]} add ${s.bonus} more here.` : s.ropedBy !== null ? `Where this fight is skated. ${s.ropedBy} has roped it off until he falls.` : "Where this fight is skated. It's eaten: nothing adds more here this fight.";
  const tip = useTip({ title: `This fight's spot: ${where}`, line });
  return (
    <span {...tip} role="img" aria-label={`This fight's spot: ${where}${s.open ? "" : s.ropedBy !== null ? ", roped off" : ", eaten"}`} style={{ position: "relative", display: "inline-flex", opacity: s.open ? 1 : 0.45 }}>
      <Glyph name={spotGlyph(s.shape)} size={24} />
      {!s.open && <span aria-hidden="true" style={{ position: "absolute", left: -2, right: -2, top: "50%", borderTop: "var(--stroke-base) solid currentColor", transform: "rotate(-30deg)" }} />}
    </span>
  );
}

/**
 * The line under her feet. A press on it and a drag onto a foe lands it there (the foe's `data-drop`); a drop anywhere
 * else springs back. With nothing open to land it on, it is not lifted.
 */
export function Line(props: { readonly line: LineView; readonly turn: LineTurn | null; readonly rect: Rect; readonly dealt: boolean; readonly land: (key: ActionKey) => void; readonly blocked: () => boolean }) {
  const v = props.line;
  const ends = landings(props.turn);
  const open = v.tricks.length > 0;
  const tip = useTip({
    title: open ? `Your line: ${v.line}` : "Your line",
    line: open ? (ends.size > 0 ? "Drag it onto the one you want to hit to land it there, or end your turn and it rides on into theirs." : "End your turn and it rides on into theirs.") : "Every trick you play goes in here. Nothing hits until you land it.",
  });
  const lift = (e: ReactPointerEvent<HTMLDivElement>) => {
    tip.onPointerDown(e);
    if (ends.size === 0) return;
    startDrag({
      uid: LINE_UID,
      from: ZONE.line,
      event: e.nativeEvent,
      card: designRect(e.currentTarget),
      blocked: props.blocked,
      onDrop: (_uid, target) => {
        const end = landingAt(ends, target);
        if (end === undefined) return "none";
        props.land(end.key);
        return "taken";
      },
    });
  };
  const { shown, more } = chipsIn(props.rect.w - countsW(v, props.dealt), v.tricks);
  return (
    <div
      {...tip}
      onPointerDown={lift}
      data-zone={ZONE.line}
      data-control={CONTROL.line}
      role="group"
      aria-label={open ? `Your line: ${v.line}` : "Your line"}
      style={{ ...at(props.rect), display: "flex", alignItems: "center", gap: 10, padding: "0 10px", boxSizing: "border-box", whiteSpace: "nowrap", background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke-base) solid var(--ink)", borderRadius: 4, cursor: ends.size > 0 ? "grab" : "default", touchAction: "none", userSelect: "none", zIndex: "var(--z-live)", willChange: "transform" }}
    >
      <Spot line={v} />
      <span data-line-tricks="" style={{ flex: "1 1 auto", minWidth: 0, display: "flex", alignItems: "center", gap: CHIP_GAP }}>
        {shown.tricks.map((t, i) => (
          <TrickChip key={i} trick={t} w={shown.w} />
        ))}
        {more.length > 0 && <MoreChip tricks={more} />}
      </span>
      {props.dealt ? (
        <Count glyph="line" n={v.line} valueOf={VALUE.line} title="The line" line="What your tricks add up to, before spin. Nothing hits until you land it." style={{ fontSize: "var(--fs-xl)" }} />
      ) : (
        <span style={{ minWidth: "2em" }} />
      )}
      {props.dealt && <SpinDial line={v} />}
      {v.ridden > 0 && <Count glyph="ridden" n={v.ridden} valueOf={VALUE.ridden} title="Ridden" line={`Your line has ridden ${v.ridden === 1 ? "a turn" : `${v.ridden} turns`}. Every hit on you is ${v.closing} more until you land it.`} />}
      {v.hold > 0 && <Count glyph="hold" n={v.hold} valueOf={VALUE.hold} title="Hold" line="A hit that would make you bail takes a Hold instead, and the line holds for the rest of their turn." />}
      {v.sand > 0 && <Count glyph="sand" n={`−${v.sand}`} valueOf={VALUE.sand} title="Sand" line={`Your next landing deals ${v.sand} less.`} />}
    </div>
  );
}

/** A claim's attributes on an element that draws nothing: what the page says the end will do. */
function Claim(props: { readonly says: Says }) {
  return <span hidden {...saysAttrs(props.says)} />;
}

/**
 * The claims of one end of the turn: the health it takes off each foe left standing, and the health and coin their turn
 * then takes off her. A foe it fells leaves the fight, so no number of his is there to read after it; the tooltip says
 * he falls.
 */
export function claimsOf(end: End): readonly Says[] {
  const on = [end.key as string];
  return [
    ...end.took.filter((t) => t.hp > 0 && !t.falls).map((t): Says => ({ what: "hits", of: valueField.hp(FIG.foe(t.uid)), n: t.hp, on })),
    ...(end.after === null || end.after.takes === 0 ? [] : [{ what: "costs", of: valueField.hp(FIG.hero), n: end.after.takes, on } satisfies Says]),
    ...(end.after === null || end.after.coin === 0 ? [] : [{ what: "costs", of: VALUE.gold, n: end.after.coin, on } satisfies Says]),
  ];
}

/**
 * What a bail while she owes brings in, as the end that bails says it: the price she weighs riding on with a debt (T7 r1
 * p1 fixer, 2026-12-15; the first-timer's found 1: the tooltip gave the health and coin and no word of the Bailiff).
 */
export const BAIL_OWING = "You owe, so a Bailiff comes for your oldest debt: while he stands, its gift does not work and you draw a card fewer.";

/** What their turn does after an end, in a sentence: the health and coin it takes, what a riding line meets. */
export function afterLine(end: End, name: (uid: number) => string, owes = false, hp: number | null = null): string {
  const a = end.after;
  if (a === null) return "Their next moves are hidden, so you can't know what riding on meets.";
  // An end whose turn of theirs takes all her health ends the run, and says so (T7 r2, first-timer 8: at 8 health the
  // landing and the ride each said "Their turn takes 8 of your health", and neither that she goes down).
  if (hp !== null && a.takes >= hp && hp > 0) return `Their turn takes ${a.takes} of your health, all you have left: you go down, and the run is over.`;
  const meets = a.meets === null ? "" : a.meets.what === "bail" ? ` ${a.meets.by === null ? "A hit" : `${name(a.meets.by)}'s hit`} gets past your Block: you bail, and the line is lost.${owes ? ` ${BAIL_OWING}` : ""}` : a.meets.what === "hold" ? ` ${a.meets.by === null ? "A hit" : `${name(a.meets.by)}'s hit`} gets past your Block, and a Hold keeps the line through their turn.` : " A hit gets past your Block, and Marble Bearings keeps the line.";
  const takes = a.takes === 0 ? "Their turn takes none of your health" : `Their turn takes ${a.takes} of your health`;
  return `${takes}${a.coin > 0 ? ` and ${a.coin} coin` : ""}.${meets}`;
}

/**
 * A foe's landing: a rose ring at its feet with what the line lands for on it, the button that lands it. A 720 that lets
 * a debt go shows the gods' crack on the ring.
 */
export function LandMark(props: { readonly end: End; readonly at: Point; readonly deals: number; readonly name: (uid: number) => string; readonly hp?: number | null }) {
  const e = props.end;
  const took = e.took.map((t) => `${props.name(t.uid)} ${t.falls ? `takes ${t.hp} and falls` : `takes ${t.hp}`}`).join(", then ");
  const lets = e.letsGo === null ? "" : " A 720: the gods let your oldest debt go.";
  // Its title as a person says it (the cold read: "Land on Trooper 1 for 16" did not read cold).
  const tip = useTip({ title: `Land on ${props.name(e.foe ?? 0)}: ${props.deals} damage`, line: `${took === "" ? `It deals ${props.deals}.` : `${took}.`}${lets} ${afterLine(e, props.name, false, props.hp ?? null)}` });
  // Its foe first: a mark never stands at an empty spot (ui/presence.ts), as a plate and an intent wait.
  const arrived = useArrived(FIG.foe(e.foe ?? 0));
  const size = 52;
  return (
    <ActionButton
      actionKey={e.key}
      tip={tip}
      attrs={{ "data-land": FIG.foe(e.foe ?? 0) }}
      style={{ position: "absolute", left: props.at.x - size / 2, top: props.at.y - size / 2, width: size, height: size, minWidth: 0, minHeight: 0, padding: 0, borderRadius: "50%", background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke-heavy) solid var(--hot)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: "var(--z-live)", ...arrivedStyle(arrived) }}
    >
      <span className="display" data-value-of={e.foe === null ? undefined : VALUE.lands(e.foe)} style={{ fontSize: "var(--fs-lg)", lineHeight: 1 }}>
        {props.deals}
      </span>
      {e.letsGo !== null && (
        <span aria-hidden="true" style={{ position: "absolute", right: -10, top: -10, color: "var(--game-uv)" }}>
          <Glyph name="debt" size={22} />
        </span>
      )}
      {claimsOf(e).map((s, i) => (
        <Claim key={i} says={s} />
      ))}
    </ActionButton>
  );
}

/** The sticker's width: the band's right column holds it beside UNDO (table.tsx `END_W`). */
export const STICKER_W = 150;

/** What a ride meets, as the sticker's badge: a bail, a Hold spent, the save, or their moves hidden. */
function meetsGlyph(end: End | null): GlyphName | null {
  if (end === null) return null;
  if (end.after === null) return "unknown";
  return end.after.meets === null ? null : end.after.meets.what === "bail" ? "bail" : end.after.meets.what === "hold" ? "hold" : "relic";
}

/**
 * Why she cannot ride, in two or three words drawn over the sticker while it is off (Grabbed, Whistled, or the pack's own
 * refusal): a disabled control that moves the turn on says why on the screen, not only in its tooltip (L100;
 * screen.pending-choice, the integrator 2026-12-14). Her mark's chip says the same under her plate.
 */
export function offWords(line: Pick<LineView, "grabbedBy" | "whistled"> | null): string {
  if (line?.grabbedBy != null) return "Grabbed: land on him";
  if (line?.whistled === true) return "Whistled: land the line";
  return "Can't ride: land the line";
}

/** How a turn with a line open ends while she cannot ride: the line landed on one of them. */
export const LAND_TO_END = "Drag your line onto one of them, or press the ring at its feet, to land it and end your turn.";

/**
 * The kicktail sticker: the end of the turn that is not a landing. It carries `turn.sticker` (the newest turn's: the
 * control is what is legal now), says "End turn", with the ride's glyph while a line is open, and claims the
 * health their turn takes. Off with why while she cannot ride with a line open.
 */
export function Sticker(props: { readonly turn: LineTurn | null; readonly open: boolean; readonly name: (uid: number) => string; readonly offWords?: string; readonly over?: boolean; readonly owes?: boolean; readonly hp?: number | null }) {
  const whyId = useId();
  const key = props.turn?.sticker ?? null;
  const end = key === null ? null : (props.turn?.ends.find((x) => x.key === key) ?? null);
  const kind = key === null ? null : readEnd(key);
  const ride = kind?.t === "ride" || (key === null && props.open);
  // 2026-12-15 (T7 r1 p1, the rules looker's found 4; L61-dress): the control that ends the turn keeps its plain words,
  // "End turn" (the bible's `fight/end-turn`), whatever the line; a ride is drawn beside them by its glyph and said in
  // its tooltip. "Ride on" on it read as no end of the turn to two of three cold readers.
  const label = "End turn";
  // While the fight's last landing replays, the newest state holds no fight: the sticker says so, not that she cannot ride.
  const over = props.over === true && key === null;
  // Off with a line open, it says how the turn ends instead: by a landing (T7 r2, first-timer 7: Whistled, END TURN went
  // grey and nothing said how to end the turn).
  const why = props.turn?.noRide ?? "You can't ride now.";
  const off = over ? "The fight is over." : key === null && props.open ? (/\bland\b/i.test(why) ? why : `${why} ${LAND_TO_END}`) : null;
  const hp = props.hp ?? null;
  const line = off ?? (end === null ? "Ends your turn." : ride ? `Ends your turn with the line still open: it rides into their turn. ${afterLine(end, props.name, props.owes === true, hp)}` : `Ends your turn. ${afterLine(end, props.name, props.owes === true, hp)}`);
  const tip = useTip({ title: ride ? "End turn: ride on" : label, line, key: "E" });
  const badge = meetsGlyph(end);
  const button = (
    <ActionButton
      actionKey={key}
      tip={tip}
      reason={off ?? undefined}
      moveOn="end-turn"
      control={CONTROL.endTurn}
      attrs={off === null ? undefined : { "aria-describedby": whyId }}
      style={{ position: "relative", width: STICKER_W, minWidth: STICKER_W, minHeight: 64, padding: "0 8px 0 24px", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 5, fontSize: "var(--fs-lg)", whiteSpace: "nowrap", borderRadius: "34px 10px 10px 34px", ...(off === null ? { background: "var(--hot)", color: "var(--on-hot)", border: "var(--stroke-base) solid var(--ink)" } : { background: "var(--ink)", color: "var(--hot)", border: "var(--stroke-base) dashed var(--hot)" }) }}
    >
      {/* The kicktail's two truck bolts. */}
      <span aria-hidden="true" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", display: "flex", flexDirection: "column", gap: 10 }}>
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor" }} />
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor" }} />
      </span>
      {ride && <Glyph name="ride" size={18} />}
      <span className="display">{label}</span>
      {badge !== null && (
        <span aria-hidden="true" style={{ position: "absolute", right: -8, top: -12, display: "inline-flex", padding: 2, borderRadius: "50%", background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke-base) solid var(--ink)" }}>
          <Glyph name={badge} size={20} />
        </span>
      )}
      {end !== null && claimsOf(end).map((s, i) => <Claim key={i} says={s} />)}
    </ActionButton>
  );
  if (off === null) return button;
  return (
    <span style={{ position: "relative", display: "inline-flex" }}>
      {button}
      <span id={whyId} style={{ position: "absolute", right: 0, bottom: "calc(100% + 8px)", whiteSpace: "nowrap", padding: "2px 8px", fontSize: "var(--fs-md)", background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke-base) solid var(--ink)", borderRadius: 6 }}>
        {over ? "Fight over" : (props.offWords ?? "Can't ride: land the line")}
      </span>
    </span>
  );
}
