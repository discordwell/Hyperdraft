// The room and his row, as they are drawn: theirs above, at work and grey, and his below, on chairs, where a knee goes faster the
// longer somebody has been waiting. Whoever signs turns to colour, walks over and sits down. Under each stands what they do, as
// signs; over each, what that comes to today. The building beside them shows who is still upstairs, and at its top whose week has to be full.

import type { CSSProperties, ReactNode } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { type Place, TABLE } from "../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { type TipWords, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { RARITIES } from "../content/words.ts";
import type { Looks } from "../client/figure/index.tsx";
import { Me, One, useDot } from "./crowd.tsx";
import { type Lay, cellOf } from "./lay.ts";
import { ME, PEOPLE, type Rung } from "./people.ts";
import { type Turn, gain, moved, power, withThem } from "./read.ts";
import { DUE, type Fight, type Man, type Side, buildingOf } from "./rules.ts";
import { type Bit, jobOf, signsOf } from "./says.ts";

const RUNGS: Readonly<Record<Rung, string>> = { white: RARITIES["common"]!, executive: RARITIES["uncommon"]!, owner: RARITIES["rare"]! };
/** Somebody as a place a card is let go on. */
export const placeOf = (id: number): string => `m:${id}`;
export const placesOf = (f: Fight, l: Lay): readonly Place[] =>
  ([[f.room, 1], [f.crew, 0]] as const).flatMap(([row, side]) => row.map((m, i): Place => ({ name: placeOf(m.id), rect: ((r) => ({ ...r, x: r.x + 2, w: r.w - 4 }))(cellOf(l, side, i, row.length)), says: PEOPLE[m.who]!.name, exact: true })));

/** Where a key of the fight is let go, for whoever plays it by hand (client/index.tsx `gesture`): the place, and the one before it for a card that takes two. */
export function dropOf(key: string): { readonly uid: string; readonly at: string; readonly first: string | null } | null {
  const [verb, uid, a, b] = key.split(":");
  if (verb !== "play" || uid === undefined) return null;
  return a === undefined ? { uid, at: TABLE, first: null } : b === undefined ? { uid, at: placeOf(Number(a)), first: null } : { uid, at: placeOf(Number(b)), first: placeOf(Number(a)) };
}

/** His numbers stand on a lawn, and are lighter than it. */
const HOURS = "color-mix(in srgb, var(--game-week) 45%, var(--paper))", THEIRS = "var(--game-red)";
export const Bits = ({ of, size }: { readonly of: readonly Bit[]; readonly size: number }) => of.map((b, i) => ("sign" in b ? <Glyph key={i} name={b.sign} size={size * 1.05} /> : <span key={i} style={{ fontWeight: "n" in b ? 700 : 400 }}>{"n" in b ? b.n : b.mark}</span>));

/** All the board shows of a moment. */
export type Scene = {
  readonly f: Fight;
  /** The turn as it would go, by END TURN or, with the pointer on it, by OVERTIME; null while something plays. */
  readonly turn: Turn | null;
  /** The same as it stands, where `turn` is of the board with something done to it. */
  readonly plain: Turn | null;
  /** The board as it would be: with the card that is held let go, or with one of theirs at his next desk (`ghost`). */
  readonly then: Fight | null;
  readonly ghost: Man | null;
  readonly night: boolean;
  readonly playing: boolean;
};

function tipOf(s: Scene, m: Man, side: Side | "up"): TipWords {
  const { f, turn } = s, who = PEOPLE[m.who]!, lines = [jobOf(m.who, m.step, side === 0 ? 0 : 1)], works = turn?.works.get(m.id);
  if (m.top === true) lines.push(m.more > 0 ? `The boss here. ${m.more} more ${m.more === 1 ? "week" : "weeks"} after this one, and you have won.` : "The boss here. Fill this week and you have won.");
  if (works !== undefined && [...works.keys()].some((id) => id > 0)) {
    const name = (id: number): string => ((q) => PEOPLE[q?.who ?? "intern"]!.name)([...f.crew, ...f.room, ...f.lift].find((x) => x.id === id));
    lines.push(`Works ${[...works.values()].reduce((a, b) => a + b, 0)} times: ${[...works].map(([id, n]) => (id === 0 ? "once by themselves" : `${n === 1 ? "once" : `${n} times`} because of the ${name(id)}`)).join(", ")}.`);
  }
  if (side === 1 && m.top !== true && !m.full && turn !== null) {
    const x = moved(f, m.id), a = power(f), b = power(x);
    lines.push(`At your next desk: your turn ${a.hours} hours, then ${b.hours}.`);
  }
  if (side === "up") {
    const n = withThem(f, m.id);
    lines.push(`A week of ${m.week} hours.${f.lift.find((x) => x.top !== true) === m ? " Comes down next." : ""}`);
    if (n !== null && turn !== null && n !== turn.theirs) lines.push(`Down here today, they would hand you ${n} hours in place of ${turn.theirs}.`);
  }
  if (side === 0) {
    const over = f.crew.filter((q) => q.rivals.includes(m.id)).map((q) => PEOPLE[q.who]!.name), by = m.rivals.map((id) => PEOPLE[f.crew.find((q) => q.id === id)?.who ?? ME]!.name);
    if (over.length > 0) lines.push(`Outdoes the ${over.join(" and the ")}: works whenever they do.`);
    if (by.length > 0) lines.push(`Is outdone by the ${by.join(" and the ")}.`);
    if (m.asleep) lines.push("Sleeps today: no can was left after the night.");
    if (m.who === ME) lines.push(f.sits ? "Press him and he gets up again." : "Press him and he sits down, and works no more.");
    else lines.push(`${m.cans === 0 ? "No can" : m.cans === 1 ? "1 can" : `${m.cans} cans`}: as many more rounds in Overtime.`);
  }
  return { title: m.who === ME ? who.name : `${who.name} (${RUNGS[who.rung]}${m.step > 1 ? `, step ${m.step}` : ""})`, line: lines.join("\n") };
}

const tag = (l: Lay, background: string, color = "var(--paper)"): CSSProperties => ({ display: "inline-flex", alignItems: "center", gap: 2, background, color, fontSize: l.text.tag, fontWeight: 700, lineHeight: 1, padding: l.phone ? "1px 4px" : "3px 7px", borderRadius: 3, whiteSpace: "nowrap" });

/** What somebody will do as the turn ends, in one sign and one number: the hours they hand over, or what else comes of them. */
function doesNow(m: Man, hours: number): readonly Bit[] {
  if (hours > 0) return [{ sign: "hours" }, { n: String(hours) }];
  const { does, n } = PEOPLE[m.who]!, all = n * m.step;
  switch (does) {
    case "emails": case "callsToEmails": return [{ sign: "email" }, { n: `+${all}` }];
    case "calls": return [{ sign: "call" }, { n: `+${all}` }];
    case "shrug": return [{ sign: "shrug" }, { n: `+${all}` }];
    case "push": return [{ sign: "hours" }, { n: `+${all}` }];
    case "again": case "again2": case "callsToWork": return [{ sign: "work-again" }];
    case "interns": return [{ sign: "person" }, { n: `+${m.step}` }];
    case "cans": return [{ sign: "can" }, { n: `+${m.step}` }];
    case "lift": return [{ sign: "step" }, { n: `+${m.step}` }];
    default: return [];
  }
}

type Manned = { readonly s: Scene; readonly l: Lay; readonly m: Man; readonly side: Side; readonly i: number; readonly of: number; readonly me: ReactNode; readonly pointed: boolean; readonly onPoint: (id: number | null) => void; readonly ghost?: boolean };
/** Somebody in a row. Over them is one large number, what they will do now; under them their week, or their cans. All else is said when they are pointed at. */
function Somebody({ s, l, m, side, i, of, me, pointed, onPoint, ghost = false }: Manned) {
  const { f, turn, plain } = s, r = cellOf(l, side, i, of), who = PEOPLE[m.who]!, dot = useDot(l.phone ? 1 : 2), t = l.text, small = r.w < l.cell * 0.72;
  const hours = turn?.by.get(m.id) ?? 0, before = plain?.by.get(m.id) ?? 0, changed = plain !== null && plain !== turn && hours !== before;
  const full = m.week - m.free, left = m.full ? 0 : turn?.signs.has(m.id) || turn?.fails.has(m.id) ? 0 : (turn?.free.get(m.id) ?? m.free), share = (n: number): string => `${Math.min(100, (100 * n) / Math.max(1, m.week))}%`;
  const signs = side === 1 && turn !== null && (turn.signs.has(m.id) || turn.fails.has(m.id)), order = f.aim.indexOf(m.id), more = pointed && side === 1 && turn !== null && m.top !== true && !m.full ? gain(f, m) : null;
  const tip = useTip(tipOf(s, m, side), { page: `e:${m.who}` });
  const key = side === 1 ? (order > 0 ? `f:aim:${m.id}` : null) : m.who === ME ? "f:sit" : null;
  const sleeps = side === 0 && s.night && turn?.sleeps.has(m.id) === true && turn.end.over === null;
  const row = { display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap" } as const, number = small ? t.number * 0.8 : t.number;
  const inner = (
    <>
      <span className="display" data-does="" style={{ ...row, height: l.number, gap: l.phone ? 2 : 4, fontSize: number, lineHeight: 1, color: changed ? "var(--focus)" : side === 1 ? "var(--paper)" : HOURS, textShadow: "0 0 4px var(--ink), 0 0 4px var(--ink), 0 1px 2px var(--ink)", ...(m.who === ME && !f.sits && !l.phone ? { alignSelf: "stretch", justifyContent: "flex-start", paddingLeft: small ? 0 : "6%" } : {}) }}>
        {m.asleep || m.full || signs || (m.who === ME && f.sits) ? null : <Bits of={doesNow(m, hours)} size={number} />}
        {m.full && <span style={tag(l, HOURS, "var(--ink)")}>full</span>}
      </span>
      <span data-figure="" style={{ position: "relative", width: "100%", height: l.figure, flex: "none", transformOrigin: "50% 100%", ...(m.asleep ? { opacity: 0.6, transform: "rotate(-7deg)" } : {}) }}>
        {m.who === ME ? me : <One who={m.who} pose={side === 0 ? "wait" : signs ? "signed" : "work"} wait={side === 0 ? m.cans / 6 : 0} grey={side === 0 ? 0 : m.full ? 0 : Math.max(0.25, left / Math.max(1, m.week))} h={l.figure} dot={dot} seed={m.id} still={m.asleep} />}
        {(m.asleep || sleeps) && <b className="display" style={{ position: "absolute", right: "12%", top: "12%", fontSize: t.number, color: "var(--paper)", textShadow: "0 0 4px var(--ink)" }}>z z</b>}
        {(pointed || ghost) && <span style={{ position: "absolute", left: "50%", bottom: 0, transform: "translateX(-50%)", ...row, gap: 2, fontSize: t.foot, lineHeight: 1, background: "var(--paper)", color: "var(--ink)", border: "2px solid var(--ink)", borderRadius: 4, padding: l.phone ? "1px 4px" : "3px 7px" }}><Bits of={signsOf(m.who, m.step, side)} size={t.foot} /></span>}
      </span>
      {side === 1 ? (
        <span data-week={full} style={{ position: "relative", width: "90%", height: l.foot - (l.phone ? 2 : 4), marginTop: l.phone ? 2 : 4, flex: "none", background: "var(--ink)", border: `${l.phone ? 1 : 2}px solid ${m.top === true ? "var(--focus)" : "var(--ink)"}`, boxSizing: "border-box", borderRadius: 4, overflow: "hidden", color: "var(--paper)", fontSize: t.foot, fontWeight: 700 }}>
          {turn !== null && left < m.free && <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: share(m.week - left), background: "var(--game-week)", opacity: 0.55 }} />}
          <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: share(full), background: "var(--game-moss)", transition: "width .15s" }} />
          <span style={{ position: "absolute", inset: 0, ...row, gap: 4, textShadow: "0 0 3px var(--ink), 0 0 3px var(--ink)" }}>{full} / {m.week}{m.more > 0 && <span style={{ textShadow: "none", background: "var(--paper)", color: "var(--ink)", borderRadius: 2, padding: "0 4px" }}>+{m.more}</span>}</span>
        </span>
      ) : (
        <span style={{ ...row, height: l.foot, gap: l.phone ? 4 : 8, fontSize: t.foot * 1.1, fontWeight: 700, color: "var(--paper)", textShadow: "0 0 3px var(--ink), 0 0 3px var(--ink)" }}>
          {!ghost && <Cans n={m.cans} size={t.foot * 1.15} room={r.w * (m.step > 1 ? 0.55 : 0.85)} />}
          {m.step > 1 && <span style={{ ...row, gap: 1, color: "var(--focus)" }}><Glyph name="step" size={t.foot * 1.1} />{m.step}</span>}
        </span>
      )}
    </>
  );
  const bare: CSSProperties = { position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", padding: 0, margin: 0, border: "none", background: "transparent", minWidth: 0, minHeight: 0, textTransform: "none", letterSpacing: 0, color: "inherit", fontFamily: "inherit", boxShadow: "none", overflow: "visible" };
  return (
    <div
      data-man={m.id} data-who={m.who} data-side={side} onPointerEnter={(e) => e.pointerType === "mouse" && onPoint(m.id)} onPointerLeave={() => onPoint(null)}
      style={{ position: "absolute", left: 0, top: 0, width: r.w, height: r.h, transform: `translate(${r.x}px,${r.y}px)`, transition: "transform .34s cubic-bezier(.3,.8,.3,1), width .34s", opacity: ghost ? 0.6 : 1, zIndex: 3 }}
    >
      {key !== null && !s.playing && !ghost ? <ActionButton actionKey={key} tip={tip} style={bare}>{inner}</ActionButton> : <div {...tip} style={bare}>{inner}</div>}
      {side === 1 && !s.playing && !m.full && f.room.length > 1 && (order === 0 || pointed) && !signs && <span style={{ ...tag(l, order === 0 ? "var(--ink)" : "var(--game-kerb)"), position: "absolute", left: "5%", bottom: l.foot + (l.phone ? 3 : 8), pointerEvents: "none" }}>{order === 0 ? "goes first" : "press: goes first"}</span>}
      {more !== null && (more.hours > 0 || more.shrug > 0) && <span style={{ ...tag(l, "var(--game-moss)"), position: "absolute", right: 2, top: l.number, pointerEvents: "none" }}>{more.hours > 0 && <><Glyph name="hours" size={t.tag} />+{more.hours}</>}{more.shrug > 0 && <><Glyph name="shrug" size={t.tag} />+{more.shrug}</>}</span>}
      {signs && <span style={{ ...tag(l, "var(--game-week)", "var(--ink)"), zIndex: 2, fontSize: l.phone ? 12 : t.tag * 1.35, position: "absolute", left: "50%", top: l.number * 0.12, transform: "translateX(-50%)", pointerEvents: "none" }}>{turn!.fails.has(m.id) && !turn!.signs.has(m.id) ? "fails" : m.top === true && turn!.end.over !== "won" ? "full" : "signs"}</span>}
      {m.top === true && <span style={{ ...tag(l, "var(--focus)", "var(--ink)"), position: "absolute", left: 3, top: 3, pointerEvents: "none" }}>BOSS</span>}
      {side === 0 && (turn?.poached.has(m.id) === true || turn?.goes.has(m.id) === true) && <span style={{ ...tag(l, turn.poached.has(m.id) ? THEIRS : "var(--game-kerb)"), position: "absolute", left: "50%", top: l.number, transform: "translateX(-50%)", pointerEvents: "none" }}>{turn.poached.has(m.id) ? "taken back" : "makes room"}</span>}
    </div>
  );
}
/** The cans somebody has saved, one beside the other as long as there is room for them. */
function Cans({ n, size, room }: { readonly n: number; readonly size: number; readonly room: number }) {
  const all = n * size * 0.8 <= room && n <= 5;
  return <span aria-label={`${n} cans`} style={{ display: "inline-flex", alignItems: "center", gap: 0, opacity: n === 0 ? 0.6 : 1 }}>{all && n > 0 ? Array.from({ length: n }, (_, i) => <Glyph key={i} name="can" size={size * 0.95} />) : <><Glyph name="can" size={size * 0.95} />{n}</>}</span>;
}

/** What lies on a side's table. */
const USES = { emails: ["perEmail", "emailsPerCall"], calls: ["perCall", "emailsPerCall", "callsToEmails", "callsToWork"] } as const;
function Tray({ f, side, l }: { readonly f: Fight; readonly side: Side; readonly l: Lay }) {
  const T = f.desk[side], used = (k: "emails" | "calls"): boolean => side === 1 || f.crew.some((m) => (USES[k] as readonly string[]).includes(PEOPLE[m.who]!.does)) || (k === "emails" && f.stands.threes + f.stands.twos > 0);
  const nobody = (k: "emails" | "calls"): string => (used(k) ? "" : "\nNobody in your row uses them.");
  const all = [
    { k: "email", n: T.emails, idle: !used("emails"), tip: { title: `Emails: ${T.emails}`, line: `${side === 0 ? "Yours pile up, because Doug never answers." : "Theirs are gone every evening."}${nobody("emails")}` } },
    { k: "call", n: T.calls, idle: !used("calls"), tip: { title: `Calls: ${T.calls}`, line: `They wait for somebody who takes calls. The first one takes them all.${nobody("calls")}` } },
    { k: "hours", n: T.push, idle: false, plus: true, tip: { title: `${T.push} more`, line: "Whatever this side hands over is so much more, until morning." } },
    { k: "shrug", n: T.shrug, idle: false, tip: { title: `Shrug: ${T.shrug}`, line: `So many hours do not count, until ${side === 0 ? "your next morning" : "their next day"}.` } },
  ];
  return <div className="col" style={at(((r) => ({ x: l.phone ? 4 : 16, y: r.y, w: l.x0 + 20, h: r.h }))(side === 1 ? l.theirs : l.his), { justifyContent: "center", alignItems: "flex-start", gap: l.phone ? 1 : 5, zIndex: 2 })}>{all.filter((x) => x.n > 0).map((x) => <Lies key={x.k} {...x} size={l.text.tray} />)}</div>;
}
function Lies(props: { readonly k: string; readonly n: number; readonly idle: boolean; readonly plus?: boolean; readonly tip: TipWords; readonly size: number }) {
  return <span {...useTip(props.tip)} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: props.size, lineHeight: 1.1, color: "var(--paper)", opacity: props.idle ? 0.5 : 1 }}><Glyph name={props.k} size={props.size * 1.1} />{props.plus === true ? "+" : ""}{props.n}</span>;
}

/** What is odd about whoever sits at the top, as signs. */
function oddBits(f: Fight, m: Pick<Man, "who" | "step">): readonly Bit[] {
  switch (PEOPLE[m.who]!.odd) {
    case "opens": return [{ sign: "person" }, { sign: "person" }, { mark: "all on one day" }];
    case "fails": return [{ n: "3" }, { mark: "weeks" }];
    case "lends": return [{ mark: `from day ${DUE}` }, { sign: "hours" }, { n: String(PEOPLE[m.who]!.n * m.step) }];
    case "rises": return [...signsOf(m.who, m.step, 1), { mark: "and" }, { sign: "step" }, { mark: "every morning" }];
    default: return signsOf(m.who, m.step, 1);
  }
}
/** The building: a window for each who is still upstairs, and over them whoever sits at the top. */
function Building({ s, l, windows }: { readonly s: Scene; readonly l: Lay; readonly windows: number }) {
  const { f } = s, top = f.lift.find((m) => m.top === true) ?? null, rest = f.lift.filter((m) => m.top !== true), [, day] = buildingOf(f).top, b = l.building, dot = useDot(l.phone ? 1 : 2);
  const cols = l.phone ? Math.max(4, Math.ceil(windows / 2)) : Math.max(4, Math.ceil(windows / (windows > 5 ? 2 : 1))), rows = Math.max(1, Math.ceil(windows / cols)), gap = l.phone ? 3 : 6, head = top === null ? 0 : (b.h - gap) * (rows > 1 ? 0.42 : 0.5), cell = (b.h - head - gap * (rows + 1)) / rows;
  return (
    <div data-region="building" style={at(b, { background: "var(--game-house)", border: "3px solid var(--game-kerb)", boxSizing: "border-box", borderBottomWidth: 6, padding: gap, display: "flex", flexDirection: "column", gap, zIndex: 1 })}>
      {top !== null && <Window m={top} s={s} l={l} h={head - gap * 2} dot={dot} up>
        {(
          <span className="col" style={{ position: "absolute", left: l.phone ? 5 : 12, top: 0, bottom: 0, right: "40%", justifyContent: "center", alignItems: "flex-start", gap: l.phone ? 1 : 5, fontSize: l.phone ? 10 : l.text.tag, lineHeight: 1.1, textAlign: "left", color: "var(--ink)" }}>
            <span style={{ ...tag(l, "var(--focus)", "var(--ink)") }}>BOSS{day > 0 ? `, ${l.phone ? "" : "comes down on "}day ${day}` : ""}</span>
            <b className="display" style={{ fontSize: l.phone ? 12 : l.text.tray, whiteSpace: l.phone ? "nowrap" : undefined }}>{PEOPLE[top.who]!.name}</b>
            {!l.phone && <span style={{ display: "inline-flex", alignItems: "center", gap: 3, whiteSpace: "nowrap" }}><Bits of={oddBits(f, top)} size={l.text.foot} /></span>}
            {!l.phone && <span>{top.more > 0 ? `${top.more + 1} weeks of ${top.week} hours` : `A week of ${top.week} hours`}</span>}
          </span>
        )}
      </Window>}
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap, height: cell }}>
          {Array.from({ length: cols }, (_, c) => ((i) => <Window key={c} m={i < rest.length ? rest[i]! : null} s={s} l={l} h={cell} dot={dot} none={i >= windows} />)(r * cols + c))}
        </div>
      ))}
    </div>
  );
}
function Window({ m, s, l, h, dot, up = false, none = false, children }: { readonly m: Man | null; readonly s: Scene; readonly l: Lay; readonly h: number; readonly dot: number; readonly up?: boolean; readonly none?: boolean; readonly children?: ReactNode }) {
  const tip = useTip(m === null ? { title: "Nobody", line: "" } : tipOf(s, m, "up"), m === null ? {} : { page: `e:${m.who}` });
  return (
    <div {...(m === null ? {} : tip)} {...(m === null ? {} : { "data-upstairs": m.who })} style={{ position: "relative", height: h, minWidth: 0, overflow: "hidden", background: none ? "transparent" : m === null ? "var(--game-kerb)" : up ? "var(--game-glass)" : "var(--game-wall)", flex: "none" }}>
      {m !== null && <span style={{ position: "absolute", bottom: 0, ...(up ? { right: 0, width: "42%" } : { left: 0, width: "100%" }), height: "100%" }}><One who={m.who} pose="work" wait={0} grey={1} h={h * (up ? 0.94 : 0.92)} dot={l.phone ? dot : dot} seed={m.id} still={!up} /></span>}
      {m !== null && m.step > 1 && !up && <span style={{ ...tag(l, "var(--ink)"), position: "absolute", right: 2, top: 2 }}><Glyph name="step" size={l.text.tag} />{m.step}</span>}
      {children}
    </div>
  );
}

/** Who outdoes whom: a line from the one to the other, its head at whoever works along. */
function Lines({ f, l }: { readonly f: Fight; readonly l: Lay }) {
  const y = l.his.y + l.number + l.figure * 0.99, n = f.crew.length, w = l.phone ? 2.5 : 5, ink = "var(--game-plum)";
  return (
    <svg aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 2 }}>
      {f.crew.flatMap((m, i) => m.rivals.map((id) => {
        const j = f.crew.findIndex((q) => q.id === id), [a, b] = [i, j].map((x) => ((r) => r.x + r.w / 2)(cellOf(l, 0, x, n))) as [number, number], up = (l.phone ? 12 : 30) + 7 * Math.abs(j - i), head = w * 2.2;
        return j < 0 ? null : <g key={`${m.id} ${id}`}><path d={`M${a} ${y}C${a} ${y - up} ${b} ${y - up} ${b} ${y}`} fill="none" stroke={ink} strokeWidth={w} /><path d={`M${b} ${y + 3}l${-head} ${-head * 1.6}h${head * 2}z`} fill={ink} /></g>;
      }))}
    </svg>
  );
}

export function Board(props: { readonly s: Scene; readonly l: Lay; readonly windows: number; readonly looks: Looks; readonly pose: string; readonly act: string; readonly pointed: number | null; readonly onPoint: (id: number | null) => void }) {
  const { s, l, pointed, onPoint } = props, { f } = s, dot = useDot(l.phone ? 1 : 2);
  const band = (r: Rect, day: string): CSSProperties => at(r, { background: s.night ? "color-mix(in srgb, var(--ink) 70%, transparent)" : day, borderBottom: "3px solid var(--game-kerb)", boxSizing: "border-box", transition: "background .5s" });
  const me = <Me looks={props.looks} h={l.figure * (l.phone && !f.sits ? 0.96 : 1)} dot={dot} sits={f.sits} pose={props.pose} act={props.act} sign={!l.phone} />, desks = f.crew.length + (s.ghost === null ? 0 : 1);
  // Both rows in one list, so that whoever signs is the same somebody who walks over.
  const all = [...f.room.map((m, i) => ({ m, i, side: 1 as const, of: f.room.length })), ...f.crew.map((m, i) => ({ m, i, side: 0 as const, of: desks }))].sort((a, b) => a.m.id - b.m.id);
  return (
    <div data-region="board">
      <div style={band(l.theirs, "color-mix(in srgb, var(--ink) 34%, transparent)")} />
      <div style={band(l.his, "color-mix(in srgb, var(--game-week) 26%, transparent)")} />
      <Tray f={s.then ?? f} side={1} l={l} />
      <Tray f={s.then ?? f} side={0} l={l} />
      {f.lift.length > 0 && <Building s={s} l={l} windows={props.windows} />}
      <Lines f={s.then ?? f} l={l} />
      {all.map(({ m, i, side, of }) => <Somebody key={m.id} s={s} l={l} m={m} side={side} i={i} of={of} me={me} pointed={pointed === m.id && !s.playing} onPoint={onPoint} />)}
      {s.ghost !== null && <Somebody key="ghost" s={s} l={l} m={{ ...s.ghost, cans: 0 }} side={0} i={f.crew.length} of={desks} me={null} pointed={false} onPoint={() => {}} ghost />}
    </div>
  );
}
