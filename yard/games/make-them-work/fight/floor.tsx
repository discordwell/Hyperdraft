// What lies on the floor of a row (lying.ts): phones that ring with whoever will pick them up, each with what it is worth to them, and paper with whoever reads it. What is still to come today is pale, and a line on the floor
// says who puts it there. A phone that nobody picks up lies at the end of the row without its plug.

import { type ReactNode, useEffect, useRef, useState } from "react";
import { type Lies, PILED, onFloor } from "../client/figure/floor.ts";
import { OnFloor } from "../client/figure/index.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { type TipWords, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { count, tableOf } from "./board-says.ts";
import { useDot } from "./crowd.tsx";
import { type Lay, cellOf } from "./lay.ts";
import { isTaught, taught } from "../client/taught.ts";
import { type Heap, type Lying, type Reads, type Worth, firstCall, firstMail, heapsOf, readNow } from "./lying.ts";
import type { Fight, Side } from "./rules.ts";

/** While a turn plays: what lies is what the board has now, who picks up next on either side, or null, and who has just picked one up. */
export type Plays = { readonly lies: Lying; readonly next: readonly [number | null, number | null]; readonly ear: number | null; /** Nothing is picked up in it and no evening comes: a card, or somebody relocated. */ readonly quiet: boolean };
type Asks = {
  readonly f: Fight; readonly l: Lay; readonly side: Side;
  /** For how many the row is laid out. */
  readonly of: number;
  /** What lies there now, whatever the card that is held would add. */
  readonly there: { readonly calls: number; readonly emails: number };
  /** The turn as it would go; null while one plays, and `plays` says how. */
  readonly turn: { readonly lies: Lying; readonly end: Fight } | null; readonly plays: Plays | null;
  /** A line may be said here that is said once in a player's life: it is his row, in a fight of his own, and nothing is held. */
  readonly teaches: boolean;
  /** The colour of the numbers of this side, and the edge they have. */
  readonly ink: string; readonly edge: string;
};

/** So much of somebody's height what lies beside them may reach up to: over it stand the parts of their number. */
const UP = 0.8;
/** So many phones in one place are seen each by itself at the most, in two rows; of more there is one, and their number. */
const EACH = 6;
/** How far the figures of a row reach to the left of their middle, of their height, and to the left and the right together. */
export const BODY = [0.18, 0.22] as const, BOTH = [0.4, 0.44] as const;
/** Where the things of somebody lie, on their left, up to their feet: its right edge, how much room there is, and the floor. `null`: at the left end of the row. */
export function floorAt(l: Lay, side: Side, i: number | null, of: number): { readonly right: number; readonly w: number; readonly y: number } {
  const r = cellOf(l, side, i ?? 0, of), right = r.x + r.w / 2 - l.figure * BODY[side];
  return { right, w: i === null || i === 0 ? right - 2 : r.w - l.figure * BOTH[side], y: r.y + l.number + l.figure };
}

/** Of what it is so many, where there is room for that: "+4" had not said that it is hours (five of seven readers who did not know the game, 30 December 2026). */
const hoursOf = (n: number, side: Side): string => (side === 0 && n < 1000 ? " h" : "");
type Unit = { readonly id: Lies; /** So many of them, where there are more than are drawn, and so many more come today. */ readonly n?: number; readonly more?: number; readonly says?: ReactNode; readonly pale?: boolean; readonly rings?: boolean };
export const worthSays = (w: Worth, side: Side, size: number, h = false): ReactNode => (w.sign === "hours" ? `${side === 1 ? "−" : "+"}${count(w.n)}${h ? hoursOf(w.n, side) : ""}` : <><Glyph name={w.sign} size={size} />{w.sign === "work-again" && w.n === 1 ? "" : `${w.sign === "email" ? "+" : ""}${count(w.n)}`}</>);

/** The phones of one heap: those that lie there, and pale those that come today; each by itself, or in one. */
function phones({ lie, come, each, when }: Heap, side: Side, size: number, wide: boolean, apart: boolean): readonly Unit[] {
  const id: Lies = when === "never" ? "dead" : "phone", says = when === "today" && each !== null ? worthSays(each, side, size, wide) : null, rings = when !== "never";
  if (apart) return Array.from({ length: lie + come }, (_, i) => ({ id, says, pale: i >= lie, rings: i < lie && rings })).reverse();
  return [...(come > 0 ? [{ id, n: come, says, pale: true }] : []), ...(lie > 0 ? [{ id, n: lie, says, rings }] : [])];
}
/** On a phone a higher pile would reach the numbers. */
const piledOn = (phone: boolean): number => (phone ? 5 : PILED);
/** The paper somebody reads: a pile for each so many of it that make one more, or one pile of all. */
function papers({ n, every, more }: Reads, there: number, side: Side, phone: boolean, apart: boolean): readonly Unit[] {
  const piles = Math.floor(n / every), says = (k: number): string => `${side === 1 ? "−" : "+"}${count(k)}${phone ? "" : hoursOf(k, side)}`;
  if (n === 0) return [];
  if (!apart) return [{ id: `letters ${Math.min(there > 0 ? there : n, piledOn(phone))}`, n: there > 0 ? there : n, ...(there > 0 && n > there ? { more: n - there } : {}), says: more > 0 ? says(more) : null, pale: there === 0 }];
  return [...(n % every > 0 ? [{ id: `letters ${n % every}` as Lies, pale: n > there }] : []), ...Array.from({ length: piles }, (_, i): Unit => ({ id: `letters ${every}`, says: says(more / piles), pale: (i + 1) * every > there })).reverse()];
}
/** The number of a pile of paper stands on it, and that of the phones beside them: a pile is high, and beside it is the next one's arm. */
const isPaper = (u: Unit): boolean => u.id.startsWith("letters");
const wideOf = (u: Unit, dot: number, size: number): number => ((says) => (isPaper(u) ? Math.max(onFloor(u.id).w * dot, says) : onFloor(u.id).w * dot + says))(u.n === undefined ? 0 : (1 + count(u.n).length + (u.more === undefined ? 0 : 1 + count(u.more).length)) * size * 0.52);
const highOf = (u: Unit, dot: number, size: number): number => onFloor(u.id).h * dot + (u.says == null ? 0 : size) + (u.n !== undefined && isPaper(u) ? size : 0);
/** So many dots what lies there may reach over the feet of the one beside them. */
const OVER = 8;
/** Laid in rows from his feet to the left, the first row in front. */
function inRows(units: readonly Unit[], w: number, dot: number, size: number): readonly (readonly Unit[])[] {
  const rows: Unit[][] = [];
  let left = 0;
  for (const u of [...units].reverse()) {
    const wide = wideOf(u, dot, size);
    if (rows.length === 0 || wide > left) (rows.push([]), (left = w + dot * OVER));
    rows.at(-1)!.unshift(u);
    left -= wide + dot;
  }
  return rows;
}
/** All by themselves as long as there is room for it in two rows, no higher than `high`; else the paper goes into one pile, and then the phones into one. */
function lay(of: readonly ((apart: boolean) => readonly Unit[])[], w: number, high: number, dot: number, size: number): readonly (readonly Unit[])[] {
  for (let heaped = 0; heaped <= of.length; heaped++) {
    const units = of.flatMap((x, i) => x(i >= heaped)), rows = inRows(units, w, dot, size);
    if (heaped === of.length || (rows.length <= 2 && units.length <= EACH && rows.reduce((n, r) => n + dot + Math.max(...r.map((u) => highOf(u, dot, size))), 0) <= high)) return rows;
  }
  return [];
}

/** While a turn plays what is put down is not there before it has flown there (page.tsx). */
const RINGS = "@keyframes lands { from, to { opacity: 0 } } [data-lands] { animation: lands .3s } @keyframes rings { 0%, 88% { transform: none } 89.5%, 92.5%, 95.5% { transform: rotate(-7deg) } 91%, 94%, 97% { transform: rotate(7deg) } 98.5%, 100% { transform: none } } @media (prefers-reduced-motion: no-preference) { [data-rings] { animation: rings 5.2s steps(1) infinite; transform-origin: 50% 100% } [data-lies]:hover [data-rings] { animation: none } }";
/** The cord of the phones, from whoever puts them down to the feet of whoever picks them up: they stand along it, for before they had been taken for those of whoever sits on the other side of them (three readers who did not know the game, 30 December 2026). And what a letter goes along. */
const CORD = { call: "#cc4433", email: "#f4f0e6" } as const;

export function Floor(props: Asks) {
  // Between a step and the next, and while a card plays that has nothing to do with it, what lies there goes on lying there: it had been gone for a third of a second after each card.
  const last = useRef<Pick<Asks, "turn" | "plays">>({ turn: null, plays: null }), waits = props.turn === null && (props.plays === null || (props.plays.quiet && last.current.turn !== null)), { turn, plays } = waits ? last.current : props;
  last.current = { turn, plays };
  const { f, l, side, of, there, ink, edge } = props, { phone } = l, dot = useDot(phone ? 1 : 2), row = side === 0 ? f.crew : f.room, size = phone ? 11 : l.text.tag * 1.15, lies = turn?.lies ?? plays?.lies ?? null;
  if (lies === null) return null;
  const now = f.desk[side], heaps: readonly Heap[] = turn !== null ? heapsOf(f, side, lies, there.calls, turn.end) : now.calls === 0 ? [] : [((to) => ({ at: to, lie: now.calls, come: 0, from: [], each: lies.rings[side].find((x) => x.to === to)?.each ?? null, when: to === null ? ("never" as const) : ("today" as const) }))(plays!.next[side])];
  // The one that is being talked on stands there without its receiver.
  const ear = turn === null && plays!.ear !== null && row.some((m) => m.id === plays!.ear) ? plays!.ear : null;
  const at = (id: number | null): number | null => ((i) => (i < 0 ? null : i))(id === null ? -1 : row.findIndex((m) => m.id === id));
  const has = turn === null ? now.emails : there.emails, reads = row.flatMap((m, i) => ((x) => (x === undefined ? [] : [{ i, x: turn !== null ? x : readNow(f, m, x, now.emails) }]))(lies.reads.get(m.id)));
  // What lies in one place, phones and paper together.
  const places = [...new Set([...heaps.map((h) => at(h.at)), ...(ear === null ? [] : [at(ear)]), ...reads.map((r) => r.i), ...(side === 0 && now.emails > 0 && reads.length === 0 ? [null] : [])])].map((i) => {
    const heap = heaps.filter((h) => at(h.at) === i), read = reads.find((r) => r.i === i), where = floorAt(l, side, i, of), unread = i === null && reads.length === 0 && side === 0 && now.emails > 0;
    const rows = lay([...(read === undefined ? [] : [(apart: boolean) => papers(read.x, has, side, phone, apart)]), ...(unread ? [() => [{ id: `letters ${Math.min(piledOn(phone), now.emails)}` as Lies, n: now.emails, pale: has === 0 }]] : []), ...heap.map((h) => (apart: boolean) => phones(h, side, size, !phone, apart)), ...(ear !== null && at(ear) === i ? [() => [{ id: "offhook" as Lies }]] : [])], where.w, l.figure * UP, dot, size);
    return { i, rows, where, end: where.right - (rows[0] ?? []).reduce((n, u) => n + wideOf(u, dot, size) + dot, 0), later: heap.some((h) => h.when === "tomorrow") };
  });
  const call = heaps.find((h) => h.when === "today" && /* Whoever picks up from upstairs stands in no row yet. */ at(h.at) !== null && h.lie + h.come > 0), mail = reads.find((r) => r.x.more > 0 && has > 0);
  const says = useFirst(props.teaches && props.turn !== null, f.day, [...(call === undefined ? [] : [{ what: "calls", i: at(call.at), says: firstCall(row[at(call.at)!]!.who, call.each) }]), ...(mail === undefined ? [] : [{ what: "emails", i: mail.i, says: firstMail(row[mail.i]!.who, mail.x) }])]);
  const lines = [...heaps.flatMap((h) => h.from.map((by) => ({ from: at(by), to: at(h.at), kind: "call" as const }))), ...(turn === null ? [] : reads.flatMap(({ i, x }) => x.from.map((by) => ({ from: at(by), to: i as number | null, kind: "email" as const }))))];
  return (
    <>
      <style>{RINGS}</style>
      <svg aria-hidden="true" shapeRendering="crispEdges" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 2 }}>
        {lines.map(({ from, to, kind }) => {
          if (from === null || to === null || to <= from) return null;
          const r = cellOf(l, side, from, of), a = Math.round(r.x + r.w / 2 + l.figure * 0.09), { where } = places.find((p) => p.i === to)!, b = Math.round(where.right) + dot * (kind === "call" ? 3 : 0), y = Math.round(where.y + dot * (side === 1 ? (kind === "call" ? -1 : -3) : kind === "call" ? 4 : 6));
          return <g key={`${kind} ${from} ${to}`}><path d={`M${a} ${y}H${b}`} stroke="var(--ink)" strokeWidth={dot * 3} /><path d={`M${b + dot * 4} ${y}l${-dot * 5} ${-dot * 3}v${dot * 6}z`} fill={CORD[kind]} stroke="var(--ink)" strokeWidth={dot} /><path d={`M${a} ${y}H${b}`} stroke={CORD[kind]} strokeWidth={dot} /></g>;
        })}
      </svg>
      {places.map(({ i, rows, where, later }) => <Pile key={i === null ? "end" : (row[i]?.id ?? i)} l={l} side={side} f={f} where={where} rows={rows} dot={dot} size={size} ink={ink} edge={edge} lands={plays !== null} under={later ? "tomorrow" : null} up={side === 1 && (i === null || row[i]?.id === f.aim[0])} />)}
      {says !== null && <First l={l} right={floorAt(l, 0, says.i, of).right} says={says.says} />}
    </>
  );
}

type Said = { readonly what: string; readonly i: number | null; readonly says: string };
/** The first of them that this player has never been told: it stands until the day is over, and is not said again; one thing a day. */
function useFirst(on: boolean, day: number, all: readonly Said[]): Said | null {
  const [said, say] = useState<{ readonly what: string; readonly day: number } | null>(null), next = said === null || said.day !== day ? all.find((x) => !isTaught(x.what)) : undefined;
  useEffect(() => {
    if (!on || next === undefined) return;
    taught(next.what);
    say({ what: next.what, day });
  }, [on, next?.what, day]);
  return on && said?.day === day ? (all.find((x) => x.what === said.what) ?? null) : null;
}

/** It stands under the thing it is about, between the seats and the cards, and begins on the page however far left that is: on a phone it had lost its first letter (31 December 2026). */
const First = ({ l, right, says }: { readonly l: Lay; readonly right: number; readonly says: string }) => (
  <span style={{ position: "absolute", left: 4, width: 2 * /* Clear of the seats that are free, which stand at the other end of it. */ Math.max(l.phone ? 146 : 276, Math.min(right - (l.phone ? 44 : 64), l.his.w * (l.phone ? 0.8 : 0.68) - 4)), top: l.his.y + l.his.h - (l.phone ? 13 : -3), display: "flex", zIndex: 8, pointerEvents: "none" }}>
    <span data-first="" data-words="story" style={{ flex: "none", margin: "0 auto", whiteSpace: "nowrap", fontSize: l.phone ? 11 : 16, lineHeight: 1.15, background: "var(--paper)", color: "var(--ink)", borderRadius: 5, padding: l.phone ? "0 6px" : "3px 10px" }}>{says}</span>
  </span>
);

const HOW_MANY = { lineHeight: 1, color: "var(--paper)", whiteSpace: "nowrap" } as const;
function Pile({ f, l, side, where, rows, dot, size, ink, edge, lands, under, up }: { readonly f: Fight; readonly l: Lay; readonly side: Side; readonly where: ReturnType<typeof floorAt>; readonly rows: readonly (readonly Unit[])[]; readonly dot: number; readonly size: number; readonly ink: string; readonly edge: string; readonly lands: boolean; readonly under: string | null; /** Over "goes first", which stands on that floor. */ readonly up: boolean }) {
  const table = tableOf(f, side), tipOf = (k: "call" | "email"): TipWords => table.find((x) => x.k === k)?.tip ?? { title: k === "call" ? "Calls" : "Emails", line: "" };
  const tips = { call: useTip(tipOf("call"), { page: "t:call" }), email: useTip(tipOf("email"), { page: "t:email" }) } as const;
  return (
    <span data-lies="" style={{ position: "absolute", left: 0, top: 0, width: 0, transform: `translate(${where.right}px, ${where.y + (side === 1 ? 0 : dot * 2) - (up ? (l.phone ? 15 : 28) : 0)}px)`, transition: "transform .34s cubic-bezier(.3,.8,.3,1)", zIndex: 4, pointerEvents: "none" }}>
      <span style={{ position: "absolute", right: 0, bottom: 0, display: "flex", flexDirection: "column-reverse", alignItems: "flex-end", gap: dot }}>
        {rows.map((units, y) => (
          <span key={y} style={{ display: "flex", alignItems: "flex-end", gap: dot, position: "relative", zIndex: 3 - y }}>
            {units.map((u, i) => (
              <span key={/* Counted from his feet, so that what is put down comes on the far side of what lies there, and nothing that lies there moves. */ units.length - i} {...tips[isPaper(u) ? "email" : "call"]} {...(lands ? { "data-lands": "" } : {})} style={{ display: "inline-flex", flexDirection: "column", alignItems: "flex-start", pointerEvents: "auto" }}>
                {u.says != null && <b className="display" style={{ minWidth: onFloor(u.id).w * dot, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: size, lineHeight: 1, color: ink, textShadow: edge, whiteSpace: "nowrap" }}>{u.says}</b>}
                {u.n !== undefined && isPaper(u) && <b className="display" style={{ ...HOW_MANY, minWidth: onFloor(u.id).w * dot, textAlign: "center", fontSize: size, textShadow: edge }}>×{count(u.n)}{u.more !== undefined && <span style={{ opacity: 0.75 }}>+{count(u.more)}</span>}</b>}
                <span style={{ display: "inline-flex", alignItems: "flex-end" }}>
                  <span {...(u.rings === true ? { "data-rings": "" } : {})} style={{ display: "block", opacity: u.pale === true ? 0.42 : 1, animationDelay: `${-(i + y * 3) * 0.7}s` }}><OnFloor id={u.id} dot={dot} /></span>
                  {u.n !== undefined && !isPaper(u) && <b className="display" style={{ ...HOW_MANY, fontSize: size, textShadow: edge, marginLeft: dot }}>×{count(u.n)}</b>}
                </span>
              </span>
            ))}
          </span>
        ))}
        {under !== null && <span style={{ position: "relative", zIndex: 4, fontSize: Math.max(10, size * 0.85), lineHeight: 1.1, background: "var(--paper)", color: "var(--ink)", borderRadius: 3, padding: "0 4px", fontWeight: 700 }}>{under}</span>}
      </span>
    </span>
  );
}
