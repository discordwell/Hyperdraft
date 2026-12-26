// Page 6. The long way, no words: one huge picture, and a quick strip under it.
//
// The owner, 2026-12-26: "I want it so that the cargo crane & ship is sort of in the background; the shot looks like it's
// just establishing the size of the ship vs. the boarding party, then you notice that oh it's a hand and that hand is going
// to smack them like flies"; and later that day: "I think they can look like hands, but we shouldn't show like a super close
// up shot". So the large picture says how large she is, her hands are scenery on every page before, and nobody points at one.
import type { Page, Panel } from "../../../client/comic/page.ts";

const STRIP = {
  sun: { of: "6-sun", sees: "They run in the sun, twelve small figures in armor. Far behind them a hand of the ship sets a box down." },
  nowhere: { of: "6-nowhere", sees: "The middle of nowhere. Behind them the hand comes back, empty." },
  stops: { of: "6-stops", sees: "They run on. The hand has stopped over the dock." },
  opens: { of: "6-opens", sees: "The ramp is near. Behind them the hand hangs in the air, open, turned toward them. They do not see it." },
  dark: { of: "6-dark", sees: "At the foot of the ramp they stand still and look up. It has become dark around them, and the dark has the shape of a hand." },
} as const;
const Y = 1046, HIGH = 506;
const strip = (what: readonly (keyof typeof STRIP)[]): readonly Panel[] => { const w = (1104 - 18 * (what.length - 1)) / what.length; return what.map((k, i) => ({ id: `6.${i + 2}`, box: [Math.round(48 + i * (w + 18)), Y, Math.round(w), HIGH], picture: { of: STRIP[k].of }, sees: STRIP[k].sees })); };
/** The page with so many panels in its strip. */
export const page6 = (...what: readonly (keyof typeof STRIP)[]): Page => ({
  id: "6", comes: "deals",
  panels: [
    { id: "6.1", box: [48, 48, 1104, 980], picture: { of: "6.1" }, near: [[430, 640, 660, 360], [600, 60, 552, 420]], sees: "From high up, over crates on the dock: the ship, so large that she goes out of the picture on both sides, the shutter of her round port up by a slit. Arms like cranes stand along her back, small; one of them puts a container away. Before her lies the dock, pale, long and empty, and over it run twelve specks in armor. The ramp is at the far right." },
    ...strip(what),
  ],
  strips: [what.map((_, i) => `6.${i + 2}`)],
});
export const PAGE_6: Page = page6("sun", "nowhere", "opens", "dark");
