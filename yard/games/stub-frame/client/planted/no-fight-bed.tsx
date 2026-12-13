// The frame fixture with no bed under a fight (the plant audio.bed-missing): its sound table as written, but for a fight.
import type { GameAudio, GameClient } from "../../../../packages/shell/src/game.ts";
import { defineGame } from "../../../../packages/shell/src/game.ts";
import type { Shape } from "../../../../harness/scaffold/client/engine.tsx";
import client from "../index.tsx";

const audio = client.audio as GameAudio<Shape>;
const planted: GameClient<Shape> = { ...client, audio: { ...audio, bed: (page, at) => (page === "fight" ? null : audio.bed(page, at)) } };

export default defineGame<Shape>(planted);
