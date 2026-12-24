// What the page a run ends on stands on, fetched while its last fight is still on (shared/app/fetch-ahead.ts), so that the
// page is whole as it opens.

import type { Game } from "@yard/core";
import { witnessOf } from "@yard/content-noir";
import type { Snapshot } from "../../shared/app/store.ts";
import type { After } from "../../shared/assets/next.ts";
import { body } from "../../shared/assets/next.ts";
import { benchAfter } from "../again.ts";
import { room9Scene, sitsIn } from "../room9-scenes.ts";
import { AUGIE, standsBy } from "./who.ts";

export function afterRun(game: Game, { profile, obs, journal }: Pick<Snapshot, "profile" | "obs" | "journal">): After {
  if (obs === null) return { lost: [], won: [] };
  const { run } = obs;
  const scene = room9Scene({ ...profile, deaths: [...profile.deaths, { act: run.act }] });
  const people = (ids: readonly string[]) => ids.flatMap((id) => standsBy(game.content, id)?.file ?? []).flatMap(body);
  const hard = run.difficulty === "hard";
  const bench = hard ? benchAfter(game, profile, run, journal).witnesses.flatMap((d) => witnessOf(d.tuning)?.face.slice("bust/".length) ?? []) : [];
  return {
    lost: [sitsIn(scene), ...(scene === null ? [] : [`panel/room9.${scene.thing}`]), ...body(AUGIE.down)],
    won: [...(hard ? ["panel/room9"] : []), ...body(AUGIE.glad), ...people(hard ? ["strand", ...bench] : ["dot"])],
  };
}
