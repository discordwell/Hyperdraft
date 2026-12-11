// The frame fixture's page made wrong on purpose (index.tsx `planted`): the client a page check's plant loads.
import { defineGame } from "../../../../packages/shell/src/game.ts";
import type { Shape } from "../../../../harness/scaffold/client/engine.tsx";
import { planted } from "../index.tsx";

export default defineGame<Shape>(planted["own-cost"]);
