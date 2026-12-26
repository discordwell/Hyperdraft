// The game's dress in the wiki every game has (packages/shell/src/wiki/frame/): the night's inks, black line and one hard shadow, and what is of
// this game alone drawn as its own pages draw it: the ten lights, the clock, a present, and whoever is asleep. It comes with the wiki (index.tsx).

import type { WikiFrame } from "../../../packages/shell/src/game.ts";
import { LIMIT } from "../content/limit.ts";
import { Asleep } from "./asleep.tsx";
import { Clock, LimitStrip } from "./light.tsx";
import { painted } from "./painted.ts";
import { Parcel } from "./presents.tsx";
import { INK } from "./skin.tsx";

/** The red of the night, lighter where it is a number on its blue. */
const BAD = "#ff8086";

const CSS = `
.wk {
  --w-leaf: ${INK.night}; --w-deep: ${INK.ink}; --w-raise: ${INK.room}; --w-line: ${INK.mid}; --w-faint: ${INK.room}; --w-ink: ${INK.snow}; --w-ink-2: ${INK.ice};
  --w-paper: ${INK.snow}; --w-paper-2: ${INK.shade}; --w-paper-ink: ${INK.ink}; --w-hot: ${INK.light}; --w-hot-ink: ${INK.ink}; --w-link: ${INK.lightPale};
  --w-bad: ${BAD}; --w-badge: ${INK.red}; --w-badge-ink: ${INK.snow}; --w-veil: ${INK.ink}; --w-veil-o: .74; --w-shade: ${INK.ink};
  --w-common: ${INK.shade}; --w-starter: ${INK.grey}; --w-uncommon: ${INK.ice}; --w-rare: ${BAD}; --w-boss: ${INK.firLight}; --w-special: ${INK.grey};
  --w-head: var(--font-display); --w-head-weight: 800; --w-head-space: .01em; --w-r: 2px; --w-lean: 0deg;
}
.wk .santa-wk { display: grid; place-items: center; }`;

const Pic: NonNullable<WikiFrame["Pic"]> = ({ pic, w, h, otherwise }) => {
  if (!pic.startsWith("santa/")) return otherwise;
  const what = pic.slice("santa/".length), box = { width: w, height: h };
  // On the shelf three lights are as many as can be told apart; larger all ten, in two rows.
  if (what === "limit") return w < 90 ? <span className="santa-wk" style={box}><LimitStrip left={2} of={3} h={Math.min(h * 0.62, w * 0.33)} /></span> : <span className="santa-wk" style={{ ...box, alignContent: "center" }}>{[LIMIT / 2, 1].map((left, i) => <LimitStrip key={i} left={left} of={LIMIT / 2} h={Math.min(h * 0.36, w * 0.2)} />)}</span>;
  if (what === "clock") return <span className="santa-wk" style={box}><Clock turn={2} left={2} size={Math.min(w, h) * 0.86} /></span>;
  if (what === "present") return <span className="santa-wk" style={box}><Parcel w={Math.min(w * 0.92, h * 1.05)} /></span>;
  const who = what.slice("asleep/".length), url = painted(`asleep.${who}`);
  return url === null ? <span className="santa-wk" style={box}><Asleep who={who} u={Math.min(w / 300, h / 200)} /></span> : <img src={url} alt="" style={{ ...box, objectFit: "contain" }} />;
};

export const DRESS: WikiFrame = { css: CSS, Pic };
