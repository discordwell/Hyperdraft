// The room and his row, as they are drawn: theirs above, at work and grey, and his below, on chairs, where a knee goes faster the
// longer somebody has been waiting. Whoever signs turns to colour, walks over and sits down. Under each stands what they do, as
// signs; over each, what that comes to today. The building beside them shows who is still upstairs, and at its top whose week has to be full.

import type { CSSProperties, ReactNode } from "react";
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useInputKind } from "../../../packages/shell/src/app/input.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { type Place, TABLE } from "../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { type TipWords, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Looks } from "../client/figure/index.tsx";
import { Beside, Money, OnFloor, roomIsPainted } from "../client/figure/index.tsx";
import { Me, One, useDot } from "./crowd.tsx";
import { type Lay, cellOf, isTight } from "./lay.ts";
import { noiseOf, whatOf } from "./noise.ts";
import type { DropOn } from "./cards.ts";
import { JOBS } from "./jobs.ts";
import { factor } from "./act4b.ts";
import { higherIn, seatsOf } from "./joins.ts";
import { ME, PEOPLE, amid, inSentence } from "./people.ts";
import { affords, canSeat, pullsAt } from "./moving.ts";
import { highestTag } from "./held.ts";
import { comesDown, count, doesNow, doorSays, fornobody, keptBy, laterOf, limitSays, letterSays, moneySays, muchDue, nextOne, nthOf, oftenOf, refusedNow, sets, signsAs, standsFor, standsIn, tableOf, thingsOf, timesOf, tipOf, upstairsSays, whenDue, writes } from "./board-says.ts";
import { BODY, Floor, type Plays, worthSays } from "./floor.tsx";
import type { Calls } from "./lying.ts";
import { Fee, LIFTS, type Lifted, Seats, type Takes } from "./seat.tsx";
import { type Turn, gain, yesterday } from "./read.ts";
import { TOP, type Fight, type Man, type Side, bites, buildingOf, feeTo, gateOf, hasSeat, isAfar, isAtIt, jobIn, laidFor, lastOut, manyOf, rests, yoursSign } from "./rules.ts";
import { type Bit, aloneOf, signsOf } from "./says.ts";

/** A dark edge round what stands over the heads: every city has greys of its own (client/figure/tone.ts), and it has to be read before ice and marble too. Its signs have the same (seat.tsx). */
const EDGE = [[-2, 0], [2, 0], [0, -2], [0, 2], [-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]].map(([x, y]) => `${x}px ${y}px 0 var(--ink)`).join(", ");
/** What is said in several lines, each on its own. */
const inLines = (of: readonly string[]): ReactNode => of.map((x, i) => <Fragment key={i}>{i > 0 && <br />}{x}</Fragment>);
/** Somebody as a place a card is let go on. */
export const placeOf = (id: number): string => `m:${id}`;
/**
 * A place in his row, for somebody of his who is a card (joins.ts): there is one more of them than people sit in it, and the last takes all that is free
 * beside it (a player by hand, 2026-12-29, let Bryce go just right of the row, and he lay in the hand again). In a full row everybody but Doug is a place.
 */
export const seatOf = (i: number): string => `seat:${i}`;
/**
 * It reaches from the middle of whoever sits before it to the middle of whoever sits after it, so that between two people is between them: a card let go just left of the Senior Partner had
 * landed left of Doug, who sat before her (a player by hand, 2026-12-30).
 */
function between(l: Lay, i: number, sit: number, of: number): Rect {
  const r = cellOf(l, 0, i, of), from = i === 0 ? r.x : r.x - r.w / 2, to = i < sit ? r.x + r.w / 2 : Math.max(r.x + r.w, l.his.w);
  return { ...r, x: from + 1, w: to - from - 2 };
}
/** Everybody is a place of their own, and a card is let go right on them. `held`: the card that is held; on somebody it can do nothing with it goes back to the hand, and they say why. */
export const placesOf = (f: Fight, l: Lay, held: DropOn | null, raises = false, who: string | null = null): readonly Place[] =>
  who !== null && !hasSeat(f, who) ? f.crew.map((m, i): Place => ({
    name: placeOf(m.id), rect: ((r) => ({ ...r, x: r.x + 2, w: r.w - 4 }))(cellOf(l, 0, i, laidFor(f, 0))), says: PEOPLE[m.who]!.name, line: `${inSentence(m.who)} goes home for them.`, exact: true, near: 0,
    shut: m.who === ME ? "he stays" : `takes ${seatsOf(f, who)} seats`,
  })) :
  held === "seat" ? Array.from({ length: f.crew.length + 1 }, (_, i): Place => ({ name: seatOf(i), rect: between(l, i, f.crew.length, Math.max(f.crew.length + 1, laidFor(f, 0))), says: `place ${i + 1}`, exact: true, near: 0 })) :
  ([[f.room, 1], [f.crew, 0]] as const).flatMap(([row, side]) => row.map((m, i): Place => ({
    name: placeOf(m.id), rect: ((r) => ({ ...r, x: r.x + 2, w: r.w - 4 }))(cellOf(l, side, i, laidFor(f, side))), says: PEOPLE[m.who]!.name, exact: true, near: 0,
    ...(held === null || held === "none" ? {} : { shut: side === (held === "foe" ? 0 : 1) ? (side === 0 ? "for one of theirs" : "for one of yours") : raises && m.step >= TOP ? `step ${TOP} is the highest` : side === 1 && gateOf(f) !== null && gateOf(f) !== m ? `${amid(gateOf(f)!.who)} first` : m.asleep ? "asleep" : "not now" }),
  })));

/** Where a key of the fight is let go, for whoever plays it by hand (client/index.tsx `gesture`): the place, and the one before it for a card that takes two. */
export function dropOf(key: string, /** It is somebody who sits down. */ seat = false): { readonly uid: string; readonly at: string; readonly first: string | null } | null {
  const [verb, uid, a, b] = key.split(":");
  if (verb !== "play" || uid === undefined) return null;
  if (seat) return { uid, at: b === undefined ? seatOf(Number(a)) : placeOf(Number(b)), first: null };
  return a === undefined ? { uid, at: TABLE, first: null } : b === undefined ? { uid, at: placeOf(Number(a)), first: null } : { uid, at: placeOf(Number(b)), first: placeOf(Number(a)) };
}

/** His numbers stand on a lawn, and are lighter than it. */
const HOURS = "color-mix(in srgb, var(--game-week) 45%, var(--paper))", THEIRS = "var(--game-red)", HURTS = "color-mix(in srgb, var(--game-red) 45%, var(--paper))";
/** How large the plant beside somebody is, from 1 to 4: a size for each morning they were watered. */
const watered = (m: Man): number => Math.max(1, Math.min(4, Math.round(Math.log(m.times ?? 1) / Math.log(1.5))));
/** What a number was yesterday, crossed out as on the sign at the edge of that town. */
const Old = ({ n, size }: { readonly n: number; readonly size: number }) => (
  <span data-old={n} aria-label={`${n} yesterday`} style={{ position: "relative", fontSize: size * 0.68, color: "var(--paper)", marginRight: size * 0.08 }}>
    {count(n)}<span aria-hidden="true" style={{ position: "absolute", left: "-12%", right: "-12%", top: "46%", height: Math.max(2, size * 0.075), background: "var(--game-red)", rotate: "-14deg" }} />
  </span>
);
export const Bits = ({ of, size }: { readonly of: readonly Bit[]; readonly size: number }) => of.map((b, i) => ("sign" in b ? <Glyph key={i} name={b.sign} size={size * 1.05} /> : <span key={i} style={{ fontWeight: "n" in b ? 700 : 400 }}>{"n" in b ? b.n : b.mark}</span>));

/** All the board shows of a moment. */
export type Scene = {
  readonly f: Fight;
  /** How many places his row has while somebody who could sit down on one is held (joins.ts); null: as many as sit there. */
  readonly places: number | null;
  /** The turn as it would go, by END TURN or, with the pointer on it, by OVERTIME; null while something plays. */
  readonly turn: Turn | null;
  /** The same as it stands, where `turn` is of the board with something done to it. */
  readonly plain: Turn | null;
  /** The board as it would be: with the card that is held let go, or with one of theirs at his next desk (`ghost`). */
  readonly then: Fight | null;
  readonly ghost: Man | null;
  /** The evening in which a letter is signed, while it plays: before that somebody could still be handed enough, and "15 would sign" was 14 a second later (a player on Hard, 2026-12-30). */
  readonly signing?: boolean;
  readonly night: boolean;
  readonly playing: boolean;
  /** What the held card has one of his hand over at once: who, and how many hours. */
  readonly now: { readonly id: number; readonly n: number } | null;
  /** What it takes of his patience at once: whoever is set down after him may have him work. */
  readonly tires: number;
  /** While a turn plays: what each of his has handed over in it so far. */
  readonly by: ReadonlyMap<number, number> | null;
  /** The phones and the paper of a turn that plays, and what of both lies there now, whatever the card that is held would add. */
  readonly teaches: boolean; readonly plays: Plays | null; readonly calls: Calls; readonly there: Fight["desk"];
  /** Somebody who is a card is held over somebody in a full row (joins.ts): who they are, and who goes home for them. */
  readonly out: { readonly id: number; readonly says: string } | null;
  /** It is won, and whoever has not signed goes home. */
  readonly goes: boolean;
  /** The numbers are those of a whole night. */
  readonly late: boolean;
  /** Whoever a card has been let go on that wants a second one of his, and what it asks for. */
  readonly first: { readonly id: number; readonly asks: string } | null;
  /** Whom a card in his hand that speaks of the highest means now: several may be level. */
  readonly highest: number | null;
  /** Whoever of his is held by hand: `f` is the row then as it would be with them where they are held. */
  readonly held: Lifted | null;
};

const tag = (l: Lay, background: string, color = "var(--paper)"): CSSProperties => ({ display: "inline-flex", alignItems: "center", gap: 2, background, color, fontSize: l.text.tag, fontWeight: 700, lineHeight: 1, padding: l.phone ? "1px 4px" : "3px 7px", borderRadius: 3, whiteSpace: "nowrap", /* The numbers beside it have a dark edge, and dark letters with one were a blot (a player on a phone, 2026-12-30). */ textShadow: "none" });

/** So many of those who share a place are drawn, the others behind the first: how far to the side and up, in hundredths of it. How many there are says their number. */
const CROWDED = 4, CLOSE = [[-21, -5], [20, -6], [3, -11]] as const;
/** So long takes the way from one row to the other, in ms. */
const WALKS = 620;
type Manned = { readonly s: Scene; readonly l: Lay; readonly m: Man; readonly side: Side; readonly i: number; readonly of: number; readonly me: ReactNode; readonly pointed: boolean; readonly onPoint: (id: number | null) => void; readonly takes?: ReturnType<Takes> | undefined; readonly ghost?: boolean };
/**
 * What is said of somebody, and the page in the wiki they lead to. Pressed, whoever upstairs is not the first becomes it.
 * The first one, pressed again by the mouse, opens nothing: "I only wanted to be sure he was first" (a player by hand,
 * 2026-12-28). A finger's tap still reads who it is, and the wiki still finds them in the picture of the fight.
 */
export function useWho(words: TipWords, who: string, first: boolean): ReturnType<typeof useTip> {
  const input = useInputKind();
  return useTip(words, { page: `e:${who}`, ...(first && input === "mouse" ? { acts: true } : {}) });
}
/** Somebody in a row. Over them is one large number, what they will do now; under them their week, or their cans. All else is said when they are pointed at. */
function Somebody({ s, l, m, side, i, of, me, pointed, onPoint, takes, ghost = false }: Manned) {
  const { f, turn, plain } = s, r = cellOf(l, side, i, of), held = !ghost && s.held?.id === m.id ? s.held : null, who = PEOPLE[m.who]!, dot = useDot(l.phone ? 1 : 2), t = l.text, small = isTight(l, r);
  const hours = turn?.by.get(m.id) ?? 0, before = plain?.by.get(m.id) ?? 0, changed = plain !== null && plain !== turn && hours !== before;
  const full = m.week - m.free, left = m.full ? 0 : turn?.signs.has(m.id) || turn?.fails.has(m.id) ? 0 : (turn?.free.get(m.id) ?? m.free), share = (n: number): string => `${Math.min(100, (100 * n) / Math.max(1, m.week))}%`;
  const signs = side === 1 && turn !== null && (turn.signs.has(m.id) || turn.fails.has(m.id)), order = f.aim.indexOf(m.id), more = pointed && side === 1 && turn !== null && m.top !== true && !m.full ? gain(f, m) : null;
  const tip = useWho(tipOf(s, m, side), m.who, side === 1 && order === 0 && f.room.length > 1);
  const gate = side === 1 ? gateOf(f) : null, key = side === 1 ? (order > 0 && gate === null ? `f:aim:${m.id}` : null) : m.who === ME ? "f:sit" : null;
  const sleeps = side === 0 && turn?.sleeps.has(m.id) === true && turn.end.over === null;
  // What is said of somebody stands right beside their head.
  const narrow = r.w < (l.phone ? 96 : 170), beside = `calc(50% + ${Math.round(l.figure * 0.17)}px)`;
  const row = { display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap" } as const, number = small || (m.who === ME && !rests(f) && !l.phone) ? t.number * (small && m.who === ME && !rests(f) ? 0.66 : 0.8) : t.number;
  // Whoever signs gets up, walks over and only then sits down.
  const [walks, walk] = useState(false), stood = useRef(side);
  useLayoutEffect(() => {
    const from = stood.current;
    stood.current = side;
    if (from === side || side === 1) return;
    walk(true);
    const sits = setTimeout(() => walk(false), WALKS);
    return () => clearTimeout(sits);
  }, [side]);
  // One number is never as wide as to touch the next one.
  const old = yesterday(s.then ?? f, m, hours), now = side === 1 && f.horn?.now === true ? [{ mark: "huh?" }] : doesNow(f, m, side === 0 && s.by !== null ? (s.by.get(m.id) ?? 0) : hours, side, turn?.end ?? f, writes(turn?.lies.jobs ?? (s.playing ? s.calls.jobs : undefined), m.id));
  // Beside yesterday's number today's stands without its "h", and both have to go over one person: in a full row they had run into the next one's.
  const says: readonly Bit[] = old === null ? now : now.map((b) => ("n" in b ? { n: b.n.replace(/ h$/, "") } : b)), large = Math.min(number, (r.w * 0.94) / (0.56 * Math.max(1, says.reduce((n, b) => n + ("sign" in b ? 2 : ("n" in b ? b.n : b.mark).length), old === null ? 0 : 0.5 + 0.68 * count(old).length))));
  // Whose job he will do this evening: also of somebody who signs only as the turn ends.
  const helps = standsIn(turn?.end ?? f, m, side), no = side === 0 ? refusedNow(f, turn) : null;
  /** How often they work today. */
  const { often, covers } = oftenOf(f, turn, m);
  const under = { alignSelf: "stretch", textAlign: "center", background: THEIRS, color: "var(--paper)", borderRadius: 2, padding: "0 4px" } as const;
  // Whose work it is to set others off sets off nobody today: the sign is there, and pale.
  const idle = hours === 0 && turn !== null && fornobody(f, side, who.does) ? true : hours === 0 && turn !== null && sets(PEOPLE[jobIn(side === 1 ? f.room : f.crew, m, lastOut(f, side)) ?? m.who]!.does) && ![...turn.works.values()].some((by) => by.has(m.id));
  /** As wide as there is page to the left of their head: at the left end a long name ran off it (a player by hand, 2026-12-30). */
  const badge = { maxWidth: Math.min(l.phone ? 104 : 190, r.x + r.w / 2 - l.figure * 0.17 - 3), width: "max-content", whiteSpace: "normal", textAlign: "right" } as const;
  const inner = (
    <>
      <span className="display" data-does="" style={{ ...row, height: l.number, gap: l.phone ? 2 : 4, fontSize: large, lineHeight: 1, color: changed ? "var(--focus)" : side === 1 ? (hours > 0 ? HURTS : "var(--paper)") : HOURS, textShadow: EDGE, position: "relative", zIndex: 1, ...(m.who === ME && !rests(f) && !l.phone ? { alignSelf: "stretch", justifyContent: "flex-start", transform: `translate(${-Math.round(l.number * 0.2)}px, ${Math.round(l.number * 0.95)}px)` } : {}) }}>
        {/* Whoever goes home again stands over the last seat, and their numbers lay on one another (a player at a desk, 2026-12-30). */ m.asleep || m.full || signs || s.first?.id === m.id || (m.who === ME && rests(f)) || (side === 0 && i === of - 1 && f.crew[of]?.going === true) ? null : <span style={{ ...row, gap: "inherit", opacity: idle ? 0.4 : 1 }}>{old !== null && <Old n={old} size={large} />}<Bits of={says} size={large} /></span>}
        {m.full && <span style={tag(l, HOURS, "var(--ink)")}>full</span>}
      </span>
      <span data-figure="" style={{ position: "relative", width: "100%", height: l.figure, flex: "none", transformOrigin: "50% 100%", ...(m.asleep ? { filter: "brightness(.72) saturate(.7)" } : {}) }}>
        {/* What has grown is seen beside them, and not only read: the plant next to whoever is watered, and behind whoever builds a storey more for each time. */}
        {(m.times ?? 1) > 1 && <span style={{ position: "absolute", left: "50%", bottom: 0, marginLeft: l.figure * 0.08, zIndex: 0 }}><Beside id="sprout" much={watered(m)} h={l.figure} dot={dot} /></span>}
        {who.does === "builds" && side === 1 && <span style={{ position: "absolute", right: "50%", bottom: 0, marginRight: l.figure * 0.02, zIndex: 0 }}><Beside id="storeys" much={Math.min(5, (s.then ?? f).grew ?? 0)} h={l.figure} dot={dot} /></span>}
        {/* The second of two is turned round, and nothing that is written beside him: his number had stood as in a mirror (a player at a desk, 2026-12-30). */}
        <span style={{ position: "absolute", inset: 0, ...(side === 1 && m.top === true && f.room.filter((x) => x.top === true).findIndex((x) => x.id === m.id) % 2 === 1 ? { scale: "-1 1" } : {}) }}>{m.who === ME ? me : Array.from({ length: Math.min(CROWDED, manyOf(m)) }, (_, k) => Math.min(CROWDED, manyOf(m)) - 1 - k).map((k) => <span key={k} style={{ position: "absolute", inset: 0, ...(k === 0 ? {} : { transform: `translate(${CLOSE[k - 1]![0]}%, ${CLOSE[k - 1]![1]}%)`, filter: "brightness(.86)" }) }}><One who={m.who} pose={side === 0 ? (m.asleep ? "sleeps" : walks ? "signed" : "wait") : signs ? "signed" : m.top === true && buildingOf(f).mows === true ? "mows" : "work"} wait={side === 0 ? m.cans / 6 : 0} {...(who.does === "rulesheet" ? { long: Math.min(4, 1 + (m.grown ?? 0)) } : {})} grey={side === 0 ? 0 : m.full ? 0 : Math.max(0.25, left / Math.max(1, m.week))} h={l.figure} dot={dot} seed={m.id + k} still={m.asleep || k > 1} /></span>)}</span>
        {(m.asleep || sleeps) && <b className="display" style={{ position: "absolute", ...(side === 1 && m.top !== true ? { left: "12%" } : { right: "12%" }), top: "12%", fontSize: t.number, color: "var(--paper)", textShadow: "0 0 4px var(--ink), 0 0 3px var(--ink)" }}>z z</b>}
        {(pointed || ghost) && !(m.who === ME && rests(f)) && <span style={{ position: "absolute", ...(side === 1 ? { right: 0 } : { left: "50%", transform: "translateX(-50%)" }), /* Over the step they are on, which stands in the same corner, and over "goes first", into which a long one ran. */ bottom: side === 1 && (m.step > 1 || order === 0) ? (l.phone ? 16 : 28) : 0, zIndex: 2, ...row, gap: 2, fontSize: t.foot, lineHeight: 1, background: "var(--paper)", color: "var(--ink)", border: "2px solid var(--ink)", borderRadius: 4, padding: l.phone ? "1px 4px" : "3px 7px" }}><Bits of={signsOf(m.who, m.step, side, f.rules["comfy"] ?? 0, higherIn(f))} size={t.foot} /></span>}
      </span>
      {side === 1 ? (
        <Week l={l} m={m} left={turn === null ? m.free : left} w={r.w * 0.92} />
      ) : (
        <span style={{ ...row, height: l.foot, gap: l.phone ? 4 : 8, fontSize: t.foot * 1.1, fontWeight: 700, color: "var(--paper)", textShadow: "0 0 3px var(--ink), 0 0 3px var(--ink)" }}>
          {!ghost && !walks && <Cans n={m.cans} size={t.foot * 1.15} count={f.crew.some((x) => x.cans > 5 || x.cans * t.foot * 0.92 > r.w * (x.step > 1 ? 0.55 : 0.85))} />}
          {m.step > 1 && <span style={{ ...row, gap: 1, color: "var(--focus)" }}><Glyph name="step" size={t.foot * 1.1} />{m.step}</span>}
        </span>
      )}
    </>
  );
  const bare: CSSProperties = { position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", padding: 0, margin: 0, border: "none", background: "transparent", minWidth: 0, minHeight: 0, textTransform: "none", letterSpacing: 0, color: "inherit", fontFamily: "inherit", boxShadow: "none", overflow: "visible" };
  return (
    <div
      data-touched="somebody" {...(side === 0 ? { "data-tip-clear": "others" } : {})} data-man={m.id} data-who={m.who} data-side={side} onPointerEnter={(e) => e.pointerType === "mouse" && onPoint(m.id)} onPointerLeave={() => onPoint(null)} {...takes} {...(takes === undefined || !canSeat(f, side, m) ? {} : { "data-lifts": held !== null ? "held" : affords(f) ? "up" : "" })}
      style={{ position: "absolute", left: 0, top: 0, width: r.w, height: r.h, ...(takes === undefined ? {} : { touchAction: "none" }), transform: held !== null ? `translate(${held.x}px,${held.y}px)` : `translate(${r.x + (s.goes && side === 1 ? l.cell * 0.8 : 0)}px,${r.y}px)`, transition: held !== null ? "width .34s" : s.goes && side === 1 ? "transform 1.1s ease-in, opacity .9s" : walks ? `transform ${WALKS}ms cubic-bezier(.4,.1,.5,1), width .34s` : "transform .34s cubic-bezier(.3,.8,.3,1), width .34s", opacity: ghost ? 0.6 : s.goes && side === 1 ? 0 : 1, zIndex: held !== null ? 40 : /* In front of whoever still stands up there: they went down behind them and over their weeks. */ walks ? 5 : /* In front of the letters beside them: they lay over "guest tonight". */ side === 0 && !ghost && !s.playing && keptBy(f, turn, m) !== null ? 5 : 3 }}
    >
      {key !== null && !s.playing && !ghost ? <ActionButton actionKey={key} tip={tip} style={bare}>{inner}</ActionButton> : <div {...tip} style={bare}>{inner}</div>}
      {side === 1 && !s.playing && !m.full && f.room.length > 1 && (order === 0 || (pointed && !signs && gate === null)) && <span style={{ ...tag(l, order === 0 ? "var(--ink)" : "var(--game-kerb)"), position: "absolute", left: 3, top: l.number + l.figure - (l.phone ? 14 : 25) - (order === 0 ? 0 : l.text.foot * 1.9), zIndex: 2, pointerEvents: "none" }}>{order === 0 ? (gate === m && !(l.phone && m.step > 1) ? "nobody gets past" : "goes first") : "press: goes first"}</span>}
      {more !== null && (more.hours > 0 || more.shrug > 0) && <span style={{ ...tag(l, "var(--game-moss)"), position: "absolute", right: 2, top: l.number, pointerEvents: "none" }}>{more.hours > 0 && <><Glyph name="hours" size={t.tag} />+{more.hours}</>}{more.shrug > 0 && <><Glyph name="shrug" size={t.tag} />+{more.shrug}</>}</span>}
      {/* At their feet, as in his own row: beside their head it lay on what the next one's said there. */}
      {side === 1 && m.step > 1 && !signs && <span style={{ ...tag(l, "var(--ink)", "var(--focus)"), position: "absolute", right: 3, top: l.number + l.figure - (l.phone ? 14 : 25), zIndex: 2, pointerEvents: "none" }}><Glyph name="step" size={t.tag} />{m.step}</span>}
      {side === 1 && order === 0 && (s.then ?? f).desk[1].shrug > 0 && !m.full && <span style={{ ...tag(l, "var(--game-slate)"), position: "absolute", right: 3, top: l.number + l.figure - (l.phone ? 28 : 49), zIndex: 2, pointerEvents: "none" }}><Glyph name="shrug" size={t.tag} />{count((s.then ?? f).desk[1].shrug)}{l.phone ? "" : " shrugged off"}</span>}
      {/* On him, and not only beside the number of his patience: he set two people down, was 14 patience shorter and had not seen it coming (a player at a desk, 2026-12-30). */}
      {m.who === ME && side === 0 && s.tires > 0 && <span style={{ ...tag(l, "var(--game-red)"), position: "absolute", left: "50%", top: l.number + l.figure * 0.55, transform: "translateX(-50%)", zIndex: 8, pointerEvents: "none" }}>now <Glyph name="health" size={t.tag} />−{s.tires}</span>}
      {!ghost && !(s.now?.id === m.id && s.now.n > 0) && s.first?.id !== m.id && (s.playing || (side === 0 && turn !== null && !walks)) && <Calling l={l} side={side} calls={s.playing ? s.calls : { ...s.calls, ear: null, jobs: turn!.lies.jobs }} id={m.id} w={r.w} dot={dot} />}
      {s.now?.id === m.id && s.now.n > 0 && <span style={{ ...tag(l, "var(--focus)", "var(--ink)"), position: "absolute", left: "50%", top: l.number, transform: "translateX(-50%)", zIndex: 8, pointerEvents: "none" }}>now +{count(s.now.n)} h</span>}
      {s.first?.id === m.id && <span className="display" style={{ ...tag(l, "var(--focus)", "var(--ink)"), position: "absolute", left: "50%", top: l.number * 0.12, transform: "translateX(-50%)", zIndex: 2, pointerEvents: "none" }}>{s.first.asks}</span>}
      {side === 1 && !signs && !s.late && hours > 0 && m.top !== true && (often > 1 || covers > 0) && JOBS[who.does]?.once !== true && <span style={{ ...tag(l, THEIRS), position: "absolute", ...(narrow ? { left: "50%", top: l.number, transform: "translateX(-50%)" } : { right: beside, top: l.number + l.figure * 0.12 }), zIndex: 2, pointerEvents: "none" }}>{covers > 0 ? (l.phone ? "covers" : `has to cover${covers > 1 ? `, ${covers} times` : ""}`) : <>{l.phone ? "" : "works "}{often} times</>}</span>}
      {/* As large as their place is wide: with six up there "signs, goes home" ran into the next one's (a player on Hard, 2026-12-30). */}
      {signs && ((says) => <span style={{ ...tag(l, "var(--game-week)", "var(--ink)"), zIndex: 2, fontSize: Math.min(l.phone ? 12 : t.tag * 1.35, (r.w - (l.phone ? 10 : 18)) / (says.length * 0.56)), position: "absolute", left: "50%", top: l.number * 0.12, transform: "translateX(-50%)", pointerEvents: "none", ...(turn!.fails.has(m.id) && who.odd !== "fails" ? { whiteSpace: "normal", textAlign: "center", width: "max-content", maxWidth: r.w, fontSize: l.phone ? 11 : t.tag } : {}) }}>{says}</span>)(signsAs(turn!, m, l.phone))}
      {side === 1 && m.top === true && !s.goes && <span style={{ ...tag(l, "var(--focus)", "var(--ink)"), flexDirection: "column", alignItems: "flex-end", position: "absolute", right: beside, top: l.number + l.figure * 0.12, zIndex: 2, pointerEvents: "none", ...badge, ...(who.does === "onething" ? { right: "auto", left: "50%", transform: "translate(-50%, -100%)", top: l.number + l.figure - (order === 0 ? (l.phone ? 30 : 52) : 2), alignItems: "center", maxWidth: "none" } : {}) }}>{l.phone && who.does === "onething" && !signs ? null : "BOSS"}{!signs && !bites(f) && hours > 0 && aloneOf(m.who, 1) !== null && f.horn?.now !== true && <span style={under}>alone</span>}{!signs && !s.late && hours > 0 && often > 1 && <span style={under}>{covers > 0 ? `covers${covers > 1 ? ` ${covers} times` : ""}` : `${often} times`}</span>}{nthOf(f, m) !== null && <span>{nthOf(f, m)}</span>}{helps !== null && <span style={{ fontWeight: 400 }}>as {PEOPLE[helps]!.name}</span>}{nextOne(f, m) !== null && <span style={{ fontWeight: 400 }}>{nextOne(f, m)}</span>}{m.money !== undefined && !m.full && <span data-money={m.money} style={{ fontWeight: 400, display: "flex", flexDirection: l.phone ? "row" : "column", alignItems: l.phone ? "center" : "flex-end", gap: l.phone ? 3 : 0, textAlign: "right" }}><Money days={m.money} w={l.phone ? 26 : 74} /><span>{inLines(moneySays(turn, m, l.phone))}</span></span>}{who.does === "onething" && !(l.phone && signs) && <Things f={f} m={m} l={l} short={l.phone || r.w < 170} />}{who.odd === "returns" && !(s.playing && m.full && s.signing !== true) && <span data-names="" style={{ fontWeight: 400, textAlign: "right" }}>{inLines(letterSays(f, turn, m, l.phone))}</span>}{m.more > 0 && !(l.phone && who.does === "onething") && <span style={{ fontWeight: 400, whiteSpace: "nowrap" }}>+{m.more} {m.more === 1 ? "week" : "weeks"}</span>}</span>}
      {manyOf(m) > 1 && !ghost && <span className="display" data-many={manyOf(m)} style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", /* Over "press: goes first", which it lay on. */ top: l.number + l.figure * 0.42, fontSize: l.phone ? 21 : t.number, lineHeight: 1, color: "var(--focus)", textShadow: EDGE, zIndex: 3, pointerEvents: "none" }}>×{manyOf(m)}</span>}
      {side === 1 && !signs && (turn?.some.get(m.id) ?? 0) > 0 && <span style={{ ...tag(l, "var(--game-week)", "var(--ink)"), position: "absolute", left: "50%", top: l.number, transform: "translateX(-50%)", zIndex: 3, pointerEvents: "none" }}>{turn!.some.get(m.id)} sign</span>}
      {(side === 1 ? m.top !== true : m.who !== ME && yoursSign(f)) && s.signing === true && f.room.some((x) => x.top === true && x.full && PEOPLE[x.who]!.odd === "returns") && <span style={{ ...tag(l, "var(--paper)", "var(--ink)"), position: "absolute", left: "50%", top: l.number + l.figure * 0.5, transform: "translateX(-50%)", zIndex: 6, pointerEvents: "none" }}>{manyOf(m) > 1 ? "sign the letter" : "signs the letter"}</span>}
      {!ghost && ((says) => says !== null && <span style={{ ...tag(l, "var(--paper)", "var(--ink)"), position: "absolute", left: "50%", top: l.number + l.figure * 0.3, transform: "translateX(-50%)", zIndex: 6, pointerEvents: "none" }}>{says}</span>)(JOBS[who.does]?.aside?.(f, m, side) ?? null)}
      {side === 0 && !ghost && !s.playing && no?.id === m.id && <span data-region="no" className="display" style={{ ...tag(l, "var(--game-red)"), position: "absolute", zIndex: 4, pointerEvents: "none", fontSize: l.phone ? 13 : t.tag * 1.35, ...(s.highest === m.id ? { left: 3, top: l.number + l.figure * 0.14 } : { left: "50%", top: l.number * 0.86, transform: "translateX(-50%)" }) }}>NO, −{count(no.n)}{l.phone ? "" : " h"}</span>}
      {side === 0 && s.highest === m.id && <span data-region="highest" style={{ ...tag(l, "var(--focus)", "var(--ink)"), position: "absolute", left: "50%", top: l.number, transform: "translateX(-50%)", zIndex: 3, pointerEvents: "none" }}>{highestTag(f, m, l.phone)}</span>}
      {side === 0 && s.out?.id === m.id && <span data-out="" style={{ ...tag(l, "var(--game-kerb)"), position: "absolute", left: "50%", top: l.number + l.figure - 1, transform: "translateX(-50%)", zIndex: 8, pointerEvents: "none" }}>{s.out.says}</span>}
      {/* Every number is that of the turn with them here, and nothing had said so (a player at a desk, 2026-12-30). */}
      {ghost && <span style={{ ...tag(l, "var(--paper)", "var(--ink)"), position: "absolute", left: "50%", top: l.number, transform: "translateX(-50%)", zIndex: 2, pointerEvents: "none" }}>if they sat here</span>}
      {side === 0 && !ghost && !s.playing && standsFor(f, m).map((says, i) => <span key={says} style={{ ...tag(l, "var(--game-plum)"), position: "absolute", left: "50%", top: l.number + l.figure - (l.phone ? 13 : 24) * (i + 1), transform: "translateX(-50%)", zIndex: 1, pointerEvents: "none" }}>{says}</span>)}
      {side === 0 && !ghost && !s.playing && ((k) => k !== null && <span data-region="kept" style={{ ...tag(l, THEIRS), position: "absolute", left: "50%", top: l.number + l.figure * 0.56, transform: "translateX(-50%)", zIndex: 5, pointerEvents: "none", whiteSpace: "nowrap" }}>{k.tag}</span>)(keptBy(f, turn, m))}
      {!s.playing && !ghost && <Later f={s.then ?? f} m={m} side={side} l={l} />}
      {held !== null && <Fee l={l} n={feeTo(f, held.to)} pays={affords(f, held.to)} />}
      {side === 0 && (turn?.poached.has(m.id) === true || turn?.goes.has(m.id) === true) && <span style={{ ...tag(l, turn.poached.has(m.id) ? THEIRS : "var(--game-kerb)"), position: "absolute", left: "50%", top: l.number, transform: "translateX(-50%)", zIndex: 2, pointerEvents: "none" }}>{turn.poached.has(m.id) ? "taken back" : "goes home"}</span>}
    </div>
  );
}
const DAYS = ["M", "T", "W", "T", "F", "S", "S"] as const;
/** Somebody's week as their calendar has it: seven days, which fill with what is handed to them, and over them the hours that are still free. What the turn will put there lies in it paler. */
function Week({ l, m, left, w }: { readonly l: Lay; readonly m: Man; readonly left: number; readonly w: number }) {
  const { phone } = l, head = phone ? 12 : l.foot * 0.42, days = l.foot - head - (phone ? 3 : 5), in7 = (free: number): number => (7 * (m.week - free)) / Math.max(1, m.week), full = in7(m.free), then = in7(left), t = l.text.foot;
  // Whoever begins again on the day one of these gets full: which one is next.
  const wants = m.top === true && PEOPLE[m.who]!.does === "compounds" ? Math.floor(full + 1e-9) : -1;
  const part = (day: number, to: number): string => `${100 * Math.max(0, Math.min(1, to - day))}%`;
  return (
    <span data-week={m.week - m.free} role="img" aria-label={`${m.free} of ${m.week} hours are free`} style={{ position: "relative", width: w, marginTop: phone ? 2 : 4, flex: "none", display: "flex", flexDirection: "column", border: `${phone ? 1 : 2}px solid ${m.top === true ? "var(--focus)" : "var(--ink)"}`, boxSizing: "border-box", borderRadius: 3, overflow: "hidden", background: "var(--ink)" }}>
      <span style={{ height: head, display: "flex", alignItems: "center", justifyContent: "center", gap: 4, fontSize: t, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", color: "var(--paper)" }}>
        {left < m.free ? `${count(m.free)} › ${count(left)} h` : `${count(m.free)} h`}{(phone && left < m.free) || w < l.cell * (left < m.free ? 0.72 : 0.5) ? "" : " free"}
      </span>
      <span style={{ height: days, display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 1 }}>
        {DAYS.map((day, i) => (
          <span key={i} style={{ position: "relative", background: "var(--paper)", ...(i === wants ? { outline: `${phone ? 1 : 2}px solid var(--game-red)`, zIndex: 1 } : {}), color: "var(--ink)", fontSize: t * 0.72, lineHeight: 1.1, textAlign: "center", overflow: "hidden" }}>
            <span style={{ position: "absolute", left: 1, right: 1, top: 0, height: part(i, then), background: "var(--game-week)", opacity: 0.6 }} />
            <span style={{ position: "absolute", left: 1, right: 1, top: 0, height: part(i, full), background: "var(--game-moss)", transition: "height .12s" }} />
            {!phone && <span style={{ position: "relative" }}>{day}</span>}
          </span>
        ))}
      </span>
    </span>
  );
}
/** The cans somebody has saved, one beside the other; as a number for everybody in the row (`count`) once one of them has too many for that. */
function Cans({ n, size, count }: { readonly n: number; readonly size: number; readonly count: boolean }) {
  const all = !count;
  return <span aria-label={`${n} cans`} style={{ display: "inline-flex", alignItems: "center", gap: 0, opacity: n === 0 ? 0.6 : 1 }}>{all && n > 0 ? Array.from({ length: n }, (_, i) => <Glyph key={i} name="can" size={size * 0.95} />) : <><Glyph name="can" size={size * 0.95} />{n}</>}</span>;
}

function Tray({ f, side, l }: { readonly f: Fight; readonly side: Side; readonly l: Lay }) {
  const all = tableOf(f, side);
  // What he shrugs off stands beside his patience (page.tsx `Side`).
  return <div className="col" style={at(((r) => ({ x: l.phone ? 4 : 16, y: r.y, w: l.x0 + 20, h: r.h }))(side === 1 ? l.theirs : l.his), { justifyContent: "center", alignItems: "flex-start", gap: l.phone ? 1 : 5, zIndex: 2 })}>{all.filter((x) => x.k !== "email" && x.k !== "call" && !(side === 0 && x.k === "shrug")).map((x) => <Lies key={x.k} {...x} size={l.text.tray} />)}</div>;
}
function Lies(props: { readonly k: string; readonly n: number; readonly idle: boolean; readonly plus?: boolean; readonly tip: TipWords; readonly size: number }) {
  return <span {...useTip(props.tip)} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: props.size, lineHeight: 1.1, color: "var(--paper)", opacity: props.idle ? 0.5 : 1 }}><Glyph name={props.k} size={props.size * 1.1} />{props.plus === true ? "+" : ""}{props.n}</span>;
}

/** Whoever is at the phones: the receiver at their ear, its cord down to the phone, and one number for each time they do their job, the one by itself first; so also what somebody does by themselves and what the paper adds. Of
 *  too many that are all the same, how many. */
function Calling({ l, side, calls: { ear, nth, jobs }, id, w, dot }: { readonly l: Lay; readonly side: Side; readonly calls: Calls; readonly id: number; readonly w: number; readonly dot: number }) {
  const all = jobs.get(id) ?? [], size = l.text.tag * (l.phone ? 1 : 1.1), chip = tag(l, side === 0 ? "var(--game-week)" : THEIRS, side === 0 ? "var(--ink)" : "var(--paper)"), fits = Math.floor((w * 1.15) / (size * (l.phone ? 1.2 : 1.35) + size * 0.5 * Math.max(0, ...all.map((x) => count(x.n).length + (x.sign === "email" ? 3 : 0)))));
  const one = (x: (typeof all)[number], k: string | number, more = "") => <span key={k} data-job="" style={{ ...chip, fontSize: size, padding: l.phone ? "0 2px" : "1px 4px", gap: 1 }}>{x.on !== null && <Glyph name={x.on} size={size * 0.8} />}{/* "3 ✉2" had been read as two letters. */ x.on !== null && x.on !== "call" ? worthSays(x, side, size, !l.phone && x.on === "email") : x.sign === "hours" ? count(x.n) : worthSays(x, side, size)}{more}</span>;
  const said = all.length <= fits ? all.map((x, i) => one(x, i)) : all.every((x) => x.n === all[0]!.n && x.sign === all[0]!.sign) ? one({ ...all[0]!, on: null }, "all", ` ×${count(all.length)}`) : null;
  return (
    <>
      {ear === id && <OnCall key={nth} l={l} side={side} dot={dot} />}
      {all.some((x) => x.on !== null) && all.every((x) => x.n > 0) && said !== null && <span data-jobs={all.length} style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", top: l.number + (side === 0 ? (l.phone ? 2 : 6) : l.figure * 0.42), zIndex: 6, display: "flex", gap: 2, pointerEvents: "none" }}>{said}</span>}
    </>
  );
}
/** The receiver comes up from the phone that stands without it at their feet (floor.tsx), and hangs on its cord. */
function OnCall({ l, side, dot }: { readonly l: Lay; readonly side: Side; readonly dot: number }) {
  const ear = { x: -l.figure * (side === 0 ? 0.12 : 0.09), y: l.number + l.figure * (side === 0 ? 0.31 : 0.12) }, phone = { x: -l.figure * BODY[side] - dot * 9, y: l.number + l.figure - dot * 7 }, turns = 14;
  const cord = Array.from({ length: turns + 1 }, (_, i) => ((t) => `${i === 0 ? "M" : "L"}${ear.x + (phone.x - ear.x) * t ** 1.6 + (i % 2 === 0 ? -1 : 1) * dot * (i === 0 || i === turns ? 0 : 1.2)} ${ear.y + dot * 6 + (phone.y - ear.y - dot * 6) * t}`)(i / turns)).join("");
  return (
    <span aria-hidden="true" style={{ position: "absolute", left: "50%", top: 0, zIndex: 5, pointerEvents: "none" }}>
      <style>{"@keyframes picked { from { transform: translateY(55%) } }"}</style>
      <svg shapeRendering="crispEdges" style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "visible" }}><path d={cord} fill="none" stroke="var(--ink)" strokeWidth={dot * 2} /><path d={cord} fill="none" stroke="#8f2a22" strokeWidth={dot * 0.8} /></svg>
      <span style={{ position: "absolute", left: ear.x - dot * 4.5, top: ear.y - dot * 7, height: l.figure * 0.6, animation: "picked .16s ease-out" }}><OnFloor id="receiver" dot={dot} /></span>
    </span>
  );
}

/** The three days on The One-Thing Man: what he does on each, as a sign, and how much of it. */
const Things = ({ f, m, l, short = l.phone, door = false }: { readonly f: Fight; readonly m: Man; readonly l: Lay; readonly short?: boolean; /** On his door there is less room: "today" had lost its t. */ readonly door?: boolean }) => thingsOf(f, m).map((x, i) => (
  <span key={i} data-thing={x.word} style={{ display: "inline-flex", alignItems: "center", gap: 3, fontWeight: i === 0 ? 700 : 400, whiteSpace: "nowrap", ...(i === 0 ? { background: "var(--ink)", color: "var(--focus)", borderRadius: 2, padding: "1px 4px" } : {}) }}>
    {!short && <span style={{ fontWeight: 400 }}>{x.when}</span>}{x.word}{x.word !== "NO" ? <><Glyph name={x.sign} size={l.text.tag} />{x.much}</> : short ? <Glyph name={x.sign} size={l.text.tag} /> : <span style={{ fontWeight: 400 }}>{door ? "to your best" : x.much}</span>}
  </span>
));

/** Upstairs: the boss's door with his name on it, and a window for each who is still to come. Of all of them one sees only a shape behind the glass. */
function Building({ s, l, windows }: { readonly s: Scene; readonly l: Lay; readonly windows: number }) {
  const { f } = s, top = f.lift.find((m) => m.top === true) ?? null, rest = f.lift.filter((m) => m.top !== true), b = l.building, { phone } = l, gap = phone ? 4 : 9, sign = phone ? 13 : 24 * (b.h / 260);
  const door = top === null ? 0 : b.h * 0.72, room = { w: b.w - door - gap * (top === null ? 2 : 3), h: b.h - sign - gap * 2 };
  // As many side by side as makes them largest.
  // Who comes down in the morning is no secret: the turn is played ahead, and there they are.
  const end = s.plain?.end ?? s.turn?.end, { comes, boss } = comesDown(f, end);
  // While a card plays nobody plays the turn ahead: it says what it said until then, for the whole day.
  const last = useRef({ day: 0, comes: 0 }), told = end === undefined && last.current.day === f.day ? last.current.comes : comes;
  useEffect(() => void (end !== undefined && (last.current = { day: f.day, comes })));
  const size = (c: number): number => ((r) => Math.min(1.35 * ((room.w - gap * (c - 1)) / c), (room.h - gap * (r - 1)) / r - (phone ? 13 : 20)))(Math.ceil(windows / c)), cols = [1, 2, 3, 4, 5, 6, 7, 8, 9].reduce((best, c) => (size(c) > size(best) ? c : best)), rows = Math.max(1, Math.ceil(windows / cols)), cell = (room.h - gap * (rows - 1)) / rows;
  return (
    <div data-region="building" style={at(b, { background: "var(--game-house)", border: `${phone ? 2 : 3}px solid var(--game-kerb)`, boxSizing: "border-box", zIndex: 4 })}>
      <span className="display" style={{ position: "absolute", left: 0, right: 0, top: 0, height: sign, display: "flex", alignItems: "center", padding: `0 ${gap}px`, background: "var(--game-kerb)", color: "var(--paper)", fontSize: phone ? 10 : 16, letterSpacing: phone ? 0.5 : 1 }}>{upstairsSays(told)}</span>
      <div style={{ position: "absolute", left: gap, top: sign + gap, width: room.w - 4, height: room.h, display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gridAutoRows: `${cell}px`, gap }}>
        {Array.from({ length: windows }, (_, i) => <Glass key={i} m={rest[i] ?? null} s={s} l={l} h={cell} w={(room.w - 4 - gap * (cols - 1)) / cols} word={i === 0 && rest.length > 0 ? "next" : null} />)}
      </div>
      {top !== null && <div style={{ position: "absolute", right: gap, top: sign + gap, width: door, height: room.h }}><Glass m={top} s={s} l={l} h={room.h} word={doorSays(f, boss)} door /></div>}
    </div>
  );
}
function Glass({ m, s, l, h, w = 200, word, door = false }: { readonly m: Man | null; readonly s: Scene; readonly l: Lay; readonly h: number; /** How wide the window is, for what stands under it. */ readonly w?: number; readonly word: string | null; readonly door?: boolean }) {
  const tip = useTip(m === null ? { title: "Nobody", line: "" } : tipOf(s, m, "up"), m === null ? {} : { page: `e:${m.who}` }), dot = useDot(l.phone ? 1 : 2), { phone } = l, plate = door ? (phone ? 30 : 62 * (l.building.h / 260)) : phone ? 13 : 20, pane = h - plate;
  // Whoever sits at the top is at it from his door, and what it comes to today stands there as it stands over everybody's head.
  const at_it = m !== null && isAtIt(s.f, m), hours = m === null ? 0 : (s.turn?.by.get(m.id) ?? 0), afar = m !== null && !at_it && isAfar(s.f, m) ? (JOBS[PEOPLE[m.who]!.does]?.afar ?? []) : [], says = !at_it ? afar : s.f.horn?.now === true ? [{ mark: "huh?" }] : doesNow(s.f, m, hours, 1, s.turn?.end ?? s.f), usual = phone ? 15 : 32 * (l.building.h / 260), large = afar.length > 0 ? Math.min(usual, w / 3.2) : usual;
  return (
    <div {...(m === null ? {} : tip)} {...(m === null ? {} : { "data-upstairs": m.who })} {...(at_it ? { "data-man": m.id } : {})} style={{ position: "relative", height: h, minWidth: 0, boxSizing: "border-box", border: `${phone ? 1 : 3}px solid var(--game-kerb)`, background: door ? "var(--game-door)" : "var(--game-kerb)", overflow: "hidden" }}>
      {m !== null && (
        <span data-figure="" style={{ position: "absolute", left: door ? "10%" : 0, right: door ? "10%" : 0, top: door ? (phone ? 3 : 8) : 0, height: pane - (door ? (phone ? 5 : 14) : 6), overflow: "hidden", background: "linear-gradient(115deg, var(--game-glass) 0 38%, var(--paper) 38% 46%, var(--game-glass) 46% 54%, var(--paper) 54% 57%, var(--game-glass) 57%)" }}>
          <One who={m.who} pose="work" wait={0} grey={1} h={(pane - (door ? 14 : 6)) * 0.94} dot={dot} seed={m.id} still={!door} shape />
        </span>
      )}
      {m !== null && manyOf(m) > 1 && <span className="display" style={{ position: "absolute", right: phone ? 2 : 6, top: phone ? 1 : 4, fontSize: phone ? 13 : 24, lineHeight: 1, color: "var(--focus)", textShadow: EDGE, zIndex: 2, pointerEvents: "none" }}>×{manyOf(m)}</span>}
      {door && m !== null && PEOPLE[m.who]!.does === "onething" && !s.playing && <span style={{ ...tag(l, "var(--focus)", "var(--ink)"), flexDirection: "column", alignItems: "flex-end", position: "absolute", right: phone ? 2 : 6, bottom: plate + (phone ? 2 : 6), zIndex: 2, pointerEvents: "none" }}><Things f={s.f} m={m} l={l} door /></span>}
      {at_it && m.step > 1 && <span style={{ ...tag(l, "var(--ink)", "var(--focus)"), position: "absolute", right: "12%", bottom: plate + (phone ? 4 : 10), zIndex: 1, pointerEvents: "none" }}><Glyph name="step" size={l.text.tag} />{m.step}</span>}
      {says.length > 0 && <span className="display" data-does="" style={{ position: "absolute", left: 0, right: 0, top: door ? (phone ? 4 : 12) : 0, display: "flex", alignItems: "center", justifyContent: "center", gap: phone ? 2 : 4, fontSize: large, lineHeight: 1, whiteSpace: "nowrap", color: hours > 0 ? HURTS : "var(--paper)", textShadow: EDGE, zIndex: 1, pointerEvents: "none" }}><Bits of={says} size={large} /></span>}
      {m !== null && !s.playing && <span style={{ position: "absolute", left: 0, bottom: plate + (phone ? 22 : 90), width: "100%" }}><Later f={s.then ?? s.f} m={m} side={1} l={l} right /></span>}
      {m !== null && !door && (word !== null || m.step > 1) && (
        <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: plate, display: "flex", alignItems: "center", justifyContent: "center", gap: phone ? 3 : 7, fontSize: Math.min(l.text.tag * (!phone && s.f.lift.length > 4 ? 0.8 : 0.95), word !== null && m.step > 1 ? (w - (phone ? 6 : 12)) / 4 : w / 3), fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", ...(word !== null ? { background: "var(--focus)", color: "var(--ink)" } : { background: "var(--ink)", color: "var(--focus)" }) }}>
          {word}{m.step > 1 && <span style={{ display: "inline-flex", alignItems: "center" }}><Glyph name="step" size={Math.min(l.text.tag, w / 4)} />{m.step}</span>}
        </span>
      )}
      {door && m !== null && (
        <span className="col" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: plate, alignItems: "center", justifyContent: "center", gap: phone ? 0 : 3, textAlign: "center" }}>
          <b className="display" style={{ background: "var(--paper)", color: "var(--ink)", padding: phone ? "0 1px" : "2px 8px", fontSize: phone ? (PEOPLE[m.who]!.name.length > 16 ? 7 : Math.min(9, 105 / PEOPLE[m.who]!.name.length)) : 16, lineHeight: 1.05, letterSpacing: 0, maxWidth: phone ? "100%" : "94%" }}>{PEOPLE[m.who]!.name}</b>
          <span style={{ fontSize: phone ? 8.5 : 14, lineHeight: 1.1, color: "var(--paper)", whiteSpace: "nowrap" }}><b style={{ color: "var(--focus)" }}>Boss</b>{phone ? `, ${word!.replace("comes ", "")}` : `, ${word}`}</span>
        </span>
      )}
    </div>
  );
}

/** The noise of this fight, where it comes from: beside whoever makes it, or over his door. It never lies on what is upstairs, nor on the words over it, nor on what stands at anybody's feet (a player by hand could not read his step, 2026-12-29), and while a turn is played the hours that fly there have the place. */
function Noise({ s, l }: { readonly s: Scene; readonly l: Lay }) {
  const { f } = s, word = noiseOf(f.group), i = f.room.findLastIndex((m) => m.top === true && !m.full), up = i < 0 && f.lift.some((m) => m.top === true);
  // Whoever sleeps makes no noise.
  if (word === null || f.over !== null || (i < 0 && !up) || f.room[i]?.asleep === true) return null;
  const b = l.building, size = up ? (l.phone ? 11 : 20) : l.phone ? 12 : 27, r = up ? null : cellOf(l, 1, i, f.room.length), end = (f.lift.length > 0 ? b.x : l.theirs.w) - 8;
  // Beside whoever makes it, as large as the room to the next one is; upstairs as large as the words over it leave.
  const left = r === null ? 0 : r.x + r.w / 2 + l.figure * (l.phone ? 0.34 : 0.2), room = r === null ? Infinity : (i < f.room.length - 1 ? r.x + r.w * 1.5 - l.figure * 0.36 : end) - left, fits = Math.min(size, room / (word.length * 0.6), up ? (b.w - (l.phone ? 154 : 246)) / (word.length * 0.64) : size);
  return (
    <span aria-hidden="true" data-region="noise" className="display loud" style={{ position: "absolute", ...(r !== null ? { left, top: r.y + l.number + l.figure * (/* On a phone it lay over the board of The One-Thing Man. */ l.phone && PEOPLE[f.room[i]!.who]!.does === "onething" ? 0.02 : 0.3) } : { right: l.theirs.w - b.x - b.w + (l.phone ? 6 : 14), top: b.y + (l.phone ? 1 : 3) }), zIndex: 4, pointerEvents: "none", opacity: s.by === null ? 1 : 0, transition: "opacity .2s", whiteSpace: "nowrap", fontStyle: "italic", fontSize: fits, lineHeight: 1, color: "var(--focus)", WebkitTextStroke: `${l.phone ? 3 : 6}px var(--ink)`, paintOrder: "stroke fill" }}>
      <style>{"@keyframes loud { 0% { transform: rotate(-7deg) translate(0,0) } 25% { transform: rotate(-5deg) translate(2px,-2px) } 50% { transform: rotate(-8deg) translate(-2px,1px) } 75% { transform: rotate(-6deg) translate(1px,2px) } } @media (prefers-reduced-motion: no-preference) { .loud { animation: loud .34s steps(4) infinite } }"}</style>
      {word}
      {/* On the first morning, under it and small, what it is. */}
      {f.day === 1 && r !== null && whatOf(f.group) !== null && <span style={{ display: "block", marginTop: 1, textAlign: "center", fontStyle: "normal", fontSize: Math.max(l.phone ? 10.5 : 15, fits * 0.5), color: "var(--paper)" }}>{whatOf(f.group)}</span>}
    </span>
  );
}

/** A seat nobody has taken yet, of the same wood and steel as those they sit on, in dots of the figures' size: x, y, width, height and colour, from the foot of the figure's box up. */
const SEAT: readonly (readonly [number, number, number, number, string])[] = ((L, wood, light, steel) => [
  [2, 0, 17, 10, L], [3, 1, 15, 8, wood], [3, 1, 15, 2, light], [3, 10, 4, 12, L], [4, 10, 2, 11, steel], [14, 10, 4, 12, L], [15, 10, 2, 11, steel],
  [2, 20, 23, 5, L], [3, 21, 21, 3, wood], [3, 21, 21, 1, light], [3, 25, 4, 13, L], [4, 25, 2, 12, steel], [9, 25, 4, 15, L], [10, 25, 2, 14, steel], [15, 25, 4, 13, L], [16, 25, 2, 12, steel], [21, 25, 4, 15, L], [22, 25, 2, 14, steel],
] as const)("var(--ink)", "#7a4f39", "#99684c", "#3a3f58");
function EmptySeat({ l, r, night }: { readonly l: Lay; readonly r: Rect; readonly night: boolean }) {
  const dot = l.figure / 98, w = 27 * dot, h = 40 * dot, tip = useTip({ title: "A free seat", line: "Whoever signs sits down here, and your own people do. When none is left whoever signs works once and goes home." }, { page: "u:desks" });
  return <span {...tip} data-region="empty-seat" style={{ position: "absolute", left: r.x + (r.w - w) / 2, top: r.y + l.number + l.figure - h, width: w, height: h, zIndex: 2, opacity: night ? 0.45 : 0.9, transition: "opacity .4s" }}><svg viewBox="0 0 27 40" width="100%" height="100%" shapeRendering="crispEdges" aria-hidden="true">{SEAT.map(([x, y, a, b, ink], i) => <rect key={i} x={x} y={y} width={a} height={b} fill={ink} />)}</svg></span>;
}

/** What somebody has for him or for them on a later day: the day and the number, on whoever it comes from (main, 2026-12-30: "no clock whose end one learns only when it has run out"). */
function Later({ f, m, side, l, right = false }: { readonly f: Fight; readonly m: Man; readonly side: Side; readonly l: Lay; readonly right?: boolean }) {
  const { due: all, times, whole, off, limit } = laterOf(f, m, side);
  if (all.length === 0 && times === 1 && whole === 1 && m.talks === undefined && off === 0 && limit === null) return null;
  const grown = (x: number, says: string) => <span style={{ ...tag(l, "var(--game-week)", "var(--ink)"), padding: l.phone ? "0 3px" : "2px 6px", fontWeight: 700 }}>{factor(x)}{says}</span>;
  return (
    <span data-region="later" style={{ position: "absolute", /* The boss is loud to his right, and lay over what stood on the left of whoever stands there (a player by hand, 2026-12-30). */ [right || (side === 1 && m.top !== true) ? "right" : "left"]: l.phone ? 0 : 4, ...(right ? { bottom: 0 } : { top: l.number + l.figure * (/* Under what stands on him there: on a phone it lay on his weeks. */ l.phone && side === 1 && m.top === true ? 0.58 : 0.36) }), zIndex: 3, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: l.phone ? 1 : 3, pointerEvents: "none" }}>
      {whole > 1 && grown(whole, " all")}
      {times > 1 && grown(times, timesOf(m))}
      {off > 0 && <span style={{ ...tag(l, "var(--paper)", "var(--ink)"), border: "1px solid var(--ink)", padding: l.phone ? "0 3px" : "2px 6px", fontWeight: 700 }}>{(m.grown ?? 0) > 0 && <s style={{ fontWeight: 400, opacity: 0.7, marginRight: 4 }}>{off / 2}</s>}−{off} each</span>}
      {limit !== null && <span data-region="limit" style={{ ...tag(l, "var(--paper)", "var(--ink)"), border: "1px solid var(--ink)", padding: l.phone ? "0 3px" : "2px 6px", fontWeight: 700 }}>{limitSays(limit)}</span>}
      {m.talks !== undefined && <span style={{ ...tag(l, "var(--game-week)", "var(--ink)"), padding: l.phone ? "0 3px" : "2px 6px" }}>bridge</span>}
      {all.map((d) => <span key={`${d.day} ${d.on} ${d.side}`} style={{ ...tag(l, "var(--paper)", "var(--ink)"), border: "1px solid var(--ink)", padding: l.phone ? "0 3px" : "2px 6px" }}>{whenDue(f, d, l.phone)}<b style={{ color: d.side === 1 ? THEIRS : "var(--game-moss)", marginLeft: 3 }}>{muchDue(d, side)}</b></span>)}
    </span>
  );
}

/** Who outdoes whom: a line over their heads from the one to the other, its point at whoever works along. */
function Lines({ f, l, side: of }: { readonly f: Fight; readonly l: Lay; readonly side: Side }) {
  const row = of === 0 ? f.crew : f.room, y0 = (of === 0 ? l.his : l.theirs).y, n = laidFor(f, of), w = l.phone ? 2.5 : 5, ink = "color-mix(in srgb, var(--game-plum) 70%, var(--paper))", over = (i: number): number => y0 + l.number + l.figure * (row[i]!.who === ME && !rests(f) ? 0.02 : of === 1 ? 0.06 : 0.2);
  return (
    // Behind everybody: it had run through the hours over their heads and through "goes home" (a player on Hard, 2026-12-30).
    <svg aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }}>
      {row.flatMap((m, i) => m.rivals.map((id) => {
        const j = row.findIndex((q) => q.id === id), side = j > i ? 1 : -1;
        if (j < 0) return null;
        const [a, b] = [i, j].map((x) => ((r) => r.x + r.w / 2)(cellOf(l, of, x, n))) as [number, number], [y, z] = [over(i), over(j)], up = Math.min(y, z) - (l.phone ? 7 : 20) - 3 * Math.abs(j - i), head = w * 2;
        const [from, to] = [a + side * w * 2, b - side * w * 2];
        return <g key={`${m.id} ${id}`}><path d={`M${from} ${y}C${from} ${up} ${to} ${up} ${to} ${z - head}`} fill="none" stroke={ink} strokeWidth={w} /><path d={`M${to} ${z + 2}l${-head} ${-head * 1.6}h${head * 2}z`} fill={ink} /></g>;
      }))}
    </svg>
  );
}

export function Board(props: { readonly s: Scene; readonly l: Lay; readonly windows: number; readonly looks: Looks; readonly pose: string; readonly act: string; readonly pointed: number | null; readonly onPoint: (id: number | null) => void; readonly takes: Takes }) {
  const { s, l, pointed, onPoint, takes } = props, { f } = s, dot = useDot(l.phone ? 1 : 2);
  const band = (r: Rect, day: string): CSSProperties => at(r, { background: s.night ? "color-mix(in srgb, var(--ink) 70%, transparent)" : day, borderBottom: "3px solid var(--game-kerb)", boxSizing: "border-box", transition: "background .5s" });
  // A painted room has two floors of its own, and is left to be seen.
  const tint = roomIsPainted(f.group) ? { theirs: 10, his: 15 } : { theirs: 34, his: 58 }, desks = Math.max(s.places ?? 0, laidFor(f, 0));
  const me = <Me looks={props.looks} h={l.figure * (l.phone && !rests(f) ? 0.96 : 1)} dot={dot} sits={rests(f)} pose={props.pose} act={props.act} sign={!l.phone} />;
  // Both rows in one list, so that whoever signs is the same somebody who walks over.
  const all = [...f.room.map((m, i) => ({ m, i, side: 1 as const, of: f.room.length })), ...f.crew.map((m, i) => ({ m, i, side: 0 as const, of: desks }))].sort((a, b) => a.m.id - b.m.id);
  return (
    <div data-region="board">
      <style>{LIFTS}</style>
      <div style={band(l.theirs, `color-mix(in srgb, var(--ink) ${tint.theirs}%, transparent)`)} />
      <div style={band(l.his, `color-mix(in srgb, color-mix(in srgb, var(--game-week) 42%, var(--game-kerb)) ${tint.his}%, transparent)`)} />
      {s.late && !s.night && !s.playing && <span className="display" style={{ ...tag(l, "var(--game-dusk)"), position: "absolute", left: l.phone ? 2 : 8, top: l.phone ? l.his.y + l.his.h - 15 : l.his.y + 8, zIndex: 5, fontSize: l.phone ? 9 : 13 }}>all night</span>}
      <Tray f={s.then ?? f} side={1} l={l} />
      <Tray f={s.then ?? f} side={0} l={l} />
      {/* Once the Twelve Founders are won all twelve stand along the whole room, and there is no upstairs any more (a player on Hard, 2026-12-30). */}
      {f.lift.length > 0 && !(s.goes && f.crew.some((m) => m.who === "twelve")) && <Building s={s} l={l} windows={props.windows} />}
      <Noise s={s} l={l} />
      {([0, 1] as const).map((side) => <Floor key={side} f={s.then ?? f} l={l} side={side} of={side === 0 ? desks : f.room.length} there={s.there[side]} turn={s.turn} plays={s.plays} teaches={side === 0 && s.teaches} ink={side === 0 ? HOURS : HURTS} edge={EDGE} />)}
      <Lines f={s.then ?? f} l={l} side={0} />
      <Lines f={s.then ?? f} l={l} side={1} />
      {((sit) => Array.from({ length: Math.max(0, desks - sit) }, (_, i) => <EmptySeat key={i} l={l} r={cellOf(l, 0, sit + i, desks)} night={s.night} />))(f.crew.filter((m) => m.going !== true).length)}
      {([0, 1] as const).map((side) => <Seats key={side} l={l} side={side} n={side === 0 ? f.crew.length : f.room.length} of={side === 0 ? desks : f.room.length} held={s.held?.side === side && (s.then !== null || affords(f)) ? s.held : null} />)}
      {all.map(({ m, i, side, of }) => <Somebody key={m.id} s={s} l={l} m={m} side={side} i={i} of={of} me={me} pointed={pointed === m.id && !s.playing} onPoint={onPoint} takes={!s.playing && pullsAt(f, side) ? takes(m.id, side) : undefined} />)}
      {s.ghost !== null && (f.crew.length < desks || cellOf(l, 0, desks, desks).x >= cellOf(l, 0, desks - 1, desks).x + cellOf(l, 0, 0, desks).w * 0.9) && <Somebody key="ghost" s={s} l={l} m={{ ...s.ghost, cans: 0 }} side={0} i={f.crew.length} of={desks} me={null} pointed={false} onPoint={() => {}} ghost />}
    </div>
  );
}
