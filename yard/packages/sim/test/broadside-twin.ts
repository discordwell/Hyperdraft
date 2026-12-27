// Two truths behind one page of a fight of Ponderous: for whoever may know the page and nothing else (door-broadside.test.ts, and the look in
// packages/players/test/broadside-tools.test.ts).

import type { Fight } from "../src/doors/broadside.ts";

type Side = NonNullable<Fight["him"]>;
/** Who came home is seen to lie in his hand, and what his Mine Rack gives him is told. */
const known = (c: Side["hand"][number]): boolean => c.home === 1 || c.part === 1 || c.uid.includes(".h");
/** The same page over another truth: all that it hides is another way about. */
export function twin(s: Fight): Fight {
  const t = structuredClone(s);
  t.seed = (s.seed + 12345) >>> 0;
  t.deck.reverse();
  t.pile.reverse();
  t.late = t.late.map((q) => (q.from ? { ...q, t: q.t + 1, from: [-q.from[0], -q.from[1], q.from[2]] as const } : q));
  if (t.him === null) return t;
  const h = t.him, held = h.hand.filter((c) => !known(c));
  const cards = [...h.deck, ...h.pile, ...held.map((c) => c.id)].reverse();
  h.hand = [...held.map((c) => ({ uid: c.uid, id: cards.shift()! })), ...h.hand.filter(known)];
  h.pile = cards.splice(0, h.pile.length);
  h.deck = cards;
  if (h.helm !== null && h.helm.in === 2) {
    h.helm = null;
    h.orders++;
  } else if (h.helm === null && h.orders > 0) {
    h.helm = { by: 1, in: 2 };
    h.orders--;
  }
  return t;
}
