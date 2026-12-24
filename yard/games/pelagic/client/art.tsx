import type { ArtTable, StageTable } from "../../../packages/shell/src/game.ts";
import { DEEP, WaterStage, drawing } from "./later.tsx";
import { ART } from "./shape.tsx";

export const art: ArtTable = {
  hero: ART.hero,
  part: DEEP,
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
