// What the words of a game's cards and relics are read as (src/speaks.ts), and which of its cards each goes with. The number
// on an offer is as true as this, so it is read through once after a game's words or its `kinds` and `goes` have changed.
//
//   node packages/wiki/bin/speaks.ts --game <id> [--of cards|relics] [--most 7]

import type { CardDef, Game, RelicDef } from "@yard/core";
import { cardTextAt, relicText, withVoice } from "@yard/core";
import { gameArg, readManifest } from "../../core/node/manifest.ts";
import { termsOf } from "../src/game-terms.ts";
import { loadTermsFile } from "../src/load-terms.ts";
import { textCtx } from "../src/model.ts";
import { compileTerms } from "../src/registry.ts";
import type { Piece, Word } from "../src/speaks.ts";
import { goTogether, saidIn } from "../src/speaks.ts";
import { packGame } from "./ask.ts";

const argv = process.argv.slice(2), arg = (name: string): string | undefined => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
const m = readManifest(gameArg(argv)), game = (await packGame(m)) as unknown as Game;
const terms = compileTerms(termsOf(game, (await loadTermsFile(m))?.terms ?? { game: m.id, terms: [] }), m.title);
const ctx = withVoice(textCtx(game), "you"), most = Number(arg("--most") ?? 7), of = arg("--of");

const costOf = (d: CardDef): number | null => ("base" in d ? d.base.cost : null);
const cards: readonly Piece[] = (Object.values(game.content.cards) as readonly CardDef[]).map((d) => ({ name: d.name, card: d.id, text: cardTextAt(ctx, d, 0), type: d.type, cost: costOf(d) }));
const relics: readonly Piece[] = (Object.values(game.content.relics) as readonly RelicDef[]).map((r) => ({ name: r.name, text: relicText(ctx, r) }));
const words = (what: string, all: readonly Word[]): string[] => (all.length === 0 ? [] : [`${what} ${all.map((w) => (w.on === null ? w.term : `${w.term} (${w.on})`)).join(", ")}`]);

for (const piece of [...(of === "cards" ? [] : relics), ...(of === "relics" ? [] : cards)]) {
  const { kinds, asks, brings } = saidIn(terms, piece.text), its = cards.filter((c) => c !== piece && goTogether(terms, piece, c)).map((c) => c.name);
  const read = [...(kinds.length === 0 ? [] : [`names ${kinds.length} kind${kinds.length > 1 ? "s" : ""} of card`]), ...words("asks for", asks), ...words("brings", brings)];
  console.log(`${piece.name}: ${piece.text.replaceAll("\n", " / ")}\n    ${read.length === 0 ? "names nothing" : read.join("; ")} -> ${its.length}${its.length === 0 ? "" : `: ${its.slice(0, most).join(", ")}${its.length > most ? ", ..." : ""}`}`);
}
