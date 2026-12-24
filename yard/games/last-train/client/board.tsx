// A station board: rows of flaps on a slate board with a steel rim, each letter on a flap of its own, and a flap that is
// to say something else turns to it. The one a boss's name comes on stands beside the line on two posts, and goes by with
// the land (`NameBoard`; arrival.ts has its times): between the page and the two trains, over nothing that is pressed. The
// one the settings, the rules and the credits are read on is rows.tsx's.

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import type { SoundAsk } from "../../../packages/shell/src/game.ts";
import { CREDITS_DRAWER } from "../../../packages/shell/src/ui/Credits.tsx";
import type { TrainSound } from "../audio/sounds.ts";
import type { Coming } from "./arrival.ts";
import { CASTS_FROM, SETTLES_MS, comesNow, comingIn, fightOf } from "./arrival.ts";
import { INK } from "./skin.tsx";
import { sounds } from "./heard-now.ts";
import { voiceOf } from "./heard.ts";

/** What the shell opens as a drawer and the game stands on the board (rows.tsx). */
export const ON_BOARD: ReadonlySet<string | null> = new Set([SETTINGS_DRAWER, CREDITS_DRAWER]);

/** How long one flap takes to turn over, and how long after the first of a row the last sets out. */
export const TURN_MS = 150;
const RUNS_MS = 290;

/** A flap and a row of them, as shares of a flap's width `u`. */
const FLAP = { h: 1.36, font: 1.12, gap: 0.09, round: 0.09 } as const;
const BOARD = { pad: 0.32, rim: 0.085, round: 0.24, line: 0.08, foot: 0.16 } as const;

export const boardStyle = (u: number): CSSProperties => ({
  boxSizing: "border-box",
  background: INK.slate,
  border: `${u * BOARD.rim}px solid ${INK.steel}`,
  borderRadius: u * BOARD.round,
  boxShadow: `0 0 0 ${u * BOARD.line}px ${INK.plumDeep}, 0 ${u * BOARD.foot}px 0 ${u * 0.06}px ${INK.plumDeep}`,
});

/** The seam across a dark flap, behind what is on it: a pale line over the letters reads as one struck through them. */
export const SEAM = `linear-gradient(color-mix(in srgb, ${INK.slate} 55%, transparent) 0 0) 50% / 100% 2px no-repeat`;

const CSS = `@keyframes lt-flap { from { transform: none } 50% { transform: scaleY(.06) } to { transform: none } }
@keyframes lt-flap-says { from { opacity: 0 } to { opacity: 1 } }
@keyframes lt-flap-said { from { opacity: 1 } to { opacity: 0 } }
@keyframes lt-board-by { from { transform: translateX(var(--from)) } to { transform: translateX(var(--to)) } }
.lt-flaps { display: flex; gap: calc(var(--u) * ${FLAP.gap}) }
.lt-flap { position: relative; display: grid; place-items: center; flex: none; box-sizing: border-box; width: var(--u); height: calc(var(--u) * ${FLAP.h}); border: 1.5px solid ${INK.plum}; border-radius: calc(var(--u) * ${FLAP.round}); background: ${SEAM}, linear-gradient(color-mix(in srgb, ${INK.white} 5.5%, ${INK.plumDeep}) 50%, ${INK.plumDeep} 50%); color: ${INK.bone}; font-family: var(--font-display); font-weight: 800; font-style: italic; font-size: calc(var(--u) * ${FLAP.font}); line-height: 1; overflow: hidden }
.lt-flap:not([data-c], :has(*)) { opacity: .55 }
.lt-flap > i { grid-area: 1 / 1; font-style: inherit }
.lt-flap[data-c]::before, .lt-flap > i::before { content: attr(data-c) }`;

/** One flap turning from one letter to another: neither is seen as it stands on its edge. */
function Turning(props: { readonly was: string; readonly says: string; readonly at: number; readonly ms: number }) {
  const { was, says, at, ms } = props;
  const half = at + ms / 2;
  return (
    <span className="lt-flap" style={{ animation: `lt-flap ${ms}ms linear ${at}ms both` }}>
      {was !== " " && <i data-c={was} style={{ animation: `lt-flap-said 1ms ${half}ms both` }} />}
      {says !== " " && <i data-c={says} style={{ animation: `lt-flap-says 1ms ${half}ms both` }} />}
    </span>
  );
}

/**
 * A row of flaps saying `text`, padded with blank ones to `cells`. `turns`: how long after it is drawn the first of them
 * turns to its letter, one after another from the left, from what the row said before (`from`; blank without it); null: it
 * is there, and turns for nothing. A row that comes to say something else turns the flaps that differ, at once. `runs`:
 * how long after the first the last sets out. `rate`: what every time is multiplied by. `u`: how wide a flap is; without
 * it, as wide as the page's sheet says (`--u`). The letters are seen alone: who draws a row says it to a screen reader.
 */
export function Flaps(props: { readonly text: string; readonly u?: number; readonly cells?: number; readonly turns?: number | null; readonly from?: string; readonly runs?: number; readonly rate?: number }) {
  const { turns = null, rate = 1, runs = RUNS_MS } = props;
  const text = props.text.toUpperCase();
  const [said, say] = useState({ was: (props.from ?? "").toUpperCase(), now: text, later: false });
  // What it said is known only here, and the row is drawn with it on the same frame.
  if (said.now !== text) say({ was: said.now, now: text, later: true });
  const letters = [...text.padEnd(props.cells ?? 0)];
  const step = runs / Math.max(1, letters.length - 1);
  return (
    <span aria-hidden="true" className="lt-flaps" style={props.u === undefined ? undefined : { ["--u" as string]: `${props.u}px` }}>
      {letters.map((c, i) => {
        const was = said.was[i] ?? " ";
        if (turns !== null && was !== c) return <Turning key={`${i}${was}>${c}`} was={was} says={c} at={((said.later ? 0 : turns) + i * step) * rate} ms={TURN_MS * rate} />;
        return <span key={`${i}${c}`} className="lt-flap" data-c={c === " " ? undefined : c} />;
      })}
    </span>
  );
}

/** The keyframes every row of flaps needs, once on a page. */
export const FlapsCss = () => <style>{CSS}</style>;

/** How wide a row of `cells` flaps is, and the board round one row. */
export const rowWidth = (cells: number, u: number): number => cells * u * (1 + FLAP.gap) - u * FLAP.gap;
const boardSize = (cells: number, u: number): { readonly w: number; readonly h: number } => ({ w: rowWidth(cells, u) + 2 * u * (BOARD.pad + BOARD.rim), h: u * (FLAP.h + 2 * (BOARD.pad + BOARD.rim)) });

/** How long before he stands there he is heard: his voice is at its loudest as his line and his plates come. */
const VOICE_MS = 550;
/** The tune of Doctor Sulfur's organ as he comes: how far apart its notes are, ms, and how high each is. */
const ORGAN = { beat: 330, tune: [1, 1.5, 0.75, 1.5, 1.12, 1.68, 0.75, 1.68] } as const;
/** So many wagons are heard to stand as they are cast, in shares of its way to its line, from when it is on the page (`CASTS_FROM`). */
const CASTS = { n: 5, from: 0.045, each: 0.05 } as const;
const FLAPS_HEARD = { name: { sound: "board.flap" satisfies TrainSound }, small: { sound: "board.flap" satisfies TrainSound, gain: -9, rate: 1.2 } } as const satisfies Readonly<Record<string, SoundAsk>>;

/** Under a moon her train runs low (layout.tsx), and the board has only the row of its plates to stand in: it goes by before them. */
const OVER_PLATES: CSSProperties = { zIndex: 1 };
/** How wide a flap is: a boss's name as large as the page has room for, a hard fight's foe smaller. */
const FLAP_AT = { desk: { boss: 46, hard: 27 }, phone: { boss: 24, hard: 16 } } as const;

type At = { readonly left: number; readonly right: number; /** Where the first of the foes stands: a board that stands still stands clear of him. */ readonly clear: number; /** The ground it stands on: from the rail's plates down to the hand's rack, which its posts go behind. */ readonly top: number; readonly foot: number };

/** The board with a name on it, going by from the left as the land does. */
function Passing(props: { readonly name: string; readonly how: Coming["how"]; readonly board: NonNullable<Coming["board"]>; readonly at: At; readonly phone: boolean; readonly onGone: () => void }) {
  const { board, how } = props;
  const cells = [...props.name].length;
  const wide = (board.stands ? props.at.clear : props.at.right) - props.at.left;
  const u = Math.min(FLAP_AT[props.phone ? "phone" : "desk"][how === "hard" ? "hard" : "boss"], (0.9 * wide) / (cells * (1 + FLAP.gap) + 1));
  const { w, h } = boardSize(cells, u);
  // On the open ground, over the middle of it, so its posts are seen to stand.
  const y = props.at.top + Math.max(0, 0.36 * (props.at.foot - props.at.top) - h / 2);
  useEffect(() => {
    const heard = setTimeout(() => sounds(how === "hard" ? FLAPS_HEARD.small : FLAPS_HEARD.name), board.from + Math.max(0, board.turns ?? 0));
    const gone = setTimeout(props.onGone, board.from + board.ms);
    return () => {
      clearTimeout(heard);
      clearTimeout(gone);
    };
  }, []);
  const moves: CSSProperties = board.stands ? { left: props.at.left + (wide - w) / 2 } : { left: props.at.left, ["--from" as string]: `${-w - u}px`, ["--to" as string]: `${wide + u}px`, animation: `lt-board-by ${board.ms}ms linear ${board.from}ms both`, willChange: "transform" };
  const post = (share: number) => <span style={{ position: "absolute", left: w * share - (share > 0.5 ? 0.36 * u : 0), top: -0.3 * u, width: 0.36 * u, height: props.at.foot - y + 0.3 * u, background: INK.slate, border: `${Math.max(1.5, 0.065 * u)}px solid ${INK.plumDeep}`, boxSizing: "border-box" }} />;
  return (
    <div data-name-board={how} style={{ position: "absolute", top: y, width: w, height: h, ...moves }}>
      {post(0.12)}
      {post(0.88)}
      <div style={{ ...boardStyle(u), position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
        <Flaps text={props.name} u={u} turns={board.turns === null ? null : board.from + board.turns} />
      </div>
    </div>
  );
}

/**
 * The name of the one a fight is about, as he comes into it: once, as the fight's page comes. A press that goes on with
 * the fight takes the board away with it.
 */
export function NameBoard(props: { readonly m: Parameters<typeof comingIn>[0]; readonly enc: Parameters<typeof comingIn>[1]; readonly day: number; readonly opens: boolean; readonly at: At; readonly phone: boolean; readonly onGone: () => void }) {
  const { m, enc, day } = props;
  const store = useStore();
  const [by] = useState(() => (props.opens && !store.clock.frozen() ? comingIn(m, enc, day) : null));
  const board = by?.board ?? null;
  const [gone, setGone] = useState(board === null);
  const pressed = m.shell.hurried === true;
  const boss = enc.enemies[0];
  const over = (): void => {
    setGone(true);
    props.onGone();
  };
  useEffect(() => {
    if (board === null) props.onGone();
    if (by !== null && by.how !== "hard") comesNow(enc.case.id as string, fightOf(m, day), store.sessionMode() === "run");
  }, []);
  // He is heard as he comes up beside her: at once where a press has him there.
  const heard = useRef(false);
  useEffect(() => {
    if (by === null || by.how === "hard" || boss === undefined || heard.current) return;
    const at = setTimeout(() => {
      heard.current = true;
      sounds(voiceOf(String(boss.enemy), { dip: 6 }));
      // Her first bet is set down as she draws level (rail/pot.ts).
      if (by.how === "boat") sounds({ sound: "scrip.in", after: pressed ? 0 : VOICE_MS, gain: -2 });
      // A low bell as he stands in the moon, and says his line.
      if (by.how === "rises") sounds({ sound: "goes.bell", after: pressed ? 0 : VOICE_MS - SETTLES_MS, rate: 0.5, dip: 6 });
    }, pressed ? 0 : Math.max(0, by.beside - VOICE_MS));
    return () => clearTimeout(at);
  }, [pressed]);
  // His fairground organ is heard long before he is there, low note and high, nearer and nearer.
  useEffect(() => {
    if (by === null || by.how !== "wagon" || pressed || by.beside === 0) return;
    const late = by.beside < 1500 ? 0 : 0.22 * by.beside;
    const at = setTimeout(() => {
      const every = ORGAN.beat, n = Math.floor((by.beside - VOICE_MS - late) / every);
      for (let i = 0; i < n; i++) sounds({ sound: i % 2 === 0 ? "voice.tuba" : "voice.horn", after: every * i, rate: ORGAN.tune[i % ORGAN.tune.length]!, gain: -16 + (12 * i) / n });
    }, late);
    return () => clearTimeout(at);
  }, [pressed]);
  // What casts a train as it comes is heard at it, wagon by wagon (rail/copies.ts), unless a press has it all there.
  useEffect(() => {
    if (by === null || by.how !== "casts" || pressed) return;
    // It stands level as it says its line (rail/arrival.ts).
    const comes = by.beside - SETTLES_MS;
    const at = setTimeout(() => {
      sounds({ sound: "fire.catch", rate: 0.75, gain: -3 });
      for (let i = 0; i < CASTS.n; i++) sounds({ sound: "train.couple", after: Math.round((CASTS.from + CASTS.each * i) * comes), rate: 0.8 + 0.05 * i, gain: -6 });
    }, CASTS_FROM * comes);
    return () => clearTimeout(at);
  }, [pressed]);
  // The moon comes up behind her with a cold breath.
  useEffect(() => {
    if (by?.how === "rises" && by.beside > 0) sounds({ sound: "voice.cold", rate: 0.7, dip: 4 });
  }, []);
  useEffect(() => {
    if (pressed && !gone) over();
  }, [pressed]);
  if (by === null || board === null || gone || pressed || boss === undefined) return null;
  return (
    <div style={{ position: "absolute", left: props.at.left, width: props.at.right - props.at.left, top: 0, height: props.at.foot, overflow: "hidden", pointerEvents: "none", ...(by.how === "rises" ? OVER_PLATES : {}) }}>
      <FlapsCss />
      <Passing name={boss.name} how={by.how} board={board} at={{ ...props.at, left: 0, right: props.at.right - props.at.left, clear: props.at.clear - props.at.left }} phone={props.phone} onGone={over} />
    </div>
  );
}
