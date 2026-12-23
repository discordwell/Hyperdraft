// Glass Harbour's six choices.

import type { P } from "./kit.ts";
import { FLAME, H, Paint, W, curve, f, line, nights } from "./kit.ts";
import { blob, bollard, pier, reeds, shore } from "./places.ts";

const N = nights[0];

/** A fire in an iron basket on the rocks, and the ribs of the last ship that steered by it. */
export function falselight(_: number, out = false): string {
  const p = new Paint(N, 520, 3, out), hot = { x: 486, y: 214, r: 330 };
  p.sky({ x: 850, y: 150, r: 46 }, 0.6);
  const far = shore(p, 1) + p.rock(690, 522, 330, 60, { foam: false });
  p.add(far); p.haze(0.4);
  const ribs = [0, 1, 2, 3, 4, 5].map(i => { const x = 770 + i * 44, h = 150 - Math.abs(i - 2) * 26; return `M${x} 640Q${x - 30} ${640 - h * 0.7} ${x + 12} ${640 - h}l8 3Q${x - 14} ${640 - h * 0.66} ${x + 14} 640Z`; }).join("") + "M724 640Q740 560 700 470l10 -4Q764 560 748 640Z";
  const wreck = p.solid(`${ribs}M716 636Q860 604 1040 632L1034 650H730Z`, [N.near, N.deep], { cool: [2, 2], coolA: 0.5, hot: { ...hot, r: 460, a: 0.8 } });
  p.water(far + `<path d="${ribs}" fill="${N.near}"/>`);
  p.add(wreck, p.foam(716, 1040, 646, 0.5));
  p.glitter(486, 250, 110, FLAME.glow, 0.7, 690);
  p.add(`<path d="M480 520L484 236" stroke="#15121f" stroke-width="13"/><path d="M484 518L487 240" stroke="${FLAME.edge}" stroke-width="2" stroke-opacity=".6"/><path d="M430 470L483 352L540 470" stroke="#15121f" stroke-width="8" fill="none"/>`);
  p.add(p.rock(20, 700, 420, 260, { hot }), p.rock(250, 716, 560, 330, { hot }), p.rock(130, 740, 330, 130, { hot }));
  // The basket, a stool with nobody on it, a coil of rope.
  p.add(p.glow(486, 200, 430, 0.95), p.flame(486, 236, 104), p.flame(462, 232, 58), p.flame(512, 234, 64),
    `<path d="M440 198Q444 246 486 250Q528 246 532 198M440 198H532M452 224H520M462 198L470 246M486 198V250M510 198L502 246" stroke="#1a1523" stroke-width="6" fill="none"/>`,
    p.sparks(486, 180, 110, 190, 46),
    p.solid("M596 420h64v10h-6l10 46h-9l-9 -38h-36l-9 38h-9l10 -46h-6Z", ["#4a3638", "#1c1622"], { hot, edge: [-2, 2] }));
  p.add(p.pip(206, 472, 136, { look: [50, 20] }));
  p.add(reeds(p, 60, 780, 9, 120));
  return p.svg();
}

/** A narrow house on piles, one window lit, the bed made. */
export function window(_: number, out = false): string {
  const p = new Paint(N, 620, 5, out), hot = { x: 452, y: 392, r: 300 };
  p.sky({ x: 860, y: 130, r: 38 }, 0.7);
  const far = shore(p, 1, { near: true });
  p.add(far); p.haze(0.4);
  const wall = "M250 640L268 226L300 214V640ZM300 640V214L560 206L596 640Z", roof = "M212 250L402 62L640 226L596 222L402 98L262 238Z";
  p.water(far + `<path d="${wall}${roof}" fill="${N.near}"/>`);
  p.glitter(452, 230, 120, FLAME.glow, 0.75, 700);
  for (const x of [288, 420, 556]) p.add(p.solid(`M${x} 630h22l4 130h-30Z`, [N.near, N.deep], { cool: [3, 0], coolA: 0.4 }));
  let boards = "";
  for (let x = 268; x < 600; x += 26) boards += `M${x} 210L${x + (x - 430) * 0.05} 640`;
  p.add(p.solid("M264 640L280 232L402 110L556 214L590 640Z", [N.mid, N.near], { cool: [4, 0], coolA: 0.4, hot: { ...hot, a: 0.7 }, more: `<path d="${boards}" stroke="${N.deep}" stroke-width="3" stroke-opacity=".55"/>` }));
  p.add(p.solid(roof, ["#2d3a55", N.near], { cool: [2, 4], coolA: 0.8 }), `<path d="M500 128V70h34v84" fill="${N.near}" stroke="${N.rim}" stroke-opacity=".4" stroke-width="2"/>`);
  // The room behind the glass: a bed, a pillow, a candle on the sill.
  const pane = "M374 310H530V470H374Z";
  p.add(p.glow(452, 396, 330, 0.9), `<path d="${pane}" fill="${p.lin([[0, "#c9823c"], [0.6, "#ffcf7c"], [1, "#f3a452"]])}"/>`,
    `<g clip-path="${p.clip(pane)}"><path d="M374 310q40 20 34 96t-34 70ZM530 310q-40 20 -34 96t34 70Z" fill="#8a3f3c"/><path d="M396 470V414h14v14q50 -20 100 2V470Z" fill="#6c2f38"/><path d="M412 428q22 -20 44 0t-6 14h-34Z" fill="#fff0cd"/><path d="M430 442q50 -14 96 4V470H424Z" fill="#c76a4a"/>${out ? `<path d="${pane}" fill="${N.near}" opacity=".84"/>` : ""}</g>`,
    `<path d="M368 304H536V476H368ZM452 304V476M368 388H536" stroke="#241c2b" stroke-width="9" fill="none"/>`, p.solid("M352 474H552L560 492H344Z", ["#54413f", "#231a28"], { hot, edge: [0, 3] }),
    `<rect x="478" y="446" width="11" height="28" rx="2" fill="#fff0cd"/>`, p.flame(483.5, 446, 24),
    `<path d="M290 640V500a30 30 0 0 1 60 0V640Z" fill="${N.deep}" stroke="${N.rim}" stroke-opacity=".25" stroke-width="2"/><circle cx="340" cy="578" r="4" fill="${FLAME.edge}"/>`);
  p.add(pier(p, 150, 760, 652, 24, { ...hot, y: 520, r: 380 }), p.pip(690, 650, 134, { flip: true, look: [46, 14] }), bollard(p, 196, 652, 62));
  p.add(p.foam(130, 780, 716, 0.3));
  return p.svg();
}

/** The harbour wall broken open, the moon and the sea coming through. */
export function gap(): string {
  const p = new Paint(N, 470, 8), hot = { x: 214, y: 610, r: 230 };
  p.sky({ x: 540, y: 372, r: 74, dark: 0.7 }, 0.75);
  const far = p.hills(470, 50, N.far, 300, 900);
  p.add(far); p.haze(0.6);
  p.water(far);
  p.glitter(540, 330, 130, N.moon, 0.85);
  const left = line([[-20, 780], [-20, 236], [300, 240], [318, 300], [352, 316], [346, 384], [388, 402], [380, 470], [424, 500], [418, 580], [452, 640], [440, 780]], true);
  const right = line([[W + 20, 800], [W + 20, 250], [742, 246], [728, 312], [690, 330], [704, 410], [664, 436], [672, 520], [634, 548], [640, 640], [612, 700], [620, 800]], true);
  // The sea comes through white.
  let race = "", white = "";
  const flow = (x: number, y: number) => 530 + (x - 530) * (1 + Math.max(0, y - 590) / 210) + Math.sin(y / 23 + x / 40) * 5;
  for (let i = 0; i < 210; i++) {
    const x = p.between(446, 616), y = 556 + p.roll() ** 0.8 * 250, long = p.between(18, 60);
    const d = curve([0, 0.33, 0.66, 1].map(t => [flow(x, y + t * long), y + t * long] as P));
    if (i % 2 === 0) race += d; else white += d;
  }
  p.add(p.solid(left, [N.mid, N.near], { cool: [-4, 3], coolA: 0.9, hot }), p.courses(left, -20, 460, 236, 790, 46, 110, 0.6), p.solid(right, [N.mid, N.near], { cool: [4, 3], coolA: 0.75 }), p.courses(right, 610, W, 246, 800, 46, 110, 0.6));
  p.add(`<path d="M-20 226H306V246H-20ZM736 236H${W + 10}V256H736Z" fill="#2b4560" stroke="${N.rim}" stroke-opacity=".5"/>`, `<rect x="${W * 0.44}" width="${W * 0.56}" height="${H}" fill="${p.lin([[0, N.deep, 0], [0.4, N.deep, 0.66], [1, N.deep, 0.92]], [1, 0])}"/>`);
  p.add(`<path d="M446 552H616Q640 680 700 812H380Q430 680 446 552Z" fill="${N.haze}" opacity=".3" filter="${p.soft(10)}"/><path d="${race}" stroke="${N.rim}" stroke-width="7" stroke-opacity=".45" fill="none" stroke-linecap="round" filter="${p.soft(2)}"/><path d="${white}" stroke="#f1fbff" stroke-width="3" stroke-opacity=".75" fill="none" stroke-linecap="round"/>`,
    p.sparks(540, 640, 300, 190, 60, "#dff3f7"), p.rock(330, 846, 210, 80), p.rock(560, 862, 260, 96), p.rock(-30, 850, 400, 170, { hot }));
  p.add(p.pip(192, 696, 140, { stance: "lifts", look: [46, 8] }), p.foam(300, 830, 852, 0.6));
  return p.svg();
}

/** Driftwood burning down on an empty beach. */
export function fire(): string {
  const p = new Paint(N, 430, 13), hot = { x: 520, y: 600, r: 480 };
  p.sky({ x: 210, y: 130, r: 42 }, 0.6);
  const far = shore(p, 1);
  p.add(far); p.haze(0.45);
  p.water(far);
  p.glitter(210, 130, 60, N.moon, 0.6);
  p.glitter(520, 120, 150, FLAME.glow, 0.5, 470);
  const sand = `${curve([[-40, 610], [180, 566], [460, 548], [760, 560], [1060, 600], [1400, 640], [W + 40, 660]])}V${H + 10}H-40Z`;
  let wet = "", grains = "";
  for (let i = 0; i < 240; i++) { const x = p.between(-20, 1300), y = p.between(600, H); grains += `M${f(x)} ${f(y)}h${f(p.between(4, 26))}`; }
  for (let i = 0; i < 7; i++) wet += `M${-40 + i * 6} ${606 + i * 5}C200 ${560 + i * 5} 700 ${540 + i * 5} ${W} ${656 + i * 4}`;
  p.add(p.solid(sand, ["#28334a", N.deep], { cool: [0, 3], coolA: 0.45, hot }), `<path d="${wet}" stroke="${N.rim}" stroke-opacity=".12" stroke-width="2" fill="none"/><path d="${grains}" stroke="${N.deep}" stroke-opacity=".4" stroke-width="2"/>`, p.foam(-20, 1300, 600, 0.35));
  const log = (x: number, y: number, long: number, turn: number, thick: number) => `<g transform="rotate(${turn} ${x} ${y})">${p.solid(`M${x - long / 2} ${y - thick / 2}Q${x} ${y - thick * 0.7} ${x + long / 2} ${y - thick * 0.36}V${y + thick * 0.4}Q${x} ${y + thick * 0.3} ${x - long / 2} ${y + thick / 2}Z`, ["#5a4540", "#1b1520"], { hot: { x: x + (520 - x) * 0.6, y: y - 40, r: 210 }, edge: [0, 3] })}<ellipse cx="${x - long / 2}" cy="${y}" rx="${thick * 0.24}" ry="${thick / 2}" fill="#80604e"/><ellipse cx="${x - long / 2}" cy="${y}" rx="${thick * 0.12}" ry="${thick / 4}" fill="none" stroke="#3a2a30" stroke-width="2"/></g>`;
  p.add(p.glow(520, 590, 560, 0.9), `<ellipse cx="520" cy="690" rx="240" ry="34" fill="${FLAME.edge}" opacity=".24" filter="${p.soft(12)}"/>`, log(250, 700, 230, -5, 44), log(800, 716, 270, 7, 40));
  for (const [x, turn] of [[440, -34], [600, 32], [500, -12], [548, 14]] as const) p.add(log(x, 672, 190, turn, 28));
  p.add(p.flame(462, 684, 130), p.flame(586, 684, 122), p.flame(520, 688, 218), p.flame(552, 688, 150), p.flame(492, 688, 120), p.sparks(520, 480, 200, 330, 80));
  p.add(`<g fill="${FLAME.ember}">${Array.from({ length: 24 }, () => `<circle cx="${f(p.between(420, 620))}" cy="${f(p.between(676, 696))}" r="${f(p.between(2, 6))}"/>`).join("")}</g>`);
  p.add(p.pip(262, 692, 138, { stance: "reaches", look: [58, 2] }), reeds(p, 60, 900, 12, 190), reeds(p, 960, 910, 8, 110));
  return p.svg();
}

/** The harbour cat on the quay, a feather in her mouth. */
export function cat(): string {
  const p = new Paint(N, 520, 17), hot = { x: 318, y: 560, r: 420 };
  p.sky({ x: 640, y: 214, r: 128, dark: 0.92 }, 0.55);
  const far = shore(p, 1, { near: true });
  p.add(far); p.haze(0.45);
  p.water(far);
  p.glitter(640, 240, 190, N.moon, 0.6);
  p.add(pier(p, -20, 1060, 690, 34, hot));
  // She sits side on, her head turned to look at you, her tail over the edge.
  const body = blob([[596, 690], [566, 640], [566, 566], [592, 500], [628, 452], [660, 420], [706, 408], [748, 436], [770, 498], [796, 560], [816, 626], [808, 676], [770, 692], [680, 694]] as P[]);
  const head = blob([[598, 402], [594, 356], [606, 322], [628, 306], [664, 300], [700, 306], [722, 324], [734, 360], [726, 402], [698, 432], [662, 442], [624, 430]] as P[]);
  const ears = "M600 344L590 262Q622 276 640 306ZM690 304Q706 272 738 260L730 346Z";
  const tail = "M790 660Q880 684 900 740Q912 808 866 836Q838 846 842 826Q876 806 866 752Q850 706 776 694Z";
  const fur = ["#2a3148", "#0b0f1d"] as const, side = { cool: [-3, 3] as P, coolA: 0.75, hot, edge: [3, 2] as P };
  p.add(p.solid(tail, fur, side), p.solid(body, fur, { ...side, more: `<path d="M640 690Q636 610 652 560M700 692Q706 640 690 590M740 690Q776 640 742 566" stroke="${N.deep}" stroke-width="5" stroke-opacity=".7" fill="none"/>` }),
    p.solid("M590 694Q586 668 612 664Q640 662 648 694ZM660 696Q660 668 686 666Q714 668 716 696Z", ["#313a55", "#141a2c"], side),
    p.solid(ears, fur, side), `<path d="M604 330L600 282Q618 294 628 312ZM704 310Q714 290 730 280L726 330Z" fill="#5b3f4c" opacity=".7"/>`, p.solid(head, ["#2d3550", "#10152a"], side));
  p.add(`<path d="M618 360Q636 338 654 362Q636 376 618 360ZM678 362Q696 338 714 360Q696 376 678 362Z" fill="#ffe08a"/><path d="M636 346q5 12 0 25q-5 -13 0 -25ZM696 346q5 12 0 25q-5 -13 0 -25Z" fill="#10131f"/><path d="M658 384h16l-8 9Z" fill="#8a5560"/><path d="M666 393v8M666 401q-12 12 -24 4M666 401q12 12 24 4" stroke="#0a0d18" stroke-width="3" fill="none"/><path d="M640 392L582 382M640 398L580 402M692 392L752 382M692 398L754 402" stroke="${N.rim}" stroke-opacity=".5" stroke-width="1.500"/>`);
  // The feather: his colours.
  p.add(`<g transform="translate(652 410) rotate(24)"><path d="M0 0Q-60 -26 -138 6Q-80 36 0 6Z" fill="#2b8f97"/><path d="M0 2Q-60 -12 -138 6Q-80 22 0 6Z" fill="${FLAME.glow}"/><circle cx="-96" cy="4" r="9" fill="#14304a"/><circle cx="-96" cy="4" r="4" fill="${FLAME.heart}"/><path d="M4 3L-138 6" stroke="#4a2c22" stroke-width="2.500"/><path d="M-40 -13l14 12M-66 -14l16 14M-40 20l14 -14M-66 24l16 -17" stroke="#14304a" stroke-width="1.500"/></g>`);
  p.add(bollard(p, 916, 690, 92, hot), p.pip(300, 690, 146, { stance: "reaches", look: [54, 24] }));
  return p.svg();
}

/** A full net hung over the water: jellyfish, still alive, and gold under them. */
export function net(): string {
  const p = new Paint(N, 560, 23);
  p.sky({ x: 850, y: 130, r: 36 }, 0.65);
  const far = shore(p, 1);
  p.add(far); p.haze(0.45);
  const bag = "M392 268Q352 420 408 536Q520 640 634 536Q690 420 648 268Q520 306 392 268Z";
  p.water(far + `<path d="${bag}" fill="#5fb7c4" opacity=".7"/>`);
  p.glitter(520, 260, 210, "#a5ecf0", 0.6, 640);
  // The gallows it hangs from.
  p.add(pier(p, -20, 330, 700, 32), p.solid("M150 700L166 96H204L214 700Z", ["#4a4250", "#17121f"], { cool: [4, 0], coolA: 0.6 }), p.solid("M150 128L552 72L556 100L160 166Z", ["#4a4250", "#17121f"], { cool: [0, 4], coolA: 0.7 }), p.solid("M196 330L372 124L394 130L200 366Z", ["#3a3444", "#17121f"], { cool: [3, 3], coolA: 0.5 }));
  p.add(`<path d="M520 94V196M520 196L392 270M520 196L470 284M520 196L572 284M520 196L648 270" stroke="#6e6257" stroke-width="5" fill="none"/>`, `<ellipse cx="520" cy="420" rx="300" ry="290" fill="${p.rad([[0, "#9fe9ee", 0.5], [0.5, "#5fb7c4", 0.18], [1, "#5fb7c4", 0]])}"/>`);
  let jellies = "";
  for (const [x, y, r, turn] of [[446, 356, 62, -18], [590, 346, 58, 14], [520, 420, 74, 4], [430, 470, 54, -30], [610, 470, 56, 26], [522, 520, 56, 0], [520, 318, 46, 8]] as const) {
    let arms = "";
    for (let i = -3; i <= 3; i++) arms += `M${i * r * 0.24} ${r * 0.1}q${f(p.between(-14, 14))} ${f(r * 0.5)} ${f(p.between(-10, 10))} ${f(r * p.between(0.8, 1.3))}`;
    jellies += `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="${arms}" stroke="#bff6f4" stroke-opacity=".55" stroke-width="3" fill="none"/><path d="M${-r} ${r * 0.16}C${-r} ${-r * 1.05} ${r} ${-r * 1.05} ${r} ${r * 0.16}Q${r * 0.66} ${-r * 0.02} ${r * 0.34} ${r * 0.2}Q0 ${-r * 0.02} ${-r * 0.34} ${r * 0.2}Q${-r * 0.66} ${-r * 0.02} ${-r} ${r * 0.16}Z" fill="${p.rad([[0, "#f2fffb", 0.95], [0.6, "#86dbe2", 0.8], [1, "#3b8fa8", 0.75]])}"/><path d="M${-r * 0.6} ${-r * 0.3}Q${-r * 0.3} ${-r * 0.66} ${r * 0.1} ${-r * 0.66}" stroke="#fff" stroke-opacity=".8" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
  }
  let mesh = "";
  for (let i = 0; i <= 8; i++) { const a = 392 + i * 32, b = 408 + i * 28; mesh += `M${a} ${268 + Math.sin((i / 8) * Math.PI) * 18}Q${a + (i - 4) * 14} 420 ${b} ${536 + Math.sin((i / 8) * Math.PI) * 52}`; }
  for (let i = 1; i < 8; i++) { const y = 268 + i * 36, w = 128 + Math.sin((i / 8) * Math.PI) * 26; mesh += `M${520 - w} ${y}Q520 ${y + 42} ${520 + w} ${y}`; }
  const gold = [[486, 566], [508, 574], [530, 570], [552, 564], [498, 556], [520, 558], [542, 554]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="8" fill="${FLAME.edge}"/><ellipse cx="${x}" cy="${y! - 3}" rx="14" ry="7" fill="${FLAME.glow}"/>`).join("");
  p.add(`<g clip-path="${p.clip(bag)}">${p.glow(520, 566, 120, 0.9)}${gold}${jellies}</g>`, `<path d="${mesh}" stroke="#2a2433" stroke-width="4" fill="none"/><path d="${mesh}" stroke="${N.rim}" stroke-opacity=".4" stroke-width="1.300" fill="none" transform="translate(-1.500 -1)"/>`, p.glow(520, 572, 90, 0.7));
  let drips = "";
  for (let i = 0; i < 12; i++) drips += `M${f(p.between(440, 600))} ${f(p.between(590, 690))}v${f(p.between(6, 22))}`;
  p.add(`<path d="${drips}" stroke="#c9fbfa" stroke-opacity=".7" stroke-width="2.500" stroke-linecap="round"/>`, p.pip(250, 700, 138, { stance: "reaches", look: [54, 26] }), bollard(p, 60, 700, 66));
  return p.svg();
}
