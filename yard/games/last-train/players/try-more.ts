// A probe, private: on Hard one more foe in most rooms (LT_TRY: "2" Act 2, "3" Act 3, "23" both), for whole.ts --try.
import type { CaseDef, EnemySlot, Game } from "../../../packages/core/src/index.ts";
import type { FightKey, FoeKey } from "../content/keys.ts";
import { fight, foe } from "../content/keys.ts";
const one = (k: FoeKey, hp?: number, skip?: number): EnemySlot => ({ enemy: foe(k), cast: null, ownStep: null, ...(hp === undefined ? {} : { hp }), ...(skip === undefined ? {} : { skip }) });
const MORE: Partial<Record<FightKey, readonly EnemySlot[]>> = {
  ...(/2/.test(process.env["LT_TRY"] ?? "") ? {
    a2_gang: [one("gandy_dancer", 40), one("gandy_dancer", 40, 1)], a2_committee: [one("committee_man", 62, 1)], a2_wire: [one("wire_stringer", 66, 1)], a2_repo: [one("bailiff", 54, 1)],
    a2_slag: [one("slag_ladle", 60, 1)], a2_cold: [one("yard_bull", 70)], a2_second: [one("town_model", 60)], a2_sums: [one("bailiff", 60)], a2_table: [one("gandy_dancer", 44), one("gandy_dancer", 44, 1)],
  } : {}),
  ...(/3/.test(process.env["LT_TRY"] ?? "") ? {
    a3_ties: [one("coyote", 140)], a3_coyotes: [one("coyote", 140, 1)], a3_hounds: [one("hound", 116)], a3_herd: [one("night_rider", 142)], a3_mail: [one("gun_car", 108, 1)], a3_saws: [one("sawyer", 102)], a3_veil: [one("her_hook", 70)],
  } : {}),
  ...(/s/.test(process.env["LT_TRY"] ?? "") ? {
    a2_gang: [one("gandy_dancer", 30)], a2_committee: [one("notice_imp", 36)], a2_wire: [one("fence_rider", 28)], a2_repo: [one("rustler", 32)], a2_slag: [one("brand_hand", 30)],
    a2_cold: [one("cow_tipper", 30)], a2_second: [one("rodeo_clown", 24)], a2_sums: [one("notice_imp", 36)], a2_table: [one("gandy_dancer", 30)],
  } : {}),
  ...(/t/.test(process.env["LT_TRY"] ?? "") ? {
    a3_outriders: [one("bronc_rider", 60)], a3_ties: [one("bronc_rider", 60)], a3_coyotes: [one("rustler", 60)], a3_mail: [one("bailiff", 60)], a3_saws: [one("gandy_dancer", 60)], a3_veil: [one("her_hook", 70)],
  } : {}),
};
export function tried(game: Game): Game {
  const more = new Map(Object.entries(MORE).map(([k, v]) => [fight(k as FightKey) as string, v!]));
  const cases = Object.fromEntries(Object.entries(game.content.cases).map(([id, c]) => [id, more.has(id) ? ({ ...(c as CaseDef), enemies: [...(c as CaseDef).enemies, ...more.get(id)!] } as CaseDef) : c]));
  return { ...game, content: { ...game.content, cases: cases as unknown as Game["content"]["cases"] } };
}
