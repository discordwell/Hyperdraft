// The act's map on a phone, drawn across (the YARD kit, delve stage 2, 2026-12-19; coordinator's choice d): the shell's
// RunMap draws an act up or down, and seven rows of stops a finger's size do not stand down a phone held landscape. The
// act's first row stands at the left, by the house, its last at the right; the stops of a row spread down its column.
// Each open stop is the same control the desk's map draws (`stop-<id>`, its data-stop marks), so a press, a test and the
// harness read it alike; a stop not open is a picture whose tap says what it is, and its words mark it. The map over a page on a
// desk is this one too: nothing on it is taken, so a press marks a stop ahead, as on the map's own page.

import type { CSSProperties } from "react";
import type { ActionKey, Rect } from "../../../../packages/shell/src/game.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { ActionButton, UiButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { StopHead, StopReach, mapLayout, marking, useCourse, type StopWho } from "../../../../packages/shell/src/ui/RunMap.tsx";
import { usePointedStop, waysBy } from "../../../../packages/shell/src/ui/map-ways.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import type { AtBoss, AtNext, WalkEvent } from "../shape.tsx";
import { metalInk } from "../bar.tsx";
import { mapWho, whoSaid } from "../heads.tsx";
import { WaitMark, WaitMarks } from "../waits.tsx";
import { Arrives, StandsIn } from "../walk.tsx";
import { PayMark, mapGlyphs, markH, paysAhead, stopPays, useWayPage, wayWords } from "../grid.tsx";
import type { Rock } from "../hillmap.tsx";
import { FLAG_SAYS, HereSpot, HillFlags, HillWays, outOf, reachOf, roomStates, signLook, useHillCell } from "../hillmap.tsx";
import type { RoomState } from "../skin/hillmap.ts";
import { phoneMapGeometry } from "./pages.tsx";
import { enamel } from "../enamel.ts";

type Stop = MapFacts["stops"][number];

/** How tall he who waits with the boss stands, under the boss's sign. */
const WAIT_H = 30;

/** Each stop's centre on the map across, and the stop's size (pages.tsx `phoneMapGeometry`). */
export function acrossCentres(map: MapFacts, box: Rect): { readonly stop: number; readonly under: boolean; readonly at: ReadonlyMap<string, { readonly x: number; readonly y: number }> } {
  const lay = mapLayout(map);
  const rows = Math.max(0, ...[...lay.values()].map((p) => p.row)) + 1;
  const byRow = new Map<number, string[]>();
  for (const s of map.stops) {
    const p = lay.get(s.id);
    if (p === undefined) continue;
    byRow.set(p.row, [...(byRow.get(p.row) ?? []), s.id]);
  }
  for (const ids of byRow.values()) ids.sort((a, b) => (lay.get(a)?.x ?? 0) - (lay.get(b)?.x ?? 0));
  const widest = Math.max(1, ...[...byRow.values()].map((x) => x.length));
  const g = phoneMapGeometry(rows, widest, box);
  const at = new Map<string, { readonly x: number; readonly y: number }>();
  for (const [row, ids] of byRow) ids.forEach((id, i) => at.set(id, g.at(row, i, ids.length)));
  return { stop: g.stop, under: g.under, at };
}

function StopMark(props: { readonly s: Stop; readonly state: RoomState; readonly word: string; readonly who: StopWho | undefined; readonly says: string | undefined; readonly k: ActionKey | undefined; readonly c: { readonly x: number; readonly y: number }; readonly size: number; readonly here: boolean; readonly fought: boolean; readonly reach: Rect | undefined; readonly badge: boolean; readonly cell: number; readonly out: boolean; readonly planned: boolean; readonly plan: (id: string) => void; readonly desk: boolean }) {
  const { s } = props;
  // The ore a plain fight ahead pays, in its metal's ink.
  const pay = !props.badge || s.been !== undefined ? undefined : stopPays(s).map((p) => ({ glyph: "ore" as const, ink: p.metal === undefined ? undefined : metalInk(p.metal) }))[0];
  const words = wayWords(s, props.word, props.says, props.fought);
  const open = props.k !== undefined, ahead = props.state === "next" || props.state === "ahead", presses = ahead && !open && props.desk;
  // Where a press takes her there, or a finger's tap says what the stop is, its words mark it, and a right click does.
  const { press, right } = FLAG_SAYS, marks = marking(props.planned, ahead && !presses ? () => props.plan(s.id) : null, right, press);
  const line = [words.line, presses ? (props.planned ? press.marked : press.mark) : marks.line].filter((x) => x !== "").join(" ");
  const tip = marks.on(useTip({ title: words.title, line, ...marks.words }, { page: useWayPage(s, props.word, props.who), ...(open || presses ? {} : { acts: false, focusable: false }) }));
  const attrs: Record<string, string> = { "data-stop": s.id, "data-stop-kind": s.kind, "data-stop-been": s.been ?? (props.state === "next" ? "next" : "ahead"), ...(props.here ? { "aria-current": "location" } : {}) };
  const look: CSSProperties = {
    position: "absolute",
    left: props.c.x - props.size / 2,
    top: props.c.y - props.size / 2,
    width: props.size,
    height: props.size,
    minWidth: 0,
    minHeight: 0,
    padding: 0,
    display: "grid",
    placeItems: "center",
    boxSizing: "border-box",
    color: props.state === "next" ? "var(--on-hot)" : "var(--paper)",
    ...signLook(props.state, props.size, props.cell, props.out),
  };
  const kind = mapGlyphs()[s.kind] ?? "fight";
  // Who waits in a hard room has no room beside its sign here, so the sign is his head; the boss stands in his hall, over his.
  const glyph = props.who === undefined || s.kind === LAST_STOP ? <Glyph name={kind} size={Math.round(props.size * 0.62)} title={props.who === undefined ? props.word : `${props.who.name}, ${props.word}`} /> : <StopHead who={props.who} glyph={kind} label={`${props.who.name}, ${props.word}`} size={props.size - 6} />;
  const badge = pay !== undefined ? (
    <span aria-hidden="true" data-pays-of={s.id} style={{ ...(pay.ink === undefined ? {} : ({ "--ore-fill": pay.ink, "--ore-vein": "var(--game-ink-paper)" } as CSSProperties)), position: "absolute", right: -4, top: -4, width: 18, height: 18, display: "grid", placeItems: "center", boxSizing: "border-box", ...enamel("iron") }}>
      <Glyph name={pay.glyph} size={12} />
    </span>
  ) : null;
  const reach = <StopReach of={props.reach} x={props.c.x - props.size / 2} y={props.c.y - props.size / 2} />;
  if (open)
    return (
      <ActionButton actionKey={props.k!} tip={tip} control={`stop-${s.id}`} attrs={attrs} style={look}>
        {glyph}
        {badge}
        {reach}
      </ActionButton>
    );
  if (presses)
    return (
      <UiButton onClick={() => props.plan(s.id)} selected={props.planned} label={`${words.title}. ${words.line}`} control={`plot-${s.id}`} tip={tip} attrs={attrs} style={look}>
        {glyph}
        {badge}
        {reach}
      </UiButton>
    );
  return (
    <span {...tip} {...attrs} role="img" aria-label={`${words.title}. ${words.line}`} style={look}>
      {glyph}
      {badge}
      {reach}
    </span>
  );
}

/**
 * The act's map across, over the rock its picture has cut open (hillmap.tsx), its signs where that has its places (page
 * coordinates). There is no key to the kinds: a tap on a sign, or a hold on one that a tap takes, says what it is and marks it
 * from there, and the rock shows the ways by it. `open`: the stops she can take from here, none on a map that is only looked at; `tags`: what a
 * stop pays stands under its sign with its number, as on the desk, where there is room for it.
 */
export function PhoneMap(props: { readonly rock: Rock; readonly open: Readonly<Record<string, ActionKey>>; readonly tags?: boolean; readonly hero: string; readonly atBoss?: AtBoss | undefined; readonly atNext?: AtNext | undefined; /** The stop whose fight is not won (hillmap.tsx `foughtAt`). */ readonly fought?: string | undefined; readonly walk?: WalkEvent | null }) {
  const { map, open: lit, places, heads, room, form } = props.rock, { signs, rooms, size, beside } = places, cell = useHillCell(room.h, form);
  const [over, points] = usePointedStop(), by = over === null ? null : waysBy(map, over), [course, plan] = useCourse(map);
  const goes = props.walk == null ? undefined : signs.get(props.walk.to);
  const who = mapWho(heads), states = roomStates(map, lit), here = map.at === null ? undefined : rooms.get(map.at), reach = reachOf(map, lit, heads, places);
  return (
    <div data-region="act-map" data-map-across="" {...points} style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, color: "var(--paper)" }}>
      <HillWays rock={props.rock} cell={cell} by={by} course={course} />
      {map.stops.map((s) => {
        const at = signs.get(s.id);
        if (at === undefined) return null;
        return <StopMark key={s.id} s={s} state={states.get(s.id)!} word={map.kinds[s.kind] ?? s.kind} who={who[s.id]} says={whoSaid(heads?.[s.id])} k={props.open[s.id]} c={at} size={size} here={map.at === s.id} fought={props.fought === s.id} reach={reach(s)} badge={props.tags !== true} cell={cell} out={outOf(map, by, s.id)} planned={course.includes(s.id)} plan={plan} desk={form === "desk"} />;
      })}
      <HillFlags rock={props.rock} cell={cell} course={course} />
      {props.tags === true && paysAhead(map).map((s) => {
        const at = signs.get(s.id);
        return at === undefined ? null : <PayMark key={s.id} stop={s} word={map.kinds[s.kind] ?? s.kind} who={whoSaid(heads?.[s.id])} waits={who[s.id]} x={at.x} y={at.y} size={size} high={markH(size)} faint={states.get(s.id) === "passed" || outOf(map, by, s.id)} />;
      })}
      {here !== undefined && <HereSpot hero={props.hero} room={here} />}
      {here !== undefined && <StandsIn at={here} />}
      {goes !== undefined && <Arrives at={goes} size={size} />}
      {props.atBoss !== undefined && <WaitMark comes at={props.atBoss} h={WAIT_H} beside style={{ position: "absolute", left: beside.x + beside.w / 2, top: beside.y, transform: "translateX(-50%)" }} />}
      {props.atNext?.boss !== undefined && <WaitMarks comes who={props.atNext.boss} h={WAIT_H} beside style={{ position: "absolute", left: beside.x + beside.w / 2, top: beside.y + (props.atBoss === undefined ? 0 : WAIT_H + 6), transform: "translateX(-50%)" }} />}
      {props.atNext?.stops.map((id) => {
        const at = signs.get(id);
        if (at === undefined) return null;
        // Under the sign, no taller than the rock down to the next one: over the act's first row stands the place's name.
        const from = at.y + size / 2, to = Math.min(places.foot + 6, ...[...signs.values()].filter((p) => p.x === at.x && p.y > at.y).map((p) => p.y - size / 2));
        return <WaitMarks comes key={id} who={props.atNext!.who} h={Math.min(WAIT_H, Math.round(to - from))} beside style={{ position: "absolute", left: at.x, top: from, transform: "translateX(-50%)" }} />;
      })}
    </div>
  );
}
