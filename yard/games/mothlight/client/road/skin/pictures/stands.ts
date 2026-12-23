// Where a run stops for something else than a fight or a choice: the wreck, the cove, the night market; and open sea.

import type { P } from "./kit.ts";
import { FLAME, H, Paint, W, f, nights } from "./kit.ts";
import { blob, boat, shore, tower } from "./places.ts";

export type Act = 1 | 2 | 3;
/** The act's own moon: a thin one, a half one, and the last act's dark one. */
function moon(p: Paint, act: Act, x: number, y: number, r: number): void {
  if (act === 3) {
    p.sky(null, 0.6);
    p.moon = [x, y];
    p.add(`<circle cx="${x}" cy="${y}" r="${r * 4.6}" fill="${p.rad([[0, p.night.moon, 0.5], [0.2, p.night.moon, 0.3], [0.42, p.night.haze, 0.12], [1, p.night.haze, 0]])}"/><circle cx="${x}" cy="${y}" r="${r * 1.05}" fill="${p.night.moon}"/><circle cx="${x - r * 0.05}" cy="${y - r * 0.03}" r="${r}" fill="${p.night.zenith}"/>`);
  } else p.sky({ x, y, r, dark: act === 1 ? 0.8 : 0.45 }, 0.6);
}

/** A ship broken over a reef, her side open, and something in the hold that shines back. */
export function wreck(act: Act): string {
  const p = new Paint(nights[act - 1]!, 400, 90 + act), n = p.night, hot = { x: 640, y: 590, r: 340 };
  moon(p, act, 880, 150, 52);
  const far = shore(p, act);
  p.add(far); p.haze(0.45); p.water(far); p.glitter(880, 230, 120, n.moon, 0.6);
  // Masts and what is left of a sail, behind her.
  p.add(p.solid("M352 520L300 70L316 66L382 516Z", ["#3d3348", n.deep], { cool: [3, 0], coolA: 0.7 }), p.solid("M668 470L742 214L754 218L696 480Z", ["#3d3348", n.deep], { cool: [3, 0], coolA: 0.6 }), p.solid("M180 176L470 132L472 144L184 190Z", ["#3d3348", n.deep], { cool: [0, 3], coolA: 0.7 }));
  p.add(p.solid("M196 188L462 146Q470 230 446 300L420 268L402 336L372 286L344 380L318 300L286 342L262 282L236 316Q196 260 196 188Z", [n.haze, n.mid], { cool: [2, 4], coolA: 0.6, more: `<path d="M250 180Q262 250 262 300M320 170Q330 250 330 340M390 158Q400 240 396 320" stroke="${n.deep}" stroke-opacity=".45" stroke-width="4" fill="none"/>` }));
  p.add(`<path d="M306 84L90 480M306 84L560 470M306 84L700 430M748 220L900 520" stroke="${n.deep}" stroke-width="3"/><path d="M430 300q30 60 -6 130" stroke="${n.deep}" stroke-width="4" fill="none"/>`);
  p.add(p.rock(40, 690, 420, 170, { foam: true }), p.rock(700, 700, 300, 130, {}));
  // Her fore half, heeled on the reef, and the stern gone down beside it.
  const fore = "M96 436Q140 430 176 452Q360 540 604 516L584 556L612 588L588 624L616 660L596 700L620 742Q420 780 268 720Q150 660 96 436Z";
  const strakes: string[] = [];
  for (let i = 1; i < 8; i++) strakes.push(`M${100 + i * 15} ${446 + i * 33}Q${340 + i * 14} ${552 + i * 27} ${620} ${520 + i * 31}`);
  p.add(p.solid(fore, ["#5a4650", "#17121f"], { cool: [3, 5], coolA: 0.7, hot, more: `<path d="${strakes.join("")}" stroke="${n.deep}" stroke-width="4" stroke-opacity=".75" fill="none"/><path d="${strakes.join("")}" stroke="${n.rim}" stroke-width="1.500" stroke-opacity=".25" fill="none" transform="translate(0 4)"/>` }));
  p.add(`<path d="M96 436Q60 420 30 384" stroke="#3d3348" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M96 436Q60 420 30 384" stroke="${n.rim}" stroke-opacity=".5" stroke-width="3" fill="none" transform="translate(0 -6)"/>`);
  const stern = "M744 470L926 438L950 640Q880 716 760 716L748 676L770 640L742 600L764 560L738 520Z";
  p.add(p.solid(stern, ["#54424e", "#17121f"], { cool: [-3, 5], coolA: 0.7, hot, more: `<path d="M738 530L940 498M744 580L946 556M748 640L950 612M752 690L930 666" stroke="${n.deep}" stroke-width="4" stroke-opacity=".75"/><path d="M838 474l66 -10l4 40l-66 10ZM846 540l66 -10l4 34l-66 10Z" fill="${n.deep}" stroke="#7a6258" stroke-width="5"/>` }));
  // The hold between them: ribs, and the light on what she carried.
  p.add(`<path d="M590 520Q680 500 752 486L764 700Q700 736 600 742Z" fill="${p.lin([[0, "#0d0a14"], [1, "#2c1c1c"]])}"/>`, p.glow(676, 640, 210, 0.85));
  for (const [x, lean] of [[606, -10], [640, -5], [676, 0], [712, 5], [744, 9]] as const) p.add(p.solid(`M${x - 8 + lean} 502Q${x - 30} 610 ${x - 6} 738H${x + 10}Q${x - 12} 610 ${x + 6 + lean} 498Z`, ["#6b5148", "#2b1f27"], { hot, edge: [x < 676 ? 3 : -3, 0] }));
  p.add(p.solid("M620 720L628 668H724L734 720Z", ["#7d5638", "#33211f"], { hot, edge: [0, 4], more: `<path d="M624 694H730M650 668v52M704 668v52" stroke="#2a1a18" stroke-width="4"/>` }), p.solid("M630 668Q632 630 676 626Q722 630 722 668L712 664Q706 640 676 638Q646 640 640 664Z", ["#7d5638", "#33211f"], { hot, edge: [0, 3] }));
  let gold = "";
  for (let i = 0; i < 26; i++) gold += `<ellipse cx="${f(p.between(640, 714))}" cy="${f(p.between(654, 668))}" rx="7" ry="3.500"/>`;
  p.add(`<g fill="${FLAME.glow}" stroke="#a8622a" stroke-width="1">${gold}</g><path d="M664 654l6 -20l10 -4l4 22" fill="none" stroke="${FLAME.heart}" stroke-width="4"/>`, p.sparks(676, 660, 90, 130, 18, FLAME.glow));
  p.add(p.foam(230, 1000, 748, 0.8), p.foam(560, 800, 738, 0.8));
  p.add(p.rock(330, 880, 380, 118, { hot: { x: 520, y: 760, r: 230 } }), p.pip(500, 776, 146, { stance: "lifts", look: [44, 10] }));
  return p.svg();
}

/** A cove out of the wind: a bed made up in a boat, a lamp, a bench to work at. */
export function cove(act: Act): string {
  const p = new Paint(nights[act - 1]!, 380, 110 + act), n = p.night, hot = { x: 806, y: 430, r: 640 };
  moon(p, act, 1010, 196, 44);
  const far = shore(p, act);
  p.add(far); p.haze(0.5); p.water(far); p.glitter(1010, 240, 90, n.moon, 0.6);
  // Cliffs lean over both sides and keep the wind out.
  p.add(p.solid("M-20 -20H640Q560 40 540 110Q500 130 470 210Q430 250 420 330Q380 380 384 470Q360 540 330 640H-20Z", [n.mid, n.deep], { cool: [-4, 3], coolA: 0.55, hot, edge: [-4, 0], more: `<path d="M470 -20Q430 90 380 160Q340 260 330 380Q300 480 280 620M300 -20Q270 120 220 220Q190 360 180 600M120 -20Q110 160 80 300" stroke="${n.deep}" stroke-width="7" stroke-opacity=".6" fill="none"/>` }));
  p.add(p.solid(`M${W + 20} -20H1190Q1230 60 1290 100Q1300 190 1350 250Q1350 330 1390 390Q1390 500 1430 640H${W + 20}Z`, [n.mid, n.deep], { cool: [4, 3], coolA: 0.55, hot, edge: [4, 0], more: `<path d="M1330 -20Q1390 110 1420 210Q1440 330 1470 620M1500 -20Q1540 150 1560 300Q1570 450 1590 620" stroke="${n.deep}" stroke-width="7" stroke-opacity=".6" fill="none"/>` }));
  for (const [x, y, t] of [[520, 122, 60], [420, 300, 46], [1276, 104, 54], [1378, 350, 44]] as const) p.add(`<path d="${[0, 1, 2, 3, 4, 5].map(i => `M${x + i * 7 - 18} ${y}q${(i - 3) * 5} ${t * 0.4} ${(i - 3) * 6} ${t}`).join("")}" stroke="${n.deep}" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  // Sand.
  p.add(p.solid(`M-20 ${H + 10}V600Q260 560 520 590Q864 540 1200 586Q1460 560 ${W + 20} 596V${H + 10}Z`, [n.far, n.deep], { hot: { ...hot, y: 600, r: 700 } }), p.foam(430, 1330, 580, 0.6));
  let grain = "";
  for (let i = 0; i < 130; i++) grain += `M${f(p.between(60, 1660))} ${f(p.between(610, 890))}h${f(p.between(4, 26))}`;
  p.add(`<path d="${grain}" stroke="${n.rim}" stroke-opacity=".14" stroke-width="2.500" stroke-linecap="round"/>`);
  // The bed: a boat drawn up, a mattress in it, a patched blanket over its side.
  p.add(`<ellipse cx="470" cy="668" rx="340" ry="26" fill="${n.deep}" opacity=".7"/>`);
  p.add(p.solid(blob([[250, 540], [300, 496], [420, 508], [560, 512], [690, 500], [700, 560], [500, 590], [300, 590]] as P[]), ["#d8cdbb", "#74687c"], { hot, edge: [-2, 4] }), p.solid(blob([[262, 526], [270, 474], [320, 456], [384, 470], [396, 520], [330, 540]] as P[]), ["#efe6d2", "#8d8098"], { hot, edge: [-3, 4], more: `<path d="M300 484q30 14 70 8" stroke="#8d8098" stroke-width="4" fill="none"/>` }));
  p.add(p.pip(362, 552, 150, { stance: "sleeps", look: [16, 0], when: "asleep", as: `cove-${act}-asleep` }));
  p.add(boat(p, 470, 660, 560, { hot, lean: 0, tones: ["#6a4a3e", "#1f1620"] }));
  const quilt = "M386 512Q520 476 676 502Q700 560 688 612Q664 634 640 616Q610 640 580 620Q548 644 516 622Q486 642 452 622Q424 636 402 606Q388 560 386 512Z";
  let patch = "";
  const cloth = ["#8b3f3a", "#c08a4a", "#4f6a86", "#6d5a86", "#a9a08c"];
  for (let y = 490; y < 640; y += 38) for (let x = 378; x < 700; x += 46) patch += `<rect x="${x}" y="${y}" width="46" height="38" fill="${cloth[Math.floor(p.roll() * 5)]}" stroke="#2b1f2b" stroke-width="2" stroke-opacity=".55"/>`;
  p.add(p.solid(quilt, ["#8b3f3a", "#5a2f36"], { hot, edge: [-2, 4], more: `<g transform="rotate(3 560 560)">${patch}</g><path d="${quilt}" fill="${p.lin([[0, "#000", 0], [0.4, "#000", 0.06], [1, n.deep, 0.62]])}"/>` }));
  // The bench: a plank on two barrels, thread, shears, a pattern of a wing pinned out.
  const barrel = (x: number) => p.solid(`M${x - 46} 540Q${x - 64} 604 ${x - 46} 668H${x + 46}Q${x + 64} 604 ${x + 46} 540Z`, ["#6a4a3e", "#1f1620"], { hot, edge: [4, 2], more: `<path d="M${x - 60} 574H${x + 60}M${x - 60} 634H${x + 60}" stroke="#1b1420" stroke-width="9"/><path d="M${x - 20} 540v130M${x + 18} 540v130" stroke="#1b1420" stroke-width="3" stroke-opacity=".7"/>` });
  p.add(`<ellipse cx="1262" cy="672" rx="300" ry="22" fill="${n.deep}" opacity=".7"/>`, barrel(1080), barrel(1444));
  const wing = (s: number) => `<path transform="translate(1262 470) scale(${s} 1)" d="M6 -10C30 -96 120 -124 168 -92C190 -60 150 -6 70 4C130 10 156 48 122 76C80 88 30 44 6 12Z" fill="${p.rad([[0, "#dff0ff"], [0.7, "#8fb2d6"], [1, "#4d6a98"]])}" stroke="#21304f" stroke-width="4"/><path transform="translate(1262 470) scale(${s} 1)" d="M12 -6Q70 -50 156 -84M12 -2Q70 -20 150 -34M14 8Q70 26 116 66" stroke="#21304f" stroke-width="2.500" stroke-opacity=".7" fill="none"/><circle transform="translate(1262 470) scale(${s} 1)" cx="112" cy="-60" r="17" fill="${FLAME.edge}" stroke="#21304f" stroke-width="3"/>`;
  p.add(p.solid("M1070 330H1454V528H1070Z", ["#5b4650", "#241a28"], { hot, edge: [4, 4], more: `<path d="M1070 396H1454M1070 462H1454" stroke="#1b1420" stroke-width="4" stroke-opacity=".7"/>` }), wing(1), wing(-1), `<path d="M1404 420l30 60M1434 420l-30 60" stroke="${FLAME.edge}" stroke-width="3.500"/>`);
  p.add(p.solid("M990 520H1534V546H990Z", ["#8b6448", "#3a2726"], { hot, edge: [0, 4] }));
  for (const [x, c] of [[1040, "#c4502c"], [1076, "#5b8fd0"], [1474, "#d9b45a"]] as const) p.add(`<path d="M${x - 14} 520v-34h28v34Z" fill="${c}"/><path d="M${x - 17} 520v-6h34v6ZM${x - 17} 490v-6h34v6Z" fill="#c9a98a"/><path d="M${x - 14} 498h28M${x - 14} 506h28" stroke="#000" stroke-opacity=".25" stroke-width="2"/>`);
  p.add(`<path d="M1120 516l54 -18M1120 504l54 14" stroke="#b9c6d8" stroke-width="6" stroke-linecap="round"/><circle cx="1114" cy="520" r="8" fill="none" stroke="#b9c6d8" stroke-width="5"/><circle cx="1112" cy="500" r="8" fill="none" stroke="#b9c6d8" stroke-width="5"/>`);
  // The lamp on its driftwood between them, and Pip with nothing to fight.
  p.add(p.glow(806, 416, 420, 0.9), p.solid("M852 640L856 372Q820 340 802 346L800 334Q836 326 864 352L876 336L886 342L874 372L878 640Z", ["#6b5148", "#241a22"], { hot, edge: [-3, 3] }), `<path d="M806 342v22" stroke="#241a22" stroke-width="3"/>`, p.lantern(806, 446, 84), p.pip(806, 670, 150, { stance: "sits", look: [8, 4], when: "awake" }));
  return p.svg();
}

/** The night market: a boat with a striped roof, a cloth for the cards, a counter, and a brazier for what you give up. */
export function shop(act: Act): string {
  const p = new Paint(nights[act - 1]!, 520, 130 + act), n = p.night, hot = { x: 736, y: 60, r: 900 };
  moon(p, act, 1570, 130, 42);
  const far = shore(p, act);
  p.add(far); p.haze(0.5); p.water(far); p.glitter(1570, 260, 80, n.moon, 0.6);
  // The boat, straight on: posts, a back of planks, the shelf the finds stand on.
  p.add(p.solid(`M20 640H1452L1404 ${H + 10}H70Z`, ["#4b3440", "#120e1a"], { cool: [0, 4], coolA: 0.4, hot: { x: 736, y: 640, r: 620, a: 0.7 }, more: `<path d="M20 716H1452M20 790H1452M20 862H1452" stroke="${n.deep}" stroke-width="4" stroke-opacity=".7"/>` }));
  p.add(p.solid("M70 96H1402V640H70Z", ["#2c2136", "#1b1424"], { hot: { x: 736, y: 300, r: 760, a: 0.62 }, more: `<path d="${Array.from({ length: 12 }, (_, i) => `M${182 + i * 111} 96V640`).join("")}" stroke="${n.deep}" stroke-width="4" stroke-opacity=".5"/>` }));
  p.add(`<rect x="88" y="124" width="1296" height="352" rx="6" fill="${n.deep}" opacity=".5"/>`);
  p.add(p.solid("M70 476H1402V492H70Z", ["#7d5842", "#33232a"], { hot: { x: 736, y: 420, r: 760 }, edge: [0, 3] }));
  p.add(p.solid("M30 638H1442V664H30Z", ["#94694a", "#3d2829"], { hot: { x: 736, y: 600, r: 800 }, edge: [0, 4] }));
  for (const x of [46, 1396]) p.add(p.solid(`M${x} 60H${x + 30}V650H${x}Z`, ["#6b4b42", "#241a24"], { hot: { x: 736, y: 250, r: 800 }, edge: [x < 700 ? -3 : 3, 0] }));
  // The roof, striped, its hem scalloped, lanterns under it.
  let stripes = "", hem = "";
  for (let i = 0; i < 14; i++) {
    const a = 20 + i * 102.3, b = a + 102.3, A = 90 + i * 92.3, B = A + 92.3;
    stripes += `<path d="M${f(A)} 0H${f(B)}L${f(b)} 76H${f(a)}Z" fill="${i % 2 === 0 ? "#8e3b38" : "#cdbba2"}"/>`;
    hem += `<path d="M${f(a)} 74H${f(b)}V92Q${f(b)} 122 ${f((a + b) / 2)} 122Q${f(a)} 122 ${f(a)} 92Z" fill="${i % 2 === 0 ? "#7a2f30" : "#b7a48c"}"/>`;
  }
  p.add(`<g>${stripes}${hem}<path d="M90 0H1382L1452 76V92H20V76Z" fill="${p.lin([[0, n.zenith, 0.72], [1, n.zenith, 0.3]])}"/><path d="M20 76H1452" stroke="${n.deep}" stroke-width="4" stroke-opacity=".6"/></g>`);
  for (const x of [212 + 131, 212 + 393, 212 + 655, 212 + 917]) p.add(p.glow(x, 118, 150, 0.7), `<path d="M${x} 78v20" stroke="#241d33" stroke-width="3"/>`, p.lantern(x, 146, 50));
  // The brazier on its own raft, where a card can go into the fire.
  const fire = { x: 1572, y: 560, r: 300 };
  p.add(p.solid(`M1462 800H1690L1672 844H1480Z`, ["#5b4038", "#17111d"], { hot: fire, edge: [0, 4] }), p.foam(1450, 1700, 846, 0.7), p.glow(1572, 540, 260, 0.9));
  p.add(p.solid("M1498 590Q1506 652 1552 658L1536 800H1550L1572 664L1594 800H1608L1592 658Q1638 652 1646 590Z", ["#4d4152", "#1a1422"], { hot: fire, edge: [0, 4], more: `<path d="M1530 604v30M1556 606v38M1588 606v38M1614 604v30" stroke="${FLAME.edge}" stroke-width="7" stroke-linecap="round"/>` }), p.solid("M1486 580H1658V596H1486Z", ["#6b5a66", "#2b2130"], { hot: fire, edge: [0, 3] }));
  p.add(p.flame(1536, 584, 74), p.flame(1608, 584, 70), p.flame(1572, 586, 124), p.sparks(1572, 520, 90, 250, 34));
  p.add(`<g transform="rotate(-16 1596 420)"><rect x="1574" y="388" width="42" height="58" rx="5" fill="#d9c9a8" stroke="#33202a" stroke-width="3"/><path d="M1574 430q10 -14 18 0t24 -6v18q0 4 -5 4h-32q-5 0 -5 -4Z" fill="${FLAME.ember}"/></g>`);
  return p.svg();
}

/** Nothing but the act's water, for a page with nothing painted for it. */
export function sea(act: Act): string {
  const p = new Paint(nights[act - 1]!, 420, 150 + act);
  moon(p, act, 470, 180, 54);
  const far = shore(p, act);
  p.add(far); p.haze(0.45); p.water(far); p.glitter(470, 260, 130, p.night.moon, 0.7);
  return p.svg();
}

/** A lighthouse on its rock with nothing behind it, for the chart: 260 wide and 560 high, its lamp 70 from the top. */
export function lighthouse(act: Act, lit: boolean): string {
  const p = new Paint(nights[act - 1]!, 420, 170 + act), x = 864, y = 700;
  p.add(tower(p, x, y, 500, lit, { rock: 190 }));
  return p.svg([x - 130, y - 530, 260, 560]);
}
