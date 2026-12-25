// What the game remembers of his runs, as a game's pages place it (session/past.ts; the owner, 2026-12-22: "I want to
// try streaking on these runs."): his wins in a row on a difficulty, by NEW RUN (`StreakLine`); his last runs as a row
// of marks (`LastRuns`); on an ending, what the run did to the count (`EndLine`) and what beat him (`BeatBy`). Each draws
// nothing where there is nothing to say: a browser that never finished a run sees none of them. The shell's own title,
// new-run page and ending place them already.

import type { CSSProperties } from "react";
import { useSyncExternalStore } from "react";
import type { Difficulty } from "../game.ts";
import { useAsLeft } from "../app/as-left.ts";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import type { KeptRun } from "../kept/shelf.ts";
import type { PastRun } from "../session/past.ts";
import { DIFFICULTIES, endLine, givesUpLine, PAST_RUNS, pastRunWords, streakLine } from "../session/past.ts";
import { PHONE } from "../theme/css.ts";
import { TipButton } from "./Button.tsx";
import { FoePicture } from "./Foe.tsx";
import { struck } from "./struck-out.tsx";
import type { TipWords } from "./Tip.tsx";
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
/** A mark's box on a desk, in design px, and its drawing's in it; `newest`: the last run's. A phone's box is a finger's. */
const MARK_PX = { side: 20, sign: 14 } as const;
const NEWEST_PX = { side: 26, sign: 19 } as const;
/** How many marks stand in a line on a phone, each a finger wide. */
const PHONE_MARKS = 5;

/** A mark a press opens: framed, so that it looks it, and all of its box takes the press. */
const pressed = (side: number, at: boolean): CSSProperties => ({ width: side, height: side, minWidth: 0, minHeight: 0, padding: 0, flex: "none", display: "inline-flex", alignItems: "center", justifyContent: "center", ...(at ? { outline: "2px solid var(--focus)", outlineOffset: -2 } : {}) });

/** A run as a tick or a cross: with `onClick` a button (a run he kept: it opens), `at` the one that is open. */
export function RunMark(props: { readonly won: boolean; readonly words: TipWords; readonly side: number; readonly sign?: number; readonly at?: boolean; readonly control?: string; readonly onClick?: () => void }) {
  const { won, words, side, onClick } = props, sign = props.sign ?? MARK_PX.sign;
  const tip = useTip(words);
  const names = { "aria-label": `${words.title}. ${words.line}`.trim(), "data-past-run": won ? "won" : "lost" } as const;
  const drawn = (
    <svg aria-hidden="true" viewBox="0 0 16 16" width={sign} height={sign} fill="none" stroke="currentColor" strokeWidth={won ? 2.6 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d={MARK[won ? "won" : "lost"]} />
    </svg>
  );
  if (onClick !== undefined)
    return (
      <TipButton words={words} {...names} data-control={props.control} aria-pressed={props.at} onClick={onClick} style={pressed(side, props.at === true)}>
        {drawn}
      </TipButton>
    );
  return (
    <span {...tip} {...names} role="img" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: side, height: side, flex: "none", opacity: won ? 1 : 0.7 }}>
      {drawn}
    </span>
  );
}

/** How far apart, in ms, the two clocks may stand that a run's mark and its log were dated by, of a run from before a mark named its run. */
const SAME_MS = 5000;
/** The run he kept that a mark stands for, or null. */
function keptOf(run: PastRun, kept: readonly KeptRun[]): KeptRun | null {
  const of = run.run === undefined ? kept.find((k) => run.at !== null && k.endedAt !== null && k.difficulty === run.difficulty && k.result === (run.won ? "won" : "lost") && Math.abs(Date.parse(k.endedAt) - Date.parse(run.at)) < SAME_MS) : kept.find((k) => k.runId === run.run);
  return of ?? null;
}

/**
 * What a row of his last runs has in it: the marks, the oldest first, each with the run he kept that it stands for, and the
 * runs he kept that have no mark among them (`more`), oldest first. `most`: how many marks there is room for; `gives`: how
 * many of them give their place to the button for `more` (`MoreKept`). `shows`: a run that a game's own row has a mark for.
 */
export function useLastRuns(most: number, { shows = () => true, gives = 1 }: { readonly shows?: (run: PastRun) => boolean; readonly gives?: number } = {}): { readonly marks: readonly { readonly run: PastRun; readonly kept: KeptRun | null }[]; readonly more: readonly KeptRun[] } {
  const { past, shelf } = useStore();
  const kept = useSyncExternalStore(shelf.subscribe, shelf.runs, shelf.runs);
  const all = past.last.filter(shows).map((run) => ({ run, kept: keptOf(run, kept) }));
  const outside = (n: number): readonly KeptRun[] => kept.filter((k) => !all.slice(0, n).some((m) => m.kept === k));
  const shown = outside(most).length > 0 ? most - gives : most;
  return { marks: all.slice(0, shown).reverse(), more: outside(shown) };
}

/** The runs he kept that have no mark in the row, as one button before it, "+3": it opens the newest of them. */
export function MoreKept(props: { readonly runs: readonly KeptRun[]; readonly style?: CSSProperties | undefined }) {
  const store = useStore(), phone = useForm() === "phone", { runs } = props, side = phone ? PHONE.tap : MARK_PX.side;
  const newest = runs.at(-1);
  return newest === undefined ? null : (
    <TipButton words={{ title: `${runs.length} more you kept`, line: "Runs from before these." }} data-control="kept-more" onClick={() => store.openKept(newest.runId)} style={{ ...pressed(side, false), width: "auto", minWidth: side, padding: "0 3px", fontSize: phone ? "var(--fs-md)" : 13, letterSpacing: "normal", ...props.style }}>
      +{runs.length}
    </TipButton>
  );
}

/**
 * His last runs in one line, the newest at the right and a little larger, each a mark whose tooltip says when it ended, how,
 * how far it got and what beat it (the owner, 2026-12-24). The mark of a run he kept is a button and opens its page
 * (kept/Layer.tsx); the ones he kept that have no mark here stand before them as one, and none falls out of reach.
 * `named`: "Last runs" stands before them, for a page that says nothing else of them (a player's three runs, 2026-12-23: a
 * tick under "Your first win on Hard." told him nothing). `most`: how many marks there is room for, "+3" among them.
 */
export function LastRuns(props: { readonly named?: boolean; readonly most?: number; readonly style?: CSSProperties | undefined }) {
  const store = useStore();
  const phone = useForm() === "phone";
  const { marks, more } = useLastRuns(props.most ?? (phone ? PHONE_MARKS : PAST_RUNS + 1));
  if (marks.length === 0 && more.length === 0) return null;
  const side = phone ? PHONE.tap : MARK_PX.side;
  return (
    <div role="group" aria-label="Your last runs, the newest last" data-region="last-runs" style={{ display: "flex", flexWrap: "nowrap", alignItems: "center", ...props.style }}>
      {props.named === true && (
        <span style={{ marginRight: 6, whiteSpace: "nowrap", fontSize: "max(var(--fs-xs), .8em)" }}>
          Last runs
        </span>
      )}
      <MoreKept runs={more} />
      {marks.map(({ run, kept: k }, i) => {
        const px = i === marks.length - 1 ? NEWEST_PX : MARK_PX;
        return <RunMark key={`${run.at ?? ""}:${i}`} won={run.won} words={pastRunWords(run)} side={phone ? side : px.side} sign={px.sign} {...(k === null ? {} : { control: `kept-${k.runId}`, onClick: () => store.openKept(k.runId) })} />;
      })}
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
  const tip = useTip({ title: by?.name ?? "", line: by?.says ?? `It beat you${said?.where == null ? "" : ` ${said.where}`}.` });
  if (by === null) return null;
  const px = props.size ?? (phone ? PHONE.tap : 64);
  return (
    <span {...tip} role="img" aria-label={by.says ?? `${by.name} beat you`} data-region="beat-by" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: phone ? "var(--fs-md)" : "var(--fs-xl)", ...(phone ? { minHeight: PHONE.tap } : {}), ...props.style }}>
      {by.foe !== null && <FoePicture foe={by.foe} px={px} />}
      <span>{struck(by.name)}</span>
    </span>
  );
}

/** On the new-run page: the run a new one gives up, and the wins in a row that ends, said before he presses START. */
export function GivesUp(props: { readonly style?: CSSProperties | undefined }) {
  useSnap();
  // While this page stands for a fight that is on its way (app/turn.ts), the run just begun is none to give up.
  const store = useStore(), run = useAsLeft(() => store.givesUp());
  return run === null ? null : (
    <p className="small" data-region="replaces-save" style={{ ...LINE, maxWidth: "36em", textAlign: "center", ...props.style }}>
      {givesUpLine(run)}
    </p>
  );
}
