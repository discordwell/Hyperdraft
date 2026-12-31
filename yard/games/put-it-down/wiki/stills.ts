// The wiki's pictures: small copies of the game's own paintings (../art), `pics/<name>.webp` beside the entries, one for each picture the
// wiki shows and for no other. The build makes them; nobody draws one by hand, and none is kept in the repository.

import { existsSync, readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join } from "node:path";
import { picturesCache, pool, run, sentCopy } from "../../../packages/shell/node/pictures.ts";
import type { SentTable } from "../../../packages/shell/src/art/sent.ts";
import type { Entries } from "../../../packages/wiki/src/entries.ts";
import { paintingOf } from "./paintings.ts";

const ART = join(import.meta.dirname, "../art"), SHELL = join(import.meta.dirname, "../../../packages/shell");
/** How wide each kind is sent: twice as wide as the wiki draws it, but for a landing, which lies dark behind what stands on it. */
const SENT: SentTable = { "card.": { across: 400 }, "relic.": { across: 200 }, "foe.": { across: 360 }, "mover.": { across: 200 }, "lift.": { across: 260 }, "how.": { across: 720 }, "stop.": { across: 720 }, "map.": { across: 300 }, "bg.": { across: 960 } };

/** Every picture the wiki shows, by the painting it is. */
export function shownIn(e: Entries): readonly string[] {
  const steps = [...(e.how?.turn ?? []), ...(e.how?.hard ?? []), ...(e.how?.run ?? [])];
  const pics = [
    ...e.cards.map((c) => `c:${c.id}`), ...e.foes.map((f) => `e:${f.id}`), ...e.relics.map((r) => `r:${r.id}`),
    ...[...Object.values(e.sections), ...e.events, ...e.eventKinds, ...e.stops, ...e.pages, ...e.mistakes].map((x) => x.pic), e.say.helper?.pic, ...(e.say.acts ?? []).map((a) => a.ground), ...steps.flatMap((s) => [s.scene, ...(s.shows ?? [])]),
  ];
  return [...new Set(pics.flatMap((p) => (p === undefined ? [] : (paintingOf(p) ?? []))))].sort();
}

/** The still of each painting, as it is written. A machine with no ffmpeg sends the paintings as they are. */
export async function stills(names: readonly string[]): Promise<ReadonlyMap<string, Uint8Array>> {
  const lost = names.filter((name) => !existsSync(join(ART, `${name}.webp`)));
  if (lost.length > 0) throw new Error(`the wiki shows what is not painted: ${lost.join(", ")} (games/put-it-down/art)`);
  const able = await run("ffmpeg", ["-hide_banner", "-encoders"]).then((out) => out.toString("utf8").includes("libwebp"), () => false), slot = pool(availableParallelism()), cache = picturesCache(SHELL);
  return new Map(await Promise.all(names.map(async (name) => ((painting) => slot(async () => [name, readFileSync(able ? await sentCopy(painting, SENT, cache) : painting)] as const))(join(ART, `${name}.webp`)))));
}
