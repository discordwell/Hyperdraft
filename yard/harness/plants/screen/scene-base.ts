// What the scene gate's plants start from: the base fight page (facts version 2) on the step that comes to a row of the
// map where the run plays a scene (core content `MapRules.scenes`), its facts stating the scene (page.ts
// `GamePageFacts.scenes`), drawn as the client template draws it or not at all.

import type { Game } from "../../../packages/core/src/index.ts";
import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import type { BaseFrame, Mutable } from "./base.ts";
import { baseFrameV2 } from "./base.ts";

/** A scene a run plays, as a game states it: its id and its lines. */
export const SCENE = { id: "plant_call", lines: ["Everybody back in."] } as const;

/**
 * The base fight page on a step that plays `SCENE`. `drawn`: its panel over the page, its line in the scene's window, as
 * the client template's `ScenePanel` draws it; else the fight page alone, the scene stated and drawn nowhere.
 */
export function sceneFrame(id: string, drawn: boolean): BaseFrame<FrameFactsV2> {
  const f = baseFrameV2("fight");
  for (const p of Object.values(f.pages) as Mutable<FrameFactsV2>[]) {
    p.frame = { ...p.frame, id };
    p.game = { ...(p.game ?? { budget: null, reach: [], truth: {} }), scenes: [{ id: SCENE.id, lines: [...SCENE.lines] }] };
    if (!drawn) continue;
    p.page = { ...p.page, over: `${SCENE_OVER}:1` };
    const like = p.text[0]!;
    p.text = [...p.text, { ...like, text: SCENE.lines[0], tokens: SCENE.lines[0].split(" "), kind: "story", regions: ["captions", "scene", "scene-over", "app"], clip: "none" }] as Mutable<FrameFactsV2>["text"];
  }
  return { ...f, id, hash: `${f.hash}-${id}` };
}

/** The game as one whose content declares a scene by row of its map (core content `MapRules.scenes`). */
export function withScenes(game: Game): Game {
  const content = (game as Partial<Game>).content ?? ({} as Game["content"]);
  const map = content.map ?? ({ kinds: {}, last: { word: "Last fight" }, rows: 3, width: [2, 3] } as unknown as NonNullable<Game["content"]["map"]>);
  const scene = { id: SCENE.id, act: 1, row: 0, panels: [[{ when: [], panel: `scene/${SCENE.id}`, says: { who: { by: "augie" }, says: SCENE.lines[0] } }]] };
  return { ...game, content: { ...content, map: { ...map, scenes: [scene] } as unknown as NonNullable<Game["content"]["map"]> } };
}
