// A foe of the second or third act whose picture is not painted yet stands as a black paper cut of itself: its shape in ink, the act's tone
// where the paper is cut out, and a hard pale edge on the side the light comes from. Each is known by the parts under.md names. One drops out of
// use by itself as its picture comes (painted.ts); the names and states are those of the pictures' orders.

import { type Picture, PICTURES } from "./painted.ts";
import { INK } from "./skin.tsx";

type Cut = { readonly w: number; readonly h: number; readonly foot?: number; readonly ink: string; /** What is cut out of it. */ readonly cut?: string; /** Ink again, over what is cut out. */ readonly over?: string; /** The one thing in it that has a colour of its own. */ readonly own?: string };

const r1 = (n: number): string => String(Math.round(n * 10) / 10);
const P = (d: string): string => `<path d="${d}"/>`;
const C = (x: number, y: number, r: number, ry = r): string => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r)}" ry="${r1(ry)}"/>`;
const R = (x: number, y: number, w: number, h: number, turn = 0): string => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"${turn === 0 ? "" : ` transform="rotate(${turn} ${r1(x + w / 2)} ${r1(y + h / 2)})"`}/>`;
/** A line so many wide. */
const L = (d: string, w: number): string => `<path d="${d}" fill="none" stroke-width="${w}"/>`;
const at = (x: number, y: number, body: string, turn = 0, k = 1): string => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${turn}) scale(${k})">${body}</g>`;
const row = (n: number, f: (i: number) => string): string => Array.from({ length: n }, (_, i) => f(i)).join("");
const leaf = (x: number, y: number, l: number, turn: number): string => at(x, y, P(`M0 0Q${r1(l * 0.42)} ${r1(-l * 0.36)} ${r1(l)} 0Q${r1(l * 0.42)} ${r1(l * 0.36)} 0 0Z`), turn);
const vein = (x: number, y: number, l: number, turn: number): string => at(x, y, L(`M${r1(l * 0.14)} 0H${r1(l * 0.82)}`, 2.5), turn);
const vine = (leaves: readonly (readonly [number, number, number, number])[]): { readonly ink: string; readonly cut: string } => ({ ink: leaves.map((l) => leaf(...l)).join(""), cut: leaves.map((l) => vein(...l)).join("") });

const shoot = vine([[62, 118, 46, 200], [74, 96, 48, -25], [66, 62, 44, 205], [82, 48, 46, -60], [34, 30, 28, 120]]);

const cabinet = (door: boolean): Cut => ({
  w: 130, h: 300, foot: 0.5, ink: R(2, 4, 126, 296),
  cut: door ? `${R(14, 18, 102, 262)}` : `${row(10, (i) => L(`M16 ${30 + i * 26}H88`, 4))}${row(10, (i) => C(106, 30 + i * 26, i % 3 === 1 ? 5 : 3))}`,
  ...(door ? { over: `${row(6, (i) => R(22, 30 + i * 42, 86, 24))}${L("M30 42C70 90 10 120 60 170S20 230 74 276", 7)}${L("M96 40C60 110 112 150 80 210S104 250 92 276", 6)}`, own: row(6, (i) => `<rect x="86" y="${38 + i * 42}" width="14" height="7" fill="${INK.red}"/>`) } : {}),
});
/** The shutter so far down, `to` px of its 226. */
const shutter = (to: number): Cut => ({
  w: 300, h: 290, foot: 0.5, ink: `${R(4, 2, 292, 44)}${R(8, 40, 18, 250)}${R(274, 40, 18, 250)}${R(24, 44, 252, to)}${R(16, 40 + to, 268, 18)}`,
  cut: `${row(Math.floor(to / 17), (i) => L(`M34 ${56 + i * 17}H266`, 3.5))}${L("M20 24H280", 4)}${row(5, (i) => P(`M${86 + i * 28} ${45 + to}h14l-8 9h-14Z`))}`,
});
const mast = (lit: boolean): Cut => ({
  w: 120, h: 340, foot: 0.5, ink: `${L("M60 60L18 340M60 60L102 340M60 48V120", 8)}${L("M48 140L76 170M72 140L42 170M40 196L86 236M80 196L32 236M30 262L98 312M92 262L22 312M46 150H74M36 216H84M26 286H94", 5)}${R(40, 40, 40, 14)}${lit ? "" : C(60, 24, 17)}${L("M34 96H86M40 80H80", 6)}`,
  cut: lit ? "" : C(60, 24, 9),
  ...(lit ? { own: `<circle cx="60" cy="24" r="23" fill="${INK.redDark}"/><circle cx="60" cy="24" r="16" fill="${INK.red}" stroke="${INK.ink}" stroke-width="4"/><path d="M52 18a9 9 0 0 1 8-5" fill="none" stroke="${INK.snow}" stroke-width="4"/>` } : {}),
});
/** The machine in the wall with its flap; in it lies what it lends, which is limit, or nothing. */
const machine = (full: boolean): Cut => ({
  w: 380, h: 310, foot: 0.5, ink: `${P("M6 310V34L30 4H350L374 34V310Z")}`,
  cut: `${R(44, 40, 180, 88)}${row(9, (i) => R(256 + (i % 3) * 30, 44 + Math.floor(i / 3) * 28, 20, 18))}${L("M256 142H338", 6)}${P("M52 186H328L346 270H34Z")}`,
  over: `${P("M64 62L108 74V84L64 78ZM204 62L160 74V84L204 78Z")}${L("M96 110Q134 98 172 110", 6)}${P("M62 196H318L334 262H46Z")}${row(8, (i) => P(`M${66 + i * 32} 194h22l-11 18Z`))}`,
  ...(full ? { own: row(3, (i) => `<rect x="${112 + i * 56}" y="218" width="42" height="34" fill="${INK.light}" stroke="${INK.ink}" stroke-width="4"/><path d="M${133 + i * 56} 218v34M${112 + i * 56} 234h42" stroke="${INK.ink}" stroke-width="4"/>`) } : {}),
});

const CUTS: Readonly<Record<string, Cut>> = {
  // ---- the second act ----
  "shoot.rest": { w: 130, h: 160, foot: 0.55, ink: `${L("M76 160C54 128 92 104 72 70C58 44 78 22 54 14C30 8 12 24 20 40C26 48 36 42 32 34", 11)}${shoot.ink}`, cut: shoot.cut },

  // ---- the third act ----
  "race.rest": { w: 200, h: 112, foot: 0.5, ink: `${P("M8 78C8 40 52 26 104 26C156 26 192 42 192 78L184 100H18Z")}${R(76, 10, 50, 18)}${L("M126 18C160 -6 196 12 190 44", 5)}${C(48, 100, 12)}${C(152, 100, 12)}${row(5, (i) => L(`M18 90L${2 + i * 3} ${98 + i * 3}`, 4))}`, cut: `${L("M16 72C40 86 160 86 184 72", 5)}${P("M38 46L66 54L62 62L40 56Z")}${P("M104 42L78 54L82 62L102 54Z")}${R(130, 44, 26, 8)}` },
  "printer.rest": {
    w: 250, h: 300, foot: 0.55, ink: `${R(56, 92, 184, 208)}${R(46, 72, 204, 26)}${P("M70 72L88 40H232V72Z")}${P("M92 40L112 6H214L226 40Z")}${P("M60 132L4 150V166L60 156Z")}${R(48, 292, 200, 8)}`,
    cut: `${P("M58 138L10 152C-2 182 16 208 2 238L30 230C44 204 28 182 34 160L58 152Z")}${L("M76 184H224M76 232H224", 5)}${R(130, 200, 40, 8)}${R(130, 248, 40, 8)}${R(150, 106, 70, 24)}${P("M82 108L112 116L108 124L84 118Z")}`,
    over: `${L("M14 176L28 172M16 192L28 189M12 208L24 204", 4)}${C(164, 118, 4)}${C(180, 118, 4)}${C(204, 118, 7)}`,
  },
  "turnstile.rest": { w: 240, h: 200, foot: 0.66, ink: `${P("M112 200V54C112 26 216 26 216 54V200Z")}${R(100, 192, 130, 8)}${C(112, 84, 20)}${L("M112 84L10 72M112 84L52 170M112 84L70 4", 13)}${C(10, 72, 9)}${C(52, 170, 9)}${C(70, 5, 9)}`, cut: `${R(140, 58, 52, 26)}${L("M136 106H196M136 124H196", 5)}${C(112, 84, 7)}`, over: L("M154 63L178 79M178 63L154 79", 5) },
  "balancer.rest": cabinet(false),
  "balancer.open": cabinet(true),
  "update.rest": shutter(82),
  "update.half": shutter(158),
  "update.down": {
    w: 300, h: 290, foot: 0.5, ink: `${R(4, 2, 292, 44)}${R(8, 40, 18, 250)}${R(274, 40, 18, 250)}${P("M26 290V196L92 172L148 206L214 164L274 200V290Z")}`,
    cut: `${L("M20 24H280", 4)}${L("M34 216L92 192L148 226L214 184L266 214M34 236L92 212L148 246L214 204L266 234M34 256L92 232L148 266L214 224L266 254M34 276L92 254L130 276M170 276L214 246L266 274", 4)}`,
  },
  "meeting.rest": { w: 140, h: 210, foot: 0.52, ink: `${P("M62 8C96 -2 120 6 118 26L108 108C104 120 74 120 68 110Z")}${P("M26 112H118L112 134H22C12 130 14 114 26 112Z")}${L("M36 112V84H70M72 134V172M72 170L18 192M72 170L126 192M72 170L46 200M72 170L98 200M72 170V200", 9)}${row(4, (i) => C(18 + i * 36, 200 - (i % 3 === 0 ? 4 : -2), 8))}`, cut: `${P("M76 22L104 18L98 60L78 62Z")}${L("M80 76L98 74M81 88L96 86", 5)}` },
  "pointer.rest": {
    w: 210, h: 250, foot: 0.62, ink: `${P("M92 38C104 20 156 20 170 38L200 62L192 156L172 152V178H90L88 118L72 126Z")}${P("M96 46L64 72L8 78L4 98L70 106L104 88Z")}${L("M4 88L-2 84M130 178V214M130 212L74 236M130 212L188 236M130 212L108 244M130 212L154 244", 9)}${C(74, 240, 7)}${C(188, 240, 7)}${C(108, 246, 6)}${C(154, 246, 6)}`,
    cut: `${P("M112 32C120 26 144 26 152 32L134 86Z")}${L("M134 90V172M104 146L122 148M150 148L168 146", 4)}${L("M18 82L16 102", 4)}`, over: `${P("M116 34L134 70L150 34C142 44 124 44 116 34Z")}`,
  },
  "pager.rest": { w: 170, h: 120, foot: 0.5, ink: `${R(0, 104, 170, 16)}${at(28, 20, `${R(0, 6, 100, 78)}${R(84, -6, 14, 52)}${L("M14 84L6 90M88 84L98 90M44 84V90", 7)}`, -6)}${L("M14 40L2 30M10 62H-4M150 32L162 20M154 56H168", 6)}`, cut: `${at(28, 20, `${R(12, 18, 60, 26)}${C(22, 62, 6)}${C(46, 62, 6)}${C(70, 62, 6)}`, -6)}${L("M8 112H162", 3)}`, over: at(28, 20, L("M20 26L30 36M30 26L20 36M54 26L64 36M64 26L54 36", 4), -6) },
  "deadline.rest": {
    w: 300, h: 340, foot: 0.5, ink: `${R(4, 4, 292, 336)}`,
    cut: `${P("M28 64H140V330H28ZM160 64H272V330H160Z")}${R(28, 18, 244, 28)}`,
    over: `${P("M36 72H134V330H36ZM166 72H264V330H166Z")}${R(36, 24, 228, 16)}${row(3, (i) => L(`M132 ${132 + i * 26}L164 ${126 + i * 26}`, 12))}${row(3, (i) => L(`M168 ${206 + i * 26}L138 ${212 + i * 26}`, 12))}`,
    own: `<g stroke="${INK.blush}" stroke-width="4" fill="none"><path d="M54 90V312M80 90V312M106 90V312M194 90V312M220 90V312M246 90V312"/></g>`,
  },
  "mock.rest": {
    w: 260, h: 350, foot: 0.5, ink: `${P("M130 40L176 116L160 114L208 190L186 188L250 288H10L74 188L52 190L100 114L84 116Z")}${R(112, 284, 36, 40)}${P("M78 312H182L170 350H90Z")}${P("M130 0L139 24L164 24L144 39L152 62L130 47L108 62L116 39L96 24L121 24Z")}`,
    cut: `${[[130, 96, 7], [108, 150, 8], [150, 166, 7], [92, 226, 9], [138, 214, 8], [178, 240, 9], [58, 268, 8], [120, 264, 8], [206, 272, 7]].map(([x, y, k]) => C(x!, y!, k!)).join("")}${L("M96 122Q130 146 166 116M70 194Q128 228 192 190M36 268Q60 284 84 280", 4)}`,
  },
  "parcel.rest": { w: 110, h: 100, foot: 0.5, ink: `${R(6, 34, 98, 66)}${R(0, 24, 110, 18)}${at(55, 24, P("M0 0C-30 -34 -52 -4 0 0C26 -34 54 -6 0 0Z"))}`, cut: `${R(48, 46, 14, 54)}${L("M10 46H44M66 46H100", 3)}` },
  "debt.rest": machine(true),
  "debt.empty": machine(false),
  "bottleneck.rest": {
    w: 380, h: 330, foot: 0.72, ink: `${R(212, 74, 158, 256)}${P("M190 74L206 40H380V74Z")}${R(196, 150, 34, 180)}${L("M214 166L16 118", 20)}${C(214, 166, 24)}${row(8, (i) => P(`M${22 + i * 24} ${124 + i * 5.800}l6 26l14 -20Z`))}${R(0, 314, 380, 16)}${R(272, 8, 60, 36)}`,
    cut: `${R(248, 100, 96, 68)}${row(4, (i) => P(`M${34 + i * 44} ${116 + i * 10.600}l18 4l-6 12l-18 -4Z`))}${R(252, 198, 92, 14)}${L("M10 322H60M90 322H140M170 322H220M250 322H300M330 322H372", 4)}${C(214, 166, 9)}${L("M206 58H366", 4)}`,
    over: `${P("M262 110L292 124V132L262 124ZM334 110L304 124V132L334 124Z")}${L("M276 156Q298 146 320 156", 5)}`,
  },
  "car.rest": { w: 190, h: 90, foot: 0.5, ink: `${P("M6 74V50L42 42L66 12H134L160 40L184 46V74Z")}${C(46, 74, 16)}${C(142, 74, 16)}`, cut: `${P("M56 40L74 20H96V40ZM104 20H128L144 40H104Z")}${C(46, 74, 6)}${C(142, 74, 6)}${P("M8 52L24 50V58H8Z")}`, own: `<rect x="172" y="50" width="12" height="10" fill="${INK.red}"/>` },
  "consensus.rest": mast(false),
  "consensus.lit": mast(true),
};

const THIRD = /^(race|printer|turnstile|balancer|update|meeting|pointer|pager|deadline|mock|parcel|debt|bottleneck|car|consensus)$/;
/** How far the pale edge stands out behind the shape, and what is left round it for that. */
const EDGE = { x: 6, y: -5 } as const, ROUND = 8;

function made(key: string, c: Cut): Picture {
  const third = THIRD.test(key.split(".")[0]!), pale = third ? INK.blush : INK.leaf, tone = third ? INK.red : INK.firLight;
  const ink = (body: string): string => `<g fill="${INK.ink}" stroke="${INK.ink}" stroke-width="3">${body}</g>`;
  // As many of its px as the page shows of it on a sharp screen.
  const w = c.w + 2 * ROUND, h = c.h + ROUND;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="${-ROUND} ${-ROUND} ${w} ${h}" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(${EDGE.x} ${EDGE.y})" fill="${pale}" stroke="${pale}" stroke-width="3">${c.ink}</g>${ink(c.ink)}${c.cut === undefined ? "" : `<g fill="${tone}" stroke="${tone}" stroke-width="0">${c.cut}</g>`}${c.over === undefined ? "" : ink(c.over)}${c.own ?? ""}</svg>`;
  return { url: `data:image/svg+xml,${encodeURIComponent(svg)}`, w: w * 2, h: h * 2, foot: ((c.foot ?? 0.5) * c.w + ROUND) / w };
}

/** The paper cuts by the names of the pictures they stand in for: `<id>.<state>`. */
export const cutouts: Readonly<Record<string, Picture>> = Object.fromEntries(Object.entries(CUTS).map(([k, c]) => [k, made(k, c)]));

/** The picture of somebody as painted, else as cut out: `<id>` at rest, `<id>.<state>` in a state or a pose; one that is not there in that state is drawn as at rest. */
export const pictured = (name: string): Picture | undefined => {
  const [id, state = "rest"] = name.split(".");
  return PICTURES[`${id}.${state}`] ?? (PICTURES[`${id}.rest`] === undefined ? cutouts[`${id}.${state}`] ?? cutouts[`${id}.rest`] : PICTURES[`${id}.rest`]);
};
