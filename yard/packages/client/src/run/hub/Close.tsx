// The close scene and the walk home (office-and-city.md §1.4, §11): after the reward, the case's place dimmed, the
// speaker's bust, the case's how, and under a thin rule the day's what when the speaker handed one on, its pin
// dropping beside it. A click finishes the typing, the next goes home: a dotted line across the map from the case to
// the office's sign, then the office. Esc goes straight to the office. A day off's close is its picture alone, with no
// words, and no walk home follows it: the day goes to the next morning in the office (BUILD-WORDS W4).

import type { ActNo } from "@yard/core";
import { centroid, noirCity } from "@yard/content-noir";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import type { Frame } from "../../shared/layout/screens.ts";
import { Art } from "../../shared/ui/Art.tsx";
import { useAnim } from "../parts.tsx";
import { RunBar } from "../../shared/ui/RunBar.tsx";
import { CaseCrop, MapGround, mapRect } from "./CityMap.tsx";
import { Fact } from "../parts.tsx";
import { toldDayOff } from "../../shared/session/journal.ts";
import { Backdrop, Face, speakerArt, useHold } from "./parts.tsx";
import { harrow } from "./city.ts";
import { contactOf, containIn, italicRuns, onPicture } from "./places.ts";

/** Characters a second the how and the what type at (§1.4). */
export const TYPE_CPS = 70;

/** The breath between the how and the handed-on what, in characters at TYPE_CPS (about 0.4 s). */
const UNDER_PAUSE = 28;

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

/**
 * The close card's words: the how typed out, then after a breath the handed-on what typed under a thin rule with its
 * pin dropping beside it (hub look, defect 9: the how showed whole and the what popped in 5 s later, the card half
 * empty between). A day off whose own screen said its line shows only what it handed on (defect 10).
 */
export function Close(props: { readonly frame: Frame }) {
  const store = useStore();
  const snap = useSnap();
  const scene = snap.told?.scene ?? null;
  const reduced = !useAnim() || store.clock.frozen();
  const dayOff = toldDayOff(snap.journal);
  const how = scene?.lines ?? [];
  const under = scene?.under ?? [];
  const howN = typedLength(how);
  const underAt = how.length === 0 ? 0 : howN + UNDER_PAUSE;
  const total = under.length === 0 ? howN : underAt + typedLength(under);
  const typing = useTyping(total, scene, reduced);
  // Between two acts (rule 186) the close is the act's that ended: its bar is the boss's reward's, not the next act's.
  const before = snap.seam?.phase === "close" ? snap.seam.plan.before : null;
  const obs = before ?? snap.shown;
  if (scene === null || obs === null) return null;
  const act = obs.run.act;
  const done = typing.chars >= total;
  const W = props.frame.size.w;
  const H = props.frame.size.h;
  const cardW = Math.min(840, W - 64);
  const handed = scene.under !== undefined ? scene.leads.at(-1) : undefined;
  const handedCase = handed === undefined ? null : store.game.content.leads[handed];
  const dropCase = handedCase === null || handedCase === undefined ? null : handedCase.target.kind === "case" ? handedCase.target.case : handedCase.target.routes[0]!.case;
  const drop = handed === undefined || dropCase === null ? null : (contactOf(noirCity, handed, dropCase) ?? store.game.content.cases[dropCase]?.place.plate ?? null);
  const underChars = typing.chars - underAt;
  const place = snap.toldPlace ?? `bg/act/${act}`;
  // The closes' pictures are painted 1672 by 941.
  const whole = containIn(props.frame.size, 1672, 941);
  const short = total < 140;
  // A close with no words (a day off's picture) stands undimmed, with no card.
  const said = how.length > 0 || under.length > 0;
  return (
    <div
      data-region="close" data-hub="close" className="hub close-scene" role="button" tabIndex={0} aria-label="To the office"
      data-typed={done ? "done" : "typing"} data-day-off={dayOff ? "true" : undefined}
      onClick={() => (!done ? typing.finish() : store.goHub({ at: dayOff ? "office" : "walk" }))}
    >
      {said ? (
        <>
          <div className="hub-pic" style={{ inset: 0 }}>
            <Art assetKey={place} act={act} fit="cover" />
          </div>
          <div className="dim" />
        </>
      ) : (
        // A picture with no words is shown whole over its own colours (W4: the cot's sleeper and the desk's clock stood
        // past a 1024-wide screen's edges under cover), the run bar above it.
        <>
          <Backdrop assetKey={place} act={act} />
          <div className="hub-pic" data-close-picture={place} style={{ left: whole.x, top: whole.y, width: whole.w, height: whole.h }}>
            <Art assetKey={place} act={act} fit="fill" />
          </div>
        </>
      )}
      <RunBar style={{ height: 36 }} {...(before === null ? {} : { obs: before })} />
      {said && <div className="close-card" data-region="close-card" data-short={short ? "true" : undefined} style={{ left: (W - cardW) / 2, top: Math.max(70, H * 0.26), width: cardW }}>
        <Face art={speakerArt(scene.speaker)} act={act} className="bust" />
        <div className="words" data-words="story">
          {how.length > 0 && (
            <p className="how" data-how="true">
              <TypedLines lines={how} chars={typing.chars} caret={!done} />
            </p>
          )}
          {under.length > 0 && (
            <>
              {how.length > 0 && <hr className="rule" />}
              <div className="under" data-under={underChars > 0 ? "true" : "coming"}>
                <p>
                  <TypedLines lines={under} chars={Math.max(0, underChars)} caret={!done && underChars > 0} />
                </p>
                {drop !== null && <span className="drop-slot">{underChars > 0 && <Face art={drop} act={act} className="drop" />}</span>}
              </div>
            </>
          )}
        </div>
      </div>}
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
          <Fact sym="boot" tone="paper" size={18} focusable={false} tip={{ title: "The office", line: "" }} />
        </span>
      </div>
      <RunBar style={{ height: 36 }} />
    </div>
  );
}
