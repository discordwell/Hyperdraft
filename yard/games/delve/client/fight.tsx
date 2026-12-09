// The fight (packages/shell/src/game.ts `Views.fight`; the T7 fight unit, 2026-12-09), drawn over the stage the shell
// draws from `sceneOf` (table.tsx): the run bar; a plate under each figure with its Guard and statuses, and what the
// Work as laid would leave of it; each foe's intent over its head, and its marks on the course (front, lit or in the
// dark, a night thing, what it snaps back for) beside its statuses in its plate; at the rim of the light, what the noise has told and what this row would
// wake; the course with Work at its far end (course.tsx); the hand under it between its piles, and UNDO.
//
// The turn (synthesis 2.2, 2.3): drag a hand card onto a block (or press it, then a block) to lay it; press a laid card
// to lift it back; press Work, or W, to fire the row. A block that refuses a card says why. No energy, no timer, no
// turn number: numbers and glyphs at rest, their sentences in tooltips (L74; LN34).

import type { CSSProperties, PointerEvent } from "react";
import { useEffect, useRef, useState } from "react";
import type { IntentView } from "../../../packages/core/src/index.ts";
import type { ActionKey, FigureId, Rect, StatusChip as StatusChipModel, ViewProps } from "../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { designRect, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph, useGlyphTitle } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { IntentRow } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { StatusChip, valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { arrivedStyle, useArrived } from "../../../packages/shell/src/ui/presence.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { figureAspect, look } from "./art.tsx";
import { TopBar } from "./bar.tsx";
import { Chip, Course } from "./course.tsx";
import type { CourseTurn, Keys, NoiseView, Outcome, Place, Shape } from "./shape.tsx";
import { HERO, KEY, VALUE, ZONE, foeFigure, toldFigure } from "./shape.tsx";
import type { Faced, FightLayout, Mark } from "./table.tsx";
import { GUARD_ROOM, LINE_GAP, VILLAIN, chipItem, plateScale, courseOf, digitsOf, encounterOf, faceOf, foePlate, handSlots, heroPlate, intentLine, layFor, laysAnywhere, layoutOfModel, laysNowhere, lineScale, markItem, marksOf, noiseOf, pageObs, rowShown, standing, statusLine } from "./table.tsx";

type Props = ViewProps<Shape>;

/** The size of a Guard's number on its shield: 19 for one digit, smaller for more, so it stands inside the shield's 18 px. */
export const guardSize = (n: number): number => Math.min(19, Math.floor(18 / (String(n).length * 0.62)));

/** Guard: a shield and its number at the plate's left, taken off a hit before health (the game's one word for it, LN32). */
function GuardShield(props: { readonly figure: FigureId; readonly n: number; readonly r: Rect; readonly hero: boolean }) {
  const arrived = useArrived(props.figure);
  const tip = useTip({ title: `Guard ${props.n}`, line: props.hero ? "Taken off a hit before your health. It goes at the start of your next turn." : "Taken off your hits before its health." });
  const s = 28;
  return (
    <span {...tip} role="img" aria-label={`Guard ${props.n}`} style={{ position: "absolute", left: props.r.x, top: props.r.y + 4, width: s, height: s * 1.07, display: "inline-grid", placeItems: "center", color: "var(--chip)", zIndex: "var(--z-live)", ...arrivedStyle(arrived) }}>
      <svg width={s} height={s * 1.07} viewBox="0 0 24 26" style={{ position: "absolute", inset: 0 }} aria-hidden="true">
        <path d="M12 1L22 5V12C22 18 17.5 22.5 12 25C6.5 22.5 2 18 2 12V5Z" style={{ fill: "currentColor", stroke: "var(--chip-frame)", strokeWidth: 1.5 }} />
      </svg>
      {/* Two digits or more stand smaller, inside the shield (T7 r2 fixer, 2026-12-09, looker-screen 10: the Tor's 10 stood past its edges). */}
      <span className="display" data-value-of={valueField.block(props.figure)} style={{ position: "relative", fontSize: guardSize(props.n), lineHeight: 1, color: "var(--on-chip)", paddingBottom: 2 }}>
        {props.n}
      </span>
    </span>
  );
}

/**
 * What the row as laid would leave of a figure once it has fired, before the foes act: its health, and its Guard when it
 * has any. Drawn only when it changes. Its words say the foes act after it (T7 r1 p1 fixer, 2026-12-09, looker-screen 15:
 * "After this Work" read as the turn's end, while Work's own words say the foes act in it).
 */
function AfterTag(props: { readonly figure: FigureId; readonly after: After; readonly r?: Rect; readonly u?: number }) {
  const { hp, block, down, lost } = props.after;
  const arrived = useArrived(props.figure);
  const left = `${hp} health${block > 0 ? ` and ${block} Guard` : ""} left.`;
  const tip = useTip({ title: "Once your row fires", line: down ? "It falls before the foes act." : lost ? `${left} It loses its move, so it does nothing when the foes act.` : `${left} The foes act after that.` });
  const u = props.u ?? 0.8;
  // At a plate's foot (Wren's), or the last chip of a foe's status line, at its right.
  const where: CSSProperties = props.r === undefined ? { marginLeft: "auto" } : { position: "absolute", left: props.r.x + props.r.w - 4, top: props.r.y + props.r.h - 4, transform: "translate(-100%, -100%)", zIndex: "var(--z-live)" };
  return (
    <span {...tip} role="img" aria-label={`Once your row fires: ${hp} health`} className="display" style={{ ...where, display: "inline-flex", alignItems: "center", gap: 3 * u, minHeight: 26 * u, boxSizing: "border-box", padding: `${1 * u}px ${5 * u}px`, fontSize: 18 * u, lineHeight: 1, background: "var(--chip)", color: "var(--on-chip)", border: `${1.5 * u}px dashed var(--chip-frame)`, borderRadius: 6 * u, ...arrivedStyle(arrived) }}>
      <span aria-hidden="true">→</span>
      <span data-value-of={VALUE.afterHp(props.figure)}>{hp}</span>
      {block > 0 && (
        <>
          <Glyph name="guard" size={Math.max(12, 16 * u)} />
          <span data-value-of={VALUE.afterBlock(props.figure)}>{block}</span>
        </>
      )}
      {lost && !down && (
        <span data-after-lost={props.figure} style={{ display: "inline-flex" }}>
          <Glyph name="lost" size={Math.max(12, 16 * u)} />
        </span>
      )}
    </span>
  );
}

/** What the row as laid leaves of a figure, when that differs from what it has now. */
type After = { readonly hp: number; readonly block: number; readonly down: boolean; readonly lost: boolean };

/**
 * The ink of words drawn on a place's stage (a glyph's name under an intent, when Names is on): the keyline on the pale
 * grounds of the Salt and the Noon Hall, where the page's own pale words could not be read (T7 r2 fixer, 2026-12-09,
 * looker-first-timer F5: the names were white on the Salt's pale ground).
 */
export const stageWordsInk = (place: Place): string | undefined => (place === "fell" ? undefined : "var(--game-ink-key)");

/** A foe's head: its intent's chips, or the unread stamp. */
function FoeHead(props: { readonly figure: FigureId; readonly intent: ReturnType<typeof foePlate>["intent"]; readonly p: { readonly x: number; readonly y: number }; readonly place: Place }) {
  return (
    <div data-head-of={props.figure} style={{ position: "absolute", left: props.p.x, top: props.p.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)", color: stageWordsInk(props.place) }}>
      <IntentRow figure={props.figure} intent={props.intent} u={1} />
    </div>
  );
}

/**
 * A foe's mark on the course, on its plate's paper: its glyph and its number, with no frame of its own (a frame round
 * each of four marks in every plate made the composed fights busier than the screens the owner accepted, L57).
 */
function MarkView(props: { readonly mark: Mark; readonly u: number }) {
  const { mark: k, u } = props;
  const tip = useTip(k.tip);
  // With Names on, each mark prints its glyph's name under it, as the intents' and the statuses' chips do (T7 r2 fixer,
  // 2026-12-09, looker-first-timer F5: only the intents and the seam took a name).
  const labels = useSnap().shell.settings.labels;
  const title = useGlyphTitle(k.glyph);
  return (
    <span {...tip} role="img" aria-label={`${k.tip.title}. ${k.tip.line}`} data-mark={k.glyph} className="display" style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", padding: `0 ${2 * u}px`, lineHeight: 1, color: "var(--on-plate)" }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 2 * u, minHeight: 26 * u, fontSize: 18 * u }}>
        <Glyph name={k.glyph} size={Math.max(12, 20 * u)} />
        {k.n !== null && <span>{k.n}</span>}
      </span>
      {labels && (
        <span className="small" data-label-of={k.glyph} style={{ fontSize: Math.max(11, 11 * u), whiteSpace: "nowrap", textTransform: "none" }}>
          {title}
        </span>
      )}
    </span>
  );
}

/**
 * A foe's status line, in its plate under its health: its statuses, then its marks on the course (the front one, lit or
 * in the dark, a night thing, what it snaps back for), at the scale that keeps them inside the plate (table.tsx
 * `lineScale`). The plate itself is drawn with no statuses.
 */
function FoeLine(props: { readonly figure: FigureId; readonly statuses: readonly StatusChipModel[]; readonly marks: readonly Mark[]; readonly after: After | null; readonly plate: Rect }) {
  const arrived = useArrived(props.figure);
  const line = statusLine(props.plate);
  // What the row as laid leaves of it is the line's last chip, at its right: a tag at the plate's foot stood over the
  // marks (T7 r1 p1 fixer, 2026-12-09).
  const tag = props.after === null ? [] : [chipItem(digitsOf(props.after.hp) + (props.after.block > 0 ? 2 + digitsOf(props.after.block) : 0) + (props.after.lost ? 2 : 0))];
  const u = lineScale([...props.statuses.map((c) => chipItem(digitsOf(c.n))), ...props.marks.map((k) => markItem(digitsOf(k.n))), ...tag], line);
  return (
    <div data-marks-of={props.figure} style={{ ...at(line), display: "flex", flexWrap: "wrap", alignContent: "flex-start", alignItems: "center", gap: LINE_GAP, zIndex: "var(--z-live)", ...arrivedStyle(arrived) }}>
      {props.statuses.map((c) => (
        <StatusChip key={`status-${c.glyph}`} figure={props.figure} chip={c} u={u} />
      ))}
      {props.marks.map((k) => (
        <MarkView key={`mark-${k.glyph}`} mark={k} u={u} />
      ))}
      {props.after !== null && <AfterTag figure={props.figure} after={props.after} u={u} />}
    </div>
  );
}

/**
 * A figure's hover: over the picture on the stage, who it is, its health and what it will do (T7 r1 p1 fixer, 2026-12-09,
 * looker-rules 10: Wren, the wolves and the Thaw had no tooltip, though their plates did). It takes no press and no drop.
 */
function FigureTip(props: { readonly figure: FigureId; readonly r: Rect; readonly words: TipWords }) {
  const tip = useTip(props.words, { focusable: false });
  const arrived = useArrived(props.figure);
  if (!arrived) return null;
  return <span {...tip} data-figure-tip={props.figure} role="img" aria-label={props.words.title} style={{ ...at(props.r), zIndex: 1 }} />;
}

/** A foe's figure's hover: who it is, its health, and what it will do, the move named once (table.tsx `intentLine`). */
export function foeWords(name: string, hp: number, maxHp: number, intent: IntentView | null, hidden: boolean): TipWords {
  return { title: name, line: [`It has ${hp} of ${maxHp} health.`, intentLine(intent, hidden) ?? ""].join(" ").trim() };
}

/** A figure's box on the stage: its height up from its feet, as wide as its picture stands. */
const figureBox = (f: { readonly feet: { readonly x: number; readonly y: number }; readonly height: number }, aspect: number): Rect => {
  const w = f.height * aspect;
  return { x: f.feet.x - w / 2, y: f.feet.y - f.height, w, h: f.height };
};

/** "a Starving Wolf" or "an Eel". */
const an = (name: string): string => `${/^[aeiou]/i.test(name) ? "an" : "a"} ${name}`;

/** When a told arrival comes in, from the fewest and the most turns from now. */
function when(soonest: number, latest: number): string {
  if (latest <= 1) return "next turn";
  if (soonest <= 1) return latest === 2 ? "next turn or the turn after" : `within ${latest} turns`;
  return soonest === latest ? `in ${soonest} turns` : `in ${soonest} or ${latest} turns`;
}

/** An arrival told, over its figure waiting past the light: what it is and its health. It waits for its figure. */
function Told(props: { readonly k: number; readonly t: NoiseView["told"][number]; readonly p: { readonly x: number; readonly y: number } }) {
  const { k, t } = props;
  const arrived = useArrived(toldFigure(k));
  return (
    <div style={{ position: "absolute", left: props.p.x, top: props.p.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)", ...arrivedStyle(arrived) }}>
      <Chip glyph="arrive" n={t.hp} field={valueField.hp(toldFigure(k))} tip={{ title: `${an(t.name)} is coming`, line: `It comes in ${when(t.soonest, t.latest)}, with ${t.hp} health${t.rise > 0 ? `, each hit ${t.rise} harder` : ""}.` }} u={0.8} />
    </div>
  );
}

/**
 * The rim of the light (2.10): over each arrival told, waiting past it, what it is and its health; at the rim's top, what
 * the noise of the row as laid would wake.
 */
function Rim(props: { readonly l: FightLayout; readonly noise: NoiseView | null; readonly after: Outcome | null }) {
  const { l, noise } = props;
  if (noise === null) return null;
  const wakes = props.after?.noise?.owed ?? null;
  return (
    <>
      {noise.told.map((t, k) => {
        const f = l.told[k];
        // Its figure has a hover too, as every figure does (T7 r2 fixer, 2026-12-09, looker-rules 8).
        return f === undefined ? null : (
          <span key={`told-${k}`}>
            <FigureTip figure={toldFigure(k)} r={figureBox(f, figureAspect(look.figureArt(t.kind)))} words={{ title: t.name, line: `It waits past the light, and comes in ${when(t.soonest, t.latest)} with ${t.hp} health.` }} />
            <Told k={k} t={t} p={f.intent} />
          </span>
        );
      })}
      {wakes !== null && (
        <div data-region="rim" style={{ position: "absolute", left: l.rim.x + l.rim.w / 2, top: l.rim.y + 8, transform: "translateX(-50%)", zIndex: "var(--z-live)" }}>
          <Chip glyph="noise" lead={<Glyph name="arrive" size={16} />} n={wakes.hp} dashed tip={{ title: "This row wakes something", line: `Its noise wakes ${an(wakes.name)} (${wakes.hp} health) past the light. It comes in a turn or two.` }} u={0.85} />
        </div>
      )}
    </>
  );
}

/** A pile: its glyph and its number, blank (never 0) before the fight has dealt; its words a tooltip. */
function Pile(props: { readonly glyph: string; readonly n: number | null; readonly title: string; readonly line: string; readonly field?: string; readonly zone: string; readonly r: Rect }) {
  const tip = useTip({ title: props.title, line: props.line });
  return (
    <span {...tip} data-zone={props.zone} role="img" aria-label={props.n === null ? props.title : `${props.title} ${props.n}`} className="display" style={{ ...at(props.r), display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-xl)" }}>
      <Glyph name={props.glyph} size={26} />
      {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : <span data-value-of={props.field}>{props.n}</span>}
    </span>
  );
}

/** How far a hand card rises when picked up, and the layer a card under the pointer or picked up stands on over the fan. */
const LIFT = 12;
const OVER_FAN = 100;

/**
 * A hand card's box: in the fan at its place and layer; under the pointer it stands over the fan, whole, and picked up it
 * rises too (T7 r1 p1 fixer, 2026-12-09, looker-screen 13: a hand of ten at 1024 by 768 hid the right end of every card,
 * its name and its numbers, and a hover did not bring it forward). A card under the pointer does not rise, so it never
 * slides out from under the pointer.
 */
export function handCardBox(r: Rect, z: number, aimed: boolean, over: boolean, full: { readonly w: number; readonly h: number } = r): CSSProperties {
  // A card a crowded fan draws smaller is laid out at its full size and scaled down, so its name and its numbers fit as
  // they do on a card at full size (T7 r2 fixer, 2026-12-09: drawn 84 px wide, "Swing Through" and "Read the Grain" were
  // cut and "Lampstone" broke inside the word). Under the pointer it stands at its full size.
  const k = over ? 1 : r.w / full.w;
  const scaled: CSSProperties = full.w === r.w ? {} : { transform: `scale(${Math.round(k * 1000) / 1000})`, transformOrigin: "50% 100%" };
  const dx = (r.w - full.w) / 2;
  const dy = r.h - full.h;
  return { position: "absolute", left: r.x + dx, top: r.y + dy - (aimed ? LIFT : 0), width: full.w, height: full.h, zIndex: over || aimed ? OVER_FAN + z : z, transition: "top var(--t-fast), transform var(--t-fast)", ...scaled };
}

/** A hand card: dragged onto a block to lay it, or pressed to pick it up for a block's press. Its sentence is its tooltip. */
function HandCard(props: { readonly faced: Faced; readonly r: Rect; readonly full: { readonly w: number; readonly h: number }; readonly z: number; readonly aimed: boolean; readonly can: boolean; readonly onDown: ((e: PointerEvent<HTMLDivElement>) => void) | undefined; readonly onPick: () => void }) {
  const tip = useTip(props.faced.said, { focusable: false });
  const [over, setOver] = useState(false);
  return (
    <div
      {...tip}
      onPointerEnter={(e) => {
        tip.onPointerEnter(e);
        if (e.pointerType === "mouse") setOver(true);
      }}
      onPointerLeave={(e) => {
        tip.onPointerLeave(e);
        setOver(false);
      }}
      style={handCardBox(props.r, props.z, props.aimed, over, props.full)}
    >
      <Card face={props.faced.face} w={props.full.w} h={props.full.h} zone={ZONE.hand} kindWord={false} playable={props.can} selected={props.aimed} onPointerDown={props.onDown} onClick={props.onPick} />
    </div>
  );
}

/**
 * A press on a hand card: it picks the card up for a block's press, or lets go of it if it is held; a card no block takes
 * is not picked up, and the course's words say why (T7 r2 fixer, 2026-12-09, looker-first-timer F7).
 */
export function pressCard(turn: CourseTurn | null, aim: number | null, uid: number): { readonly msg: { readonly t: "drop" } | { readonly t: "aim"; readonly card: number } } | { readonly why: string } {
  if (aim === uid) return { msg: { t: "drop" } };
  const why = laysNowhere(turn, uid);
  return why === null ? { msg: { t: "aim", card: uid } } : { why };
}

/** The shown line under the course when a block refuses a card: the course's own words. */
type Refusal = { readonly why: string; readonly at: number; readonly n: number };

const REFUSAL_MS = 2600;
const REFUSAL_W = 300;

/** Where a refusal's words stand: over the forecast's row, centred on the block, kept inside the page. */
function refusalBox(l: FightLayout, block: number): { readonly left: number; readonly top: number; readonly width: number } {
  const mid = l.course.x + block * (l.course.block + l.course.gap) + l.course.block / 2;
  return { left: Math.max(16, Math.min(mid - REFUSAL_W / 2, l.size.w - 16 - REFUSAL_W)), top: l.course.y - 4, width: REFUSAL_W };
}

/**
 * What a hand card dropped on the page does: on a block that takes it, it is laid (`act`); on a block that refuses it,
 * the course's words say why (`say`); anywhere else, nothing. `turn` is read at the drop, so a drop that lands after the
 * model it began on reads the newest turn.
 */
export function dropper(turn: () => CourseTurn | null, act: (key: ActionKey) => void, say: (why: string, block: number) => void): (card: number, target: string | null) => "taken" | "none" {
  return (card, target) => {
    const t = turn();
    if (t === null || target === null || !target.startsWith("block:")) return "none";
    const block = Number(target.slice("block:".length));
    const r = layFor(t, card, block);
    if (r !== null && "key" in r) {
      act(r.key);
      return "taken";
    }
    if (r !== null) say(r.why, block);
    return "none";
  };
}

/**
 * The fight's page. No text on it is selected by a drag: a drag that began between two hand cards selected the page's
 * words, and Work and the piles stayed lit until the next click (T7 r1 p1 fixer, 2026-12-09, looker-first-timer F11).
 */
const FIGHT: CSSProperties = { position: "absolute", inset: 0, userSelect: "none", WebkitUserSelect: "none" };

export function Fight(props: Props) {
  const { model: m, send, box } = props;
  // The newest model, for a drop that lands after the model it began on.
  const latest = useRef(m);
  latest.current = m;
  const store = useStore();
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  useEffect(() => {
    if (refusal === null) return;
    const t = setTimeout(() => setRefusal((r) => (r?.n === refusal.n ? null : r)), REFUSAL_MS);
    return () => clearTimeout(t);
  }, [refusal]);
  const o = pageObs(m);
  const enc = encounterOf(o?.inner ?? null);
  const l = layoutOfModel(m, box);
  const bar = <TopBar model={m} send={send} rect={l.bar} />;
  const v = m.view?.inner.encounter ?? null;
  // Until the replay has folded the fight's start in, nothing of it is drawn: no foe, no card, no number.
  if (o === null || enc === null || v === null) return <div data-region="fight" style={FIGHT}>{bar}</div>;
  const course = courseOf(o);
  const place = course?.place ?? "fell";
  const noise = noiseOf(o);
  const fired = m.view?.fired ?? 0;
  // The forecast: what the Work as laid would leave (the page's turn; a lay's replay keeps the page's until it settles).
  // Gone once a Work has begun to fire: the Work itself shows it then.
  const after = fired === 0 ? (o.turn?.after ?? null) : null;
  const turn = m.obs?.turn ?? null;
  const act = (key: ActionKey) => send({ kind: "act", key });
  const say = (why: string, block: number) => setRefusal((r) => ({ why, at: block, n: (r?.n ?? 0) + 1 }));
  const foes = standing(m);
  const placed = (id: FigureId) => l.figures.find((f) => f.id === id)!;
  // Wren's numbers as the replay folds them.
  const hp = m.view?.inner.hp ?? o.inner.run.hp;
  const hero = placed(HERO);
  const shift = (r: Rect): Rect => ({ x: r.x + GUARD_ROOM, y: r.y, w: r.w - GUARD_ROOM, h: r.h });
  // The hand as the replay has folded it, less what lies on the course; each card faced from the newest deck.
  const row = rowShown(m);
  const onCourse = new Set([...row.laid, ...row.built].map((x) => x.uid));
  const deck = new Map((m.obs ?? o).inner.run.deck.map((c) => [c.uid as unknown as number, c]));
  for (const h of encounterOf(m.obs?.inner ?? null)?.hand ?? []) deck.set(h.uid as unknown as number, h);
  const widths = turn?.widths ?? o.turn?.widths ?? {};
  const hand = v.hand.flatMap((h) => {
    const uid = h.uid as unknown as number;
    const c = deck.get(uid);
    return onCourse.has(uid) || c === undefined ? [] : [{ uid, faced: faceOf(c, uid, o.inner, widths[uid]) }];
  });
  const slots = handSlots(l, hand.length);
  const dealt = v.turn > 0;
  const blocked = () => latest.current.shell.replayKind === "other";
  const onDrop = dropper(() => latest.current.obs?.turn ?? null, act, say);
  const drag = (uid: number) => (e: PointerEvent<HTMLDivElement>) => startDrag({ uid, from: ZONE.hand, event: e.nativeEvent, card: designRect(e.currentTarget), blocked, onDrop });
  const pick = (uid: number) => {
    const p = pressCard(turn, m.aim, uid);
    if ("why" in p) say(p.why, 0);
    else send({ kind: "local", msg: p.msg });
  };
  // A chassis action the fight offers that is none of the course's (no delve card opens one): its button, named as the
  // engine names it, so no legal action is left without a control. Read from the presented page's own observation, as
  // every other page reads its controls (T7 r2 fixer, 2026-12-09, looker-rules 1: read from the newest, a winning
  // Work's replay drew the reward's actions over the course as live buttons named by their keys, TAKECARD and MECH).
  const others = o.legal.filter((x) => x.action.t === "inner");
  return (
    <div data-region="fight" style={FIGHT}>
      {bar}
      <FigureTip figure={HERO} r={figureBox(hero, figureAspect("hero"))} words={{ title: "Wren", line: `You have ${hp} of ${o.inner.run.maxHp} health.` }} />
      {/* Wren's plate, her Guard, and what the Work as laid would leave of her. */}
      <Plate plate={heroPlate(hp, o.inner.run.maxHp, v.statuses)} name="Wren" rect={shift(hero.plate)} />
      {v.block > 0 && <GuardShield figure={HERO} n={v.block} r={hero.plate} hero />}
      {after !== null && (after.hero.hp !== hp || after.hero.block !== v.block) && <AfterTag figure={HERO} after={{ hp: after.hero.hp, block: after.hero.block, down: after.hero.hp <= 0, lost: false }} r={shift(hero.plate)} />}
      {foes.map((e) => {
        const uid = e.uid as unknown as number;
        const fig = foeFigure(uid);
        const f = placed(fig);
        const now = v.enemies.find((x) => (x.uid as unknown as number) === uid) ?? null;
        const plate = foePlate(e, now, e.enemy === VILLAIN);
        const next = after?.foes.find((x) => x.uid === uid) ?? null;
        const guard = now?.block ?? e.block;
        return (
          <div key={uid}>
            <FigureTip figure={fig} r={figureBox(f, figureAspect(look.figureArt(e.enemy)))} words={foeWords(e.name, plate.hp, plate.maxHp, e.intent, e.intentHidden === true)} />
            <FoeHead figure={fig} intent={plate.intent} p={f.intent} place={place} />
            <Plate plate={{ ...plate, statuses: [] }} name={e.name} rect={shift(f.plate)} u={plateScale(shift(f.plate).w, plate.maxHp, plate.maxHp)} />
            <FoeLine figure={fig} statuses={plate.statuses} marks={marksOf(course?.foes.find((x) => x.uid === uid), place)} after={next !== null && (next.hp !== plate.hp || next.block !== guard || next.lost) ? next : null} plate={shift(f.plate)} />
            {guard > 0 && <GuardShield figure={fig} n={guard} r={f.plate} hero={false} />}
          </div>
        );
      })}
      <Rim l={l} noise={noise} after={after} />
      <Course m={m} l={l} act={act} say={say} />
      {refusal !== null && (
        <div role="status" data-refusal={refusal.at} style={{ position: "absolute", ...refusalBox(l, refusal.at), padding: "3px 10px", background: "var(--tip)", color: "var(--on-tip)", border: "var(--stroke-hair) solid var(--line)", borderRadius: 6, fontSize: "var(--fs-md)", textAlign: "center", zIndex: "var(--z-live)", pointerEvents: "none" }}>
          {refusal.why}
        </div>
      )}
      <div data-region="band" style={{ position: "absolute", left: 0, right: 0, top: l.bandTop, bottom: 0, background: "var(--game-band)", borderTop: "var(--stroke-hair) solid var(--line)" }} />
      <Pile glyph="draw" n={dealt ? v.unseen.length : null} title="Draw pile" line="Cards still to draw. When it runs out, the discard pile is shuffled in." field={VALUE.draw} zone={ZONE.draw} r={l.piles.draw} />
      <Pile glyph="discard" n={dealt ? v.discard.length : null} title="Discard pile" line="Cards laid and Worked, and the rest of the hand at the end of the turn." field={VALUE.discard} zone={ZONE.discard} r={l.piles.discard} />
      <Pile glyph="exhausted" n={dealt ? v.exhausted.length : null} title="Out of the fight" line="Cards that stand on the course, and cards used up, until the fight ends." zone={ZONE.exhausted} r={l.piles.exhausted} />
      <div data-zone={ZONE.hand} style={{ ...at(l.hand) }}>
        {hand.map((h, i) => (
          <HandCard key={h.uid} faced={h.faced} r={slots[i]!} full={l.card} z={i + 1} aimed={m.aim === h.uid} can={laysAnywhere(turn, h.uid)} onDown={turn !== null ? drag(h.uid) : undefined} onPick={() => turn !== null && pick(h.uid)} />
        ))}
      </div>
      <UndoButton style={{ ...at(l.undo) }} />
      {others.length > 0 && (
        <div className="row" style={{ position: "absolute", right: 16, top: l.bandTop - 56, gap: 8, zIndex: "var(--z-live)" }}>
          {others.map((x) => (
            <ActionButton key={x.key} actionKey={x.key}>
              {store.nameOf(x.key)}
            </ActionButton>
          ))}
        </div>
      )}
      <DragLayer faceOf={(uid) => hand.find((h) => h.uid === uid)?.faced.face ?? null} />
    </div>
  );
}

/**
 * W works the row as laid, while Work is legal (its keycap shows in Work's tooltip once a key has been used), and never
 * while the run's introduction stands over the fight (T7 r2 fixer, 2026-12-09, looker-rules 2: W under the intro worked
 * the first turn the player had not seen, and Undo could not take it back; the shell's own guard is ask T7-intro-keys).
 */
export const fightKeys: Keys = (e, m, send) => {
  if (m.shell.intro) return false;
  if (e.ctrlKey || e.metaKey || e.altKey || e.key.toLowerCase() !== "w") return false;
  if (!m.legal.some((x) => x.key === KEY.work)) return false;
  send({ kind: "act", key: KEY.work });
  return true;
};
