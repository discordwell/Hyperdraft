// The shell's new-run page, for a game that gives none (game.ts `Views.newRun`): Regular or Hard, opened on the one the
// player started last (Store.lastDifficulty, 2026-12-22). A game shows one
// tuning (the maintainer's ruling for every game, 2026-12-08, from the owner's "we shouldn't have two selectors", BRIEF
// 5.19): only a game whose manifest says it is still in tuning (`inTuning`) offers its named tunings here, preselected
// from the page's address, the saved run's, or the game's default (ShellState.variant). Otherwise a variant is played by
// the page's address (`?variant=`) alone, for the harness's own tests. START begins the run; BACK returns to the title.
// A browser that never started a recorded run of the game is told, once, that runs are recorded.
// Hard shows the game's deals (ui/Deals.tsx, 2026-12-22) on their wall, and to a player who has won on Hard lays three of
// them out in START's place: a press on one starts the run with it, and the way on with none stands beside them.

import { useState } from "react";
import { RECORD_NOTICE } from "../../../protocol/src/runlog/words.ts";
import type { Difficulty } from "../game.ts";
import { PHONE } from "../theme/css.ts";
import { TipButton } from "../ui/Button.tsx";
import { DealOffer, DealWall } from "../ui/Deals.tsx";
import { GivesUp, StreakLine } from "../ui/Past.tsx";
import { useTip } from "../ui/Tip.tsx";
import { useDesignBox, useForm } from "./box.ts";
import { useSnap, useStore } from "./context.tsx";

/** What Hard does, where the game does not say (GameWords.hard). */
export const HARD_LINE = "Harder fights and less healing.";

/** What Regular is, where the game does not say (GameWords.regular). */
export const REGULAR_LINE = "Play at normal difficulty.";

const difficulties = (regular: string, hard: string): readonly { readonly v: Difficulty; readonly label: string; readonly title: string; readonly line: string }[] => [
  { v: "regular", label: "REGULAR", title: "Regular", line: regular },
  { v: "hard", label: "HARD", title: "Hard", line: hard },
];

/** A difficulty's button, its words a tooltip like every other control (ask T7-title-pages). */
function DifficultyButton(props: { readonly d: ReturnType<typeof difficulties>[number]; readonly on: boolean; readonly onPick: () => void }) {
  const d = props.d;
  const tip = useTip({ title: d.title, line: d.line });
  return (
    <button type="button" {...tip} role="radio" aria-checked={props.on} aria-label={`${d.label}: ${d.line}`} data-selected={props.on ? "true" : undefined} data-setting={`difficulty-${d.v}`} onClick={props.onPick}>
      {d.label}
    </button>
  );
}

export function NewRun() {
  const store = useStore();
  const snap = useSnap();
  const variants = store.game.engine.variants;
  const [difficulty, setDifficulty] = useState<Difficulty>(store.lastDifficulty);
  const [variant, setVariant] = useState<string | null>(snap.shell.variant);
  // On a phone the page is a few hundred px high: the same column, closer.
  const phone = useForm() === "phone";
  const high = useDesignBox()?.size.h ?? 0;
  const hard = difficulty === "hard";
  const laid = hard && (store.dealsNow()?.offered.length ?? 0) > 0;
  const back = (
    <TipButton words={{ title: "Back", line: "Return to the title." }} data-control="back" onClick={() => store.send({ kind: "title" })}>
      BACK
    </TipButton>
  );
  const how = (
    <div className="row" role="radiogroup" aria-label="Difficulty" style={{ gap: 10 }}>
      {difficulties(store.game.words.regular ?? REGULAR_LINE, store.game.words.hard ?? HARD_LINE).map((d) => (
        <DifficultyButton key={d.v} d={d} on={difficulty === d.v} onPick={() => setDifficulty(d.v)} />
      ))}
    </div>
  );
  return (
    <div data-region="new-run" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", gap: !phone ? 18 : high < 360 ? 6 : 12, padding: phone ? PHONE.edge : 24, boxSizing: "border-box" }}>
      {/* A phone has no room for the title over the deals: the way back stands beside how hard. */}
      {laid && phone ? (
        <div className="row" style={{ gap: 10, alignSelf: "stretch" }}>
          {back}
          {how}
        </div>
      ) : (
        <>
          <h2 style={{ fontSize: "var(--fs-xl)" }}>{store.game.words.title}</h2>
          {how}
        </>
      )}
      {!(laid && phone) && <StreakLine difficulty={difficulty} />}
      {store.inTuning && variants.length > 1 && (
        <div className="row" role="radiogroup" aria-label="Tuning" style={{ gap: 10 }}>
          {variants.map((v) => (
            <TipButton key={v.name} words={{ title: v.title, line: "Play the game as it is tuned this way." }} role="radio" aria-checked={variant === v.name} data-selected={variant === v.name ? "true" : undefined} data-setting={`variant-${v.name}`} onClick={() => setVariant(v.name)}>
              {v.title.toUpperCase()}
            </TipButton>
          ))}
        </div>
      )}
      {/* Once, before this browser's first recorded run of the game, where the page records (docs/yard/site/DESIGN.md 4.4). */}
      {store.recordNotice && (
        <p className="small" data-region="record-notice" style={{ margin: 0, maxWidth: "36em", textAlign: "center", textWrap: "balance" }}>
          {RECORD_NOTICE}
        </p>
      )}
      {/* A new run takes the saved run's place (ask T7-title-pages), and ends his wins in a row: said before START, not after. */}
      <GivesUp />
      {laid && <DealOffer send={store.send} style={{ alignSelf: "stretch", ...(phone ? { flex: "0 1 196px", minHeight: 0 } : { minHeight: 280 }) }} />}
      {/* The deals lie over the wall's room on the lowest phones. The wall is Hard's; Regular keeps its room, so START stands
          still under the pointer that picks. Regression (a first player, 2026-12-22): HARD moved it 38 px, and the next click missed. */}
      {!(laid && phone && high < 330) && <DealWall shown={hard} />}
      {!(laid && phone) && (
        <div className="row" style={{ gap: 10 }}>
          {back}
          {!laid && (
            <TipButton words={{ title: "Start", line: `Begin the run on ${hard ? "Hard" : "Regular"}.` }} data-control="start" data-move-on="start" onClick={() => store.send({ kind: "newRun", difficulty, variant })}>
              START
            </TipButton>
          )}
        </div>
      )}
    </div>
  );
}
