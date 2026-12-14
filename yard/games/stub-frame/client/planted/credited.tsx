// The frame fixture crediting the planted bible's line (planted/credit.ts) on its credits page, beside its own.
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import { defineGame } from "../../../../packages/shell/src/game.ts";
import type { Shape } from "../../../../harness/scaffold/client/engine.tsx";
import client from "../index.tsx";
import { CREDITED } from "./credit.ts";

const planted: GameClient<Shape> = { ...client, words: { ...client.words, credits: [...CREDITED, ...(client.words.credits ?? [])] } };

export default defineGame<Shape>(planted);
