// Who a thing is, through every line the page says about it (who.ts). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/who.test.tsx

import { describe, expect, it } from "vitest";
import type { EnemyDef } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { O5 } from "../../content/her-name.ts";
import { game as pack } from "../../content/index.ts";
import { BAG, COUNTED, STARSTRUCK } from "../../content/keys.ts";
import { keyOf, saysOf } from "../../mechanics/cage/foes/index.ts";
import { guestTitle } from "../../mechanics/cage/ops/crowd.ts";
import { jitteryTitle } from "../../mechanics/cage/ops/marks.ts";
import { GIVES_HYPE, onCameraNow } from "../../mechanics/cage/ops/show.ts";
import { MARKS } from "../../mechanics/cage/words.ts";
import { TROPHY_KEYS, type Trophies } from "../../mechanics/types.ts";
import { frightLine } from "../cage.tsx";
import { figureLine } from "../fight.tsx";
import client from "../index.tsx";
import { lineChips } from "../phone/marks.tsx";
import type { CageThing, CardPick, ThingAfter } from "../shape.tsx";
import { intentOf, movesLine, traitsLine } from "../table.tsx";
import type { Who } from "../who.ts";
import { asWho, whoIs, whoOf } from "../who.ts";

const THINGS = Object.values(pack.content.enemies as Readonly<Record<string, EnemyDef>>);
const NO_TROPHIES = Object.fromEntries(TROPHY_KEYS.map((k) => [k, false])) as unknown as Trophies;
const PICKS: readonly CardPick[] = ["runTwo", "runNow", "brawl", "soothe", "lockOne"];

/** Every line the page can say about a thing, desk and phone, wherever it stands and whatever is on it. */
function linesOf(d: EnemyDef): readonly string[] {
  const says = saysOf(d.id, false);
  const loose = { uid: 1, name: d.name, cls: "safe", nerve: 14, fright: 3, panic: 0, push: 5, inCage: false, out: 0, marks: [], family: [], ...(says === null ? {} : { foe: { ask: keyOf(d.id), says } }) } as CageThing;
  const caged: CageThing = { ...loose, fright: 17, panic: 3, push: 8, inCage: true };
  const held: CageThing = { ...loose, fright: 16, waits: true, keptBy: "Fox Shield" };
  const marked: CageThing = {
    ...loose,
    out: 2,
    worn: true,
    marks: [MARKS.spooked, MARKS.prize, MARKS.hiding, MARKS.hidingCaged, MARKS.stopped, MARKS.halved],
    family: [
      { id: "jittery", title: jitteryTitle(2), n: 2, tip: "This lasts until a door shuts on it." },
      { id: "onCamera", title: `${GIVES_HYPE} 2`, n: 2, tip: onCameraNow(2) },
      { id: "guest", title: guestTitle(1, NO_TROPHIES), n: 1, tip: "Its cell, your dares and your cards all count it that way." },
    ],
  };
  const statuses = { [STARSTRUCK]: 1, ...(d.id.includes("_gate_") ? { [BAG]: 2 } : {}), ...(d.id === "beast_grey" ? { [COUNTED]: 2 } : {}) };
  const enemy = { block: 0, statuses: statuses as never, enemy: d.id };
  const after = (x: CageThing, p: Partial<ThingAfter>): ThingAfter => ({ fright: x.fright, panic: x.panic, push: x.push, inCage: x.inCage, ...p });
  const chips = (x: CageThing, pick: CardPick | null, p: ThingAfter | null, calming = false) => lineChips(x, enemy, client.words.block, pick, p, calming).map((c) => `${c.tip.title}. ${c.tip.line}`);
  const intents = d.pattern.actions.flatMap((a) => {
    const f = foeFight([{ key: keyOf(d.id), move: a.name }]);
    const o = observe(f.game, f.s);
    const e = o.screen.view === "encounter" ? o.screen.enemies[0]! : null;
    return e === null ? [] : [intentOf(e), intentOf({ ...e, intent: { ...e.intent!, hesitate: true } }), intentOf(e, true)];
  });
  return [
    ...([["coming", null], ["shut", null], ["cage", caged], ["loose", loose], ["loose", held], ["loose", { ...loose, worn: true }]] as const).map(([stand, x]) => figureLine(stand, x as CageThing | null, d.name)),
    ...[loose, caged, held, { ...loose, inCage: true }].map(frightLine),
    ...chips(marked, null, null),
    ...PICKS.flatMap((pick) => chips(caged, pick, null)),
    ...[after(loose, { fright: 14, inCage: true }), after(loose, { fright: 9, inCage: true }), after(loose, { fright: 17, panic: 3, inCage: true, push: 8 }), after(loose, { push: 2 })].flatMap((p) => chips(loose, null, p)),
    ...chips(caged, null, after(caged, { panic: 0, fright: 14, push: 5 }), true),
    ...intents.flatMap((i) => i?.chips.map((c) => c.tip) ?? []),
    ...[null, ...d.pattern.actions.map((a) => a.id)].map((next) => movesLine(d.id, undefined, next) ?? ""),
    traitsLine(d.id) ?? "",
  ];
}

const sentences = (lines: readonly string[]): readonly string[] => [...new Set(lines.flatMap((l) => l.split(/(?<=[.!?]) /)))];

describe("who a thing is", () => {
  it("is taken from its own words", () => {
    // Some stand in more than one act, each act's with its own numbers and one name.
    const who = (w: Who) => [...new Set(THINGS.filter((d) => whoOf(d) === w).map((d) => d.name))].sort();
    expect(who("he")).toEqual(["Angle Grinder", "D-9341", "D-Class", "Dr. Gears", "Field Medic", "Fire Eater", "Forget-Me-Not", "Fox Breacher", "Fox Captain", "Fox Shield", "Hammer Down", "Law's Left Hand", "Maz Hatter", "Mole Rat", "Red Right Hand", "Researcher", "SCP-049", "SCP-076-2", "SCP-106", "SCP-4723", "SCP-738", "Site Security", "Sound Man", "The Doorman", "The Doorman Unlocked", "The Doorman and the Fire", "The Doorman at the Chains", "The Grey Man"]);
    expect(who("she")).toEqual([O5]);
    expect(whoIs("Site Security 2")).toBe("he");
    expect(whoIs("D-Class 2")).toBe("he");
    expect(whoIs("SCP-966 2")).toBe("it");
  });

  // Regression (a first-time player, 2026-12-22): the Site Security's hover said "he cuts 3 of your bars", then "at 14 it
  // runs into the cage" and "Its moves".
  it.each(THINGS.map((d) => [d.name, d] as const))("is one through every line about %s", (_, d) => {
    const said = sentences(linesOf(d));
    if (whoOf(d) === "it") {
      expect(said.filter((s) => /\b(?:he|him|his|she|her)\b/i.test(s))).toEqual([]);
      return;
    }
    // What "it" still is there: another thing in his own rule, or his Fright and his panic.
    const own = [saysOf(d.id, false), ...(d.traits ?? []).map((t) => t.says)].join(" ");
    const bare = d.pattern.actions.reduce((lines, a) => lines.map((s) => s.replaceAll(a.name, "")), said);
    expect(bare.filter((s) => /\b(?:it|its|itself)\b/i.test(s) && !own.includes(s) && !/\b(?:adds to|cashes|fill|for|half of|looked in|none of|raises?|takes?) it\b|^When it reaches what\b/i.test(s))).toEqual([]);
  });

  it("says him where a thing is done to, and leaves what is no thing", () => {
    expect(asWho("Site Security", "It pushes hardest in your cage, so this card calms it.")).toBe("He pushes hardest in your cage, so this card calms him.");
    expect(asWho(O5, "It got out when the cage burst, and each of its hits lands harder until a door shuts on it.")).toBe("She got out when the cage burst, and each of her hits lands harder until a door shuts on her.");
    expect(asWho("Site Security", "It pushes harder for it. In your cage it pushes on the bars with 8.")).toBe("He pushes harder for it. In your cage he pushes on the bars with 8.");
    expect(asWho("The Grey Man", "Wipe It Clean: it hits you for 14.")).toBe("Wipe It Clean: he hits you for 14.");
    expect(asWho("Site Security", "Your scares raise it. When it reaches what the thing breaks at, the door shuts it in.")).toBe("Your scares raise it. When it reaches what the thing breaks at, the door shuts him in.");
    expect(asWho("SCP-966 1", "It loses its next move.")).toBe("It loses its next move.");
  });
});
