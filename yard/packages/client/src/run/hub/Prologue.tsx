// The run's opening (office-and-city.md §1.2, story v3 7.1): the cold open frozen and graded grey, the shock; then
// black with Augie's one line, the hook, every run; then the four painted panels while the profile has not seen this
// intro (`INTRO_VERSION`) and Act 1's card after them; then the freeze thaws into turn 1 with the case's name over its
// first frame (no case card, BUILD-WORDS W3). A click moves to the next beat; Esc takes the freeze to black, and black,
// a panel or the act card to the fight. The intro counts as seen once its last panel shows. The owner, 2026-12-08
// (BRIEF 5.17): black opens every run; the words build (W3, 2026-12-09) took its line, a voice from a man the player
// never sees.
// The owner, 2026-12-20: the hook is told every run in one line, and 1931 is the only year spoken. Black carries it,
// Augie's line beside his face (`noirStory.opening`), held as long as a panel with as many words.

import { noirStory } from "@yard/content-noir";
import { useEffect } from "react";
import { resolveAsset } from "../../shared/assets/resolve.ts";
import type { Passage } from "@yard/content-noir";
import { ACT_CARD_MS } from "../../shared/timeline/durations.ts";
import { ActCard } from "../ActCard.tsx";
import type { Prologue as PrologueState } from "../../shared/app/store.ts";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { Art } from "../../shared/ui/Art.tsx";
import { SetWords } from "../SetWords.tsx";
import { Face, speakerArt, useHold } from "./parts.tsx";

/** How long each beat of the opening holds (§1.4); black and a panel with words, longer (panelMs). */
export const PROLOGUE_MS = { freeze: 1600, panel: 3000, act: ACT_CARD_MS } as const;

/**
 * A panel holds long enough to read its words aloud, at 350 ms a word after a second and a half, never less than a
 * wordless panel's 3 s; a click still moves on. The words build's cold look (2026-12-09): every panel held 3 s, Ida's
 * 27-word line among them, and the reader caught one panel of four.
 */
export function panelMs(panel: { readonly line?: string; readonly then?: { readonly line: string } } | undefined): number {
  const words = [panel?.line, panel?.then?.line].filter((l): l is string => l !== undefined).join(" ").split(/\s+/).filter((w) => w !== "").length;
  return words === 0 ? PROLOGUE_MS.panel : Math.max(PROLOGUE_MS.panel, 1500 + 350 * words);
}

export function Prologue(props: { readonly p: PrologueState }) {
  const store = useStore();
  const snap = useSnap();
  const p = props.p;
  useHold(p.phase === "panel" ? panelMs(noirStory.intro[p.panel]) : p.phase === "black" ? panelMs(noirStory.opening) : PROLOGUE_MS[p.phase], () => store.advancePrologue(), p.phase === "panel" ? `panel${p.panel}` : p.phase);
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
  // The panels' paintings are fetched during the freeze and black, so the first panel opens painted: the words build's
  // screen look (2026-12-09) saw an empty bordered frame before panel 1 painted.
  useEffect(() => {
    if (p.phase !== "freeze" && p.phase !== "black") return;
    for (const x of noirStory.intro) {
      const url = resolveAsset(x.panel, 1)?.url ?? null;
      if (url !== null) new Image().src = url;
    }
  }, [p.phase]);
  return (
    <div className="prologue" data-region="prologue" data-phase={p.phase} data-panel={p.phase === "panel" ? p.panel : undefined} role="button" tabIndex={0} aria-label="Go on" onClick={() => store.advancePrologue()}>
      {p.phase === "freeze" && caption !== null && (
        <div className="freeze-line" data-words="story">
          {caption.says}
        </div>
      )}
      {p.phase === "black" && (
        <div className="panel-lines" data-region="hook">
          <PanelSaid by={noirStory.opening.by} line={noirStory.opening.line} />
        </div>
      )}
      {act1 !== undefined && <ActCard card={{ act: act1.act }} />}
      {panel !== undefined && (
        <>
          <div className="panel-pic" data-panel-pic={panel.panel} style={{ position: "relative", aspectRatio: "1672 / 941" }}>
            <Art assetKey={panel.panel} act={act} fit="cover" />
            {/* The words the painting leaves blank: the carbon's band, the stove's X and WITNESS (BUILD.md K10). */}
            <SetWords picture={panel.panel} fit="cover" />
          </div>
          {panel.line !== undefined && (
            <div className="panel-lines">
              <PanelSaid by={panel.by ?? "augie"} line={panel.line} />
              {panel.then !== undefined && <PanelSaid by={panel.then.by} line={panel.then.line} />}
            </div>
          )}
        </>
      )}
    </div>
  );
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
