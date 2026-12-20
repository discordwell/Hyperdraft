import { makeTitle } from "../../../../packages/shell/src/cinema/scene.tsx";
import { makeStage } from "../../../../packages/shell/src/cinema/stage.tsx";
import { DIRECTOR, SMUDGE, makeCast, makeFallen, makeSmudge } from "./cast.ts";
import { makeWorld } from "./world.ts";

// The fallen (LN203 to LN208, `fallen/<role>`) are laid on the floor by `makeFallen`, and SCP-3125 (`SMUDGE`, G2) is
// built by `makeSmudge`; every other figure is Codex's cast at beast-v0.5 (LN367). The Director (`DIRECTOR`, G2) stands on
// the Hall Monitor's rig, tall and long-coated, until the 3D redo builds her (client/art.tsx `ROLE_ART`).
const CAST_AS: Readonly<Record<string, string>> = { [DIRECTOR]: "enemy/beast_monitor" };
export const cast = (key: string) => (key.startsWith("fallen/") ? makeFallen(key) : key === SMUDGE ? makeSmudge(key) : makeCast(CAST_AS[key] ?? key));

const show = {
  makeWorld, makeCast: cast, rim: 0x84ffff, key: 0xffdcc8, accent: 0xff526c,
  titleHeight: 2.75, titleX: .42, titleY: -.18, turn: -.32, float: 0,
};

export const Broadcast = makeTitle(show);
export const Theatre = makeStage(show);
