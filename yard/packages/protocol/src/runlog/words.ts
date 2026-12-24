// What a player is told about the run's record (BRIEF 5.13; docs/yard/site/DESIGN.md 4.4): every client that records
// runs shows these two lines, from here, so no client says something else. With RECORD RUNS off nothing of a run is sent,
// and the browser holds it for its player alone, who may keep it (packages/shell/src/kept).
//
// 2026-12-08: the maintainer's words, awaiting the owner's. They were proposed to him on 2026-12-08
// (docs/design/brand.md, "Recording runs") and he has not answered; under BRIEF 5.20 the maintainer decided them as
// proposed, the Settings line's last sentence made true of the code. That sentence was changed on 2026-12-24, with "Keep
// this run", from "When this is off, nothing is recorded or sent.": a run he may keep is recorded in his own browser.
// Change them when he answers.

/** Shown once on the new-run screen, under Regular and Hard, while this browser has never started a recorded run. */
export const RECORD_NOTICE = "We record your runs without your name, to balance the game. You can turn this off in Settings.";

/** Settings, under RECORD RUNS. */
export const RECORD_NOTE = "We record your runs without your name, to balance the game. When this is off, nothing of a run leaves your browser.";
