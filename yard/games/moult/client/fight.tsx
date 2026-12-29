// The fight's table (packages/shell/src/game.ts `Views.fight`), drawn over the stage the shell draws from `stage`
// (views.tsx): the run bar, a plate under each figure with its statuses, each enemy's intent over its head, the energy,
// the piles, END TURN, and the hand along the bottom. The hand is the shell's (ui/hand/Hand.tsx): this page says which
// cards it holds and where each can go (`waysOf`, the table's `places`), and the shell does the rest, the look at a card,
// the drag, the press, the keys and a pick from the hand. Words at rest are few: numbers and
// glyphs, their words in tooltips. A game with dress (dress.tsx) stands the fight in its window, dresses the bar, says
// its line over the stage and draws END TURN beside its own drawing.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { EncounterView, EnemyView, Observation } from "../../../packages/core/src/index.ts";
import type { ActionKey, FigureId, Intent, Legal, PlateModel, Rect, StatusChip, ViewProps } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Hand } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import type { CardState } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import { useHandNow } from "../../../packages/shell/src/ui/hand/now.ts";
import type { HandCard, Way } from "../../../packages/shell/src/ui/hand/plays.ts";
import { TABLE } from "../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { IntentRow } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { PROGRESS_H } from "../../../packages/shell/src/ui/RunBar.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import type { Dress } from "./dress.tsx";
import type { Blows, Heeds, Shape, Took, Tried } from "./engine.tsx";
import { Counts } from "./counts.tsx";
import type { Layout, Placed, Told } from "./table.tsx";
import { TRIMS } from "./book/Border.tsx";
import type { FieldOf } from "./book/Field.tsx";
import { fieldOf, miniatureOn } from "./book/Leaf.tsx";
import { viewOf } from "../mechanics/moult.ts";
import { said } from "../mechanics/words.ts";
import { Binding } from "./pages/binding.tsx";
import { PLUS_CSS, nameOf } from "./pages/entry.tsx";
import { usePace } from "./pages/goes.tsx";
import { rulesOf, useMeanings } from "./pages/meaning.tsx";
import { Lacks } from "./pages/said.tsx";
import { useCame } from "./stage/came.ts";
import type { Deed } from "./stage/castnow.ts";
import { ALL, aimed as aimedAt, alone, did, dry, fell, laid, meant, named, spoken, usePasses, wakes as wakesNow, would } from "./stage/castnow.ts";
import { wouldWear } from "./stage/worth.ts";
import { quiet } from "./stage/quiet.ts";
import type { Over } from "./overhead.ts";
import { GAP as BESIDE, SWELLS, boxOf, overHeads, rimOf, skyBeside } from "./overhead.ts";
import { meets } from "./stage/deeds.ts";
import { Ball } from "./stage/Ball.tsx";
import { HurdleSays } from "./stage/Hurdle.tsx";
import { groundOf, hurdleIn } from "./stage/scene.ts";
import { ShellAway } from "./stage/NextShell.tsx";
import { awayAt, roomOf } from "./stage/reach.ts";
import { Dragged, OVER_A_FOE, takenUp } from "./hand/Dragged.tsx";
import { Entry, EntrySlip, HAND_CSS, Inked, phoneNeeds, sumOf, useMeasure, wordedOf } from "./hand/Entry.tsx";
import type { EntrySpot, Measure } from "./hand/lay.ts";
import { AGAIN, AT_A_FOE, FRESH, TIGHT, layDrawn, namedTo, slipIn, tooDear } from "./hand/lay.ts";
import { MEANS, meansBeside, raisedTo, withComing } from "./hand/raised.ts";
import { INK } from "./inks.ts";
import type { Without } from "./without.ts";
import { saidOf, useWithout } from "./without.ts";
import { Slip } from "./stage/Slip.tsx";
import { SUIT } from "./stage/suit.ts";
import { Tags, tagRows, tagsIn, tagsTo } from "./tags.tsx";
import { LOY } from "../content/story.ts";
import type { BeastsView } from "../mechanics/beasts.ts";
import { BACK, beastsIn } from "../mechanics/beasts.ts";
import { OPEN } from "../mechanics/beasts/loy.ts";
import { givesFood } from "../mechanics/moult.ts";
import { otherwiseTitle } from "../mechanics/waits.ts";
import { game } from "../content/index.ts";
import type { Going, Question } from "./stage/Give.tsx";
import { GIVE_CSS, GIVEN, GiveButton, Given, askOf, goes, useMarked } from "./stage/Give.tsx";
import type { Climb } from "./stage/Moult.tsx";
import { bodyRect, noteAt, noteCss, skyIn } from "./stage/note.ts";
import { METRICS } from "../../../packages/shell/src/theme/css.ts";
import { BIG, CastPlate, Shelled, climbWords } from "./stage/Moult.tsx";
import { EndButton, OnEndTurn } from "./ends.tsx";
import { MOULT_KEY } from "./stage/keys.ts";
import { Worn } from "./stage/Worn.tsx";
import { AtFeet, FEET_CSS } from "./stage/AtFeet.tsx";
import type { Needs } from "./stage/phone.tsx";
import { PhoneCard, PhoneLook, PhoneSheet, lowOn, phoneJars, phoneSpots, skyOf, tagsAt } from "./stage/phone.tsx";
import { CORNER, CORNER_CSS, Corner, cornerHigh } from "./stage/Corner.tsx";
import { EmptyPlaces, JAR_CSS, JarFace, JarSays, LIFTS_CSS, Lifts, jarCard, rackPlaces, rowWith, spotIn } from "./stage/Rack.tsx";
import { BAR_H, COUNTERS, HERO, aheadOf, allOf, countField, encounterOf, enemyId, enemyPlate, faceOf, foeShown, heroPlate, intentOf, landing, layoutOf, meansAt, plateShown, presentedHand, signOfRule, standing, statusChips, toldOf, withSigns, wordOf } from "./table.tsx";

type Props = ViewProps<Shape>;

/** Every way a card of the hand can be played now: on the table, or at a foe. */
export const waysOf = (legal: readonly Legal<Shape>[], uid: number): readonly Way[] =>
  legal.flatMap((l) => (l.action.t === "play" && l.action.card === uid ? [{ key: l.key, at: l.action.target === null ? TABLE : enemyId(l.action.target) }] : []));

/** Where a card played at a foe goes: all of it, down to the foot of its plate. */
function foeRect(f: Placed): Rect {
  const x = Math.min(f.plate.x, f.feet.x - f.before), to = Math.max(f.plate.x + f.plate.w, f.feet.x + f.behind);
  // Of one inside another both: what is his of it, and the slip beside that.
  const top = f.face === undefined ? f.intent.y : Math.min(f.intent.y - 34, f.feet.y - f.height), foot = f.plate.y + f.plate.h;
  return { x, y: top, w: to - x, h: (f.face === undefined ? foot : Math.max(foot, f.feet.y)) - top };
}

/** All of a beast, from over its head to its feet: its words open beside it, never on it. */

/**
 * What a hand card's cost mark says its play takes (page.ts `Says`): its cost, of the energy the page counts, on each of
 * its plays. The mark shows the engine's cost for the card as it stands; the generated sweep holds it to what a play
 * takes. None for a card with no play now, no cost, or a game with no energy pool.
 */
export function costSays(cost: number | null, ways: readonly Way[], enc: { readonly unused?: readonly string[] }): Says | null {
  if (cost === null || ways.length === 0 || enc.unused?.includes("energy") === true) return null;
  return { what: "costs", of: "energy", n: cost, on: ways.map((w) => w.key) };
}

/** END TURN with nothing spent. */
export function endTurnKey(legal: readonly Legal<Shape>[]): ActionKey | null {
  return legal.find((l) => l.action.t === "endTurn" && l.action.payload === "")?.key ?? null;
}

/** A glyph and its number; a number not known yet (null: the fight's first turn has not begun) is left blank, never 0. */
function Counter(props: { /** What it would be after a moult, while the moult is pointed at. */ readonly then?: number | undefined; readonly glyph: string; readonly n: number | null; readonly of?: number; readonly onOpen?: () => void; readonly title: string; readonly line: string; readonly valueOf: string; readonly zone?: string; readonly big?: boolean }) {
  // A pile opens at a tap, and is explained to a finger that is held on it (2026-12-23: a tap on a phone only explained it).
  const tip = useTip({ title: props.title, line: props.line }, { acts: props.onOpen !== undefined });
  return (
    <span {...tip} data-zone={props.zone} role={props.onOpen === undefined ? "img" : "group"} aria-label={props.n === null ? props.title : `${props.title} ${props.n}`} className="display" style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 6, fontSize: props.big === true ? BIG : METRICS.fontSize.xl, lineHeight: 1 }}>
      <Glyph name={props.glyph} size={props.big === true ? 24 : 22} />
      {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : props.then !== undefined && props.then !== props.n ? <span style={{ color: "var(--focus)" }}>{props.then}</span> : <span data-value-of={props.valueOf}>{props.n}</span>}
      {props.of !== undefined && <span style={{ opacity: 0.6, marginLeft: -4, fontSize: "var(--fs-lg)", alignSelf: "flex-end", paddingBottom: 3 }}>/{props.of}</span>}
      {props.onOpen !== undefined && <button type="button" data-control={`open-${props.zone}`} aria-label={`Open the ${props.title.toLowerCase()}`} onClick={props.onOpen} style={{ position: "absolute", inset: 0, background: "transparent", border: "none", minHeight: 0, minWidth: 0, cursor: "pointer" }} />}
    </span>
  );
}

/** A foe, or she, where the figure stands: pointing at it says what its plate says. */
function FigureTip(props: { readonly foe: boolean; /** Its page in the wiki. */ readonly page?: string; readonly name: string; readonly line: string; /** All that is on it, its own rules among that. */ readonly own: Parameters<typeof rulesOf>[0]; readonly rect: Rect }) {
  const tip = useCame(useTip({ title: props.name, line: props.line, extra: rulesOf(props.own) }, props.page === undefined ? {} : { page: props.page }));
  // Its words lie on whoever they are about, and leave her, the others and the hand in sight (three players, 2026-12-23 and 24).
  return <span {...tip} data-tip-on="" data-tip-spare={props.foe ? "foe" : undefined} aria-hidden="true" style={at(props.rect)} />;
}

/** Where what stays in play begins, in the corner of the leaf: clear of its painted border (book/Border.tsx) and of the leaf in the corner. On the desk it goes down from there, behind her; a row would cross her head. */
const INSIDE = { x: 58, y: 40 };
/** What is said, done or ordered on the leaf stands on vellum of its own: the ground under it may be the King's black. */
const VELLUM: CSSProperties = { background: "var(--chip)", color: "var(--on-chip)", border: "1.5px solid var(--chip-frame)" };
/**
 * What somebody in the fight says, in the type of an event's words: its edge is against him and a point of it at his head, for
 * whoever stands nearer to it would seem to say it. Without room for it between her and him it stands over his head.
 */
function Says(props: { readonly words: string; readonly f: Placed; readonly her: Placed; readonly clear: Layout["window"]; readonly phone: boolean }) {
  const { f, clear, phone } = props, near = f.feet.x - f.before * 0.5 - 22, head = f.feet.y - f.height * 0.98, room = near - (props.her.feet.x + props.her.height * 0.34);
  const size = phone ? 20 : 23, long = Math.min(phone ? 250 : 380, (props.words.length + 2) * size * 0.46 + 40), over = room < long && head - clear.y > 2.6 * size + 44, w = over ? 320 : Math.min(long, Math.max(room, 150));
  const x = over ? Math.min(Math.max(f.feet.x, clear.x + 12 + long / 2), clear.x + clear.w - 12 - long / 2) : near;
  return (
    <p data-region="says" role="status" style={{ ...VELLUM, position: "absolute", left: x, top: over ? head - 20 : Math.max(clear.y + 18, head), translate: over ? "-50% -100%" : "-100% 0", width: "max-content", maxWidth: w, boxSizing: "border-box", margin: 0, padding: phone ? "6px 14px 8px" : "10px 18px 12px", fontSize: size, lineHeight: 1.3, textWrap: "pretty", zIndex: "calc(var(--z-live) + 1)", pointerEvents: "none" }}>
      &ldquo;{props.words}&rdquo;
      <span aria-hidden="true" style={{ position: "absolute", width: 13, height: 13, background: "inherit", border: "inherit", borderLeft: 0, borderBottom: 0, ...(over ? { left: "50%", bottom: -8, rotate: "135deg" } : { right: -8, top: 16, rotate: "45deg" }) }} />
    </p>
  );
}

/** What a beast's rule has just done, over the beast: its sign and its number, and what that means the first time it happens (stage/deeds.ts). */
function Did(props: { readonly deed: Deed; readonly f: Placed; readonly phone: boolean }) {
  const { f, deed: d, phone } = props, size = phone ? 30 : 44;
  return (
    <p data-region="did" data-deed={d.sign} role="status" style={{ ...VELLUM, position: "absolute", left: f.feet.x, top: f.feet.y - f.height * 0.34, translate: "-50% -50%", width: "max-content", margin: 0, padding: d.words === null ? "5px 9px" : "5px 14px 5px 9px", display: "flex", alignItems: "center", gap: 8, fontSize: "var(--fs-lg)", lineHeight: 1.15, whiteSpace: "nowrap", zIndex: "calc(var(--z-live) + 1)", pointerEvents: "none" }}>
      <Glyph name={d.sign} size={size} />
      {d.n !== null && <span className="display" style={{ fontSize: size * 0.7, lineHeight: 1 }}>{d.n}</span>}
      {d.words !== null && <span>{d.words}</span>}
    </p>
  );
}

function orderAt(her: Placed, f: Placed): { readonly x: number; readonly w: number } {
  const from = her.feet.x + her.height * 0.17, room = f.feet.x - f.before - 10 - from, w = Math.max(190, Math.min(330, room));
  return { x: from + (room - w) / 2, w };
}
/** The two orders that hold this turn, of one that gives them, the new one first: a scroll that hangs from the border between her and it, clear of both. What breaks it is said where it is pointed at. */
function Orders(props: { readonly e: EncounterView["enemies"][number]; readonly at: Layout["window"]; readonly her: Placed; readonly f: Placed }) {
  const of = (id: string) => (props.e.traits ?? []).find((t) => t.id === id), now = of("order"), still = of("orderStill"), broken = now?.says.startsWith("Broken") === true;
  const tip = useTip({ title: now?.name ?? "", line: `${now?.says ?? ""}${still === undefined || broken ? "" : ` ${still.name}: ${still.says}`}` });
  if (now === undefined) return null;
  const { x, w } = orderAt(props.her, props.f), all = still === undefined ? [now] : [now, still];
  return (
    <div {...tip} data-region="orders" role="status" aria-label={all.map(({ name, says }) => `${name}. ${says}`).join(" ")} style={{ ...VELLUM, position: "absolute", left: Math.round(x), width: Math.round(w), boxSizing: "border-box", top: props.at.y + 22, padding: "8px 10px 10px", textAlign: "center", textWrap: "balance", zIndex: "calc(var(--z-live) + 1)", ...(broken ? { borderColor: "var(--hot)" } : {}) }}>
      {all.map(({ id, name }, i) => <span key={id} className="display" style={{ display: "block", fontSize: all.length === 1 ? "var(--fs-2xl, 30px)" : "var(--fs-xl, 25px)", lineHeight: 1.1, ...(i === 0 ? {} : { marginTop: 6, paddingTop: 6, borderTop: "1px solid var(--chip-frame)" }), ...(broken ? { color: "var(--hot)", textDecoration: "line-through", textDecorationThickness: 2 } : {}) }}>{name}</span>)}
    </div>
  );
}
const eatsAt = (her: Placed, f: Placed): number => (her.feet.x + her.height * 0.2 + f.feet.x - f.before - 10) / 2;
/** What the Taster does to the card she plays first hangs at the picture's top: over the cards it would lie on their names. It is the sign at its feet, larger. */
function Eats(props: { readonly at: Layout["window"]; readonly her: Placed; readonly f: Placed; readonly phone: boolean }) {
  const { f, phone } = props, tip = useTip({ title: "Tastes the next card", line: "The next card you play does nothing." });
  return (
    <span {...tip} data-region="eats" role="status" aria-label="The next card you play does nothing" style={{ ...VELLUM, borderColor: "var(--hot)", position: "absolute", left: Math.round(eatsAt(props.her, f)), translate: "-50% 0", top: props.at.y + (phone ? 18 : 34), padding: phone ? 5 : 9, display: "flex", zIndex: "calc(var(--z-live) + 1)" }}>
      <Glyph name="hungry" size={phone ? 34 : 52} />
    </span>
  );
}
/** Those who are on their way in, how many, at the edge of the picture they come in by: red-edged in the turn that brings them. Under the signs over the foes' heads (`heads`) where it would lie on one. */
function OnTheWay(props: { readonly more: NonNullable<BeastsView["more"]>; readonly turn: number; readonly frame: Rect; readonly rim: number; readonly heads: readonly Rect[]; readonly phone: boolean }) {
  const { more, frame, rim, phone } = props, off = rim + (phone ? 8 : 16), right = frame.x + frame.w - off, wide = (phone ? 60 : 90) + more.blows.length * (phone ? 66 : 90), high = phone ? 36 : 50;
  const top = [...props.heads].sort((a, b) => a.y - b.y).reduce((y, h) => (h.x + h.w > right - wide && h.y < y + high && h.y + h.h > y ? h.y + h.h + (phone ? 4 : 8) : y), frame.y + off);
  const tip = useTip({ title: "More on the way", line: more.says }, { focusable: true });
  return (
    <span {...tip} data-region="on-the-way" role="img" aria-label={more.says} style={{ ...VELLUM, ...(more.turn === props.turn ? { borderColor: "var(--hot)" } : {}), position: "absolute", left: right, translate: "-100% 0", top, padding: phone ? "3px 7px" : "5px 11px", display: "flex", alignItems: "center", gap: phone ? 4 : 7, zIndex: "calc(var(--z-live) + 1)" }}>
      <Glyph name="arrive" size={phone ? 26 : 36} />
      {/* One who strikes as it comes is told by its blow, as over a foe's head; how many, only where that says more. */}
      {(more.n > 1 || more.blows.length === 0) && <span className="display" style={{ fontSize: phone ? 21 : 28, lineHeight: 1 }}>{more.n}</span>}
      {more.blows.map((b, i) => (
        <span key={i} data-blow className="display" style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: phone ? 21 : 28, lineHeight: 1 }}>
          <Glyph name="hit" size={phone ? 22 : 30} />
          <span>{b.times > 1 && <span style={{ fontSize: "0.75em" }}>{b.times}×</span>}{b.n}</span>
        </span>
      ))}
    </span>
  );
}
/** The man himself, sitting on the floor, and over him what he means to do: nothing, then to go. His health stands at his feet as everybody's does: without it he was taken for spared, and then he was struck (a stranger, 2026-12-27). */
const MAN = "loy";
/** The rules by which what a foe will do hangs on the cards she plays (mechanics/beasts/loy.ts). */
const BY_CARDS: ReadonlySet<string> = new Set(["follows", "offers"]);

/** What it does if the turn ends now, all of it in one sign: three men carried a dozen between them (a player, 2026-12-23). */
function Means(props: { readonly plate: PlateModel; readonly intent: Intent | null; readonly name: string; readonly style: CSSProperties }) {
  const { intent, plate } = props, [, title, line] = /^(.*?): (.*)$/s.exec(allOf(intent?.chips ?? [])) ?? [undefined, props.name, allOf(intent?.chips ?? [])];
  const tip = useTip({ title: title!, line: line!.charAt(0).toUpperCase() + line!.slice(1) });
  return <IntentRow figure={plate.figure} intent={intent} u={1} joined={tip} style={props.style} />;
}
/** The blow it makes if she ends the turn the other way, the slug before it for Soft and the shell for in Shell: smaller and without its colour, by the one that is coming. */
function OtherBlow(props: { readonly intent: Intent; readonly soft: boolean; readonly phone: boolean }) {
  const { intent: i, soft } = props;
  const tip = useTip({ title: otherwiseTitle(soft), line: allOf(i.chips) });
  return (
    <span {...tip} data-region="other-blow" role="img" aria-label={`${soft ? "Soft" : "In Shell"}: ${allOf(i.chips)}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "2px 7px", background: "var(--chip)", color: "var(--on-chip)", border: "1.5px solid var(--chip-frame)", borderRadius: 6, fontSize: props.phone ? "var(--fs-lg)" : 23, lineHeight: 1 }}>
      <Glyph name={soft ? "soft" : "guard"} size={props.phone ? 18 : 26} style={PALE} />
      {i.chips.map((c, k) => (
        <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
          <Glyph name={c.glyph} size={props.phone ? 18 : 24} style={PALE} />
          {c.n !== null && <span>{c.times > 1 && <span style={{ fontSize: "0.75em" }}>{c.times}×</span>}{c.n}</span>}
        </span>
      ))}
    </span>
  );
}

/** Shell taken off a foe. */
const Lost = (props: { readonly from: number; readonly to: number }) => <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Glyph name="guard" size={20} />{props.from} &rarr; {props.to}</span>;

/** What the held card would do to a foe: its health after, or that it falls; or what a hit does to it in place of harm; and over that, what the foe does back to her on the spot. */
/** Who strikes her on the spot if she moults now, and how hard. */
function atMoult(o: Observation, enemies: readonly EnemyView[]): Climb["hit"] {
  const { answers } = o as Tried, e = enemies.find((x) => answers?.[MOULT_KEY]?.[x.uid] !== undefined);
  return e === undefined ? undefined : { by: e.name, n: answers![MOULT_KEY]![e.uid]! };
}
/** What a foe strikes her for on the spot, for what she is about to do: a blow, with the red edge of one that does not wait for the turn's end. */
const AtOnce = (props: { readonly n: number; readonly style: CSSProperties }) => <span data-region="answers" role="img" aria-label={`Hits you at once: ${props.n}`} className="display" style={{ ...VELLUM, borderColor: "var(--hot)", position: "absolute", display: "flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 0, fontSize: "var(--fs-lg)", whiteSpace: "nowrap", ...props.style }}><Glyph name="hit" size={24} />{props.n}</span>;
/** What a hit does where it does no harm, by the rule that takes it: it misses, the door is shut, a body falls off. */
const INSTEAD: Readonly<Record<string, string>> = { dodges: "slip", doors: "shutDoor" };

/** What a play puts on somebody: how much of it there would be. */
type Rise = { readonly glyph: string; readonly n: number; readonly was: number; readonly says: string; readonly bare: boolean };
const more = (was: readonly StatusChip[], then: readonly StatusChip[]): readonly Rise[] => then.flatMap((c) => ((n) => (c.n > n ? [{ glyph: c.glyph, n: c.n, was: n, says: wordOf(c), bare: c.shown === "none" }] : []))(was.find((x) => x.glyph === c.glyph)?.n ?? 0));
const Rises = (props: { readonly of: readonly Rise[]; /** Something is said before it. */ readonly after: boolean }) => props.of.map((r, i) => (
  <span key={r.glyph} data-region="rises" role="img" aria-label={r.says} style={{ display: "inline-flex", alignItems: "center", gap: 4, marginLeft: i > 0 || props.after ? 10 : 0 }}><Glyph name={r.glyph} size={24} />{!r.bare && (r.was > 0 ? <>{r.was} &rarr; {r.n}</> : r.n)}</span>
));

function PlaySays(props: { readonly answer: number | undefined; /** What it does of itself, hit; and from its middle to the page's edge, which that does not go over. */ readonly heeds: Heeds | undefined; readonly room: number; readonly hp: number; readonly after: number; /** Each blow of it, where there is more than one. */ readonly blows: Blows | undefined; /** Null: it takes nothing off it. */ readonly instead: ReactNode; /** What it puts on it. */ readonly gains?: readonly Rise[]; /** It would do more, and that is all it takes there (Loy in the open). */ readonly least: boolean; readonly x: number; readonly y: number }) {
  const b = props.blows, h = props.heeds;
  return (
    <span data-region="play-says" className="display" style={{ position: "absolute", left: props.x, top: props.y, transform: "translate(-50%, 0)", padding: "2px 10px", fontSize: "var(--fs-lg)", ...VELLUM, borderRadius: 0, zIndex: "var(--z-live)", whiteSpace: "nowrap", display: "flex", alignItems: "center" }}>
      {props.instead === undefined ? <>{props.hp} &rarr; {Math.max(0, props.after)}</> : props.instead}
      <Rises of={props.gains ?? []} after={props.instead !== null} />
      {b !== undefined && props.instead === undefined && <span style={{ fontSize: "0.72em", marginLeft: 7 }}>{b.times}×{b.n}</span>}
      {props.least && props.instead === undefined && <Glyph name="strikesFirst" size={22} style={{ marginLeft: 6 }} />}
      {props.answer !== undefined && <AtOnce n={props.answer} style={{ left: "50%", bottom: "calc(100% + 5px)", translate: "-50% 0" }} />}
      {h !== undefined && <span data-region="heeds" role="img" aria-label={h.says} style={{ ...VELLUM, position: "absolute", display: "flex", alignItems: "center", gap: 4, ...(props.room < 170 ? { right: `calc(50% - ${props.room}px)` } : { left: "50%", translate: "-50% 0" }), bottom: "calc(100% + 5px)", padding: "3px 9px", borderRadius: 0 }}><Glyph name={h.sign} size={28} />{h.times === undefined ? h.n : `${h.times}×${h.n}`}</span>}
    </span>
  );
}

/** What the held card brings down on her there and then: her health after it, or what it leaves of her Shell. On a phone it stands right over her Shell, for the card itself lies over her: under her bar it lay on her relics (a player, 2026-12-27). */
function HerSays(props: { /** Where her Shell begins. */ readonly over: number; readonly took: Took; /** What it puts on her. */ readonly gains: readonly Rise[]; readonly hp: number; readonly shell: number; readonly at: Placed; readonly phone: boolean }) {
  const { took, gains, hp, shell, at: { feet, plate }, phone } = props, hurt = took.health > 0 || took.shell > 0;
  if (!hurt && gains.length === 0) return null;
  return (
    <span data-region="her-says" className="display" style={{ position: "absolute", ...(phone ? { left: plate.x + plate.w - 2, top: Math.max(plate.y + 50, props.over - 29), transform: "translate(-100%, 0)", fontSize: 16 } : { left: feet.x, top: plate.y - 44, transform: "translate(-50%, 0)", fontSize: "var(--fs-lg)" }), padding: phone ? "0 7px" : "2px 10px", ...VELLUM, borderRadius: 0, zIndex: "var(--z-live)", whiteSpace: "nowrap", display: "flex", alignItems: "center" }}>
      {took.health > 0 ? <span>{hp} &rarr; {Math.max(0, hp - took.health)}</span> : took.shell > 0 && <Lost from={shell} to={Math.max(0, shell - took.shell)} />}
      <Rises of={gains} after={hurt} />
    </span>
  );
}

/** No line round the place a card is let go at: the stage lights whoever it is for, by his own outline (`AimLine`). Only a page without its paintings draws one. */
/** No frame round a foe a card is held over: the picture lights him. A function, so that the shell's tint of the place that is lit does not lie over it, a grey box behind him (a film, 2026-12-23). */
const noRing = (): CSSProperties => ({ borderWidth: 0, outline: "none", background: "none" });
const FOE_RING: CSSProperties = { borderWidth: 4, borderColor: "var(--focus)", outline: "none" };

/** A sign over a foe: it swells as what it says begins, and is gone at the contact. */
const SIGN = {
  stands: { scale: "1", opacity: 1, transition: "opacity 160ms ease-out, scale 160ms ease-out" },
  lit: { scale: String(SWELLS), opacity: 1, transition: "scale 110ms ease-out" },
  gone: { scale: "0.9", opacity: 0, visibility: "hidden", transition: "opacity 70ms linear, scale 70ms linear, visibility 0s 70ms" },
} as const satisfies Readonly<Record<string, CSSProperties>>;
/** Of several blows as many as are still to land. */
const fewer = (i: Intent | null, left: number): Intent | null => (i === null || left < 1 ? i : { ...i, chips: i.chips.map((c) => (c.glyph === "hit" && c.times > left ? { ...c, times: left } : c)) });
/** The signs of a blow that does not come as things stand. */
const PALE: CSSProperties = { filter: "saturate(.25)", opacity: 0.8 };

/** The frame about a foe's place is not drawn where the stage draws a line round the foe itself. */
const AIM_CSS = ':root:has([data-stage="webgl"]) [data-control="aim-at"]:not(:focus-visible) { border-color: transparent !important; background: none !important; box-shadow: none !important; outline: none !important; }';
/** The blow of the next turn is paler than one that comes now: jaws wide open, with no colour in them. "Next turn" and "not yet" left four strangers asking: this End turn, or the one after? */
const NEXT_CSS = `[data-region="fight"] [data-intent-joined] [data-chip-glyph="winds"] > span { opacity: .8; }`;

/** A great foe's name as he comes, written large on a band let into the picture's upper border; it goes as the hand is dealt. */
function Named(props: { readonly name: string; readonly frame: Rect; /** Where its middle is, if not the frame's: on a phone his sign would lie over it. */ readonly between: number | null; readonly field: FieldOf; readonly phone: boolean }) {
  const is = useSyncExternalStore(named.subscribe, named.get, named.get), pace = usePace();
  if (is === null) return null;
  const { frame: r, phone } = props, trim = TRIMS[props.field], size = phone ? 27 : 60;
  return (
    <div data-region="named" data-goes={is === "goes" ? "" : undefined} role="status" style={{ position: "absolute", left: r.x, width: props.between === null ? r.w : 2 * (props.between - r.x), top: r.y + (phone ? 5 : 12.6), display: "flex", justifyContent: "center", translate: "0 -50%", pointerEvents: "none", zIndex: "calc(var(--z-live) + 2)", "--pace": pace } as CSSProperties}>
      <span className="m-named display" style={{ background: trim.bar, color: trim.shine[0], borderColor: trim.gold, borderWidth: phone ? 2 : 3.6, outlineWidth: phone ? 1.2 : 1.6, fontSize: size, padding: `${size * 0.05}px ${size * 0.95}px ${size * 0.15}px`, "--stop": trim.stop } as CSSProperties}><span>{props.name}</span></span>
    </div>
  );
}
/** In a fight the head of the leaf has no ground of its own: a claw that goes over the border goes on over the vellum there. And a card picked up stands before the small signs of whoever stands over it. */
const NAMED_CSS = `[data-region="fight"] > [data-region="run-bar"] { background: none !important; } [data-region="fight"] [data-zone="hand"]:has(> [data-up]) { z-index: calc(var(--z-live) + 1); }
.m-named { position: relative; display: block; border-style: solid; outline: solid ${INK.iron}; box-shadow: inset 0 0 0 1.4px ${INK.iron}; line-height: 1; white-space: nowrap; font-weight: 700; clip-path: inset(-3px 50%); animation: m-named calc(220ms * var(--pace)) ease-out forwards; }
.m-named::before, .m-named::after { content: ""; position: absolute; top: 50%; width: .2em; height: .2em; margin-top: -.1em; rotate: 45deg; background: var(--stop); box-shadow: 0 0 0 .025em ${INK.iron}; } .m-named::before { left: .4em; } .m-named::after { right: .4em; }
.m-named > span { display: block; clip-path: inset(-10% 100% -20% 0); animation: m-writes calc(420ms * var(--pace)) calc(160ms * var(--pace)) linear forwards; }
[data-goes] > .m-named { clip-path: inset(-3px); animation: m-shuts calc(190ms * var(--pace)) ease-in forwards; } [data-goes] > .m-named > span { clip-path: none; animation: none; }
@keyframes m-named { to { clip-path: inset(-3px); } } @keyframes m-shuts { to { clip-path: inset(-3px 50%); } } @keyframes m-writes { to { clip-path: inset(-10% -4% -20% 0); } }`;

/** Tells the stage who the held card can go to (`names`, one after another), and which of them is pointed at. */
function AimLine(props: { readonly names: string; readonly over: string | null }): null {
  useEffect(() => {
    aimedAt.set({ at: props.names === "" ? [] : props.names.split(","), over: props.over });
    return () => aimedAt.set({ at: [], over: null });
  }, [props.names, props.over]);
  return null;
}

/** What the rules' words on a card mean, while it is pointed at: not for a pointer only passing over. */
function Meanings(props: { readonly text: string; readonly without: Without | null; /** The card raised. */ readonly by: Rect; readonly hand: Rect; /** How far down the hand the names go. */ readonly under: number | null; /** Where it stands over the hand, where there is no room in it. */ readonly over: { readonly x: number; readonly w: number; readonly foot: number }; readonly measure: Measure }) {
  const { by, without } = props, means = useMeanings(props.text), said = [...(without === null ? [] : [saidOf(without)]), ...(means?.said ?? [])];
  if (said.length === 0) return null;
  const { x, w, foot } = props.under === null ? props.over : (meansBeside(by, props.hand, props.under, said, props.measure) ?? props.over);
  return (
    <span className="tip" style={{ position: "absolute", bottom: by.y + by.h - foot, left: x - by.x, width: w, boxSizing: "border-box", padding: MEANS.pad, background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--line)", animation: "comes-late .16s .4s both", ["--fs-sm" as string]: `${MEANS.px}px`, lineHeight: 1.25 }}>
      {without !== null && <Lacks {...without} />}
      {means?.node}
    </span>
  );
}


/** Glue over a card, running down it: it comes loose when she moults. */
function Glue(props: { readonly w: number; readonly h: number }) {
  const { w, h } = props, x = (n: number) => (n * w).toFixed(1), y = (n: number) => (n * h).toFixed(1);
  return (
    <span data-glued="" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={`M-5 -4H${w + 5}V${y(0.2)}C${x(1)} ${y(0.34)} ${x(0.9)} ${y(0.34)} ${x(0.9)} ${y(0.22)}C${x(0.89)} ${y(0.15)} ${x(0.8)} ${y(0.15)} ${x(0.79)} ${y(0.24)}V${y(0.44)}C${x(0.79)} ${y(0.52)} ${x(0.68)} ${y(0.52)} ${x(0.68)} ${y(0.44)}V${y(0.26)}C${x(0.67)} ${y(0.16)} ${x(0.55)} ${y(0.16)} ${x(0.54)} ${y(0.24)}C${x(0.53)} ${y(0.32)} ${x(0.44)} ${y(0.32)} ${x(0.43)} ${y(0.24)}C${x(0.42)} ${y(0.16)} ${x(0.3)} ${y(0.16)} ${x(0.29)} ${y(0.26)}V${y(0.52)}C${x(0.29)} ${y(0.6)} ${x(0.16)} ${y(0.6)} ${x(0.16)} ${y(0.52)}V${y(0.24)}C${x(0.15)} ${y(0.16)} ${x(0.05)} ${y(0.2)} -5 ${y(0.14)}Z`} fill="#dcc78c" fillOpacity={0.4} stroke="#5f4a1c" strokeWidth={2} />
        <path d={`M${x(0.195)} ${y(0.3)}V${y(0.5)}M${x(0.715)} ${y(0.28)}V${y(0.42)}M${x(0.06)} ${y(0.05)}H${x(0.3)}`} stroke="#fff8df" strokeOpacity={0.7} strokeWidth={4} strokeLinecap="round" fill="none" />
      </svg>
      <span className="display" style={{ position: "absolute", left: 0, right: 0, top: h * 0.33, padding: "5px 4px", background: "#5f4a1c", color: "#fff8df", fontSize: 16, lineHeight: 1.1, textAlign: "center" }}>Glued until you moult</span>
    </span>
  );
}

function InHand(props: { /** It is marked, to be given: what it says so. */ readonly goes?: string | null; /** A foe has glued it into her hand. */ readonly glued?: boolean; readonly peek: "more" | "less" | null; readonly card: HandCard; readonly spot: EntrySpot; readonly state: CardState; /** Its place is bare: it is in the air. */ readonly bare?: boolean; readonly measure: Measure }) {
  const { card, spot, state } = props, goes = props.goes ?? null;
  if (useForm() === "phone") return <PhoneCard {...props} />;
  // Held, it is cut out of the leaf, and its place is bare.
  return (
    <Lifts up={goes !== null} by={[0, -14]}>
    <span data-then={props.peek ?? undefined} data-goes={goes ?? undefined} style={{ position: "absolute", inset: 0, display: "block", visibility: props.bare === true ? "hidden" : undefined }}>
      <Entry face={card.face} w={spot.w} h={spot.h} written={spot.as} paint={state.playable} says={card.says} cut={goes !== null} measure={props.measure} />
      {props.glued === true && <Glue w={spot.w} h={spot.h} />}
      {goes !== null && <span data-region="waits" className="display" style={{ position: "absolute", left: 0, right: 0, top: spot.h * 0.33, padding: "5px 4px", background: "var(--focus)", color: "var(--ink)", fontSize: 17, lineHeight: 1.1, textAlign: "center" }}>{goes}</span>}
    </span>
    </Lifts>
  );
}

/** The layout a page of the run stands in: its window and the dressed bar's height over it, or none. */
export function framedOf(dress: Dress | null, box: Props["box"], o: Parameters<Dress["bar"]>[0]): { readonly window: Layout["window"]; readonly bar: number } | null {
  if (dress === null) return null;
  return { window: dress.frame.window(box), bar: BAR_H + (dress.bar(o).progress === undefined ? 0 : PROGRESS_H) };
}

export function Fight(props: Props & { readonly dress?: Dress | null }) {
  const { model: m, send, box } = props;
  // The card held now, by a drag or picked up: what it would do is said over each foe while it is.
  const inHand = useHandNow((n) => (n === null ? undefined : n.by === "read" ? null : n.uid));
  const heldUid = inHand === undefined ? m.aim : inHand;
  const dragged = useHandNow((n) => (n?.by === "drag" ? n.uid : null)), read = useHandNow((n) => (n?.by === "read" ? n.uid : null));
  // The foe the hand would send it to, and no reckoning of our own: where two figures overlap, the one that is lit is the one that is hit.
  const over = useHandNow((n) => (n === null || n.by === "read" ? null : n.over));
  const without = useWithout(m.shown === null || m.shown === m.obs ? m.obs : null);
  // The moult's control pointed at: the plates and the intents show the fight as it would stand after it. End turn: she and her bars stand as she will when she wakes.
  const [peeking, setPeek] = useState<"moult" | "end" | null>(null);
  const peeks = (what: "moult" | "end") => (on: boolean): void => setPeek((was) => (on ? what : was === what ? null : was));
  const woken = peeking === "end" && m.obs !== null && (m.shown === null || m.shown === m.obs) ? (m.obs as Tried).wakes?.() ?? null : null, wakesAs = viewOf(woken?.enc ?? {});
  const wakesTo = wakesAs === null ? null : wakesAs.shell / Math.max(1, wakesAs.holds);
  useEffect(() => {
    wakesNow.set(wakesTo);
    return () => wakesNow.set(null);
  }, [wakesTo]);
  // The cards marked to be given to a card that asks for them, and those just given, on their way.
  const pending = encounterOf(m.obs)?.pending ?? null;
  const picks = useMarked(m.shell.revision, pending !== null && pending.choice !== "scryPlace" ? pending.remaining : 0);
  const [going, setGoing] = useState<readonly Going[]>([]);
  const won = useSyncExternalStore(alone.subscribe, alone.get, alone.get);
  // Beaten, and nobody comes after them: the cards she still holds are off the page before it is turned.
  const beaten = useSyncExternalStore(fell.subscribe, fell.get, fell.get) && encounterOf(m.obs) === null;
  usePasses(m.shell.replayKind === "own", () => send({ kind: "skip" }));
  // Nothing of the table before the leaf is painted, and nothing answers a mouse that has not been moved since the map (the lead, 2026-12-23).
  const painted = useSyncExternalStore(laid.subscribe, laid.get, laid.get);
  useLayoutEffect(() => quiet.falls(true), []);
  const hardens = useSyncExternalStore(dry.subscribe, dry.get, dry.get);
  const signed = useSyncExternalStore(meant.subscribe, meant.get, meant.get);
  // The Shell the card pointed at would leave her in: her body and the bar show it.
  const adds = wouldWear(m, heldUid ?? read), most = viewOf(encounterOf(m.obs) ?? {})?.holds ?? 30;
  useEffect(() => {
    would.set(adds === null ? null : adds / Math.max(1, most));
    return () => would.set(null);
  }, [adds, most]);
  const heard = useSyncExternalStore(spoken.subscribe, spoken.get, spoken.get);
  const deeds = useSyncExternalStore(did.subscribe, did.get, did.get), stood = useRef(new Map<string, Placed>()), broken = useRef(new Set<number>());
  // The hand and its piles as the replay folds them: the turn's discards leave and its draws come in on their cues.
  const dealt = presentedHand(m);
  const letters = useMeasure(), pace = usePace(), page = useStore();
  useEffect(() => meets(page), [page]);
  const dress = props.dress ?? null;
  const o = m.shown ?? m.obs;
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  // As her turn begins what she wears hardens, and the moult pays what it pays from then on. With motion off nothing is on its way: a fight opened
  // with 0 on her for one picture, and then the 15 she walks in with (2026-12-25).
  const shell = viewOf((hardens || pace === 0 ? encounterOf(m.obs) : null) ?? enc);
  const climb = o === m.obs ? ((o as Tried).climb ?? null) : null;
  const then = peeking === "moult" ? climb : null;
  const v = m.view?.encounter ?? null;
  // Until the replay has folded the fight's start in (a step that cuts to the fight through another cut: a day ends,
  // then its first fight), nothing of it is dealt: no enemy stands, the hand is empty and the numbers are blank.
  const enemies = standing(enc, v), phone = box.form === "phone";
  // Whoever climbs out of a shell stands there while the page still knows the shell: of him nothing is said till the step is told.
  if (o === m.obs) broken.current.clear();
  else for (const x of v?.enemies ?? []) if (x.hp <= 0) broken.current.add(x.uid);
  const climbs = (e: EnemyView): boolean => broken.current.has(e.uid) && (v?.enemies.find((x) => x.uid === e.uid)?.hp ?? 0) > 0;
  // At the feet of one that has got into another shell stands what is so of that one, and as wide as for that one, though the step is still told.
  const later = o !== m.obs && signed.into.length > 0 ? encounterOf(m.obs) : null;
  const nowIn = (e: EnemyView): { readonly e: EnemyView; readonly enc: EncounterView } => {
    const is = signed.into.includes(enemyId(e.uid)) ? later?.enemies.find((x) => x.uid === e.uid) : undefined;
    return later === null || is === undefined ? { e, enc } : { e: { ...is, intent: e.intent }, enc: later };
  };
  const caption = dress?.caption?.(m) ?? null;
  const hp = m.view?.hp ?? o.run.hp;
  const framed = framedOf(dress, box, o), as = layoutOf(box, enc, enemies, framed), to = later === null ? null : layoutOf(box, later, later.enemies, framed);
  const plain = to === null ? as : { ...as, figures: as.figures.map((f) => (signed.into.includes(f.id) ? to.figures.find((x) => x.id === f.id) : undefined) ?? f) };
  const l = withSigns(plain, new Map<FigureId, Told>([[HERO, { plate: { ...heroPlate(o, woken?.enc ?? then ?? enc, woken === null && then === null ? v : null, woken?.hp ?? hp), ...(shell === null ? {} : { block: 0 }) }, name: "Dame Gunnora Tull" }], ...enemies.filter((e) => !climbs(e)).map((x) => ((now) => [enemyId(x.uid), { plate: enemyPlate(now.e, v, enc.intentsHidden, (o as Tried).counts, now.enc), name: now.e.name, foe: true }] as const)(nowIn(x)))]), letters, phone);
  const placed = (id: string) => l.figures.find((f) => f.id === id)!;
  for (const f of l.figures) stood.current.set(f.id, f);
  const end = endTurnKey(m.legal);
  /** With Perkin Loy sitting there and his shells gone, ending the turn is a deed of its own. */
  const endsBy = enc.enemies.some((e) => (e.enemy as string) === MAN && e.intent?.action === "goes") ? LOY.go : "End turn";
  const held = dealt!;
  const hero = placed(HERO), hurdle = hurdleIn(l, shell, v?.block ?? enc.block);
  // A choice from the hand the engine waits on (a card to put on top, to stuff in): the hand's cards are marked for it.
  const choice: Question | null = enc.pending !== null && pending !== null && enc.pending.choice !== "scryPlace" ? { choice: enc.pending.choice, remaining: enc.pending.remaining, done: m.legal.find((x) => x.action.t === "doneChoosing")?.key ?? null, loads: shell?.goIn !== undefined } : null;
  // Only what can go in is lit; the engine's own list has the whole hand in it.
  const keyFor = (uid: number): ActionKey | null => shell?.goIn?.some((x) => (x as unknown as number) === uid) === false ? null : m.legal.find((x) => x.action.t === "chooseCard" && (x.action.card as unknown as number) === uid)?.key ?? null;
  const marked = choice === null ? [] : picks.marked.filter((u) => keyFor(u) !== null);
  // While the moult is pointed at each card says what it would say after it, what changes marked.
  const grown = new Map((then?.hand ?? []).flatMap((c) => {
    const h = held.hand.find((x) => x.uid === c.uid);
    if (h === undefined || (h.text === c.text && h.cost === c.cost)) return [];
    const now = faceOf(h), face = { ...faceOf(c), was: { text: now.text, cost: now.cost } };
    const less = said(now.text, face.text).some((x) => x.is === "less") || (now.cost !== null && c.cost !== null && c.cost > now.cost);
    return [[c.uid as number, { face, is: less ? "less" : "more" }] as const];
  }));
  // Held over one of several, it says what lands on that one: Cut said 14 and did 21 to a foe that was Cracked (player 10, 2026-12-24).
  const onto = then !== null || o !== m.obs || heldUid === null ? undefined : enemies.find((e) => enemyId(e.uid) === over), aimedCard = onto === undefined ? undefined : held.hand.find((h) => h.uid === heldUid);
  if (onto !== undefined && aimedCard !== undefined) {
    const now = faceOf(aimedCard), text = faceOf({ ...aimedCard, text: (o as Tried).over?.(aimedCard.uid, onto.uid) ?? aimedCard.text }).text;
    if (text !== now.text) grown.set(aimedCard.uid, { face: { ...now, text, was: { text: now.text, cost: now.cost } }, is: said(now.text, text).some((x) => x.is === "less") ? "less" : "more" });
  }
  const cards = held.hand.map((h): HandCard => {
    const ways = choice === null ? waysOf(m.legal, h.uid) : [];
    if (choice === null) return { uid: h.uid, face: grown.get(h.uid)?.face ?? faceOf(h), ways, why: ways.length > 0 || enc.unused?.includes("energy") === true ? undefined : (tooDear(h.cost, v?.energy ?? enc.energy) ?? (h as { readonly why?: string | null }).why ?? undefined), says: costSays(h.cost, ways, enc) };
    return { uid: h.uid, face: faceOf(h), ways, ...(keyFor(h.uid) === null ? { answer: null } : { gives: [GIVEN] }), says: null };
  });
  // What is picked up and needs no foe is used by a second press on itself, as well as by one on the table.
  const again = (c: HandCard): HandCard => (c.uid === m.aim && c.answer === undefined && c.why === undefined && c.ways.length === 1 && c.ways[0]!.at === TABLE ? { ...c, answer: c.ways[0]!.key } : c);
  // The jars she carries stand in their own places, and to the hand they are cards of it.
  // One thrown is out of its place at once.
  const kept = encounterOf(m.obs)?.rack ?? [];
  const rack = (enc.rack ?? []).filter((r) => m.obs === o || kept.some((k) => k.card.uid === r.card.uid));
  const jars = phone ? phoneJars(l.rack) : rackPlaces(l.rack);
  const filled = rack.map((_, i) => jars[i] ?? jars[jars.length - 1]!), jarred = new Map(rack.map((r) => [r.card.uid as unknown as number, r.favor as unknown as string]));
  // A hand that is being dealt stands from its first card on as it will with its last.
  const laidOut = withComing(held.hand, (encounterOf(m.obs)?.hand ?? []) as unknown as typeof held.hand), faces = laidOut.map((h) => faceOf(h));
  const needs: Needs = (h) => faces.map((f) => phoneNeeds(f, h, letters));
  const saysAt = (f: ReturnType<typeof faceOf>, i: number) => ({ ...wordedOf(f), sum: sumOf(f), why: (laidOut[i] as { readonly why?: string | null }).why ?? undefined });
  const written = phone ? { whole: false, tight: TIGHT, at: phoneSpots(faces.length, l.hand, needs).map((spot): EntrySpot => ({ ...spot, as: { form: "phone" } })) } : layDrawn(faces.map(saysAt), laidOut.map((h, i) => saysAt(grown.get(h.uid)?.face ?? faces[i]!, i)), { ...l.hand, high: raisedTo(l) }, letters);
  // Whole entries can be read as they stand, and while cards are marked to be given a slip over them would hide which are.
  const inPlace = choice !== null && written.whole;
  const spots = held.hand.map((h) => written.at[laidOut.findIndex((x) => x.uid === h.uid)]!).map((s) => (inPlace ? { ...s, lifted: { w: s.w, h: s.h } } : s));
  const heldWays = heldUid === null ? [] : waysOf(m.legal, heldUid);
  // Over one foe, what it does is what that play does, to each of them; else each says what it would do to him.
  const aimed = heldWays.find((w) => w.at === over);
  // What she is about to do, where a foe strikes her for it on the spot: the moult pointed at, or the card held, wherever it is let go.
  const about = then !== null ? MOULT_KEY : (aimed ?? heldWays[0])?.key as string | undefined;
  /**
   * What the next play or the turn's end would do is asked of this. While a play of hers is told it is the fight as that play leaves
   * it, and none once the fight is won: a card taken up while a blow was told said "34 → 37" (a film, 2026-12-23). While their
   * turn is told it is the fight as it stood before that.
   */
  const asked = (o !== m.obs && (encounterOf(m.obs)?.turn ?? ((m.obs?.run.hp ?? 0) > 0 ? enc.turn : null)) === enc.turn ? m.obs : o) as Tried;
  const inIt = (e: EnemyView): EnemyView => encounterOf(asked)?.enemies.find((x) => x.uid === e.uid) ?? e;
  const endsOf: NonNullable<Tried["ends"]> = (about) => asked.ends?.(about) ?? null;
  /** The way the held card goes as it is held now: at the foe it is over, or where it needs none. And the fight as that leaves it. */
  const lands = then !== null || o !== m.obs ? undefined : aimed ?? (heldWays[0]?.at === TABLE ? heldWays[0] : undefined), left = lands === undefined ? null : asked.after?.(lands.key) ?? null;
  const onHer = (enc: EncounterView): readonly StatusChip[] => heroPlate(o, enc, null, hp, null).statuses.filter((c) => (c as { readonly rests?: true }).rests !== true);
  /** What it costs is the same wherever it goes. */
  const pays = then ?? left ?? (heldWays[0] === undefined || o !== m.obs ? null : asked.after?.(heldWays[0].key) ?? null);
  /** What the turn's end costs her: now, or after what she points at, a card read, held or aimed, or the moult. */
  const asks = then !== null ? [MOULT_KEY as ActionKey] : (aimed !== undefined ? [aimed] : heldWays.length > 0 ? heldWays : ((uid) => (uid === null ? [] : waysOf(m.legal, uid)))(read)).map((w) => w.key);
  const ends = choice !== null || end === null ? null : (asks.length === 0 ? null : endsOf(asks)) ?? endsOf(null);
  const mine: PlateModel = { ...(woken !== null ? heroPlate(o, woken.enc, null, woken.hp) : heroPlate(o, then ?? enc, then === null ? v : null, hp, ends)), ...(shell === null ? {} : { block: 0 }) };
  /** What is coming would kill her: every hit's label says so. */
  const deadly = ends?.dies === "yes";
  const feeding = ((h) => h !== undefined && givesFood(game.content.cards[h.card]))(held.hand.find((h) => h.uid === heldUid));
  const tries = asked.tries, strikes = held.hand.find((h) => h.uid === heldUid)?.type === "attack";
  // What comes down on her is the same wherever she aims it, or it is not told until she does.
  const comes = (aimed === undefined ? heldWays : [aimed]).map((w) => asked.hers?.[w.key as string]), hers = comes.every((c) => c?.health === comes[0]?.health && c?.shell === comes[0]?.shell) ? comes[0] : undefined;
  // The line round a beast is drawn by the stage, from its own outline; and round her, or round all it strikes, where the card needs no aim.
  const struck = (w: Way): readonly string[] => enemies.filter((e) => ((n) => n !== undefined && n !== inIt(e).hp)(tries?.[w.key as string]?.[e.uid])).map((e) => enemyId(e.uid));
  const canGo = [...new Set(heldWays.flatMap((w) => (w.at !== TABLE ? [w.at] : ((all) => (all.length > 0 ? all : [HERO]))(struck(w)))))].join();
  const beasts = beastsIn(enc), whose = beasts?.ball == null ? undefined : stood.current.get(enemyId(beasts.ball.foe));
  // Who has her relics on, and the presses that take one back.
  const worn = beasts?.carried == null ? undefined : l.figures.find((f) => f.id === enemyId(beasts.carried!.foe)), backs = new Map(o !== m.obs ? [] : m.legal.flatMap((x) => (x.action.t === "mech" && x.action.payload.startsWith(BACK) ? [[x.action.payload.slice(BACK.length), x.key] as const] : [])));
  const runs = beasts?.loy.runsFor ?? null;
  const onTheWay = beasts?.more ?? null;
  const isGlued = (uid: number): boolean => beasts?.glued.some((u) => (u as unknown as number) === uid) === true;
  const jarCards = rack.map((r) => jarCard(r, choice === null ? waysOf(m.legal, r.card.uid as unknown as number) : [])).map(again);
  const inReach = [...cards.map(again), ...jarCards], picked = inReach.find((c) => c.uid === m.aim);
  /** Nothing is left that she could do but end her turn. */
  const spent = choice === null && !inReach.some((c) => c.why === undefined && c.ways.length > 0) && !m.legal.some((l) => l.action.t === "mech");
  /** The way on is the leaf's own corner; on a phone it is a button, under the thumb and clear of Undo. */
  const turns = !phone && choice === null && dress === null, theirs = o !== m.obs && (encounterOf(m.obs)?.turn ?? enc.turn) !== enc.turn;
  /** The marked cards as they stand in the row, to be drawn on their way out of it. */
  const goingOf = (): readonly Going[] => marked.flatMap((uid) => {
    const i = cards.findIndex((c) => c.uid === uid), card = cards[i], s = spots[i];
    return card === undefined || s === undefined ? [] : [{ uid, rect: { x: l.hand.x + s.x, y: l.hand.y + s.y - 14, w: s.w, h: s.h }, draw: <InHand card={{ ...card, face: { ...card.face, uid: -1 }, says: null }} spot={s} state={{ playable: true, up: false, picked: false }} peek={null} measure={letters} /> }];
  });
  // A card pointed at, gone to by the keys or a finger, or taken up: the hand's own face again, larger, in the place (`r`) the hand gives it beside the others.
  const large = (card: HandCard, state: CardState, _: unknown, r: Rect | null) => {
    const jar = rack.findIndex((x) => (x.card.uid as unknown as number) === card.uid);
    if (phone) return <PhoneLook key={card.uid} measure={letters} box={box} card={card} state={state} jar={jar >= 0} without={without.get(card.uid) ?? null} onDrop={() => send({ kind: "local", msg: { t: "drop" } })} />;
    if (jar >= 0) return card.tip === undefined || state.up ? null : <JarSays wide={l.window.x + l.window.w} says={card.face.text} tip={card.tip} by={filled[jar]!} foot={l.rack.y + l.rack.h} />;
    if (r === null || inPlace) return null;
    const { as } = spots[cards.findIndex((c) => c.uid === card.uid)]!, foot = state.up ? (card.answer === undefined ? AT_A_FOE : AGAIN) : card.why;
    return (
      <span data-slip={state.up ? "held" : "read"} data-then={grown.get(card.uid)?.is}>
        <EntrySlip face={{ ...card.face, uid: -1 }} laid={slipIn(wordedOf(card.face), r, as.form !== "long", foot, letters)} paint={state.playable} foot={foot} tips />
        {isGlued(card.uid) && <Glue w={r.w} h={r.h} />}
        {!state.up && <Meanings text={card.face.text} without={without.get(card.uid) ?? null} by={r} hand={l.hand} under={namedTo(as)} over={{ ...meansAt(l, r.x + r.w / 2, overs.map((o) => boxOf(o, heads.get(o.id)!))), foot: l.feet.y - 6 }} measure={letters} />}
      </span>
    );
  };
  /** What stands over a foe. One with two blows shows both, the one that comes as things stand and small beside it the other; they change places as she does. */
  const signsOf = (e: EnemyView) => {
    const next = foeShown(e, then), turned = next !== e && shell?.moult.smells.includes(e.uid) === true;
    // Its sign as the turn is told: the one it comes with goes as it is done, and her turn begins with the next.
    const told = o !== m.obs, comes = told && signed.next, page = comes ? m.obs! : o, on = comes ? encounterOf(m.obs) : enc, does = !comes ? e : on?.enemies.find((x) => x.uid === e.uid);
    const goes = !told ? null : does === undefined || signed.over || signed.done.includes(enemyId(e.uid)) ? "gone" as const : signed.at === enemyId(e.uid) ? "lit" as const : null;
    const either = (page as Tried).otherwise ?? null, two = either !== null && either.foes.includes(e.uid) && on?.intentsHidden !== true;
    const flips = two && then !== null && next !== e && next.intent?.name !== e.intent?.name;
    // While the moult is pointed at, what comes after it is all there is to see; and of several foes each shows only that and what comes as things stand.
    const across = !two || then !== null || enemies.length > 1 ? null : ((x) => (x === undefined ? null : landing(intentOf(x.intent, false), x, either.enc)))(either.enc.enemies.find((x) => x.uid === e.uid));
    const bare = (v?.block ?? enc.block) === 0;
    const now = nowIn(e), plate = plateShown(now.e, then, v, now.enc, (o as Tried).counts ?? [], phone);
    const sign = comes && does !== undefined && on !== null ? enemyPlate(does, null, on.intentsHidden, [], on, phone).intent : goes === "lit" ? fewer(plate.intent, signed.left) : plate.intent;
    // With a card over it, or one that needs no aim held, it shows what it would then come with; one that answers her cards, with the card she points at.
    const play = about ?? asks[0], after = left ?? (told || then !== null || play === undefined || !(e.traits ?? []).some((t) => BY_CARDS.has(t.id)) ? null : (o as Tried).after?.(play as ActionKey) ?? null);
    const foe = after?.enemies.find((x) => x.uid === e.uid && x.enemy === e.enemy), would = after === null || foe === undefined ? null : enemyPlate(foe, null, after.intentsHidden, [], after, phone).intent;
    return { gains: left === null || foe === undefined ? [] : more(statusChips(e.statuses), statusChips(foe.statuses)), turned: turned || flips, goes, across, bare, plate, sign: would ?? sign, name: now.e.name, ahead: aheadOf(then ?? now.enc) };
  };
  /** The shell he runs for where it stands behind him, as far as the picture goes. */
  const shellAway = (shell: string, f: Placed): Rect => {
    const r = awayAt(shell, hero.height, f.feet.x - l.stage.x, f.feet.y - l.stage.y, roomOf(l.stage.w)), x = r.x + l.stage.x;
    return { x, y: r.y + l.stage.y, w: Math.min(r.w, l.window.x + l.window.w - x), h: r.h };
  };
  const signs = new Map(enemies.filter((e) => !climbs(e) && (e.enemy as string) !== MAN).map((e) => [e.uid, signsOf(e)]));
  const pic = miniatureOn(l.stage, l.floor - l.stage.y);
  const overs = [...signs].flatMap(([uid, { sign, across }]): Over[] => ((f) => (sign === null || f.face !== undefined ? [] : [{ id: f.id, x: f.intent.x, foot: f.intent.y, intent: sign, other: across }]))(placed(enemyId(uid))));
  const heads = overHeads(overs, skyBeside(hero, pic, phone), phone);
  const tagged = phone ? tagsAt(box.size) : l.stage.y + INSIDE.y, moulting: Climb = { then: climb, hit: atMoult(o, enemies) };
  // The note of the moult lies on nothing that the moult changes: no card's words, not her nor a shell of hers, no foe and no sign.
  const first = enemies[0] === undefined ? undefined : placed(enemyId(enemies[0].uid)), order = enemies.find((e) => (e.traits ?? []).some((t) => t.id === "order")), hung = order === undefined || phone ? undefined : orderAt(hero, placed(enemyId(order.uid)));
  const above: readonly Rect[] = [
    ...overs.map((x) => boxOf(x, heads.get(x.id)!, phone)),
    ...(hung === undefined ? [] : [{ ...hung, y: l.window.y, h: 130 }]), ...(beasts?.eats === true && first !== undefined ? [{ x: eatsAt(hero, first) - 36, y: l.window.y, w: 72, h: 110 }] : []),
  ];
  // Her lasting cards reach as far along the picture's upper edge as nothing else hangs there.
  const habits = tagRows(enc.habits.map((h) => faceOf(h)), Math.min(l.window.x + l.window.w, ...above.filter((r) => r.y < tagged + 72).map((r) => r.x)) - l.stage.x - INSIDE.x - 12, phone, letters);
  const note = shell === null ? null : noteAt(climbWords(shell, moulting), l, written.at, phone ? skyOf(box.size, order !== undefined) : skyIn(l, pic.y + 4), shell, [
    ...above, ...tagsIn(habits, phone ? { x: l.hand.x, y: tagged } : { x: l.stage.x + INSIDE.x, y: tagged }, phone),
  ], letters, phone);
  return (
    // Her hand is scraped off the page where the fight is won (hand/Entry.tsx), and the shell leaves it to the knife.
    <div data-region="fight" data-stays={beaten ? "hand" : undefined} data-deadly={deadly ? "" : undefined} data-won={won ? "" : undefined} data-over={beaten ? "" : undefined} data-bare={painted ? undefined : ""} style={{ position: "absolute", inset: 0, ["--pace" as string]: pace }}>
      <Inked />
      <style>{`${HAND_CSS} ${PLUS_CSS} ${LIFTS_CSS} ${JAR_CSS} ${GIVE_CSS} ${NEXT_CSS} ${AIM_CSS} ${NAMED_CSS} ${CORNER_CSS} ${FEET_CSS} @keyframes comes-late { from { opacity: 0; } } [data-then="less"] .card-new { color: var(--hot); } [data-then] .card-new { font-size: ${FRESH}em; } [data-region="fight"] > * { transition: opacity .28s ease-out; } [data-region="fight"][data-won] > :not([data-region="worn"]) { opacity: 0 !important; pointer-events: none; } [data-region="fight"][data-bare] > :not([data-region="run-bar"], [data-region="moult"], [data-region="band"], [data-region="rack"]) { opacity: 0 !important; }`}</style>
      {/* What a blow comes to is said by the stage, over whoever took it (stage/numbers.ts): the shell's own, at the plate, stands off the page. */}
      {[HERO, "cast", ...enemies.map((e) => enemyId(e.uid))].map((id) => <span key={id} data-numbers-of={id} aria-hidden="true" style={{ position: "absolute", left: -4000, top: 0, width: 8, height: 8 }} />)}
      {phone && <PhoneSheet box={box} foes={enemies.length} />}
      {note !== null && <style>{noteCss(note, phone)}</style>}
      <Binding box={box} model={m} send={send} fight />
      <Tags rows={habits} most={shell?.most ?? null} fired={m.fired} phone={phone} style={{ left: l.stage.x + INSIDE.x, top: l.stage.y + INSIDE.y }} />
      <FigureTip foe={false} name="Dame Gunnora Tull" line={mine.tip ?? ""} own={toldOf(mine)} rect={bodyRect(hero)} />
      <AtFeet plate={mine} name="Dame Gunnora Tull" rect={hero.plate} written={l.written!.get(HERO)!} vellum={phone} />
      {(hers !== undefined || left !== null) && <HerSays took={hers ?? { health: 0, shell: 0 }} gains={left === null ? [] : more(onHer(enc), onHer(left))} hp={hp} shell={v?.block ?? enc.block} at={hero} over={l.shell.y} phone={phone} />}
      {shell !== null && <Shelled view={shell} adds={adds} hardens={hardens} told={o !== m.obs} climb={moulting} peek={wakesAs ?? viewOf(then ?? {})} woken={woken !== null} wakes={theirs ? null : ends?.shell ?? null} wins={ends?.won === true} limbsGo={theirs ? 0 : ends?.limbs ?? 0} named={theirs || beasts?.measure == null ? null : { n: beasts.measure.n, off: ends?.misfit ?? 0 }} onPeek={peeks("moult")} shell={v?.block ?? enc.block} field={countField("holds")} legal={m.legal} phone={box.form === "phone"} low={box.form === "phone" && lowOn(l.shell)} wide={l.shell.w} style={{ ...at(l.shell), height: "auto" }} />}
      {hurdle !== null && <HurdleSays at={hurdle} held={heldUid !== null} />}
      {shell !== null && <CastPlate v={shell} at={l.cast} lodger={o.run.relics.some((r) => (r.relic as string) === "lodger" && r.off !== true)} her={hero} under={tagged + tagsTo(habits, phone)} />}
      {enemies.map((e) => {
        if (climbs(e)) return null;
        const f = placed(enemyId(e.uid));
        if ((e.enemy as string) === MAN) {
          const { tip, ...means } = enemyPlate(e, v, enc.intentsHidden, (o as Tried).counts, enc);
          return (
            <div key={e.uid}>
              {o === m.obs && <Says words={LOY.floor} f={f} her={hero} clear={l.window} phone={phone} />}
              <FigureTip foe page={`e:${e.enemy}`} name={e.name} line={tip ?? ""} own={toldOf(means)} rect={bodyRect(f)} />
              <AtFeet plate={means} name={e.name} rect={f.plate} written={l.written!.get(f.id)!} />
              {/* On the phone his words are over his head, and what he means to do stands behind him. */}
              {o === m.obs && <div data-tip-clear="" style={{ position: "absolute", ...(phone ? { left: f.feet.x + f.height * 0.64, top: f.feet.y - f.height * 0.98 } : { left: f.intent.x, top: f.intent.y, transform: "translate(-50%, -100%)" }), zIndex: "var(--z-live)" }}><IntentRow figure={means.figure} intent={means.intent} u={1} style={{ transformOrigin: "50% 100%" }} /></div>}
            </div>
          );
        }
        const { goes, turned, across, bare, plate, sign, name, ahead, gains } = signs.get(e.uid)!, stands = heads.get(f.id), most = stands?.most ?? SWELLS;
        // Pointed at, a moult that throws her old shell says what it does as a card held would.
        const throws = then !== null || peeking === "moult" ? shell?.moult.hurls : undefined, ways: readonly { readonly key: ActionKey; readonly at: string }[] = throws === undefined ? heldWays : [{ key: MOULT_KEY as ActionKey, at: TABLE }];
        const plays = ways.flatMap((w) => {
          const after = tries?.[w.key as string]?.[e.uid];
          const was = inIt(e), shellLeft = asked.shells?.[w.key as string]?.[e.uid] ?? was.block;
          // A hit that harms nobody says what it does: the Shell it takes, or what the foe's rule makes of it.
          const breaks = asked.breaks?.[w.key as string]?.includes(e.uid) === true, none = asked.instead?.[e.uid];
          const instead = breaks ? <>{plate.hp} &rarr; 0</> : after !== was.hp ? undefined : shellLeft < was.block ? <Lost from={was.block} to={shellLeft} /> : none === undefined || !strikes ? undefined : <span role="img" aria-label={none.says} style={{ display: "inline-flex", padding: "2px 0" }}><Glyph name={INSTEAD[none.rule] ?? signOfRule(none.rule)} size={28} /></span>;
          return after === undefined || (after === was.hp && instead === undefined && gains.length === 0) || (aimed !== undefined ? w !== aimed : w.at !== TABLE && w.at !== enemyId(e.uid)) ? [] : [<PlaySays key={w.key as string} answer={asked.answers?.[w.key as string]?.[e.uid]} heeds={((x) => (x?.foe === e.uid ? x : undefined))(asked.heeds?.[w.key as string])} room={l.window.x + l.window.w - f.feet.x - 8} instead={after === was.hp && instead === undefined ? null : instead} gains={gains} least={beasts?.floors[e.uid] === after} hp={throws === undefined ? plate.hp : was.hp} after={after} blows={asked.blows?.[w.key as string]?.[e.uid]} x={f.feet.x} y={f.plate.y - 44} />];
        });
        // One that ate last turn takes nothing of what this card gives: its sign says so before the card is let go (2026-12-23).
        if (feeding && (e.traits ?? []).some((t) => t.id === "sated")) plays.push(<PlaySays key="sated" answer={undefined} heeds={undefined} room={0} instead={<Glyph name="sated" size={phone ? 24 : 30} />} least={false} hp={plate.hp} after={plate.hp} blows={undefined} x={f.feet.x} y={f.plate.y - 44} />);
        // Of a card that does nothing to it, or of the moult.
        const atOnce = about === undefined ? undefined : asked.answers?.[about]?.[e.uid];
        return (
          <div key={e.uid}>
            {runs !== null && (e.enemy as string) === OPEN && <ShellAway ahead={aheadOf(enc)!} rect={shellAway(runs.shell, f)} />}
            <FigureTip foe page={`e:${e.enemy}`} name={e.name} line={plate.tip ?? ""} own={toldOf(plate)} rect={bodyRect(f)} />
            <Slip f={f} ground={groundOf(enc)} rows={l.written!.get(f.id)!.rows ?? 0} phone={phone} still={o === m.obs} />
            <div data-tip-clear="" data-goes-with={enemyId(e.uid)} data-over={stands === undefined ? undefined : ""} style={{ position: "absolute", left: stands?.x ?? f.intent.x, top: stands?.foot ?? f.intent.y, transform: `scale(${stands?.scale ?? 1}) translate(-50%, -100%)`, transformOrigin: "0 0", zIndex: "var(--z-live)", display: (e.enemy as string) === SUIT ? "none" : "flex", ...(goes === null ? SIGN.stands : goes === "lit" ? { ...SIGN.lit, scale: String(most) } : SIGN.gone) }}>
              <Means plate={plate} intent={sign} name={e.name} style={{ transformOrigin: "50% 100%", ...(turned ? { scale: String(enemies.length > 1 ? Math.min(1.2, most) : 1.7), outline: "3px solid var(--focus)", outlineOffset: 3, borderRadius: 6, boxShadow: `0 0 0 ${enemies.length > 1 ? 6 : 9}px var(--paper)` } : {}) }} />
              {/* Out of the row, so that the blow that comes stands over its beast. */}
              {across !== null && goes === null && <span style={{ position: "absolute", display: "flex", ...(stands?.other === "over" ? { left: 0, bottom: stands.second } : { left: `calc(100% + ${BESIDE}px)`, bottom: 0 }), whiteSpace: "nowrap" }}><OtherBlow intent={across} soft={!bare} phone={phone} /></span>}
            </div>
            <AtFeet plate={plate} name={name} page={`e:${e.enemy}`} rect={f.plate} written={l.written!.get(f.id)!} ahead={ahead} />
            {plays.length > 0 ? plays : atOnce !== undefined && <AtOnce n={atOnce} style={{ left: f.feet.x, top: f.plate.y - 44, translate: "-50% 0", zIndex: "var(--z-live)" }} />}
          </div>
        );
      })}
      {enemies.map((e) => <Orders key={e.uid} e={e} at={l.window} her={placed(HERO)} f={placed(enemyId(e.uid))} />)}
      {/* One that gives up is gone as it does: it is told where it stood. */}
      <Named name={enc.case.name} frame={miniatureOn(l.stage, l.floor - l.stage.y)} between={phone && enemies[0] !== undefined ? (hero.feet.x + placed(enemyId(enemies[0].uid)).intent.x) / 2 : null} field={fieldOf(groundOf(enc))} phone={phone} />
      {/* A card held says there what it would do. */}
      {heldWays.length === 0 && deeds.map((d) => { const f = l.figures.find((x) => x.id === d.who) ?? stood.current.get(d.who); return f === undefined ? null : <Did key={d.who} deed={d} f={f} phone={phone} />; })}
      {heard !== null && l.figures.some((f) => f.id === heard.who) && !(o === m.obs && enemies.some((e) => (e.enemy as string) === MAN)) && <Says words={heard.words} f={placed(heard.who)} her={hero} clear={l.window} phone={phone} />}
      {onTheWay !== null && <OnTheWay more={onTheWay} turn={enc.turn} frame={pic} rim={rimOf(phone)} heads={overs.map((x) => boxOf(x, heads.get(x.id)!, phone))} phone={phone} />}
      {beasts?.eats === true && choice === null && enemies[0] !== undefined && <Eats at={l.window} her={hero} f={placed(enemyId(enemies[0].uid))} phone={phone} />}
      {/* The ball is still there where the Dor has just gone down. */}
      {beasts?.ball != null && whose !== undefined && <Ball ball={beasts.ball} then={asks.length === 0 ? null : asked.balls?.[asks[0] as string] ?? null} her={hero} foe={whose} who={enemies.find((e) => e.uid === beasts.ball!.foe)?.name.replace(/^The /, "the ").replace(/^Loy .*/, "Loy") ?? ""} floor={l.floor} held={heldUid !== null} rolls={theirs} />}
      <Worn relics={worn === undefined || won ? [] : o.run.relics.map((r, place) => ({ ...r, place })).filter((r) => beasts!.carried!.relics.includes(r.relic))} f={worn} loy={enc.enemies.some((e) => (e.enemy as string) === "loy_porter")} owes={beasts?.carried?.owes ?? 0} keys={backs} phone={phone} under={((x) => (x === undefined ? 0 : ((b) => b.y + b.h)(boxOf(x, heads.get(x.id)!, phone))))(overs.find((x) => x.id === worn?.id))} held={heldUid !== null} take={(key) => send({ kind: "act", key })} />
      <Counts counts={((o as Tried).counts ?? []).filter((c) => shell === null || c.id !== "holds")} at={hero.intent} />
      {caption !== null && <Captions lines={[caption]} style={{ position: "absolute", left: l.window.x + 16, width: l.window.w - 32, top: l.window.y + 12 }} />}
      <div
        data-region="band"
        style={
          dress === null
            ? { position: "absolute", left: 0, right: 0, top: l.bandTop, bottom: 0, pointerEvents: "none" }
            : { position: "absolute", left: l.window.x, width: l.window.w, top: l.bandTop, height: l.window.y + l.window.h - l.bandTop, background: "var(--ink)", borderTop: "var(--stroke-hair) solid var(--line)", borderBottomLeftRadius: dress.frame.radius, borderBottomRightRadius: dress.frame.radius }
        }
      >
        <div className="col plate" style={{ position: "absolute", left: l.counters.x, top: l.counters.y - l.bandTop, width: l.counters.w, height: l.counters.h, boxSizing: "border-box", padding: "8px 6px", justifyContent: "space-between", pointerEvents: "auto" }}>
          {/* X4b: a game with no energy pool shows none (core chassis.ts unusedParts, the observation's `unused`). */}
          {enc.unused?.includes("energy") === true ? null : <Counter glyph="energy" n={v === null || v.turn === 0 ? null : v.energy} of={enc.energyPerTurn + (shell?.pace ?? 0)} {...COUNTERS.energy} valueOf="energy" big then={pays?.energy} />}
          <Counter glyph="draw" n={held.draw} {...COUNTERS.draw} valueOf="draw" zone="draw" onOpen={() => send({ kind: "drawer", open: "draw" })} />
          <Counter glyph="discard" n={held.discard} {...COUNTERS.discard} valueOf="discard" zone="discard" onOpen={() => send({ kind: "drawer", open: "discard" })} />
        </div>
        {turns && <Corner says={endsBy} end={end} cost={theirs ? null : ends} onPeek={peeks("end")} spent={spent} flat={theirs || beaten} right={box.size.w - l.window.x - l.window.w} h={cornerHigh(box)} />}
        <div className="row" style={{ position: "absolute", right: box.size.w - l.window.x - l.window.w + (turns ? CORNER.undo.right : 20), bottom: turns ? CORNER.undo.bottom : 24, alignItems: "center", gap: 10, pointerEvents: "auto" }}>
          <UndoButton />
          {choice !== null ? (
            <GiveButton q={choice} keys={marked.map((u) => keyFor(u)!)} inHand={cards.length} shell={(o as Tried).given ?? null} send={(key) => send({ kind: "act", key })} onGive={() => setGoing(goingOf())} />
          ) : !turns && (
            <EndButton cost={theirs ? null : ends} onPeek={peeks("end")} actionKey={end} attrs={{ ...(spent ? { "data-spent": "" } : {}), ...(deadly ? { "data-dies": "" } : {}) }} style={{ minWidth: 140, minHeight: 64, fontSize: "var(--fs-xl)" }}>
              {dress?.endTurn === undefined ? (
                <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 3, lineHeight: 1, textTransform: "none" }}>{!theirs && <OnEndTurn cost={ends} />}<span>{endsBy}</span></span>
              ) : (
                // The drawing over the words, so the control keeps the column's width (table.tsx END_COLUMN).
                <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 2, lineHeight: 1.1 }}>
                  {dress.endTurn}
                  <span>END TURN</span>
                </span>
              )}
            </EndButton>
          )}
        </div>
      </div>
      <AimLine names={canGo} over={heldWays.some((w) => w.at === TABLE) ? ALL : over} />
      {/* A tooltip stands off the hand and off her wherever it can: a foe's lay over all of her (a stranger, 2026-12-23). Where it cannot, it lies over
          her and not over the cards one weighs against it (a player, 2026-12-24): the shell gives up the last of these first. */}
      <span data-tip-spare="" aria-hidden="true" style={{ ...at({ ...l.hand, h: l.hand.h }), pointerEvents: "none" }} />
      <span data-tip-spare="her" aria-hidden="true" style={{ ...at(bodyRect(hero)), pointerEvents: "none" }} />
      {/* While cards are asked for, the question stands where the jars do, and none of them can be used (player 10, 2026-12-23). */}
      {choice === null && <EmptyPlaces rack={l.rack} places={jars} full={rack.length} />}
      {/* Every card is told to the hand as a narrow one, so that pointing at it brings it up whole and large (`look`). */}
      <Hand
        cards={inReach}
        ring={painted || heldWays.some((w) => w.at === TABLE) ? noRing : FOE_RING}
        up={m.aim}
        onUp={(card) => choice !== null ? card !== null && picks.press(card) : send({ kind: "local", msg: card === null ? { t: "drop" } : { t: "aim", card } })}
        onGive={(card) => !marked.includes(card) && picks.press(card)}
        row={rowWith(l.hand, filled)}
        tight={written.tight}
        until={l.hand.w}
        spots={[...spots, ...filled.map((place) => spotIn(place, l.hand))]}
        // The Belt Hook keeps the leftmost of several, and her jars stand past the row's end: it lies as the rules have it.
        ordered={false}
        draw={(card, spot, state) => jarred.has(card.uid) ? choice === null && <JarFace card={card} id={jarred.get(card.uid)!} spot={spot} up={state.up} can={state.playable} /> : <InHand card={card} spot={spot as EntrySpot} state={state} glued={isGlued(card.uid)} peek={grown.get(card.uid)?.is ?? null} measure={letters} bare={card.uid === dragged} goes={choice !== null && marked.includes(card.uid) ? goes(choice) : null} />}
        look={large}
        // The page is a book: it has no table for a slip to name (a stranger, 2026-12-23).
        table={{ rect: l.ground, says: "the field", ...(picked === undefined ? {} : { line: `Press to play ${nameOf(picked.face)}.` }) }}
        places={choice !== null ? [{ name: GIVEN, says: "the field", rect: l.ground }] : enemies.map((e) => ({ name: enemyId(e.uid), says: e.name, rect: foeRect(placed(enemyId(e.uid))) }))}
        ghost={(card, press, seen) => takenUp(card, spots[cards.findIndex((c) => c.uid === card.uid)] ?? null, press, seen, phone, letters)}
        heldOver={(place) => (/^e\d+$/.test(place) ? OVER_A_FOE : null)}
      />
      {/* What a finger has picked up to read is put away by a press beside it: on the shell's table that played it, and "Press again to use it" had not said so (a jar lost, a player, 2026-12-27). */}
      {phone && choice === null && dragged === null && picked?.answer !== undefined && <div data-puts-away="" aria-hidden="true" onClick={() => send({ kind: "local", msg: { t: "drop" } })} style={{ ...at(l.ground), pointerEvents: "auto", zIndex: "calc(var(--z-live) + 1)" }} />}
      {/* The question stands over the button that answers it, clear of every plate. */}
      {choice !== null && <p role="status" data-region="choice" data-words="prompt" className="plate" style={{ position: "absolute", right: box.size.w - l.window.x - l.window.w + 20, width: 210, boxSizing: "border-box", bottom: box.size.h - l.hand.y - l.hand.h + 92, margin: 0, padding: "9px 12px 11px", background: INK.vellum, boxShadow: `0 0 8px 4px ${INK.vellum}`, fontSize: 18, lineHeight: 1.25, textAlign: "center", textWrap: "balance", borderColor: "var(--focus)", pointerEvents: "none" }}>{askOf(choice)}</p>}
      {going.length > 0 && <Given cards={going} to={shell?.inIt !== undefined ? { x: l.cast.stands.x + l.cast.stands.w / 2, y: l.cast.stands.y + l.cast.stands.h + hero.height * 0.3 } : { x: hero.feet.x, y: hero.feet.y - hero.height * 0.55 }} onGone={() => setGoing([])} />}
      <Dragged cards={cards} jars={jarCards} pictures={jarred} spots={spots} clear={overs.map((x) => boxOf(x, heads.get(x.id)!, phone))} top={l.window.y} right={l.window.x + l.window.w} phone={phone} measure={letters} />
    </div>
  );
}
