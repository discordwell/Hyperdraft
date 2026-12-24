// The cases built on the first plan's bands and shapes (encounter v2): the lints that hold a case to a band of incoming
// damage, a last wave on turn 4 or 5, and a person who always grows read these. The fights of
// docs/yard/four-dollars/fights.md have their own numbers and their own shapes, each measured against the health its page
// says it costs, so they are left out: an act's new fights are added here once, as a list.

import type { Content } from "@yard/core";
import { fights as act1 } from "../src/act1/fights/index.ts";
import { fightsPack } from "../src/act2/fights/index.ts";
import { fightsPack as act3 } from "../src/act3/fights/index.ts";

const NEW = [{ cases: act1.map((f) => f.case), enemies: act1.flatMap((f) => f.enemies) }, fightsPack, act3];
/** Old cases that came over: everybody there as you walk in, or one more as each step fills. */
const CAME_OVER = [
  "wine_cellar", "ashworth_study", "chalk_on_the_water_tower", "the_gray_homburg", "a_clean_pair_of_hands", "night_court",
  "shell_game_act1", "rats_in_the_coal_cellar_act1", "a_truck_off_pier_nine_act1", "the_paddy_wagon_act1", "coffee_in_the_jungle_act1", "dips_on_the_trolley_act1",
  "the_man_in_the_rain", "stop_press", "the_last_car_up_the_hill_act3",
  "the_policy_writer_act2", "the_bag_man_act2", "coffee_on_the_picket_line_act2", "the_steward_in_the_footing", "the_hill_account", "last_call_at_the_gilded_bell",
];
const cases: ReadonlySet<string> = new Set([...CAME_OVER, ...NEW.flatMap((p) => p.cases.map((c) => c.id as string))]);
const enemies: ReadonlySet<string> = new Set(NEW.flatMap((p) => p.enemies.map((e) => e.id)));

const without = <T>(all: Readonly<Record<string, T>>, ids: ReadonlySet<string>): Record<string, T> => Object.fromEntries(Object.entries(all).filter(([id]) => !ids.has(id)));

/** `content` with the first plan's cases and people only. */
export const oldPlan = (content: Content): Content => ({ ...content, cases: without(content.cases, cases), enemies: without(content.enemies, enemies) });
