// The cutscene player (rule 186; story v3 7; story-v3 BUILD 5, K1; the won run's ending since story v2 K7), built from
// the intro's (hub/Prologue.tsx): each painting as large as the window leaves room for, one or two lines under it, each
// beside its speaker's face. It waits for him: any key or click goes on, Esc ends the cutscene. Words a painting holds are set in code: the pages' witness column and the
// carbon's band (set-words.ts), the Ledger's masthead and headlines (Ledger.tsx). And the beats between the two
// cutscenes of a seam: the heal, shown as the HP bar filling with no words.

import { useState } from "react";
import type { Content, EndingPanel } from "@yard/core";
import { catalogRow } from "../shared/assets/resolve.ts";
import type { Cutscene } from "../shared/app/seam.ts";
import { useStore } from "../shared/app/context.tsx";
import { usePace } from "../shared/app/pace.ts";
import { ACT_CARD_MS } from "../shared/timeline/durations.ts";
import { Art } from "../shared/ui/Art.tsx";
import { HealBar } from "../shared/ui/RunBar.tsx";
import { Face, GoOn, useHold } from "./hub/parts.tsx";
import { LedgerType } from "./Ledger.tsx";
import { SetWords } from "./SetWords.tsx";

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
function PanelLines(props: { readonly lines: EndingPanel["lines"] }) {
  const store = useStore();
  if (props.lines.length === 0) return null;
  return (
    <div className="cutscene-lines" data-cutscene-lines={props.lines.length}>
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

/** One painting of a cutscene, with the words it holds. */
function Painting(props: { readonly scene: Cutscene; readonly panel: EndingPanel }) {
  const { scene: s, panel: p } = props;
  const key = p.panel.replace(".", "/");
  const ledger = p.panel === "panel.ledger" && (s.id === "2-closing" || s.id === "ending") ? s.id : null;
  return (
    <div className="closer">
      <Art assetKey={key} act={s.act} fit="fill" />
      {ledger !== null && <LedgerType page={ledger} />}
      <SetWords picture={key} fit="fill" />
    </div>
  );
}

/** One page of a cutscene: its painting and its lines on their own ground, so that it lies over the page before it whole. */
function Sheet(props: { readonly scene: Cutscene; readonly at: number; readonly under?: boolean; readonly comes?: boolean }) {
  const { scene: s, under = false } = props;
  const p = s.panels[props.at];
  if (p === undefined) return null;
  return (
    <div className="panel-sheet dark" data-comes={props.comes === true ? "true" : undefined} aria-hidden={under || undefined}>
      <div className="pic-room">
        <div className="cutscene-pic" data-cutscene-pic={under ? undefined : p.panel} data-panel-pic={under ? undefined : p.panel}>
          <Painting scene={s} panel={p} />
        </div>
      </div>
      <PanelLines lines={p.lines} />
    </div>
  );
}

/** How long a page takes to slide over the one before, in ms at Normal (hub/style.ts `.panel-sheet`). */
const SLIDE_MS = 240;

/** Plays `scene` from its panel `at`: a press goes on (`next`), Esc ends it (the App's keys, `end`). */
export function CutscenePlayer(props: { readonly scene: Cutscene; readonly next: () => void }) {
  const s = props.scene;
  const pace = usePace();
  const [now, setNow] = useState<{ readonly scene: Cutscene; readonly under: Cutscene | null }>({ scene: s, under: null });
  const seen = now.scene.id === s.id && now.scene.at === s.at ? now : { scene: s, under: pace === 0 ? null : now.scene };
  if (seen !== now) setNow(seen);
  useHold(seen.under === null ? null : SLIDE_MS * pace, () => setNow((n) => ({ ...n, under: null })), seen);
  const p = s.panels[s.at];
  if (p === undefined) return null;
  return (
    <div className="cutscene dark" data-region="cutscene" data-cutscene={s.id} data-panel={s.at} data-panel-id={p.panel} role="button" tabIndex={0} aria-label="Go on" onClick={props.next}>
      {seen.under !== null && <Sheet key={`${seen.under.id}.${seen.under.at}`} scene={seen.under} at={seen.under.at} under />}
      <Sheet key={`${s.id}.${s.at}`} scene={s} at={s.at} comes />
      <GoOn />
    </div>
  );
}

/** How long the heal between acts holds: the bar fills in HEAL_FILL_MS, then stands a moment; in ms at Normal. */
export const HEAL_FILL_MS = 1200;
export const HEAL_MS = 1800;

/**
 * Rule 186's heal between acts, with no words: his HP bar over the page the act closed on, filling from what the boss
 * left to what the heal gives. A press goes on.
 */
export function HealBeat(props: { readonly from: number; readonly to: number; readonly max: number; readonly over: Cutscene | null; readonly next: () => void }) {
  const store = useStore();
  const pace = usePace();
  useHold(HEAL_MS * (pace === 0 ? 1 : pace), props.next, "heal");
  return (
    <div className="cutscene dark" data-region="heal" data-heal-from={props.from} data-heal-to={props.to} role="button" tabIndex={0} aria-label="Go on" onClick={props.next}>
      {props.over !== null && <Sheet scene={props.over} at={props.over.panels.length - 1} under />}
      <div className="heal-over">
        <HealBar large heal={{ from: props.from, to: props.to, max: props.max, ms: store.clock.frozen() ? 0 : HEAL_FILL_MS * pace }} />
      </div>
    </div>
  );
}

/** The act card's hold between the heal and the opening (rule 186): the card stands ACT_CARD_MS, or until a press. */
export function ActBeat(props: { readonly next: () => void }) {
  const pace = usePace();
  useHold(ACT_CARD_MS * (pace === 0 ? 1 : pace), props.next, "act");
  return <div data-region="act-beat" role="button" tabIndex={0} aria-label="Go on" onClick={props.next} style={{ position: "absolute", inset: 0, zIndex: "calc(var(--z-flight) + 1)", cursor: "pointer" }} />;
}
