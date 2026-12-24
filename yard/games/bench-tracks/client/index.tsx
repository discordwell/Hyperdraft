/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// The site build's music fixture (games/bench-tracks): the stub (the client template on the scaffold's pack,
// harness/scaffold/client) as it is, with the tracks its audio/ folder builds, taken by their files as every game's are.

import { defineGame } from "../../../packages/shell/src/game.ts";
import type { AudioBed, GameClient } from "../../../packages/shell/src/game.ts";
import stub from "../../../harness/scaffold/client/index.tsx";
import type { Shape } from "../../../harness/scaffold/client/engine.tsx";

const FILES = import.meta.glob<string>("../audio/built/*.{webm,m4a}", { eager: true, query: "?url", import: "default" });
const files = (id: string): string[] => ["webm", "m4a"].flatMap((x) => FILES[`../audio/built/${id}.${x}`] ?? []);
const beds: Readonly<Record<string, AudioBed>> = Object.fromEntries(["day", "night"].filter((id) => files(id).length > 0).map((id) => [id, { files: files(id) }]));

const client: GameClient<Shape> = defineGame<Shape>({
  ...stub,
  audio: { sounds: {}, beds, bed: (page) => (page === "fight" ? "night" : "day") },
});

export default client;
