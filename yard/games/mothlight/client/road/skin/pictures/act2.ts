// The Drowned Choir's six choices.

import type { P } from "./kit.ts";
import { FLAME, H, Paint, W, f, nights } from "./kit.ts";
import { arcade, blob, boat, shore, spire } from "./places.ts";

const N = nights[1];

/** Inside the drowned nave: the choir in its stalls, moonlight in the windows, one place empty. */
export function loft(): string {
  const p = new Paint(N, 700, 31), hot = { x: 640, y: 520, r: 250 };
  p.add(`<rect width="${W}" height="${H}" fill="${p.lin([[0, N.deep], [0.5, N.near], [1, N.deep]])}"/>`);
  // Three tall windows with the moon behind them, and what their light does to the water in the air.
  let glass = "", bars = "", shafts = "";
  for (const [x, w, top] of [[150, 170, 120], [430, 200, 56], [760, 170, 120]] as const) {
    const pane = `M${x} 470V${top + 90}Q${x} ${top + 20} ${x + w / 2} ${top - 10}Q${x + w} ${top + 20} ${x + w} ${top + 90}V470Z`;
    glass += pane; shafts += `M${x} 470L${x + w} 470L${x + w + 170} 900H${x + 90}Z`;
    bars += `M${x + w / 2} ${top - 10}V470M${x} ${top + 100}H${x + w}M${x} ${top + 200}H${x + w}M${x} ${top + 300}H${x + w}M${x + w * 0.25} ${top + 40}V470M${x + w * 0.75} ${top + 40}V470`;
  }
  const back = `M-20 0H1120V560H-20Z`;
  p.add(p.solid(back, [N.near, N.mid], {}), p.courses(back, -20, 1120, 0, 560, 52, 130, 0.4), `<path d="${glass}" fill="${p.lin([[0, N.moon], [0.4, N.haze], [1, N.low]])}"/><path d="${bars}" stroke="${N.deep}" stroke-width="6" fill="none"/><path d="${glass}" fill="none" stroke="${N.deep}" stroke-width="16"/><path d="${glass}" fill="none" stroke="${N.rim}" stroke-opacity=".5" stroke-width="2"/>`,
    `<circle cx="530" cy="190" r="190" fill="${p.rad([[0, N.moon, 0.5], [1, N.moon, 0]])}"/>`);
  for (const x of [80, 366, 694, 990]) p.add(p.solid(`M${x - 26} 720V96L${x - 44} 60V-10H${x + 44}V60L${x + 26} 96V720Z`, [N.mid, N.deep], { cool: [5, 0], coolA: 0.45, more: `<path d="M${x - 8} 96V720M${x + 10} 96V720" stroke="${N.deep}" stroke-width="4" stroke-opacity=".6"/>` }));
  // The stalls, three rows, hoods in every place but one.
  const row = (y: number, x0: number, x1: number, step: number, s: number, tone: string, empty: number) => {
    let hoods = "", i = 0;
    for (let x = x0; x < x1; x += step, i++) {
      if (i === empty) continue;
      const lift = p.between(-5, 7) * s;
      hoods += p.solid(blob([[x - 34 * s, y + 20], [x - 32 * s, y - 40 * s + lift], [x - 22 * s, y - 84 * s + lift], [x, y - 104 * s + lift], [x + 22 * s, y - 84 * s + lift], [x + 32 * s, y - 40 * s + lift], [x + 34 * s, y + 20]] as P[]), [tone, N.near], { cool: [0, 4], coolA: 0.75, hot }) +
        `<ellipse cx="${x}" cy="${y - 66 * s + lift}" rx="${14 * s}" ry="${19 * s}" fill="${N.deep}"/><ellipse cx="${x}" cy="${y - 56 * s + lift}" rx="${4.5 * s}" ry="${6.5 * s}" fill="${N.haze}" opacity=".7"/><path d="M${x - 5 * s} ${y - 71 * s + lift}h.1M${x + 5 * s} ${y - 71 * s + lift}h.1" stroke="${N.rim}" stroke-width="${3.4 * s}" stroke-linecap="round" opacity=".85"/>`;
    }
    const desk = `M${x0 - 60} ${y - 8}H${x1 + 10}V${y + 66 * s}H${x0 - 60}Z`;
    let panels = "";
    for (let x = x0 - 40; x < x1; x += 46 * s) panels += `M${x} ${y + 60 * s}V${y + 26 * s}q${16 * s} ${-22 * s} ${32 * s} 0V${y + 60 * s}`;
    return hoods + p.solid(desk, ["#39324c", "#141124"], { cool: [0, 3], coolA: 0.6, hot, edge: [0, 3], more: `<path d="${panels}" stroke="${N.deep}" stroke-width="3" fill="none" stroke-opacity=".8"/>` });
  };
  p.add(row(500, 210, 960, 84, 0.8, N.far, -1), row(590, 170, 1000, 104, 1, N.far, -1));
  p.add(p.glow(640, 560, 250, 0.85), `<path d="M598 640V560q42 -56 84 0V640Z" fill="#573a45"/><path d="M598 640V560q42 -56 84 0V640" stroke="${FLAME.edge}" stroke-width="4" fill="none"/>`, row(690, 130, 1000, 128, 1.2, "#3e4887", 4), p.lantern(642, 684, 50));
  p.add(`<path d="${shafts}" fill="${p.lin([[0, N.moon, 0.2], [1, N.moon, 0]], [0, 1], [0, 470, 0, 880])}" filter="${p.soft(9)}"/>`);
  p.add(`<rect y="770" width="${W}" height="130" fill="${p.lin([[0, N.water, 0.4], [0.3, N.water, 0.95], [1, N.deep]])}"/>`);
  p.glitter(530, 120, 420, N.moon, 0.5, 776); p.glitter(640, 100, 120, FLAME.glow, 0.7, 780);
  p.add(p.pip(232, 814, 152, { stance: "turns", look: [128, 10], mirror: 817 }), p.foam(142, 312, 816, 0.5), `<rect x="${W * 0.5}" width="${W * 0.5}" height="${H}" fill="${p.lin([[0, N.near, 0], [0.24, N.near, 0.9], [1, N.deep]], [1, 0])}"/>`, p.sparks(560, 760, 900, 640, 60, N.rim));
  return p.svg();
}

/** A boat full of oil adrift, its lamp lit and nobody rowing. */
export function oil(): string {
  const p = new Paint(N, 470, 37), hot = { x: 236, y: 470, r: 420 };
  p.sky({ x: 800, y: 140, r: 44 }, 0.6);
  const far = shore(p, 2) + spire(p, 760, 470, 250, N.mid, 4);
  p.add(far); p.haze(0.5);
  p.water(far + boat(p, 500, 660, 640));
  p.glitter(236, 220, 120, FLAME.glow, 0.7, 700);
  const cask = (x: number, y: number, w: number, h: number) => {
    const d = `M${x - w * 0.42} ${y}Q${x - w * 0.62} ${y - h / 2} ${x - w * 0.42} ${y - h}H${x + w * 0.42}Q${x + w * 0.62} ${y - h / 2} ${x + w * 0.42} ${y}Z`;
    return p.solid(d, ["#5b4644", "#201823"], { cool: [-3, 3], coolA: 0.6, hot, edge: [3, 2], more: `<path d="M${x - w * 0.2} ${y}Q${x - w * 0.3} ${y - h / 2} ${x - w * 0.2} ${y - h}M${x + w * 0.1} ${y}Q${x + w * 0.16} ${y - h / 2} ${x + w * 0.1} ${y - h}" stroke="${N.deep}" stroke-width="2.500" fill="none"/><path d="M${x - w} ${y - h * 0.2}q${w} ${h * 0.09} ${w * 2} 0M${x - w} ${y - h * 0.78}q${w} ${h * 0.09} ${w * 2} 0" stroke="#171320" stroke-width="7" fill="none"/>` }) + `<ellipse cx="${x}" cy="${y - h}" rx="${w * 0.42}" ry="${h * 0.09}" fill="#3a2d34" stroke="${N.rim}" stroke-opacity=".4"/>`;
  };
  p.add(cask(420, 600, 96, 130), cask(620, 600, 100, 138), cask(524, 596, 104, 160), cask(716, 610, 84, 104), cask(560, 488, 84, 96));
  p.add(p.solid("M224 610L230 330L244 330L246 610Z", ["#41374a", "#17121f"], { hot }), `<path d="M236 336Q286 316 292 356" stroke="#241d2f" stroke-width="7" fill="none"/>`, p.glow(292, 416, 380, 0.9), p.lantern(292, 440, 84));
  p.add(boat(p, 500, 664, 700, { hot }));
  // The prices, chalked on her side, and an oar trailing.
  p.add(`<g stroke="#dfe7f7" stroke-opacity=".75" stroke-width="4.500" fill="none" stroke-linecap="round"><path d="M392 604v28M392 604h.1M408 604v28M424 604v28M386 630l48 -24"/><circle cx="470" cy="620" r="11"/><path d="M470 613v14M520 610q14 -10 18 4t-18 22h22M566 606v28M552 622h28M612 634v-26l14 12l14 -12v26"/></g>`,
    p.solid("M700 572L900 700L892 712L692 584ZM884 690L948 722Q966 744 940 746L878 712Z", ["#5f5050", "#262030"], { cool: [2, 3] }), p.foam(170, 850, 672, 0.5), p.foam(870, 980, 730, 0.5));
  p.add(p.rock(20, 860, 260, 120, { hot: { x: 170, y: 720, r: 170 } }), p.pip(150, 746, 138, { stance: "lifts", look: [46, 8] }));
  return p.svg();
}

/** A great bell on its side, somebody living in it, and the spare beside it. */
export function hermit(): string {
  const p = new Paint(N, 500, 41), hot = { x: 214, y: 640, r: 330 };
  p.sky({ x: 210, y: 150, r: 50 }, 0.6);
  const far = shore(p, 2) + arcade(p, 640, 500, 3, 96, 110, N.mid);
  p.add(far); p.haze(0.45);
  p.water(far);
  p.glitter(210, 160, 80, N.moon, 0.6);
  p.add(p.rock(110, 800, 940, 250, { hot }), p.rock(-60, 850, 420, 170, { hot }));
  const bell = (x: number, y: number, s: number, turn: number, dweller: boolean) => {
    const d = "M-150 -40C-140 -170 -90 -270 0 -280C90 -270 140 -170 150 -40Q168 -6 190 14Q0 74 -190 14Q-168 -6 -150 -40Z";
    const moss = Array.from({ length: 9 }, () => `<ellipse cx="${f(p.between(-120, 120))}" cy="${f(p.between(-230, 0))}" rx="${f(p.between(8, 26))}" ry="${f(p.between(4, 10))}"/>`).join("");
    return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${p.solid(d, ["#6d6a62", "#23232f"], { cool: [4, 6], coolA: 0.8, more: `<path d="M-160 -60Q0 -10 160 -60M-156 -40Q0 12 156 -40M-118 -190Q0 -160 118 -190M-126 -170Q0 -140 126 -170" stroke="#17161f" stroke-width="5" stroke-opacity=".7" fill="none"/><path d="M-160 -56Q0 -6 160 -56M-118 -186Q0 -156 118 -186" stroke="#a8a08b" stroke-width="2" stroke-opacity=".5" fill="none"/><path d="M-60 -260Q-116 -170 -112 -60" stroke="#c4bda5" stroke-opacity=".35" stroke-width="16" fill="none"/><g fill="#33584f" opacity=".6">${moss}</g>` })}<path d="M-24 -276Q-30 -330 0 -332Q30 -330 24 -276" stroke="#3a3840" stroke-width="16" fill="none"/>
      <ellipse cy="14" rx="190" ry="44" fill="${dweller ? "#0b0a14" : "#14131d"}" stroke="#7d796d" stroke-width="5"/></g>`;
  };
  p.add(bell(610, 560, 1, 96, true));
  // Two stalked eyes, a great claw and a small one, out of the mouth of it.
  const shell = ["#c0604a", "#4a2230"] as const, side = { cool: [2, 3] as P, coolA: 0.6, hot: { ...hot, x: 330, y: 610, r: 330 }, edge: [3, 2] as P };
  const leg = (d: string) => `<path d="${d}" stroke="#3a1a28" stroke-width="22" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" stroke="#9a4a40" stroke-width="13" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
  p.add(leg("M560 620L500 640L470 716"), leg("M556 590L470 596L420 700"), leg("M560 560L520 520"), p.solid(blob([[586, 500], [520, 516], [486, 560], [500, 610], [560, 634], [596, 610]] as P[]), shell, side),
    `<path d="M524 530L486 452M556 520L540 440" stroke="#7e3a3c" stroke-width="9"/><circle cx="484" cy="446" r="15" fill="#f4e6c8"/><circle cx="539" cy="434" r="15" fill="#f4e6c8"/><circle cx="480" cy="448" r="7" fill="#15131f"/><circle cx="534" cy="436" r="7" fill="#15131f"/>`,
    p.solid(blob([[470, 610], [410, 590], [346, 606], [310, 646], [352, 650], [388, 640], [366, 668], [330, 676], [372, 706], [440, 700], [484, 660]] as P[]), shell, side), p.solid(blob([[500, 560], [460, 540], [424, 548], [408, 570], [440, 568], [424, 584], [462, 592], [500, 584]] as P[]), shell, side));
  p.add(bell(880, 706, 0.44, 8, false), p.pip(200, 716, 142, { stance: "reaches", look: [58, 10] }), p.foam(60, 1080, 808, 0.5));
  return p.svg();
}

/** What is left of a boat burned for its heat, and the strongbox that did not burn. */
export function burnt(): string {
  const p = new Paint(N, 480, 43), hot = { x: 560, y: 660, r: 360 };
  p.sky({ x: 860, y: 120, r: 40 }, 0.65);
  const far = shore(p, 2);
  p.add(far); p.haze(0.45);
  p.water(far);
  p.glitter(560, 120, 200, FLAME.ember, 0.5, 790);
  p.add(p.rock(40, 806, 1010, 190, { hot }));
  const char = ["#241d29", "#0b0911"] as const, side = { cool: [2, 2] as P, coolA: 0.5, hot, edge: [-2, 3] as P };
  // Her far side, burned down to the ribs, then the keel, then the near ones.
  let back = "", front = "";
  for (let i = 0; i < 8; i++) { const x = 300 + i * 74, h = 176 - Math.abs(i - 2) * 16 - (i % 3) * 22; back += `M${x} 690Q${x - 6} ${690 - h * 0.6} ${x + 22} ${690 - h}l12 7Q${x + 14} ${690 - h * 0.5} ${x + 20} 690Z`; }
  for (let i = 0; i < 7; i++) { const x = 330 + i * 78, h = 104 - Math.abs(i - 3) * 9 - (i % 2) * 26; front += `M${x} 726Q${x - 20} ${726 - h * 0.6} ${x - 12} ${726 - h}l14 -3Q${x + 2} ${726 - h * 0.5} ${x + 22} 726Z`; }
  p.add(p.solid(back, char, side), p.solid("M268 706L226 470L244 462L306 690Z", char, side), p.solid("M300 560Q560 600 880 566L884 580Q560 616 304 576Z", char, side), p.glow(560, 676, 380, 0.7));
  p.add(`<g fill="${FLAME.ember}">${Array.from({ length: 70 }, () => `<circle cx="${f(p.between(330, 850))}" cy="${f(p.between(676, 716))}" r="${f(p.between(2, 7))}" opacity="${f(p.between(0.4, 1))}"/>`).join("")}</g><g fill="${FLAME.edge}">${Array.from({ length: 34 }, () => `<circle cx="${f(p.between(380, 790))}" cy="${f(p.between(680, 712))}" r="${f(p.between(1.5, 4))}"/>`).join("")}</g>`);
  // The strongbox.
  const box = "M512 696V600L536 578H676L694 600V696Z";
  p.add(p.solid(box, ["#59606f", "#1b1c29"], { cool: [3, 3], coolA: 0.7, hot, edge: [0, -4], more: `<path d="M512 602H694M556 578V696M652 578V696" stroke="#12121b" stroke-width="9"/><path d="M512 598H694M552 578V696M648 578V696" stroke="#8b94a6" stroke-opacity=".5" stroke-width="2"/>` }), `<rect x="586" y="624" width="36" height="38" rx="5" fill="${FLAME.edge}"/><path d="M604 636a5 5 0 1 0 .1 0M602 642h4l3 12h-10Z" fill="#231a22"/>`);
  p.add(p.solid(`M250 726Q560 764 910 724L900 748Q560 788 262 750Z${front}`, char, side), p.flame(772, 700, 34), p.flame(430, 704, 26), p.sparks(580, 640, 460, 330, 60, FLAME.edge));
  for (const [x, y] of [[470, 560], [720, 580]] as const) p.add(`<path d="M${x} ${y}q-30 -50 0 -110t-10 -130" stroke="${N.haze}" stroke-width="22" stroke-opacity=".14" fill="none" filter="${p.soft(9)}"/>`);
  p.add(p.pip(158, 742, 140, { look: [54, 0] }), p.foam(40, 1060, 812, 0.5));
  return p.svg();
}

/** Every small moth on the coast, come to one lantern. */
export function moths(): string {
  const p = new Paint(N, 640, 47), at = { x: 470, y: 420 }, hot = { ...at, r: 420 };
  p.sky({ x: 860, y: 110, r: 36 }, 0.55);
  const far = shore(p, 2);
  p.add(far); p.haze(0.4);
  // A drowned roof, its ridge out of the sea.
  const roof = "M-40 760L150 560L880 536L1060 760Z";
  p.water(far);
  let tiles = "";
  for (let r = 0; r < 7; r++) for (let x = -40 + (r % 2) * 26; x < 1080; x += 52) tiles += `M${x} ${560 + r * 30}q26 20 52 0`;
  p.add(p.solid(roof, ["#2d3468", N.deep], { cool: [0, 4], coolA: 0.7, hot, more: `<path d="${tiles}" stroke="${N.deep}" stroke-width="4" stroke-opacity=".7" fill="none"/><path d="${tiles}" stroke="${N.rim}" stroke-width="1" stroke-opacity=".22" fill="none" transform="translate(0 3)"/>` }), p.solid("M140 566L150 548L880 522L890 542Z", ["#424b8c", N.near], { hot, edge: [0, 3] }), `<path d="M846 530V430M822 456H870" stroke="${N.near}" stroke-width="10"/><path d="M850 530V430M826 453H868" stroke="${N.rim}" stroke-opacity=".5" stroke-width="2"/>`);
  p.glitter(470, 110, 160, FLAME.glow, 0.5, 770);
  p.add(p.glow(at.x + 34, at.y + 70, 520, 0.95), p.pip(at.x, 556, 166, { stance: "lifts", look: [16, 18] }));
  // They come in a long turning line, small and far to large and near.
  for (let i = 0; i < 92; i++) {
    const t = i / 92, a = t * 15 + p.between(-0.25, 0.25), r = 96 + t * 470 + p.between(-26, 26);
    const x = at.x + 30 + Math.cos(a) * r, y = at.y + 60 + Math.sin(a) * r * 0.56 - t * 60, s = p.between(0.6, 1) * (1.35 - t * 0.75);
    if (x < 20 || x > 1100 || y > 640) continue;
    const open = p.between(0.45, 1), color = t < 0.4 ? "#ffe9b8" : t < 0.7 ? "#cdbfd0" : "#93a3d8";
    if (i % 9 === 4 && t < 0.7) p.lives.motes.push({ x, y, r: 2, color });
    p.add(`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(p.between(-50, 50))}) scale(${f(s * 1.2)})" fill="${color}" opacity="${f(0.98 - t * 0.35)}"><path d="M0 0C${f(-6 * open)} -13 ${f(-19 * open)} -13 ${f(-17 * open)} -3C${f(-16 * open)} 3 ${f(-6 * open)} 4 0 1C${f(-7 * open)} 5 ${f(-11 * open)} 12 ${f(-5 * open)} 12C-2 12 0 6 0 2ZM0 0C${f(6 * open)} -13 ${f(19 * open)} -13 ${f(17 * open)} -3C${f(16 * open)} 3 ${f(6 * open)} 4 0 1C${f(7 * open)} 5 ${f(11 * open)} 12 ${f(5 * open)} 12C2 12 0 6 0 2Z"/><path d="M0 -4V8" stroke="#3a2f45" stroke-width="2.500"/></g>`);
  }
  p.add(p.foam(-20, 1080, 764, 0.5));
  return p.svg();
}

/** A bell rope standing up out of the sea, and what holds the other end. */
export function rope(): string {
  const p = new Paint(N, 430, 53), hot = { x: 226, y: 600, r: 300 };
  p.sky({ x: 810, y: 120, r: 42 }, 0.65);
  const far = shore(p, 2);
  p.add(far); p.haze(0.45);
  p.water(far);
  // Under the clear water: the mouth of a great bell, and a pale hand on the rope.
  p.add(`<ellipse cx="560" cy="720" rx="330" ry="150" fill="${p.rad([[0, "#9ff0e6", 0.42], [0.5, "#5b8fd0", 0.16], [1, "#5b8fd0", 0]])}"/>`,
    `<g opacity=".5" filter="${p.soft(2)}"><path d="M440 898C444 800 480 742 560 738C640 742 676 800 680 898Z" fill="${N.deep}"/><path d="M440 898C444 800 480 742 560 738C640 742 676 800 680 898" stroke="${N.rim}" stroke-width="3" fill="none"/></g>`);
  const finger = (y: number) => `<rect x="541" y="${y}" width="40" height="13" rx="6.5" transform="rotate(-9 560 ${y})" fill="#b9e4e8" stroke="#4a6c94" stroke-width="2"/>`;
  p.add(`<g filter="${p.soft(0.8)}" opacity=".8"><path d="M534 740Q528 706 546 688L578 690Q590 712 580 740Q574 800 584 880H532Q544 800 534 740Z" fill="${p.lin([[0, "#b9e4e8"], [0.4, "#7fb4cc"], [1, "#5b8fd0", 0]])}"/>${[684, 698, 712, 725].map(finger).join("")}<path d="M546 690q-14 6 -12 22q6 12 22 8" fill="#b9e4e8" stroke="#4a6c94" stroke-width="2"/></g>`);
  // The belfry's beam, the pulley, the rope drawn tight.
  p.add(p.solid("M60 898L104 90H176L196 898Z", [N.mid, N.deep], { cool: [5, 0], coolA: 0.6, hot }), p.courses("M60 898L104 90H176L196 898Z", 60, 200, 90, 898, 44, 64, 0.6), p.solid("M80 150L640 112L644 146L86 190Z", ["#4a4056", "#19131f"], { cool: [0, 4], coolA: 0.7, hot }), p.solid("M160 380L420 138L446 140L170 420Z", ["#3a3246", "#16111d"], { cool: [2, 4], coolA: 0.5, hot }),
    `<circle cx="560" cy="164" r="28" fill="#2a2434" stroke="${N.rim}" stroke-opacity=".5" stroke-width="3"/><circle cx="560" cy="164" r="8" fill="${N.deep}"/>`);
  const strand = (x: number, y0: number, y1: number) => { let marks = ""; for (let y = y0; y < y1; y += 13) marks += `M${x - 7} ${y + 8}L${x + 7} ${y}`; return `<path d="M${x} ${y0}V${y1}" stroke="#8d7a5e" stroke-width="14"/><path d="${marks}" stroke="#40342f" stroke-width="3"/><path d="M${x - 6} ${y0}V${y1}" stroke="${N.rim}" stroke-opacity=".5" stroke-width="2"/>`; };
  p.add(strand(560, 176, 640), `<g opacity=".4">${strand(560, 640, 700)}</g>`, `<path d="M540 500q20 16 40 0v26q-20 16 -40 0ZM540 560q20 16 40 0v26q-20 16 -40 0Z" fill="#a03f45"/>`, p.solid("M588 190Q616 260 604 330L598 330Q604 260 582 196Z", ["#8d7a5e", "#40342f"]));
  let rings = "";
  for (const [rx, a] of [[34, 0.9], [74, 0.6], [130, 0.4], [204, 0.22]] as const) rings += `<ellipse cx="560" cy="642" rx="${rx}" ry="${rx * 0.2}" stroke="${N.rim}" stroke-opacity="${a}" stroke-width="2.500" fill="none"/>`;
  p.add(rings, p.sparks(566, 690, 80, 60, 16, "#d6fbf6"), p.rock(120, 740, 280, 120, { hot }), p.pip(250, 654, 140, { stance: "reaches", look: [58, 0] }));
  return p.svg();
}
