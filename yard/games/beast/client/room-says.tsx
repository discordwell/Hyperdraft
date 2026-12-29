// What is said in a room (content/room-lines.ts), out of who says it: his beside his mouth, Ruth's under his with her name,
// over her where she stands behind him, a thing's over its head, and the loudspeakers' at the picture's top. An
// exchange runs on the page's own clock beside his cards, which never wait for it, once on a device. What is said as the
// last door shuts holds the replay there (`wonTalk`): a press goes on to the next line, and after the last to what it pays.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { NAME_DARK, ROOM_LINES } from "../content/room-lines.ts";
import type { Moment, RoomLine, Voice } from "../content/room-lines.ts";
import { actThreeThingId } from "../content/act3/things.ts";
import { isRisen, ruthHeld } from "./acts.ts";
import { run } from "./door.tsx";
import { gateNow, speakerName } from "./dress.tsx";
import { BREATHS, readsIn } from "./script-lines.ts";
import type { ScriptRoom } from "./script-stage.tsx";
import { Bubble, scriptSpots } from "./script-stage.tsx";
import { HERO, thingFigure } from "./shape.tsx";
import type { BeastObs, Model } from "./shape.tsx";
import { filmedIn, nameBox } from "./name-sign.tsx";
import { ruthIsThere, ruthStand } from "./ruth-there.ts";
import { says } from "./skin/saying.ts";
import { INTENT_REACH, INTENT_ROOM, cageOf, cagedOf, encounterOf, pageObs, signNow, standing } from "./table.tsx";

/** An exchange of a room by its name on the device, with its lines. */
export type Talk = { readonly id: string; readonly moment: Moment; readonly lines: readonly RoomLine[] };

const PREFIX = "beast_";
const DOORMAN = actThreeThingId("gate_one") as string;
/** Whether a thing of the room is who says a line; the Doorman is himself in his second form too. */
const isBy = (thing: string, enemy: string): boolean => thing === enemy || (thing === DOORMAN && isRisen(enemy));
const nameOf = (v: Voice): string => (typeof v === "string" ? v : "loud" in v ? v.loud : v.thing);
const sameVoice = (a: Voice, b: Voice): boolean => nameOf(a) === nameOf(b);

/** A room's exchange at a moment, or null where there is none, or where Ruth has a line in it and is held. */
export function talkOf(o: BeastObs | null, moment: Moment): Talk | null {
  if (o?.screen.view !== "encounter") return null;
  const key = (o.screen.case.id as string).slice(PREFIX.length), lines = ROOM_LINES[key]?.[moment];
  if (lines === undefined || (ruthHeld(o) && lines.some((l) => l.by === "keeper"))) return null;
  return { id: `room/${key}/${moment}`, moment, lines };
}

const DARK: Talk = { id: "room/any/dark", moment: "dark", lines: NAME_DARK };

/** What a page that says them has heard on this device; null while none is on (a run played with no page waits for nothing). */
let heard: ReadonlySet<string> | null = null;

/** How long a line stands before the next is said, in ms: beside his cards long enough to be read with them, and as short as it reads where the replay waits. */
const standsFor = (text: string, waits: boolean): number => (waits ? readsIn(text) : 750 + 40 * text.length);

/** When each line is said and when the talk is over, in ms from its first at Normal; `waits`: the replay waits for it. */
export function talkAt(lines: readonly RoomLine[], waits: boolean): { readonly at: readonly number[]; readonly over: number } {
  const at: number[] = [];
  let t = 0;
  lines.forEach((l, i) => {
    const before = lines[i - 1];
    t += before === undefined ? 0 : standsFor(before.text, waits) + (sameVoice(before.by, l.by) ? BREATHS.adds : BREATHS.answer);
    at.push(t);
  });
  return { at, over: t + standsFor(lines.at(-1)!.text, waits) + STAYS };
}
/** How long the last line stays once it is read. */
const STAYS = 900;

/** How long the replay waits for what is said as the last door shuts, in ms at Normal; 0 for nothing. */
export function wonTalk(before: BeastObs | null): number {
  const talk = talkOf(before, "won");
  return talk === null || heard === null || heard.has(talk.id) ? 0 : talkAt(talk.lines, true).over;
}

/** The exchanges whose moment is now, in order: none while a step is told, but for the doors that shut on the Doorman and on the last of a room. */
export function talksNow(m: Pick<Model, "obs" | "shown" | "view" | "told">): readonly Talk[] {
  const o = pageObs(m);
  if (o?.screen.view !== "encounter") return [];
  const of = (moment: Moment): readonly Talk[] => ((t) => (t === null ? [] : [t]))(talkOf(o, moment));
  if (m.told?.won === true) return of("won");
  const gate = gateNow(o);
  // The Doorman stands shut in for a moment, and lets himself out in the same step.
  if (gate?.stage === "one" && m.told?.gate === undefined && cagedOf(m).some((c) => c.enemy === DOORMAN)) return of("shut");
  if (m.shown !== m.obs) return [];
  const there = standing(m).map((e) => e.enemy as string);
  const comes = of("comes").filter((t) => ((by) => typeof by === "object" && "thing" in by && there.includes(by.thing))(t.lines[0]!.by));
  return [
    ...(encounterOf(o)?.turn === 1 && gate?.stage !== "two" ? of("in") : []),
    ...comes,
    ...(cageOf(o)?.air?.off === true ? [DARK] : []),
    ...(gate?.stage === "two" ? of("changed") : []),
    ...(gate?.stage === "two" && there.some((e) => !isBy(DOORMAN, e)) ? of("helped") : []),
  ];
}

type Said = { readonly line: RoomLine; readonly since: number };

/** The lines that stand at `ms`: of each voice its last. */
export function standAt(lines: readonly RoomLine[], waits: boolean, ms: number): readonly Said[] {
  const { at, over } = talkAt(lines, waits);
  if (ms >= over) return [];
  const said = lines.flatMap((line, i) => (ms >= at[i]! ? [{ line, since: ms - at[i]! }] : []));
  return said.filter((x, i) => !said.slice(i + 1).some((y) => sameVoice(x.line.by, y.line.by)));
}

const under = (a: Rect, b: Rect): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
const clamp = (x: number, from: number, to: number): number => Math.max(from, Math.min(Math.max(from, to), x));

export type SpotOf = { readonly x: number; readonly y: number; readonly w: number; readonly from: "left" | "right" | "below"; readonly tail: number };
/** Where a thing's line stands: over what is over its head, else beside its head, wherever it covers the least that counts, inside `room`. */
export function thingSpot(i: { readonly head: { readonly x: number; readonly y: number }; readonly half: number; readonly over: number; readonly size: { readonly w: number; readonly h: number }; readonly room: Rect; /** A boss's name over the door, which it never lies on. */ readonly name: Rect | null; readonly clear: readonly Rect[]; /** The others who stand there: covered where nothing else is free. */ readonly bodies: readonly Rect[] }): SpotOf {
  const { head, size: { w, h }, room } = i, gap = 12;
  const inside = (x: number, y: number): { readonly x: number; readonly y: number } => ({ x: clamp(x, room.x + 4, room.x + room.w - w - 4), y: clamp(y, room.y + 4, room.y + room.h - h) });
  const places = [
    { from: "below" as const, ...inside(head.x - w / 2, i.over - h - gap) },
    ...[0, h + gap, 2 * (h + gap)].flatMap((down) => [
      { from: "left" as const, ...inside(head.x + i.half + gap, head.y + down) },
      { from: "right" as const, ...inside(head.x - i.half - w - gap, head.y + down) },
    ]),
  ];
  const own: Rect = { x: head.x - i.half, y: i.over, w: 2 * i.half, h: room.h };
  const covers = (p: { readonly x: number; readonly y: number }): number => (i.name === null ? 0 : 1000 * under({ ...p, w, h }, i.name)) + [...i.clear, own].reduce((a, c) => a + under({ ...p, w, h }, c), 0) + 0.2 * i.bodies.reduce((a, c) => a + under({ ...p, w, h }, c), 0);
  const best = places.reduce((a, b) => (covers(b) < covers(a) ? b : a));
  return { x: best.x, y: best.y, w, from: best.from, tail: clamp(best.x + w - head.x - 6, 14, w - 26) };
}

/** A line's width and height at its letters' size, no wider than `most`. */
function sizeOf(text: string, px: number, most: number): { readonly w: number; readonly h: number } {
  const all = text.length * px * 0.53, w = Math.round(Math.min(most, all + px * 1.8));
  return { w, h: Math.round((Math.ceil(all / (w - px * 1.5)) * 1.22 + 0.6) * px) + 4 };
}

/** What is said in a fight's room now, over its stage. */
export function RoomSays(props: ScriptRoom & { readonly m: Model }): ReactNode {
  const { m } = props;
  const store = useStore();
  const known = m.history?.scenes;
  const next = talksNow(m).find((t) => known?.includes(t.id) !== true) ?? null;
  const [on, setOn] = useState<Talk | null>(null);
  useLayoutEffect(() => {
    heard = new Set(known ?? []);
    return () => void (heard = null);
  }, [known]);
  // A door's comes at once; any other waits until the one before it is over.
  const begins = next !== null && next.id !== on?.id && (on === null || next.moment === "won" || next.moment === "shut") ? next : null;
  useLayoutEffect(() => {
    if (begins === null) return;
    setOn(begins);
    store.send({ kind: "local", msg: { t: "said", id: begins.id } });
  }, [begins?.id]);
  return on === null ? null : <TalkOver key={on.id} talk={on} room={props} onOver={() => setOn((x) => (x === on ? null : x))} />;
}

function TalkOver(props: { readonly talk: Talk; readonly room: ScriptRoom & { readonly m: Model }; readonly onOver: () => void }) {
  const store = useStore();
  const rate = speedFactor[useSnap().shell.settings.speed] || 1;
  const { talk } = props, holds = talk.moment === "won";
  const [ms, setMs] = useState(0);
  const jump = useRef(0), now = useRef(props.onOver);
  now.current = props.onOver;
  const { at, over } = useMemo(() => talkAt(talk.lines, holds), [talk]);
  useLayoutEffect(() => {
    let was = -1;
    const stop = run(store.clock, (real) => {
      const t = real / rate + jump.current;
      talk.lines.forEach((l, i) => {
        if (was < at[i]! && at[i]! <= t && (l.by === "player" || l.by === "keeper")) store.send({ kind: "local", msg: { t: "heard", what: l.by === "player" ? "his" : "hers" } });
      });
      const i = at.filter((x) => x <= t).length - 1, line = talk.lines[i];
      says(line === undefined || t >= at[i]! + 24 * line.text.length ? null : line.by === "player" ? "him" : line.by === "keeper" ? "her" : null);
      was = t;
      setMs(t);
      if (t < over) return true;
      if (holds) store.send({ kind: "skip" });
      now.current();
      return false;
    });
    return () => {
      says(null);
      stop();
    };
  }, [store]);
  // A press goes on to the next line, and from the last one it is over.
  const press = (): void => void (jump.current += Math.max(0, (at.find((x) => x > ms) ?? over) - ms));
  return (
    <div data-region="room-says" data-talk={talk.id} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-live)" }}>
      {holds && <div onPointerDown={press} style={{ position: "absolute", inset: 0, pointerEvents: "auto" }} />}
      <TalkAt lines={standAt(talk.lines, holds, ms)} room={props.room} onPress={press} />
    </div>
  );
}

/** Lines where they stand: his and hers one under the other from his mouth on, each thing's over it, the loudspeakers' at the top. */
export function TalkAt(props: { readonly lines: readonly Said[]; readonly room: ScriptRoom & { readonly m: Model }; readonly onPress: () => void }) {
  const { l, room, counts, phone = false, m } = props.room;
  const him = l.stands.get(HERO);
  if (him === undefined) return null;
  const spots = scriptSpots({ him, her: null, room, clear: [], phone }), { px } = spots;
  const pair = props.lines.filter((x) => x.line.by === "player" || x.line.by === "keeper");
  const loose = standing(m), there = [...loose, ...cagedOf(m)], her = ruthIsThere(pageObs(m)) ? ruthStand(him) : null;
  // They end short of whoever is loose, and of what is over its head, and where Ruth stands beside him over hers.
  // Regression (looked at 2026-12-25): on a phone her own line lay over her face, and over the Doorman's.
  const short = loose.flatMap((e) => ((s) => (s === undefined ? [] : [Math.min(s.intent.x - INTENT_REACH / 2, s.feet.x - 0.24 * s.height) - spots.him.x - 16]))(l.stands.get(thingFigure(e.uid as unknown as number))));
  const least = 12 * px, columnOf = (w: number): Rect => {
    const tall = pair.reduce((a, x) => a + sizeOf(x.line.text, px, w).h + 10, 0);
    return { ...spots.him, w, y: her === null ? spots.him.y : Math.max(room.y + 4, Math.min(spots.him.y, her.feet.y - her.height - tall)), h: tall };
  };
  // Nor on a boss's name over the door (2026-12-28): short of it, and where there is no room for them there, under it.
  const kase = encounterOf(pageObs(m))?.case.id as string | undefined, hung = kase === undefined ? null : signNow(m, kase), at = hung === null ? null : nameBox(hung, { l, kase: kase!, filmed: filmedIn(m) }), name: Rect | null = at === null ? null : { x: at.x - 6, y: at.y - 6, w: at.w + 12, h: at.h + 12 };
  const first = columnOf(Math.max(least, Math.min(spots.him.w, ...short))), lies = (c: Rect): boolean => name !== null && under(c, name) > 0;
  const beside = lies(first) ? columnOf(Math.max(least, Math.min(first.w, name!.x - first.x))) : first;
  const column = lies(beside) ? { ...beside, y: name!.y + name!.h } : beside;
  const bubble = (x: Said, from: SpotOf["from"] | "over" | "none", more: { readonly tail?: number; readonly name?: string } = {}): ReactNode => (
    <Bubble key={x.line.text} line={{ by: typeof x.line.by === "string" ? x.line.by : "thing", text: x.line.text }} since={x.since} px={px} from={from} {...more} onPress={props.onPress} />
  );
  return (
    <>
      <div className="col" style={{ position: "absolute", left: column.x, top: column.y, width: column.w, alignItems: "flex-start", gap: phone ? 4 : 8 }}>
        {pair.map((x, i) => (x.line.by === "player" ? bubble(x, "left") : bubble(x, her !== null && i === pair.length - 1 ? "over" : "none", { name: speakerName("keeper"), tail: her === null ? 0 : Math.max(10, her.feet.x - spots.him.x - 5) })))}
      </div>
      {props.lines.flatMap((x) => {
        const { by } = x.line;
        if (typeof by === "string") return [];
        const size = sizeOf(x.line.text, px, phone ? 240 : 400);
        if ("loud" in by) {
          const w = Math.min(room.w * 0.62, phone ? 440 : 780);
          return [<div key={x.line.text} style={{ position: "absolute", left: room.x + (room.w - w) / 2, top: room.y + (phone ? 2 : 10), width: w, display: "flex", justifyContent: "center" }}>{bubble(x, "none", { name: by.loud })}</div>];
        }
        const who = there.filter((e) => isBy(by.thing, e.enemy as string)).flatMap((e) => l.stands.get(thingFigure(e.uid as unknown as number)) ?? []);
        return (by.all === true ? who : m.told?.won === true ? who.slice(-1) : who.slice(0, 1)).map((s, i) => {
          // Shut in, over its cell and the price on it; else over its intent.
          const head = s.feet.y - s.height, cell = m.told?.won === true ? counts.find((c) => c.x <= s.feet.x && s.feet.x <= c.x + c.w && c.y < head && c.y + c.h > head) : undefined;
          const over = m.told?.won === true ? (cell?.y ?? head) - (phone ? 6 : 14) : Math.min(head, s.intent.y - INTENT_ROOM);
          const bodyOf = (at: typeof s): Rect => ({ x: at.feet.x - 0.24 * at.height, y: at.feet.y - at.height, w: 0.48 * at.height, h: at.height }), bodies = [...l.stands.values()].filter((at) => at !== s && at !== him).map(bodyOf);
          // Nor on him, where what he has lost stands. Regression (filmed, 2026-12-28): what a gorilla had said lay on his chest under the -4 as it walked into the cage.
          const signs = there.flatMap((e) => ((at) => (at === undefined || at === s ? [] : [{ x: at.intent.x - INTENT_REACH / 2, y: at.intent.y - INTENT_ROOM, w: INTENT_REACH, h: INTENT_ROOM }]))(l.stands.get(thingFigure(e.uid as unknown as number))));
          const spot = thingSpot({ head: { x: s.feet.x, y: head }, half: s.height * 0.24, over, size, room, name, clear: [column, ...signs, ...counts, ...(s === him ? [] : [bodyOf(him)])], bodies });
          const style: CSSProperties = { position: "absolute", left: spot.x, top: spot.y, width: spot.w, display: "flex", justifyContent: "center" };
          return <div key={`${x.line.text}${i}`} style={style}>{bubble(x, spot.from, { tail: spot.tail })}</div>;
        });
      })}
    </>
  );
}
