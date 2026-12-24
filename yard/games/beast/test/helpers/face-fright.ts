// The Fright a card's words say it lands on the thing it frightens, read off them as a player reads them (as asked,
// 2026-12-24).

const NUMBERS: Readonly<Record<string, number>> = { twice: 2, "three times": 3 };

/** The one number for it: the whole its count makes now where the words say one, else the number after "frighten". Null for a card that says none. */
export function faceFright(text: string): number | null {
  const said = text.split(". ").filter((s) => /fright/i.test(s) || /^(Double|Spend)/.test(s));
  const plain = said.flatMap((s) => s.match(/righten (?:a thing|it|every loose thing|all loose things) (\d+)/)?.[1] ?? []).map(Number)[0] ?? null;
  // The Big Reveal's Hype is more on top of the number before it.
  const more = said.flatMap((s) => s.match(/more for each \((\d+) now\)/)?.[1] ?? []).map(Number)[0];
  if (more !== undefined) return (plain ?? 0) + more;
  const now = said.flatMap((s) => s.match(/\((\d+) now\)/)?.[1] ?? []).map(Number)[0];
  if (now !== undefined) return now;
  // Hits said one by one, or how many there are of the one.
  const hits = text.match(/: ((?:\d+, )+)then (\d+) Fright/);
  if (hits !== null) return [...hits[1]!.matchAll(/\d+/g)].reduce((n, x) => n + Number(x[0]), Number(hits[2]));
  const times = text.match(/righten a thing (\d+), (twice|three times)/);
  return times === null ? plain : Number(times[1]) * NUMBERS[times[2]!]!;
}

/** What it says every other thing it frightens gets ("every other loose thing 5"); null where it says none. */
export const faceOthers = (text: string): number | null => ((m) => (m == null ? null : Number(m)))(text.match(/every other loose thing(?: of its class)? (\d+)/)?.[1]);
