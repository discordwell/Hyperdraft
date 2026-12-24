// The close scene and the walk home (office-and-city.md §1.4, §11; BUILD-WORDS W4, W6): after the reward, the case's
// place dimmed, the found thing in front, each speech beside its speaker's portrait, and under a thin rule each lead the
// close told (its follow-ups, the one it hands on), its pin dropping beside its name. A click finishes the typing, the
// next goes home: a dotted line across the map from the case to the office's sign, then the office. Esc goes straight
// to the office. A day off's close is its picture alone, with no words, and no walk home follows it: the day goes to the
// next morning in the office (W4).

import type { ActNo } from "@yard/core";
import { centroid, leadFace, noirCity, noirStory } from "@yard/content-noir";
import type { Passage } from "@yard/content-noir";
import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import type { Frame } from "../../shared/layout/screens.ts";
import { isReal } from "../../shared/assets/resolve.ts";
import { Art } from "../../shared/ui/Art.tsx";
import { SetWords } from "../SetWords.tsx";
import { useAnim } from "../parts.tsx";
import { RunBar } from "../../shared/ui/RunBar.tsx";
import { CaseCrop, MapGround, mapRect } from "./CityMap.tsx";
import { Fact } from "../parts.tsx";
import { toldAtOnce, toldDayOff } from "../../shared/session/journal.ts";
import { Receipt } from "../Reward.tsx";
import { RUN_PHONE } from "../../shared/layout/run-phone.ts";
import { Backdrop, Face, speakerArt, useHold } from "./parts.tsx";
import { harrow } from "./city.ts";
import { containIn, italicRuns, onPicture } from "./places.ts";

/** Characters a second a close's speeches type at (§1.4). */
export const TYPE_CPS = 70;

/** The breath between a close's two speeches, in characters at TYPE_CPS (about 0.4 s). */
const SPEECH_PAUSE = 28;

/** How long the walk home holds before the office (§1.4). */
export const WALK_MS = 1600;

/**
 * Story lines typed out to `chars` characters (their italics kept; a space between lines counts as one). The rest is
 * laid out unseen, so the card holds its final size while it types; `caret` marks where the typing stands.
 */
export function TypedLines(props: { readonly lines: readonly string[]; readonly chars: number; readonly caret?: boolean }) {
  let left = props.chars;
  let caretPut = false;
  const out: ReactNode[] = [];
  const put = (k: string, text: string, italic: boolean) => {
    const seen = left <= 0 ? "" : text.slice(0, left);
    const unseen = text.slice(seen.length);
    left -= text.length;
    const wrap = (key: string, t: string, hidden: boolean) => {
      const style = hidden ? { visibility: "hidden" as const } : undefined;
      return italic ? (
        <i key={key} style={style}>
          {t}
        </i>
      ) : (
        <span key={key} style={style}>
          {t}
        </span>
      );
    };
    if (seen !== "") out.push(wrap(`${k}s`, seen, false));
    if (unseen !== "") {
      if (props.caret === true && !caretPut) {
        out.push(<span key={`${k}c`} className="caret" aria-hidden="true" />);
        caretPut = true;
      }
      out.push(wrap(`${k}u`, unseen, true));
    }
  };
  props.lines.forEach((line, i) => {
    if (i > 0) put(`${i}sp`, " ", false);
    italicRuns(line).forEach((r, k) => put(`${i}.${k}`, r.text, r.italic));
  });
  return <>{out}</>;
}

/** The characters story lines type to, as TypedLines counts them. */
export const typedLength = (lines: readonly string[]): number => lines.reduce((n, l, i) => n + (i > 0 ? 1 : 0) + italicRuns(l).reduce((m, r) => m + r.text.length, 0), 0);

/** Characters typed so far at TYPE_CPS on the client's clock, up to `total`; `finish` shows them all. */
function useTyping(total: number, key: unknown, whole: boolean): { readonly chars: number; readonly finish: () => void } {
  const store = useStore();
  const [chars, setChars] = useState(whole ? total : 0);
  useEffect(() => {
    if (whole) {
      setChars(total);
      return;
    }
    const clock = store.clock;
    const t0 = clock.now();
    let live = true;
    setChars(0);
    clock.loop(() => {
      if (!live) return false;
      const n = Math.min(total, Math.floor(((clock.now() - t0) * TYPE_CPS) / 1000));
      setChars((c) => (c >= total ? c : n));
      return n < total;
    });
    return () => {
      live = false;
    };
  }, [store, total, key, whole]);
  return { chars, finish: () => setChars(total) };
}

/** A close picture's shape (W13 painted every `close/<x>` at 1672 x 941; `close/sal` and `close/numbers_man` at 1671). */
const FOUND_ASPECT = 1672 / 941;

/** The gaps round the found thing and the card under it, in px. */
const GAP = 16;

/** The run bar's height over every hub screen. */
const RUN_BAR_H = 36;

/**
 * Where the found thing stands and the card goes under it: the picture as large as the frame holds above the card's
 * measured height, contained, never cropped (each blank a word is set over stays on screen at every size; at 1024 wide a
 * cover cropped 209 to 300 px off each side, yard/notes/words-art-check-2.md), the two centred together under the bar.
 */
export function foundBox(W: number, H: number, cardH: number): { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly cardY: number } {
  const top = RUN_BAR_H + GAP;
  const below = cardH > 0 ? cardH + GAP : 0;
  const h = Math.max(0, Math.min(H - top - below - GAP, (W - 2 * GAP) / FOUND_ASPECT));
  const w = h * FOUND_ASPECT;
  const y = top + Math.max(0, (H - top - GAP - (h + below)) / 2);
  return { x: (W - w) / 2, y, w, h, cardY: y + h + GAP };
}

/** One speech of a close: the speaker's portrait beside the words, typed out to `chars` characters. */
function Speech(props: { readonly speaker: Passage["speaker"]; readonly lines: readonly string[]; readonly act: number; readonly chars: number; readonly done: boolean; readonly children?: ReactNode }) {
  return (
    <div className="close-speech" data-speech={props.speaker}>
      <Face art={speakerArt(props.speaker)} act={props.act} className="bust" />
      <div className="words" data-words="story">
        <p className="how" data-how="true">
          <TypedLines lines={props.lines} chars={props.chars} caret={!props.done && props.chars > 0 && props.chars < typedLength(props.lines)} />
        </p>
        {props.children}
      </div>
    </div>
  );
}

/**
 * The close (BUILD-WORDS W6): the case's place dimmed; in front, the found thing (the schedule, the bedroll, the ledger
 * page), contained; under it each speech beside its speaker's portrait, typed out in a breath; and each lead it told
 * (a follow-up, the lead it hands on) as its pin and its name under a thin rule. A close may have no words, and the school has two speeches. Without a found
 * thing the card stands where it always has. A close with no words and nothing found (a day off's picture, W4) is shown
 * whole over its own colours. Regression (hub look, defect 9): the words showed whole and the handed-on lead popped in
 * 5 s later, the card half empty between.
 */
/** How long a close with nothing to say holds before it goes on. */
export const DAY_OFF_MS = 2500;

export function Close(props: { readonly frame: Frame }) {
  const store = useStore();
  const snap = useSnap();
  const scene = snap.told?.scene ?? null;
  const reduced = !useAnim() || store.clock.frozen();
  const dayOff = toldDayOff(snap.journal);
  const how = scene?.lines ?? [];
  const answer = scene?.answer?.lines ?? [];
  const howN = typedLength(how);
  const answerAt = how.length === 0 ? 0 : howN + SPEECH_PAUSE;
  const total = answer.length === 0 ? howN : answerAt + typedLength(answer);
  const typing = useTyping(total, scene, reduced);
  // The receipt of a case that had no reward screen (one paid in gold, one that pays nothing). Regression (a player's
  // log, 2026-12-22): "last press, black, tomorrow's office. No slip, no word from him, no picture."
  const slip = !dayOff && toldAtOnce(snap.journal) ? snap.receipt : null;
  // A close that is a picture with no words and nothing to choose (WORDS.md rule 8; a day off's, a case's whose receipt
  // was read) goes on by itself after a breath, as the intro's wordless panel does; a press still goes at once (the
  // words build's screen look, 2026-12-09: "the day-off pictures have no words but still wait for a click").
  const mute = total === 0 && slip === null && (scene?.leads.length ?? 0) === 0;
  const goOn = () => store.goHub({ at: dayOff ? "office" : "walk" });
  useHold(DAY_OFF_MS, () => {
    if (mute) goOn();
  }, mute ? scene : null);
  const card = useRef<HTMLDivElement>(null);
  const [cardH, setCardH] = useState(0);
  useLayoutEffect(() => {
    const el = card.current;
    if (el === null) return;
    const read = () => setCardH(el.offsetHeight);
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [scene]);
  // Between two acts (rule 186) the close is the act's that ended: its bar is the boss's reward's, not the next act's.
  const before = snap.seam?.phase === "close" ? snap.seam.plan.before : null;
  const obs = before ?? snap.shown;
  if (scene === null || obs === null) return null;
  const act = obs.run.act;
  const done = typing.chars >= total;
  const H = props.frame.size.h;
  const phone = props.frame.form === "phone";
  // The receipt stands in a column at the left, and the found thing and the words have the rest.
  const slipW = slip === null ? 0 : phone ? RUN_PHONE.receipt : 288;
  const left = slip === null ? 0 : slipW + (phone ? GAP : 2 * GAP);
  const W = props.frame.size.w - left;
  // The leads the close told, its follow-ups and the one it hands on, each as its map pin and its name (W6).
  const leadsOn = scene.leads.flatMap((lead) => {
    const def = store.game.content.leads[lead];
    if (def === undefined) return [];
    const at = def.target.kind === "case" ? def.target.case : def.target.routes[0]!.case;
    // The lead's one face, as its card and its map pin show it (leadFace), else its case's place.
    return [{ lead, title: def.title, pin: leadFace(noirStory, lead, act as ActNo, scene) ?? store.game.content.cases[at]?.place.plate ?? null }];
  });
  const place = snap.toldPlace ?? `bg/act/${act}`;
  const found = scene.picture !== undefined && isReal(scene.picture) ? scene.picture : null;
  const words = how.length > 0 || answer.length > 0;
  const box = found === null ? null : foundBox(W, H, words || leadsOn.length > 0 ? cardH : 0);
  // A close with no words and nothing found in front (a day off's picture) is shown whole over its own colours: under
  // cover the cot's sleeper and the desk's clock stood past a 1024-wide screen's edges (W4). The closes' pictures are
  // painted 1672 by 941.
  const whole = box === null && !words && slip === null ? containIn(props.frame.size, 1672, 941) : null;
  const cardW = box === null ? Math.min(840, W - 64) : Math.max(Math.min(560, W - 2 * GAP), box.w);
  const short = total < 140;
  // The receipt stands beside the words, level with them; alone at the middle; and beside a found thing at the page's edge.
  const slipAt =
    box !== null || phone ? { left: phone ? 8 : 2 * GAP, width: slipW }
    : words || leadsOn.length > 0 ? { left: left + (W - cardW) / 2 - slipW - GAP, width: slipW, top: Math.max(70, H * 0.26), bottom: "auto" }
    : { left: (props.frame.size.w - slipW) / 2, width: slipW };
  const handOn =
    leadsOn.length === 0
      ? null
      : leadsOn.map((l) => (
          <div key={l.lead} className="handed" data-lead-on={l.lead} data-shown={done ? "true" : "coming"}>
            <span className="drop-slot">{done && l.pin !== null && <Face art={l.pin} act={act} className="drop" />}</span>
            <span className="lead-name display" style={{ visibility: done ? "visible" : "hidden" }}>
              {l.title}
            </span>
          </div>
        ));
  return (
    <div
      data-region="close" data-hub="close" className="hub close-scene" role="button" tabIndex={0} aria-label="To the office"
      data-typed={done ? "done" : "typing"} data-found={found ?? undefined} data-day-off={dayOff ? "true" : undefined}
      onClick={() => (!done ? typing.finish() : goOn())}
    >
      {whole === null ? (
        <>
          <div className="hub-pic" style={{ inset: 0 }}>
            <Art assetKey={place} act={act} fit="cover" />
          </div>
          <div className="dim" />
        </>
      ) : (
        <>
          <Backdrop assetKey={place} act={act} />
          <div className="hub-pic" data-close-picture={place} style={{ left: whole.x, top: whole.y, width: whole.w, height: whole.h }}>
            <Art assetKey={place} act={act} fit="fill" />
          </div>
        </>
      )}
      {box !== null && (
        <div className="close-found" data-region="close-found" data-close-picture={found} style={{ left: left + box.x, top: box.y, width: box.w, height: box.h }}>
          <Art assetKey={found!} act={act} fit="fill" />
          {/* The words its painting leaves blank (the ledger's row, the letter, the stencil; W11). */}
          <SetWords picture={found!} fit="fill" />
        </div>
      )}
      <RunBar style={{ height: RUN_BAR_H }} {...(before === null ? {} : { obs: before })} />
      {slip !== null && (
        <div className="close-slip" data-region="close-slip" style={slipAt}>
          <Receipt r={slip} act={act} relics={obs.run.relics} />
        </div>
      )}
      {(words || handOn !== null) && (
        <div
          ref={card}
          className="close-card"
          data-region="close-card"
          data-short={short && box === null && answer.length === 0 ? "true" : undefined}
          data-under-found={box === null ? undefined : "true"}
          style={{ left: left + (W - cardW) / 2, top: box !== null ? box.cardY : whole !== null ? Math.max(70, H - cardH - 24) : Math.max(70, H * 0.26), width: cardW }}
        >
          {how.length > 0 && (
            <Speech speaker={scene.speaker} lines={how} act={act} chars={typing.chars} done={done}>
              {answer.length === 0 && handOn !== null && (
                <>
                  <hr className="rule" />
                  {handOn}
                </>
              )}
            </Speech>
          )}
          {answer.length > 0 && scene.answer !== undefined && (
            <Speech speaker={scene.answer.speaker} lines={answer} act={act} chars={Math.max(0, typing.chars - answerAt)} done={done}>
              {handOn !== null && (
                <>
                  <hr className="rule" />
                  {handOn}
                </>
              )}
            </Speech>
          )}
          {how.length === 0 && answer.length === 0 && handOn !== null && <div className="words handed-only">{handOn}</div>}
        </div>
      )}
    </div>
  );
}

/**
 * The walk home after a case (§1.4): the map at its own grade, the closed case's pin, a dotted route in chalk over an
 * ink casing to the office's boot sign, then the office. The sign has no word on it, "The office" under the pointer
 * (first-run.new.md 15). Regression (hub look, defect 5): the bare painting flashed brighter than the map, the route was
 * red on red brick, and nothing marked either end, so it read as a glitch.
 */
export function Walk(props: { readonly frame: Frame }) {
  const store = useStore();
  const snap = useSnap();
  useHold(WALK_MS, () => store.goHub({ at: "office" }));
  const obs = snap.shown;
  if (obs === null) return null;
  const act = obs.run.act as ActNo;
  const pic = mapRect(props.frame);
  const last = snap.journal.findLast((e) => e.caseName !== null)?.caseName ?? null;
  const caseId = last === null ? null : (Object.values(store.game.content.cases).find((c) => c.name === last)?.id ?? null);
  const town = harrow();
  const from = onPicture(pic, (caseId !== null ? town.where[caseId]?.spot : undefined) ?? centroid(town.districts.flats.poly));
  const to = onPicture(pic, centroid(town.buildings.office.poly));
  // Walking the beat is a dotted loop from the office's sign out through the case and home again (seams.pictures.md:
  // "the map with a dotted loop through the Flats and back to the office's sign"); a followed lead, a line home.
  const beat = snap.journal.findLast((e) => e.followed !== undefined || e.t === "walkBeat")?.t === "walkBeat";
  const d = beat
    ? `M${to.x} ${to.y} Q ${(from.x + to.x) / 2 - 70} ${Math.min(from.y, to.y) - 70} ${from.x} ${from.y} Q ${(from.x + to.x) / 2 + 70} ${Math.max(from.y, to.y) + 70} ${to.x} ${to.y}`
    : `M${from.x} ${from.y} Q ${(from.x + to.x) / 2} ${Math.min(from.y, to.y) - 60} ${to.x} ${to.y}`;
  return (
    <div data-region="walk" data-hub="walk" data-walk={beat ? "beat" : "home"} className="hub" role="button" tabIndex={0} aria-label="To the office" onClick={() => store.goHub({ at: "office" })}>
      {pic.h < props.frame.size.h && <Backdrop assetKey={noirCity.map} act={act} />}
      <div className="hub-pic" style={{ left: pic.x, top: pic.y, width: pic.w, height: pic.h }}>
        <MapGround act={act} />
      </div>
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
        <path className="walk-casing" d={d} />
        <path className="walk-line" data-walk-line="true" d={d} />
      </svg>
      {caseId !== null && (
        <span className="pin walk-from" data-walk-from={caseId} style={{ left: from.x, top: from.y }}>
          <span className="face">
            <CaseCrop caseId={caseId} act={act} />
          </span>
        </span>
      )}
      <div className="building" data-walk-to="office" style={{ left: to.x, top: to.y }}>
        <span className="sign">
          <Fact sym="boot" tone="paper" size={18} focusable={false} tip={{ page: null, title: "The office", line: "" }} />
        </span>
      </div>
      <RunBar style={{ height: 36 }} />
    </div>
  );
}
