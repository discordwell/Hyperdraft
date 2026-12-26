// The shell's ending, for a game that gives none (game.ts `Views.ending`), and for one that places it on a page of its
// own with its own words for how the run ended: what beat him, by its picture; what the run did to his wins in a row;
// his last runs; the button that keeps this one (kept/Keep.tsx); and one main control that starts the next run on the difficulty just played (ui/Again.tsx), the other
// difficulty and the title quieter beside it (the owner's wins in a row, 2026-12-22).

import { PHONE } from "../theme/css.ts";
import { AgainButton, OtherButton, QUIET } from "../ui/Again.tsx";
import { TipButton } from "../ui/Button.tsx";
import { OpenedLine } from "../ui/Harder.tsx";
import { BeatBy, EndLine, LastRuns } from "../ui/Past.tsx";
import { KeepRun } from "../kept/Keep.tsx";
import { WhyLost } from "../lookback/WhyLost.tsx";
import { useForm } from "./box.ts";
import { useSnap, useStore } from "./context.tsx";
import { sendOf } from "./store.ts";

/** How the run ended, where the game does not say: a frame's page never saw its last step, so it says only that it is over. */
const OVER = { won: "You won.", lost: "You lost.", over: "The run is over." } as const;

/** What stands on the ending, in a column: a game's page places it where it likes. */
export function EndingParts(props: { readonly title?: string; readonly again?: string }) {
  const store = useStore();
  useSnap();
  const phone = useForm() === "phone";
  const won = store.ended()?.won ?? null;
  const send = sendOf(store);
  const difficulty = store.currentSession()?.runKept()?.difficulty ?? store.lastDifficulty;
  return (
    <div className="col" style={{ alignItems: "center", gap: phone ? PHONE.gap : 18, textAlign: "center" }}>
      <h1 style={{ fontSize: phone ? "var(--fs-xl)" : "var(--fs-title)", lineHeight: 1.1, textWrap: "balance" }}>{props.title ?? OVER[won === null ? "over" : won ? "won" : "lost"]}</h1>
      <BeatBy />
      <EndLine style={{ fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)" }} />
      <OpenedLine style={{ fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)" }} />
      <LastRuns />
      <KeepRun />
      <WhyLost />
      <AgainButton label={props.again ?? "New run"} difficulty={difficulty} send={send} />
      <div className="row" style={{ gap: 10, justifyContent: "center" }}>
        <OtherButton difficulty={difficulty} />
        <TipButton words={{ title: "Title", line: "Back to the title." }} data-control="to-title" data-move-on="title" style={QUIET} onClick={() => send({ kind: "title" })}>
          TITLE
        </TipButton>
      </div>
    </div>
  );
}

export function Ending() {
  const phone = useForm() === "phone";
  return (
    <div data-region="ending" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", padding: phone ? PHONE.edge : 24 }}>
      <EndingParts />
    </div>
  );
}
