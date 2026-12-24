// One villain a game (the owner, 2026-12-24): Lord Alabaster is met in the first minute, and the bosses of Acts 1 and 2
// are there in their own act alone, in the runs that were dealt them. So nobody names one before him, after him, or in a
// run that waits for another.

import { describe, expect, it } from "vitest";
import type { Condition, EndingSlot, Line } from "../../../packages/core/src/index.ts";
import { bossesOf, casesOfBoss } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { spotKeys, spotSays } from "../mechanics/line/spots.ts";

const pack = game.content;
const people = new Map(Object.values(pack.people).map((p) => [p.id as string, p.name]));

/** Each boss who is one of several an act may deal: his case, whoever stands in his rooms, and the words he is known by. */
const bosses = pack.acts.filter((a) => a.act < 3).flatMap((a) =>
  bossesOf(a).flatMap(casesOfBoss).map((kase) => {
    const c = pack.cases[kase]!, spot = (kase as string).replaceAll("_", "-");
    const room = new Set([...c.enemies, ...c.waves.flatMap((w) => w.enemies)].map((e) => e.enemy as string));
    const role = story.spine.bosses.find((b) => b.scene === spot)?.boss;
    const foes = [...room].filter((e) => (pack.enemies[e as keyof typeof pack.enemies] as { readonly role?: string }).role === "boss").map((e) => pack.enemies[e as keyof typeof pack.enemies]!.name);
    const names = [c.name, ...foes, ...story.cast.filter((p) => p.id === role).map((p) => p.name)];
    const words = [...new Set(names.flatMap((n) => n.split(/[^A-Za-z]+/)).filter((w) => /^[A-Z]/.test(w) && w.length > 3))];
    return { act: a.act, kase: kase as string, spot, room, words, named: new RegExp(`\\b(${words.join("|")})\\b`) };
  }),
);

/** Every picture of the story as it is played: who asks for it, what is said and by whom, and in which act. */
const played: { readonly act: number; readonly when: readonly Condition[]; readonly panel: string; readonly said: string }[] = [
  ...(pack.map?.scenes ?? []).map((s) => ({ act: s.act as number, slots: s.panels })),
  ...Object.values(pack.map?.stopScenes ?? {}).map((slots) => ({ act: 1, slots })),
  ...pack.acts.flatMap((a) => [a.opening ?? [], a.closing ?? []].map((slots) => ({ act: a.act as number, slots }))),
].flatMap(({ act, slots }) => (slots as readonly EndingSlot[]).flatMap((slot) => slot.map((p) => {
  const lines: readonly Line[] = p.says === null ? [] : "who" in p.says ? [p.says] : p.says;
  return { act, when: p.when, panel: p.panel, said: lines.map((l) => `${l.who.by === "person" ? people.get(l.who.person as string) : ""}: ${l.says}`).join(" ") };
})));

describe("one villain, and the bosses on the way to him", () => {
  it("names no boss of Act 1 or 2 outside his own act, nor in a run that was dealt another", () => {
    expect(bosses.length).toBeGreaterThanOrEqual(2);
    for (const { act, kase, spot, room, named, words } of bosses) {
      expect(words.length, kase).toBeGreaterThan(0);
      const dealt = (c: Condition): boolean => c.cond === "boss" && (c.case as string) === kase && c.dealt;
      const stray = played.filter((p) => named.test(p.said) && (p.act !== act || !p.when.some(dealt))).map((p) => `${p.panel}: ${p.said}`);
      const others = <T,>(of: Readonly<Record<string, T>>, his: (id: string) => boolean): readonly T[] => Object.entries(of).filter(([id]) => !his(id)).map(([, x]) => x);
      const elsewhere: readonly unknown[] = [
        pack.intro, pack.acts.map((a) => a.name), ...Object.values(pack.cards), ...Object.values(pack.relics),
        ...others(pack.enemies, (id) => room.has(id)), ...others(pack.cases, (id) => id === kase),
        ...spotKeys().filter((k) => k !== spot).flatMap((k) => [true, false].map((hard) => spotSays(k, hard))),
      ];
      expect([...stray, ...elsewhere.map((x) => JSON.stringify(x) ?? "").filter((x) => named.test(x)).map((x) => x.slice(0, 300))], `${kase} (${words.join(", ")})`).toEqual([]);
    }
  });

  it("has Lord Alabaster seen and heard in the first minute, and where he keeps what he took", () => {
    const said = (pack.intro?.screens ?? []).map((s) => s.lines.map((l) => (typeof l === "string" ? l : `${l.by}: ${l.text}`)).join(" "));
    expect(said).toHaveLength(3);
    expect(said[1]).toMatch(/^Lord Alabaster: /);
    expect(said[2]).toContain("Lord Alabaster");
    expect(said[2]).toContain("the Deep End");
  });
});
