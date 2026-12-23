// The title: the name, the ways to begin and to go on, under Hard and Regular one line of what each changes, and nothing
// told (own.md; the lead, 2026-12-23). Behind it both ships as the game has them, one still picture (title.webp, which
// test/site.check.mjs --title takes). It is drawn in Node too, before the script has come, so nothing here reads the window
// while it renders. No orange on black, here or anywhere in the game: what is pressed first is as pale as what is hers (the
// owner, by the lead, 2026-12-23). The colours are the look's: play/grid/pieces/palette.js, by theme.ts.

import { useEffect, useState } from "react";
import { RECORD_NOTICE } from "../../../packages/protocol/src/runlog/words.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Difficulty, ViewProps } from "../../../packages/shell/src/game.ts";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import type { Shape } from "./engine.ts";
import { MENU, fetched, whole } from "./play.tsx";
import picture from "./title.webp";

const CSS = `
.sa-title{color:var(--game-white);background:var(--game-night) url(${picture}) 50% 30%/cover no-repeat}
.sa-title .sa-in{position:absolute;inset:0;padding:clamp(18px,6vh,64px) clamp(24px,5vw,90px);display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;gap:clamp(8px,2vh,20px);box-sizing:border-box}
.sa-title h1{font:700 clamp(44px,14vh,132px)/.9 var(--font-display);margin:0;letter-spacing:normal;text-transform:none}
.sa-title p{margin:0;max-width:34em;font-size:clamp(15px,2.4vh,21px);line-height:1.35}
.sa-title .sa-go{display:flex;gap:12px;flex-wrap:wrap;align-items:stretch}
.sa-title button{text-transform:none;letter-spacing:normal;font:700 clamp(18px,2.8vh,24px)/1.1 var(--font-display);padding:12px 20px;text-align:left;display:grid;gap:3px;align-content:start}
.sa-title button small{font:500 14px/1.25 var(--font-body)}
.sa-title .sa-first{background:var(--game-first);color:var(--game-dark);border-color:var(--game-white)}
.sa-title .sa-say{font-size:15px}
`;

// The two lines are the lead's words, 2026-12-23; they are true of play/grid/shadow/page.js `thinks`.
const WAYS = [
  { v: "hard", label: "Hard", line: "He looks as far ahead as you do." },
  { v: "regular", label: "Regular", line: "He looks one turn ahead." },
] as const satisfies readonly { readonly v: Difficulty; readonly label: string; readonly line: string }[];

export function Title({ box, model, send }: ViewProps<Shape>) {
  const store = useStore();
  const { words } = store.game;
  const { save } = model.shell;
  const saved = save.kind === "ok";
  /** How hard the run would be that takes the place of the saved one: asked for once more before it is given up. */
  const [sure, setSure] = useState<Difficulty | null>(null);
  useEffect(fetched, []);
  const start = (difficulty: Difficulty): void => send({ kind: "newRun", difficulty, variant: null });
  return (
    <div className="sa-title" data-region="title" style={whole(box)}>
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
                {save.won === true ? "See the end again" : "Continue"}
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
        {store.recordNotice && <p className="sa-say">{RECORD_NOTICE}</p>}
      </div>
    </div>
  );
}
