import type { CardDef, Op, OpKind, PlayableCardDef } from "../../../../packages/core/src/index.ts";
import { opsIn } from "../../../../packages/core/src/index.ts";
import type { Does } from "../../mechanics/kinds.ts";
import { hashId, pick } from "../../../../packages/shell/src/art/seed.ts";
import { gold, ink, ivory, palettes, plum, rust, shine, soot } from "../skin-sprites.ts";

// What a card shows until somebody draws it a picture of its own: an emblem read off what it does, a little woodcut above
// the waterline.
const shape = (d: string, fill = "url(#silk)") => `<path d="${d}" fill="${fill}"/>`;
const stroke = (d: string, color = ink, width = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
const star = (x: number, y: number, r: number, color = shine) =>
  `<path transform="translate(${x} ${y}) scale(${r / 10})" fill="${color}" d="M0 -12Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12"/>`;
const mirror = (detail: string) => detail + `<g transform="scale(-1 1)">${detail}</g>`;
const repeat = (n: number, draw: (i: number) => string) => Array.from({ length: n }, (_, i) => draw(i)).join("");

const marks = {
  soot: shape("M-20 25C-54 8 -5 -6 -23 -28Q5 -25 -5 -6Q17 -12 11 -29C39 -14 9 -2 24 8Q35 24 9 27Z", soot) + stroke("M-14 11L-5 14M6 14L13 11"),
  habit: mirror(shape("M0 4Q-18 -28 -45 -22Q-43 2 -21 4Q-34 9 -27 23Q-9 25 0 4") +
    shape("M-10 1L-37 -16L-25 -1Z", ink) + stroke("M0 -4Q-3 -20 -13 -23", ivory)) + star(0, 2, 18),
  hourglass: shape("M-20 -26H20Q21 -12 5 0Q22 12 20 26H-20Q-21 12 -5 0Q-22 -12 -20 -26Z") +
    stroke("M-25 -29H25M-25 29H25", gold, 5) + shape("M-14 -17H14L0 -2ZM-15 23L0 11L15 23Z", ink),
  moon: shape("M13 -31A33 33 0 1 0 33 12A26 26 0 0 1 13 -31") + star(13, -6, 15),
  cards: mirror(shape("M-42 -12L-18 -24L1 15L-23 27Z")) + shape("M-17 -29H17V21H-17Z") +
    stroke("M-17 -23V21H17V-23") + star(0, -5, 12, ink),
  hush: shape("M-41 -5Q0 33 41 -5Q0 17 -41 -5") + mirror(stroke("M-24 8L-32 19M-11 13L-14 28", ivory)) + star(0, -14, 12),
  flame: shape("M-4 -34C18 -22 3 -7 18 -4L22 -16C45 26 1 42 -20 22Q-37 8 -20 -13L-17 0Q-3 -9 -4 -34") +
    shape("M1 -5C-3 7 -18 7 -9 23Q1 33 10 20Q14 12 1 -5", ivory),
  waves: repeat(3, i => `<g transform="translate(0 ${14 * i - 10})">${shape("M-35 0Q-19 -19 0 -8Q18 4 34 -9Q22 12 0 0Q-19 -9 -35 0")}</g>`),
  storm: shape("M-20 4A12 12 0 0 1 -19 -20C-14 -37 16 -36 17 -17A11 11 0 0 1 18 4Z") + shape("M0 -7L-15 20H-3L-8 33L15 10H4L10 -7Z", gold) +
    stroke("M-25 11L-30 21M21 12L16 22", ivory, 4),
  bell: shape("M-5 -24V-30H5V-24C29 -17 10 2 32 17H-32C-11 0 -29 -17 -5 -24M-9 21H9Q0 39 -9 21") +
    mirror(stroke("M29 -18Q37 -11 35 -1", ivory)) + star(-7, -10, 7),
  eye: shape("M-41 0Q0 -46 41 0Q0 46 -41 0") + `<circle r="19" fill="${ink}"/>` + star(0, 0, 14),
  drop: shape("M0 -34C-3 -22 -24 -4 -24 8A24 24 0 0 0 24 8C24 -4 3 -22 0 -34") + stroke("M-13 5Q-16 15 -7 18", ivory, 5) + star(7, -1, 7),
  lantern: shape("M-24 -16L-9 -28H9L24 -16ZM-20 -11H20L16 17H-16ZM-17 21H17L23 28H-23Z") +
    mirror(stroke("M9 -10L8 16")) + star(0, 2, 13),
  wing: shape("M-34 20Q-29 -24 41 -28Q36 0 4 1L21 5Q11 21 -13 15L-9 22Z") +
    stroke("M-39 25Q-14 1 25 -17", ink, 4) + star(18, -12, 8),
  shell: shape("M0 31Q-19 27 -31 -18L0 -30L31 -18Q21 23 0 31") +
    stroke("M-20 -12L0 -21L20 -12Q13 11 0 21Q-14 12 -20 -12") + star(0, -3, 11),
  bolts: repeat(3, i => `<g transform="translate(${(i - 1) * 28} ${i === 1 ? -4 : 5})">${shape("M9 -28L-15 3H-3L-10 26L16 -7H4Z")}</g>`),
  beacon: shape("M-22 -13L0 -31L22 -13ZM-13 -10H13V4H-13ZM-14 9H14L20 30H-20Z") +
    mirror(shape("M-12 -5L-86 -19V13L-12 0Z", ivory)) + star(0, -3, 10),
  comet: shape("M-42 27Q-15 10 -2 -18C21 -51 56 1 18 12Q-2 12 -18 24L-11 14Z") + star(14, -7, 15),
  dawn: repeat(8, i => `<path transform="rotate(${45 * i})" d="M-5 -19L0 -35L5 -19Z" fill="${gold}"/>`) +
    `<circle r="17" fill="url(#silk)"/>` + star(0, 0, 13),
};

const colors = {
  sea: palettes[0]!, fire: palettes[1]!, ice: palettes[2]!, dusk: palettes[3]!,
  amber: [ivory, gold, rust, plum],
};

// What the lantern's own rules look like, where a card has nothing else to show for them.
const own: Readonly<Partial<Record<Does, readonly [keyof typeof marks, keyof typeof colors]>>> = {
  catch: ["lantern", "amber"], spend: ["lantern", "amber"], cover: ["lantern", "ice"], putOut: ["lantern", "amber"],
  burn: ["flame", "fire"], burnUpTo: ["flame", "fire"], burnHand: ["flame", "fire"], burnTop: ["flame", "fire"],
  firefly: ["wing", "dusk"], brighter: ["wing", "dusk"], back: ["wing", "dusk"], twice: ["bell", "dusk"],
  drop: ["shell", "ice"], raft: ["shell", "ice"], wave: ["waves", "ice"], decoy: ["lantern", "fire"], sip: ["lantern", "dusk"], debt: ["lantern", "sea"], eat: ["shell", "ice"], eatAll: ["shell", "ice"], misses: ["lantern", "dusk"], dazzles: ["lantern", "dusk"], spring: ["waves", "sea"], calm: ["hush", "sea"],
  bleed: ["drop", "dusk"], bleedAll: ["drop", "dusk"], sting: ["drop", "dusk"], giveAll: ["storm", "dusk"], spread: ["storm", "dusk"],
};

// A scaler takes the color of its resource, so related cards keep the same light.
function colorOf(card: PlayableCardDef, ops: Op[]): keyof typeof colors {
  const scales = ops.flatMap(op => op.op === "damage" ? [op.amount, op.times] : op.op === "block" ? [op.amount] : op.op === "applyStatus" ? [op.stacks] : []);
  const count = scales.flatMap(n => typeof n === "number" ? [] : [n.of])[0];
  const condition = ops.find(op => op.op === "if")?.cond;
  const has = (name: OpKind) => ops.some(op => op.op === name);
  if (count?.count === "block" || (condition?.cond === "compare" && condition.of.count === "block")) return "ice";
  if (count?.count === "differentStatusesOn" || (count?.count === "statusStacks" && count.status === "bleeding")) return "dusk";
  if (count?.count === "playedThisTurn" || has("gainEnergy")) return "sea";
  if (count?.count === "energy") return "amber";
  if (count?.count === "exhausted" || card.base.keywords.includes("exhaust")) return "fire";
  if (has("applyStatus") && !has("block")) return "dusk";
  if (has("block")) return "ice";
  return "amber";
}

function motif(card: CardDef): readonly [keyof typeof marks, keyof typeof colors] {
  if (card.type === "junk") return ["soot", "ice"];
  const ops = opsIn(card.base.effect);
  if (card.type === "habit") for (const trigger of card.base.passives.triggers) ops.push(...opsIn(trigger.effect));
  const mine = ops.map(op => op.op === "mech" ? own[op.ev as Does] : undefined).find(look => look !== undefined);
  if (mine !== undefined) return card.type === "habit" ? ["habit", mine[1]] : mine;
  const has = (name: OpKind) => ops.some(op => op.op === name);
  const hue = colorOf(card, ops);
  if (card.type === "habit") return ["habit", hue];
  if (has("changeIntent")) return ["hush", hue];
  if (has("topdeck")) return ["cards", hue];
  if (has("delay")) return [ops.filter(op => op.op === "damage").length > 1 ? "waves" : "hourglass", hue];
  if (card.base.keywords.includes("pocket")) return ["moon", hue];
  if (has("gainGrit")) return ["lantern", hue];
  const statuses = ops.filter(op => op.op === "applyStatus");
  const status = statuses[0]?.status;
  if (statuses.some(op => op.status !== status)) return ["storm", hue];
  if (status) return [status === "bleeding" ? "drop" : status === "exposed" ? "eye" : "bell", hue];
  if (has("draw")) return ["wing", hue];
  if (has("gainEnergy")) return ["lantern", hue];
  const hit = ops.find(op => op.op === "damage");
  if (!hit) return ["shell", hue];
  if (hit.times !== 1) return ["bolts", hue];
  if (hit.target.sel === "allEnemies") return ["beacon", hue];
  if (hue === "fire") return ["flame", hue];
  return [typeof hit.amount !== "number" && hit.amount.of.count === "energy" ? "dawn" : "comet", hue];
}

export function emblem(card: CardDef): string {
  const [mark, hue] = motif(card);
  const [glint, rim, sea, sky] = colors[hue];
  const seed = hashId(card.id);
  const rays = card.type !== "junk" && card.base.cost === 0 ? mirror(shape("M-30 -3L-95 -41L-32 -24M-44 -6L-86 -14L-33 -14", rim)) : "";
  const streaks = card.type === "attack" ? mirror(shape("M-40 -37L-78 7L-72 4ZM-56 -35L-81 -8L-75 -10Z", glint)) : "";
  const stars = repeat(5, i => star(pick(seed, i, 8, 192), pick(seed, i + 20, 5, 56), i + 2));
  const dust = repeat(17, i => `M${pick(seed, i + 65, 1, 199)} ${pick(seed, i + 88, 1, 65)}h.1`);
  const light = repeat(8, i => `M${pick(seed, i + 40, 67, 112)} ${79 + 3 * i}h${pick(seed, i + 50, 10, 30)}`);
  const slope = pick(seed, 61, 8, 53);
  const halo = card.rarity === "rare" ? mirror(shape("M-28 -12L-95 -29L-76 -11L-55 -7L-77 -5L-61 7L-48 7L-65 12L-28 21Z")) :
    card.rarity === "uncommon" ? mirror(star(-55, 0, 12, rim) + star(-75, 3, 5)) : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <linearGradient id="silk" x2=".3" y2="1"><stop stop-color="${glint}"/><stop offset=".7" stop-color="${rim}"/><stop offset="1" stop-color="${sea}"/></linearGradient>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${ink}"/><stop offset=".46" stop-color="${sky}"/><stop offset=".75" stop-color="${sea}"/><stop offset="1" stop-color="${ink}"/></linearGradient>
    </defs>
    <rect width="200" height="100" fill="url(#sky)"/>${stars}${stroke(dust, ivory, 2)}
    <g transform="translate(100 42)" opacity=".38">${rays}${streaks}</g>
    ${shape(`M0 ${slope}L28 52L46 47L74 76H0ZM200 ${66 - slope}L164 58L155 48L129 76H200Z`, ink)}
    <g transform="translate(100 42)">${halo}<circle r="40" fill="${ink}"/>
    <circle r="37" fill="${ink}" stroke="${rim}" stroke-width="2"/>
    <g stroke="${ink}" stroke-width="3" paint-order="stroke fill">${marks[mark]}</g></g><g opacity=".6">${stroke(light, rim, 2)}</g></svg>`;
  // Its colours are named for this card, so that two emblems can stand in one page.
  return svg.replace(/(id="|url\(#)/g, `$1${card.id}-`);
}
