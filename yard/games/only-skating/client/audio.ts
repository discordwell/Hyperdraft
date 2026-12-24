/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Only Skating's sound: the shell's nine sounds, by its beats, over one track (packages/shell/src/audio/shared.ts;
// audio/track.ts), the golden hand's own, the Last Park's crowd, the Bailiffs' and Wheels' boards (sounds.ts). The track's files are built, not committed: a checkout that has not built them plays no music.

import { sharedAudio } from "../../../packages/shell/src/audio/shared.ts";
import type { GameAudio } from "../../../packages/shell/src/game.ts";
import type { Shape } from "./shape.tsx";
import { BOARD_SOUNDS, CROWD_SOUNDS, DEBT_SOUNDS, HAND_SOUNDS, crowdSound, debtSound, droppedSound, handSound, offeredSound } from "./sounds.ts";

const shared: GameAudio<Shape> = sharedAudio(import.meta.glob<string>("../audio/built/*.{webm,m4a}", { eager: true, query: "?url", import: "default" }));

export const audio: GameAudio<Shape> = {
  ...shared,
  sounds: { ...shared.sounds, ...HAND_SOUNDS, ...CROWD_SOUNDS, ...DEBT_SOUNDS, ...BOARD_SOUNDS },
  event: (e) => handSound(e) ?? crowdSound(e) ?? debtSound(e) ?? shared.event?.(e) ?? null,
  page: droppedSound,
  over: offeredSound,
};
