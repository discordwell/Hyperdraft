// The cutscene player (rule 186; story v3 7; story-v3 BUILD 5, K1), built from the intro's (hub/Prologue.tsx): each
// painting as wide as the screen leaves room for, one or two lines under it in the close's type, a speaker's name under
// a spoken line; about 3 seconds a panel, longer for a long line, or until a press. Any key or click goes on, Esc ends
// the cutscene. No timer shows. Words a painting holds are set in code: the pages' witness column and the carbon's band
// (set-words.ts), the Ledger's masthead and headline (Ledger.tsx). And the beats between the two cutscenes of a seam:
// the heal, shown as the HP bar filling with no words.

import type { Content, EndingPanel, Observation } from "@yard/core";
import { catalogRow } from "../shared/assets/resolve.ts";
import type { Cutscene } from "../shared/app/seam.ts";
import { wordsIn } from "../shared/app/store.ts";
import { useStore } from "../shared/app/context.tsx";
import type { Frame } from "../shared/layout/screens.ts";
import { ACT_CARD_MS, READ_MS_PER_WORD } from "../shared/timeline/durations.ts";
import { Art } from "../shared/ui/Art.tsx";
import { RunBar } from "../shared/ui/RunBar.tsx";
import { Face, useHold } from "./hub/parts.tsx";
import { LEDGER_PAGES, LedgerType } from "./Ledger.tsx";
import { SetWords } from "./SetWords.tsx";

/** How long a panel holds: the intro's 3 s, or as long as its words take to read at the intro's pace. */
export const CUTSCENE_PANEL_MS = 3000;
export const panelHold = (p: EndingPanel): number => Math.max(CUTSCENE_PANEL_MS, wordsIn(p.lines.map((l) => l.says)) * READ_MS_PER_WORD);

/** Room under the painting for its lines: two lines of two rows each, with a speaker's name. */
const LINES_H = 190;

/** The painting's box in the design box: as wide as the screen allows with room for its lines under it, 16:9. */
export function panelBox(frame: Frame): { readonly w: number; readonly h: number } {
  const w = Math.min(frame.size.w * 0.88, ((frame.size.h - LINES_H) * 16) / 9);
  return { w, h: (w * 9) / 16 };
}

/**
 * The portrait of a cutscene's speaker, by the name the panel gives them (content's people: "Dot Pruitt" is `dot`), or
 * null for one with no portrait.
 */
function speakerBust(people: Content["people"], name: string): string | null {
  const id = Object.values(people).find((p) => p.name === name)?.id;
  const key = id === undefined ? null : `bust/${id}`;
  return key !== null && catalogRow(key) !== null ? key : null;
}

/**
 * One panel's lines, each beside its speaker's portrait as the intro's are (VOICE.md rule 1, and nobody announces the
 * speaker): Augie's narration beside his; a speaker with no portrait quoted with the name under it. The words build's
 * lookers (2026-12-09): right after Augie's line by his face, Act 2's opening put Ida's and Dot's in quote marks with
 * their names in capitals and no face, the same two women Act 1's panels had shown.
 */
function PanelLines(props: { readonly lines: EndingPanel["lines"]; readonly width: number }) {
  const store = useStore();
  if (props.lines.length === 0) return null;
  return (
    <div className="cutscene-lines" data-cutscene-lines={props.lines.length} style={{ maxWidth: props.width }}>
      {props.lines.map((l, k) =>
        l.narrated === true ? (
          // Augie's narration beside his own portrait (VOICE.md rule 1, a face beside every line; owner-lines.md, the end
          // of Act 1: "Augie, beside his portrait").
          <div key={k} className="cutscene-said" data-speech="augie">
            <Face art="bust/augie" act={1} className="cutscene-face" />
            <p className="cutscene-line" data-words="story" data-narrated="true">
              {l.says}
            </p>
          </div>
        ) : speakerBust(store.game.content.people, l.name) !== null ? (
          <div key={k} className="cutscene-said" data-speech={l.name}>
            <Face art={speakerBust(store.game.content.people, l.name)!} act={1} className="cutscene-face" />
            <p className="cutscene-line" data-words="story" data-speaker={l.name}>
              {l.says}
            </p>
          </div>
        ) : (
          <blockquote key={k} className="cutscene-line" data-words="story" data-speaker={l.name}>
            “{l.says}”<footer className="kicker">{l.name.toUpperCase()}</footer>
          </blockquote>
        ),
      )}
    </div>
  );
}

/** Plays `scene` from its panel `at`: a press or the hold goes on (`next`), Esc ends it (the App's keys, `end`). */
export function CutscenePlayer(props: { readonly scene: Cutscene; readonly frame: Frame; readonly next: () => void }) {
  const s = props.scene;
  const p = s.panels[s.at];
  useHold(p === undefined ? 0 : panelHold(p), props.next, `${s.id}:${s.at}`);
  if (p === undefined) return null;
  const key = p.panel.replace(".", "/");
  const box = panelBox(props.frame);
  const ledger = p.panel === "panel.ledger" ? (s.id === "2-closing" ? LEDGER_PAGES["2-closing"] : null) : null;
  return (
    <div className="cutscene" data-region="cutscene" data-cutscene={s.id} data-panel={s.at} data-panel-id={p.panel} role="button" tabIndex={0} aria-label="Go on" onClick={props.next}>
      <div className="cutscene-pic" data-cutscene-pic={p.panel} data-panel-pic={p.panel} style={{ position: "relative", width: box.w, height: box.h }}>
        <Art assetKey={key} act={s.act} fit="fill" />
        {ledger !== null && <LedgerType page={ledger} />}
        <SetWords picture={key} fit="fill" />
      </div>
      <PanelLines lines={p.lines} width={box.w} />
    </div>
  );
}

/** How long the heal between acts holds: the bar fills in HEAL_FILL_MS, then stands a moment. */
export const HEAL_FILL_MS = 1200;
export const HEAL_MS = 1800;

/**
 * Rule 186's heal between acts, with no words: the run bar over the dark, its HP bar filling from what the boss left
 * to what the heal gives. A press goes on.
 */
export function HealBeat(props: { readonly from: number; readonly to: number; readonly max: number; readonly before: Observation | null; readonly next: () => void }) {
  const store = useStore();
  useHold(HEAL_MS, props.next, "heal");
  return (
    <div className="cutscene heal-beat" data-region="heal" data-heal-from={props.from} data-heal-to={props.to} role="button" tabIndex={0} aria-label="Go on" onClick={props.next}>
      <RunBar style={{ height: 36, position: "absolute", left: 0, right: 0, top: 0 }} heal={{ from: props.from, to: props.to, max: props.max, ms: store.clock.frozen() ? 0 : HEAL_FILL_MS }} {...(props.before === null ? {} : { obs: props.before })} />
    </div>
  );
}

/** The act card's hold between the heal and the opening (rule 186): the card stands ACT_CARD_MS, or until a press. */
export function ActBeat(props: { readonly next: () => void }) {
  useHold(ACT_CARD_MS, props.next, "act");
  return <div data-region="act-beat" role="button" tabIndex={0} aria-label="Go on" onClick={props.next} style={{ position: "absolute", inset: 0, zIndex: "calc(var(--z-flight) + 1)", cursor: "pointer" }} />;
}
