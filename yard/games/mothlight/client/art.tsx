import { poses, sheet } from "./sprites.ts";
import { Crossing } from "./crossing.tsx";
import type { ArtTable, StageTable } from "../../../packages/shell/src/game.ts";
import { hashId, pick, svgUrl } from "../../../packages/shell/src/art/seed.ts";
import { DRAW } from "./skin.tsx";
import { game } from "../content/index.ts";
import { cardArt } from "./card-art.ts";
import { coins, heart } from "./relic-art/found.ts";
import { relicArt } from "./relic-art/index.ts";
import { paintBeacon, paintShore } from "./skin/shore.ts";

const { ink, ground, hero, enemy, paper, boss, light, wall, line } = DRAW;
const svg = (box: string, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
const repeat = (count: number, draw: (index: number) => string) => Array.from({ length: count }, (_, index) => draw(index)).join("");
const pip = sheet("hero", "idle");
const frames = new Map<string, string>();
export function figure(key: string, pose: string) {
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

const names: Readonly<Record<string, { readonly name: string } | undefined>> = game.content.relics;

/** A picture drawn from its key alone: a relic (relic-art/), what a fight pays, a place. */
function drawing(key: string): string {
  const [kind, id = ""] = key.split("/");
  if (kind === "relic") return relicArt(id, names[id]?.name);
  if (key === "found/coins") return coins();
  if (key === "found/heart") return heart();
  return coast(key);
}

const PANEL = { w: 1672, h: 941 } as const;
const PLACES = ["harbour", "choir", "sound"];
/** A page of the story: the coast it happens on (skin/shore.ts), its beacon dark but where one is said to be relit. Null where nothing can be painted. */
function panel(key: string): string | null {
  const act = PLACES.indexOf(key.replace("panel/", "")) + 1;
  if (act === 0 || typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  if (!canvas.getContext?.("2d")) return null;
  paintShore(canvas, act, PANEL.w, PANEL.h, 1);
  if (key === "panel/choir") paintBeacon(canvas, act, PANEL.w, PANEL.h, 1);
  return canvas.toDataURL("image/jpeg", 0.92);
}

const drawnOnce = new Map<string, string>();
function pictureOf(key: string): string {
  const known = key === "title" ? titleSky : (cards.get(key)?.url ?? drawnOnce.get(key));
  if (known !== undefined) return known;
  const url = (key.startsWith("panel/") ? panel(key) : null) ?? svgUrl(drawing(key));
  drawnOnce.set(key, url);
  return url;
}

export const titleSky = svgUrl(coast("title"));
export const art: ArtTable = {
  picture: pictureOf,
  figure,
  standIn: key => () => cards.get(key)?.drawing ?? drawing(key),
};
export const stage: StageTable = {
  renderer: Crossing,
  poses, looks: () => ({ hit: "flash", defeat: "fade" }), pool: "glow",
  backdrop: key => ({ drawn: size => coast(key).replace("<svg ", `<svg width="${size.w}" height="${size.h}" `) }),
};
