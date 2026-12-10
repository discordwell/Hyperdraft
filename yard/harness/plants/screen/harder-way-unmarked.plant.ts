// A harder way neither marked nor paid on its page (BRIEF 5.24, the owner: "I don't know what the hard fight is"): a
// page between fights drawn on the shell's page contract, offering the game's first act's elite lead beside two plain
// ones, the three alike but for their names, as the second game's run layer drew its cells (a glyph inside, a title
// for words). `screen.harder-way` must fail it. `harderWayFrame(game, true)` is the same page with the harder way
// marked (`data-elite`) and its pay's first word drawn: the check passes that one.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Game, LeadId } from "../../../packages/core/src/index.ts";
import type { BaseFrame, Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";
import { GRID_NAMES } from "../../checks/screen/facts.ts";

type Control = FrameFactsV2["controls"][number];

/** The first act's elite lead and two plain ones, by id. */
function leadsOf(game: Game): { readonly elite: LeadId; readonly plain: readonly LeadId[] } {
  const act = game.content.acts[0];
  const plain = [act.midpoint, ...act.pool, ...act.street].filter((l, i, xs) => xs.indexOf(l) === i && game.content.leads[l]?.kind !== "elite").slice(0, 2);
  return { elite: act.elites[0], plain };
}

export async function harderWayFrame(game: Game, shown: boolean): Promise<BaseFrame<FrameFactsV2>> {
  const { fightPays, payWords } = await import("../../../packages/sim/src/index.ts");
  const f = baseFrameV2("between") as Mutable<BaseFrame<FrameFactsV2>>;
  const { elite, plain } = leadsOf(game);
  const caseOf = (l: LeadId) => {
    const t = game.content.leads[l]!.target;
    return t.kind === "case" ? t.case : t.routes[0].case;
  };
  const pay = fightPays(game).find((p) => p.case === caseOf(elite));
  const word = pay === undefined ? "" : (payWords(game, pay.pay)[0] ?? "");
  f.id = `plant/harder-way-${shown ? "shown" : "unmarked"}`;
  for (const size of GRID_NAMES) {
    const page = f.pages[size] as Mutable<FrameFactsV2>;
    const like = page.controls[0]! as Control;
    const way = (l: LeadId, i: number, harder: boolean): Control => {
      const title = game.content.leads[l]!.title;
      const attrs: Record<string, string> = { tip: title, "action-key": `follow:${l}`, "action-name": title, control: `cell-${i}`, "move-on": "dig" };
      if (harder && shown) attrs["elite"] = "true";
      return { ...like, i: page.controls.length + i, id: `move-on:dig${i === 0 ? "" : `~${i + 1}`}`, text: harder && shown ? word : "", aria: title, attrs, box: { ...like.box, x: like.box.x + 120 * i } };
    };
    const ways = [way(plain[0]!, 0, false), way(elite, 1, true), ...(plain[1] === undefined ? [] : [way(plain[1], 2, false)])];
    page.controls = [...page.controls, ...ways] as Mutable<FrameFactsV2>["controls"];
    page.page.kind = "run";
    const held = page as unknown as { legal: string[] };
    held.legal = [...ways.map((w) => w.attrs["action-key"]!), ...(held.legal ?? [])];
  }
  return f as BaseFrame<FrameFactsV2>;
}

const plant: Plant = {
  id: "screen.harder-way-unmarked",
  rows: ["B5.24-harder-shown"],
  what: "a page between fights offering the elite beside two plain fights, the three alike but for their names: no mark, no pay drawn",
  async make(game, ctx) {
    // The screen group's tests hand a plant no game (screen/test/ctx.ts NO_GAME): the check reads the content, so it is
    // given the context's game.
    const g = (game as Partial<Game>).content === undefined ? await (await import("../../cmd/check.ts")).loadGame(ctx.gameId) : game;
    return { game: g, ctx: plantRoot(ctx, plant.id, [await harderWayFrame(g, false)]) };
  },
};

export default plant;
