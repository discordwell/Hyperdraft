// What "Why did I lose?" runs in its workers (packages/lookback; the button: pages/why.tsx): the page's own engine, its
// pack, and the moult's words, which the engine's name for it spells out as a trade.

import { serve } from "../../../packages/lookback/src/worker.ts";
import { game } from "../content/index.ts";
import { engine } from "./engine.tsx";
import { MOULT_KEY } from "./stage/keys.ts";

serve({ engine, game }, { step: (key) => (key === MOULT_KEY ? { do: "moult", did: "moulted", done: "moulted" } : null) });
