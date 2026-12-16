// Music the game holds no licence for (L47: "CC0 music"; LN385: a licence the game does not hold never reaches a
// player): the audio table the check reads, the game's own unless the context hands one in, with its first bed's
// licence a non-commercial one. `audio.report` must fail it, and that failure holds the stage.

import type { Ctx, Plant } from "../../checks/types.ts";

const plant: Plant = {
  id: "audio.bed-not-cc0",
  rows: ["L47", "LN385"],
  what: "the first bed of the game's audio table is under a non-commercial licence, not CC0",
  make: async (game, ctx) => {
    const { loadAudio } = await import("../../../tools/audio/report.ts");
    const { readManifest } = await import("../../../packages/core/node/manifest.ts");
    const given = (ctx as Ctx & { readonly audio?: Awaited<ReturnType<typeof loadAudio>> }).audio;
    const t = given ?? (await loadAudio(readManifest(ctx.gameId)));
    if (t === null || t === undefined) throw new Error(`audio.bed-not-cc0: ${ctx.gameId} has no audio table to plant in`);
    const [first, ...rest] = t.beds;
    if (first === undefined) throw new Error(`audio.bed-not-cc0: ${ctx.gameId}'s audio table names no bed`);
    return { game, ctx: { ...ctx, plant: plant.id, audio: { ...t, beds: [{ ...first, licence: "CC BY-NC 4.0" }, ...rest] } } as Ctx };
  },
};

export default plant;
