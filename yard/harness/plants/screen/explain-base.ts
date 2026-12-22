// What the explanation checks' plants start from (the kit's GRAMMAR.md): a clean explanation read, written beside the
// base's desk facts as the facts step's explanation pass writes it (loops/explain-facts.ts): a fight and a reward of the
// scaffold's pack, the word Block marked wherever it is said, each thing marked with its page, one symbol a meaning, an
// anchor of words with no mark (Shaken); and every walk, three ways, keeping its rules: each word and thing shown, taken
// to its page and back, held, gone into, the words inside each explanation and page marked (Block plain only in its
// own), the anchor with no mark shown by a hover and a tap, and each card offered held for its upgrades drawn as the
// pack's. Every explanation check passes it as it is (the upgrades' with the scaffold's game); a plant changes one thing.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { CardDef } from "../../../packages/core/src/index.ts";
import { cardTextAt } from "../../../packages/core/src/index.ts";
import type { ExplainIndex, MarksFrame, Sentence, UpgradesDrawn, WalkedSpot, Way, WayRead } from "../../../packages/shell/gfx/marks.ts";
import type { GameTerm, GameTerms } from "../../../packages/wiki/src/registry.ts";
import { game as scaffold } from "../../scaffold/content/index.ts";
import type { Ctx, Game } from "../../checks/types.ts";
import type { FactsIndex } from "../../checks/screen/facts.ts";
import { factsSubdir } from "../../checks/screen/facts.ts";
import type { TermsCtx } from "../../checks/wiki/terms-read.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

export const FIGHT = "plant/explain-fight";
export const REWARD = "plant/explain-reward";
/** The card the reward offers: the scaffold's Strike, one upgrade above it. */
export const OFFERED = "scaffold_strike";

/** The scaffold's game: the pack the upgrades are held to. */
export const PACK_GAME = scaffold as unknown as Game;

/** The registry the plants read: Block, as the scaffold says it. */
export const BLOCK: GameTerm = { id: "block", name: "Block", kind: "keyword", short: "Stops damage this turn.", page: ["Block stops damage until your next turn."], rules: [], makes: [], reads: [] };
export const PLANT_TERMS: GameTerms = { game: "stub", terms: [BLOCK], names: ["Scaffold Strike", "Block Party"] };

/** The scaffold's Strike as an offer draws it, and its upgrade as its held explanation draws it. */
export function strikeDrawn(): UpgradesDrawn {
  const def = (scaffold.content.cards as Readonly<Record<string, CardDef>>)[OFFERED] as CardDef & { readonly base: { readonly cost: number }; readonly upgraded: { readonly cost: number } };
  const text = (tier: number) => cardTextAt({ game: scaffold, combat: null }, def, tier);
  return {
    card: { title: def.name, cost: String(def.base.cost), text: text(0), page: `c:${def.id}`, upgraded: false },
    faces: [{ title: def.name, cost: String(def.upgraded.cost), text: text(1), page: `c:${def.id}` }],
    none: false,
  };
}

/** The clean marks of the two frames. */
export function cleanFrames(): Mutable<MarksFrame>[] {
  const spots = [
    { key: "word:t:block", kind: "word" as const, page: "t:block", name: "Block" },
    { key: "thing:r:bell", kind: "thing" as const, page: "r:bell", name: "Bell" },
    { key: "tip:Shaken", kind: "tip" as const, page: null, name: "Shaken" },
  ];
  return [
    {
      frame: FIGHT,
      kind: "fight",
      tags: ["page:fight"],
      marks: {
        version: 1,
        sentences: [
          { text: "Gain 5 Block.", marks: [{ from: 7, to: 12, term: "block" }], within: null, region: "hand" },
          { text: "Block Party", marks: [], within: null, region: "hand" },
          { text: "Block stops damage until your next turn.", marks: [], within: "t:block", region: null },
        ],
        unmarked: [],
        symbols: [
          { drawing: "svg:guard", how: "svg", name: "guard", anchor: { by: "term", term: "block" } },
          { drawing: "svg:hit", how: "svg", name: "hit", anchor: { by: "card", kind: "attack" } },
          { drawing: "svg:hit", how: "svg", name: "hit", anchor: { by: "intent", title: "Attack 6" } },
        ],
        cards: { faces: 0, picks: 0 },
        spots,
        canvases: 1,
      },
    },
    {
      frame: REWARD,
      kind: "reward",
      tags: ["page:reward"],
      marks: {
        version: 1,
        sentences: [{ text: "Deal 6 damage.", marks: [], within: null, region: "reward" }],
        unmarked: [],
        symbols: [{ drawing: "svg:guard", how: "svg", name: "guard", anchor: { by: "term", term: "block" } }],
        cards: { faces: 3, picks: 3 },
        spots: [{ key: `pick:c:${OFFERED}`, kind: "pick", page: `c:${OFFERED}`, name: "Scaffold Strike" }],
        canvases: 0,
      },
    },
  ];
}

const word = { kind: "word" as const, name: "Block", page: "t:block", alone: true };
const thing = { kind: "thing" as const, name: "Bell", page: "r:bell", alone: true };
const tip = { kind: "tip" as const, name: "Shaken", page: null, alone: true };
const pick = { kind: "pick" as const, name: "Scaffold Strike", page: `c:${OFFERED}`, alone: false };

/** The words inside the Block's explanation (its own, plain), the Bell's (Block marked) and Block's wiki page (its own). */
const BLOCK_SAID: Sentence = { text: "Block stops damage this turn.", marks: [], within: null, region: null, open: "explanation", explains: "Block" };
const BELL_SAID: Sentence = { text: "As your turn starts, gain 2 Block.", marks: [{ from: 28, to: 33, term: "block" }], within: "r:bell", region: null, open: "explanation", explains: "Bell" };
const PAGE_SAID: Sentence = { text: "Block stops damage until your next turn.", marks: [], within: "t:block", region: "wiki", open: "wiki", explains: "Block" };

/** One way's clean walk: each walk once on each spot, with no fault. */
export function cleanWay(way: Way): Mutable<WayRead> {
  const at = (frame: string, walk: WalkedSpot["walk"], spot: WalkedSpot["spot"], more: Partial<WalkedSpot> = {}): Mutable<WalkedSpot> => ({ frame, walk, spot, faults: [], ...more }) as Mutable<WalkedSpot>;
  return {
    way,
    size: way === "mouse" ? "1440x900" : "844x390",
    frames: [FIGHT, REWARD],
    spots: [
      at(FIGHT, "show", word, { words: [BLOCK_SAID] }),
      at(FIGHT, "show", thing, { words: [BELL_SAID] }),
      at(FIGHT, "tip", tip),
      at(FIGHT, "wiki", word, { words: [PAGE_SAID] }),
      at(FIGHT, "wiki", thing),
      at(FIGHT, "hold", word),
      at(FIGHT, "hold", thing),
      ...(way === "mouse" ? [at(FIGHT, "keys", { kind: "thing", name: "the keys on the fight page", page: null, alone: false })] : []),
      at(FIGHT, "nested", thing, { inner: 1 }),
      at(REWARD, "upgrades", pick, { upgrades: strikeDrawn() }),
    ],
    picks: [{ frame: REWARD, kind: "reward", card: "Scaffold Strike", picked: true }],
    sampledOut: {},
    blind: null,
    failed: [],
  };
}

/** The clean explanation section. */
export function cleanExplain(): Mutable<ExplainIndex> {
  return { walker: "plant", form: "phone", desk: "1440x900", rule: "each meaning once (a plant's)", frames: cleanFrames(), ways: [cleanWay("mouse"), cleanWay("finger-chromium"), cleanWay("finger-webkit")], pages: ["t:block", "r:bell", `c:${OFFERED}`], titles: { "t:block": "Block", "r:bell": "Bell", [`c:${OFFERED}`]: "Scaffold Strike" }, ms: 0 };
}

/**
 * The base fight's desk facts and the clean explanation read under a planted root, `change` made to it first, with the
 * plants' registry (`terms`: null for a game that names none).
 */
export function plantExplainRoot(ctx: Ctx, plant: string, change: (x: Mutable<ExplainIndex>) => void = () => {}, terms: GameTerms | null = PLANT_TERMS): TermsCtx {
  const planted = plantRoot(ctx, plant, [baseFrameV2("fight")]);
  const dir = join(planted.root, factsSubdir(ctx.gameId));
  const index = JSON.parse(readFileSync(join(dir, "index.json"), "utf8")) as FactsIndex & { explain?: ExplainIndex };
  const x = cleanExplain();
  change(x);
  index.explain = x as ExplainIndex;
  writeFileSync(join(dir, "index.json"), `${JSON.stringify(index, null, 1)}\n`);
  return { ...planted, terms, title: "Plant" };
}
