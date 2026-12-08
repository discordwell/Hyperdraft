// An engine event with no cue (DESIGN 7.6: "every event has a cue"): the audio table the check reads, the game's own
// unless the context hands one in, with the first event it plays a sound for taken out, as a table written before the
// engine added that event reads. `audio.report` must fail and name the event.

import type { Ctx, Plant } from "../../checks/types.ts";

const plant: Plant = {
  id: "audio.silent-event",
  rows: ["L47"],
  what: "one engine event's cue is taken out of the game's audio table; the report names it as an event with no cue",
  make: async (game, ctx) => {
    const { loadAudio } = await import("../../../tools/audio/report.ts");
    const { readManifest } = await import("../../../packages/core/node/manifest.ts");
    const given = (ctx as Ctx & { readonly audio?: Awaited<ReturnType<typeof loadAudio>> }).audio;
    const t = given ?? (await loadAudio(readManifest(ctx.gameId)));
    if (t === null || t === undefined) throw new Error(`audio.silent-event: ${ctx.gameId} has no audio table to plant in`);
    const dropped = Object.keys(t.cues).filter((k) => t.cues[k] !== "silent").sort()[0];
    if (dropped === undefined) throw new Error(`audio.silent-event: ${ctx.gameId}'s audio table plays no sound`);
    const cues = Object.fromEntries(Object.entries(t.cues).filter(([k]) => k !== dropped));
    return { game, ctx: { ...ctx, audio: { ...t, cues } } as Ctx };
  },
};

export default plant;
