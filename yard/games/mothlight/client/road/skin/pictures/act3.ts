// Midnight Sound's six choices.

import type { P } from "./kit.ts";
import { FLAME, H, Paint, W, f, nights } from "./kit.ts";
import { blob, boat, shore } from "./places.ts";

const N = nights[2];

/** The moon with the dark across it, and its thin burning edge. */
function eclipse(p: Paint, x: number, y: number, r: number): string {
  p.moon = [x, y];
  return `<circle cx="${x}" cy="${y}" r="${r * 4.6}" fill="${p.rad([[0, N.moon, 0.5], [0.2, N.moon, 0.3], [0.42, N.haze, 0.12], [1, N.haze, 0]])}"/><circle cx="${x}" cy="${y}" r="${r * 1.05}" fill="${N.moon}"/><circle cx="${x - r * 0.05}" cy="${y - r * 0.03}" r="${r}" fill="${N.zenith}"/><circle cx="${x + r * 0.84}" cy="${y + r * 0.56}" r="${r * 0.3}" fill="${p.rad([[0, "#fff", 1], [0.3, N.moon, 0.7], [1, N.moon, 0]])}"/>`;
}

/** The old shark, his back scarred, as long as the jetty, waiting. */
export function shark(): string {
  const p = new Paint(N, 400, 61), hot = { x: 206, y: 690, r: 340 };
  p.sky(null, 0.55);
  p.add(eclipse(p, 640, 170, 62));
  const far = shore(p, 3);
  p.add(far); p.haze(0.4);
  p.water(far);
  p.glitter(640, 200, 150, N.moon, 0.7);
  // Him, under the clear water.
  const body = blob([[196, 700], [300, 640], [470, 604], [660, 600], [820, 622], [930, 650], [990, 640], [1040, 596], [1030, 660], [1060, 726], [980, 692], [880, 700], [700, 742], [500, 762], [330, 752], [230, 730]] as P[]);
  p.add(`<g opacity=".92">${p.solid(body, ["#4d3f63", "#191128"], { cool: [2, 7], coolA: 0.55, hot, more: `<path d="M196 712Q420 700 700 700T1040 680V800H196Z" fill="${N.haze}" opacity=".2"/><path d="M356 654q-12 34 2 66M378 648q-12 36 2 72M400 644q-12 38 2 78M422 640q-12 40 2 82" stroke="${N.deep}" stroke-width="5" fill="none"/><path d="M560 622l70 46M590 612l64 50M740 636l-46 52" stroke="${N.rim}" stroke-opacity=".6" stroke-width="3.500"/><path d="M212 712Q262 726 320 716" stroke="${N.deep}" stroke-width="5" fill="none"/>` })}
    ${p.solid("M470 742Q470 830 390 868Q520 852 590 752Z", ["#3b2f50", "#150e24"], { cool: [2, 2], coolA: 0.3 })}<circle cx="282" cy="682" r="10" fill="#f6e3c4"/><circle cx="280" cy="683" r="5" fill="#120c1e"/><path d="M262 668q20 -10 40 2" stroke="${N.deep}" stroke-width="5" fill="none"/></g>`);
  let skin = "";
  for (let i = 0; i < 60; i++) { const x = p.between(180, 1080), y = p.between(590, 790); skin += `M${f(x)} ${f(y)}q${f(p.between(20, 60))} -6 ${f(p.between(50, 140))} 0`; }
  p.add(`<path d="${skin}" stroke="${N.rim}" stroke-opacity=".16" stroke-width="2.500" fill="none"/>`);
  p.add(p.solid("M560 612Q600 540 648 414Q658 392 672 414Q676 520 748 616Q650 634 560 612Z", ["#5b4b72", "#241935"], { cool: [-4, 4], coolA: 0.8, hot, more: `<path d="M680 470l-24 16l22 14M690 540l-30 6" stroke="${N.deep}" stroke-width="6" fill="none"/>` }), p.foam(540, 770, 618, 0.8), p.solid("M1000 640Q1010 560 1056 520Q1050 590 1064 650Z", ["#5b4b72", "#241935"], { cool: [-3, 3], coolA: 0.6 }), p.foam(980, 1080, 650, 0.7));
  p.add(p.rock(20, 850, 330, 150, { hot: { x: 206, y: 700, r: 220 } }), p.pip(186, 714, 140, { look: [52, -6] }));
  return p.svg();
}

/** The last keeper, asleep on his feet beside the light he has kept. */
export function keeper(_: number, out = false): string {
  const p = new Paint(N, 470, 67, out), hot = { x: 560, y: 478, r: 430 };
  p.sky(null, 0.6);
  p.add(eclipse(p, 250, 180, 46));
  const far = shore(p, 3);
  p.add(far); p.haze(0.4); p.water(far); p.glitter(250, 180, 90, N.moon, 0.5);
  // The lamp room from inside: its glazing, the sea below, the floor.
  p.add(`<path d="M-20 0H1120V70Q560 10 -20 70Z" fill="${N.near}"/>`, `<path d="M1060 0H${W}V${H}H1060Z" fill="${p.lin([[0, N.near], [1, N.deep]], [1, 0])}"/>`);
  for (const x of [90, 330, 800, 1040]) p.add(p.solid(`M${x - 13} 30H${x + 13}V700H${x - 13}Z`, [N.near, N.deep], { hot, edge: [x < 560 ? -3 : 3, 0] }));
  p.add(p.solid("M-20 300H1090V318H-20Z", [N.near, N.deep], { hot, edge: [0, 3] }), p.solid(`M-20 676H1100V704H-20Z`, ["#4a3440", N.deep], { hot, edge: [0, 3] }), p.solid(`M-20 702H1120L1200 ${H}H-20Z`, ["#33222f", N.deep], { hot }));
  let floor = "";
  for (let i = -8; i < 16; i++) floor += `M${560 + i * 84} 702L${560 + i * 190} ${H}`;
  p.add(`<path d="${floor}" stroke="${N.deep}" stroke-width="3" stroke-opacity=".7"/>`);
  // The great dead lens behind him, and one small lamp alive in front of it.
  let lens = "";
  for (let i = 1; i <= 6; i++) lens += `<ellipse cx="560" cy="380" rx="${i * 26}" ry="${i * 38}"/>`;
  p.add(p.solid("M470 700L486 610H634L650 700Z", ["#5d4a48", "#21171f"], { hot, edge: [0, 3] }), `<ellipse cx="560" cy="380" rx="158" ry="230" fill="#3a2b48" opacity=".72"/><g fill="none" stroke="${N.rim}" stroke-opacity=".36" stroke-width="3">${lens}</g><path d="M560 150V610M402 380H718" stroke="#1a1222" stroke-width="7"/><ellipse cx="560" cy="380" rx="158" ry="230" fill="none" stroke="#6b5350" stroke-width="10"/><path d="M462 240Q440 320 446 400" stroke="#fff" stroke-opacity=".25" stroke-width="10" fill="none" stroke-linecap="round"/>`);
  p.add(p.solid("M668 704V604H796V704H776V624H688V704Z", ["#5d4540", "#21171f"], { hot, edge: [0, 3] }), p.glow(732, 548, 330, 0.95), p.lantern(732, 604, 80));
  // Him: a very old moth, his wings like a worn coat, his chin on his chest.
  const coat = blob([[322, 760], [306, 640], [330, 540], [372, 470], [420, 452], [466, 478], [498, 560], [516, 650], [508, 762], [420, 772]] as P[]);
  p.add(p.solid(coat, ["#8c7466", "#2c1f2b"], { cool: [3, 2], coolA: 0.4, hot: { ...hot, x: 640, y: 560 }, edge: [-4, 3], more: `<path d="M420 470Q400 620 414 768M372 520Q344 640 350 764M470 520Q486 640 476 764" stroke="#2c1f2b" stroke-width="4" stroke-opacity=".7" fill="none"/><circle cx="366" cy="620" r="15" fill="#33222f"/><circle cx="366" cy="620" r="7" fill="#c9a98a"/><circle cx="480" cy="626" r="15" fill="#33222f"/><circle cx="480" cy="626" r="7" fill="#c9a98a"/>` }));
  p.add(p.solid(blob([[382, 470], [376, 430], [396, 396], [432, 386], [468, 402], [482, 436], [472, 474], [430, 492]] as P[]), ["#a48d7c", "#3a2a36"], { hot: { ...hot, x: 640, y: 480 }, edge: [-4, 2] }), `<path d="M410 394Q396 350 356 344M446 392Q452 346 494 338" stroke="#5a4545" stroke-width="6" fill="none"/><path d="M426 444q10 8 20 0M456 442q8 7 16 -1" stroke="#1d1420" stroke-width="4.500" fill="none" stroke-linecap="round"/><path d="M392 478q40 38 88 -2l10 30q-52 34 -108 4Z" fill="#d9cbb9"/><path d="M430 490l-8 22M452 490l2 22M472 482l10 20" stroke="#8d7a70" stroke-width="3"/>`, `<path d="M506 600Q540 590 556 560V770" stroke="#4a3433" stroke-width="9" fill="none" stroke-linejoin="round"/>`);
  p.add(p.pip(930, 786, 142, { flip: true, look: [46, 12] }));
  return p.svg();
}

/** The sea stopped: a wave that never fell, a gull that never landed. */
export function slack(): string {
  const p = new Paint(N, 470, 71);
  p.sky(null, 0.6);
  p.add(eclipse(p, 540, 200, 70));
  const gulls = [[250, 330, 1.2], [360, 280, 0.8], [800, 300, 1], [900, 350, 0.7]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-54 -16Q-28 -30 0 0Q28 -30 54 -16Q30 -18 4 10L0 18L-4 10Q-30 -18 -54 -16Z" fill="${N.near}" stroke="${N.rim}" stroke-opacity=".5"/>`).join("");
  const skiff = boat(p, 540, 476, 210, { hot: { x: 566, y: 430, r: 130 } });
  const over = shore(p, 3) + eclipse(p, 540, 200, 70) + gulls + skiff;
  p.add(shore(p, 3)); p.haze(0.5);
  p.water(over, true);
  p.add(gulls, `<ellipse cx="540" cy="482" rx="150" ry="7" fill="${N.rim}" opacity=".28"/>`, p.pip(548, 470, 96, { look: [26, 16], mirror: 470 }), boat(p, 540, 476, 210, { hot: { x: 566, y: 430, r: 130 } }));
  // The wave, held as it curled, its drops hung over it.
  const wave = `M-40 ${H}V700Q60 560 190 520Q320 488 384 560Q414 604 380 640Q372 590 318 588Q250 596 236 680Q236 790 420 ${H}Z`;
  let lines = "";
  for (let i = 0; i < 9; i++) lines += `M${-40 + i * 8} ${720 + i * 24}Q${70 + i * 10} ${590 + i * 28} ${190 + i * 6} ${548 + i * 20}Q${270 + i * 2} ${520 + i * 16} ${318 - i * 6} ${560 + i * 10}`;
  p.add(p.solid(wave, ["#7d6286", "#1c1230"], { cool: [2, 5], coolA: 0.95, more: `<path d="${lines}" stroke="${N.rim}" stroke-opacity=".34" stroke-width="3" fill="none"/>` }));
  let drops = "";
  for (let i = 0; i < 42; i++) { const a = p.between(-2.5, -0.1), r = p.between(20, 170); drops += `<circle cx="${f(366 + Math.cos(a) * r)}" cy="${f(580 + Math.sin(a) * r * 0.8)}" r="${f(p.between(1.6, 6.5))}"/>`; }
  p.add(`<g fill="${N.moon}" opacity=".85">${drops}</g>`, `<path d="M378 556q26 10 20 46" stroke="#fff" stroke-opacity=".7" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  // A fish at the top of its leap.
  p.add(`<g transform="translate(820 600) rotate(-24)">${p.solid("M-60 0Q-20 -34 40 -10L70 -30L64 4L74 32L40 10Q-20 28 -60 0Z", ["#c7a9b8", "#4f3a5c"], { cool: [2, 3], coolA: 0.9 })}<circle cx="-38" cy="-5" r="4" fill="${N.deep}"/></g><g fill="${N.moon}" opacity=".7">${[[812, 656, 4], [838, 668, 3], [796, 676, 3], [826, 690, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`);
  return p.svg();
}

/** Someone under the water with your sister's face, looking up. */
export function voice(): string {
  const p = new Paint(N, 330, 73), hot = { x: 366, y: 420, r: 280 };
  p.sky(null, 0.6);
  p.add(eclipse(p, 830, 130, 44));
  const far = shore(p, 3);
  p.add(far); p.haze(0.4); p.water(far); p.glitter(830, 160, 90, N.moon, 0.5);
  // Her, pale, a long way down and not far enough.
  p.add(`<ellipse cx="560" cy="720" rx="380" ry="210" fill="${p.rad([[0, "#c9fff4", 0.42], [0.45, "#7fb0c4", 0.17], [1, "#7fb0c4", 0]])}"/>`);
  const wing = (s: number) => `<g transform="translate(560 720) scale(${s} 1)"><path d="M10 -30C60 -130 190 -170 240 -120C262 -80 200 -10 90 6C190 20 220 90 160 128C100 140 40 70 10 20Z" fill="${p.rad([[0, "#f1fff9", 0.85], [0.6, "#a5d6d8", 0.5], [1, "#6a8fb0", 0.25]])}" stroke="#e6fff6" stroke-opacity=".6" stroke-width="3"/><circle cx="168" cy="-92" r="22" fill="#4a6f92" opacity=".75"/><circle cx="168" cy="-92" r="10" fill="#eafff8" opacity=".9"/><path d="M20 -26Q110 -70 220 -110M20 -6Q100 10 176 100" stroke="#e6fff6" stroke-opacity=".5" stroke-width="2.500" fill="none"/></g>`;
  p.add(`<g filter="${p.soft(1.6)}" opacity=".86">${wing(1)}${wing(-1)}<path d="M536 700Q526 790 560 860Q594 790 584 700Z" fill="#cfeeee"/><path d="M538 720Q480 660 486 590M582 720Q640 660 634 590" stroke="#cfeeee" stroke-width="13" fill="none" stroke-linecap="round"/><ellipse cx="560" cy="664" rx="44" ry="48" fill="#eafff8"/><path d="M536 624Q520 580 492 572M584 624Q600 580 628 572" stroke="#cfeeee" stroke-width="5" fill="none"/></g><ellipse cx="544" cy="664" rx="9" ry="13" fill="#2a2140"/><ellipse cx="578" cy="664" rx="9" ry="13" fill="#2a2140"/><path d="M552 690q9 7 18 0" stroke="#2a2140" stroke-width="3.500" fill="none"/>`);
  let over = "";
  for (let i = 0; i < 46; i++) { const x = p.between(180, 900), y = p.between(560, 880); over += `M${f(x)} ${f(y)}q${f(p.between(20, 50))} -7 ${f(p.between(60, 150))} 0`; }
  p.add(`<path d="${over}" stroke="${N.water}" stroke-opacity=".75" stroke-width="6" fill="none"/><path d="${over}" stroke="${N.rim}" stroke-opacity=".22" stroke-width="1.500" fill="none" transform="translate(0 -4)"/>`);
  p.add(p.pip(352, 420, 150, { stance: "lifts", look: [42, -20] }), boat(p, 330, 470, 420, { hot }), p.foam(120, 560, 478, 0.5));
  p.glitter(420, 110, 90, FLAME.glow, 0.7, 486);
  return p.svg();
}

/** The wall where every keeper left a name and one thing, with room for one more. */
export function names(): string {
  const p = new Paint(N, 700, 79), hot = { x: 616, y: 470, r: 420 };
  const wall = `M-20 -10H${W + 20}V730H-20Z`;
  p.add(`<rect width="${W}" height="${H}" fill="${N.deep}"/>`, p.solid(wall, ["#3a2a48", "#1d1329"], { hot }), p.courses(wall, -20, W, -10, 730, 58, 150, 0.6));
  p.add(p.solid(`M-20 728H${W + 20}V${H + 10}H-20Z`, ["#2f2137", N.deep], { hot }), p.solid(`M-20 716H${W + 20}V740H-20Z`, ["#4b3852", "#1d1329"], { hot, edge: [0, 3] }));
  // Shelves cut in the wall, a thing in each, a stub of candle by some, one empty.
  const thing: readonly ((x: number, y: number) => string)[] = [
    (x, y) => `<path d="M${x - 24} ${y}q-4 -34 24 -36q28 2 24 36Z" fill="#7a6a80"/><path d="M${x - 30} ${y}h60" stroke="#4a3a52" stroke-width="7"/>`,
    (x, y) => p.lantern(x, y, 66, false),
    (x, y) => `<circle cx="${x}" cy="${y - 26}" r="24" fill="#8e6b4a"/><circle cx="${x}" cy="${y - 26}" r="17" fill="#e8dcc4"/><path d="M${x} ${y - 38}v12l9 6" stroke="#2b2030" stroke-width="3" fill="none"/>`,
    (x, y) => `<path d="M${x - 30} ${y}Q${x - 34} ${y - 40} ${x} ${y - 44}Q${x + 36} ${y - 38} ${x + 30} ${y}ZM${x} ${y - 44}V${y}M${x} ${y - 44}L${x - 18} ${y}M${x} ${y - 44}L${x + 18} ${y}" fill="#c79aa0" stroke="#5c3f52" stroke-width="3"/>`,
    (x, y) => `<path d="M${x - 34} ${y}h68v-12h-68ZM${x - 28} ${y - 12}h58v-11h-58ZM${x - 22} ${y - 23}h48v-10h-48Z" fill="#7d4f4c" stroke="#2b1b28" stroke-width="2.500"/>`,
    (x, y) => `<path d="M${x - 9} ${y}V${y - 44}H${x + 9}V${y}ZM${x - 5} ${y - 44}V${y - 58}H${x + 5}V${y - 44}Z" fill="#5f8a86"/>`,
    (x, y) => `<circle cx="${x - 14}" cy="${y - 32}" r="13" stroke="#b08a50" stroke-width="6" fill="none"/><path d="M${x - 4} ${y - 24}L${x + 28} ${y - 3}M${x + 16} ${y - 11}l8 -9M${x + 23} ${y - 6}l7 -8" stroke="#b08a50" stroke-width="6"/>`,
  ];
  let n = 0;
  for (const [y, xs] of [[270, [180, 396, 612, 828]], [470, [180, 396, 612, 828]], [662, [288, 504, 720]]] as const) for (const x of xs) {
    const empty = y === 470 && x === 612, d = `M${x - 66} ${y}V${y - 84}Q${x - 62} ${y - 134} ${x} ${y - 140}Q${x + 62} ${y - 134} ${x + 66} ${y - 84}V${y}Z`;
    p.add(`<path d="${d}" fill="${empty ? p.lin([[0, "#5e3f3c"], [1, "#a8703c"]]) : "#0f0a18"}"/><path d="${d}" fill="none" stroke="#6b5470" stroke-width="7"/><path d="${d}" fill="none" stroke="${N.rim}" stroke-opacity=".3" stroke-width="2"/>`, p.solid(`M${x - 80} ${y}H${x + 80}V${y + 15}H${x - 80}Z`, ["#5d4862", "#2b1d36"], { hot, edge: [0, 2] }));
    if (!empty) p.add(thing[n++ % thing.length]!(x, y));
    // A name cut under each: not letters, the scratches of a hand.
    let cut = "";
    for (let i = 0; i < 6 + (n % 3); i++) cut += `M${x - 46 + i * 12} ${y + 40}${["l5 -14l5 14", "v-14q8 2 6 8t-6 6", "v-14h7M0 0", "q8 -4 6 -10t-6 -4", "v-13l8 13v-13"][Math.floor(p.roll() * 5)]!.replace("M0 0", "")}`;
    if (!empty) p.add(`<path d="${cut}" stroke="#a78fae" stroke-opacity=".55" stroke-width="2.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  p.add(p.glow(612, 420, 470, 0.85), `<rect x="${W * 0.5}" width="${W * 0.5}" height="${H}" fill="${p.lin([[0, N.deep, 0], [0.34, N.deep, 0.78], [1, N.deep, 0.95]], [1, 0])}"/>`, p.pip(612, 488, 140, { stance: "turns", look: [136, 8] }), p.sparks(612, 420, 500, 300, 40, FLAME.glow));
  for (const [x, y] of [[250, 270], [768, 470], [900, 270], [352, 662]] as const) p.add(`<rect x="${x - 7}" y="${y - 20}" width="13" height="20" rx="2" fill="#d9cbb9"/>`);
  return p.svg();
}

/** Where the ferry went: a long lit road on black water, and her coal smoke over it. */
export function wake(): string {
  const p = new Paint(N, 380, 83), hot = { x: 214, y: 676, r: 300 };
  p.sky(null, 0.6);
  p.add(eclipse(p, 240, 150, 46));
  const far = shore(p, 3);
  const ferry = (x: number, y: number) => `<path d="M${x - 50} ${y - 12}H${x + 50}L${x + 40} ${y + 5}H${x - 42}ZM${x - 34} ${y - 12}V${y - 27}H${x + 30}V${y - 12}ZM${x - 20} ${y - 27}V${y - 38}H${x + 18}V${y - 27}ZM${x - 6} ${y - 38}V${y - 62}H${x + 7}V${y - 38}Z" fill="${N.near}"/><g fill="${FLAME.glow}">${[0, 1, 2, 3, 4].map(i => `<rect x="${x - 29 + i * 12}" y="${y - 23}" width="6" height="6"/>`).join("")}${[0, 1, 2].map(i => `<rect x="${x - 15 + i * 12}" y="${y - 35}" width="5" height="5"/>`).join("")}</g>`;
  p.add(far); p.haze(0.45);
  p.water(far + ferry(690, 382));
  let smoke = "";
  for (let i = 0; i < 12; i++) smoke += `<ellipse cx="${690 - i * 34 - i * i * 1.4}" cy="${308 - i * 11}" rx="${16 + i * 10}" ry="${9 + i * 4.4}" opacity="${f(0.5 - i * 0.035)}"/>`;
  p.add(`<g fill="${N.near}" filter="${p.soft(9)}">${smoke}</g>`, p.glow(690, 366, 170, 0.9), ferry(690, 382), p.glow(716, 362, 40, 0.9));
  // The wake opens toward you.
  let left = "", right = "", mid = "";
  for (let i = 0; i < 90; i++) {
    const t = p.roll() ** 1.4, y = 392 + t * 470, cx = 690 - t * 150, spread = 14 + t * 330;
    left += `M${f(cx - spread + p.between(-8, 8) * (1 + t * 3))} ${f(y)}q${f(-12 - t * 40)} ${f(4 + t * 12)} ${f(-24 - t * 80)} ${f(10 + t * 26)}`;
    right += `M${f(cx + spread + p.between(-8, 8) * (1 + t * 3))} ${f(y)}q${f(12 + t * 40)} ${f(4 + t * 12)} ${f(24 + t * 80)} ${f(10 + t * 26)}`;
    if (i % 2 === 0) { const w = spread * p.between(0.3, 1); mid += `M${f(cx - w / 2 + p.between(-0.4, 0.4) * spread)} ${f(y)}q${f(w / 2)} ${f(-3 - t * 5)} ${f(w)} 0`; }
  }
  p.add(`<path d="${left}${right}" stroke="${N.moon}" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/><path d="${mid}" stroke="${N.rim}" stroke-opacity=".28" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  for (let i = 0; i < 10; i++) p.glitter(690 - i * 14, 40, 26 + i * 22, FLAME.glow, 0.8 - i * 0.06, 392 + i * 38);
  // What fell off her: a hat box, a chair, coal.
  p.add(p.solid("M700 706l74 -14l14 56l-76 12Z", ["#7a4a4a", "#2b1a26"], { cool: [2, 3], coolA: 0.7 }), `<path d="M704 722l74 -13M736 700l14 54" stroke="#d9b98a" stroke-width="5"/>`, p.foam(686, 810, 756, 0.8), p.solid("M430 742l10 -66l12 1l-6 40l52 4l8 -38l11 2l-14 68Z", ["#6b5148", "#231824"], { cool: [2, 2], coolA: 0.6 }), p.foam(410, 530, 748, 0.8));
  p.add(p.rock(0, 860, 420, 190, { hot }), p.pip(200, 692, 146, { stance: "turns", look: [124, 4] }));
  return p.svg();
}
