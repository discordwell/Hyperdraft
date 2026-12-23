// The last room's script on the stage (content/act3/script.ts; its moments: script-lines.ts): what he says comes out of
// him, what Ruth says out of her at the laptop, and what the machine says is typed on the machine, whose window comes up
// out of the lid and goes back into it. A turn's lines run on the page's own clock beside his cards, which never wait for
// them; the two scenes hold the replay (`scriptBeats`), and a press goes on from each.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Beat, Rect } from "../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { SCRIPT_SOUND } from "../audio/cues.ts";
import { run } from "./door.tsx";
import type { Timed } from "./script-lines.ts";
import { TERMINAL, lettersAt, linesAt, sayingAt, sceneAt, sceneHold, timed, verbOf } from "./script-lines.ts";
import { AT_LAPTOP, scriptNow, scriptStill } from "./script-shots.ts";
import type { Cut, ScriptNow } from "./script-shots.ts";
import { foeId } from "../content/act3/index.ts";
import { UNLOCKED_SAYS } from "../content/act3/script.ts";
import { CAGE } from "../mechanics/types.ts";
import type { GateStage } from "../mechanics/types.ts";
import { SPEAKS, SWINGS } from "./unlocks.ts";
import { showOnLid } from "./skin/lid.ts";
import { says } from "./skin/saying.ts";
import type { Model, ScriptHeard } from "./shape.tsx";
import { HERO, thingFigure } from "./shape.tsx";
import { FACES } from "./skin.tsx";
import type { FightLayout, Stand } from "./table.tsx";
import { INTENT_REACH, INTENT_ROOM } from "./table.tsx";

/** What stands over the stage, while the camera is cut to a part of it: the lines alone are seen there (`ScriptStage`). */
export const inCut = (cut: Cut | null): CSSProperties => (cut === null ? {} : { visibility: "hidden" });

/** The beats of the script's `line`-th line of `turn`: a scene's hold the replay until it is read, and a press ends it; any other runs beside what follows. */
export function scriptBeats(turn: number, line: number, still: boolean): readonly Beat[] {
  const l = sceneAt(turn)[line];
  // A line that holds nothing still comes after what holds before it: with no beat at all it would be told as that begins.
  if (l === undefined || still) return [{ beat: "hold", ms: 0 }];
  return [{ beat: "sound", sound: SCRIPT_SOUND[l.by === "player" ? "his" : l.by === "keeper" ? "hers" : "opens"] }, { beat: "hold", ms: sceneHold(turn, line), press: "ends" }];
}

/** Where the lines stand: his beside his mouth, hers over her, the machine's window over the lid it comes out of; `px`: their letters, and `typed` the machine's. */
export type ScriptSpots = { readonly him: { readonly x: number; readonly y: number; readonly w: number }; readonly her: { readonly right: number; readonly bottom: number; readonly w: number; readonly tail: number }; readonly machine: Rect; readonly lid: Rect; readonly px: number; readonly typed: number };

/**
 * `him`, `her`: where they stand, her with her desk as one figure. `room`: the stage the lines may stand on. `clear`: the
 * things' intents, which the window stays off.
 */
export function scriptSpots(i: { readonly him: Stand; readonly her: Stand | null; readonly room: Rect; readonly clear: readonly Rect[]; readonly phone: boolean }): ScriptSpots {
  const { him, room, phone } = i;
  const px = phone ? 13 : 22, typed = phone ? 12 : 22;
  const edge = room.x + room.w - (phone ? 8 : 20);
  const her = i.her ?? { feet: { x: edge - room.h * 0.3, y: room.y + room.h }, height: room.h * 0.5 };
  const h = her.height;
  const lid: Rect = { x: her.feet.x - 0.56 * h, y: her.feet.y - 1.02 * h, w: 0.72 * h, h: 0.48 * h };
  const w = Math.min(phone ? 372 : 600, room.w * 0.46);
  const tall = Math.round(typed * 7.7);
  const x = Math.min(edge - w, lid.x + lid.w / 2 - w / 2);
  const over = i.clear.filter((c) => c.x < x + w && x < c.x + c.w).map((c) => c.y - 6);
  const y = Math.max(room.y + (phone ? 4 : 14), Math.min(lid.y - (phone ? 6 : 18), ...over) - tall);
  const mouth = { x: him.feet.x + him.height * 0.3, y: him.feet.y - him.height * 0.94 };
  return {
    him: { x: mouth.x, y: Math.max(room.y + 6, mouth.y), w: phone ? 230 : 420 },
    her: { right: edge, bottom: lid.y - (phone ? 6 : 12), w: phone ? 250 : 420, tail: Math.max(20, edge - (her.feet.x + 0.32 * h)) },
    machine: { x, y, w, h: tall },
    lid,
    px,
    typed,
  };
}

/** How long a line takes to come up. */
const POPS = 150;
const eased = (k: number): number => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;

/** A line said, on his own paper, with its point toward who says it. */
function Bubble(props: { readonly line: { readonly by: string; readonly text: string }; /** Ms since it began to come up. */ readonly since: number; readonly px: number; readonly from: "left" | "below"; readonly tail?: number; readonly onPress: () => void }) {
  const k = eased(props.since / POPS);
  const point: CSSProperties = props.from === "left" ? { left: -7, top: "50%", marginTop: -6, borderWidth: "0 0 2px 2px" } : { right: props.tail ?? 40, bottom: -8, borderWidth: "0 2px 2px 0" };
  return (
    <p data-script-line="" data-by={props.line.by} data-words="line" onPointerDown={props.onPress} style={{ position: "relative", margin: 0, padding: "0.3em 0.7em", borderRadius: "0.7em", background: "var(--paper)", color: "var(--ink)", border: "2px solid var(--ink)", fontSize: props.px, lineHeight: 1.22, fontWeight: 600, textAlign: "center", textWrap: "balance", pointerEvents: "auto", transformOrigin: props.from === "left" ? "0 50%" : `calc(100% - ${props.tail ?? 40}px) 100%`, transform: k === 1 ? undefined : `scale(${0.6 + 0.4 * k})`, opacity: k === 1 ? undefined : 0.3 + 0.7 * k }}>
      <i aria-hidden="true" style={{ position: "absolute", width: 10, height: 10, boxSizing: "content-box", background: "var(--paper)", borderStyle: "solid", borderColor: "var(--ink)", transform: "rotate(45deg)", ...point }} />
      {props.line.text}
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
    <div data-script-window="" onPointerDown={props.onPress} style={{ position: "absolute", left: 0, top: 0, width: at.w, height: at.h, transformOrigin: "0 0", transform: `translate(${mix(lid.x, at.x)}px, ${mix(lid.y, at.y)}px) scale(${mix(lid.w / at.w, 1)}, ${mix(lid.h / at.h, 1)})`, opacity: Math.min(1, out * 3), boxSizing: "border-box", padding: "0.55em 0.8em", borderRadius: 8, background: SCREEN.ground, border: `2px solid ${SCREEN.edge}`, boxShadow: "0 0 0 2px var(--ink), 0 10px 30px #000a", fontFamily: FACES.mono, fontSize: props.px, lineHeight: 1.32, color: SCREEN.words, overflow: "hidden", pointerEvents: "auto" }}>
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

/** A line in its cut: alone, large, beside the face that says it. */
export function LineIn(props: { readonly cut: Cut; readonly x: Timed; readonly ms: number; readonly px: number; readonly onPress: () => void }) {
  const { line } = props.cut;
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

/** Lines on the page's clock from now. A press on them finishes the one being typed, or goes on from one that stands. */
function Running(props: { readonly lines: readonly Timed[]; readonly spots: ScriptSpots; readonly rate: number; readonly onAt: (ms: number) => void }) {
  const store = useStore();
  const [ms, setMs] = useState(0);
  const jump = useRef(0);
  const { lines, rate } = props;
  useLayoutEffect(() => {
    const end = Math.max(0, ...lines.map((x) => x.upto));
    let was = -1;
    const stop = run(store.clock, (real) => {
      const now = real / rate + jump.current;
      for (const what of heardBetween(lines, was, now)) store.send({ kind: "local", msg: { t: "heard", what } });
      was = now;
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

/** The last room's lines over a fight's stage, as either form lays it out (`room`: what of it they may stand on); nothing in any other fight. */
export function ScriptOver(props: { readonly m: Model; readonly cut: Cut | null; readonly l: Pick<FightLayout, "stands" | "things">; readonly things: readonly { readonly uid: unknown; readonly enemy: unknown }[]; readonly room: Rect; readonly phone?: boolean }) {
  const now = scriptNow(props.m);
  if (now === null) return null;
  const { stands, things } = props.l;
  const at = props.things.find((t) => t.enemy === AT_LAPTOP);
  const her = at === undefined ? null : (stands.get(thingFigure(at.uid as number)) ?? null);
  const phone = props.phone === true;
  const clear = things.flatMap((t) => {
    const s = t.stand === "loose" ? stands.get(t.figure) : undefined;
    return s === undefined || s === her ? [] : [{ x: s.intent.x - INTENT_REACH / 2, y: s.intent.y - INTENT_ROOM * (phone ? 0.8 : 1), w: INTENT_REACH, h: INTENT_ROOM }];
  });
  return <ScriptStage now={now} cut={props.cut} big={phone ? 20 : 38} spots={scriptSpots({ him: stands.get(HERO)!, her, room: props.room, clear, phone })} />;
}

function ScriptStage(props: { readonly now: ScriptNow; readonly cut: Cut | null; readonly big: number; readonly spots: ScriptSpots }) {
  const store = useStore();
  const { shell } = useSnap();
  const rate = speedFactor[shell.settings.speed];
  const still = scriptStill(shell.settings);
  const seen = useRef(new Set<number>());
  const { turn } = props.now;
  const held = still ? null : props.now.held;
  return (
    <div data-region="script" data-script-turn={turn ?? undefined} style={{ position: "absolute", inset: 0, visibility: "visible", pointerEvents: "none", zIndex: "var(--z-live)" }}>
      {turn !== null && <Turn key={turn} turn={turn} seen={() => seen.current.has(turn)} still={still} rate={rate === 0 ? 1 : rate} spots={props.spots} />}
      {/* A press anywhere goes on from a scene, as it does from the hold it stands in. */}
      {held !== null && <div onPointerDown={() => store.send({ kind: "skip" })} style={{ position: "absolute", inset: 0, pointerEvents: "auto" }} />}
      {held !== null && <Held key={`${held.turn}:${held.line}`} {...held} rate={rate} cut={props.cut} big={props.big} spots={props.spots} onSeen={() => seen.current.add(held.turn)} />}
    </div>
  );
}

/** A turn's lines, chosen as the turn begins. */
function Turn(props: { readonly turn: number; readonly seen: () => boolean; readonly still: boolean; readonly rate: number; readonly spots: ScriptSpots }) {
  const { turn } = props;
  const [lines] = useState(() => {
    // Before the stage is drawn with this turn: a stage that holds still is drawn once for it.
    if (props.still) showOnLid(turn);
    return timed(linesAt(turn, props.seen()), props.still);
  });
  // The lid keeps the line before until this one goes back into it.
  useEffect(() => () => showOnLid(turn), [turn]);
  const last = lines.at(-1);
  const ends = props.still || last?.place !== "machine" ? 0 : last.upto - TERMINAL.shuts;
  return <Running lines={lines} spots={props.spots} rate={props.rate} onAt={(ms) => showOnLid(ms >= ends ? turn : turn - 1)} />;
}

/** On the page for less, a scene's line has not been seen. */
const READS_AT_ALL = 250;

function Held(props: { readonly turn: number; readonly line: number; readonly rate: number; readonly cut: Cut | null; readonly big: number; readonly spots: ScriptSpots; readonly onSeen: () => void }) {
  const store = useStore();
  const [ms, setMs] = useState(0);
  const lines = heldLines(props.turn, props.line);
  const from = lines[props.line]!.at;
  useLayoutEffect(() => {
    const stop = run(store.clock, (real) => {
      setMs(real / props.rate);
      says(sayingAt(lines.slice(props.line), from + real / props.rate));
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
  if (props.cut !== null) return <LineIn cut={props.cut} x={lines[props.line]!} ms={from + ms} px={props.big} onPress={on} />;
  return <ScriptAt lines={lines} ms={from + ms} spots={props.spots} onPress={on} />;
}

/**
 * What the Doorman says in his open cell, out of him there (unlocks.ts), once its front is off him and till he is changed;
 * from then on it stands with the fight's lines (dress.tsx). `px` its letters' size, `w` the most room it takes.
 */
export function GateSays(props: { readonly m: Pick<Model, "told">; readonly l: Pick<FightLayout, "cage" | "stood" | "stage">; readonly px: number; readonly w: number }) {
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
  if (!says || since < 0) return null;
  const cage = props.l.stood ?? props.l.cage;
  const x = Math.min(cage.x + cage.w * 1.45, props.l.stage.x + props.l.stage.w - props.w - 8);
  return (
    <div style={{ position: "absolute", left: x, top: cage.y + cage.h * 0.1, width: props.w, display: "flex", justifyContent: "flex-start", pointerEvents: "none", zIndex: "var(--z-live)" }}>
      <Bubble line={{ by: "doorman", text: UNLOCKED_SAYS }} since={since} px={props.px} from="left" onPress={() => {}} />
    </div>
  );
}
