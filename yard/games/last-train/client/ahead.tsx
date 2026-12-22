// What the turn as it is laid out now will do, on the fight's page (mechanics/train/forecast.ts `turnAhead`): the health
// each foe is left with on its own bar, who falls, what Daisy is left with, the Heat, the Drag and the Cinders; and
// behind one toggle, or on the hover of one carriage, the working: what each carriage deals, what Block takes of each
// hit first, what a carriage takes, what is left for Daisy.
//
// 2026-12-21, the owner, of another game of his: "they give precise combat calculations and let you undo, since a lot
// of people will be playing it as a beginner"; "there should be a toggle for it or you have to hover over to see what
// exactly will happen... in addition to the summary." So the summary is always drawn and small, and the working is one
// control away. Every number here is the engine's own end of the turn played on a copy; the page adds none.

import type { CSSProperties } from "react";
import type { ActionKey, PlateModel, Point, Rect } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { CarWork, FoeHit } from "../mechanics/train/forecast.ts";
import type { Whistle } from "../mechanics/types.ts";
import type { FightObs, Lay, Model, TurnAhead } from "./shape.tsx";
import { pageObs } from "./shape.tsx";

// ---- which turn is read ----------------------------------------------------------------------------------------------

/** An end of the turn the page may ask for: the lays, a card laid over a loaded carriage at once (Swing Coupling) or played first, and where the lever stands. */
export type End = Whistle & { readonly swing?: Lay; readonly play?: ActionKey };

/** A card held where it would be laid, or where it would be played: the action a release there makes. */
export type Held = { readonly lay: Lay } | { readonly play: ActionKey };

type Reader = (e: End) => TurnAhead | null;
const READERS = new WeakMap<FightObs, { readonly read: Reader; readonly had: Map<string, TurnAhead | null> }>();

/** Keeps the engine's reader beside the fight it reads (engine.tsx `fightOf`): the page holds no state of the engine's. */
export function keepAhead(fight: FightObs, read: Reader): void {
  READERS.set(fight, { read, had: new Map() });
}

/** What another end of this turn would do: a card held over a carriage or a foe, before it is let go. Null for one the train refuses. */
export function aheadWith(fight: FightObs, e: End): TurnAhead | null {
  const r = READERS.get(fight);
  if (r === undefined) return null;
  const key = `${e.lays.map((l) => `${l.card}@${l.flatcar}`).join(",")}|${e.swing === undefined ? "" : `${e.swing.card}@${e.swing.flatcar}`}|${e.play ?? ""}|${e.lever}`;
  let a = r.had.get(key);
  if (a === undefined) r.had.set(key, (a = r.read(e)));
  return a;
}

/**
 * What the pointer or the focus rests on, that changes what is shown: a control that ends the turn, a carriage, a foe.
 * HIGHBALL is rested on in one turn (`turn`): it goes as it is pressed, and the next turn's is another button.
 */
export type Rest = { readonly on: "highball"; readonly turn: number } | { readonly on: "carriage"; readonly flatcar: number } | { readonly on: "foe"; readonly uid: number };

/**
 * The turn the page shows now: the one being played out once it is ended (its numbers stay until the player's next
 * choice), else a card held over a carriage, a foe or the ground as if it were let go there, else HIGHBALL's while the
 * player rests on it, else END TURN's. Null while something else plays, and off a turn.
 */
export function shownAhead(m: Model, rest: Rest | null, held: Held | null, coupled: (flatcar: number) => boolean): TurnAhead | null {
  // While a card he played plays out, what the turn leaves is already the turn with it played. Regression (played,
  // 2026-12-21): the plate of a dog his Headbutt had just felled went on saying it would be left with 4.
  const o = m.ending === undefined && m.shell.busy && m.shell.replayKind === "own" ? m.obs : pageObs(m);
  const f = o?.fight ?? null;
  if (o === null || f === null) return null;
  if (m.ending !== undefined) return m.ending === "highball" ? f.highball : f.end;
  const newest = m.obs?.inner.screen.view === "encounter" ? m.obs.inner.screen.turn : null;
  if (newest === null || m.view?.inner.encounter?.turn !== newest || (m.shell.busy && m.shell.replayKind !== "own")) return null;
  if (held !== null) {
    const a = "play" in held ? aheadWith(f, { lays: o.lays, lever: "end", play: held.play }) : coupled(held.lay.flatcar) ? aheadWith(f, { lays: o.lays, lever: "end", swing: held.lay }) : aheadWith(f, { lays: [...o.lays, held.lay], lever: "end" });
    if (a !== null) return a;
  }
  return rest?.on === "highball" && rest.turn === newest && f.highball !== null ? f.highball : f.end;
}

// ---- the plates -------------------------------------------------------------------------------------------------------

/** The glyph of a figure that falls. */
export const FALLS = "falls";

/** What a foe's plate says the turn leaves it: its health where it changes, the skull where it falls, "≤" where that is only the most it can be. */
export function foeAfter(a: TurnAhead | null, uid: number, hp: number): PlateModel["after"] {
  const f = a?.foes[String(uid)];
  if (f === undefined) return undefined;
  if (f.falls !== null) return { hp: 0, glyph: FALLS };
  if (!f.sure) return { hp: f.n, mark: "≤" };
  return f.n === hp ? undefined : { hp: f.n };
}

/** The same for Daisy, said whether or not it changes: that nothing reaches her is what a player lays Block for. */
export function daisyAfter(a: TurnAhead | null): PlateModel["after"] {
  if (a === null) return undefined;
  if (a.daisy.falls) return { hp: 0, glyph: FALLS };
  return a.daisy.sure ? { hp: a.daisy.n } : { hp: null, mark: "?" };
}

/** A foe's plate's words for it. */
export function foeAfterLine(a: TurnAhead | null, uid: number): string {
  const f = a?.foes[String(uid)];
  if (f === undefined) return "";
  if (f.falls === "before") return " This turn: it falls before it can act.";
  if (f.falls === "after") return " This turn: it acts, and then your train fells it.";
  return f.sure ? ` After this turn: ${f.n}.` : ` After this turn: ${f.n} or less.`;
}

/** Daisy's. */
export function daisyAfterLine(a: TurnAhead | null): string {
  if (a === null) return "";
  if (a.daisy.falls) return " This turn: she falls.";
  if (a.daisy.unseen) return " After this turn: you can't tell. One of them hides what it will do.";
  return a.daisy.sure ? ` After this turn: ${a.daisy.n}.` : ` After this turn: ${a.daisy.n} or less, by what you draw.`;
}

/** Whether a foe never acts this turn: it falls first. */
export const neverActs = (a: TurnAhead | null, uid: number): boolean => a?.foes[String(uid)]?.falls === "before";

/** A count's number then, where it changes: the Heat, the Drag. "?" where the turn does not say. */
export function countAfter(now: number, then: { readonly n: number; readonly sure: boolean } | null): string | null {
  if (then === null) return null;
  if (!then.sure) return "?";
  return then.n === now ? null : String(then.n);
}

// ---- one carriage's work ---------------------------------------------------------------------------------------------

/** One thing a carriage does this turn, as a chip: its glyph and what it says beside it. */
export type WorkChip = { readonly glyph: string; readonly text: string };

/** Numbers as a person adds them: "12", "12 ×2", "12+6". */
export function sumWords(ns: readonly number[]): string {
  if (ns.length === 0) return "0";
  if (ns.every((n) => n === ns[0])) return ns.length === 1 ? String(ns[0]) : `${ns[0]} ×${ns.length}`;
  return ns.length <= 3 ? ns.join("+") : String(ns.reduce((a, b) => a + b, 0));
}

/** Everything one card's carriage does this turn, as chips, in the order a card lists them. */
export function workOf(cars: readonly CarWork[], card: number): readonly WorkChip[] {
  const mine = cars.filter((w) => w.card === card);
  const of = (f: (w: CarWork) => number): number[] => mine.map(f).filter((n) => n > 0);
  const deals = mine.flatMap((w) => w.deals.map((d) => d.n));
  const heat = of((w) => w.heat);
  const block = of((w) => w.block);
  const draws = of((w) => w.draws);
  const energy = of((w) => w.energy);
  return [
    ...(deals.length === 0 ? [] : [{ glyph: "hit", text: sumWords(deals) }]),
    ...(heat.length === 0 ? [] : [{ glyph: "heat", text: `+${sumWords(heat)}` }]),
    ...(block.length === 0 ? [] : [{ glyph: "guard", text: sumWords(block) }]),
    ...(draws.length === 0 ? [] : [{ glyph: "draw", text: sumWords(draws) }]),
    ...(energy.length === 0 ? [] : [{ glyph: "energy", text: `+${sumWords(energy)}` }]),
  ];
}

const WHEN: Readonly<Record<CarWork["when"], string>> = { laid: "As you end the turn", highball: "In the highball", burnUp: "As it burns up", foes: "As a carriage is lost", pass: "Next turn's pass" };

/** One carriage's working in words, for its tooltip: each time it activates, and what that does. */
export function workLine(cars: readonly CarWork[], card: number, foe: (uid: number) => string): string {
  const mine = cars.filter((w) => w.card === card);
  const said = mine.map((w) => {
    const to = new Map<number, number>();
    for (const d of w.deals) to.set(d.foe, (to.get(d.foe) ?? 0) + d.n);
    const parts = [
      ...[...to].map(([uid, n]) => `${n} to ${foe(uid)}`),
      ...(w.heat > 0 ? [`${w.heat} Heat`] : []),
      ...(w.block > 0 ? [`${w.block} Block`] : []),
      ...(w.draws > 0 ? [w.draws === 1 ? "a card" : `${w.draws} cards`] : []),
      ...(w.energy > 0 ? [`${w.energy} energy`] : []),
    ];
    return parts.length === 0 ? null : `${WHEN[w.when]}: ${parts.join(", ")}.`;
  }).filter((x): x is string => x !== null);
  return said.length === 0 ? "" : ` ${said.join(" ")}`;
}

/** A carriage's chips, stood over its card and growing up from it. */
export function CarriageWork(props: { readonly chips: readonly WorkChip[]; readonly over: Rect; readonly gap: number }) {
  if (props.chips.length === 0) return null;
  const cx = props.over.x + props.over.w / 2;
  return (
    <span data-work="" aria-hidden="true" style={{ position: "absolute", left: cx, top: props.over.y - props.gap, transform: "translate(-50%, -100%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, pointerEvents: "none", zIndex: "var(--z-live)" }}>
      {props.chips.map((c) => (
        <span key={c.glyph} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, padding: "1px 5px", borderRadius: 5, background: "var(--plate)", color: "var(--on-plate)", border: "1px solid var(--game-ring)", fontSize: 15, lineHeight: 1.1, whiteSpace: "nowrap" }}>
          <Glyph name={c.glyph} size={14} />
          <span>{c.text}</span>
        </span>
      ))}
    </span>
  );
}

/** Lines from carriages to the foes they hit this turn, an arrowhead at each foe: under the intents, whose numbers they would cross out. */
export function WorkLines(props: { readonly lines: readonly { readonly from: Point; readonly to: Point }[]; readonly w: number; readonly h: number }) {
  if (props.lines.length === 0) return null;
  return (
    <svg data-work-lines={props.lines.length} aria-hidden="true" width={props.w} height={props.h} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "calc(var(--z-live) - 1)", overflow: "visible" }}>
      {props.lines.map(({ from, to }, i) => {
        const a = Math.atan2(to.y - from.y, to.x - from.x);
        const tip = (d: number): string => `${to.x - Math.cos(a + d) * 14} ${to.y - Math.sin(a + d) * 14}`;
        const d = `M${from.x} ${from.y}L${to.x} ${to.y}M${tip(0.45)}L${to.x} ${to.y}L${tip(-0.45)}`;
        return (
          <g key={i} style={{ fill: "none", strokeLinecap: "round", strokeLinejoin: "round" }}>
            <path d={d} style={{ stroke: "var(--plate)", strokeWidth: 6, opacity: 0.7 }} />
            <path d={d} style={{ stroke: "var(--game-ring)", strokeWidth: 3 }} />
          </g>
        );
      })}
    </svg>
  );
}

// ---- what comes at her ------------------------------------------------------------------------------------------------

/** One row of the working of what comes at Daisy: a hit, or what the boiler or the Cinders burn. */
export type ComesRow = { readonly from: string; readonly glyph: string; readonly amount: number; readonly blocked: number; readonly car: FoeHit["car"]; readonly reached: number };

/** Every loss the turn brings, in the order it comes. */
export function comesOf(a: TurnAhead, foe: (uid: number) => string): readonly ComesRow[] {
  const d = a.daisy;
  return [
    ...(d.boiler > 0 ? [{ from: "Boiler", glyph: "heat", amount: d.boiler, blocked: 0, car: null, reached: d.boiler }] : []),
    ...(d.cinders > 0 ? [{ from: "Cinders", glyph: "cinder", amount: d.cinders, blocked: 0, car: null, reached: d.cinders }] : []),
    ...a.acts.flatMap((x) => x.hits.map((h) => ({ from: foe(x.foe), glyph: h.car === null ? "hit" : "car-hit", amount: h.amount, blocked: h.blocked, car: h.car, reached: h.reached }))),
  ];
}

/** The working's table: the most it is wide (the longest name whole: "The Hangman Express"), its row's height, and its height for `n` rows. */
export const COMES = { w: 400, row: 24, pad: 8 } as const;
/** About how wide it stands for these rows: its longest name, and its four columns. */
export const comesWidth = (rows: readonly ComesRow[]): number => Math.min(COMES.w, Math.max(90, ...rows.map((r) => r.from.length * 8.4)) + 34 * 3 + 64 + 4 * 6 + 22);
export const comesHeight = (rows: number): number => (rows === 0 ? 0 : COMES.row * (rows + 1) + 2 * COMES.pad);

/** The most rows drawn; the rest are summed in a last one. */
const COMES_MOST = 6;

/**
 * What comes at Daisy, hit by hit: the hit, what her Block takes of it first, what a carriage takes and is lost for, and
 * what is left for her.
 */
export function Comes(props: { readonly rows: readonly ComesRow[]; readonly rect: { readonly x: number; readonly y: number; readonly w: number } }) {
  const rows = props.rows.length <= COMES_MOST ? props.rows : [...props.rows.slice(0, COMES_MOST - 1), props.rows.slice(COMES_MOST - 1).reduce((s, r) => ({ from: "The rest", glyph: "hit", amount: s.amount + r.amount, blocked: s.blocked + r.blocked, car: null, reached: s.reached + r.reached }))];
  if (rows.length === 0) return null;
  const cell: CSSProperties = { textAlign: "right", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" };
  const head: CSSProperties = { display: "inline-flex", justifyContent: "flex-end", alignItems: "center" };
  const dim = (n: number): CSSProperties => (n === 0 ? { opacity: 0.35 } : {});
  return (
    <div data-region="comes" role="table" aria-label="What comes at Daisy this turn" className="plate" style={{ position: "absolute", left: props.rect.x, top: props.rect.y, width: "max-content", maxWidth: COMES.w, padding: `${COMES.pad}px 10px`, boxSizing: "border-box", borderRadius: 6, zIndex: "var(--z-live)", display: "grid", gridTemplateColumns: "minmax(90px, max-content) 34px 34px 64px 34px", columnGap: 6, gridAutoRows: COMES.row, alignItems: "center", fontSize: 16, lineHeight: 1 }}>
      <span />
      <span style={head}><Glyph name="hit" size={16} title="The hit" /></span>
      <span style={head}><Glyph name="guard" size={16} title="Block takes" /></span>
      <span style={head}><Glyph name="flatcar" size={18} title="A carriage takes" /></span>
      <span style={head}><Glyph name="health" size={16} title="Daisy takes" /></span>
      {rows.map((r, i) => (
        <span key={i} role="row" style={{ display: "contents" }}>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.from}</span>
          <span style={cell}>{r.amount}</span>
          <span style={{ ...cell, ...dim(r.blocked) }}>{r.blocked}</span>
          <span style={{ ...cell, ...dim(r.car?.took ?? 0) }}>{r.car === null ? "0" : <><small style={{ opacity: 0.75 }}>no. {r.car.flatcar} </small>{r.car.took}</>}</span>
          <span style={{ ...cell, fontWeight: 700, ...dim(r.reached) }}>{r.reached}</span>
        </span>
      ))}
    </div>
  );
}

// ---- small marks on the board -----------------------------------------------------------------------------------------

/** The sight on the foe the carriages hit first, where there is more than one to hit. */
export const SIGHT = 26;
export function Sight(props: { readonly plate: Rect; readonly line: string }) {
  const tip = useTip({ title: "Your carriages hit this one first", line: props.line }, { focusable: false });
  return (
    <span {...tip} data-sight="" role="img" aria-label="Your carriages hit this one first" style={{ ...at({ x: props.plate.x + props.plate.w - SIGHT - 6, y: props.plate.y - SIGHT / 2 - 2, w: SIGHT, h: SIGHT }), zIndex: "calc(var(--z-live) + 1)", display: "grid", placeItems: "center", borderRadius: "50%", background: "var(--plate)", color: "var(--game-ring)", border: "2px solid var(--game-ring)" }}>
      <Glyph name="aim" size={18} />
    </span>
  );
}
