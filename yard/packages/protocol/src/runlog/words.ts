// What a player is told about the run's record (BRIEF 5.13; docs/yard/site/DESIGN.md 4.4): every client that records
// runs shows these two lines, from here, so no client says something else. RECORD RUNS off stops the record itself, so
// the Settings line says what is true of it: off, nothing of the run is recorded or sent.
//
// 2026-12-08: the maintainer's words, awaiting the owner's. They were proposed to him on 2026-12-08
// (docs/design/brand.md, "Recording runs") and he has not answered; under BRIEF 5.20 the maintainer decided them as
// proposed, the Settings line's last sentence made true of the code ("Off: nothing is recorded or sent."). Change them
// when he answers.

/** Shown once on the new-run screen, under Regular and Hard, while this browser has never started a recorded run. */
export const RECORD_NOTICE = "Runs are recorded without a name, to tune the game: the cards, the choices, the times. Turn it off in Settings.";

/** Settings, under RECORD RUNS. */
export const RECORD_NOTE = "Each run is recorded without a name, to tune the game: the cards, the choices, the times and the size of the window. A random id is kept in this browser. Off: nothing is recorded or sent.";
