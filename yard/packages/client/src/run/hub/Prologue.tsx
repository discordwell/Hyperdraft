// The run's opening (office-and-city.md §1.2, story v3 7.1): the cold open frozen and graded grey, the shock; then a
// breath of black, every run; then the four painted panels while the profile has not seen this intro (`INTRO_VERSION`)
// and Act 1's card after them; then the freeze thaws into turn 1 with the case's name over its first frame (no case
// card, BUILD-WORDS W3). A click moves to the next beat; Esc takes the freeze to black, and black, a panel or the act
// card to the fight. The intro counts as seen once its last panel shows. The owner, 2026-12-08 (BRIEF 5.17): black
// opens every run; the words build (W3, 2026-12-09) took its line, a voice from a man the player never sees.

import { noirStory } from "@yard/content-noir";
import { ACT_CARD_MS } from "../../shared/timeline/durations.ts";
import { ActCard } from "../ActCard.tsx";
import type { Prologue as PrologueState } from "../../shared/app/store.ts";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { Art } from "../../shared/ui/Art.tsx";
import { SetWords } from "../SetWords.tsx";
import { useHold } from "./parts.tsx";

/** How long each beat of the opening holds (§1.4). */
export const PROLOGUE_MS = { freeze: 1600, black: 1400, panel: 3000, act: ACT_CARD_MS } as const;

export function Prologue(props: { readonly p: PrologueState }) {
  const store = useStore();
  const snap = useSnap();
  const p = props.p;
  useHold(PROLOGUE_MS[p.phase], () => store.advancePrologue(), p.phase === "panel" ? `panel${p.panel}` : p.phase);
  const enc = snap.encounter;
  const opening = enc === null ? null : (store.game.content.cases[enc.case.id]?.opening ?? null);
  // The frozen fight's own speech bubble already says the opening line; the caption says it only when no bubble does
  // (hub look, defect 14: the line showed twice).
  const bubble = (snap.stage !== null ? snap.stage.line : (enc?.stage.line ?? null))?.says ?? null;
  const caption = opening !== null && bubble !== opening.says ? opening : null;
  const act = snap.obs?.run.act ?? 1;
  const panel = p.phase === "panel" ? noirStory.intro[p.panel] : undefined;
  // Act 1's card, as the cards between acts stand (ActCard: the act's number alone).
  const act1 = p.phase === "act" ? store.game.content.acts[0] : undefined;
  return (
    <div className="prologue" data-region="prologue" data-phase={p.phase} data-panel={p.phase === "panel" ? p.panel : undefined} role="button" tabIndex={0} aria-label="Go on" onClick={() => store.advancePrologue()}>
      {p.phase === "freeze" && caption !== null && (
        <div className="freeze-line" data-words="story">
          {caption.says}
        </div>
      )}
      {act1 !== undefined && <ActCard card={{ act: act1.act }} />}
      {panel !== undefined && (
        <>
          <div className="panel-pic" data-panel-pic={panel.panel} style={{ position: "relative", width: "min(1100px, 80%)", aspectRatio: "1672 / 941" }}>
            <Art assetKey={panel.panel} act={act} fit="cover" />
            {/* The words the painting leaves blank: the carbon's band, the stove's X and WITNESS (BUILD.md K10). */}
            <SetWords picture={panel.panel} fit="cover" />
          </div>
          {panel.line !== undefined && (
            <div className="panel-line" data-words="story">
              {panel.line}
            </div>
          )}
        </>
      )}
    </div>
  );
}
