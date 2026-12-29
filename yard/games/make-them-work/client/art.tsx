// Every place a picture will stand, by its key, and the flat shape that stands there until it does. A picture is put in
// FINALS under its file's name, the key with each slash a dot: `"foe.dealer": new URL("<file>", import.meta.url).href`.

import type { ArtTable, Drawn, StageTable } from "../../../packages/shell/src/game.ts";
import { artErrors } from "../../../packages/shell/src/art/resolve.ts";
import { GEAR } from "../content/gear.ts";
import type { Build } from "../fight/cards.ts";
import { ALL } from "../fight/joins.ts";
import { PEOPLE } from "../fight/people.ts";
import { cardPicture, cardStamp, headOf, hung, shownOn } from "./figure/index.tsx";
import { INK } from "./skin.tsx";

const FINALS: Readonly<Record<string, string>> = {};

const svg = (w: number, h: number, box: string, body: string, fit = "xMidYMid meet"): string => `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w)}" height="${Math.round(h)}" viewBox="${box}" preserveAspectRatio="${fit}">${body}</svg>`;
/** Tells whoever plays it through what is not drawn yet: `yard playable` says each once. */
const lacks = (what: string): void => void (artErrors.includes(what) || artErrors.push(what));
function empty(key: string): Drawn {
  lacks(`no drawing for "${key}" in client/art.tsx`);
  return (size) => svg(size.w, size.h, "0 0 100 100", `<path d="M8 8H92V92H8Z" fill="none" stroke="${INK.line}" stroke-width="4" stroke-dasharray="10 8"/>`);
}

/** What a deck can be built around has a ground of its own, so that cards that want each other are known by it. */
const GROUNDS: Readonly<Record<Build, string>> = { starter: INK.ground, chores: INK.kerb, people: INK.slate, night: INK.dusk, steps: "#8a6a24", rivals: INK.plum, emails: INK.moss };

/** What he can wear: on him where there is room for it, and else as it hangs on its hook (figure/index.tsx). */
const piece = (id: string): Drawn => (size) => (Math.min(size.w, size.h) >= 60 ? shownOn(id, size.w, size.h) : hung(id, Math.round(Math.min(size.w, size.h))));

/** A wall and the floor, where the shell asks for a picture of its own. The pages stand before the town (figure/places.ts), and draw the first morning themselves (pages.tsx `FirstMorning`). */
const room: Drawn = (size) => svg(size.w, size.h, "0 0 160 90", `<rect width="160" height="90" fill="${INK.ground}"/><path d="M0 68h160v22H0Z" fill="${INK.house}"/>`, "xMidYMid slice");

export const art: ArtTable = {
  picture: (key) => FINALS[key.replaceAll("/", ".")] ?? null,
  // Whoever is named by the shell has a face there: on the page of a kept run they were empty boxes (2026-12-28).
  figure: (key) => ((id) => (id === undefined || PEOPLE[id] === undefined ? null : `data:image/svg+xml,${encodeURIComponent(headOf(id))}`))(/^enemy\/(.+)$/.exec(key)?.[1]),
  standIn(key) {
    const [kind, id = ""] = key.split("/");
    if (kind === "card" && ALL[id] !== undefined) return (size) => (size.w <= 44 && size.h <= 44 ? cardStamp(id, size.w, GROUNDS[ALL[id]!.build as Build]) : cardPicture(id, size.w, GROUNDS[ALL[id]!.build as Build])) ?? empty(key)(size);
    if (kind === "relic" && GEAR[id] !== undefined) return piece(id);
    if (kind === "enemy" && PEOPLE[id] !== undefined) return () => headOf(id);
    return kind === "panel" ? room : empty(key);
  },
};

/** The page draws its own people, so the shell's stage stands empty. */
export const stage: StageTable = { poses: () => ["idle"], looks: () => ({ hit: "none", defeat: "fade" }), backdrop: () => ({ drawn: room }), pool: null };
