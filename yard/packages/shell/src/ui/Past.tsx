// What the game remembers of his runs, as a game's pages place it (session/past.ts; the owner, 2026-12-22: "I want to
// try streaking on these runs."): his wins in a row on a difficulty, by NEW RUN (`StreakLine`); his last runs as a row
// of marks (`LastRuns`); on an ending, what the run did to the count (`EndLine`) and what beat him (`BeatBy`). Each draws
// nothing where there is nothing to say: a browser that never finished a run sees none of them. The shell's own title,
// new-run page and ending place them already.

import type { CSSProperties } from "react";
import { useRef } from "react";
import type { Difficulty } from "../game.ts";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import type { GivenUp, PastRun } from "../session/past.ts";
import { DIFFICULTIES, endLine, givesUpLine, pastRunWords, streakLine } from "../session/past.ts";
import { PHONE } from "../theme/css.ts";
import { FoePicture } from "./Foe.tsx";
import { useTip } from "./Tip.tsx";

const LINE: CSSProperties = { margin: 0, textWrap: "balance" };

/**
 * His wins in a row on `difficulty`; with none named, on the one he started last, else the other where that one has
 * nothing to say. With one named (a page that picks), a difficulty with nothing to say keeps the other's room, so START
 * stands still under the finger that picks.
 */
export function StreakLine(props: { readonly difficulty?: Difficulty; readonly style?: CSSProperties | undefined }) {
  const store = useStore();
  const { streaks } = store.past;
  const says = (d: Difficulty) => streakLine(streaks[d], d);
  const line = props.difficulty === undefined ? [store.lastDifficulty, ...DIFFICULTIES].map(says).find((l) => l !== null) : says(props.difficulty);
  if (line != null)
    return (
      <p data-region="streak" style={{ ...LINE, ...props.style }}>
        {line}
      </p>
    );
  return props.difficulty !== undefined && DIFFICULTIES.some((d) => says(d) !== null) ? <p aria-hidden="true" style={{ ...LINE, ...props.style }}>{"\u00a0"}</p> : null;
}

/** A mark's drawing in a 16 by 16 box: a tick for a run won, a cross for one lost. */
const MARK = { won: "M2.5 8.5 6.5 12.5 13.5 3.5", lost: "M4 4 12 12M12 4 4 12" } as const;
/** A mark's box, in design px: the phone's is a finger's. */
const MARK_PX = 20;
/** How many marks stand in a line on a phone, each a finger wide. */
const PHONE_MARKS = 5;

function Mark(props: { readonly run: PastRun; readonly side: number }) {
  const { run, side } = props;
  const words = pastRunWords(run);
  const tip = useTip(words);
  return (
    <span {...tip} role="img" aria-label={`${words.title}. ${words.line}`.trim()} data-past-run={run.won ? "won" : "lost"} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: side, height: side, flex: "none", opacity: run.won ? 1 : 0.7 }}>
      <svg aria-hidden="true" viewBox="0 0 16 16" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={run.won ? 2.6 : 1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d={MARK[run.won ? "won" : "lost"]} />
      </svg>
    </span>
  );
}

/**
 * His last runs in one line, newest first, each a mark whose tooltip says how it ended, how far it got and what beat it.
 * `named`: "Last runs" stands before them, for a page that says nothing else of them (a player's three runs, 2026-12-23: a
 * tick under "Your first win on Hard." told him nothing).
 */
export function LastRuns(props: { readonly named?: boolean; readonly most?: number; readonly style?: CSSProperties | undefined }) {
  const store = useStore();
  const phone = useForm() === "phone";
  const runs = store.past.last.slice(0, props.most ?? (phone ? PHONE_MARKS : undefined));
  if (runs.length === 0) return null;
  return (
    <div role="group" aria-label="Your last runs, the newest first" data-region="last-runs" style={{ display: "flex", flexWrap: "nowrap", alignItems: "center", ...props.style }}>
      {props.named === true && (
        <span style={{ marginRight: 6, whiteSpace: "nowrap", fontSize: "max(var(--fs-xs), .8em)" }}>
          Last runs
        </span>
      )}
      {runs.map((run, i) => (
        <Mark key={`${run.at ?? ""}:${i}`} run={run} side={phone ? PHONE.tap : MARK_PX} />
      ))}
    </div>
  );
}

/** On an ending: what the run did to his wins in a row. */
export function EndLine(props: { readonly style?: CSSProperties | undefined }) {
  useSnap();
  const end = useStore().ended()?.end ?? null;
  const line = end === null ? null : endLine(end);
  return line === null ? null : (
    <p data-region="run-count" style={{ ...LINE, ...props.style }}>
      {line}
    </p>
  );
}

/** On a lost run's ending: what beat him, by its picture and its name (game.ts `GameClient.runSaid`). */
export function BeatBy(props: { readonly size?: number; readonly style?: CSSProperties | undefined }) {
  useSnap();
  const phone = useForm() === "phone";
  const said = useStore().ended();
  const by = said?.by ?? null;
  const tip = useTip({ title: by?.name ?? "", line: `It beat you${said?.where == null ? "" : ` ${said.where}`}.` });
  if (by === null) return null;
  const px = props.size ?? (phone ? PHONE.tap : 64);
  return (
    <span {...tip} role="img" aria-label={`${by.name} beat you`} data-region="beat-by" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: phone ? "var(--fs-md)" : "var(--fs-xl)", ...(phone ? { minHeight: PHONE.tap } : {}), ...props.style }}>
      {by.foe !== null && <FoePicture foe={by.foe} px={px} />}
      <span>{by.name}</span>
    </span>
  );
}

/** On the new-run page: the run a new one gives up, and the wins in a row that ends, said before he presses START. */
export function GivesUp(props: { readonly style?: CSSProperties | undefined }) {
  useSnap();
  const store = useStore(), said = useRef<GivenUp | null>(null);
  // While this page stands for a fight that is on its way (app/turn.ts), the run just begun is none to give up.
  if (store.turning !== "goes") said.current = store.givesUp();
  const run = said.current;
  return run === null ? null : (
    <p className="small" data-region="replaces-save" style={{ ...LINE, maxWidth: "36em", textAlign: "center", ...props.style }}>
      {givesUpLine(run)}
    </p>
  );
}
