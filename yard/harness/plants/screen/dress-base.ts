// The page the dress plants are made from: the contract page's fight (base.ts, facts version 2) at 1440 by 900, dressed
// as loudly as `screen.dress` allows (packages/shell/src/game.ts `BarDress`, `Caption`): a face, three dress items, a
// progress line and a line said over the stage clear of the fight's parts. Each plant then takes one step past the
// line; as it is, the page passes.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { CaptionFact, DressFact } from "../../../packages/shell/gfx/facts.ts";
import type { BaseFrame, Mutable } from "./base.ts";
import { baseFrameV2 } from "./base.ts";

export const SIZE = "1440x900";

/** The page a plant changes: its dress and captions as lists it may change. */
export type Page = Omit<Mutable<FrameFactsV2>, "dress" | "captions"> & { dress: Mutable<DressFact>[]; captions: Mutable<CaptionFact>[] };

const item = (x: number, words: string): Mutable<DressFact> => ({ part: "item", box: { x, y: 8, w: 110, h: 20 }, shown: true, words, kinds: ["screen"], pressable: [] });

/** The contract page's fight, dressed: every size keeps its page, the one at `SIZE` carries the dress. */
export function dressedFight(id: string, change: (page: Page) => void = () => {}): BaseFrame<FrameFactsV2> {
  const f = baseFrameV2("fight") as Mutable<BaseFrame<FrameFactsV2>>;
  f.id = id;
  const page = f.pages[SIZE] as unknown as Page;
  page.dress = [
    { part: "face", box: { x: 12, y: 4, w: 28, h: 28 }, shown: true, words: "", kinds: [], pressable: [] },
    item(980, "214 watching"),
    item(1100, "1 liked"),
    item(1200, "12 caged"),
    { part: "progress", box: { x: 0, y: 36, w: 1440, h: 22 }, shown: true, words: "Route", kinds: ["screen"], pressable: [] },
  ];
  page.captions = [{ words: "Dummy No. You were meant to hide.", tokens: 7, box: { x: 560, y: 80, w: 320, h: 30 }, over: [] }];
  change(page);
  return f as BaseFrame<FrameFactsV2>;
}
