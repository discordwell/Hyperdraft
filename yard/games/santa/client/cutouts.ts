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
const flip = (w: number, body: string): string => `<g transform="translate(${w} 0) scale(-1 1)">${body}</g>`;
const row = (n: number, f: (i: number) => string): string => Array.from({ length: n }, (_, i) => f(i)).join("");
const leaf = (x: number, y: number, l: number, turn: number): string => at(x, y, P(`M0 0Q${r1(l * 0.42)} ${r1(-l * 0.36)} ${r1(l)} 0Q${r1(l * 0.42)} ${r1(l * 0.36)} 0 0Z`), turn);
const vein = (x: number, y: number, l: number, turn: number): string => at(x, y, L(`M${r1(l * 0.14)} 0H${r1(l * 0.82)}`, 2.5), turn);
const vine = (leaves: readonly (readonly [number, number, number, number])[]): { readonly ink: string; readonly cut: string } => ({ ink: leaves.map((l) => leaf(...l)).join(""), cut: leaves.map((l) => vein(...l)).join("") });

const root = vine([[70, 236, 50, 200], [96, 206, 54, -20], [92, 158, 52, 215], [110, 128, 56, -28], [96, 92, 50, 190], [116, 50, 54, -50], [112, 34, 46, 205], [40, 128, 34, 110], [44, 46, 34, 235]]);
const shoot = vine([[62, 118, 46, 200], [74, 96, 48, -25], [66, 62, 44, 205], [82, 48, 46, -60], [34, 30, 28, 120]]);

/** A crab, its great claw up on the left. */
const crab = {
  ink: `${C(134, 88, 74, 40)}${row(4, (i) => L(`M${178 + i * 7} ${96 + i * 6}L${214 + i * 5} ${84 + i * 12}L${224 + i * 3} 148`, 8) + L(`M${92 - i * 8} ${104 + i * 5}L${62 - i * 9} ${102 + i * 8}L${60 - i * 11} 148`, 8))}${L("M112 52V30M150 52V28", 7)}${C(112, 26, 9)}${C(150, 24, 9)}${L("M84 78L52 72", 18)}${P("M66 84C28 92 4 66 8 30C12 8 34 -2 50 6L32 40L64 20C82 40 84 70 66 84Z")}${L("M190 78L216 60", 12)}${P("M206 70C204 46 214 36 230 34L224 52L238 48C240 62 228 74 206 70Z")}`,
  cut: `${C(112, 25, 3.5)}${C(150, 23, 3.5)}${L("M84 92Q134 118 186 90", 4)}${L("M108 70Q134 60 162 70", 4)}${L("M30 62Q40 72 56 70", 4)}`,
};
/** A toad on its haunches; its mouth is drawn by who sits in it. */
const toad = `${P("M20 120C4 98 14 74 44 62C50 34 84 26 98 48C150 32 226 60 264 118C292 150 286 176 268 186H40C16 176 30 140 20 120Z")}${P("M196 186C176 150 206 112 246 120C284 130 292 164 276 186Z")}${L("M60 170L34 186M84 172L70 188M40 186H8M74 188H44", 12)}${C(72, 46, 20)}`;
const warts = `${C(150, 78, 6)}${C(186, 92, 8)}${C(214, 112, 5)}${C(172, 118, 5)}${C(236, 146, 7)}`;
/** The glass of the snow globe is what is cut out; the clean little house stands in it. */
const base = `${P("M58 270H212L236 320H34Z")}${R(48, 258, 174, 16)}`;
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
  "phish.rest": {
    w: 260, h: 156, foot: 0.5, ink: `${R(2, 142, 256, 14)}${P("M36 142V74L152 66L228 74V142Z")}${P("M228 70L236 50L128 14L14 34L20 50L132 40Z")}${row(6, (i) => P(`M${34 + i * 28} ${50 - i * 1.500}l10 20l12 -22Z`))}${at(132, 18, P("M0 0C-34 -34 -58 -6 0 0C30 -34 60 -8 0 0Z") + L("M0 0L-22 12M0 0L26 10", 6))}`,
    cut: `${P("M50 34L82 28L78 36Z")}${L("M104 138L98 84", 6)}${L("M40 116L224 100", 6)}${R(144, 104, 58, 28, -7)}`, over: L("M154 114L192 109M154 123L182 119", 4),
  },
  "creep.rest": {
    w: 220, h: 300, foot: 0.42, ink: `${R(126, 6, 88, 280)}${L("M86 300C52 240 116 222 92 160C74 110 128 84 108 16", 22)}${L("M110 300C158 250 70 204 128 150C150 124 130 96 150 60", 13)}${L("M92 158C62 148 44 114 16 128C4 136 10 152 22 146", 8)}${L("M106 66C84 34 56 30 36 48C28 58 36 68 44 62", 7)}${L("M86 292C60 282 34 296 4 298M100 292C140 280 170 296 216 298M70 298L44 300", 14)}${root.ink}`,
    cut: `${row(9, (i) => R(138, 20 + i * 29, 64, 11))}${root.cut}`, over: `${L("M128 150C150 124 130 96 150 60", 13)}${leaf(150, 66, 50, -40)}${leaf(140, 132, 46, 10)}${L("M150 210C176 190 168 166 190 160", 8)}${leaf(176, 178, 36, 40)}`,
  },
  "shoot.rest": { w: 130, h: 160, foot: 0.55, ink: `${L("M76 160C54 128 92 104 72 70C58 44 78 22 54 14C30 8 12 24 20 40C26 48 36 42 32 34", 11)}${shoot.ink}`, cut: shoot.cut },
  "garbage.rest": {
    w: 250, h: 190, foot: 0.5, ink: `${P("M142 190L132 72H240L230 190Z")}${P("M128 64L190 34L246 52L248 66L190 50L132 76Z")}${P("M10 92L56 66C70 48 98 50 108 70C140 82 152 122 148 190H70C64 160 70 138 58 118L30 106Z")}${C(94, 52, 16)}${C(68, 58, 10)}${L("M84 128L112 118L140 78", 12)}${L("M70 186H40M64 130L44 168", 12)}${row(4, (i) => L(`M140 80L${132 + i * 8} ${64 + (i % 2) * 3}`, 4))}${L("M146 184C190 170 246 196 244 150C242 128 216 134 222 150", 8)}`,
    cut: `${C(66, 82, 5)}${C(94, 52, 7)}${C(14, 92, 4)}${P("M28 104L58 108L52 112L48 108L44 112L38 107Z")}${L("M166 90L170 178M192 90V178M218 90L212 178", 5)}${L("M112 70C142 84 152 122 149 188", 4)}${L("M128 86L142 76M126 92L140 86", 3)}`,
  },
  "deadlock.rest": { w: 244, h: 152, foot: 0.52, ...crab },
  "deadlock.both": { w: 420, h: 152, foot: 0.5, ink: at(0, 0, flip(236, crab.ink)) + at(184, 0, crab.ink), cut: at(0, 0, flip(236, crab.cut)) + at(184, 0, crab.cut) },
  "recursion.rest": { w: 294, h: 190, foot: 0.5, ink: toad, cut: `${C(68, 42, 7)}${warts}${P("M22 122C10 88 34 78 66 80C104 82 124 104 120 138C112 160 40 158 22 122Z")}`, over: at(28, 88, toad + `<g fill="${INK.leaf}">${C(66, 42, 9)}</g>${L("M22 122Q60 134 100 118", 0)}`, 0, 0.3) },
  "recursion.last": { w: 294, h: 190, foot: 0.5, ink: toad, cut: `${C(68, 42, 9)}${warts}${L("M22 118C50 136 92 132 122 108", 6)}` },
  "rollback.rest": {
    w: 200, h: 310, foot: 0.5, ink: at(100, 306, `${P("M-88 -96C-88 -120 88 -120 88 -96L64 -34H-64Z")}${P("M-40 -40H40L22 0H-22Z")}${L("M-54 -112L-22 -244M54 -112L22 -244M-46 -146H46M-34 -192H34M-46 -146L34 -192M46 -146L-34 -192M-34 -192L22 -240M34 -192L-22 -240", 9)}${R(-30, -252, 60, 12)}${P("M-16 -252V-282L0 -300L16 -282V-252Z")}`, -7),
    cut: at(100, 306, `${P("M-80 -84H80L74 -66H-74Z")}${C(0, -268, 6)}${L("M-50 -48H50", 4)}`, -7),
  },
  "fork.rest": { w: 62, h: 170, foot: 0.5, ink: at(30, 170, `${L("M0 -4V-96", 12)}${C(0, -14, 10, 15)}${P("M-24 -166V-118C-24 -88 24 -88 24 -118V-166L18 -160V-120H12V-164L6 -158V-120H0V-166L-6 -158V-120H-12V-164L-18 -160V-120Z")}${L("M-24 -164V-120M-8 -164V-116M8 -164V-116M24 -164V-120", 6)}`, -5), cut: at(30, 170, `${C(0, -14, 3.5, 6)}${L("M-8 -104Q0 -98 8 -104", 3)}`, -5) },
  "stairs.rest": {
    w: 320, h: 220, foot: 0.55, ink: `${P("M6 220V186H66V148H126V108H190V68H250V30H316V220Z")}${R(0, 176, 74, 13)}${R(58, 138, 76, 13)}${at(124, 92, R(0, 0, 78, 13), -9)}${R(182, 58, 76, 13)}${R(244, 20, 76, 13)}${L("M72 144V62M196 64V0M72 66L196 4M134 98V34", 8)}`,
    cut: `${L("M14 198H60M76 160H120M138 122H184M202 82H244M262 44H308", 4)}${P("M136 104L190 96L190 104L138 110Z")}${L("M20 170l-6 -16M96 132l-6 -16M224 52l-6 -16M290 14l-5 -13M160 80l-6 -16M44 168l-5 -12", 4)}`,
  },
  "loop.rest": {
    w: 250, h: 200, foot: 0.5, ink: `${P("M30 78H150V26H236V166H20L4 178V150L22 140Z")}${R(140, 14, 106, 16)}${P("M44 78L38 26H82L74 78Z")}${R(30, 16, 60, 14)}${C(108, 72, 18)}${C(58, 170, 28)}${C(122, 172, 26)}${C(196, 170, 28)}${R(236, 146, 14, 12)}${L("M58 170H196", 9)}`,
    cut: `${R(166, 44, 48, 40)}${C(58, 170, 9)}${C(122, 172, 8)}${C(196, 170, 9)}${C(36, 104, 11)}${L("M60 92V140M92 92V140M126 92V140", 4)}${L("M44 22H78", 4)}`,
  },
  "carriage.rest": { w: 170, h: 130, foot: 0.5, ink: `${R(12, 30, 146, 72)}${R(4, 20, 162, 16)}${C(44, 106, 22)}${C(126, 106, 22)}${R(0, 78, 170, 12)}`, cut: `${row(3, (i) => R(28 + i * 42, 46, 28, 24))}${C(44, 106, 7)}${C(126, 106, 7)}` },
  "zone.rest": {
    w: 240, h: 320, foot: 0.5, ink: `${P("M70 96C56 60 74 36 98 42C124 48 122 88 138 122C158 150 196 140 206 90C222 60 236 92 226 132C216 186 176 226 126 226C76 224 56 176 74 132Z")}${P("M206 90C190 40 232 22 238 60C246 100 236 140 220 150ZM196 110C168 66 196 34 212 60Z")}${P("M72 44C62 22 78 20 82 32C82 8 100 8 100 28C108 12 124 24 114 46Z")}${P("M70 62L38 50L58 70L40 84L74 82Z")}${P("M74 86C58 92 62 116 74 112C84 110 86 94 80 86Z")}${L("M112 220L104 272M142 220L146 272M104 272L82 280M104 272L118 282M146 272L128 280M146 272L162 282", 8)}${P("M0 320L22 282H220L240 320Z")}`,
    cut: `${C(92, 62, 7)}${L("M112 160C132 190 172 182 190 152M118 140C136 164 160 160 176 142", 5)}${row(8, (i) => L(`M${34 + i * 25} 290L${24 + i * 28} 316`, 4))}`, over: C(92, 62, 3),
  },
  "globe.rest": {
    w: 270, h: 322, foot: 0.5, ink: `${C(135, 136, 130)}${base}`, cut: `${C(135, 136, 118)}${L("M70 296H200", 5)}`,
    over: `${P("M26 186C70 164 200 164 244 186C226 230 186 254 135 254C84 254 44 230 26 186Z")}${P("M88 178V120L74 124L134 70L194 124L182 120V178Z")}${R(158, 74, 14, 34)}${P("M206 180L222 136L238 180ZM36 180L50 142L64 180Z")}`,
    own: `${[[102, 130], [146, 130]].map(([x, y]) => `<path d="M${x} ${y}h20v20h-20z" fill="${INK.leaf}"/>`).join("")}<path d="M126 178v-26h18v26z" fill="${INK.leaf}"/><g fill="${INK.snow}">${row(26, (i) => C(40 + ((i * 73) % 190), 40 + ((i * 47) % 128), 2.500 + (i % 3)))}</g>`,
  },
  "globe.broken": {
    w: 270, h: 322, foot: 0.5, ink: `${P("M6 152L30 168L44 120L64 160L88 132L104 172L134 140L160 176L186 122L204 164L232 134L240 170L264 150C266 220 210 266 135 266C60 266 4 220 6 152Z")}${base}${P("M30 60L62 44L52 82ZM196 30L226 58L206 70ZM120 12L140 30L118 44Z")}`,
    cut: `${P("M20 174L34 186L48 146L66 180L88 154L104 194L134 162L160 198L188 146L204 184L228 156L238 188L250 176C244 224 196 254 135 254C74 254 26 224 20 174Z")}${L("M70 296H200", 5)}`,
    over: `${P("M26 206C70 192 200 192 244 206C222 238 186 254 135 254C84 254 48 238 26 206Z")}${at(150, 204, P("M-44 0V-54L-60 -50L0 -104L60 -50L46 -54V0Z"), 17)}`, own: at(150, 204, `<path d="M-30 -44h20v20h-20zM12 -44h20v20h-20z" fill="${INK.leaf}"/>`, 17),
  },
  "cloud.rest": {
    w: 400, h: 300, foot: 0.5, ink: `${C(96, 116, 78)}${C(176, 78, 74)}${C(262, 82, 76)}${C(326, 128, 68)}${C(200, 144, 130, 54)}${C(84, 150, 62, 44)}${C(320, 158, 66, 40)}${P("M214 184L172 246H204L176 300L250 228H214L240 184Z")}${row(7, (i) => (i === 3 ? "" : L(`M${76 + i * 42} 206L${58 + i * 42} ${262 + (i % 2) * 22}`, 7)))}`,
    cut: `${P("M96 104L156 124L150 140L102 126Z")}${P("M246 104L188 124L194 140L242 126Z")}${L("M124 170Q170 148 220 170", 7)}${L("M60 92Q82 58 116 60M286 60Q328 62 344 98", 5)}`,
  },
  "lights.rest": {
    w: 420, h: 380, foot: 0.5, ink: at(214, 380, `${P("M-176 0V-196L-206 -190L-8 -366L200 -190L170 -196V0Z")}${R(76, -350, 34, 70)}`, -4),
    cut: at(214, 380, `${R(-134, -104, 62, 60)}${R(68, -104, 62, 60)}${P("M-34 0V-104H34V0Z")}${P("M-30 -238H30V-192H-30Z")}${L("M-180 -188C-120 -128 -60 -128 0 -160S120 -192 172 -186", 6)}${L("M-172 -140C-110 -96 -50 -96 0 -124S110 -146 168 -138", 5)}${L("M-196 -180L-8 -346L190 -180", 5)}`, -4),
    over: at(214, 380, `${L("M-103 -104V-44M-134 -74H-72M99 -104V-44M68 -74H130M0 -238V-192", 6)}${P("M-26 0V-96H26V0Z")}`, -4),
  },
  "bulb.rest": { w: 30, h: 44, foot: 0.5, ink: `${R(8, 2, 14, 14)}${P("M15 12C30 20 30 42 15 43C0 42 0 20 15 12Z")}`, cut: P("M15 19C24 24 24 37 15 38C6 37 6 24 15 19Z") },
  "queen.rest": {
    w: 320, h: 210, foot: 0.45, ink: `${C(62, 92, 40, 34)}${C(126, 104, 34, 28)}${C(160, 108, 14)}${C(236, 100, 80, 54)}${L("M30 104C2 108 0 134 22 142M42 120C22 130 24 150 42 150", 10)}${L("M56 62C50 30 26 24 12 34M76 62C78 28 58 12 40 10", 6)}${L("M106 124L78 160L68 208M126 128L122 168L108 208M144 124L172 160L176 208M114 122L58 150L32 208M136 126L150 172L148 208M150 118L206 160L226 208", 8)}${P("M46 62L52 40L62 54L74 38L80 54L92 44L90 66Z")}`,
    cut: `${C(48, 88, 8)}${L("M196 62Q180 100 196 140M228 50Q212 100 228 152M262 54Q250 100 262 148", 5)}`,
  },
  "ant.rest": { w: 130, h: 100, foot: 0.5, ink: `${C(26, 66, 14, 12)}${C(52, 68, 13, 10)}${C(88, 64, 24, 16)}${L("M44 74L34 98M52 76L52 98M60 74L74 98M46 72L22 98M58 74L92 98", 5)}${L("M18 58L4 44M16 72L4 80", 4)}${L("M38 60L48 34", 5)}${P("M20 38C34 2 88 -6 122 14C108 44 60 56 20 38Z")}`, cut: `${C(22, 64, 3.5)}${L("M30 36C58 34 90 26 112 16M58 32L62 14M80 27L88 11", 3)}` },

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
