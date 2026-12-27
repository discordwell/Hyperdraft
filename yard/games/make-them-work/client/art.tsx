// Every place a picture will stand, by its key, and the flat shape that stands there until it does. A picture is put in
// FINALS under its file's name, the key with each slash a dot: `"foe.dealer": new URL("<file>", import.meta.url).href`.

import type { ArtTable, Drawn, StageTable } from "../../../packages/shell/src/game.ts";
import { artErrors } from "../../../packages/shell/src/art/resolve.ts";
import { GEAR } from "../content/gear.ts";
import { CARDS } from "../fight/cards.ts";
import { glyphs } from "./glyphs.tsx";
import { INK } from "./skin.tsx";

const FINALS: Readonly<Record<string, string>> = {};

const svg = (w: number, h: number, box: string, body: string, fit = "xMidYMid meet"): string => `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w)}" height="${Math.round(h)}" viewBox="${box}" preserveAspectRatio="${fit}">${body}</svg>`;
/** Tells whoever plays it through what is not drawn yet: `yard playable` says each once. */
const lacks = (what: string): void => void (artErrors.includes(what) || artErrors.push(what));
function empty(key: string): Drawn {
  lacks(`no drawing for "${key}" in client/art.tsx`);
  return (size) => svg(size.w, size.h, "0 0 100 100", `<path d="M8 8H92V92H8Z" fill="none" stroke="${INK.line}" stroke-width="4" stroke-dasharray="10 8"/>`);
}

const GROUNDS: Readonly<Record<string, string>> = { starter: INK.ground, hand: INK.kerb, room: INK.slate, calm: INK.moss };
/** A sign on a plain ground: a card's is the first thing it does. */
const sign = (glyph: string, ground: string): Drawn => (size) => svg(size.w, size.h, "0 0 48 32", `<rect width="48" height="32" fill="${ground}"/><g transform="translate(12 4)" color="${INK.paper}">${glyphs[glyph]!.svg}</g>`, "xMidYMid slice");

const PLACES: Readonly<Record<string, string>> = { head: "M18 60Q18 22 50 22Q82 22 82 60ZM10 60H90V72H10Z", torso: "M32 14H68L92 28L82 52L72 47V88H28V47L18 52L8 28Z", pants: "M26 12H74L80 90H58L50 42L42 90H20Z", feet: "M12 28H36V56L52 66V80H12ZM56 28H80V56L96 66V80H56Z", gloves: "M26 90V48L32 20L38 42L42 14L48 40L54 14L58 42L66 22L68 50L78 42L70 72V90Z" };
/** What he can wear, by its place: the page he is dressed on draws each its own way (figure/index.tsx). */
const piece = (id: string): Drawn => (size) => svg(size.w, size.h, "0 0 100 100", `<path d="${PLACES[GEAR[id]!.slot]}" fill="${INK.paper}" stroke="${INK.dark}" stroke-width="3" stroke-linejoin="round"/>`);

/** Behind a page: a wall and the floor. The first morning is drawn by its page (pages.tsx `FirstMorning`). */
const room: Drawn = (size) => svg(size.w, size.h, "0 0 160 90", `<rect width="160" height="90" fill="${INK.ground}"/><path d="M0 68h160v22H0Z" fill="${INK.house}"/>`, "xMidYMid slice");
/** An elevator between two floors. */
const elevator: Drawn = (size) => svg(size.w, size.h, "0 0 100 100", `<rect width="100" height="100" fill="${INK.kerb}"/><path d="M14 0H86V100H14Z" fill="${INK.land}"/><path d="M50 0V100M14 62H86" stroke="${INK.dark}" stroke-width="3"/><path d="M14 62H86V72H14Z" fill="${INK.dark}"/>`);

export const art: ArtTable = {
  picture: (key) => FINALS[key.replaceAll("/", ".")] ?? null,
  figure: () => null,
  standIn(key) {
    const [kind, id = ""] = key.split("/");
    if (kind === "card" && CARDS[id] !== undefined) return sign({ hand: "hand", room: "room", shrug: "shrug", draw: "draw" }[CARDS[id].does[0]!.v] ?? "hand", GROUNDS[CARDS[id].build] ?? INK.ground);
    if (kind === "relic" && GEAR[id] !== undefined) return piece(id);
    return kind === "stop" ? elevator : kind === "bg" || kind === "panel" ? room : empty(key);
  },
};

/** The page draws its own people, so the shell's stage stands empty. */
export const stage: StageTable = { poses: () => ["idle"], looks: () => ({ hit: "none", defeat: "fade" }), backdrop: () => ({ drawn: room }), pool: null };
