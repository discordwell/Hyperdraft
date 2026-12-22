// The carriages, cards and foes the art run has not painted yet, drawn in code as whole pictures. Each stands on the
// painted carriages' own sheet (1152 by 630, wheels and couplers in their places), so the wheels turn on it, and the
// fire, the cows and the outline take it for a painted one. A painted picture put in the final folder takes its place
// by its name (art.tsx `figureUrl`). Every ink is the skin's: light and shade are its white and its plum, thinned.

import { hashId, pick } from "../../../packages/shell/src/art/seed.ts";
import { DRAW, FACES, NIGHT, PAINT } from "./skin.tsx";

type Work = "idle" | "attack";
type Box = readonly [left: number, top: number, right: number, bottom: number];
export type DrawnSheet = { readonly w: number; readonly h: number; readonly box: Box };

// ---- the kit --------------------------------------------------------------------------------------------------------

const LINE = `stroke="${DRAW.line}" stroke-linejoin="round" stroke-linecap="round"`;
/** Metal light from above and to the left, as on the painted loads: bright at the top, a dark band low down. */
const DEFS = `<defs><linearGradient id="lit" x1="0" y1="0" x2=".22" y2="1"><stop offset="0" stop-color="${DRAW.white}" stop-opacity=".62"/><stop offset=".3" stop-color="${DRAW.white}" stop-opacity=".08"/><stop offset=".55" stop-color="${DRAW.line}" stop-opacity=".04"/><stop offset=".8" stop-color="${DRAW.line}" stop-opacity=".42"/><stop offset="1" stop-color="${DRAW.line}" stop-opacity=".16"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="${DRAW.white}"/><stop offset=".45" stop-color="${DRAW.lamp}" stop-opacity=".85"/><stop offset="1" stop-color="${PAINT.azure}" stop-opacity="0"/></radialGradient></defs>`;

/** A solid thing: its ink, the light on it, and the plum line round it. */
const solid = (d: string, ink: string, w = 7): string => `<path d="${d}" fill="${ink}"/><path d="${d}" fill="url(#lit)" ${LINE} stroke-width="${w}"/>`;
const flat = (d: string, ink: string, w = 5): string => `<path d="${d}" fill="${ink}" ${LINE} stroke-width="${w}"/>`;
const ring = (x: number, y: number, rx: number, ry = rx): string => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const slab = (x: number, y: number, w: number, h: number, r = 8): string => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}Z`;
/** A line of an ink with the plum line round it. */
const rod = (d: string, ink: string, w: number): string => `<path d="${d}" fill="none" ${LINE} stroke-width="${w + 12}"/><path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const bare = (d: string, ink: string, w: number, o = 1): string => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o === 1 ? "" : ` opacity="${o}"`}/>`;
const rivet = (x: number, y: number, r = 9): string => solid(ring(x, y, r), DRAW.steel, 4);
const turned = (body: string, a: number, x: number, y: number): string => `<g transform="rotate(${a} ${x} ${y})">${body}</g>`;
const moved = (body: string, x: number, y: number, k = 1, ky = k): string => `<g transform="translate(${x} ${y}) scale(${k} ${ky})">${body}</g>`;

/** A flame of the works, blue-white with a lemon heart, `w` wide and `h` tall, standing on (x, y). */
function flame(x: number, y: number, w: number, h: number, lean = 0): string {
  const at = (u: number, v: number): string => `${Math.round(x + u * w + lean * v * h)} ${Math.round(y - v * h)}`;
  const tongue = (k: number): string => `M${at(0, 0)}C${at(-0.7 * k, 0)} ${at(-0.62 * k, 0.42 * k)} ${at(-0.26 * k, 0.6 * k)}C${at(-0.3 * k, 0.78 * k)} ${at(-0.1 * k, 0.9 * k)} ${at(0.06 * k, k)}C${at(0.04 * k, 0.78 * k)} ${at(0.3 * k, 0.72 * k)} ${at(0.34 * k, 0.5 * k)}C${at(0.62 * k, 0.4 * k)} ${at(0.6 * k, 0)} ${at(0, 0)}Z`;
  return flat(tongue(1), PAINT.azure, 6) + `<path d="${tongue(0.76)}" fill="${DRAW.white}"/><path d="${tongue(0.5)}" fill="${DRAW.lamp}"/>`;
}

/** The burst of a blow, a star of `n` points. */
function burst(x: number, y: number, r: number, n = 9, ink: string = DRAW.lamp): string {
  const pts = Array.from({ length: 2 * n }, (_, i) => {
    const a = (i / n) * Math.PI;
    const k = i % 2 === 0 ? r * (i % 4 === 0 ? 1 : 0.8) : r * 0.42;
    return `${Math.round(x + Math.cos(a) * k)} ${Math.round(y + Math.sin(a) * k)}`;
  });
  return flat(`M${pts.join("L")}Z`, ink, 6) + `<circle cx="${x}" cy="${y}" r="${Math.round(r * 0.26)}" fill="${DRAW.white}"/>`;
}

// ---- the carriage ---------------------------------------------------------------------------------------------------

const SHEET = { w: 1152, h: 630 } as const;
/** The planks' top, where a load stands. */
const DECK = 396;
/** The wheels' row and radius, and their middles (rail/gear.ts turns them, as gear-cuts.ts has them for a painted one). */
const DRAWN_TRUCKS: readonly number[] = [580, 40, 159, 292, 393, 761, 862, 991];

const wheel = (x: number): string => solid(ring(x, 580, 37), DRAW.steel, 6) + flat(ring(x, 580, 24), DRAW.iron, 4) + rivet(x, 580, 10);

/** A flatcar in a paint, its card's name on its side. */
function flatcar(paint: string, name: string): string {
  const wheels = DRAWN_TRUCKS.slice(2);
  const wide = Math.min(760, 62 + name.length * 46);
  return [
    ...[[96, 456], [696, 1056]].map(([a, b]) => flat(`M${a} 540h${b! - a!}l-22 34h${44 - (b! - a!)}Z`, DRAW.ironDeep, 5)),
    ...[36, 1062].map((x) => solid(slab(x, 505, 54, 40, 10), DRAW.iron, 5)),
    solid(slab(78, 488, 996, 60, 8), DRAW.iron, 6),
    bare("M116 504H1036V530H116Z", paint, 5),
    solid(`M112 ${DECK}H1040L1068 428H84Z`, DRAW.wash, 6),
    solid(slab(80, 424, 992, 72, 6), paint, 7),
    bare("M92 460H1060", DRAW.line, 3, 0.25),
    ...[92, 1060].map((x) => solid(slab(x - 13, 420, 26, 80, 5), DRAW.iron, 5) + rivet(x, 460, 8)),
    ...wheels.map(wheel),
    flat(slab(576 - wide / 2, 430, wide, 60, 12), DRAW.paper, 5),
    `<text x="576" y="478" text-anchor="middle" textLength="${wide - 54}" lengthAdjust="spacingAndGlyphs" font-family="${[FACES.display.family, ...FACES.display.fallbacks].join(", ")}" font-weight="800" font-size="50" fill="${DRAW.line}">${name.toUpperCase()}</text>`,
  ].join("");
}

/** Four legs, a patch, a tag in her ear: a cow of the herd, facing left, 200 by 120. */
const COW = [
  ...[44, 64, 134, 154].map((x) => flat(slab(x, 74, 14, 44, 3), DRAW.hide, 4)),
  bare("M172 40q18 14 14 40", DRAW.line, 9),
  bare("M172 40q18 14 14 40", DRAW.hide, 4),
  solid("M34 36Q36 22 62 24H150Q174 26 174 50V72Q172 88 150 88H58Q36 86 34 64Z", DRAW.hide, 5),
  `<path d="M82 27q18-4 32 6q-4 24-30 18q-12-8-2-24ZM128 52q16-8 28 6q-4 20-24 16q-10-8-4-22Z" fill="${DRAW.patch}"/>`,
  solid("M4 30Q8 12 24 12Q42 12 42 32V54Q38 66 24 66H12Q2 62 4 50Z", DRAW.hide, 5),
  flat("M2 46q0 18 14 20h12q10-2 8-16q-16 6-34-4Z", DRAW.muzzle, 4),
  flat("M34 16l18-8q2 14-12 18Z", DRAW.patch, 4),
  flat("M46 18l9 12h-13Z", DRAW.lamp, 3),
  `<circle cx="18" cy="32" r="4.5" fill="${DRAW.line}"/>`,
].join("");

// ---- the loads ------------------------------------------------------------------------------------------------------

type Load = { readonly paint: keyof typeof PAINT; readonly name: string; readonly idle: string; readonly attack: string; readonly tops: Readonly<Record<Work, number>> };

const S = DRAW.steel;
const I = DRAW.iron;
const A = PAINT.azure;

/** Well Done: a kettle grill, its lid shut; at work the lid thrown back and the fire standing out of it. */
function wellDone(work: Work): string {
  const legs = [[430, 372, 380], [722, 372, 772], [576, 384, 576]].map(([x, y, to]) => rod(`M${x} ${y! - 40}L${to} ${DECK - 6}`, S, 14)).join("");
  const bowl = solid("M344 238H808Q806 372 576 380Q346 372 344 238Z", A) + bare("M392 296q40 54 130 62", DRAW.white, 9, 0.55);
  const rim = solid(slab(326, 218, 500, 30, 14), S);
  const dome = solid("M348 220Q360 78 576 72Q792 78 804 220Z", A) + bare("M410 176q34-58 110-72", DRAW.white, 11, 0.6) + solid(slab(536, 46, 80, 26, 12), I, 6);
  const fork = rod("M250 212L286 388", I, 12) + rod("M226 150q-4 50 24 62q26-16 14-66", S, 9);
  if (work === "idle") return legs + bowl + dome + rim + flat(ring(576, 136, 34), DRAW.line, 5) + flame(576, 158, 34, 42) + fork;
  const meat = solid("M452 214q-10-48 60-50q70-10 122 4q60 6 62 46Z", DRAW.patch, 6) + bare("M494 196l26-26M546 196l28-28M600 196l26-24", DRAW.line, 7);
  return [moved(turned(dome, 58, 576, 150), 352, 66, 0.8), legs, flame(430, 222, 130, 150, -0.12), flame(724, 222, 130, 140, 0.1), flame(576, 222, 230, 206), meat, bowl, rim, fork].join("");
}

/** Trip Hammer: a beam on its pivot, the head up; at work down on the anvil. */
function tripHammer(work: Work): string {
  const down = work === "attack";
  const spokes = Array.from({ length: 8 }, (_, i) => `M900 288l${Math.round(Math.cos((i * Math.PI) / 4) * 84)} ${Math.round(Math.sin((i * Math.PI) / 4) * 84)}`).join("");
  const wheels = solid(ring(900, 288, 100), I) + flat(ring(900, 288, 78), DRAW.line, 4) + rod(spokes, S, 9) + solid(ring(900, 288, 24), S) + [0, 90, 180, 270].map((a) => turned(solid(slab(882, 166, 36, 40, 8), S, 6), a + (down ? 40 : 0), 900, 288)).join("");
  const beam = solid(slab(196, 214, 640, 58, 14), A) + [420, 520, 700].map((x) => rivet(x, 243)).join("") + solid(slab(172, 138, 128, 200, 16), S) + bare("M196 168v130", DRAW.white, 9, 0.7) + solid(slab(160, 306, 152, 44, 8), I);
  const pivot = solid(`M512 ${DECK - 2}L556 244h64l44 ${DECK - 246}Z`, I);
  const anvil = solid(`M148 ${DECK - 40}h190q-10 26-44 28v10h-100v-10q-42-4-46-28Z`, DRAW.ironDeep);
  return anvil + wheels + turned(beam, down ? -6 : 17, 588, 243) + pivot + solid(ring(588, 252, 24), S) + (down ? burst(128, 330, 84) + bare("M120 214q-44 20-62 66M326 176q34-10 66 2", DRAW.white, 11, 0.9) : "");
}

/** Kitchen Car: a range, and a pan far too big for it; at work the pan rings. */
function kitchenCar(work: Work): string {
  const range = solid(slab(396, 252, 420, 142, 14), A) + solid(slab(376, 232, 460, 30, 10), I) + flat(slab(452, 290, 150, 82, 18), DRAW.line, 6) + flame(500, 368, 46, 62) + flame(552, 368, 46, 52) + bare("M476 292v78M527 292v78M578 292v78", S, 8) + rivet(660, 306) + rivet(710, 306) + rivet(760, 306) + bare("M650 352h122", S, 11);
  const pipe = rod("M790 232V150L826 120V84", I, 30) + solid("M782 78l44-34l44 34Z", I, 6);
  const pan = rod("M534 130L742 34", S, 26) + solid(ring(430, 172, 134, 134), A) + solid(ring(430, 172, 104, 104), I) + bare("M354 154q12-46 62-62", DRAW.white, 11, 0.6) + flat("M346 198q84 26 168 0l-12-14h-32l-8-48q-32-14-64 0l-8 48h-32Z", DRAW.ironDeep, 5) + bare("M392 134q-28-4-34-34M468 134q28-4 34-34", DRAW.hide, 11);
  const legs = [420, 760].map((x) => solid(slab(x, 384, 36, 14, 4), I, 5)).join("");
  return work === "idle" ? pipe + legs + range + pan : pipe + legs + range + moved(turned(pan, -13, 534, 130), -104, 16) + bare("M172 66q-52 96 6 214M126 42q-72 128 4 268M80 26q-86 150 8 312", DRAW.lamp, 15) + burst(470, 62, 40, 7, DRAW.white);
}

/** Ash Blanket: an iron bed, its quilt over three clinkers; at work the quilt up like a shield. */
function ashBlanket(work: Work): string {
  const B = PAINT.bone;
  const post = (x: number, top: number): string => rod(`M${x} ${top + 20}V${DECK - 6}`, B, 18) + solid(ring(x, top, 24), B);
  const head = rod("M926 180H1010M926 250H1010", B, 13) + post(920, 128) + post(1014, 128);
  const foot = post(150, 236);
  const lump = (x: number, y: number, r: number): string => flat(`M${x - r} ${y}l${r * 0.3}-${r * 0.8}l${r * 0.8}-${r * 0.3}l${r * 0.7} ${r * 0.5}l${r * 0.2} ${r * 0.8}Z`, DRAW.soot, 6) + bare(`M${x - r * 0.4} ${y - r * 0.2}l${r * 0.4}-${r * 0.4}l${r * 0.5} ${r * 0.3}`, DRAW.lamp, 6);
  const pillow = solid("M738 292q-14-52 30-54h122q34 4 24 54Z", DRAW.white, 6);
  const clinkers = lump(772, 258, 40) + lump(842, 256, 46) + lump(900, 262, 32) + flat("M872 236q24-46 62-20q-18 4-14 26Z", B, 5) + flat(ring(938, 220, 10), B, 4);
  const squares = (x: number, y: number, w: number, h: number, nx: number, ny: number): string => Array.from({ length: nx * ny }, (_, i) => ((i % nx) + Math.floor(i / nx)) % 2 === 0 ? `<rect x="${Math.round(x + ((i % nx) * w) / nx)}" y="${Math.round(y + (Math.floor(i / nx) * h) / ny)}" width="${Math.round(w / nx)}" height="${Math.round(h / ny)}" fill="${i % 3 === 0 ? PAINT.ash : DRAW.wash}" opacity=".85"/>` : "").join("");
  const mattress = solid(slab(150, 292, 860, 76, 16), DRAW.white, 6);
  if (work === "idle") {
    const quilt = `M170 392V292Q176 256 230 252H700Q770 256 784 300V392Z`;
    return [head, mattress, pillow, clinkers, `<path d="${quilt}" fill="${B}"/><clipPath id="q"><path d="${quilt}"/></clipPath><g clip-path="url(#q)">${squares(170, 252, 616, 144, 8, 2)}</g><path d="${quilt}" fill="url(#lit)" ${LINE} stroke-width="7"/>`, foot].join("");
  }
  const up = "M112 392Q70 210 128 60Q230 22 322 70Q420 34 508 78Q474 236 516 392Q410 366 318 388Q210 366 112 392Z";
  return [head, mattress, pillow, clinkers, foot, `<path d="${up}" fill="${B}"/><clipPath id="q"><path d="${up}"/></clipPath><g clip-path="url(#q)">${squares(70, 40, 450, 360, 5, 4)}</g><path d="${up}" fill="url(#lit)" ${LINE} stroke-width="8"/>`, bare("M54 150q-24 74-4 150", DRAW.white, 12, 0.85)].join("");
}

/** Cow Tipping: a tin cow that cannot be pushed over; at work she has been, and butts what is ahead. */
function cowTipping(work: Work): string {
  const cow = [
    solid("M576 128Q768 130 778 296Q776 388 576 390Q376 388 374 296Q384 130 576 128Z", A),
    `<path d="M614 150q84 0 116 62q-20 62-90 46q-62-40-26-108ZM424 266q48-22 76 22q4 60-48 74q-60-30-28-96ZM640 306q54-14 74 20q-10 40-68 46q-34-32-6-66Z" fill="${DRAW.paper}"/>`,
    bare("M420 214q28-48 78-62", DRAW.white, 12, 0.6),
    // the head, asleep, its ears held out
    flat("M330 112q-58-30-84 0q24 40 84 26Z", A, 6) + flat("M514 112q58-30 84 0q-24 40-84 26Z", A, 6),
    rod("M364 78q-26-14-24-44M480 78q26-14 24-44", DRAW.hide, 15),
    solid("M422 54Q526 58 526 146Q520 226 422 230Q324 226 318 146Q318 58 422 54Z", A),
    flat("M346 166q76-26 152 0q12 56-76 60q-88-4-76-60Z", DRAW.muzzle, 6),
    `<ellipse cx="392" cy="192" rx="9" ry="12" fill="${DRAW.line}"/><ellipse cx="452" cy="192" rx="9" ry="12" fill="${DRAW.line}"/>`,
    work === "idle" ? bare("M360 128q18 18 38 0M446 128q20 18 38 0", DRAW.line, 9) : bare("M360 118l34 16l-34 12M484 118l-34 16l34 12", DRAW.line, 9),
  ].join("");
  const cup = solid(`M404 ${DECK - 44}H748L716 ${DECK}H436Z`, I);
  return work === "idle" ? cow + cup : moved(turned(cow, -24, 576, 392), 18, -44) + cup + burst(196, 226, 84) + bare("M770 130q56 40 72 104M716 86q82 28 128 88", DRAW.white, 11, 0.85);
}

/** Powder Car: three kegs and a fuse; at work the fuse lit and the light in every seam. */
function powderCar(work: Work): string {
  const lit = work === "attack";
  const keg = (x: number, y: number, r = 106): string =>
    [
      solid(ring(x, y, r), A),
      solid(ring(x, y, r - 22), S, 6),
      flat(ring(x, y, r - 38), lit ? DRAW.lamp : A, 5),
      bare(`M${x - 22} ${y - 58}v116M${x + 22} ${y - 58}v116M${x - 58} ${y - 14}h116`, lit ? DRAW.white : DRAW.line, lit ? 9 : 5, lit ? 1 : 0.6),
      bare(`M${x - r + 24} ${y - 30}q12-40 50-60`, DRAW.white, 9, 0.7),
    ].join("");
  const chocks = solid(`M330 ${DECK}l54-54v54Z`, I) + solid(`M822 ${DECK}l-54-54v54Z`, I);
  const fuse = rod("M584 72Q660 8 750 62Q848 120 872 60", DRAW.hide, 13);
  const rope = bare("M352 354Q392 124 576 116Q760 124 800 354", DRAW.line, 19) + bare("M352 354Q392 124 576 116Q760 124 800 354", DRAW.hide, 9);
  return (lit ? `<circle cx="576" cy="230" r="250" fill="url(#glow)" opacity=".75"/>` : "") + chocks + keg(468, 286) + keg(684, 286) + keg(576, 148, 96) + rope + solid(slab(562, 44, 28, 26, 6), I, 5) + fuse + (lit ? burst(884, 62, 66, 8) + burst(884, 62, 32, 6, DRAW.white) : flat("M856 66q8-54 30-60q34 20 10 74q-22 14-40-14Z", DRAW.hide, 5));
}

/** Kerosene: a watering can; at work tipped, and what it pours is alight. */
function kerosene(work: Work): string {
  const L = PAINT.ash;
  const can = [
    rod("M742 178Q900 116 872 264Q848 330 756 344", L, 24),
    rod("M520 150Q636 34 748 150", L, 20),
    rod("M530 322L298 150", L, 38),
    solid("M314 208L346 160L262 84L214 152Z", S),
    ...[0, 1, 2].map((i) => `<circle cx="${258 + i * -8}" cy="${116 + i * 16}" r="6" fill="${DRAW.line}"/>`),
    solid(`M506 150H764L786 ${DECK - 6}H484Z`, L),
    solid(slab(494, 138, 282, 32, 12), S) + solid(slab(474, 356, 322, 34, 12), S),
    flat("M636 208q58 70 0 116q-58-46 0-116Z", DRAW.line, 5) + flame(636, 316, 44, 70),
    bare("M532 196l-10 134", DRAW.white, 11, 0.6),
  ].join("");
  if (work === "idle") return can + bare("M306 392q4-26 0-44", PAINT.jade, 9) + flame(306, 354, 58, 78);
  const drops = [[176, 250, 60, 96], [106, 330, 66, 104], [214, 372, 70, 112], [64, 392, 56, 84], [150, 396, 66, 92], [286, 394, 58, 84]].map(([x, y, w, h]) => flame(x!, y!, w!, h!, -0.1)).join("");
  return moved(turned(can, -15, 640, 392), 24, -36) + drops;
}

/** Cowhand: a glove on an iron arm, held out; at work it lifts a cow aboard. */
function cowhand(work: Work): string {
  const up = work === "attack";
  const table = solid(slab(726, 350, 220, 44, 14), I) + rivet(770, 372) + rivet(836, 372) + rivet(902, 372);
  const arm = up ? rod("M836 356L890 214L712 176", A, 48) + solid(ring(890, 214, 38), S) + solid(ring(836, 346, 34), S) : rod("M836 356L898 252L716 262", A, 48) + solid(ring(898, 252, 38), S) + solid(ring(836, 346, 34), S);
  // palm up, the fingers to the left and a little curled, the thumb standing
  const hand = [
    solid("M548 250Q500 100 548 60Q596 44 606 104L650 240Z", A),
    solid("M664 164h72v148h-72Z", I),
    solid("M684 176V304Q560 340 452 304Q414 280 440 226Q560 226 684 176Z", A),
    ...[0, 1, 2, 3].map((i) => solid(`M${470 - i * 6} ${232 + i * 22}Q${330 - i * 4} ${250 + i * 26} ${282 - i * 4} ${206 + i * 32}Q${262} ${172 + i * 32} ${292} ${166 + i * 32}Q${352} ${216 + i * 22} ${470 - i * 6} ${200 + i * 24}Z`, A, 6)),
    ...[0, 1, 2, 3].map((i) => rivet(452 - i * 2, 222 + i * 23, 11)),
    bare("M552 84q8 50 22 96", DRAW.white, 9, 0.6),
    flat("M330 194q-30-34-44-12q-2 26 44 12q-6-40 18-38q22 12-18 38Z", DRAW.white, 5),
  ].join("");
  return table + arm + (up ? moved(hand, 0, -30) + moved(turned(COW, 5, 100, 60), 264, 8, 1.42) + bare("M190 90v82M150 122v84M660 40v54", DRAW.white, 11, 0.85) : hand);
}

/** Buckshot: a blunderbuss on a rocker; at work it goes off. */
function buckshot(work: Work): string {
  const gun = [
    solid("M724 176Q820 176 898 268Q960 336 936 388Q880 402 846 340Q802 276 724 282Z", DRAW.patch),
    solid("M330 164H742Q770 228 742 292H330Z", A),
    solid("M344 178L236 96Q196 228 236 360L344 278Z", S),
    flat(ring(222, 228, 34, 128), DRAW.line, 6),
    solid(slab(408, 152, 40, 152, 8), S) + solid(slab(612, 152, 40, 152, 8), S),
    bare("M462 186h130", DRAW.white, 11, 0.65),
    solid("M664 160q2-54 46-60l8 26q-16 10-18 34Z", S, 6) + rod("M690 296q24 52 66 6", S, 11),
    // the saddle on it
    solid("M466 158q-14-44 20-54q20 28 56 26q30-2 44-38q36 14 18 66Z", DRAW.soot, 6),
  ].join("");
  const rocker = solid(`M336 326Q560 392 800 326L826 ${DECK - 22}Q576 ${DECK + 40} 312 ${DECK - 22}Z`, I) + solid(slab(470, 282, 48, 66, 8), I) + solid(slab(640, 282, 48, 66, 8), I);
  if (work === "idle") return gun + rocker;
  const shot = [[88, 90], [60, 178], [44, 262], [92, 330], [128, 140], [112, 246], [150, 380]].map(([x, y]) => solid(ring(x!, y!, 17), S, 6) + bare(`M${x! + 30} ${Math.round(y! + (228 - y!) * 0.14)}L${x! + 62} ${Math.round(y! + (228 - y!) * 0.3)}`, DRAW.lamp, 9)).join("");
  return moved(turned(gun, 5, 900, 380), 44, -22) + rocker + burst(226, 214, 128, 11) + shot;
}

const loadOf = (paint: Load["paint"], name: string, draw: (w: Work) => string, idle: number, attack: number): Load => ({ paint, name, idle: draw("idle"), attack: draw("attack"), tops: { idle, attack } });

const LOADS: Readonly<Record<string, () => Load>> = {
  well_done: () => loadOf("azure", "Well Done", wellDone, 43, 7),
  trip_hammer: () => loadOf("azure", "Trip Hammer", tripHammer, 30, 130),
  kitchen_car: () => loadOf("azure", "Kitchen Car", kitchenCar, 15, 15),
  ash_blanket: () => loadOf("bone", "Ash Blanket", ashBlanket, 100, 40),
  cow_tipping: () => loadOf("azure", "Cow Tipping", cowTipping, 26, 26),
  powder_car: () => loadOf("azure", "Powder Car", powderCar, 3, 3),
  kerosene: () => loadOf("ash", "Kerosene", kerosene, 74, 20),
  cowhand: () => loadOf("azure", "Cowhand", cowhand, 50, 5),
  buckshot: () => loadOf("azure", "Buckshot", buckshot, 88, 60),
};

// ---- the Slag Ladle -------------------------------------------------------------------------------------------------

const LADLE = { w: 1000, h: 800 } as const;
/** Its wheels' row, radius and middles, as `DRAWN_TRUCKS`. */
const LADLE_TRUCKS: readonly number[] = [736, 56, 200, 336, 564, 700];

/** A pot of white-hot slag hung between two uprights on a low chassis, drawn with its lip to the left. */
function slagLadle(pose: string): string {
  const pot = [
    // the handle, and the lip drawn out toward the train
    rod("M780 288Q936 236 902 372Q876 452 770 446", I, 30),
    solid("M96 176Q206 250 306 236H800Q836 486 684 584Q552 640 420 584Q296 512 270 376Q186 330 96 176Z", I, 9),
    bare("M330 330Q346 470 440 540", DRAW.white, 13, 0.4),
    `<path d="M112 184Q210 248 306 240H794Q790 292 552 296Q330 300 250 274Q170 246 112 184Z" fill="${DRAW.lamp}" ${LINE} stroke-width="8"/><path d="M168 218Q240 256 320 252H752Q720 274 552 276Q360 280 270 262Q212 246 168 218Z" fill="${DRAW.white}"/>`,
    solid("M298 366Q552 440 818 366L812 414Q552 486 308 414Z", DRAW.devil, 7),
    ...[372, 462, 552, 642, 732].map((x) => rivet(x, Math.round(436 - Math.abs(x - 552) * 0.14), 11)),
  ].join("");
  const licks = (k: number): string => flame(356, 246, 92, 96 * k, 0.12) + flame(470, 246, 118, 136 * k, 0.1) + flame(604, 246, 124, 122 * k, 0.12) + flame(722, 246, 92, 88 * k, 0.14);
  const [a, dx] = pose === "attack" ? [-27, -14] : pose === "hit" ? [13, 22] : [0, 0];
  const hung = moved(turned((pose === "hit" ? licks(1.3) : licks(1)) + pot, a, 552, 356), dx, 0);
  const upright = (x: number): string => solid(`M${x - 34} 640L${x - 24} 326Q${x} 292 ${x + 24} 326L${x + 34} 640Z`, S, 8);
  const chassis = solid(slab(196, 626, 716, 62, 12), I, 8) + bare("M224 656H884", DRAW.devil, 8) + solid(slab(150, 640, 60, 38, 10), I, 6) + solid(slab(898, 640, 60, 38, 10), I, 6) + [240, 868].map((x) => rivet(x, 656, 11)).join("");
  const wheels = LADLE_TRUCKS.slice(2).map((at) => LADLE.w - at).map((x) => solid(ring(x, 736, 54), S, 7) + flat(ring(x, 736, 36), I, 5) + rivet(x, 736, 14)).join("");
  // it pours short of the rail, so its wheels stay the lowest thing on it
  const pour = pose !== "attack" ? "" : flat("M118 342Q58 356 50 440L34 742Q88 772 132 740L122 470Q126 420 196 392Z", DRAW.lamp, 8) + bare("M104 372Q80 392 82 450L80 716", DRAW.white, 20) + flame(52, 760, 64, 100, -0.05) + flame(136, 762, 76, 120, 0.1);
  const splash = pose !== "hit" ? "" : [[196, 96, 20], [282, 46, 14], [150, 160, 13], [360, 82, 12]].map(([x, y, r]) => flat(ring(x!, y!, r!), DRAW.lamp, 6)).join("");
  return upright(552 - 236) + upright(552 + 236) + hung + solid(ring(552 + dx - 250, 352, 32), S, 7) + solid(ring(552 + dx + 250, 352, 32), S, 7) + chassis + wheels + pour + splash;
}
const LADLE_BOX: Readonly<Record<string, Box>> = { idle: [42, 108, 908, 794], attack: [42, 60, 998, 794], hit: [42, 30, 908, 794] };

// ---- what art.tsx asks ----------------------------------------------------------------------------------------------

/** A sheet's drawing, `k` of its pixels to a side: a carriage stands at most 245 px tall on the page (sent.ts). */
const page = (w: number, h: number, k: number, body: string): string => `<svg xmlns="http://www.w3.org/2000/svg" width="${w * k}" height="${h * k}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${DEFS}${body}</svg>`;

const FOES: Readonly<Record<string, true>> = { slag_ladle: true };
const kindOf = (id: string): string | null => (id.startsWith("car_") && Object.hasOwn(LOADS, id.slice(4)) ? id.slice(4) : null);
/** The poses a figure is drawn in here, idle first; null for one that is not. */
export const drawnPoses = (id: string): readonly string[] | null => (kindOf(id) !== null ? ["idle", "attack"] : Object.hasOwn(FOES, id) ? ["idle", "attack", "hit"] : null);
/** The wheels of a figure drawn here (rail/gear.ts), as gear-cuts.ts has a painted one's. */
export const drawnTrucks = (id: string): readonly number[] | null => (kindOf(id) !== null ? DRAWN_TRUCKS : Object.hasOwn(FOES, id) ? LADLE_TRUCKS : null);

const loads = new Map<string, Load>();
function load(kind: string): Load {
  let l = loads.get(kind);
  if (l === undefined) loads.set(kind, (l = LOADS[kind]!()));
  return l;
}

/** The size of a drawn figure's sheet, and what is drawn on it. */
export function drawnSheet(id: string, pose: string): DrawnSheet | null {
  const kind = kindOf(id);
  if (kind !== null) return { ...SHEET, box: [36, load(kind).tops[pose === "attack" ? "attack" : "idle"], 1116, 621] };
  return Object.hasOwn(FOES, id) ? { ...LADLE, box: LADLE_BOX[pose] ?? LADLE_BOX["idle"]! } : null;
}

/** A figure's drawing in a pose. The Slag Ladle comes on ahead of the train and pours back at it, so it is turned to the right. */
export function drawnFigure(id: string, pose: string): string | null {
  const kind = kindOf(id);
  if (kind !== null) {
    const l = load(kind);
    return page(SHEET.w, SHEET.h, 0.5, flatcar(PAINT[l.paint], l.name) + l[pose === "attack" ? "attack" : "idle"]);
  }
  return Object.hasOwn(FOES, id) ? page(LADLE.w, LADLE.h, 1, `<g transform="translate(${LADLE.w} 0) scale(-1 1)">${slagLadle(pose)}</g>`) : null;
}

/**
 * A card's picture: its load at work, close to, on the act's first night, with the speed of the line behind it. 2 to 1.
 * A card with many words shows only the top of its picture, so a low load is lifted until its head is in that strip.
 */
export function drawnCard(kind: string): string | null {
  if (!Object.hasOwn(LOADS, kind)) return null;
  const g = NIGHT[1];
  const s = hashId(kind);
  const l = load(kind);
  const y = 26 - Math.max(0, Math.min(130, Math.round(26 + l.tops.attack * 1.1 - 56)));
  const deck = y + Math.round(DECK * 1.1);
  const board = `M0 ${deck}H1152V${deck + 46}H0Z`;
  const streaks = Array.from({ length: 9 }, (_, i) => bare(`M${Math.round(pick(s, i, -100, 900))} ${40 + i * 62}h${Math.round(pick(s, i + 20, 180, 420))}`, i % 3 === 0 ? DRAW.white : g.low, 10, 0.5)).join("");
  return page(1152, 576, 0.625, `<rect width="1152" height="576" fill="${g.sky}"/><circle cx="880" cy="190" r="150" fill="${DRAW.moon}"/>${streaks}<rect y="${deck + 20}" width="1152" height="${576 - deck - 20}" fill="${g.foot}"/>${moved(l.attack, -58, y, 1.1)}<path d="${board}" fill="${PAINT[l.paint]}" ${LINE} stroke-width="8"/><path d="${board}" fill="url(#lit)"/>`);
}
