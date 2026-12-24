// 2026-12-24, the owner, for every game: "cards should show if they have an upgrade or not. Little + next to the card
// title!" What a sentence calls a card comes from one place (mechanics/line/card-name.ts, or core's `cardLabel` where the
// card's face is at hand), so that a fixed one is "Kickflip+" in all of them. No line of the rules or of the page takes a
// card's bare name. The pages themselves are read by client/test/card-plus.test.tsx.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cardId, newRun, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { nameInDeck, nameOfCard } from "../mechanics/line/card-name.ts";

const GAME = join(import.meta.dirname, "..");
/** Where a bare name is meant: the one place that adds the +, and the checks that tell whoever writes a card what is wrong with it. */
const MEANT = ["mechanics/line/card-name.ts", "mechanics/line/data.ts"];
const BARE = /\bdefOf\([^()]*(?:\([^()]*\)[^()]*)*\)\.name\b|\bcards\[[^\]]*\][!?]*\.name\b|\b(?:card|face|picked)\??\.name\b/;

describe("a fixed card's name", () => {
  it("has its + behind it, and a card's as it came has none", () => {
    const run = newRun(game, { seed: seed(7), difficulty: "regular" }).run, uid = Number(Object.keys(run.deck)[0]);
    const { card } = run.deck[uid as never]!, plain = nameOfCard(game, card, 0);
    expect(plain).toBe(game.content.cards[card]!.name);
    expect(nameInDeck(game, run, uid)).toBe(plain);
    expect(nameInDeck(game, { deck: { ...run.deck, [uid]: { ...run.deck[uid as never]!, tier: 1 } } }, uid)).toBe(`${plain}+`);
    expect(nameInDeck(game, run, -1)).toBeNull();
    expect(nameOfCard(game, cardId("say_your_prayers"), 1)).toBe("Say Your Prayers+");
  });

  it("is never read bare for a sentence", () => {
    const bare = ["mechanics", "client"].flatMap((dir) =>
      readdirSync(join(GAME, dir), { recursive: true, encoding: "utf8" })
        .filter((f) => /\.tsx?$/.test(f) && !/(^|\/)(test|skin|node_modules)\//.test(f) && !MEANT.includes(`${dir}/${f}`))
        .flatMap((f) => readFileSync(join(GAME, dir, f), "utf8").split("\n").flatMap((line, i) => (BARE.test(line) && !line.trimStart().startsWith("//") && !line.trimStart().startsWith("*") ? [`${dir}/${f}:${i + 1}: ${BARE.exec(line)![0]}`] : []))),
    );
    expect(bare, "say cardLabel(card), or cardName(es, uid)").toEqual([]);
  });
});
