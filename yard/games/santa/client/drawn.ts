// The foes the painter has not come to, drawn in code in the same ink, at their right size and stance: a key of theirs goes with its picture
// (painted.ts), which is always taken first.

import { PICTURES, type Picture } from "./painted.ts";

const INK = "#070b16", LINE = `stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`, THIN = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="none"`;
const p = (d: string, fill: string, line = LINE): string => `<path d="${d}" fill="${fill}" ${line}/>`;
const range = <T>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i));
const picture = (w: number, h: number, body: string): Picture => ({ url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`, w, h, foot: 0.5 });

/** A fireplace as wide as a wall: five iron doors in a row under an oak beam, fire in every chink, the second door open. */
function firewall(): Picture {
  const stone = (x: number, y: number, w: number, h: number, k: number): string => p(`M${x + 4} ${y + 3}L${x + w - 5} ${y}L${x + w} ${y + h - 6}L${x + w - 8} ${y + h}L${x} ${y + h - 3}Z`, ["#5b667d", "#6c7890", "#4c566b"][k % 3]!, `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`);
  const row = (y: number, h: number, xs: readonly number[], k: number): string => xs.slice(1).map((x, i) => stone(xs[i]!, y, x - xs[i]!, h, i * 2 + k)).join("");
  const flame = (x: number, y: number, s: number, fill: string): string => `<path d="M${x - 24 * s} ${y}C${x - 34 * s} ${y - 40 * s} ${x - 8 * s} ${y - 46 * s} ${x - 12 * s} ${y - 92 * s}C${x + 10 * s} ${y - 70 * s} ${x + 6 * s} ${y - 54 * s} ${x + 16 * s} ${y - 62 * s}C${x + 34 * s} ${y - 36 * s} ${x + 30 * s} ${y - 14 * s} ${x + 24 * s} ${y}Z" fill="${fill}"/>`;
  const door = (i: number): string => {
    const x = 78 + i * 101, open = i === 1;
    const fire = `<rect x="${x}" y="212" width="92" height="178" fill="${INK}"/>${flame(x + 46, 390, 1.5, "#24478c")}${flame(x + 50, 390, 1.12, "#a7c1ec")}${flame(x + 44, 390, 0.7, "#eff4fb")}`;
    if (open) return `${fire}${p(`M${x} 212L${x - 40} 236V412L${x} 390Z`, "#2a3348")}<path d="M${x - 28} 262v34M${x - 28} 330v34" ${THIN}/>${p(`M${x} 212H${x + 92}V390H${x}Z`, "none")}`;
    return `${fire}${p(`M${x + 6} 218H${x + 86}V384H${x + 6}Z`, "#333d55", `stroke="${INK}" stroke-width="5"`)}<path d="M${x + 52} 218H${x + 86}V384H${x + 40}Z" fill="#222a3d"/><path d="M${x + 6} 250H${x + 60}M${x + 6} 350H${x + 60}" stroke="${INK}" stroke-width="9"/><path d="M${x + 3} 214H${x + 89}V388H${x + 3}Z" fill="none" stroke="#a7c1ec" stroke-width="3"/><path d="M${x + 24} 284h22v30h-22Z" fill="${INK}"/><path d="M${x + 29} 289h12v20h-12Z" fill="#c0272d"/><circle cx="${x + 72}" cy="300" r="7" fill="#76839a" stroke="${INK}" stroke-width="4"/>`;
  };
  const dog = (x: number, s: number): string => `<g transform="translate(${x} 0) scale(${s} 1)">${p("M0 398H34V452L62 480V496H-20V480L0 452Z", "#222a3d")}${p("M17 398V366", "none")}<circle cx="17" cy="356" r="15" fill="#4c566b" ${LINE}/></g>`;
  const poker = (x: number, s: number): string => `<g transform="translate(${x} 0) scale(${s} 1)"><path d="M0 176L-34 260L-26 470" fill="none" stroke="${INK}" stroke-width="19" stroke-linejoin="round" stroke-linecap="round"/><path d="M0 176L-34 260L-26 470" fill="none" stroke="#76839a" stroke-width="7" stroke-linejoin="round"/>${p("M-26 440L-56 424", "none")}</g>`;
  return picture(660, 500, `${poker(46, 1)}${poker(614, -1)}${p("M40 92L96 20H564L620 92V438H40Z", INK)}
${row(26, 50, [104, 190, 262, 360, 452, 556], 0)}${row(152, 54, [48, 130, 236, 318, 424, 512, 612], 1)}${row(206, 74, [46, 74], 0)}${row(280, 62, [44, 74], 1)}${row(342, 60, [46, 74], 2)}${row(206, 60, [586, 614], 2)}${row(266, 76, [586, 616], 0)}${row(342, 60, [586, 614], 1)}
${range(5, (i) => door(i === 0 ? 4 : i === 1 ? 3 : i === 2 ? 2 : i === 3 ? 0 : 1)).join("")}
${p("M22 88L640 78L648 146L16 154Z", "#7a5236")}<path d="M16 154L648 146L646 128L18 134Z" fill="#4a3024"/><path d="M60 106C160 96 260 112 340 100M400 98C480 92 560 104 620 96M90 122C150 116 200 124 250 119" ${THIN}/>
${p("M34 404H626V438H34Z", "#4c566b")}<path d="M34 424H626V438H34Z" fill="#333d55"/>${dog(92, 1)}${dog(568, -1)}
<path d="M112 60l22 6M300 176l30 4M470 178l24-5M210 46l16 8" ${THIN}/>`);
}

/** A window of nine panes that stands by itself, with long white fingers round its frame and one eye behind the middle pane. */
function captcha(): Picture {
  const X = [74, 176, 278], Y = [96, 206, 316], SKIN = "#c9d3e6", DIM = "#8d9bb8";
  const pane = (i: number): string => {
    const x = X[i % 3]!, y = Y[Math.floor(i / 3)]!;
    const inside = i === 4 ? "" : i % 4 === 0 || i === 6 ? `<path d="M${x} ${y + 100}V${y + 60}C${x + 30} ${y + 30} ${x + 60} ${y + 50} ${x + 92} ${y + 10}V${y + 100}Z" fill="${DIM}"/>` : `<path d="M${x} ${y}H${x + 92}V${y + 70}C${x + 60} ${y + 90} ${x + 30} ${y + 60} ${x} ${y + 84}Z" fill="${i % 2 === 0 ? DIM : SKIN}"/>`;
    return `<rect x="${x}" y="${y}" width="92" height="100" fill="${i % 2 === 0 ? "#24478c" : "#0f1c3b"}"/>${inside}`;
  };
  const finger = (x: number, y: number, turn: number, long: number): string => `<g transform="translate(${x} ${y}) rotate(${turn})">${p(`M-13 6C-16 -${long * 0.4} -12 -${long * 0.8} 0 -${long}C12 -${long * 0.8} 15 -${long * 0.4} 13 6C10 20 -10 20 -13 6Z`, "#eff4fb", `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`)}<path d="M4 2C8 -${long * 0.4} 7 -${long * 0.7} 1 -${long - 6}C11 -${long * 0.75} 13 -${long * 0.4} 11 4Z" fill="#a7c1ec"/><path d="M-8 -${long * 0.38}h12M-7 -${long * 0.46}h10" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>`;
  return picture(444, 500, `${p("M40 72H404V446H40Z", "#36456a")}${range(9, pane).join("")}
<rect x="176" y="206" width="92" height="100" fill="${SKIN}"/><path d="M176 236C200 206 246 206 268 238V206H176Z" fill="${DIM}"/>${p("M180 258C198 226 246 226 264 258C246 288 198 288 180 258Z", "#eff4fb", `stroke="${INK}" stroke-width="5"`)}<circle cx="222" cy="257" r="23" fill="#36599f" stroke="${INK}" stroke-width="5"/><circle cx="222" cy="257" r="10" fill="${INK}"/><circle cx="230" cy="249" r="4.500" fill="#eff4fb"/>
<g fill="none" stroke="${INK}" stroke-width="22"><path d="M171 90V420M273 90V420M68 201H372M68 311H372"/></g><g fill="none" stroke="#5a6f9c" stroke-width="9"><path d="M171 90V420M273 90V420M68 201H372M68 311H372"/></g>
<path d="M57 85H387V433H57Z" fill="none" stroke="${INK}" stroke-width="42"/><path d="M57 85H387V433H57Z" fill="none" stroke="#4b5f8d" stroke-width="28"/><path d="M394 78V440H50" fill="none" stroke="#2c3b60" stroke-width="13"/><path d="M50 140v40M50 300v60M394 190v50M120 78h50M250 440h70" ${THIN}/>
${p("M22 440H422V470H22Z", "#4b5f8d")}<path d="M22 458H422V470H22Z" fill="#2c3b60"/>${p("M66 470H112L104 497H72ZM332 470H378L372 497H340Z", "#2c3b60")}
${p("M20 74C26 48 60 52 78 40C104 24 140 40 168 32C210 18 250 34 286 28C322 22 352 42 380 42C410 44 422 58 424 74C404 84 392 74 380 82C372 98 362 82 344 82C300 76 280 90 262 82C230 74 200 86 170 80C150 78 146 104 138 82C100 76 60 88 20 74Z", "#eff4fb")}<path d="M40 74C120 66 330 70 418 72C404 84 392 74 380 82C372 98 362 82 344 82C300 76 280 90 262 82C230 74 200 86 170 80C150 78 146 104 138 82C100 76 60 88 40 74Z" fill="#a7c1ec"/>
${p("M36 442C60 428 96 436 130 432C170 428 200 440 236 436L230 446H36Z", "#eff4fb", `stroke="${INK}" stroke-width="5"`)}
${[156, 206, 254, 300].map((y, i) => finger(26, y, 84 + i * 5, 62 + (i % 2) * 14)).join("")}${[176, 226, 276, 322].map((y, i) => finger(418, y, -84 - i * 5, 60 + ((i + 1) % 2) * 14)).join("")}`);
}

const DRAWN: Readonly<Record<string, () => Picture>> = { firewall, captcha }, made = new Map<string, Picture>();

/** A foe's or his picture in a pose, painted, or for its rest drawn in code; undefined where there is neither. */
export function posePicture(who: string, pose: string): Picture | undefined {
  const painted = PICTURES[`${who}.${pose}`], draw = DRAWN[who];
  if (painted !== undefined || pose !== "rest" || draw === undefined) return painted;
  return made.get(who) ?? (made.set(who, draw()), made.get(who));
}
