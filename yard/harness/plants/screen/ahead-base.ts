// A run page of the lead board as the shell's walker would read it (ask delve T7-map-gate-zero): the contract's map page
// with its map taken away, two leads to follow, and the board's view of the act ahead declared (core `AheadView`),
// whose fights it draws by name in a strip of its own, or not, as a plant says.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import { GRID_NAMES } from "../../checks/screen/facts.ts";
import type { AheadFacts } from "../../checks/screen/map-shows-ahead.check.ts";
import type { BaseFrame, Mutable } from "./base.ts";
import { baseFrameV2 } from "./base.ts";

type Page = Mutable<FrameFactsV2>;

export const AHEAD: AheadFacts = { day: 3, lastDay: 6, days: [{ day: 5, kind: "midpoint", name: "Scaffold midpoint" }, { day: 6, kind: "boss", name: "Scaffold Last" }] };

/** The lead board's run page: two leads to follow, `ahead` declared unless `declared` is false, and its fights drawn by name if `drawn`. */
export function aheadFrame(id: string, opts: { readonly declared: boolean; readonly drawn: boolean }): BaseFrame<FrameFactsV2> {
  const f = baseFrameV2("map") as Mutable<BaseFrame<FrameFactsV2>>;
  f.id = id;
  for (const size of GRID_NAMES) {
    const page = f.pages[size] as Page;
    const { map: _map, ...game } = page.game!;
    page.game = (opts.declared ? { ...game, ahead: AHEAD } : game) as Page["game"];
    page.map = { stops: [], paths: [] };
    (page as unknown as { legal: string[] }).legal = ["follow:scaffold_street", "follow:scaffold_elite"];
    const run = (text: string, i: number) => ({ text, tokens: text.split(" "), kind: "screen", block: null, clock: false, regions: ["app"], box: { x: 40, y: 40 + 24 * i, w: 240, h: 18 }, clip: "none" as const, over: null, font: 16, colour: "rgb(232, 238, 242)", contrast: 14 });
    if (opts.drawn) page.text = [...page.text, ...AHEAD.days.map((d, i) => run(`Day ${d.day}: ${d.name}`, i))] as Page["text"];
  }
  return f as BaseFrame<FrameFactsV2>;
}
