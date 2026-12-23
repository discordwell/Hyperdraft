// The inside of a box, for Ten Cards (docs/yard/four-dollars/fights.md, 73): the lid's boards overhead, light through one
// gap in them, dirt coming in, and the dark below. Drawn in code, so it needs no painting.

import { seeded, svgDoc, within } from "./ink.ts";

const W = 1440;
/** As tall as a painted place: its boards go on up behind the rail. */
const H = 800;
/** Where the gap in the lid is. */
const GAP = 366;
/** Where the lit boards end and the dark begins, as on the painted places. */
const DARK = 482;
const BOARD = 50;

export function boxSvg(): string {
  const r = seeded("the box");
  const lines: string[] = [];
  const nails: string[] = [];
  for (let y = DARK - 10 * BOARD; y < H; y += BOARD) {
    const w = (): number => within(r, -4, 4);
    const at = `M-10 ${y + w()} C 300 ${y + w() * 2} 620 ${y + w() * 2} 760 ${y + w()} S 1200 ${y + w() * 2} 1450 ${y + w()}`;
    lines.push(`<path d="${at}" fill="none" stroke="#0b0710" stroke-width="${within(r, 3, 6).toFixed(1)}"/><path d="${at}" transform="translate(0 4)" fill="none" stroke="#fff" stroke-opacity=".09" stroke-width="2"/>`);
    for (const x of [250, 1190]) nails.push(`<circle cx="${(x + within(r, -5, 5)).toFixed(0)}" cy="${y + BOARD / 2}" r="4.6" fill="#17101a"/><circle cx="${x - 1}" cy="${y + BOARD / 2 - 1.4}" r="1.6" fill="#fff" fill-opacity=".25"/>`);
  }
  const dirt: string[] = [];
  for (const [x, long] of [[560, 50], [668, 96], [742, 128], [838, 80], [960, 62]] as const) {
    for (let i = 0; i < 90; i++) {
      const t = r() ** 1.4;
      dirt.push(`<circle cx="${(x + within(r, -1, 1) * (2 + 13 * t)).toFixed(1)}" cy="${(GAP + 6 + t * long).toFixed(1)}" r="${within(r, 0.7, 2.3).toFixed(1)}"/>`);
    }
  }
  const gap = `M330 ${GAP} c 150 4 230 -4 310 0 s 160 6 260 4 s 160 8 250 10`;
  return svgDoc(W, H, [
    `<defs>
      <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .16" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.7 0 0 0 -.62"/></filter>
      <filter id="soft" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="7"/></filter>
      <radialGradient id="lit" gradientUnits="userSpaceOnUse" cx="760" cy="${GAP}" r="430" gradientTransform="matrix(1 0 0 .42 0 ${GAP * 0.58})"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".95"/><stop offset=".35" stop-color="#f3b65c" stop-opacity=".5"/><stop offset="1" stop-color="#f3b65c" stop-opacity="0"/></radialGradient>
      <linearGradient id="shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".34"/><stop offset="1" stop-color="#8fa0ff" stop-opacity="0"/></linearGradient>
    </defs>`,
    `<rect width="${W}" height="${DARK}" fill="#7d5136"/><rect y="${DARK}" width="${W}" height="${H - DARK}" fill="#1b1d49"/>`,
    `<rect width="${W}" height="${DARK}" fill="url(#lit)"/>`,
    `<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".62"/>`,
    lines.join(""), nails.join(""),
    `<path d="M660 ${GAP + 4} L 900 ${GAP + 6} L 1090 ${H} L 560 ${H} Z" fill="url(#shaft)" filter="url(#soft)"/>`,
    `<path d="${gap}" fill="none" stroke="#ffd98a" stroke-width="16" stroke-opacity=".6" filter="url(#soft)"/><path d="${gap}" fill="none" stroke="#fff6d2" stroke-width="5.5" stroke-linecap="round"/>`,
    `<g fill="#3a2016">${dirt.join("")}</g>`,
  ].join(""), ` preserveAspectRatio="xMidYMid slice"`);
}
