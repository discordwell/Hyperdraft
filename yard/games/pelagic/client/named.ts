// The page of what the shell explains by its title alone, with no page of its own (packages/shell/src/game.ts
// `WikiParts.thingPage`): a stop of the map or its kind in the key, and Maren's health. By it they are lit where the wiki
// opens over them, and a press on their words leads there. The boss at the map's foot has none: his page waits until he is met.

import { KINDS } from "../content/map.ts";
import { STOP } from "../content/keys.ts";
import { STOP_TERM } from "../content/term-ids.ts";
import { THING } from "./shape.tsx";

const STOPS: Readonly<Record<string, string>> = Object.fromEntries(Object.values(STOP).map((id) => [KINDS[id].word, THING.term(STOP_TERM[id])]));

/** `title`: "Fight: 15 catch and a card", "Shop", "Health 60 of 80", and "Maren" on her plate in a fight. */
export const pageNamed = (title: string): string | null => (/^(Maren$|Health \d)/.test(title) ? THING.rule("health") : (STOPS[title.split(":")[0]!] ?? null));
