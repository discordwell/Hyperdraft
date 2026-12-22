import type { ArtTable, StageTable } from "../../../packages/shell/src/game.ts";
import { WaterStage } from "./board/stage.tsx";
import { drawing } from "./flat.tsx";
import { ART } from "./shape.tsx";

export { figureOf } from "../skin/roster.ts";

export const art: ArtTable = {
  hero: ART.hero,
  picture: () => null,
  figure: () => null,
  standIn: drawing,
};

export const stage: StageTable = {
  renderer: WaterStage,
  drawsFlat: true,
  poses: () => ["idle", "attack", "hit"],
  looks: () => ({ hit: "flash", defeat: "fade" }),
  backdrop: key => ({ drawn: drawing(key) }),
  pool: "glow",
};
