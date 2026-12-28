// The last room's script on the stage (content/act3/script.ts; its moments: script-lines.ts): what he says comes out of
// him, what Ruth says out of her at the laptop, and what the machine says is typed on the machine, whose window comes up
// out of the lid and goes back into it. A turn's lines run on the page's own clock beside his cards, which never wait for
// them; the two scenes hold the replay (`scriptBeats`), and a press goes on from each.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Beat, Rect } from "../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { SCRIPT_SOUND } from "../audio/cues.ts";
import { paintingOf } from "./art.tsx";
import { run } from "./door.tsx";
import type { Timed } from "./script-lines.ts";
import { CLOSE, CLOSES_ON, NOTHING, TERMINAL, closePart, heldAt, lettersAt, linesAt, sayingAt, sceneAt, sceneHold, timed, turnHold, verbOf } from "./script-lines.ts";
import { AT_LAPTOP, heldNow, scriptNow } from "./script-shots.ts";
import type { Cut, ScriptNow } from "./script-shots.ts";
import { foeId } from "../content/act3/index.ts";
import { FIGHT_TURNS, PREPARES, UNLOCKED_SAYS, terminalLine } from "../content/act3/script.ts";
import { CAGE } from "../mechanics/types.ts";
import type { GateStage } from "../mechanics/types.ts";
import { SPEAKS, SWINGS } from "./unlocks.ts";
import { showOnLid, typeOnLid } from "./skin/lid.ts";
import { pressEnter, says } from "./skin/saying.ts";
import type { Model, ScriptHeard } from "./shape.tsx";
import { HERO, thingFigure } from "./shape.tsx";
import type { FightLayout, Stand } from "./table.tsx";
import { INTENT_REACH, INTENT_ROOM } from "./table.tsx";

/** What stands over the stage, while the camera is cut to a part of it: the lines alone are seen there (`ScriptStage`). */
export const inCut = (cut: Cut | null): CSSProperties => (cut === null ? {} : { visibility: "hidden" });

/** The beats of the script's `line`-th line of `turn`: a scene's hold the replay until it is read, the machine's on a fight turn and hers as she sits down until its window is shut, the close's until all of it is over, and a press ends each; any other runs beside what follows. `still`: nothing moves. */
export function scriptBeats(turn: number, line: number, still = false): readonly Beat[] {
  // A line that holds nothing still comes after what holds before it: with no beat at all it would be told as that begins.
  if (line >= heldAt(turn)) {
    const ms = turnHold(turn, line, still);
    return [ms === 0 ? { beat: "hold", ms } : { beat: "hold", ms, press: "over" }];
  }
  // One cue's holds run together and the longest counts: at Normal the first, and at Fast, which halves it, the second.
  if (turn === CLOSES_ON) return [{ beat: "hold", ms: CLOSE.down + NOTHING, press: "ends" }, { beat: "hold", ms: CLOSE.down * speedFactor.fast + NOTHING, press: "ends", real: true }];
  return [{ beat: "sound", sound: SCRIPT_SOUND[sceneAt(turn)[line]!.by === "player" ? "his" : "hers"] }, { beat: "hold", ms: sceneHold(turn, line), press: "ends" }];
}

/** Where the lines stand: his beside his mouth, hers over her, the machine's window over the monitor it comes out of; `px`: their letters, and `typed` the machine's. */
export type ScriptSpots = { readonly him: { readonly x: number; readonly y: number; readonly w: number }; readonly her: { readonly right: number; readonly bottom: number; readonly w: number; readonly tail: number }; readonly machine: Rect; readonly lid: Rect; readonly px: number; readonly typed: number };

/** The longest thing the machine says, under the row of its verb. */
const LONGEST = Math.max(...FIGHT_TURNS.map((t) => terminalLine(t).length - verbOf({ by: "terminal", text: terminalLine(t) }).length));
/** How wide a letter of the machine's is at the most, on the average of a line, in em (0.47 as drawn), and what of the window's width and height is not lines (`Window`), in em. */
const LETTER = 0.5, BESIDE = 1.6, AROUND = 2;
/** How tall the machine's window is at a width: as its longest lines need it, so that it covers no more than that. */
const windowTall = (w: number, typed: number): number => Math.round(typed * (AROUND + 1.32 * Math.max(3, 1 + Math.ceil(LONGEST / Math.floor((w - 4 - typed * BESIDE) / (typed * LETTER)))))) + 4;

/** How much of `a` lies under `b`, in square px. */
const under = (a: Rect, b: Rect): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
/** How wide the window is tried, of its whole width; and the places it is tried at along one side, from the far end back to the near one, and where it just clears something that counts. */
const NARROWS = [1, 0.93, 0.86] as const;
const places = (from: number, to: number, just: readonly number[]): readonly number[] => [...Array.from({ length: Math.max(0, Math.ceil((from - to) / 12)) }, (_, i) => from - 12 * i), to, ...just.filter((x) => x > to && x < from)];

/**
 * Where the machine's window opens in `room`: over nothing that counts (`clear`), a little narrower where that takes it, as
 * near over its `lid` as it can, and off the `bodies` where that takes it no further. It stays where it `was` while nothing
 * that counts has come under it there. On the smallest phone no place is free, and it covers the least it can.
 * As asked, 2026-12-24: it opened at the picture's top right, under the strip's keys and over his health and the cells' prices.
 */
export function windowAt(i: { readonly w: number; readonly typed: number; readonly lid: Rect; readonly room: Rect; readonly off: number; readonly clear: readonly Rect[]; readonly bodies: readonly Rect[]; readonly was: Rect | null }): Rect {
  const { lid, room } = i;
  const covers = (r: Rect, xs: readonly Rect[]): number => xs.reduce((a, x) => a + under(r, x), 0);
  if (i.was !== null && covers(i.was, i.clear) === 0) return i.was;
  let least: { readonly at: Rect; readonly counts: number; readonly far: number } | null = null;
  for (const n of NARROWS) {
    const w = Math.round(i.w * n), h = windowTall(w, i.typed);
    for (const y of places(Math.min(lid.y - i.off, room.y + room.h) - h, room.y, i.clear.flatMap((c) => [c.y + c.h, c.y - h])))
      for (const x of places(room.x + room.w - w, room.x, i.clear.flatMap((c) => [c.x + c.w, c.x - w]))) {
        const at = { x, y, w, h }, counts = covers(at, i.clear);
        const far = Math.hypot(x + w / 2 - lid.x - lid.w / 2, y + h - lid.y) + covers(at, i.bodies) / h;
        if (least === null || counts < least.counts || (counts === least.counts && far < least.far)) least = { at, counts, far };
      }
    if (least!.counts === 0) break;
  }
  return least!.at;
}

/**
 * `him`, `her`: where they stand, her with her desk as one figure. `room`: the stage the lines may stand on, under the
 * strip at the picture's top. `clear`: what the machine's window stays off, everything that counts; `bodies`: the rest of
 * who is there; `was`: where it stood (`windowAt`).
 */
export function scriptSpots(i: { readonly him: Stand; readonly her: Stand | null; /** She is on her feet, off to the left of the computer (skin/room-acts.ts `RUTH_AT`). */ readonly stands?: boolean; readonly room: Rect; readonly clear: readonly Rect[]; readonly bodies?: readonly Rect[]; readonly was?: Rect | null; readonly phone: boolean }): ScriptSpots {
  const { him, room, phone } = i;
  const px = phone ? 13 : 22, typed = phone ? 12 : 22;
  const edge = room.x + room.w - (phone ? 8 : 20);
  const her = i.her ?? { feet: { x: edge - room.h * 0.3, y: room.y + room.h }, height: room.h * 0.5 };
  const h = her.height;
  // The tube of the monitor, and her head: at the keys, or where she stands.
  const lid: Rect = { x: her.feet.x - 0.31 * h, y: her.feet.y - 0.84 * h, w: 0.29 * h, h: 0.28 * h };
  const head = i.stands === true ? { x: her.feet.x - 0.9 * h, y: her.feet.y - 1.12 * h } : { x: her.feet.x + 0.29 * h, y: her.feet.y - 0.96 * h };
  const w = Math.min(phone ? 372 : 600, room.w * 0.46);
  const left = room.x + (phone ? 8 : 20);
  const mouth = { x: him.feet.x + him.height * 0.3, y: him.feet.y - him.height * 0.94 };
  return {
    him: { x: mouth.x, y: Math.max(room.y + 6, mouth.y), w: phone ? 230 : 420 },
    her: ((right) => ({ right, bottom: head.y - (phone ? 6 : 12), w: phone ? 250 : 420, tail: Math.max(20, right - head.x) }))(Math.min(edge, head.x + (phone ? 70 : 130))),
    machine: windowAt({ w, typed, lid, room: { ...room, x: left, w: edge - left }, off: 0.08 * h + (phone ? 4 : 10), clear: i.clear, bodies: i.bodies ?? [], was: i.was ?? null }),
    lid,
    px,
    typed,
  };
}

/** How long a line takes to come up. */
const POPS = 150;
const eased = (k: number): number => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;

/** A line said, on his own paper, with its point toward who says it, or with that one's `name` where nobody is seen there. */
export function Bubble(props: { readonly line: { readonly by: string; readonly text: string }; /** Ms since it began to come up. */ readonly since: number; readonly px: number; readonly from: "left" | "right" | "below" | "over" | "none"; /** How far its point is from its right end, from its left where it stands `over` who says it. */ readonly tail?: number; readonly name?: string; readonly onPress: () => void }) {
  const k = eased(props.since / POPS);
  const point: CSSProperties = props.from === "left" ? { left: -7, top: "50%", marginTop: -6, borderWidth: "0 0 2px 2px" } : props.from === "right" ? { right: -7, top: "50%", marginTop: -6, borderWidth: "2px 2px 0 0" } : { ...(props.from === "over" ? { left: props.tail ?? 40 } : { right: props.tail ?? 40 }), bottom: -8, borderWidth: "0 2px 2px 0" };
  return (
    <p data-script-line="" data-by={props.line.by} data-words="line" onPointerDown={props.onPress} style={{ position: "relative", margin: 0, padding: "0.3em 0.7em", borderRadius: "0.7em", background: "var(--paper)", color: "var(--ink)", border: "2px solid var(--ink)", fontSize: props.px, lineHeight: 1.22, fontWeight: 600, textAlign: "center", textWrap: "balance", pointerEvents: "auto", transformOrigin: props.from === "left" ? "0 50%" : props.from === "right" ? "100% 50%" : `calc(100% - ${props.tail ?? 40}px) 100%`, transform: k === 1 ? undefined : `scale(${0.6 + 0.4 * k})`, opacity: k === 1 ? undefined : 0.3 + 0.7 * k }}>
      {props.from !== "none" && <i aria-hidden="true" style={{ position: "absolute", width: 10, height: 10, boxSizing: "content-box", background: "var(--paper)", borderStyle: "solid", borderColor: "var(--ink)", transform: "rotate(45deg)", ...point }} />}
      {props.name !== undefined && <b style={{ marginRight: "0.45em", fontSize: "0.72em", letterSpacing: "0.04em", textTransform: "uppercase", opacity: 0.62 }}>{props.name}</b>}
      {unbroken(props.line.text)}
    </p>
  );
}

/** The machine's ink, as the lid is painted (skin/scp_3125.ts `terminal`). */
const SCREEN = { ground: "#171426", edge: "#3a3357", words: "#fff3d2", mark: "#ff9068", typed: "#c1ece4" } as const;
/** The logo's turning, a step each. */
const TURNS_MS = 110;

/** A line on the machine, as far as it is typed: what she types after a prompt, what it says after its logo and its verb. */
function Typed(props: { readonly x: Timed; readonly n: number; readonly ms: number; readonly last: boolean }) {
  const { line, hand } = props.x;
  const verb = verbOf(line);
  const caret = props.last && <i aria-hidden="true" style={{ display: "inline-block", width: "0.55em", height: "1em", marginLeft: 2, verticalAlign: "-0.15em", background: SCREEN.mark, opacity: props.n < line.text.length || Math.floor(props.ms / 400) % 2 === 0 ? 1 : 0 }} />;
  if (verb === "")
    return (
      <p style={{ margin: 0 }}>
        {hand === "hers" && <span aria-hidden="true" style={{ color: SCREEN.mark }}>{"> "}</span>}
        <span data-script-line="" data-by={line.by} data-words="line" style={{ color: hand === "hers" ? SCREEN.typed : SCREEN.words }}>{line.text.slice(0, props.n)}</span>
        {caret}
      </p>
    );
  const spins = props.n < line.text.length ? Math.floor(props.ms / TURNS_MS) * 36 : 0;
  return (
    <p data-script-line="" data-by={line.by} data-words="line" style={{ margin: 0 }}>
      <span style={{ color: SCREEN.mark }}>
        <span style={{ display: "inline-block", transform: `rotate(${spins}deg)` }}>{verb.slice(0, 1)}</span>
        {verb.slice(1)}
      </span>
      <br />
      <span style={{ color: SCREEN.words }}>{line.text.slice(verb.length, props.n)}</span>
      {caret}
    </p>
  );
}

/** The terminal's window, `out` of its lid by as much. */
function Window(props: { readonly at: Rect; readonly lid: Rect; readonly out: number; readonly px: number; readonly onPress: () => void; readonly children: ReactNode }) {
  const { at, lid, out } = props;
  const mix = (a: number, b: number): number => a + (b - a) * out;
  return (
    <div data-script-window="" onPointerDown={props.onPress} style={{ position: "absolute", left: 0, top: 0, width: at.w, height: at.h, transformOrigin: "0 0", transform: `translate(${mix(lid.x, at.x)}px, ${mix(lid.y, at.y)}px) scale(${mix(lid.w / at.w, 1)}, ${mix(lid.h / at.h, 1)})`, opacity: Math.min(1, out * 3), boxSizing: "border-box", padding: "0.55em 0.8em", borderRadius: 8, background: SCREEN.ground, border: `2px solid ${SCREEN.edge}`, boxShadow: "0 0 0 2px var(--ink), 0 10px 30px #000a", fontFamily: "var(--font-mono)", fontSize: props.px, lineHeight: 1.32, color: SCREEN.words, overflow: "hidden", pointerEvents: "auto" }}>
      <div aria-hidden="true" style={{ display: "flex", gap: "0.3em", height: "0.6em", marginBottom: "0.3em" }}>
        {["#ff9068", "#fff3d2", "#8d84a8"].map((ink) => <i key={ink} style={{ width: "0.5em", height: "0.5em", borderRadius: "50%", background: ink }} />)}
      </div>
      {props.children}
    </div>
  );
}

/** The lid's light on the window it holds up. */
function Beam(props: { readonly at: Rect; readonly lid: Rect; readonly out: number }) {
  const { at, lid } = props;
  const foot = lid.y + lid.h * 0.12;
  if (props.out < 1 || foot - (at.y + at.h) < 4) return null;
  const points = [[at.x + 10, at.y + at.h], [at.x + at.w - 10, at.y + at.h], [lid.x + lid.w * 0.94, foot], [lid.x + lid.w * 0.06, foot]].map((p) => p.join(",")).join(" ");
  return (
    <svg aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "visible", pointerEvents: "none" }}>
      <polygon points={points} fill={SCREEN.mark} opacity={0.16} />
    </svg>
  );
}

/** The lines as they stand at `ms`: pure, so a moment is drawn alike from the page's clock and in a test. */
export function ScriptAt(props: { readonly lines: readonly Timed[]; readonly ms: number; readonly spots: ScriptSpots; readonly onPress?: () => void }) {
  const { lines, ms, spots } = props;
  const press = props.onPress ?? (() => {});
  const on = lines.flatMap((x) => {
    const n = lettersAt(x, ms);
    return n === null ? [] : [{ x, n }];
  });
  const of = (place: Timed["place"]) => on.filter(({ x }) => x.place === place);
  const typed = of("machine");
  const [first, last] = [typed[0]?.x, typed.at(-1)?.x];
  // It comes up from the first of its lines on, and is back in the lid as the last is gone.
  const out = first === undefined || last === undefined ? 0 : first.whole === first.at ? 1 : Math.min(eased((ms - first.at) / TERMINAL.opens), eased((last.upto - ms) / TERMINAL.shuts));
  return (
    <>
      {of("him").length > 0 && (
        <div className="col" style={{ position: "absolute", left: spots.him.x, top: spots.him.y, width: spots.him.w, alignItems: "flex-start", gap: 6 }}>
          {of("him").map(({ x }) => <Bubble key={x.line.text} line={x.line} since={ms - x.at} px={spots.px} from="left" onPress={press} />)}
        </div>
      )}
      {of("her").length > 0 && (
        <div className="col" style={{ position: "absolute", left: spots.her.right - spots.her.w, top: 0, width: spots.her.w, height: spots.her.bottom, justifyContent: "flex-end", alignItems: "flex-end" }}>
          {of("her").map(({ x }) => <Bubble key={x.line.text} line={x.line} since={ms - x.at} px={spots.px} from="below" tail={spots.her.tail} onPress={press} />)}
        </div>
      )}
      {typed.length > 0 && <Beam at={spots.machine} lid={spots.lid} out={out} />}
      {typed.length > 0 && (
        <Window at={spots.machine} lid={spots.lid} out={out} px={spots.typed} onPress={press}>
          {typed.map(({ x, n }, i) => <Typed key={x.line.text} x={x} n={n} ms={ms} last={i === typed.length - 1} />)}
        </Window>
      )}
    </>
  );
}

/** The system's own ink, which is nobody's on the page: the dialog is the machine's. */
const SYSTEM = { paper: "#f3f1f5", words: "#1d1b24", key: "#0a6cf0" } as const;

/** Words with a hyphen in them kept on one line: the letters are the line's own. */
const unbroken = (text: string): ReactNode => text.split(/(\S+-\S+)/).map((w, i) => (i % 2 === 0 ? w : <span key={i} style={{ whiteSpace: "nowrap" }}>{w}</span>));

/** What the machine asks, in the system's own dialog: the camera, the sentence, and the key that answers it. */
function Dialog(props: { readonly x: Timed; readonly ms: number; readonly px: number; readonly onPress: () => void }) {
  const { x, px } = props, k = eased((props.ms - x.at) / (POPS + 60));
  return (
    <div onPointerDown={props.onPress} style={{ width: `min(100%, ${px * 21}px)`, boxSizing: "border-box", padding: `${px * 0.7}px ${px * 0.95}px ${px * 0.8}px`, display: "flex", flexDirection: "column", alignItems: "center", gap: px * 0.5, borderRadius: px * 0.9, background: SYSTEM.paper, color: SYSTEM.words, boxShadow: "0 0 0 1px #0005, 0 18px 50px #000b", fontFamily: "var(--font-body)", pointerEvents: "auto", transform: k === 1 ? undefined : `scale(${0.86 + 0.14 * k})`, opacity: k === 1 ? undefined : k }}>
      <svg aria-hidden="true" width={px * 2.1} height={px * 2.1} viewBox="0 0 42 42">
        <rect width="42" height="42" rx="10" fill={SCREEN.ground} />
        <rect x="8" y="13.5" width="18" height="15" rx="3.5" fill={SCREEN.mark} />
        <path d="M28 19 L35 14.5 V27.5 L28 23 Z" fill={SCREEN.mark} />
        <circle cx="17" cy="21" r="4" fill={SCREEN.ground} />
      </svg>
      <p data-script-line="" data-by={x.line.by} data-words="line" style={{ margin: 0, fontSize: px, lineHeight: 1.26, fontWeight: 600, textAlign: "center", textWrap: "balance" }}>{unbroken(x.line.text)}</p>
      <span aria-hidden="true" style={{ alignSelf: "stretch", display: "grid", placeItems: "center", height: px * 1.55, borderRadius: px * 0.45, background: SYSTEM.key }}>
        <svg width={px * 1.3} height={px} viewBox="0 0 26 20" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M22 3 V11 H4 M9 5.5 L3.5 11 L9 16.5" /></svg>
      </span>
    </div>
  );
}

/** A line in its cut: alone, large, beside the face that says it. */
function LineIn(props: { readonly line: Rect; readonly x: Timed; readonly ms: number; readonly px: number; readonly onPress: () => void }) {
  const { line } = props;
  return (
    <div className="col" style={{ position: "absolute", left: line.x, top: line.y, width: line.w, height: line.h, justifyContent: "center", alignItems: "flex-start" }}>
      <Bubble line={props.x.line} since={props.ms - props.x.at} px={props.px} from="left" onPress={props.onPress} />
    </div>
  );
}

/** What is heard between two moments of the lines, in order. */
export function heardBetween(lines: readonly Timed[], from: number, to: number): readonly ScriptHeard[] {
  const passed = (at: number): boolean => from < at && at <= to;
  return lines.flatMap((x, i): ScriptHeard[] => {
    if (x.place !== "machine") return passed(x.at) ? [x.place === "him" ? "his" : "hers"] : [];
    const out: ScriptHeard[] = [];
    if (lines[i - 1]?.place !== "machine" && passed(x.at)) out.push("opens");
    if (x.hand !== null) {
      const every = x.hand === "hers" ? 5 * TERMINAL.hers : 440;
      for (let at = x.from; at < x.whole - every / 3; at += every) if (passed(at)) out.push(x.hand === "hers" ? "keys" : "types");
      if (x.hand === "hers" && passed(x.whole)) out.push("enter");
    }
    if (i === lines.length - 1 && x.whole > x.at && passed(x.upto - TERMINAL.shuts)) out.push("shuts");
    return out;
  });
}

/** Lines on the page's clock from now. A press on them finishes the one being typed, or goes on from one that stands. `waits`: the replay waits on the last of them. */
function Running(props: { readonly lines: readonly Timed[]; readonly spots: ScriptSpots; readonly rate: number; readonly waits: boolean; readonly onAt: (ms: number) => void }) {
  const store = useStore();
  const [ms, setMs] = useState(0);
  const jump = useRef(0), at = useRef(0);
  const { lines, rate, waits } = props;
  useLayoutEffect(() => {
    const end = Math.max(0, ...lines.map((x) => x.upto));
    let was = -1;
    const stop = run(store.clock, (real) => {
      const now = real / rate + jump.current;
      for (const what of heardBetween(lines, was, now)) store.send({ kind: "local", msg: { t: "heard", what } });
      was = at.current = now;
      setMs(now);
      says(sayingAt(lines, now));
      props.onAt(now);
      return now < end;
    });
    return () => {
      says(null);
      stop();
    };
    // Its lines are the ones it began with.
  }, [store]);
  // A press that ends the wait finishes the line: it stands whole beside what comes in.
  useLayoutEffect(() => (waits ? () => void (jump.current += Math.max(0, lines.at(-1)!.whole - at.current)) : undefined), [waits]);
  const press = (): void => {
    const x = lines.filter((l) => lettersAt(l, ms) !== null).at(-1);
    if (x === undefined) return;
    const next = lines[lines.indexOf(x) + 1];
    jump.current += Math.max(0, (ms < x.whole ? x.whole : (next?.at ?? x.upto)) - ms);
  };
  return <ScriptAt lines={lines} ms={ms} spots={props.spots} onPress={press} />;
}

/** A scene the replay waits on: its lines so far, whole. */
const heldLines = (turn: number, line: number): readonly Timed[] => timed(sceneAt(turn)).slice(0, line + 1).map((x) => ({ ...x, upto: Infinity }));

/** What the last room's lines are laid by: the fight as either form lays it out, `room`, what of it they may stand on, and `counts`, where numbers and signs stand on it, but for the loose things' own on a desk. */
export type ScriptRoom = { readonly l: Pick<FightLayout, "stands" | "things" | "stage" | "undo">; readonly things: readonly { readonly uid: unknown; readonly enemy: unknown }[]; readonly room: Rect; readonly counts: readonly Rect[]; readonly phone?: boolean; /** Ruth is on her feet. */ readonly stands?: boolean };

/** Where the lines stand in a fight now; `was`: where the window stood on this turn. */
function spotsNow(props: ScriptRoom, was: Rect | null): { readonly spots: ScriptSpots; readonly clear: readonly Rect[] } {
  const { stands, things } = props.l;
  const at = props.things.find((t) => t.enemy === AT_LAPTOP);
  const her = at === undefined ? null : (stands.get(thingFigure(at.uid as number)) ?? null), him = stands.get(HERO)!;
  const phone = props.phone === true;
  const loose = things.flatMap((t) => (t.stand === "loose" ? (stands.get(t.figure) ?? []) : [])).filter((s) => s !== her);
  // A phone's stand among its counts, where they are drawn.
  const signs = phone ? [] : loose.map((s) => ({ x: s.intent.x - INTENT_REACH / 2, y: s.intent.y - INTENT_ROOM, w: INTENT_REACH, h: INTENT_ROOM }));
  const bodies = [him, ...loose].map((s) => ({ x: s.feet.x - 0.4 * s.height, y: s.feet.y - s.height, w: 0.8 * s.height, h: s.height }));
  const clear = [...signs, ...props.counts];
  return { spots: scriptSpots({ him, her, stands: props.stands === true, room: props.room, clear, bodies, was, phone }), clear };
}

/** The last room's lines over a fight's stage; nothing in any other fight. */
export function ScriptOver(props: ScriptRoom & { readonly m: Model; readonly cut: Cut | null }) {
  const now = scriptNow(props.m), was = useRef<{ readonly turn: number | null; readonly at: Rect } | null>(null);
  if (now === null) return null;
  const { spots } = spotsNow({ ...props, stands: props.m.told?.ruth === "stands" }, was.current?.turn === now.turn ? was.current.at : null);
  was.current = { turn: now.turn, at: spots.machine };
  return <ScriptStage now={now} here={props.m.told?.script?.turn ?? props.m.script ?? null} held={heldNow(props.m)} cut={props.cut} big={props.phone === true ? 20 : 38} spots={spots} />;
}

/** `here`: the script's turn whose lines are being told, or that came up on this page (shape.tsx `Local.script`). */
function ScriptStage(props: { readonly now: ScriptNow; readonly here: number | null; readonly held: ScriptNow["held"]; readonly cut: Cut | null; readonly big: number; readonly spots: ScriptSpots }) {
  const store = useStore();
  const { shell } = useSnap();
  const rate = speedFactor[shell.settings.speed];
  // Nothing moves, or nothing waits: a turn's lines stand all at once.
  const still = levelOf(shell.settings.motion) === "off" || rate === 0;
  const seen = useRef(new Set<number>());
  const { turn, waits } = props.now;
  const { held } = props;
  // The turn whose line the lid keeps as he ends it.
  const last = useRef(0);
  useLayoutEffect(() => {
    if (turn === null) showOnLid(last.current);
    else last.current = turn;
  }, [turn]);
  // Regression (2026-12-23): the lid kept the last page of a script played through, and the next one's laptop opened on it.
  useLayoutEffect(() => () => showOnLid(0), []);
  return (
    <div data-region="script" data-script-turn={turn ?? undefined} style={{ position: "absolute", inset: 0, visibility: "visible", pointerEvents: "none", zIndex: "var(--z-live)" }}>
      {turn !== null && <Turn key={turn} turn={turn} told={props.here !== turn} seen={() => seen.current.has(turn)} waits={waits} still={still} rate={rate === 0 ? 1 : rate} spots={props.spots} />}
      {/* A press anywhere goes on from a scene and from the machine's line, as it does from the hold each stands in. */}
      {(held !== null || waits) && <div onPointerDown={() => store.send({ kind: "skip" })} style={{ position: "absolute", inset: 0, pointerEvents: "auto" }} />}
      {held?.turn === CLOSES_ON && <Close rate={rate} still={still} cut={props.cut} px={props.big} onSeen={() => seen.current.add(CLOSES_ON)} />}
      {held !== null && held.turn !== CLOSES_ON && <Held key={`${held.turn}:${held.line}`} turn={held.turn} line={held.line} rate={rate} still={still} cut={props.cut} big={props.big} spots={props.spots} onSeen={() => seen.current.add(held.turn)} />}
    </div>
  );
}

/**
 * A turn's lines, chosen as the turn begins. `told`: the page was loaded in it, and nothing is told a second time. Regression
 * (filmed, 2026-12-23): after a reload on T8 the camera's question stood over the fight again for 1.6 s, as a line typed.
 */
function Turn(props: { readonly turn: number; readonly told: boolean; readonly seen: () => boolean; readonly waits: boolean; readonly still: boolean; readonly rate: number; readonly spots: ScriptSpots }) {
  const { turn } = props;
  const [lines] = useState(() => {
    // Before the stage is drawn with this turn: a stage that holds still is drawn once for it.
    if (props.still) showOnLid(turn);
    return props.told ? [] : timed(linesAt(turn, props.seen()), props.still);
  });
  // As she sits down two of them talk after what is typed, so the last on the machine is not the last of all.
  const last = lines.findLast((x) => x.place === "machine");
  const ends = props.still || last === undefined ? 0 : turn === PREPARES ? last.whole : last.upto - TERMINAL.shuts;
  // The monitor keeps the line before until this one goes back into it; what she types is on it letter by letter.
  return <Running lines={lines} spots={props.spots} rate={props.rate} waits={props.waits} onAt={(ms) => {
    const typed = turn !== PREPARES || ms >= ends ? undefined : lines.findLast((x) => x.hand === "hers" && ms >= x.from);
    if (typed !== undefined) typeOnLid(typed.line.text.slice(0, lettersAt(typed, ms) ?? 0));
    else showOnLid(ms >= ends ? turn : turn - 1);
  }} />;
}

/** How long her finger takes to come down, the key with it at the end. */
const GOES_DOWN = 150;

/** The close: the room still, the machine's question in the middle of the page, her finger, the key, and nothing. */
function Close(props: { readonly rate: number; readonly still: boolean; readonly cut: Cut | null; readonly px: number; readonly onSeen: () => void }) {
  const store = useStore();
  const [ms, setMs] = useState(0);
  const [asks] = timed(sceneAt(CLOSES_ON));
  useLayoutEffect(() => {
    showOnLid(CLOSES_ON);
    let was = -1;
    const stop = run(store.clock, (real) => {
      const now = real / props.rate;
      const passed = (at: number): boolean => was < at && at <= now;
      pressEnter(props.still ? Number(now >= CLOSE.down) : Math.min(1, Math.max(0, (now - CLOSE.down + GOES_DOWN) / GOES_DOWN)) ** 2);
      if (closePart(now) !== closePart(was)) store.send({ kind: "local", msg: { t: "closes", part: closePart(now) } });
      if (passed(CLOSE.asks)) store.send({ kind: "local", msg: { t: "heard", what: "opens" } });
      if (passed(CLOSE.down)) store.send({ kind: "local", msg: { t: "heard", what: "sends" } });
      was = now;
      setMs(now);
      if (real >= READS_AT_ALL) props.onSeen();
      // From here on nothing: the replay holds it.
      return now < CLOSE.down;
    });
    return () => {
      stop();
      pressEnter(0);
    };
  }, [store]);
  return (
    <>
      <CloseAt asks={asks!} ms={ms} still={props.still} cut={props.cut} px={props.px} />
      <SeenWhole now={closePart(ms) === "down"} />
    </>
  );
}

/** SCP-3125 whole, once in the game: what is seen in the full second of nothing after the key. */
export const WHOLE = "scene/a3-whole";
/**
 * It lies there unseen from the close's first moment, so that it stands there on the key (2026-12-27, the coordinator: "it is seen WHOLE once, at the
 * moment that decides the fight"). Over the whole page, its cards too. Where it has not come by then, the page is as it was.
 */
function SeenWhole(props: { readonly now: boolean }) {
  const url = paintingOf(WHOLE), [come, setCome] = useState(false), [page, setPage] = useState<Element | null>(null);
  if (url === null) return null;
  // Hung on the page itself: END TURN, his health and the row at the top stand over whatever is in the fight.
  if (page === null) return <span ref={(el) => void (el !== null && setPage(el.closest('[data-region="app"]')))} />;
  return createPortal(
    <img
      ref={(el) => void (el?.complete && el.naturalWidth > 0 && setCome(true))}
      onLoad={() => setCome(true)}
      src={url}
      alt=""
      draggable={false}
      data-art={WHOLE}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none", objectFit: "cover", objectPosition: "50% 32%", zIndex: 1000, pointerEvents: "none", visibility: props.now && come ? "visible" : "hidden" }}
    />,
    page,
  );
}

/** The close as it stands at `ms`: the dialog, and nothing over her finger. On a stage that cannot be cut (drawn in 2D) the dialog stands till the key is down. */
function CloseAt(props: { readonly asks: Timed; readonly ms: number; readonly still: boolean; readonly cut: Cut | null; readonly px: number }) {
  const { ms, cut, px } = props, part = closePart(ms), shown = ms + (props.still ? 2 * POPS : 0);
  if (part === "still" || part === "down" || (part === "finger" && cut !== null)) return null;
  return (
    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
      <Dialog x={{ ...props.asks, at: CLOSE.asks }} ms={shown} px={px * 0.7} onPress={() => {}} />
    </div>
  );
}

/** On the page for less, a scene's line has not been seen. */
const READS_AT_ALL = 250;

function Held(props: { readonly turn: number; readonly line: number; readonly rate: number; readonly still: boolean; readonly cut: Cut | null; readonly big: number; readonly spots: ScriptSpots; readonly onSeen: () => void }) {
  const store = useStore();
  const [ms, setMs] = useState(0);
  const said = heldLines(props.turn, props.line);
  // Across the room only the last each of them said is over a head.
  const lines = props.turn === PREPARES ? said.filter((x, i) => i === said.length - 1 || !said.slice(i + 1).some((y) => y.place === x.place)) : said;
  const from = said[props.line]!.at;
  useLayoutEffect(() => {
    const stop = run(store.clock, (real) => {
      setMs(real / props.rate);
      says(sayingAt(said.slice(props.line), from + real / props.rate));
      // One run past in a hurry was never read: the turn it opens says it again.
      if (real >= READS_AT_ALL) props.onSeen();
      return true;
    });
    return () => {
      says(null);
      stop();
    };
  }, [store]);
  // A press goes on from it: the hold it stands in ends on one.
  const on = (): void => void store.send({ kind: "skip" });
  if (props.cut?.line != null) return <LineIn line={props.cut.line} x={said[props.line]!} ms={from + ms + (props.still ? POPS : 0)} px={props.big} onPress={on} />;
  return <ScriptAt lines={lines} ms={from + ms} spots={props.spots} onPress={on} />;
}

/**
 * What the Doorman says in his open cell, out of him there (unlocks.ts), once its front is off him and till he is changed;
 * from then on it stands with the fight's lines (dress.tsx). `px` its letters' size, `w` the most room it takes.
 */
export function GateSays(props: { readonly m: Pick<Model, "told">; readonly l: Pick<FightLayout, "cage" | "stood" | "stage" | "stands">; readonly px: number; readonly w: number }) {
  const store = useStore();
  const settings = useSnap().shell.settings;
  const still = levelOf(settings.motion) === "off";
  const pace = Math.max(0.01, speedFactor[settings.speed]);
  const gate = props.m.told?.gate;
  const says = gate === "open" || gate === "changes";
  const [ms, setMs] = useState(0);
  useLayoutEffect(() => {
    if (!says || still) return;
    setMs(0);
    return run(store.clock, (now) => {
      setMs(now / pace);
      return now / pace < SPEAKS;
    });
  }, [store, says, still]);
  const since = still ? SPEAKS : ms - SWINGS - 60;
  if (!says) return null;
  const cage = props.l.stood ?? props.l.cage;
  // Past the front thrown open; on his other side where there is no room for it there, as where his own door shut on him.
  const x = cage.x + cage.w * 1.45;
  const past = x + props.w + 8 <= props.l.stage.x + props.l.stage.w;
  const hero = props.l.stands.get(HERO);
  const right = cage.x - 16, w = past || hero === undefined ? props.w : Math.min(props.w, right - hero.feet.x - hero.height * 0.4);
  return (
    <div data-gate-says={past ? "right" : "left"} style={{ position: "absolute", left: past ? x : right - w, top: cage.y + cage.h * 0.1, width: w, display: "flex", justifyContent: past ? "flex-start" : "flex-end", pointerEvents: "none", zIndex: "var(--z-live)", ...(since < 0 ? { visibility: "hidden" } : {}) }}>
      <Bubble line={{ by: "doorman", text: UNLOCKED_SAYS }} since={since} px={props.px} from={past ? "left" : "right"} onPress={() => {}} />
    </div>
  );
}
