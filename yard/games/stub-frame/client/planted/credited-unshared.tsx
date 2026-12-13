// The frame fixture crediting the planted bible's share-alike line (planted/credit.ts) as the bible writes it, with no
// word that what the game makes from it is shared under the same licence: the plant page.share-alike-unsaid.
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import { defineGame } from "../../../../packages/shell/src/game.ts";
import type { Shape } from "../../../../harness/scaffold/client/engine.tsx";
import client from "../index.tsx";
import { UNSHARED } from "./credit.ts";

const planted: GameClient<Shape> = { ...client, words: { ...client.words, credits: [...UNSHARED, ...(client.words.credits ?? [])] } };

export default defineGame<Shape>(planted);
