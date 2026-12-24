// The three pictures a run is chosen by on the title (pages/title.tsx), each seen through a ship's window at the head of its
// board: a clear moon over still water, the Eclipse over a rough sea, and one candle.

import { svgUrl } from "../../../../packages/shell/src/art/seed.ts";
import { stuff } from "../skin-sprites.ts";

const { brass } = stuff;
export type Start = "regular" | "hard" | "tutorial";

const SEEN: Readonly<Record<Start, string>> = {
  regular: `<rect width="80" height="80" fill="#1b5a6c"/><circle cx="46" cy="29" r="27" fill="#7fc0bd" opacity="0.25"/><circle cx="46" cy="29" r="19" fill="#a8d8cc" opacity="0.3"/><circle cx="46" cy="29" r="12.5" fill="#fbf3d6"/><circle cx="42" cy="26" r="2.4" fill="#e3d5ac"/><circle cx="50" cy="33" r="3" fill="#e3d5ac"/>
<path d="M0 50H80V80H0Z" fill="#0c2f45"/><path d="M36 54H57M39 60H54M33 66H60" stroke="#f6ecc4" stroke-width="2.6" stroke-linecap="round" opacity="0.85"/><path d="M8 57H22M64 60H74M14 67H26" stroke="#3f8f98" stroke-width="2" stroke-linecap="round"/>`,
  hard: `<rect width="80" height="80" fill="#2c1648"/><circle cx="41" cy="32" r="29" fill="#8a4fb0" opacity="0.28"/>
<path d="${Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12, r = i % 2 ? 17 : i % 4 ? 23 : 28; return `${i ? "L" : "M"}${(41 + Math.cos(a) * r).toFixed(1)} ${(32 + Math.sin(a) * r).toFixed(1)}`; }).join("")}Z" fill="#ffd27a"/><circle cx="41" cy="32" r="16.5" fill="#fff3cf"/><circle cx="41" cy="32" r="14.5" fill="#0c0618"/>
<path d="M0 60Q8 45 17 57Q26 43 36 57Q46 42 56 57Q66 44 80 58V80H0Z" fill="#120a26"/><path d="M4 58Q10 49 17 58M28 55Q33 47 39 58M48 55Q54 46 60 58" fill="none" stroke="#a68ad6" stroke-width="2.2" stroke-linecap="round"/>`,
  tutorial: `<rect width="80" height="80" fill="#152546"/><circle cx="40" cy="31" r="32" fill="#ffb347" opacity="0.2"/><circle cx="40" cy="31" r="22" fill="#ffc766" opacity="0.3"/>
<path d="M29 48Q40 43 51 48V74H29Z" fill="#f3e4c2"/><path d="M44 46Q51 47 51 49V74H44Z" fill="#cfae86"/><ellipse cx="40" cy="48" rx="11" ry="3.4" fill="#fff6dc"/><path d="M32 50V58Q34 61 36 58V51" fill="#fff6dc"/><path d="M40 48V41" stroke="#4a2c1a" stroke-width="2.4" stroke-linecap="round"/>
<path d="M40 11C49 22 52 28 50 34C48 41 44 43 40 43C36 43 31 41 30 34C29 28 34 23 40 11Z" fill="#ff9d2e"/><path d="M40 21C45 28 46 32 45 36C44 40 42 41 40 41C38 41 35 40 35 36C34 32 37 28 40 21Z" fill="#fff3b8"/>`,
};

const windowOf = (start: Start): string => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><clipPath id="in"><circle cx="40" cy="40" r="36"/></clipPath><linearGradient id="rim" x1="0" y1="0" x2="0.5" y2="1"><stop stop-color="${brass.light}"/><stop offset="0.5" stop-color="${brass.base}"/><stop offset="1" stop-color="${brass.dark}"/></linearGradient></defs>
<circle cx="48" cy="48" r="46" fill="url(#rim)"/><circle cx="48" cy="48" r="46" fill="none" stroke="#2a1512" stroke-width="2"/><circle cx="48" cy="48" r="38.5" fill="#2a1512"/>
<g transform="translate(8 8)" clip-path="url(#in)">${SEEN[start]}</g><path d="M18 36A33 33 0 0 1 38 17" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity="0.35"/>
${[45, 135, 225, 315].map((deg) => { const a = (deg * Math.PI) / 180, x = 48 + Math.cos(a) * 42.2, y = 48 + Math.sin(a) * 42.2; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" fill="${brass.dark}"/><circle cx="${(x - 0.6).toFixed(1)}" cy="${(y - 0.7).toFixed(1)}" r="1.2" fill="#fff1c4"/>`; }).join("")}</svg>`);

export const startPicture: Readonly<Record<Start, string>> = { regular: windowOf("regular"), hard: windowOf("hard"), tutorial: windowOf("tutorial") };
