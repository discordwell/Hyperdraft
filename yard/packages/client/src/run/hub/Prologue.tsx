// The run's opening (office-and-city.md §1.2, story v3 7.1): the lamp comes up on the cold open, a press camera flashes,
// and the picture it took stands grey, the shock; then the four painted panels over the black, each a sheet laid over the
// last, while the profile has not seen this intro (`INTRO_VERSION`); then black with Augie's one line, the hook, every run,
// and over it how hard the run is and who tells it; then Act 1's card; then the lamp comes up on turn 1 with the case's name over it and the hand is dealt (no case card,
// BUILD-WORDS W3). A click moves to the next beat; Esc takes the freeze or a panel to black, and black or the act card to the
// fight. The intro counts as seen once its last panel shows. The owner, 2026-12-08 (BRIEF 5.17): black opens every
// run; the words build (W3, 2026-12-09) took its line, a voice from a man the player never sees.
// The owner, 2026-12-20: the hook is told every run in one line, and 1931 is the only year spoken. Black carries it,
// Augie's line beside his face (`noirStory.opening`); a run begun from the end of the last has no opening, and he says it
// over its first case (encounter/hook.ts).

import { noirStory, witnessOf } from "@yard/content-noir";
import type { Passage } from "@yard/content-noir";
import { useState } from "react";
import { sound } from "../../audio/door.ts";
import { usePace } from "../../shared/app/pace.ts";
import { beatKeys, filesOf } from "../../shared/assets/next.ts";
import { STORY_PATIENCE_MS, useStanding } from "../../shared/assets/ready.ts";
import { DIFFICULTY_NAME } from "../../shared/session/past.ts";
import { ACT_CARD_MS } from "../../shared/timeline/durations.ts";
import { ActCard } from "../ActCard.tsx";
import type { Prologue as PrologueState } from "../../shared/app/store.ts";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { Art } from "../../shared/ui/Art.tsx";
import { ComesOn } from "../../shared/ui/ComesOn.tsx";
import { LampUp } from "../../shared/ui/LampUp.tsx";
import { SetWords } from "../SetWords.tsx";
import { Face, GoOn, speakerArt, useHold } from "./parts.tsx";

/** The freeze, in ms at Normal: when the camera flashes (the lamp is up by then), and how long its picture stands. */
const FREEZE = { flash: 360, photo: 1250 } as const;

/** Before the first beat is here. */
const COMING = { phase: "coming" } as const;

export function Prologue(props: { readonly p: PrologueState }) {
  const store = useStore();
  const snap = useSnap();
  const pace = usePace();
  // Each beat comes whole: until its picture and the faces on it are here the one before it stands, or the dark before the first.
  const p = useStanding<PrologueState | typeof COMING>(props.p, props.p.phase === "freeze" ? [] : filesOf(beatKeys(props.p), 1), STORY_PATIENCE_MS, COMING);
  const coming = p !== props.p;
  // Where nothing moves the picture is only looked at, as long as it takes.
  const paced = (ms: number, still = ms) => (pace === 0 ? still : ms * pace);
  // Black and the panels wait for him (the owner: a page never goes on under his hand).
  useHold(p.phase === "freeze" ? paced(FREEZE.flash + FREEZE.photo, FREEZE.photo) : p.phase === "act" ? paced(ACT_CARD_MS) : null, () => store.advancePrologue(), p.phase);
  useHold(p.phase === "freeze" ? paced(FREEZE.flash, 0) : null, () => sound("flash"), p.phase);
  const enc = snap.encounter;
  const opening = enc === null ? null : (store.game.content.cases[enc.case.id]?.opening ?? null);
  // The frozen fight's own speech bubble already says the opening line; the caption says it only when no bubble does
  // (hub look, defect 14: the line showed twice).
  const bubble = (snap.stage !== null ? snap.stage.line : (enc?.stage.line ?? null))?.says ?? null;
  const caption = opening !== null && bubble !== opening.says ? opening : null;
  const run = snap.obs?.run;
  const act = run?.act ?? 1;
  const teller = witnessOf(run?.tuning?.name);
  // Act 1's card, as the cards between acts stand (ActCard: the act's number alone).
  const act1 = p.phase === "act" ? store.game.content.acts[0] : undefined;
  // The first panel comes in over the black, not over the fight. Regression (a first half hour, 2026-12-24): the fight's room showed for a moment between the two.
  return (
    <div className={p.phase === "freeze" || p.phase === "act" ? "prologue" : "prologue dark"} data-region="prologue" data-phase={p.phase} data-panel={p.phase === "panel" ? p.panel : undefined} data-coming={coming || undefined} role="button" tabIndex={0} aria-label="Go on" onClick={() => { if (!coming) store.advancePrologue(); }}>
      {p.phase === "freeze" && (
        <>
          <div className="freeze-photo" />
          {pace > 0 && <div className="freeze-flash" />}
          <LampUp />
        </>
      )}
      {p.phase === "freeze" && caption !== null && (
        <div className="freeze-line" data-words="story">
          {caption.says}
        </div>
      )}
      {p.phase === "black" && (
        <div className="panel-lines" data-region="hook">
          {run !== undefined && (
            <h2 className="hook-run" data-region="hook-run">
              {/* Whose telling it is, by their photograph: the line under it is Augie's own (2026-12-25: one new to it took the teller for the witness who signed). */}
              {teller !== null && <Face art={teller.face} act={1} className="hook-teller" />}
              <span>
                {DIFFICULTY_NAME[run.difficulty]}
                {teller !== null && `, as ${teller.name} tells it`}
              </span>
            </h2>
          )}
          <PanelSaid by={noirStory.opening.by} line={noirStory.opening.line} />
        </div>
      )}
      {act1 !== undefined && <ActCard card={{ act: act1.act }} />}
      {p.phase === "panel" && <Panels at={p.panel} act={act} slides={pace > 0} />}
      {coming ? <ComesOn /> : (p.phase === "black" || p.phase === "panel") && <GoOn />}
    </div>
  );
}

/** The painted panels, each a sheet that slides in over the last. */
function Panels(props: { readonly at: number; readonly act: number; readonly slides: boolean }) {
  // The sheet still under the one that comes: until it has come.
  const [there, setThere] = useState(-1);
  const sheets = props.slides && there === props.at - 1 && there >= 0 ? [there, props.at] : [props.at];
  return sheets.map((n) => {
    const panel = noirStory.intro[n];
    if (panel === undefined) return null;
    const under = n !== props.at;
    return (
      <div key={n} className="panel-sheet dark" data-first={n === 0 || undefined} data-comes={props.slides && !under ? "true" : undefined} inert={under} aria-hidden={under || undefined} onAnimationEnd={(e) => e.target === e.currentTarget && setThere(n)}>
        <div className="pic-room">
          <div className="panel-pic" data-panel-pic={panel.panel}>
            <Art assetKey={panel.panel} act={props.act} fit="cover" />
            {/* The words the painting leaves blank: the carbon's band, the stove's X and WITNESS (BUILD.md K10). */}
            <SetWords picture={panel.panel} fit="cover" />
          </div>
        </div>
        {panel.line !== undefined && (
          <div className="panel-lines">
            <PanelSaid by={panel.by ?? "augie"} line={panel.line} />
            {panel.then !== undefined && <PanelSaid by={panel.then.by} line={panel.then.line} />}
          </div>
        )}
      </div>
    );
  });
}

/** A line beside its speaker's face (VOICE.md rule 1): Augie's on black; Ida's on panels 2 to 4, Augie's in 1931 under hers on 4. */
function PanelSaid(props: { readonly by: Passage["speaker"]; readonly line: string }) {
  return (
    <div className="panel-said" data-speech={props.by}>
      <Face art={speakerArt(props.by)} act={1} className="panel-face" />
      <p className="panel-line" data-words="story">
        {props.line}
      </p>
    </div>
  );
}
