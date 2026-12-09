// The shell's new-run page, for a game that gives none (game.ts `Views.newRun`): Regular or Hard. A game shows one
// tuning (the maintainer's ruling for every game, 2026-12-08, from the owner's "we shouldn't have two selectors", BRIEF
// 5.19): only a game whose manifest says it is still in tuning (`inTuning`) offers its named tunings here, preselected
// from the page's address, the saved run's, or the game's default (ShellState.variant). Otherwise a variant is played by
// the page's address (`?variant=`) alone, for the harness's own tests. START begins the run; BACK returns to the title.
// A browser that never started a recorded run of the game is told, once, that runs are recorded.

import { useState } from "react";
import { RECORD_NOTICE } from "../../../protocol/src/runlog/words.ts";
import type { Difficulty } from "../game.ts";
import { useSnap, useStore } from "./context.tsx";

const DIFFICULTIES: readonly { readonly v: Difficulty; readonly label: string; readonly line: string }[] = [
  { v: "regular", label: "REGULAR", line: "Play at normal difficulty." },
  { v: "hard", label: "HARD", line: "Harder fights and less healing." },
];

export function NewRun() {
  const store = useStore();
  const snap = useSnap();
  const variants = store.game.engine.variants;
  const [difficulty, setDifficulty] = useState<Difficulty>("regular");
  const [variant, setVariant] = useState<string | null>(snap.shell.variant);
  return (
    <div data-region="new-run" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", gap: 18, padding: 24 }}>
      <h2 style={{ fontSize: "var(--fs-xl)" }}>{store.game.words.title}</h2>
      <div className="row" role="radiogroup" aria-label="Difficulty" style={{ gap: 10 }}>
        {DIFFICULTIES.map((d) => (
          <button key={d.v} type="button" role="radio" aria-checked={difficulty === d.v} aria-label={`${d.label}: ${d.line}`} data-selected={difficulty === d.v ? "true" : undefined} data-setting={`difficulty-${d.v}`} onClick={() => setDifficulty(d.v)}>
            {d.label}
          </button>
        ))}
      </div>
      {store.inTuning && variants.length > 1 && (
        <div className="row" role="radiogroup" aria-label="Tuning" style={{ gap: 10 }}>
          {variants.map((v) => (
            <button key={v.name} type="button" role="radio" aria-checked={variant === v.name} data-selected={variant === v.name ? "true" : undefined} data-setting={`variant-${v.name}`} onClick={() => setVariant(v.name)}>
              {v.title.toUpperCase()}
            </button>
          ))}
        </div>
      )}
      {/* Once, before this browser's first recorded run of the game, where the page records (docs/yard/site/DESIGN.md 4.4). */}
      {store.recordNotice && (
        <p className="small" data-region="record-notice" style={{ margin: 0, maxWidth: "36em", textAlign: "center" }}>
          {RECORD_NOTICE}
        </p>
      )}
      <div className="row" style={{ gap: 10 }}>
        <button type="button" data-control="back" onClick={() => store.send({ kind: "title" })}>
          BACK
        </button>
        <button type="button" data-control="start" data-move-on="start" onClick={() => store.send({ kind: "newRun", difficulty, variant })}>
          START
        </button>
      </div>
    </div>
  );
}
