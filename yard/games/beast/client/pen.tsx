// The pen's furniture on the fight page (the T7 fight unit, 2026-12-11; synthesis 2.4 and 2.8; asks T3-pen-screen,
// T3-pen-cage, T3-pen-push): one plate by the play disc with the pen's numbers (its bars over the push at the press,
// the days as his tally, the pot and Hype, the powers down, the bursts so far, what the press will do), the door's
// switch, the play disc that ends the turn, the hits after the press, and the hero's open dares. Numbers and glyphs at
// rest; every sentence is behind a hover (L74). The play disc's label says "End turn" (LN17, LN24); its tooltip and its
// accessible name say what the press will do ("End turn: shut the door on two", ask T4-door-heads met on the screen).
//
// Colours are the skin's: the shell's tokens, his chalk as the frame's mark (`--frame-mark`, the face's ring and the Route
// line's ink, which is his), the Site's steel as a button's own inks.

import type { CSSProperties, ReactNode } from "react";
import type { ActionKey, Legal, Rect } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { numberWord } from "../mechanics/pen/words.ts";
import { look } from "./art.tsx";
import type { DareView, Door, DoorPlan, GlyphName, PenShown, PenTurn, PlayPreview, Shape } from "./shape.tsx";
import { CONTROL, KEY, VALUE } from "./shape.tsx";

/** His chalk: the frame's mark (his pink), else the skin's hot ink. */
export const CHALK = "var(--frame-mark, var(--hot))";

/** The key that presses the play disc (fight.tsx `fightKeys`), named in its tooltip. */
export const PRESS_KEY = "E";

const bars = (n: number): string => (n === 1 ? "bar" : "bars");
const days = (n: number): string => (n === 1 ? "day" : "days");
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

/** "the moth", "the moth and a chair", "three things": a list of names as a person says it. */
export function namesSaid(names: readonly string[]): string {
  if (names.length === 0) return "";
  if (names.length > 3) return `${numberWord(names.length)} things`;
  return names.length === 1 ? names[0]! : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]!}`;
}

/** A drawing made in code (art.tsx `look`), as markup in a box: his tally, the open door over a held thing. */
export function DrawnBox(props: { readonly svg: string; readonly w: number; readonly h: number; readonly style?: CSSProperties; readonly attrs?: Readonly<Record<string, string>> }) {
  return <span {...props.attrs} aria-hidden="true" style={{ display: "inline-block", width: props.w, height: props.h, lineHeight: 0, flex: "none", pointerEvents: "none", ...props.style }} dangerouslySetInnerHTML={{ __html: props.svg }} />;
}

/** A glyph and its number, its words a tooltip; a number the page draws for the engine names its field (`field`). */
export function Count(props: { readonly glyph: GlyphName; readonly n: number | string | null; readonly tip: TipWords; readonly field?: string | undefined; readonly hot?: boolean; readonly ghost?: number | null; readonly attrs?: Readonly<Record<string, string>>; readonly lead?: ReactNode }) {
  const tip = useTip(props.tip);
  const label = props.n === null ? props.tip.title : `${props.tip.title}. ${props.tip.line}`;
  return (
    <span {...tip} {...props.attrs} role="img" aria-label={label} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, whiteSpace: "nowrap", color: props.hot === true ? CHALK : "inherit" }}>
      {props.lead ?? <Glyph name={props.glyph} size={20} />}
      {props.n !== null && <span data-value-of={props.field}>{props.n}</span>}
      {props.ghost !== undefined && props.ghost !== null && <Ghost n={props.ghost} />}
    </span>
  );
}

/** What a card held or pointed at would make a number (`PlayPreview`): drawn after it, dashed, and never read as the number. */
export function Ghost(props: { readonly n: number; readonly style?: CSSProperties }) {
  return (
    <span data-preview="" style={{ fontSize: "0.8em", padding: "0 3px", border: `1.5px dashed ${CHALK}`, borderRadius: 4, color: "inherit", ...props.style }}>
      →{props.n}
    </span>
  );
}

// ---- the press, in words ---------------------------------------------------------------------------------------------

/** What the press will do with a door, in a sentence or two, for the play disc's tooltip: who runs, the pen, the door, the hits. */
export function forecastLine(plan: DoorPlan, pen: Pick<PenShown, "bars" | "holds" | "pushAtPress" | "short" | "forcedShut">, nameOf: (uid: number) => string): string {
  const out: string[] = [];
  const runs = plan.runs.filter((u) => !plan.lured.includes(u)).map(nameOf);
  if (runs.length > 0) out.push(`${cap(namesSaid(runs))} ${runs.length === 1 ? "runs" : "run"} into the pen.`);
  if (plan.lured.length > 0) out.push(`The pot brings in ${namesSaid(plan.lured.map(nameOf))}.`);
  if (plan.locks) out.push("The door has a hundred days on it, so it locks by itself.");
  else if (plan.bursts) out.push(`The pen bursts: ${pen.pushAtPress} against ${pen.holds} ${bars(pen.holds)}, and everything in it gets out.`);
  else if (pen.short) out.push(`The pen is short: ${pen.pushAtPress} against ${pen.holds} ${bars(pen.holds)}.`);
  else if (plan.runs.length + plan.held.length + plan.caught.length > 0) out.push(`The pen holds: ${pen.holds} ${bars(pen.holds)} against a push of ${pen.pushAtPress}.`);
  if (plan.caught.length > 0) out.push(`The door shuts on ${namesSaid(plan.caught.map(nameOf))}${pen.forcedShut && plan.door === "hold" ? ", whatever you choose" : ""}.`);
  if (plan.held.length > 0) out.push(`${cap(namesSaid(plan.held.map(nameOf)))} ${plan.held.length === 1 ? "stays" : "stay"} behind the door and ${plan.held.length === 1 ? "loses its" : "lose their"} next move.`);
  if (plan.clears) out.push("That clears the room.");
  else if (plan.hits.total > 0 || plan.hits.unknown) out.push(hitsLine(plan.hits));
  return out.length === 0 ? "Nothing runs in, and nothing is in the pen." : out.join(" ");
}

/** The hits after the press, in a sentence. */
export function hitsLine(h: DoorPlan["hits"]): string {
  const hidden = h.unknown ? " A hidden move may add more." : "";
  if (h.total === 0) return `Then the things move.${hidden}`;
  if (h.afterBlock === h.total) return `Then the things hit you for ${h.total}.${hidden}`;
  if (h.afterBlock === 0) return `Then the things hit you for ${h.total}, and your Block takes all of it.${hidden}`;
  return `Then the things hit you for ${h.total}, and ${h.afterBlock} gets past your Block.${hidden}`;
}

/**
 * What the pen's view says of the turn after a held press, and of the next shut (T5 r4, M5 and M3; the module unit adds
 * these to `PenView`): read where present, so the page says them as soon as the pen does.
 */
export type PenAhead = { readonly cutNext?: number; readonly rattleNext?: number; readonly barsNext?: number; readonly pushNext?: number; readonly shutKeepsBars?: boolean };

/** Each setting of the door, as its switch says it: its word, its glyph, and what it does. */
export const DOOR: Readonly<Record<Door, { readonly word: string; readonly glyph: GlyphName; readonly tip: TipWords }>> = {
  hold: { word: "Held", glyph: "held", tip: { title: "Hold the door", line: "Whatever is in the pen stays in it. Each one loses its next move and rattles bars off, and each bar it takes chalks a day on the door." } },
  shut: { word: "Shut", glyph: "shut", tip: { title: "Shut the door", line: "Everything in the pen is caught as one cell. Its bars go with it, and a new pen stands with none." } },
};

/** A setting's words for this pen: a shut says whether its bars go with the cell (M3: said before the shut). */
export function doorTip(door: Door, pen: PenShown & PenAhead): TipWords {
  if (door === "shut" && pen.shutKeepsBars === true) return { title: DOOR.shut.tip.title, line: "Everything in the pen is caught as one cell. The Old Padlock keeps its bars standing for the next pen." };
  return DOOR[door].tip;
}

/** With the door held, what the things' turn does to the bars before your next turn (M5), or null when the pen does not say. */
export function nextTurnLine(pen: PenShown & PenAhead): string | null {
  if (pen.barsNext === undefined || pen.pushNext === undefined) return null;
  const off: string[] = [];
  if ((pen.cutNext ?? 0) > 0) off.push(`${pen.cutNext} cut down`);
  if ((pen.rattleNext ?? 0) > 0) off.push(`${pen.rattleNext} rattled off, a day chalked for each`);
  const lost = off.length === 0 ? "" : ` (${off.join(", ")})`;
  return `Held, ${pen.barsNext} ${bars(pen.barsNext)} stand at your next turn${lost}, against a push of ${pen.pushNext}.`;
}

/** Why the menu offers one setting only, for its hover. */
export function oneDoorWhy(door: Door, pen: Pick<PenShown, "locks" | "forcedShut" | "short" | "bursts">, plan: DoorPlan | null): string {
  if (door === "shut") {
    if (plan?.locks === true || pen.locks) return "The door has a hundred days on it, so it locks by itself when you end the turn.";
    if (pen.forcedShut) return "The Hall Monitor shuts the door when you end this turn, whatever you choose.";
    return "The door shuts when you end this turn.";
  }
  if (plan?.bursts === true || pen.bursts) return "The pen will burst when you end the turn, so the door can't be shut.";
  if (pen.short) return "The pen is short of its push, so the door can't be shut.";
  return "Nothing is in the pen or running in, so there's nothing to shut.";
}

// ---- the pen's plate -------------------------------------------------------------------------------------------------------

/** What the press will do to the pen with the door in force, as a glyph at the plate's end, or null for a pen that holds. */
export function outcomeOf(pen: Pick<PenShown, "short" | "walksOut">, plan: DoorPlan | null, preview: PlayPreview | null): { readonly glyph: GlyphName; readonly tip: TipWords } | null {
  const locks = preview?.locks ?? plan?.locks ?? false;
  const bursts = preview?.bursts ?? plan?.bursts ?? false;
  if (locks) return { glyph: "lock", tip: { title: "The door locks", line: "It has a hundred days on it: when you end the turn it locks by itself on whatever is in the pen." } };
  if (bursts) return { glyph: "burst", tip: { title: "The pen bursts", line: "When you end the turn the push is more than the bars: the bars are gone, and everything in it gets out with its Fright kept." } };
  if (pen.short) return { glyph: "still", tip: { title: "The pen is short", line: pen.walksOut ? "It can't hold its push and won't burst. Its rattle takes the last bar, so everything in it walks out." : "It can't hold its push and won't burst: the door can't be shut, and what's in it keeps its move." } };
  if (plan?.clears === true) return { glyph: "cage", tip: { title: "The room clears", line: "The door shuts on the last of them." } };
  return null;
}

/**
 * The pen's one plate (2.8: "the pen is one however many stand in it"): its bars over the push at the press, the days
 * as his tally, the pot and Hype once the deck names them, the powers down, the cells shut, the bursts so far, and what
 * the press does. A card held or pointed at shows what it would make the bars and the push (`preview`).
 */
export function PenPlate(props: { readonly pen: PenShown; readonly plan: DoorPlan | null; readonly preview: PlayPreview | null; readonly spot: Rect }) {
  const p = props.pen;
  const pv = props.preview;
  const ghost = (now: number, then: number | undefined) => (then === undefined || then === now ? null : then);
  const holdsMore = p.holds > p.bars ? ` The days add ${p.holds - p.bars} more the rattle can't take.` : "";
  const bursting = (pv?.bursts ?? props.plan?.bursts ?? p.bursts) === true;
  const ahead = (props.plan?.door ?? "hold") === "hold" && !bursting ? nextTurnLine(p) : null;
  const out = outcomeOf(p, props.plan, pv);
  const lockSaid = p.lockAt === null ? `Every ${p.barEvery ?? 10} days make a bar the rattle can't take.` : p.days >= p.lockAt ? "When you end the turn the door locks by itself on whatever is in the pen." : `At ${p.lockAt} the door locks by itself on whatever is in the pen.`;
  return (
    <div data-region="pen" role="group" aria-label="The pen" className="plate" style={{ ...at(props.spot), display: "flex", alignItems: "center", gap: 14, padding: "4px 12px", background: "var(--plate)", color: "var(--on-plate)", border: "var(--stroke-hair) solid var(--plate-frame)", borderRadius: "var(--radius)", fontSize: "var(--fs-lg)", zIndex: "var(--z-live)" }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
        <Count glyph="bars" n={p.bars} field={VALUE.bars} ghost={ghost(p.bars, pv?.bars)} tip={{ title: `Bars ${p.bars}`, line: `The pen holds while its bars are at least what's inside pushes with.${holdsMore}${ahead === null ? "" : ` ${ahead}`}` }} />
        <span aria-hidden="true" style={{ opacity: 0.6 }}>
          /
        </span>
        <Count glyph="push" n={p.pushAtPress} field={VALUE.pushAtPress} hot={bursting} ghost={ghost(p.pushAtPress, pv?.pushAtPress)} tip={{ title: `Push ${p.pushAtPress} as the turn ends`, line: `What everything in the pen will push the bars with once you end the turn: ${p.push} now, and whatever runs in.` }} />
      </span>
      <Count glyph="days" n={p.days} field={VALUE.days} lead={p.days === 0 ? undefined : <DrawnBox svg={look.tally(Math.min(p.days, 10))({ w: 30, h: 22 })} w={30} h={22} />} tip={{ title: `${cap(numberWord(p.days))} ${days(p.days)} on the door`, line: `Each bar a held thing rattles off chalks a day. ${lockSaid}` }} />
      {(p.pot > 0 || p.potNamed) && <Count glyph="pot" n={p.pot} field={VALUE.pot} tip={{ title: `The pot ${p.pot}`, line: "When you end the turn it pays what a loose thing is short of its nerve, nearest first, and that thing comes in." }} />}
      {(p.hype > 0 || p.hypeNamed) && <Count glyph="hype" n={p.hype} field={VALUE.hype} tip={{ title: `Hype ${p.hype}`, line: "The cards that read Hype grow with it." }} />}
      {p.megaphone && <Count glyph="megaphone" n={null} tip={{ title: "Megaphone", line: "For the rest of the fight, each card you aim at a thing also frightens it by your Hype." }} />}
      {p.chain > 0 && <Count glyph="chain" n={p.chain} tip={{ title: "Everybody Back In", line: `For the rest of the fight, each thing that runs in frightens every loose thing ${p.chain} for each thing in the pen.` }} />}
      {p.still && <Count glyph="still" n={null} tip={{ title: "Hold the Door", line: "Nothing rattles this turn." }} />}
      {p.cells > 0 && <Count glyph="cage" n={p.cells} field={VALUE.cells} tip={{ title: `${cap(numberWord(p.cells))} ${p.cells === 1 ? "cell" : "cells"} shut`, line: `${cap(numberWord(p.caught))} caught this fight.` }} />}
      {p.burstsSoFar !== undefined && p.burstsSoFar > 0 && <Count glyph="burst" n={p.burstsSoFar} attrs={{ "data-bursts": String(p.burstsSoFar) }} tip={{ title: `The pen has burst ${p.burstsSoFar === 1 ? "once" : `${numberWord(p.burstsSoFar)} times`}`, line: "Each burst this fight costs more than the last." }} />}
      {out !== null && (
        <span style={{ marginLeft: "auto" }}>
          <Count glyph={out.glyph} n={null} hot={out.glyph === "burst" || out.glyph === "lock"} attrs={{ "data-at-press": out.glyph }} tip={out.tip} />
        </span>
      )}
    </div>
  );
}

// ---- the door's switch, the play disc and the hits after it -------------------------------------------------------------

const SEG: CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center", gap: 6, width: "100%", minHeight: 0, flex: 1, padding: "0 8px", fontSize: "var(--fs-lg)", textTransform: "none", borderRadius: "var(--radius)" };

/**
 * The door's two settings on the pen (2.4): with two offered, each a control that sets it (`door:<d>`), the one in
 * force drawn pressed and taking nothing; with one offered, that one drawn plain, its reason behind a hover.
 */
export function DoorSwitch(props: { readonly turn: PenTurn; readonly legal: readonly Legal<Shape>[]; readonly spot: Rect }) {
  const t = props.turn;
  const plan = t.plans[t.door] ?? null;
  return (
    <div data-region="door" role="group" aria-label="The door" style={{ ...at(props.spot), display: "flex", flexDirection: "column", gap: 4 }}>
      {t.menu.length < 2 ? <OneDoor door={t.door} why={oneDoorWhy(t.door, t.pen, plan)} /> : (["hold", "shut"] as const).map((d) => (d === t.door ? <DoorSet key={d} door={d} tip={doorTip(d, t.pen)} /> : <DoorPick key={d} door={d} tip={doorTip(d, t.pen)} legal={props.legal} />))}
    </div>
  );
}

/** The setting in force, of two: drawn pressed, taking nothing. */
function DoorSet(props: { readonly door: Door; readonly tip: TipWords }) {
  const d = DOOR[props.door];
  const tip = useTip({ title: props.tip.title, line: `${props.tip.line} The door is set to this.` });
  return (
    <span {...tip} data-door={props.door} data-door-set="" role="img" aria-label={`${d.tip.title}: set`} className="display" style={{ ...SEG, background: "var(--chip)", color: "var(--on-chip)", border: `var(--stroke-heavy) solid ${CHALK}` }}>
      <Glyph name={d.glyph} size={20} />
      {d.word}
    </span>
  );
}

/** The other setting, of two: a control that sets the door to it for the coming press. */
function DoorPick(props: { readonly door: Door; readonly tip: TipWords; readonly legal: readonly Legal<Shape>[] }) {
  const d = DOOR[props.door];
  const key = KEY.door(props.door);
  const tip = useTip(props.tip);
  return (
    <ActionButton actionKey={props.legal.some((l) => l.key === key) ? key : null} tip={tip} attrs={{ "data-door": props.door }} className="display" style={{ ...SEG, border: "var(--stroke) solid var(--btn-frame)" }}>
      <Glyph name={d.glyph} size={20} />
      {d.word}
    </ActionButton>
  );
}

/** The one setting offered, drawn plain: its glyph and its word, and why behind a hover. */
function OneDoor(props: { readonly door: Door; readonly why: string }) {
  const d = DOOR[props.door];
  const tip = useTip({ title: d.tip.title, line: props.why });
  return (
    <span {...tip} data-door={props.door} data-door-set="" role="img" aria-label={`${d.tip.title}. ${props.why}`} className="display" style={{ ...SEG, flex: "none", height: 40, opacity: 0.9 }}>
      <Glyph name={d.glyph} size={20} />
      {d.word}
    </span>
  );
}

/** The play disc's face: the Site's riveted steel and his chalk triangle, drawn in code (packet section 3). */
export function DiscFace(props: { readonly size: number }) {
  const s = props.size;
  const rivets = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    return <circle key={i} cx={50 + Math.cos(a) * 42} cy={50 + Math.sin(a) * 42} r={2.4} style={{ fill: "var(--btn-frame)" }} />;
  });
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" aria-hidden="true" style={{ display: "block" }}>
      <circle cx={50} cy={50} r={48} style={{ fill: "var(--btn)", stroke: "var(--btn-frame)", strokeWidth: 3 }} />
      {rivets}
      <circle cx={50} cy={50} r={34} style={{ fill: "none", stroke: "var(--btn-frame)", strokeWidth: 1.5, opacity: 0.6 }} />
      <path d="M40 30 L72 50 L40 70 Z" style={{ fill: CHALK, stroke: CHALK, strokeWidth: 3, strokeLinejoin: "round" }} />
    </svg>
  );
}

/**
 * The play disc (2.4, LN17): the control that ends the turn with the door in force, carrying the press's key. Its chip
 * says END TURN, in the shell's capitals for a control's words (LN24: the control keeps its plain words; the shell's
 * dress spec reads exactly that); its tooltip and accessible name are what the press will do.
 * Its face is the dress's drawing of the disc (dress.tsx `endTurn`), else the disc drawn here. During a pending choice
 * DONE stands in its place (fight.tsx).
 */
export function PlayDisc(props: { readonly pressKey: ActionKey | null; readonly plan: DoorPlan | null; readonly line: string; readonly disc: Rect; readonly label: Rect; readonly face?: ReactNode }) {
  const name = props.plan?.name ?? "End turn";
  const tip = useTip({ title: name, line: props.line, key: PRESS_KEY });
  const box: Rect = { x: Math.min(props.disc.x, props.label.x), y: props.disc.y, w: Math.max(props.disc.w, props.label.w), h: props.label.y + props.label.h - props.disc.y };
  const size = Math.min(props.disc.w, props.disc.h);
  return (
    <ActionButton actionKey={props.pressKey} moveOn="end-turn" control={CONTROL.endTurn} tip={tip} style={{ ...at(box), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", gap: props.label.y - props.disc.y - size, padding: 0, minHeight: 0, background: "transparent", border: "none", textTransform: "none" }}>
      <span style={{ width: size, height: size, display: "grid", placeItems: "center", flex: "none" }}>{props.face ?? <DiscFace size={size} />}</span>
      <span className="display" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", height: props.label.h, padding: "0 12px", whiteSpace: "nowrap", background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke) solid var(--chip-frame)", borderRadius: props.label.h / 2, fontSize: "var(--fs-lg)" }}>END TURN</span>
    </ActionButton>
  );
}

/** The things' hits after the press with the door in force: what gets past his Block, over all of it (2.4; VALUE.hits). */
export function HitsAfter(props: { readonly plan: DoorPlan; readonly spot: Rect }) {
  const h = props.plan.hits;
  const tip = useTip({ title: "When the turn ends", line: hitsLine(h) });
  if (props.plan.clears) return null;
  return (
    <span {...tip} data-region="hits" role="img" aria-label={`When the turn ends. ${hitsLine(h)}`} className="display" style={{ ...at(props.spot), display: "flex", alignItems: "center", justifyContent: "center", gap: 4, fontSize: "var(--fs-lg)", whiteSpace: "nowrap" }}>
      <Glyph name="hit" size={20} />
      <span data-value-of={VALUE.hitsPast}>{h.afterBlock}</span>
      {h.afterBlock !== h.total && (
        <span style={{ fontSize: "0.75em", opacity: 0.8 }}>
          /<span data-value-of={VALUE.hits}>{h.total}</span>
        </span>
      )}
      {h.unknown && <span style={{ fontSize: "0.75em" }}>+?</span>}
    </span>
  );
}

// ---- the dares ---------------------------------------------------------------------------------------------------------------

const payWords = (n: number, pays: DareView["pays"]): string => (pays === "gold" ? `${n} gold` : `${n} more cards next turn`);
const byWords = (turns: number): string => (turns <= 0 ? "this turn" : "next turn");

/** An open dare's words for its hover, as the dare's own narration says it. */
export function dareLine(d: DareView["open"][number], pays: DareView["pays"]): { readonly title: string; readonly line: string } {
  if (d.met) return { title: "Dare met", line: `The door shut on ${numberWord(d.bet)}. It pays ${payWords(d.pays, pays)} at the end of ${byWords(d.turns)}.` };
  return { title: `Dare: shut the door on ${numberWord(d.bet)}`, line: `By the end of ${byWords(d.turns)}. Won, it pays ${payWords(d.pays, pays)}. Lost, you take ${d.forfeit}.` };
}

/**
 * The hero's open dares, each a chip beside his plate (2.8: "an open dare is a chip with its bet and its forfeit"): the
 * head count it bets on, its forfeit and its pay; one due this turn is drawn whole, one due next turn dashed. A forfeit
 * booked for the next turn's start is a chip of its own.
 */
export function Dares(props: { readonly dare: DareView; readonly spot: Rect }) {
  const v = props.dare;
  if (v.open.length + v.due.length === 0 || props.spot.w < 60) return null;
  return (
    <div data-region="dares" style={{ ...at(props.spot), display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
      {v.open.map((d, i) => (
        <DareChip key={`o${i}`} i={i} d={d} pays={v.pays} />
      ))}
      {v.due.map((n, i) => (
        <Forfeit key={`d${i}`} n={n} />
      ))}
    </div>
  );
}

const CHIP: CSSProperties = { display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 6px", background: "var(--chip)", color: "var(--on-chip)", borderRadius: 6, fontSize: "var(--fs-md)", whiteSpace: "nowrap" };

function DareChip(props: { readonly i: number; readonly d: DareView["open"][number]; readonly pays: DareView["pays"] }) {
  const d = props.d;
  const w = dareLine(d, props.pays);
  const tip = useTip(w);
  return (
    <span {...tip} data-dare={String(props.i)} data-dare-due={d.turns <= 0 ? "now" : "next"} role="img" aria-label={`${w.title}. ${w.line}`} className="display" style={{ ...CHIP, border: `var(--stroke) ${d.turns <= 0 ? "solid" : "dashed"} ${d.met ? CHALK : "var(--chip-frame)"}` }}>
      <Glyph name={d.met ? "shut" : "dare"} size={18} />
      <span data-value-of={VALUE.dareBet(props.i)}>{d.bet}</span>
      <Glyph name="forfeit" size={16} />
      <span data-value-of={VALUE.dareForfeit(props.i)}>{d.forfeit}</span>
      <Glyph name="prize" size={16} />
      <span data-value-of={VALUE.darePays(props.i)}>{d.pays}</span>
    </span>
  );
}

function Forfeit(props: { readonly n: number }) {
  const line = `A forfeit of ${props.n} health lands at the start of next turn.`;
  const tip = useTip({ title: "Forfeit due", line });
  return (
    <span {...tip} data-forfeit-due={String(props.n)} role="img" aria-label={line} className="display" style={{ ...CHIP, border: `var(--stroke) solid ${CHALK}` }}>
      <Glyph name="forfeit" size={16} />
      {props.n}
    </span>
  );
}
