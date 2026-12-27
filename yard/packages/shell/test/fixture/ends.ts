// The fixture at the end of its fights, for the two tests of how a fight ends (fight-ends.test.ts, and on the glass
// gfx/input/fight-ends.spec.ts): its run is won with the blow that wins its last fight, and it has written nothing for that but
// its words. Its states shortly before: engine.ts `nearItsEnd`.

import type { GameClient } from "../../src/game.ts";
import type { TinyShape } from "./engine.ts";
import { FIGHTS, engine } from "./engine.ts";
import { tiny } from "./game.tsx";

export const ends: GameClient<TinyShape> = {
  ...tiny,
  words: { ...tiny.words, over: { won: "All gone home." } },
  engine: {
    ...engine,
    step: (s, key) => {
      const r = engine.step(s, key);
      return r.ok && r.state.page === "reward" && r.state.fights === FIGHTS - 1 ? { ...r, state: { ...r.state, page: "over", result: "won" }, log: [...r.log, { e: "ended", result: "won" }] } : r;
    },
  },
};
export default ends;
