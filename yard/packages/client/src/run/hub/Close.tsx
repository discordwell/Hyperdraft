// The close scene and the walk home (office-and-city.md §1.4, §11): after the reward, the case's place dimmed, the
// speaker's bust, the case's how, and under a thin rule the day's what when the speaker handed one on, its pin
// dropping beside it. A click finishes the typing, the next goes home: a dotted line across the map from the case to
// the office, then the office. Esc goes straight to the office.

import type { ActNo } from "@yard/core";
import { centroid, noirCity } from "@yard/content-noir";
import { useState } from "react";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import type { Frame } from "../../shared/layout/screens.ts";
import { Art } from "../../shared/ui/Art.tsx";
import { useAnim } from "../parts.tsx";
import { RunBar } from "../../shared/ui/RunBar.tsx";
import { mapRect } from "./CityMap.tsx";
import { Backdrop, Face, StoryLines, speakerArt, useHold } from "./parts.tsx";
import { harrow } from "./city.ts";
import { contactOf, onPicture, plainStory } from "./places.ts";

/** Characters a second the how types at (§1.4). */
export const TYPE_CPS = 70;

/** How long the walk home holds before the office (§1.4). */
export const WALK_MS = 1200;

export function Close(props: { readonly frame: Frame }) {
  const store = useStore();
  const snap = useSnap();
  const scene = snap.told?.scene ?? null;
  const reduced = !useAnim() || store.clock.frozen();
  const all = scene === null ? 0 : [...scene.lines, ...(scene.under ?? [])].map(plainStory).join(" ").length;
  const [typed, setTyped] = useState(reduced ? Number.POSITIVE_INFINITY : 0);
  // The typing runs on the client's clock; a held clock shows the passage whole.
  useHold(Math.ceil((all / TYPE_CPS) * 1000), () => setTyped(Number.POSITIVE_INFINITY), scene);
  const obs = snap.shown;
  if (scene === null || obs === null) return null;
  const act = obs.run.act;
  const done = typed >= all;
  const W = props.frame.size.w;
  const H = props.frame.size.h;
  const cardW = Math.min(840, W - 64);
  const handed = scene.under !== undefined ? scene.leads.at(-1) : undefined;
  const handedCase = handed === undefined ? null : store.game.content.leads[handed];
  const dropCase = handedCase === null || handedCase === undefined ? null : handedCase.target.kind === "case" ? handedCase.target.case : handedCase.target.routes[0]!.case;
  const drop = handed === undefined || dropCase === null ? null : (contactOf(noirCity, handed, dropCase) ?? store.game.content.cases[dropCase]?.place.plate ?? null);
  return (
    <div
      data-region="close" data-hub="close" className="hub close-scene" role="button" tabIndex={0} aria-label="Go home"
      onClick={() => (done ? store.goHub({ at: "walk" }) : setTyped(Number.POSITIVE_INFINITY))}
    >
      <div className="hub-pic" style={{ inset: 0 }}>
        <Art assetKey={snap.toldPlace ?? `bg/act/${act}`} act={act} fit="cover" />
      </div>
      <div className="dim" />
      <RunBar style={{ height: 36 }} />
      <div className="close-card" data-region="close-card" style={{ left: (W - cardW) / 2, top: Math.max(70, H * 0.26), width: cardW }}>
        <Face art={speakerArt(scene.speaker)} act={act} className="bust" />
        <div className="words" data-words="story" style={{ flex: 1 }}>
          <p className="how" data-how="true" style={{ visibility: "visible" }}>
            <StoryLines lines={scene.lines} />
          </p>
          {scene.under !== undefined && (done || reduced) && (
            <>
              <hr className="rule" />
              <div className="under" data-under="true">
                <p>
                  <StoryLines lines={scene.under} />
                </p>
                {drop !== null && <Face art={drop} act={act} className="drop" />}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** The walk home (§1.4): the map, a dotted line from the closed case's pin to the office's boot sign, then the office. */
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
  return (
    <div data-region="walk" data-hub="walk" className="hub" role="button" tabIndex={0} aria-label="Home" onClick={() => store.goHub({ at: "office" })}>
      {pic.h < props.frame.size.h && <Backdrop assetKey={noirCity.map} act={act} />}
      <div className="hub-pic" style={{ left: pic.x, top: pic.y, width: pic.w, height: pic.h }}>
        <Art assetKey={noirCity.map} act={act} fit="fill" />
      </div>
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
        <path className="walk-line" d={`M${from.x} ${from.y} Q ${(from.x + to.x) / 2} ${Math.min(from.y, to.y) - 60} ${to.x} ${to.y}`} />
      </svg>
      <RunBar style={{ height: 36 }} />
    </div>
  );
}
