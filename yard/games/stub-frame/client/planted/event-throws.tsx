// The frame fixture whose sound table's event rule throws on an event it was not written for, as the second game's
// `soundOf` threw on the game's own row event (the HV check, 2026-12-12): audio.heard names the rule and the event.
import type { GameAudio, GameClient } from "../../../../packages/shell/src/game.ts";
import { defineGame } from "../../../../packages/shell/src/game.ts";
import type { Shape } from "../../../../harness/scaffold/client/engine.tsx";
import client from "../index.tsx";

const audio = client.audio as GameAudio<Shape>;
const planted: GameClient<Shape> = {
  ...client,
  audio: {
    ...audio,
    event: (e) => {
      if (e.e === "cardMoved") throw new TypeError("Cannot read properties of undefined (reading '0')");
      return audio.event?.(e) ?? null;
    },
  },
};

export default defineGame<Shape>(planted);
