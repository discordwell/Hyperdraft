// The scaffold's pack with one card made a look-alike of another (WHY.md ask 9): Scaffold Heavy exhausts, so it opens
// with Scaffold Strike's words, "Deal # damage.", and wears its glyph, and is gone for the fight once played where the
// Strike comes back. The plant `page.look-alike-pack` draws it through the client template.

import type { ActionCardDef, CardDef, Game } from "../../../core/src/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

const cards: Record<string, CardDef> = { ...(scaffold.content.cards as Readonly<Record<string, CardDef>>) };
const heavy = cards["scaffold_heavy"] as ActionCardDef;
cards["scaffold_heavy"] = { ...heavy, base: { ...heavy.base, keywords: ["exhaust"] }, upgraded: { ...heavy.upgraded, keywords: ["exhaust"] } };

export const game: Game = { ...scaffold, content: { ...scaffold.content, cards: cards as Game["content"]["cards"] } };
