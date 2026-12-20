import type { ArtTable, StageTable } from "../../../packages/shell/src/game.ts";
import { Theatre } from "../skin/theatre.ts";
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
  renderer: Theatre,
  poses: () => ["idle", "attack", "hit"],
  looks: () => ({ hit: "flash", defeat: "fade" }),
  backdrop: key => ({ drawn: drawing(key) }),
  pool: "glow",
};
