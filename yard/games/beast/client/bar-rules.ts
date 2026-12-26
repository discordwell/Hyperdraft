// What the things' own rules do to his bars, said on the cage's plate beside the number they change (2026-12-24): the houses that eat them, the flying one
// that takes half of what goes up, and Hammer Down, who lets none go up beside anything in the cage. Until then a paper tag at the cage's foot said it, over
// the legs of the houses, where a card held over the cage covered it just when it was needed.

import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import type { CageView, FoeSign, GlyphName, PlayPreview } from "./shape.tsx";

export type BarRule = { readonly key: string; readonly glyph: GlyphName; readonly words: string; /** The same on a phone, whose plate is as wide as a card. */ readonly short: string; /** It is what the card held does, and not what stands. */ readonly held: boolean; readonly tip: TipWords; readonly attrs: Readonly<Record<string, string>> };

const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;
/** The sum of a kind's numbers among some signs. */
const sumOf = (signs: readonly FoeSign[], kind: FoeSign["kind"]): number => signs.reduce((n, s) => n + (s.kind === kind ? (s.n ?? 1) : 0), 0);

export function barRules(cage: Pick<CageView, "things">, pv: Pick<PlayPreview, "does"> | null): readonly BarRule[] {
  const by = (ask: string) => cage.things.filter((x) => x.foe?.ask === ask);
  const houses = by("hut").filter((x) => x.inCage).length, flies = by("scrap").filter((x) => !x.inCage).length;
  const hammer = by("gate_guard")[0], none = hammer !== undefined && cage.things.some((x) => x.inCage);
  const eaten = sumOf(pv?.does ?? [], "eatsBar"), taken = sumOf(pv?.does ?? [], "strips");
  const out: BarRule[] = [];
  if (eaten > 0) out.push({ key: "eaten", glyph: "cut", words: `EATS ${eaten}`, short: `EATS ${eaten}`, held: true, attrs: { "data-eaten": String(eaten) }, tip: { title: `${plural(eaten, "bar", "bars")} eaten`, line: "The houses in your cage eat a bar each once this card is done." } });
  else if (houses > 0) out.push({ key: "eats", glyph: "cut", words: `EATS ${houses} A CARD`, short: `EATS ${houses}`, held: false, attrs: { "data-eats-bars": String(houses) }, tip: { title: `${plural(houses, "bar", "bars")} with each card`, line: `${houses === 1 ? "The house in your cage eats a bar" : "Each house in your cage eats a bar"} with every card you play.` } });
  if (none) out.push({ key: "none", glyph: "noBars", words: "0 A CARD", short: "0", held: false, attrs: { "data-no-bars": String(hammer.uid) }, tip: { title: "No bar goes up", line: `${hammer.name} knocks down every bar you add while anything is in your cage.` } });
  else if (taken > 0) out.push({ key: "taken", glyph: "noBars", words: `TAKES ${taken}`, short: `−${taken}`, held: true, attrs: { "data-stripped": String(taken) }, tip: { title: `${plural(taken, "bar", "bars")} taken`, line: "SCP-1661 takes half of what this card puts up." } });
  else if (flies > 0) out.push({ key: "half", glyph: "bars", words: "HALF", short: "½", held: false, attrs: { "data-half-bars": String(flies) }, tip: { title: "Half of your bars", line: "SCP-1661 takes half of the bars each card puts up while one of them is loose. The number on the card is what stays up." } });
  return out;
}
