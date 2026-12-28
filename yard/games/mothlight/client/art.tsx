import type { CardDef } from "../../../packages/core/src/index.ts";
import { poses, sheet } from "./sprites.ts";
import { PAGE_KINDS } from "../../../packages/shell/src/page.ts";
import { Crossing } from "./sea.tsx";
import type { ArtTable, StageTable } from "../../../packages/shell/src/game.ts";
import { hashId, pick, svgUrl } from "../../../packages/shell/src/art/seed.ts";
import { DRAW } from "./skin.tsx";
import { game } from "../content/index.ts";
import { emblem } from "./emblem.ts";
import { button, heart } from "./relic-art/found.ts";

const { ink, ground, hero, enemy, paper, boss, light, wall, line } = DRAW;
const svg = (box: string, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
const repeat = (count: number, draw: (index: number) => string) => Array.from({ length: count }, (_, index) => draw(index)).join("");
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

/** Where the beacons of the acts behind stand, far off across the water. */
const FAR = [[132, 372, 0.62], [472, 378, 0.42]] as const;
const tower = (x: number, y: number, k: number) => `<g transform="translate(${x} ${y}) scale(${k})"><path fill="${ink}" d="M-13 0L-9 -74H9L13 0Z M-14 -76H14L0 -92Z"/>
  <path fill="url(#beam)" d="M0 -82L620 -150V-16Z M0 -82L-620 -150V-16Z"/><circle cy="-82" r="60" fill="url(#lamp)"/><circle cy="-82" r="8" fill="${paper}"/></g>`;

/**
 * The sea where there is no 3D to draw it (night.ts is the one the game means): moonlit, its beacon dark, the beacons of
 * the acts behind you alight far off, and the moon covered in Act 3.
 */
function coast(key: string) {
  const act = Number(/moth_(\d)_/.exec(key)?.[1] ?? 1), seed = hashId(key);
  const [deep, haze, sheen] = act === 3 ? [ink, boss, line] : act === 2 ? [ink, hero, line] : [ink, wall, paper];
  const stars = repeat(86, index => `<circle cx="${pick(seed, index, 0, 1200)}" cy="${pick(seed, index + 90, 0, 330)}" r="${(1 + index % 3) / 1.6}"/>`);
  const waves = repeat(110, index => `<path d="M${pick(seed, index, 0, 1200)} ${pick(seed, index + 120, 400, 680)}h${8 + index % 62}"/>`);
  const glints = repeat(46, index => { const y = 398 + index * 6, wide = 26 + index * 2.6; return `<path d="M${430 - wide / 2 + pick(seed, index + 300, -26, 26)} ${y}h${wide}"/>`; });
  const eclipse = act === 3 ? `<circle cx="446" cy="176" r="86" fill="${ink}"/>` : "";
  return svg("0 0 1200 675", `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${deep}"/><stop offset=".62" stop-color="${haze}" stop-opacity="${act === 1 ? 0.55 : 0.3}"/></linearGradient>
      <radialGradient id="glow"><stop stop-color="${sheen}" stop-opacity=".5"/><stop offset="1" stop-color="${sheen}" stop-opacity="0"/></radialGradient>
      <radialGradient id="lamp"><stop stop-color="${light}"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient>
      <radialGradient id="beam" gradientUnits="userSpaceOnUse" cx="0" cy="-82" r="540"><stop stop-color="${light}" stop-opacity=".6"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient></defs>
    <path fill="${ink}" d="M0 0H1200V675H0Z"/><path fill="url(#sky)" d="M0 0H1200V400H0Z"/><g fill="${paper}" opacity=".6">${stars}</g>
    <circle cx="430" cy="190" r="230" fill="url(#glow)"/><circle cx="430" cy="190" r="84" fill="${paper}" opacity=".9"/>${eclipse}
    <path fill="${ink}" opacity=".62" d="M0 330L180 350L330 335L490 366L880 352L1090 318L1200 335V460H0Z"/>
    ${FAR.map(([x, y, k], index) => (index < act - 1 ? tower(x, y, k) : "")).join("")}
    <path fill="${ink}" d="M0 388H1200V675H0Z"/><path fill="${ground}" opacity=".6" d="M0 388H1200V675H0Z"/><g stroke="${line}" stroke-width="2" opacity=".28">${waves}</g>
    <g stroke="${sheen}" stroke-width="3" stroke-linecap="round" opacity="${act === 3 ? 0.14 : 0.42}">${glints}</g>
    <path fill="${ink}" d="M440 417L535 384L571 366L586 214H630L645 366L700 388L820 402L760 424Z M574 212H642L608 178Z"/>
    <path fill="${wall}" d="M590 220H626V240H590Z" opacity=".5"/>
    <path fill="${ink}" opacity=".8" d="M0 596L142 580L220 592L326 588L410 600L590 592L790 606L990 588L1200 598V675H0Z"/>`);
}

const cards: Readonly<Record<string, CardDef | undefined>> = game.content.cards;

/** A picture drawn from its key alone: a card nobody has painted yet (emblem.ts), what a fight pays, a place. */
function drawing(key: string): string {
  const [kind, id = ""] = key.split("/"), card = kind === "card" ? cards[id] : undefined;
  if (card !== undefined) return emblem(card);
  if (key === "found/button") return button();
  if (key === "found/heart") return heart();
  return coast(key);
}

/** The pictures a run opens on, by name (skin/stills.ts draws them). */
const STILLS = Object.fromEntries(Object.entries(import.meta.glob<string>("./pictures/*.webp", { eager: true, query: "?url", import: "default" })).map(([path, url]) => [`panel/${path.slice(path.lastIndexOf("/") + 1, -5)}`, url]));

/** The photograph of a place (skin/stills.ts), or undefined where there is none: of one in the dark water, of an act's trading boat, or of its cove, whose things lie further apart on a phone. */
export const photoOf = (place: string, act = 0): string | undefined =>
  STILLS[`panel/dark-${place}`] ?? (globalThis.innerWidth > 2 * globalThis.innerHeight ? STILLS[`panel/${place}-${act}-wide`] : undefined) ?? STILLS[`panel/${place}-${act}`];

/** The cards that are painted, by the art key of each: pictures/card/<key>.webp. Such a file is all it takes, here and in the wiki; the picture of a new card is an emblem read off what it does until it has one. */
const PAINTED = Object.fromEntries(Object.entries(import.meta.glob<string>("./pictures/card/*.webp", { eager: true, query: "?url", import: "default" })).map(([path, url]) => [`card/moth_${path.slice(path.lastIndexOf("/") + 1, -5)}`, url]));

/** The lanterns and the finds, each its body on the sea seen alone (skin/portraits.ts): pictures/find/<id>.webp. */
const FOUND = Object.fromEntries(Object.entries(import.meta.glob<string>("./pictures/find/*.webp", { eager: true, query: "?url", import: "default" })).map(([path, url]) => [`relic/moth_${path.slice(path.lastIndexOf("/") + 1, -5)}`, url]));

/** The steps of How to play that are painted (../wiki/entries.ts `HOW`): pictures/how/<key>.webp. */
const STEPS = Object.fromEntries(Object.entries(import.meta.glob<string>("./pictures/how/*.webp", { eager: true, query: "?url", import: "default" })).map(([path, url]) => [`how/${path.slice(path.lastIndexOf("/") + 1, -5)}`, url]));

/** Cards that only a saved run still holds (content/cards.ts `GONE`), each with the painting of a card that shows the same. */
const LENT: Readonly<Record<string, string>> = { "card/moth_cover": "card/moth_cupped", "card/moth_low": "card/moth_drift", "card/moth_flare": "card/moth_comet", "card/moth_swarm": "card/moth_openjar" };

const drawnOnce = new Map<string, string>();
function pictureOf(key: string): string {
  const known = STILLS[key] ?? PAINTED[LENT[key] ?? key] ?? FOUND[key] ?? STEPS[key] ?? drawnOnce.get(key);
  if (known !== undefined) return known;
  const url = svgUrl(drawing(key));
  drawnOnce.set(key, url);
  return url;
}

/** The stage's name for the water between fights. */
export const BETWEEN = "between";
export const art: ArtTable = {
  picture: pictureOf,
  figure,
  standIn: key => () => drawing(key),
};
export const stage: StageTable = {
  renderer: Crossing,
  pages: PAGE_KINDS,
  poses, looks: () => ({ hit: "flash", defeat: "fade" }), pool: "glow",
  // Between fights the page has its own picture until the sea is here (pages/title.tsx, shore.tsx).
  backdrop: key => ({ drawn: size => (key === BETWEEN ? svg("0 0 16 9", `<path fill="${ink}" d="M0 0H16V9H0Z"/>`) : coast(key)).replace("<svg ", `<svg width="${size.w}" height="${size.h}" `) }),
};
