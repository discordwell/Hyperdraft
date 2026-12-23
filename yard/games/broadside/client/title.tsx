// The title: the name, the ways to begin and to go on, under Hard and Regular one line of what each changes, and nothing
// told (own.md; the lead, 2026-12-23). Behind it both ships as the game has them (play.tsx). It is drawn in Node too, before
// the script has come, so nothing here reads the window while it renders, and its buttons stand there then as they do after:
// a press is kept, and one sees that it was (packages/shell/src/app/early.ts). No orange on black, here or anywhere in the game: what is pressed first is as pale as what is hers (the
// owner, by the lead, 2026-12-23). The colours are the look's: play/grid/pieces/palette.js, by theme.ts.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { RECORD_NOTICE } from "../../../packages/protocol/src/runlog/words.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Difficulty, ViewProps } from "../../../packages/shell/src/game.ts";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import type { Shape } from "./engine.ts";
import { plate } from "../play/grid/pieces/plate.js";
import { placeOf, savedRun } from "./saved.ts";
import { MENU } from "./window.ts";

const CSS = `
.sa-title{position:absolute;inset:0;color:var(--game-white)}
.sa-title .sa-in{position:absolute;inset:0;padding:clamp(18px,6vh,64px) clamp(24px,5vw,90px);display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;gap:clamp(8px,2vh,20px);box-sizing:border-box}
.sa-title h1{font:700 clamp(44px,14vh,132px)/.9 var(--font-display);margin:0;letter-spacing:normal;text-transform:none}
.sa-title p{margin:0;max-width:34em;font-size:clamp(15px,2.4vh,21px);line-height:1.35}
.sa-title .sa-go{display:flex;gap:12px;flex-wrap:wrap;align-items:stretch}
.sa-title button{text-transform:none;letter-spacing:normal;font:700 clamp(18px,2.8vh,24px)/1.1 var(--font-display);padding:12px 20px;text-align:left;display:grid;gap:3px;align-content:start;border:1px solid;--plate:var(--game-sea);--lit:var(--game-line);--seam:var(--game-line);--cut:11px}
${plate(".sa-title button")}
.sa-title button:not(:has(small)){align-content:center}
.sa-title button small{font:500 clamp(14px,1.2vw,16px)/1.25 var(--font-body)}
.sa-title .sa-first{--plate:var(--game-first);--lit:#fff;--seam:var(--game-pale);color:var(--game-dark)}
.sa-title.sa-leaves{pointer-events:none;animation:sa-leaves .3s ease-out forwards}
@keyframes sa-leaves{to{opacity:0}}
.sa-title .sa-say{font-size:clamp(15px,1.2vw,16px);min-height:1.35em;max-width:none}
[data-early] button{opacity:1!important;cursor:pointer}
[data-early] [data-kept-press]{outline:3px solid var(--game-blue);outline-offset:2px}
`;

// The two lines are the lead's words, 2026-12-23; they are true of play/grid/shadow/page.js `thinks`.
const WAYS = [
  { v: "hard", label: "Hard", line: "He looks as far ahead as you do." },
  { v: "regular", label: "Regular", line: "He looks one turn ahead." },
] as const satisfies readonly { readonly v: Difficulty; readonly label: string; readonly line: string }[];

export function Title({ model, send }: ViewProps<Shape>) {
  const store = useStore();
  const { words } = store.game;
  const { save } = model.shell;
  const saved = save.kind === "ok";
  /** How hard the run would be that takes the place of the saved one: asked for once more before it is given up. */
  const [sure, setSure] = useState<Difficulty | null>(null);
  /** Where the saved run stands. It has its line from the first, for the page before the script does not know it yet. */
  const [place, setPlace] = useState("");
  useEffect(() => {
    const run = saved ? savedRun(store.game as never) : null;
    setPlace(run === null ? "" : placeOf(run));
  }, [store, saved]);
  const start = (difficulty: Difficulty): void => send({ kind: "newRun", difficulty, variant: null });
  // When a run begins the words go out over the ship that stays (play.tsx): what React takes away at once is left there as a picture of itself.
  const page = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const at = page.current!;
    const over = at.parentElement;
    return () => {
      const last = at.cloneNode(true) as HTMLElement;
      for (const e of [last, ...last.querySelectorAll<HTMLElement>("*")]) for (const k of Object.keys(e.dataset)) delete e.dataset[k];
      last.classList.add("sa-leaves");
      last.inert = true;
      last.addEventListener("animationend", () => last.remove());
      if (over?.isConnected) over.append(last);
    };
  }, []);
  return (
    <div className="sa-title" data-region="title" ref={page}>
      <style>{CSS}</style>
      <div className="sa-in">
        <h1>{words.title}</h1>
        {sure !== null ? (
          <>
            <p>A new run ends the saved one.</p>
            <div className="sa-go">
              <button type="button" data-control="start-anyway" onClick={() => start(sure)}>Start a new run</button>
              <button type="button" className="sa-first" data-control="keep" onClick={() => setSure(null)}>Keep the saved run</button>
            </div>
          </>
        ) : (
          <div className="sa-go">
            {saved && (
              <button type="button" className="sa-first" data-control="continue" onClick={() => send({ kind: "continue" })}>
                {save.won === true ? "See the end again" : <>Continue<small>{place || "\u00a0"}</small></>}
              </button>
            )}
            {WAYS.map((w, i) => (
              <button key={w.v} type="button" className={!saved && i === 0 ? "sa-first" : ""} data-control={`new-${w.v}`} onClick={() => (saved && save.won !== true ? setSure(w.v) : start(w.v))}>
                {saved ? `New run, ${w.label}` : w.label}
                <small>{w.line}</small>
              </button>
            ))}
            <button type="button" data-control="settings" onClick={() => send({ kind: "drawer", open: MENU })}>Settings</button>
          </div>
        )}
        {save.kind === "stale" && <SaveRefused save={save} />}
        {/* It has its line from the first, for the page before the script does not know yet whether it is said. */}
        <p className="sa-say">{store.recordNotice && RECORD_NOTICE}</p>
      </div>
    </div>
  );
}
