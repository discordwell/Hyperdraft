// Which page a run stands on, as the shell names its pages.
import type { Route } from "../../../packages/shell/src/game.ts";
import type { Observation } from "../rules/observe.ts";

const REWARDS = ["wrecks", "parts", "arm"];
export function routeOf(obs: Observation | null): Route {
  const page = obs?.page;
  if (page === undefined) return { view: "run" };
  if ("ask" in page) return REWARDS.includes(page.ask) ? { view: "reward", part: page.ask } : { view: "service", service: page.ask };
  return page.at === "chart" ? { view: "run" } : page.at === "fight" ? { view: "fight" } : page.at === "end" ? { view: "ending" } : { view: "service", service: page.at };
}
