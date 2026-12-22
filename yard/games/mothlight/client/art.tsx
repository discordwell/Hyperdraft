import { poses, sheet } from "./sprites.ts";
import { Crossing } from "./crossing.tsx";
import type { ArtTable, StageTable } from "../../../packages/shell/src/game.ts";
import { hashId, pick, svgUrl } from "../../../packages/shell/src/art/seed.ts";
import { DRAW } from "./skin.tsx";
import { game } from "../content/index.ts";
import { cardArt } from "./card-art.ts";

const { ink, ground, hero, enemy, paper, boss, light, wall, line } = DRAW;
const svg = (box: string, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
const repeat = (count: number, draw: (index: number) => string) => Array.from({ length: count }, (_, index) => draw(index)).join("");
const pip = sheet("hero", "idle");
const frames = new Map<string, string>();
function figure(key: string, pose: string) {
  const id = key + ":" + pose;
  const cached = frames.get(id);
  if (cached) return cached;
  const frame = sheet(key, pose);
  if (!frame) return null;
  const url = svgUrl(frame);
  frames.set(id, url);
  return url;
}

function coast(key: string) {
  const seed = hashId(key);
  const hue = key.includes("_3_") || key.endsWith("sound") ? boss : key.includes("_2_") || key.endsWith("choir") ? hero : light;
  const stars = repeat(86, index => `<circle cx="${pick(seed, index, 0, 1200)}" cy="${pick(seed, index + 90, 0, 330)}" r="${1 + index % 3}"/>`);
  const waves = repeat(110, index => `<path d="M${pick(seed, index, 0, 1200)} ${pick(seed, index + 120, 400, 680)}h${8 + index % 62}"/>`);
  return svg("0 0 1200 675", `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${ink}"/><stop offset="1" stop-color="${wall}"/></linearGradient></defs>
    <path fill="url(#sky)" d="M0 0H1200V675H0Z"/><g fill="${paper}" opacity=".7">${stars}</g>
    <circle cx="837" cy="235" r="185" fill="${hue}" opacity=".12"/><circle cx="837" cy="235" r="140" fill="${hue}"/>
    <path fill="${wall}" d="M0 280L180 350L330 315L490 381L880 337L1090 254L1200 305V460H0Z"/>
    <path fill="${ground}" d="M0 388H1200V675H0Z"/><g stroke="${line}" stroke-width="3" opacity=".36">${waves}</g>
    <path fill="${ink}" d="M680 417L775 370L829 345L846 194H893L912 345L1010 380L1200 358V429Z M830 191H910L870 158Z"/>
    <path fill="${paper}" d="M849 198H891V222H849Z M864 268H876V291H864Z"/><path fill="${paper}" opacity=".18" d="M869 210L0 79V330Z"/>
    <path fill="${ink}" d="M0 540L142 500L220 522L326 515L410 543L590 529L790 554L990 516L1200 542V675H0Z"/>
    ${key.startsWith("panel") ? `<g transform="translate(250 175) scale(1.6)">${pip}</g>` : ""}`);
}

const cards = new Map(Object.values(game.content.cards).map(card => {
  const drawing = cardArt(card);
  return [`card/${card.id}`, { drawing, url: svgUrl(drawing) }];
}));

function badge(key: string) {
  const seed = hashId(key);
  const hue = [hero, light, boss, line][seed % 4];
  const count = 5 + seed % 9;
  const rays = repeat(count, index => `<path transform="rotate(${index * 360 / count} 100 65)" d="M96 41L100 8L105 41Z"/>`);
  const mark = key.includes("fold") || key.includes("mist") || key.includes("coat") || key.includes("foam") ? "M77 49L100 41L123 49Q123 80 100 91Q77 80 77 49" : "M100 37Q144 89 100 89T100 37";
  return svg("0 0 200 130", `<path fill="${ground}" d="M0 0H200V130H0Z"/><circle cx="100" cy="65" r="49" stroke="${wall}" fill="${ink}"/><g fill="${hue}">${rays}<path d="${mark}" stroke="${paper}" stroke-width="3"/></g><circle cx="100" cy="66" r="9" fill="${ink}"/>`);
}

export const titleSky = svgUrl(coast("title"));
export const art: ArtTable = {
  picture: key => (key === "title" ? titleSky : (cards.get(key)?.url ?? svgUrl(key.startsWith("panel/") ? coast(key) : badge(key)))),
  figure,
  standIn: key => () => cards.get(key)?.drawing ?? badge(key),
};
export const stage: StageTable = {
  renderer: Crossing,
  poses, looks: () => ({ hit: "flash", defeat: "fade" }), pool: "glow",
  backdrop: key => ({ drawn: size => coast(key).replace("<svg ", `<svg width="${size.w}" height="${size.h}" `) }),
};
