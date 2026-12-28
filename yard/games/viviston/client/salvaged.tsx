// What a wreck field has that is no part, as its page and the page of a kept run show it.

import type { SALVAGE } from "../content/salvage.ts";
import { painted } from "./art.ts";

/** What a wreck field has that is no part: its pictures (`art/wreck-things.js`), or containers as they are. */
const THINGS: Readonly<Record<keyof typeof SALVAGE, readonly string[]>> = { crate: ["box/1"], stack: ["box/2", "box/5", "box/3", "box/4"], larder: ["deed/larder"], keel: ["deed/keel"], logbook: ["deed/logbook"], surgery: ["deed/room"], tank: ["deed/tank"], beacon: ["deed/beacon"] };
export const Thing = ({ id }: { readonly id: string }) => { const of = THINGS[id as keyof typeof SALVAGE]; return <span className="hf-find" data-n={of.length} data-of={id}>{of.map((it) => <img key={it} src={painted(it) ?? undefined} alt="" draggable={false} />)}</span>; };
