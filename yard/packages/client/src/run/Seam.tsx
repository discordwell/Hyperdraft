// The cutscene player (rule 186; story v3 7; story-v3 BUILD 5, K1; the won run's ending since story v2 K7), built from
// the intro's (hub/Prologue.tsx): each painting as large as the window leaves room for, one or two lines under it, each
// beside its speaker's face. It waits for him: any key or click goes on, Esc ends the cutscene. Words a painting holds are set in code: the pages' witness column and the
// carbon's band (set-words.ts), the Ledger's masthead and headlines (Ledger.tsx). And the beats between the two
// cutscenes of a seam: the heal, shown as the HP bar filling with no words.

import type { Content, EndingPanel } from "@yard/core";
import { healsFromHere, wordsOf } from "@yard/core";
import { useEffect } from "react";
import { actCardKeys, filesOf } from "../shared/assets/next.ts";
import { useStanding } from "../shared/assets/ready.ts";
import { catalogRow } from "../shared/assets/resolve.ts";
import type { Beat, Cutscene } from "../shared/app/seam.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { usePace } from "../shared/app/pace.ts";
import { ACT_CARD_MS } from "../shared/timeline/durations.ts";
import { Art } from "../shared/ui/Art.tsx";
import { HealBar } from "../shared/ui/RunBar.tsx";
import { ActCard } from "./ActCard.tsx";
import { Face, GoOn, useHold } from "./hub/parts.tsx";
import type { Page } from "./Laid.tsx";
import { Laid } from "./Laid.tsx";
import { LedgerType } from "./Ledger.tsx";
import { SetWords } from "./SetWords.tsx";

/**
 * The portrait of a cutscene's speaker, by the name the panel gives them (content's people: "Dot Pruitt" is `dot`), or
 * null for one with no portrait.
 */
function speakerBust(people: Content["people"], name: string): string | null {
  const id = Object.values(people).find((p) => p.name === name || p.unmet?.as === name.toLowerCase())?.id;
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

/** The page a beat stands on: two may stand on one, for the heal fills over the picture the act closed on. */
function pageOf(b: Beat, says: readonly string[]): Page | null {
  if (b.at === "act") return { key: `act.${b.act}`, shows: <ActCard card={{ act: b.act }} heal={b.heal === null ? 0 : b.heal.to - b.heal.from} says={says} /> };
  const scene = b.at === "cutscene" ? b.scene : b.over === null ? null : { ...b.over, at: b.over.panels.length - 1 };
  if (scene === null) return { key: "dark", shows: <div className="panel-sheet dark" /> };
  return scene.panels[scene.at] === undefined ? null : { key: `${scene.id}.${scene.at}`, shows: <Sheet scene={scene} /> };
}

/** The pictures a beat is drawn with. */
const picturesOf = (b: Beat | null): string[] =>
  b === null || b.at === "heal" ? [] : b.at === "act" ? filesOf(actCardKeys(b.act), b.act) : filesOf([b.scene.panels[b.scene.at]?.panel.replace(".", "/") ?? ""], b.scene.act);

/** The mark a profile keeps once it has read on an act's card that a case heals less from here on. */
const HEALS_FROM_HERE = "heals-from-here";

/** What is otherwise from this act on, off the board that lies under its card (core `BoardView.heals`); nothing on any other. */
function useActSays(b: Beat | null): readonly string[] {
  const store = useStore();
  const board = useSnap().obs?.screen;
  return b?.at === "act" && board?.view === "board" && board.heals !== undefined ? healsFromHere(board.heals, wordsOf(store.game)) : [];
}

/** How long the heal between acts holds: the bar fills in HEAL_FILL_MS, then stands a moment; in ms at Normal. */
export const HEAL_FILL_MS = 1200;
export const HEAL_MS = 1800;

/**
 * Plays what stands over the page he is on: a cutscene's pictures, and rule 186's beats between two acts, the heal (his HP
 * bar filling from what the boss left to what the heal gives, with no words) and the next act's card. Each page slides over
 * the one before it, as the opening's do, and the last leaves the way they came (`beat` null). A press goes
 * on (`next`), Esc ends a cutscene (the App's keys); the heal and the act's card go on by themselves, but for a card that
 * says something this profile has not read yet: it waits for him as a picture does.
 */
export function Beats(props: { readonly beat: Beat | null; readonly next: () => void }) {
  const store = useStore();
  const pace = usePace();
  // Each comes sharp: the one before it stands until its pictures are here. The first comes at once, for the page under it
  // is the next act's already.
  const b = useStanding(props.beat, picturesOf(props.beat));
  const says = useActSays(b);
  const { taught } = useSnap().profile;
  const page = b === null ? null : pageOf(b, says);
  const waits = says.length > 0 && !taught.includes(HEALS_FROM_HERE);
  useEffect(() => (waits ? () => store.markTaught(HEALS_FROM_HERE) : undefined), [waits, store]);
  useHold(b === null || b !== props.beat || b.at === "cutscene" || waits ? null : (b.at === "heal" ? HEAL_MS : ACT_CARD_MS) * (pace === 0 ? 1 : pace), props.next, b?.at);
  const pages = (
    <div className="laid-pages">
      <Laid page={page} />
    </div>
  );
  if (b === null || page === null) return <div key="beats" className="cutscene" data-over="true">{pages}</div>;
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
      {(b.at === "cutscene" || waits) && <GoOn />}
    </div>
  );
}
