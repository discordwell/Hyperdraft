// What the list says once a night has been won on Hard (under.md, "When it has been won on Hard"): a line more for a night won with every line it has, on Hard alone, and each line is one rule
// harder. A line is a named tuning of the game (core's tunings.ts) with all the lines above it in it; the shell keeps how many are open and how many he plays with
// (client/index.tsx `harder`), and a run keeps the one it began with.

import type { Content, EnemyDef, NamedTuning, NonEmpty, TuningValue, Tunings } from "../../../packages/core/src/index.ts";

type Line = { readonly name: string; readonly line: string; readonly says: string; readonly sets: (c: Content) => Readonly<Record<string, TuningValue>> };

const part = (n: number, of: number): number => Math.round(n * of);
/** A number of the pack, `by` times what it was; one that stays what it is (a parcel of 1) is left out, for a tuning may not set what is so already. */
const more = (path: string, was: number | undefined, by: number): Record<string, number> => (was === undefined || part(was, by) === was ? {} : { [path]: part(was, by) });
/** Every hit of this foe on Hard, `by` times as hard. */
const harder = (e: EnemyDef, by: number): Record<string, number> => Object.assign({}, ...e.pattern.actions.flatMap((m, i) => {
  const key = m.hardEffect === undefined ? "effect" : "hardEffect";
  return m[key]!.flatMap((op, j) => {
    if (op.op !== "attack") return [];
    const { amount } = op, at = `enemies.${e.id}.pattern.actions.${i}.${key}.${j}.amount`;
    return typeof amount === "number" ? [more(at, amount, by)] : "per" in amount && "base" in amount ? [more(`${at}.base`, amount.base, by), more(`${at}.per`, amount.per, by)] : [];
  });
}));
/** Whoever is met in hacker houses only, a quarter harder in every hit and a tenth in health, and the health that such a house gives anybody else. */
function hardHouses(c: Content): Record<string, number> {
  const all = Object.values(c.cases), only = Object.values(c.enemies).filter((e) => { const met = all.filter((x) => x.enemies.some((y) => y.enemy === e.id)); return met.length > 0 && met.every((x) => x.tier === "elite"); });
  return Object.assign({}, ...only.flatMap((e) => [more(`enemies.${e.id}.hp`, e.hp, 1.1), more(`enemies.${e.id}.hardBaseHp`, e.hardBaseHp, 1.1), harder(e, 1.25)]),
    ...all.filter((x) => x.tier === "elite").flatMap((x) => x.enemies.map((e, i) => more(`cases.${x.id}.enemies.${i}.hardHp`, e.hardHp, 1.1))));
}
/** Krampus is a little more of everything: a tenth in health, three twentieths in hits, and each clock reset adds 3 more to them. */
const krampus = (c: Content): Record<string, TuningValue> => Object.assign({}, ...Object.values(c.enemies).filter((e) => e.id.startsWith("krampus_")).map((e) => {
  const [regular, hard] = (e.mech!["limit"] as unknown as { readonly harder: readonly [number, number] }).harder;
  return { ...more(`enemies.${e.id}.hardBaseHp`, e.hardBaseHp, 1.1), ...harder(e, 1.15), [`enemies.${e.id}.mech.limit.harder`]: [regular, hard + 3] };
}));

// Counted with forty runs of the strongest player (2026-12-26): of the first form of these the first three cost it no win, the sun 7 and the last 2.
export const LINES: NonEmpty<Line> = [
  { name: "cookies", line: "4. The cookies.", says: "You get half as many from each fight.", sets: ({ economy: { gold } }) => Object.fromEntries((["normal", "elite"] as const).flatMap((k) => { const g = gold[k]; return typeof g === "number" ? [[`economy.gold.${k}`, part(g, 0.5)]] : [[`economy.gold.${k}.min`, part(g.min, 0.5)], [`economy.gold.${k}.max`, part(g.max, 0.5)]]; })) },
  { name: "clocks", line: "5. The offices.", says: "A rest gives back a tenth of your health.", sets: () => ({ "economy.restHeal": 1000 }) },
  { name: "things", line: "6. The things in the house.", says: "Enemies in hacker houses hit harder and have more health.", sets: hardHouses },
  { name: "sun", line: "7. The sun.", says: "It comes up earlier: you start with 60 health.", sets: () => ({ "economy.maxHp": 60 }) },
  // (the owner, 2026-12-26: "the last one can be "KRAMPUS!!!" (since he appears on the "regular" naughty list) and he can be slightly ramped across the board. Generally high-HP enemies are a less fun
  // way of adding difficulty") Named for what it was before that day, all three of his things and a bar for each: runs that began under it keep the name.
  { name: "two-things", line: "8. KRAMPUS!!!", says: "He hits harder, has more health and gets angry faster.", sets: krampus },
];

/** The game's own numbers, and a tuning for each line. */
export const levels = (base: Content): Tunings => ({
  base,
  list: [{ name: "night", title: "His list", about: "The night as it is until it has been won.", sets: {} },
    ...LINES.map((l, i): NamedTuning => ({ name: l.name, title: l.line, about: l.says, sets: Object.assign({}, ...LINES.slice(0, i + 1).map((x) => x.sets(base))) }))],
});

/** The lines as every page but the list itself says them, where no three stand before them: "The cookies." */
export const RULES = LINES.map(({ name, line, says }) => ({ variant: name, name: line.replace(/^\d+\. /, ""), says }));
