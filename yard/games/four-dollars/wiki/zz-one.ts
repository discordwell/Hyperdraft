import { buildExampleState, observe } from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
const st = (id: string, act: number, relics: string[]): any => buildExampleState(noir, { case: id, difficulty: "hard", act, hp: 70, gold: 0, deck: Array.from({ length: 10 }, (_, i) => ({ label: `c${i}`, card: "jab", upgraded: false })), relics, flags: [], shuffles: [], picks: [], enemies: {} } as never);
for (const [id, act] of [["the_wrong_husband", 3], ["the_toll_on_hill_road", 3], ["the_client_wants_to_go", 3], ["walk_tuesday_home", 3], ["five_chairs", 3], ["the_judges_private_bottle", 2], ["the_old_mans_last_box", 2], ["the_women_at_the_gate", 2], ["the_other_detective", 2], ["both_sides_of_the_street", 2]] as const) {
  const s = st(id, act, ["your_picture_in_the_ledger"]); const o: any = observe(noir, s).screen;
  console.log(id, "|", o.enemies.map((e: any) => `${e.name}(${e.enemy}) grit ${JSON.stringify(e.statuses)} traits ${(e.traits ?? []).map((t: any) => t.id)}`).join(" ; "));
  console.log("    raw", s.screen.enc.enemies.map((e: any) => `${e.id ?? e.enemy}:${JSON.stringify(e.statuses)}`).join(" ").slice(0, 300));
}
for (const id of ["five_at_table"]) { const o: any = observe(noir, st(id, 3, ["a_careful_man"])).screen; console.log(id, JSON.stringify(o.beats).slice(0, 700)); }
