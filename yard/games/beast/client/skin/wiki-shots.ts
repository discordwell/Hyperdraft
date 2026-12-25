/// <reference path="../../../../packages/shell/node_modules/vite/client.d.ts" />
// The cards' pictures taken for the wiki (plain/taken.ts): each as the game draws it for a hand, made smaller. Only the tool
// that takes them loads this (art/wiki-cards.ts), on the page of a page server.

import { ACTS } from "./acts.ts";
import { HIGH, WIDE } from "./paint.ts";
import { markOf } from "./plain/body.ts";
import { shownBy, signOf, type Taken } from "./plain/taken.ts";
import { SHOTS } from "./shots.ts";
import { STAGED } from "./staged.ts";
import { shots } from "./stills.ts";

/** How large one is kept, of what it is drawn at, and how fine: a card's page shows it no larger, and a hundred and thirty of them are a megabyte. */
const KEPT = { scale: 2 / 3, fine: 0.74 } as const;
const BODY = Object.values(import.meta.glob<string>("./figures/beast.glb", { query: "?url", import: "default", eager: true }))[0];

/** Every card that has a picture of its own. */
export const WIKI_CARDS: readonly string[] = [...new Set([...Object.keys(ACTS), ...Object.keys(SHOTS), ...Object.keys(STAGED)].map(shownBy))].sort();

/** The mark of the body they are taken of. */
export const bodyMark = async (): Promise<string> => markOf(new Uint8Array(await (await fetch(BODY!)).arrayBuffer()));

/** Takes these. */
export async function takeCards(keys: readonly string[]): Promise<Taken["cards"]> {
  const out: Record<string, { readonly sign: string; readonly url: string }> = {};
  await Promise.all(keys.map(async (key) => {
    const url = await new Promise<string | null>((then) => {
      const put = (): boolean => { const it = shots.of(key); if (it === "waiting") return false; then(it === "none" ? null : it.url); return true; };
      if (!put()) shots.ask(key, () => void put());
    });
    if (url === null) throw new Error(`no picture came of ${key}`);
    const image = new Image(), sheet = Object.assign(document.createElement("canvas"), { width: WIDE * KEPT.scale, height: HIGH * KEPT.scale });
    image.src = url;
    await image.decode();
    const pen = sheet.getContext("2d")!;
    pen.imageSmoothingQuality = "high";
    pen.drawImage(image, 0, 0, sheet.width, sheet.height);
    out[key] = { sign: signOf(key), url: sheet.toDataURL("image/webp", KEPT.fine) };
  }));
  return out;
}
