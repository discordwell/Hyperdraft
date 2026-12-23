// The cutscene player (rule 186; story v3 7; story-v3 BUILD 5, K1; the won run's ending since story v2 K7), built from
// the intro's (hub/Prologue.tsx): each painting as large as the window leaves room for, one or two lines under it, each
// beside its speaker's face. It waits for him: any key or click goes on, Esc ends the cutscene. Words a painting holds are set in code: the pages' witness column and the
// carbon's band (set-words.ts), the Ledger's masthead and headlines (Ledger.tsx). And the beats between the two
// cutscenes of a seam: the heal, shown as the HP bar filling with no words.

import type { ReactNode } from "react";
import { useState } from "react";
import type { Content, EndingPanel } from "@yard/core";
import { catalogRow } from "../shared/assets/resolve.ts";
import type { Beat, Cutscene } from "../shared/app/seam.ts";
import { useStore } from "../shared/app/context.tsx";
import { usePace } from "../shared/app/pace.ts";
import { ACT_CARD_MS } from "../shared/timeline/durations.ts";
import { Art } from "../shared/ui/Art.tsx";
import { HealBar } from "../shared/ui/RunBar.tsx";
import { ActCard } from "./ActCard.tsx";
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

/** One picture of a cutscene with its lines, on its own ground. */
function Sheet(props: { readonly scene: Cutscene }) {
  const s = props.scene;
  const p = s.panels[s.at]!;
  return (
    <div className="panel-sheet dark">
      <div className="pic-room">
        <div className="cutscene-pic" data-cutscene-pic={p.panel} data-panel-pic={p.panel}>
          <Painting scene={s} panel={p} />
        </div>
      </div>
      <PanelLines lines={p.lines} />
    </div>
  );
}

/** A page of the pictures between acts. Two beats with one `key` stand on one page: the heal fills over the picture the act closed on. */
type Page = { readonly key: string; readonly shows: ReactNode };

function pageOf(b: Beat): Page | null {
  if (b.at === "act") return { key: `act.${b.act}`, shows: <ActCard card={{ act: b.act }} /> };
  const scene = b.at === "cutscene" ? b.scene : b.over === null ? null : { ...b.over, at: b.over.panels.length - 1 };
  if (scene === null) return { key: "dark", shows: <div className="panel-sheet dark" /> };
  return scene.panels[scene.at] === undefined ? null : { key: `${scene.id}.${scene.at}`, shows: <Sheet scene={scene} /> };
}

/** How long a page takes to slide over the one before, and the last one to leave, in ms at Normal (hub/style.ts `.beat-page`). */
const SLIDE_MS = 240;
const LEAVE_MS = 160;

/** How long the heal between acts holds: the bar fills in HEAL_FILL_MS, then stands a moment; in ms at Normal. */
export const HEAL_FILL_MS = 1200;
export const HEAL_MS = 1800;

/**
 * Plays what stands over the page he is on: a cutscene's pictures, and rule 186's beats between two acts, the heal (his HP
 * bar filling from what the boss left to what the heal gives, with no words) and the next act's card. Each page slides over
 * the one before it, as the opening's do, and after the last (`beat` null) that one leaves the way they came. A press goes
 * on (`next`), Esc ends a cutscene (the App's keys); the heal and the act's card go on by themselves.
 */
export function Beats(props: { readonly beat: Beat | null; readonly next: () => void }) {
  const store = useStore();
  const pace = usePace();
  const b = props.beat;
  const page = b === null ? null : pageOf(b);
  const [now, setNow] = useState<{ readonly page: Page | null; readonly under: Page | null }>({ page, under: null });
  const seen = now.page?.key === page?.key ? now : { page, under: pace === 0 ? null : now.page };
  if (seen !== now) setNow(seen);
  const under = seen.under;
  useHold(under === null ? null : (page === null ? LEAVE_MS : SLIDE_MS) * pace, () => setNow((n) => ({ ...n, under: null })), seen);
  useHold(b === null || b.at === "cutscene" ? null : (b.at === "heal" ? HEAL_MS : ACT_CARD_MS) * (pace === 0 ? 1 : pace), props.next, b?.at);
  const pages = (
    <>
      {under !== null && (
        <div key={under.key} className="beat-page" data-goes={page === null ? "true" : undefined} aria-hidden="true" inert>
          {under.shows}
        </div>
      )}
      {page !== null && (
        <div key={page.key} className="beat-page" data-comes="true">
          {page.shows}
        </div>
      )}
    </>
  );
  if (b === null || page === null) return under === null ? null : <div key="beats" className="cutscene" data-over="true">{pages}</div>;
  const panel = b.at === "cutscene" ? b.scene.panels[b.scene.at]! : null;
  return (
    <div
      key="beats"
      className={b.at === "cutscene" && b.again ? "cutscene" : "cutscene dark"}
      data-region={b.at === "act" ? "act-beat" : b.at}
      {...(b.at === "cutscene" ? { "data-cutscene": b.scene.id, "data-panel": b.scene.at, "data-panel-id": panel!.panel } : b.at === "heal" ? { "data-heal-from": b.from, "data-heal-to": b.to } : {})}
      role="button"
      tabIndex={0}
      aria-label="Go on"
      onClick={props.next}
    >
      {pages}
      {b.at === "heal" && (
        <div className="heal-over">
          <HealBar large heal={{ from: b.from, to: b.to, max: b.max, ms: store.clock.frozen() ? 0 : HEAL_FILL_MS * pace }} />
        </div>
      )}
      {b.at === "cutscene" && <GoOn />}
    </div>
  );
}
