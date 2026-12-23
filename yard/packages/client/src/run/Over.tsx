// The end of a run (SPEC §7.8), read by eye (screen R4, 2026-12-05). A won run's
// ending plays first, through the cutscene player (Seam.tsx; story v2 K7), each
// line beside its speaker's face. Then the result; the run as a row of days,
// each case its picture with what it cost in HP (the heart and a minus) and what
// its close healed, a lost one struck and marked "You died here." under the
// pointer, each day off its symbol, every word of it in the tooltips; the deck
// as its cards' names and symbols; the relics as emblems. The words build
// (BUILD-WORDS W10, 2026-12-09; chrome.read.md screen 316): no seed, no COPY and
// no CASE CLOSED stamp, and no line saying where Augie went down (the struck tile
// says it). Strand's line closes a won run only on a profile that has lost one,
// and so has sat across from him in Room 9: his portrait squaring the typed
// statement beside it, with no name under it. AGAIN, FROM THE TOP opens the
// new-run screen, the run's variant chosen (story v3 7.5); a won run offers NEW
// RUN, to the same screen. The old account was a table of 164 to 170 words
// (screen look 3).
//
// owner 2026-12-02, BRIEF §5: death restarts the whole run (no continue after a loss).

import { useSnap, useStore } from "../shared/app/context.tsx";
import { resolveAsset } from "../shared/assets/resolve.ts";
import { Art } from "../shared/ui/Art.tsx";
import { useFrameNow } from "../shared/layout/phone.ts";
import { spare } from "../shared/layout/screens.ts";
import { WonOnHard } from "./Bench.tsx";
import { RunScreen } from "./parts.tsx";
import { StatementDays, StatementDeck, StatementRelics } from "./Statement.tsx";
import { EndCount } from "./Streak.tsx";
import { strandLine } from "./again.ts";

/** A line of hobo chalk under Strand's words, the stenographer's shorthand drawn in code (R9). */
function Shorthand() {
  const marks = ["M4 14 l8 -10 l8 10", "M28 4 v10 h10", "M46 9 a5 5 0 1 0 0.1 0", "M60 14 l6 -10 l6 10 l6 -10", "M92 4 l10 10 m0 -10 l-10 10", "M110 9 h14 m-7 -6 v12", "M132 14 q8 -16 16 0"];
  return (
    <svg data-shorthand="true" width={156} height={18} viewBox="0 0 156 18" aria-hidden="true" style={{ display: "block", marginTop: 8 }}>
      {marks.map((d) => (
        <path key={d} d={d} fill="none" stroke="var(--paper)" strokeWidth={1.8} strokeLinecap="round" opacity={0.85} />
      ))}
    </svg>
  );
}

export function Over() {
  const store = useStore();
  const snap = useSnap();
  const frame = useFrameNow();
  const obs = snap.shown;
  if (obs === null || obs.screen.view !== "over") return null;
  const won = obs.screen.result === "won";
  const run = obs.run;
  // A run won on Hard goes on into the next: Strand calls the next witness.
  if (won && run.difficulty === "hard") return <WonOnHard run={run} />;
  // The ending panel shows once it is drawn (real art or a stand-in); its typeset placeholder says nothing the quote does not.
  const endingArt = (resolveAsset("panel/ending", run.act)?.status ?? "drawn") !== "drawn";
  const strand = strandLine(snap.profile, null);
  // A page wider than 1440 would stand mostly empty after a short run: the place the run ended in is behind it.
  const wide = frame !== null && spare(frame) > 0;
  return (
    <RunScreen region="over" room={wide && snap.room !== null ? { art: snap.room, act: run.act } : undefined}>
      <div className="over-grid" style={wide ? { gridTemplateColumns: "31% 1fr", gap: 36, padding: "0 36px 0 0" } : undefined}>
        {/* Over a painted place the result stands on an ink cover, as the title's menu does. */}
        <section className="col" style={{ gap: 14, minHeight: 0, ...(wide ? { padding: "32px 36px", background: "var(--panel)", borderRight: "var(--stroke) solid var(--line)" } : {}) }}>
          {won && endingArt && (
            <div className="over-ending" style={{ width: "100%", aspectRatio: "16 / 9", border: "var(--stroke) solid var(--paper)" }}>
              <Art assetKey="panel/ending" act={run.act} />
            </div>
          )}
          <h1 style={{ fontSize: "calc(var(--fs-title) * 0.9)", lineHeight: 0.95 }}>{won ? "You won." : "You lost."}</h1>
          <EndCount end={snap.runEnd} />
          {/* Room 9's win (R9): Strand beside his portrait squaring the statement, no name under it (BUILD-WORDS W10). */}
          {won && strand !== null && (
            <div data-region="strand" className="row" style={{ gap: 16, alignItems: "center", flexWrap: "nowrap" }}>
              <span data-portrait="strand_statement" style={{ flex: "none", width: 132, height: 132, border: "var(--stroke) solid var(--paper)", background: "var(--ink)", overflow: "hidden" }}>
                <Art assetKey="bust/strand_statement" act={run.act} fit="contain" />
              </span>
              <blockquote className="serif" data-words="story" style={{ margin: 0, fontStyle: "italic", fontSize: "var(--fs-lg)", lineHeight: 1.4 }}>
                “{strand}”
                <Shorthand />
              </blockquote>
            </div>
          )}
          <div className="col" style={{ gap: 10, marginTop: "auto" }}>
            <button type="button" data-control="again" data-move-on="again" className="spot-fill btn-big" style={{ borderColor: "var(--spot)" }} onClick={() => (won ? store.fromTheTop(run.tuning?.name ?? null) : store.again())}>
              {/* The owner, 2026-12-08 (BRIEF 5.17): the refrain begins again from the top, as Strand's statement does (story v3 7.5). */}
              {won ? "NEW RUN" : "AGAIN, FROM THE TOP"}
            </button>
            <button type="button" data-control="title" data-move-on="title" onClick={() => store.toTitle()}>
              TITLE
            </button>
          </div>
        </section>
        <section className="col over-right" style={{ gap: 18, minHeight: 0, ...(wide ? { padding: "32px 0" } : {}) }}>
          <StatementDays run={run} journal={snap.journal} won={won} />
          <StatementDeck run={run} />
          <StatementRelics run={run} />
        </section>
      </div>
    </RunScreen>
  );
}
