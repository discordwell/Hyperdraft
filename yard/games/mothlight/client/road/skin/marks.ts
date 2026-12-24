// The chart's marks, each drawn in the ink of the text around it on a 64 by 64 ground; `var(--warm)` is the one warm light.

const line = (d: string, w = 3): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = (d: string, color = "currentColor"): string => `<path d="${d}" fill="${color}"/>`;
const hole = "var(--chart-sea)";

/** Two hooked poles crossed. */
const pole = fill("M12 50 40 20l3.6 3.4L15.5 53.4a2.5 2.5 0 0 1-3.5-3.4Z") + fill("M38 22c-3-7 2-15 10-15 5 0 9 3 9 8 0 4-3 7-7 7l-.6-4.4c2 0 3-1 3-2.6 0-2-1.8-3.4-4.4-3.4-4.6 0-7 4.600-4.600 9.200Z");
const mirrored = (body: string): string => `<g transform="translate(64 0) scale(-1 1)">${body}</g>`;

const ripple = (y: number, w = 2.6): string => line(`M10 ${y}q5.500-5 11 0t11 0 11 0 11 0`, w);

const lighthouse = (lamp: string): string =>
  fill("M26 24h12l4 30H22Z") + `<path d="M24.200 38h15.600l.9 6.500H23.300Z" fill="${hole}"/>` + fill("M23 20h18v4H23Z") + fill("M25 9.500 32 4l7 5.500Z") +
  `<path d="M27 10.500h10V19H27Z" fill="${lamp}" stroke="currentColor" stroke-width="2"/>` + line("M14 57q6-5 12 0t12 0 12 0", 2.6);

export const MARKS: Readonly<Record<string, string>> = {
  fight: pole + mirrored(pole),
  // A horned skull over the water.
  hard: fill("M13 6c-2 9 1 15 7 17-3 3-4.500 7-4.500 11 0 7 3.500 11 8.500 13v7h16v-7c5-2 8.500-6 8.500-13 0-4-1.500-8-4.500-11 6-2 9-8 7-17-3 5-7 8-12 9-2-.8-4.400-1.200-7-1.200s-5 .4-7 1.200c-5-1-9-4-12-9Z") +
    fill("M21 32c0-3 2-5 4.500-5s4.500 2 4.500 5-2 5-4.500 5S21 35 21 32ZM34 32c0-3 2-5 4.500-5s4.500 2 4.500 5-2 5-4.500 5S34 35 34 32ZM32 38l3 6h-6Z", hole) + `<path d="M28 54v-5M32 54v-5M36 54v-5" stroke="${hole}" stroke-width="2"/>`,
  // A fire on two logs.
  cove: fill("M31 6c2 8 14 13 14 25 0 8-6 13-13 13s-13-5-13-12c0-6 4-9 6-14 2 3 3 5 5 6 2-5 2-11 1-18Z") + fill("M32 27c1.500 4 6 6 6 11a6 6 0 0 1-12 0c0-4 4.500-6 6-11Z", hole) + line("M12 55 52 46M12 46l40 9", 5),
  // A stall under a striped awning.
  shop: fill("M10 12h44l5 14c0 4-3 7-7 7s-6-3-6.500-6c-.5 3-3 6-6.800 6S32.500 30 32 27c-.5 3-3 6-6.700 6s-6.300-3-6.800-6c-.5 3-2.500 6-6.500 6s-7-3-7-7Z") + `<path d="M21 14l-2.500 11M32 14v11M43 14l2.500 11" stroke="${hole}" stroke-width="2.600"/>` +
    line("M13 35v19M51 35v19", 3.4) + fill("M9 42h46v5H9Z") + line("M9 57h46", 3.4),
  // A hull on its side, its mast broken.
  wreck: fill("M6 34c14 5 34 7 52 0-2 11-9 17-20 18-14 1-27-6-32-18Z") + line("M24 35 34 9M34 9l-9 5M30 20l14 5", 3.6) + fill("M36 12c7 1 11 5 12 11-5-1-10-2-15-4Z") + ripple(57),
  dark: line("M22 23c0-7 4.500-12 11-12 6 0 10.500 4 10.500 9.500C43.500 29 33 29 33 38", 6) + `<circle cx="33" cy="47.500" r="4" fill="currentColor"/>` + line("M9 54q6-4 12 0M43 54q6-4 12 0", 2.8),
  // Two eyes just above the water.
  ambush: fill("M8 22c9-3 17 1 20 10-9 3-18 0-20-10ZM56 22c-9-3-17 1-20 10 9 3 18 0 20-10Z") + `<path d="M19 23.500v6M45 23.500v6" stroke="${hole}" stroke-width="3.400" stroke-linecap="round"/>` + ripple(43) + ripple(53),
  last: lighthouse(hole),
  lit: lighthouse("var(--warm)"),
  /** A lamp left burning on a buoy. */
  lamp: `<circle cx="32" cy="27" r="6" fill="var(--warm)"/>` + line("M25 17h14v20H25ZM28 17v-3a4 4 0 0 1 8 0v3", 2.6) + fill("M21 38h22l-4 8H25Z") + ripple(52),
};
export const markOf = (kind: string): string => MARKS[kind === "unknown" ? "dark" : kind] ?? MARKS["fight"]!;
