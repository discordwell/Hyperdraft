// A station board: rows of flaps on a slate board with a steel rim, each letter on a flap of its own, and a flap that is
// to say something else turns to it. The one a boss's name comes on stands beside the line on two posts, and goes by with
// the land (`NameBoard`; arrival.ts has its times): between the page and the two trains, over nothing that is pressed.

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { SoundAsk } from "../../../packages/shell/src/game.ts";
import type { TrainSound } from "../audio/sounds.ts";
import type { Coming } from "./arrival.ts";
import { comesNow, comingIn, fightOf } from "./arrival.ts";
import { INK } from "./skin.tsx";
import { sounds } from "./heard-now.ts";
import { voiceOf } from "./heard.ts";

/** How long one flap takes to turn over, and how much later than the one before it each sets out, for a row of so many. */
const TURN_MS = 150;
const RUNS_MS = 290;
const step = (cells: number): number => RUNS_MS / Math.max(1, cells - 1);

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

const CSS = `@keyframes lt-flap { from { transform: none } 50% { transform: scaleY(.06) } to { transform: none } }
@keyframes lt-flap-says { from { opacity: 0 } to { opacity: 1 } }
@keyframes lt-board-by { from { transform: translateX(var(--from)) } to { transform: translateX(var(--to)) } }
.lt-flap { position: relative; display: grid; place-items: center; box-sizing: border-box; border: 1.5px solid ${INK.plum}; background: ${INK.plumDeep}; color: ${INK.bone}; font-family: var(--font-display); font-weight: 800; font-style: italic; line-height: 1; overflow: hidden }
.lt-flap::before { content: ""; position: absolute; inset: 0 0 50%; background: color-mix(in srgb, ${INK.white} 5.5%, transparent) }
.lt-flap::after { content: ""; position: absolute; left: 0; right: 0; top: calc(50% - 1px); height: 2px; background: color-mix(in srgb, ${INK.slate} 55%, transparent) }`;

/**
 * A row of flaps saying `text`, padded with blank ones to `cells`. `turns`: how long after it is drawn the first of them
 * turns to its letter, one after another from the left; null: they have. A row that comes to say something else turns the
 * flaps that differ.
 */
export function Flaps(props: { readonly text: string; readonly u: number; readonly cells?: number; readonly turns?: number | null }) {
  const { u, turns = null } = props;
  const [first] = useState(props.text);
  const letters = [...props.text.toUpperCase().padEnd(props.cells ?? 0)];
  return (
    <span aria-hidden="true" style={{ display: "flex", gap: u * FLAP.gap }}>
      {letters.map((c, i) => {
        const after = turns ?? (props.text === first ? null : 0);
        const at = after === null ? null : after + i * step(letters.length);
        return (
          <span key={`${i}${c}`} className="lt-flap" style={{ width: u, height: u * FLAP.h, fontSize: u * FLAP.font, borderRadius: u * FLAP.round, ...(c === " " ? { opacity: 0.55 } : at === null ? {} : { animation: `lt-flap ${TURN_MS}ms linear ${at}ms both` }) }}>
            {c !== " " && <span style={at === null ? undefined : { animation: `lt-flap-says 1ms ${at + TURN_MS / 2}ms both` }}>{c}</span>}
          </span>
        );
      })}
    </span>
  );
}

/** The keyframes every row of flaps needs, once on a page. */
export const FlapsCss = () => <style>{CSS}</style>;

/** How wide a row of `cells` flaps is, and the board round one row. */
export const rowWidth = (cells: number, u: number): number => cells * u * (1 + FLAP.gap) - u * FLAP.gap;
const boardSize = (cells: number, u: number): { readonly w: number; readonly h: number } => ({ w: rowWidth(cells, u) + 2 * u * (BOARD.pad + BOARD.rim), h: u * (FLAP.h + 2 * (BOARD.pad + BOARD.rim)) });

/** How long before he stands there he is heard: as long as it takes him to say who he is. */
const VOICE_MS = 700;
const FLAPS_HEARD = { name: { sound: "board.flap" satisfies TrainSound }, small: { sound: "board.flap" satisfies TrainSound, gain: -9, rate: 1.2 } } as const satisfies Readonly<Record<string, SoundAsk>>;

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
    }, pressed ? 0 : Math.max(0, by.beside - VOICE_MS));
    return () => clearTimeout(at);
  }, [pressed]);
  useEffect(() => {
    if (pressed && !gone) over();
  }, [pressed]);
  if (by === null || board === null || gone || pressed || boss === undefined) return null;
  return (
    <div style={{ position: "absolute", left: props.at.left, width: props.at.right - props.at.left, top: 0, height: props.at.foot, overflow: "hidden", pointerEvents: "none" }}>
      <FlapsCss />
      <Passing name={boss.name} how={by.how} board={board} at={{ ...props.at, left: 0, right: props.at.right - props.at.left, clear: props.at.clear - props.at.left }} phone={props.phone} onGone={over} />
    </div>
  );
}
