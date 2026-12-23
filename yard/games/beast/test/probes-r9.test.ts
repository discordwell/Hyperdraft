// T5 r9 p0 (beast's probes, round 9, a look-fix round): one test for each defect this round's lookers found that the
// game's own paths mend (results/T5/r9/p0/looker-rules.md 1; looker-screen.md S1 to S6; looker-first-timer.md F1 to F6),
// played on the pack through the engine and read as the text game narrates it. Each fails on the lane's head b7bf2483c
// for the reason its name gives.

import { CAGE_POOL, CAGE_TUNING } from "../mechanics/cage/tuning.ts";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { caseId, economyValue, legalActions, observe, panelsOf, step, moduleRelicText } from "../../../packages/core/src/index.ts";
import { narrate, renderObservation } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { PREFIX, STARSTRUCK, trophyId } from "../content/keys.ts";
import { SCENES } from "../content/map.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { edit, putIn, read, tire } from "./helpers/cage-fixture.ts";

/** A fight of the pack: the case by its key (content/fights.ts), the deck these kinds in order, trophies, at full health. */
function packFight(deck: readonly KindKey[], o: { readonly fight?: string; readonly relics?: readonly TrophyKey[] } = {}): GameState {
  return encounterState(
    pack,
    { caseId: caseId(`${PREFIX}${o.fight ?? "moths"}`), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: (o.relics ?? []).map(trophyId), flags: [], hp: pack.content.economy.maxHp },
    1,
  );
}

const ed = (s: GameState, f: Parameters<typeof edit>[1]): GameState => edit(s, f, pack);

/** The hand made of these kinds' first copies, every other card in the draw pile. */
const handOf = (s: GameState, kinds: readonly KindKey[]): GameState =>
  ed(s, (es) => {
    const p = es.enc.piles;
    const all = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard];
    const want: number[] = [];
    for (const k of kinds) want.push(all.find((u) => s.run.deck[u]!.card === kindId(k) && !want.includes(u))!);
    p.hand = want.map((uid) => ({ uid: uid as never, paired: false }));
    p.unseen = all.filter((u) => !want.includes(u));
    p.window = [];
    p.discard = [];
  });

/** The legal action whose key `pick` takes, stepped: its state and the text game's lines for it. */
function told(s: GameState, pick: (key: string) => boolean): { readonly state: GameState; readonly lines: readonly string[] } {
  const obs = observe(pack, s);
  const l = legalActions(pack, s).find((x) => pick(x.key));
  if (l === undefined) throw new Error(`no such action among ${legalActions(pack, s).map((x) => x.key).join(", ")}`);
  const r = step(pack, s, l.action, { events: true });
  if (!r.ok) throw new Error(`refused: ${l.key}`);
  return { state: r.state, lines: narrate(r.events, obs, observe(pack, r.state)) };
}

/** The uid of the first card of a kind in his hand. */
const inHand = (s: GameState, k: KindKey): number => read(s, pack).enc.piles.hand.find((h) => s.run.deck[h.uid]!.card === kindId(k))!.uid;

/** The first card of a kind in his hand, played (on the first loose thing where it is aimed). */
const playKind = (s: GameState, k: KindKey) => {
  const uid = inHand(s, k);
  return told(s, (key) => key === `play:${uid}` || key.startsWith(`play:${uid}:`));
};

/** The screen's lines. */
const screen = (s: GameState): readonly string[] => renderObservation(observe(pack, s)).split("\n");

/** A card's words at a tier, as the cage words it. */
const words = (k: KindKey, tier = 0): string => pack.rules.mechanics.defining.cardText?.(pack, pack.content.cards[kindId(k)]!, tier) ?? "";

describe("T5 r9: the defects this round's lookers found", () => {
  // Looker-rules 1, looker-screen S2, looker-first-timer F1: Turn It Up from no Hype said "You gain 3 Hype, to 3." and then
  // "You have no Hype to read.", the idle reason written for Hype at none.
  it("R1, S2, F1: Turn It Up short of its Hype says there is too little to draw, never that there is none", () => {
    const { lines } = playKind(handOf(packFight([...STARTER, "turn_it_up", "unboxing"]), ["turn_it_up"]), "turn_it_up");
    expect(lines).toContain("You gain 3 Hype, to 3.");
    expect(lines).toContain("Too little Hype to draw a card.");
    expect(lines).not.toContain("You have no Hype to read.");
  });

  // Looker-rules 2 (LN297, LN139): Party Popper's lead over The Old Padlock was the kept Hello, Everybody! (Loud 4, a big
  // card every deck holds): +9.0 points of runs won with no card taken, -10.5 with Popper deaf to it. The kept card is
  // now under the big line, so no trophy or reader of the big noise pays for it.
  it("R2: the kept Hello, Everybody! makes no big noise, and Party Popper draws nothing from it", () => {
    // The Surprise! before it takes the card a fight's first loud one draws (2026-12-23).
    const s = playKind(handOf(packFight([...STARTER, "air_horn"], { relics: ["popper"], fight: "monitor" }), ["surprise", "hello", "air_horn"]), "surprise").state;
    const after = playKind(s, "hello");
    expect(after.lines.filter((l) => l.startsWith("Party Popper"))).toEqual([]);
    expect(read(after.state, pack).enc.piles.hand.length).toBe(read(s, pack).enc.piles.hand.length - 1);
    expect(screen(after.state)).toContain("  Big noise this turn: 0, the Loud of your cards of Loud 3 or more.");
    // Its better face too since 2026-12-22: it grows with the room, not with its noise.
    expect(words("hello", 0)).toBe("Frighten every loose thing 2. Loud 2.");
    expect(words("hello", 1)).toBe("Frighten every loose thing 2, +1 for each loose thing. Loud 2.");
  });

  // Looker-rules 3 (LN139, LN297, LN296): The Bullhorn lifted the first loud card of any size, the starter's own Surprise!
  // every turn, a big card for Party Popper: with Popper and no card taken a run won 164 of 200.
  // A3 r1 (synthesis 3, B14): every big card as printed, and a card aimed after one; never a Surprise! before one.
  it("R3: The Bullhorn lifts a big card, never the starter's Surprise! before one", () => {
    const s = handOf(packFight([...STARTER, "jump_scare"], { relics: ["bullhorn"], fight: "monitor" }), ["surprise", "jump_scare"]);
    const first = playKind(s, "surprise");
    expect(first.lines.filter((l) => l.startsWith("The Bullhorn"))).toEqual([]);
    expect(playKind(first.state, "jump_scare").lines).toContain(`The Bullhorn: this card is Loud ${3 + CAGE_TUNING.bullhorn}.`);
    expect(moduleRelicText(pack, pack.content.relics[trophyId("bullhorn")]!)).toBe(`As each fight starts, every loose thing takes 6 Fright. Cards printed Loud 3 or more get Loud +${CAGE_TUNING.bullhorn}. Price: after one, cards you aim get Loud +${CAGE_POOL.bullhornAimed} that turn.`);
  });

  // A3 r2 (judge-true-text TT-1): The Bullhorn read the Loud the families had lifted, so Up to Eleven made Hello,
  // Everybody! (printed Loud 2) a card it lifted, where its words say "printed".
  it("The Bullhorn lifts only a card of Loud 3 or more as printed: not a card Up to Eleven made big", () => {
    const s = handOf(packFight([...STARTER, "eleven"], { relics: ["bullhorn"] }), ["eleven", "hello"]);
    const lifted = playKind(s, "eleven");
    expect(lifted.lines).toContain(`The Bullhorn: this card is Loud ${3 + CAGE_TUNING.bullhorn}.`);
    expect(playKind(lifted.state, "hello").lines.filter((l) => l.startsWith("The Bullhorn"))).toEqual([]);
  });

  // Looker-rules 5 (LN319, LN77): Ruth read one card's page at a Rest, and on Hard, where nothing heals between fights,
  // the strongest player rested on 348 days off of 352: a choice with one answer. She reads three, and it reads on 40 of
  // 354 (+2.5 [+0.7, +4.3] points of runs won).
  // A3 r1 fixer: the action said "make three cards better", and under Reading Glasses Read makes four. The action names
  // no count; the map's stop says the count the run's trophies give.
  it("R5: a Rest's reading makes three cards better, four under Reading Glasses, and its action names no count", () => {
    expect(economyValue(pack, packFight(STARTER).run, "studyUpgrades")).toBe(3);
    expect(economyValue(pack, packFight(STARTER, { relics: ["reading_glasses"] }).run, "studyUpgrades")).toBe(4);
    expect(pack.words?.dayOffAction?.study).toBe("read: make cards better");
  });

  // LN323 (r8's open item, sharpened by R2): priced on the bars it leaves alone, The Old Padlock read under Party Popper,
  // so the strongest player took the Popper in 200 runs of 200, though forced it won 116 to the Padlock's 121, and with no
  // big card in the deck 77 to 88.
  //
  // A3 r1 (synthesis 2 and 3, B8): Party Popper now draws on every big card and The Old Padlock keeps half of every door's
  // surplus, so the ordering measured on the old rules is read again by the census (results/A3/r1/p1/author-2-p-rules.md).
  // What stands of the finding: the Popper is priced by the big cards a hand holds, so a starter with none gives it only
  // what a deck that drafts them makes of it, and a starter with big cards raises it; the Padlock's price reads no card.
  it("LN323: the run policy prices Party Popper by the big cards a hand holds, and The Old Padlock by none", () => {
    const worth = (g: typeof pack, k: TrophyKey): number => g.rules.mechanics.defining.relicWorth?.(g, trophyId(k)) ?? 0;
    const loud = { ...pack, content: { ...pack.content, starterDeck: [...pack.content.starterDeck, kindId("lights_out"), kindId("lights_out")] } };
    expect(worth(loud, "popper")).toBeGreaterThan(worth(pack, "popper"));
    expect(worth(loud, "padlock")).toBe(worth(pack, "padlock"));
    expect(worth(pack, "popper")).toBeGreaterThan(0);
  });

  // Looker-rules 7 (LN253, LN141): a quiet Block card costs only its place; in the bare starter Take Cover at 9 led Jump
  // Scare by +8.5 points of runs won and Lean on It at 5 and 4 by +7.5. Priced at 8, and 4 and 4, each read level. The
  // cards round (2026-12-22) gave both a job of their own: Block that stays, and a count of the turn's cards.
  it("R7: Take Cover and Lean on It are priced at what a plain scare's place buys", () => {
    expect(words("take_cover")).toBe("Gain 7 Block, and Block stays for next turn. Quiet.");
    expect(words("lean_on_it")).toBe("Gain 1 Block and put up 1 bar for each card played this turn, this too. Quiet.");
  });

  // Looker-screen S1: with a hold and a burst on the control, Incoming read the burst ("15, 10 after Block") and did not
  // say so, though nothing hits after a hold (ask T4-incoming-hold; the text's half is Words.plainEnd).
  it("S1: where the turn can end two ways, Incoming says the end it reads", () => {
    const short = ed(packFight(STARTER), (es, c) => {
      putIn(es, c, es.enc.enemies[0]!.uid);
      tire(c, es.enc.enemies[0]!.uid);
      c.bars = 1;
    });
    expect(legalActions(pack, short).filter((l) => l.action.t === "endTurn").map((l) => l.key)).toEqual(expect.arrayContaining(["endTurn:press", "endTurn:hold"]));
    expect(screen(short).find((l) => l.startsWith("Incoming:"))).toMatch(/after Block if you let the cage burst/);
    const plain = packFight(STARTER);
    expect(screen(plain).find((l) => l.startsWith("Incoming:"))).not.toContain("burst");
  });

  // Looker-screen S3, looker-first-timer F6: a map scene printed the Beast's lines bare, as narration, so "Ruth! You came
  // back." read as the Director's or as a caption, while the intro and the rooms name him.
  it("S3, F6: a scene's line of the Beast's is drawn under his name, never as narration", () => {
    const run = packFight(STARTER).run;
    const hero = SCENES.flatMap((sc) => panelsOf(pack, run, sc.panels)).flatMap((p) => p.lines).filter((l) => l.name === "the Beast");
    expect(hero.length).toBeGreaterThan(0);
    expect(hero.filter((l) => "narrated" in l)).toEqual([]);
  });

  // Looker-screen S4: Selfie said "its next attack is a quarter softer", and on a thing that lost its move to a prize
  // Starstruck ended with no attack: it lasts the thing's next turn, whatever it does then.
  // A3 r1 (B6): it lasts until the thing is caged.
  it("S4: Starstruck says how long it lasts, never its next attack", () => {
    expect(words("selfie")).not.toContain("attack");
    expect(pack.statuses!.find((d) => d.id === STARSTRUCK)!.note).toMatch(/its hits are a quarter softer until it is caged(?!.*attack)/);
  });

  // Looker-screen S5: four effects changed a number and did not name themselves (round 7's S3 class).
  it("S5: Earplugs, The Crowd Goes Wild, Megaphone and Spare Key each name themselves where they change a number", () => {
    const caged = (relics: readonly TrophyKey[], kinds: readonly KindKey[]) =>
      ed(handOf(packFight([...STARTER, ...kinds], { relics }), ["hello", ...kinds]), (es, c) => {
        putIn(es, c, es.enc.enemies[0]!.uid);
        c.bars = 60;
      });
    expect(playKind(caged(["earplugs"], []), "hello").lines).toContain("Earplugs: the noise does not reach the cage.");
    // The Crowd Goes Wild's power down, a door in the middle of the turn pays it.
    const wild = ed(caged([], ["slam"]), (_es, c) => void (c.powers.wild = 1));
    expect(playKind(wild, "slam").lines.some((l) => l.startsWith("The Crowd Goes Wild: you gain 1 Hype."))).toBe(true);
    // Megaphone on, the next aimed card frightens by the Hype too, and Megaphone is named for it.
    const loud = ed(handOf(packFight([...STARTER, "unboxing"]), ["unboxing"]), (_es, c) => {
      c.megaphone = 1;
      c.hype = 6;
    });
    expect(playKind(loud, "unboxing").lines.some((l) => /^Megaphone: .* takes your 6 Hype as Fright\.$/.test(l))).toBe(true);
    // Spare Key: the forecast and the hold name it.
    const short = ed(packFight(STARTER, { relics: ["spare_key"] }), (es, c) => {
      putIn(es, c, es.enc.enemies[0]!.uid);
      tire(c, es.enc.enemies[0]!.uid);
      c.bars = 1;
    });
    expect(screen(short).some((l) => /hold the door \(take \d+, 1 a bar under Spare Key\)/.test(l))).toBe(true);
    expect(told(short, (k) => k === "endTurn:hold").lines).toContain("Spare Key: holding the door costs 1 health a bar.");
  });

  // Looker-screen S6: Squeeze In on an empty cage said there was nothing to read and was used up for nothing, where A
  // Hundred Days is refused with its reason.
  it("S6: Squeeze In is refused on an empty cage, as A Hundred Days is", () => {
    const empty = handOf(packFight([...STARTER, "squeeze_in"]), ["squeeze_in"]);
    const uid = inHand(empty, "squeeze_in");
    expect(legalActions(pack, empty).some((l) => l.key === `play:${uid}` || l.key.startsWith(`play:${uid}:`))).toBe(false);
    const full = ed(empty, (es, c) => putIn(es, c, es.enc.enemies[0]!.uid));
    expect(legalActions(pack, full).some((l) => l.key === `play:${uid}` || l.key.startsWith(`play:${uid}:`))).toBe(true);
  });

  // Looker-first-timer F2 (LN171): A Hundred Days named "100 days on its door" on its face alone; played, its line said
  // nothing of them, for the rules told the line one head and no days.
  it("F2: A Hundred Days says its days on its face and in the line as it shuts", () => {
    expect(words("hundred_days")).toContain("for 100 days");
    const s = ed(handOf(packFight([...STARTER, "hundred_days"]), ["hundred_days"]), (es, c) => putIn(es, c, es.enc.enemies[0]!.uid));
    expect(playKind(s, "hundred_days").lines.some((l) => /is shut in a cell of its own for one hundred days\.$/.test(l))).toBe(true);
  });

  // Looker-first-timer F3 (LN172): "Big noise this turn: 3." never said what makes it.
  it("F3: the big noise line says what makes it", () => {
    const s = ed(handOf(packFight([...STARTER, "air_horn"]), ["air_horn"]), (_es, c) => void (c.noise = 4));
    expect(screen(s)).toContain("  Big noise this turn: 4, the Loud of your cards of Loud 3 or more.");
  });

  // Looker-first-timer F4: with the push meeting the bars, the forecast said "the cell takes every bar (The Old Padlock
  // leaves the bars it does not need)".
  it("F4: The Old Padlock is named only where it leaves bars standing", () => {
    const at = (bars: number) =>
      screen(
        ed(packFight(STARTER, { relics: ["padlock"] }), (es, c) => {
          putIn(es, c, es.enc.enemies[0]!.uid);
          c.bars = bars;
        }),
      ).find((l) => l.startsWith("  End of turn:"))!;
    // A Hall Moth pushes 4 (content/things.ts): at 4 bars the door takes every bar, at 30 it leaves 26.
    const even = at(4);
    expect(even).toContain("the cell takes every bar");
    expect(even).not.toContain("The Old Padlock");
    // A3 r1 (no first): half of the bars a door does not need, at every door.
    expect(at(30)).toContain("(The Old Padlock leaves half the bars it does not need)");
  });

  // Looker-first-timer F5: once the Stunt Mat had taken a carried forfeit, the fight's own dares read as if it still stood.
  // A3 r1 (synthesis 2, item 12; P-dares): it halves every dare's forfeit, so it is never spent, and no line says it is.
  it("F5: the Stunt Mat is never spent, and no line says it is", () => {
    const taken = playKind(handOf(packFight([...STARTER, "last_to_leave"], { relics: ["stunt_mat"] }), ["last_to_leave"]), "last_to_leave").state;
    expect(screen(taken).filter((l) => /Stunt Mat (is spent|takes the first)/.test(l))).toEqual([]);
    expect(moduleRelicText(pack, pack.content.relics[trophyId("stunt_mat")]!)).toMatch(/halved/);
  });
});
