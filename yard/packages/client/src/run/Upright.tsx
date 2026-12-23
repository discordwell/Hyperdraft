// The page a phone shows held upright, before it is turned (shared/app/frame.tsx `AskLayer`): the game's name with the
// way back to the site's other games over it, the title's own street with Augie in it, the wins in a row this browser
// remembers, and one line saying what to do. The first script draws it before the game has come (Door.tsx), so nothing of
// the game is imported here. Regression (2026-12-22): the first thing a phone showed of the game was "Turn the phone." on
// a bare ground.

import type { Past } from "../shared/session/past.ts";
import { skin } from "../shared/theme/skin.ts";
import { Streaks } from "./Streak.tsx";
import { TitleStill, TitleBlock } from "./TitlePage.tsx";

/** The page's margin on a side, inside the phone's own strip there (a notch, the home bar). */
const inset = (side: "top" | "right" | "bottom" | "left", px: number): string => `calc(${px}px + env(safe-area-inset-${side}, 0px))`;

/** Augie in the narrow page's middle. */
const AUGIE = "72% 50%";

/** A phone and the way it turns. */
function Turning() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 40" width={48} height={40} fill="none" stroke="var(--spot)" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}>
      <rect x={4} y={4} width={17} height={31} rx={3} />
      <path d="M11 30.5h3" />
      <path d="M27 8c8 0 13 5 13 14" />
      <path d="M35 18 40 23.5l5-5.5" />
    </svg>
  );
}

export function Upright(props: { readonly words: string; readonly past: Past }) {
  return (
    <>
      <TitleStill at={AUGIE} />
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: `linear-gradient(to bottom, ${skin.title.cover}, transparent 34%), linear-gradient(to top, ${skin.title.cover} 14%, transparent 40%)` }} />
      <div className="col" style={{ position: "absolute", inset: 0, boxSizing: "border-box", padding: `${inset("top", 28)} ${inset("right", 24)} ${inset("bottom", 32)} ${inset("left", 24)}`, gap: 22 }}>
        <TitleBlock />
        <div style={{ marginTop: "auto" }}>
          <Streaks past={props.past} />
        </div>
        <div role="alert" className="row" style={{ gap: 16, alignItems: "center", flexWrap: "nowrap", fontFamily: "var(--font-display)", fontSize: 34, lineHeight: 1.1 }}>
          <Turning />
          {props.words}
        </div>
      </div>
    </>
  );
}
