// What the story keeps, whatever is written anew: the owner's two sentences to the letter, one villain, and nobody else's names.

import { expect, it } from "vitest";
import type { Condition, EndingSlot, Line } from "../../../packages/core/src/index.ts";
import { bossesOf, casesOfBoss, wordsOf } from "../../../packages/core/src/index.ts";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { gods, parties, story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { FIGHTS, foe } from "../content/keys.ts";
import { letOffLine } from "../mechanics/debt/said.ts";
import { spotKeys, spotSays } from "../mechanics/line/spots.ts";
import { partyOf } from "../mechanics/line/stops.ts";
import { KINDS } from "../mechanics/types.ts";
import { hints } from "../wiki/hints.ts";

const pack = game.content;

// LN535, the owner, 2026-12-19: the game's description, exactly, with no full stop since he wrote none.
it("the game's one sentence is the owner's, to the letter", () => {
  expect(readManifest("only-skating").hook).toBe("In the grim darkness of the far future, there is only skating");
});

// LN264, the owner, 2026-12-13: what the gods say as a debt goes, exactly, in his lower case: the first of every run, since there are others (2026-12-31).
it("the gods let the first debt of a run go with the owner's line, to the letter", () => {
  for (const god of KINDS) for (const roll of [0, 7, 123_456]) expect(letOffLine(god, 1, roll)).toBe("yeah, consequences are for other people.");
  expect(new Set([2, 3, 5, 6].map((n) => letOffLine("hands", n, 7))).size).toBe(4);
});

// The house's own: the one sentence jokes about another game, and nothing else here is that game's.
it("no name or word of the wargame stands anywhere else", () => {
  const theirs = /\b(imperial guard|orks?|trazyn|warhammer|necrons?|space marines?|astartes|grim darkness)\b/i;
  for (const [where, what] of Object.entries({ story: { ...story, strings: story.strings?.filter((x) => x.text !== readManifest("only-skating").hook) }, gods, parties, hints, pack })) expect(theirs.exec(JSON.stringify(what))?.[0], where).toBeUndefined();
});

// 5.135 (ADDENDUM-307), the owner, 2026-12-24: "People only really have enough mental capacity for one major villain." The bosses of
// Acts 1 and 2 are there in their own act alone, in the runs that were dealt them: nobody names one anywhere else.
it("nobody names a boss of Act 1 or 2 outside his own act, nor in a run that was dealt another", () => {
  const people = new Map(Object.values(pack.people).map((p) => [p.id as string, p.name]));
  const scenes: readonly { readonly act: number; readonly slots: readonly EndingSlot[] }[] = [
    ...(pack.map?.scenes ?? []).map((s) => ({ act: s.act as number, slots: s.panels as readonly EndingSlot[] })),
    ...Object.values(pack.map?.stopScenes ?? {}).map((slots) => ({ act: 1, slots: slots as readonly EndingSlot[] })),
    ...pack.acts.flatMap((a) => [a.opening ?? [], a.closing ?? []].map((slots) => ({ act: a.act as number, slots: slots as readonly EndingSlot[] }))),
  ];
  const told = scenes.flatMap(({ act, slots }) => slots.flatMap((slot) => slot.map((p) => {
    const lines: readonly Line[] = p.says === null ? [] : "who" in p.says ? [p.says] : p.says;
    return { act, when: p.when, said: lines.map((l) => `${l.who.by === "person" ? people.get(l.who.person as string) : ""}: ${l.says}`).join(" ") };
  })));
  const bosses = pack.acts.filter((a) => a.act < 3).flatMap((a) => bossesOf(a).flatMap(casesOfBoss).map((id) => ({ act: a.act, id: id as string, kase: pack.cases[id]! })));
  expect([bosses.length > 1, told.length > 1]).toEqual([true, true]);
  for (const { act, id, kase } of bosses) {
    const room = new Set([...kase.enemies, ...kase.waves.flatMap((w) => w.enemies)].map((e) => e.enemy as string)), spot = id.replaceAll("_", "-");
    const role = story.spine.bosses.find((b) => b.scene === spot)?.boss;
    const names = [kase.name, ...Object.values(pack.enemies).filter((e) => room.has(e.id) && e.role === "boss").map((e) => e.name), ...story.cast.filter((p) => p.id === role).map((p) => p.name)];
    const named = new RegExp(`\\b(${names.flatMap((n) => n.split(/[^A-Za-z]+/)).filter((w) => /^[A-Z]/.test(w) && w.length > 3).join("|")})\\b`);
    const dealt = (c: Condition): boolean => c.cond === "boss" && (c.case as string) === id && c.is;
    const elsewhere = [
      ...told.filter((p) => p.act !== act || !p.when.some(dealt)).map((p) => p.said),
      pack.intro, ...pack.acts.map((a) => a.name), ...Object.values(pack.cards), ...Object.values(pack.relics),
      ...Object.values(pack.enemies).filter((e) => !room.has(e.id)), ...Object.values(pack.cases).filter((c) => c.id !== id),
      ...spotKeys().filter((k) => k !== spot).flatMap((k) => [spotSays(k, true), spotSays(k, false)]),
    ].map((x) => JSON.stringify(x) ?? "");
    expect([named.test(kase.name), elsewhere.filter((x) => named.test(x)).map((x) => x.slice(0, 200))], `${id}: ${String(named)}`).toEqual([true, []]);
  }
});

// The owner, 2026-12-31: "I don't see the point in having the soldiers chase her bag. That was an Act 1 thing."
it("nobody has followed her out of the city: in the dome there is nobody of the Levy, and one fight with a soldier in it", () => {
  const dome = Object.values(pack.cases).filter((c) => c.act === 3).map((c) => ({ id: c.id as string, who: [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].map((e) => e.enemy) }));
  expect(dome.filter(({ who }) => who.some((k) => partyOf(k as string) === "conscripts")).map((c) => c.id)).toEqual([]);
  expect(dome.filter(({ who }) => who.includes(foe("deep_trooper")))).toHaveLength(1);
  const after = [...Object.values(pack.enemies).filter((e) => !e.acts.includes(1)), ...spotKeys().filter((k) => FIGHTS[k]!.act > 1).flatMap((k) => [spotSays(k, true), spotSays(k, false)])];
  expect(after.map((x) => JSON.stringify(x)).filter((x) => /booty|rucksack|her bag|the bag/i.test(x))).toEqual([]);
});
