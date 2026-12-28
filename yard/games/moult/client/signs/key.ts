// Every sign a player can meet, once, with what it is called and what it means, for the wiki's key: the words are those that stand where
// the sign is pointed at, taken from there, so that the page and the wiki cannot say two things (the owner, 2026-12-23: a sign, its
// number, what it says where it is pointed at, and the wiki).

import type { EncounterView, EnemyView } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { beastsIn } from "../../mechanics/beasts.ts";
import type { MoultView } from "../../mechanics/moult.ts";
import type { ThingView } from "../../mechanics/things.ts";
import type { Lasts, Owed } from "../../mechanics/road.ts";
import { glyphs } from "../glyphs.tsx";
import { markOf } from "../pages/waiting.tsx";
import { waitingOn, waitingOnFoe } from "../stage/waits.ts";
import { COUNTERS, deedGlyph, dragsSays, hasOwnSign, intentOf, signOfRule } from "../table.tsx";
import { paintOf } from "./signs.ts";

export type Row = { readonly glyph: string; readonly name: string; readonly line: string };

/** The number of what is told without one: it is written N. */
const N = Infinity, WRITTEN = String(N);
const row = (glyph: string, name: string, line: string): Row => ({ glyph, name, line: line.replaceAll(WRITTEN, "N") });
/** Two names drawn by one sign are one row, the first. */
const once = (all: readonly Row[]): readonly Row[] => [...new Map([...all].reverse().map((r) => [paintOf(r.glyph), r] as const)).values()].reverse();

/** What waits on her, and what of hers is on a foe: all of it at once. */
function hers(): readonly Row[] {
  const all: Partial<MoultView & ThingView> = { due: N, owed: N, chin: true, tight: N, eyes: N, next: { happens: N, hits: N }, slip: N, decoys: N, better: N, roped: true, boundless: true, door: "ready", moult: { gets: N, per: N }, bets: [N] } as never;
  const held = { grips: [{ foe: 1, n: N, might: false }], held: [{ foe: 1, n: N }] } as unknown as MoultView;
  return [...waitingOn(all as MoultView, { nextTurn: ["What a card has put off until your next turn."], plays: { played: 0, limit: N, text: "" } }), ...waitingOnFoe(held, 1)].map((c) => row(c.glyph, c.title ?? "", c.tip));
}

/** What the margin has for the next fight, by the sign it has there. */
const OWED: readonly (readonly [what: Owed["what"], n: number])[] = [["wears", N], ["holds", N], ["limb", 1], ["might", N], ["stands", N], ["foesWear", N], ["foesMight", N], ["foesCracked", N], ["foesLeaking", N]];
const margin = (): readonly Row[] => OWED.map(([what, n]) => { const { glyph, line } = markOf(what, n, 1 as Lasts); return row(glyph, glyphs[glyph]?.title ?? "", line); });

/** A number that stands beside its sign is another in the next fight. */
const numbered = (says: string, n: number | null | undefined): string => (n == null ? says : says.replace(new RegExp(`\\b${n}\\b`), "N"));
const capital = (says: string): string => `${says.charAt(0).toUpperCase()}${says.slice(1)}`;

/** A foe's rule or its state, by the sign at its feet. What a rule says is true of it in every fight, with its numbers; of a state the number is the moment's. */
function atFeet(e: EnemyView, t: NonNullable<EnemyView["traits"]>[number], names: ReadonlySet<string>): Row {
  const glyph = signOfRule(t.id), always = game.content.enemies[e.enemy]?.traits?.some((x) => x.id === t.id) === true;
  // One name for every order and for whomever the leg is over: the sign's own, and then what stands there as one of them.
  if (names.size > 1) return row(glyph, glyphs[glyph]?.title ?? "", `${t.name}. ${t.says}`);
  // What it comes with is each beast's own.
  return row(glyph, t.name, ["smells_moult", "wantsCast"].includes(t.id) ? t.says.replace(/: .*$/, ".") : always ? t.says : numbered(t.says, t.n));
}

/** The signs of these fights as they stood: at the feet every rule and state with a sign of its own, over the heads every part of a move. */
function met(seen: readonly EncounterView[]): { readonly feet: readonly Row[]; readonly over: readonly Row[] } {
  const foes = seen.flatMap((enc) => enc.enemies), traits = foes.flatMap((e) => (e.traits ?? []).filter((t) => hasOwnSign(t.id)).map((t) => ({ e, t })));
  const names = new Map<string, Set<string>>();
  for (const { t } of traits) names.set(t.id, (names.get(t.id) ?? new Set()).add(t.name));
  const long = seen.flatMap((enc) => Object.values(beastsIn(enc)?.drags ?? {}))[0];
  return {
    feet: once([...traits.map(({ e, t }) => atFeet(e, t, names.get(t.id)!)), ...(long === undefined ? [] : [row(signOfRule("drags"), glyphs["drags"]!.title, dragsSays(long))])]),
    over: once(foes.flatMap((e) => (intentOf(e.intent, false, e.traits, true)?.chips ?? []).filter((c) => c.glyph !== "act").map((c) => row(c.glyph, glyphs[c.glyph]?.title ?? "", capital(numbered(c.tip.slice(c.tip.indexOf(": ") + 1).trim(), c.n)))))),
  };
}

const counters = (): readonly Row[] => Object.entries(COUNTERS).map(([glyph, { title, line }]) => row(glyph, title, line));

export const signs = { deedGlyph, paintOf, counters, hers, margin, met };
