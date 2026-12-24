// What a card gives and takes at a glance (mechanics/line/glance.ts, printed as icons on a phone's hand) says what its text
// says: each number stands in the text, a card with nothing more says nothing more, and what it takes is what she loses.

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../packages/core/src/index.ts";
import { cardTextAt, legalActions } from "../../../packages/core/src/index.ts";
import { game as pack } from "../content/index.ts";
import type { Take, TakeOf } from "../mechanics/line/glance.ts";
import { glanceOf, pointsSaid } from "../mechanics/line/glance.ts";
import { PRINTED, cardLineOf, isPlain } from "../mechanics/line/data.ts";
import { act, edit, endTurn, fightOf, lineIn, play, read } from "./helpers/fight.ts";
import { testFight, withTestFoes } from "./helpers/foes.ts";

const game = withTestFoes(pack);
const cards = Object.values(pack.content.cards);

/** What the words say it takes, a thing each: how much, or null for all of it, one for each of something, or as many as she picks. */
const SAID: Readonly<Record<TakeOf, (text: string) => Take["n"] | undefined>> = {
  health: (t) => (/health for each/.test(t) ? null : /(?:^|[.:] |and )wipe out/i.test(t) ? 4 : number(/\blose (\d+) health/i.exec(t))),
  coin: (t) => (/pay all your coin/i.test(t) ? null : number(/\bpay (\d+) coin/i.exec(t))),
  grip: (t) => (/spend all your Grip/i.test(t) ? null : number(/\bspend (\d+) Grip/i.exec(t))),
  block: (t) => (/spend all your Block/i.test(t) ? null : undefined),
  energy: (t) => (/spend all your energy/i.test(t) ? null : undefined),
  cards: (t) => (/discard your hand|up to \w+ cards from your hand/i.test(t) ? null : /a card from your hand/i.test(t) ? 1 : undefined),
  debt: (t) => (/two of the Catch's Bailiffs walk in/i.test(t) ? 2 : /Bailiff walks in/.test(t) ? 1 : undefined),
  junk: (t) => (/put a Pebble/i.test(t) ? 1 : undefined),
};
const number = (m: RegExpExecArray | null): number | undefined => (m === null ? undefined : Number(m[1]));

describe("a card at a glance", () => {
  it("gives the numbers of its text", () => {
    for (const c of cards)
      for (const tier of [0, 1]) {
        const g = glanceOf(game, c, tier);
        const text = cardTextAt({ game, combat: null }, c, tier);
        const at = `${c.name} at ${tier}: ${text}`;
        if (g.line !== null && g.line.points > 0) expect(text, at).toContain(`+${g.line.points} `);
        if (g.block > 0) expect(text, at).toMatch(new RegExp(`\\b${g.block} Block`));
        if (g.energy > 0) expect(text, at).toMatch(new RegExp(`\\b${g.energy} energy`, "i"));
        const rest = text
          .split(/(?<=\.)\s+/)
          .filter((x) => !/^\+\d+ (?:to the line|damage)\.$|^(A|An|One|Two|Three|Four|\d) [\w ,]+\.$|^Gain \d+ Block\.$|^Draw \w+( cards?)?\.$|^Gain \d+ energy\.$/i.test(x));
        if (!g.more && c.type !== "junk") expect(rest, at).toEqual([]);
      }
  });

  // Regression (a stranger, 2026-12-22): on a phone's face, too small for its words, nothing said what a card costs her
  // besides its energy.
  it("takes what its words say it takes, and nothing they don't", () => {
    for (const c of cards)
      for (const tier of [0, 1]) {
        const text = cardTextAt({ game, combat: null }, c, tier);
        const says = Object.entries(SAID).flatMap(([of, n]) => (n(text) === undefined ? [] : [{ of, n: n(text) }]));
        const takes = [...glanceOf(game, c, tier).takes].sort((a, b) => Object.keys(SAID).indexOf(a.of) - Object.keys(SAID).indexOf(b.of));
        expect(c.type === "junk" ? [] : takes, `${c.name} at ${tier}: ${text}`).toEqual(c.type === "junk" ? [] : says);
      }
  });

  it("takes the health, the coin and the Bailiffs that playing it and riding on with it takes", () => {
    const seen = new Set<string>();
    for (const c of cards)
      for (const tier of [0, 1]) {
        if (c.type === "junk") continue;
        // A foe nothing fells, enough Block that nothing of theirs gets through, a trick in the line, flips on the bar, coin to pay with.
        const from = edit(game, fightOf(game, testFight("dummy"), [c.id as string, "kickflip", "ollie", "ollie"], { fixed: tier === 1 ? [0] : [], gold: 57 }), (es) => {
          const p = es.enc.piles;
          for (const uid of [...p.window.splice(0), ...p.unseen.splice(0)]) p.hand.push({ uid, paired: false });
          Object.assign(es.enc.player, { energy: 9, block: 500 });
          for (const e of es.enc.enemies) Object.assign(e, { hp: 9999, maxHp: 9999 });
          lineIn(game, es.state).grip = 5;
        });
        const uidOf = (key: string): CardUid => Object.values(read(game, from).run.deck).find((x) => (x.card as string) === key)!.uid;
        const uid = Object.values(read(game, from).run.deck)[0]!.uid;
        const s = (c.id as string) === "kickflip" ? from : play(game, from, uidOf("kickflip")).state;
        const her = { ...PRINTED, energy: 9, coin: 57, bar: lineIn(game, s).bar, flipsThisTurn: lineIn(game, s).flipsThisTurn ?? 0 };
        const takes = Object.fromEntries(glanceOf(game, c, tier, her, uid as number).takes.map((t) => [t.of, t.n]));
        const key = legalActions(game, s).map((l) => l.key as string).find((k) => k === `play:${uid as number}` || k.startsWith(`play:${uid as number}:`));
        if (key === undefined) throw new Error(`${c.name} at ${tier} can't be played`);
        let after = act(game, s, key).state;
        while (after.screen.screen === "encounter" && read(game, after).enc.pending !== null) after = edit(game, after, (es) => void (es.enc.pending = null));
        const walked = read(game, after).enc.enemies.length - read(game, s).enc.enemies.length;
        // One that spends her Block leaves her to their hits.
        if (read(game, after).enc.player.block > 100) after = endTurn(game, after).state;
        const at = `${c.name} at ${tier}`;
        expect(s.run.hp - after.run.hp, `${at}: health`).toBe(takes["health"] ?? 0);
        expect(Math.max(0, s.run.gold - after.run.gold), `${at}: coin`).toBe(takes["coin"] ?? 0);
        expect(walked, `${at}: Bailiffs`).toBe(takes["debt"] ?? 0);
        for (const of of Object.keys(takes)) seen.add(of);
      }
    expect([...seen].sort()).toEqual(["block", "cards", "coin", "debt", "grip", "health", "junk"]);
  });

  // Regression (a stranger, 2026-12-23): "+6 to the line." stood on a trick and on an Ollie alike, and the multiplier takes only
  // the trick's. He reckoned 13 points at ×2 to 26, and the landing dealt 20.
  it("says of its own points whether the multiplier takes them: a trick's go to the line, a plain card's are damage", () => {
    let [tricks, plains] = [0, 0];
    for (const c of cards)
      for (const tier of [0, 1]) {
        const d = c.type === "junk" ? null : cardLineOf(game, c);
        if (d === null || d.points[tier as 0 | 1] === 0) continue;
        const text = cardTextAt({ game, combat: null }, c, tier);
        const own = pointsSaid(text);
        expect(own, `${c.name} at ${tier}: ${text}`).toMatchObject({ n: d.points[tier as 0 | 1], plain: isPlain(d, tier) });
        // The number is drawn by itself: what is left of the words neither says it again nor loses anything else.
        expect(own!.rest, text).not.toMatch(/^\+\d+ (?:to the line|damage)[.]/);
        expect(own!.rest.length, text).toBeGreaterThanOrEqual(text.length - `+${own!.n} to the line, `.length);
        if (own!.plain) plains++;
        else tricks++;
      }
    expect([tricks > 100, plains > 5]).toEqual([true, true]);
    // One that a place counts by halves has its number too, and not a bare name.
    expect(pointsSaid("+2.5 to the line. A spin.")).toEqual({ n: 2.5, plain: false, rest: "A spin." });
  });
});
