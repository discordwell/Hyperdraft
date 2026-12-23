// A Book that leaves out the shop, the rest, gold and the map with rows, and brings places of its own in their stead,
// without a word to the package: a port that is paid in crates, quiet water where every thing done costs a day more than
// the last, somebody who asks to come along, and a chart that is dealt whole, with who stands where. What a game adds is
// said once, in `Mine`; each kind of stop, place and ask is then one entry of a table.

import { type Act, ahead, type Book, type Chart, type Hands, runOf, runVerbs, type Stop, type StopKind, tongue, verb } from "../src/index.ts";
import { book as least } from "./ten-lines.ts";

const { cards: CARDS, starter, groups: GROUPS, door, numbers } = least;

export type Mine = {
  readonly stop: "port" | "quiet";
  /** `ordered`: the stop that was settled on before, and nothing else is open. */
  readonly own: { crates: number; days: number; ordered: string | null };
  readonly place: { readonly at: "quay" } | { readonly at: "port"; deals: { readonly card: string; readonly price: number }[] } | { readonly at: "quiet"; done: number };
  readonly ask: { readonly ask: "stranger"; readonly card: string };
  readonly act: { readonly do: "deal"; readonly card: string } | { readonly do: "heal" } | { readonly do: "grow" } | { readonly do: "order"; readonly stop: string } | { readonly do: "aboard" } | { readonly do: "away" };
  readonly event: { readonly e: "days"; readonly n: number };
  readonly hands: { crates(n: number): void };
};
type Kind = StopKind<Mine>;

const VERBS = {
  ...runVerbs({ mend: (percent) => `Mend ${percent} in 100`, upgrade: (n) => `Upgrade ${n}` }),
  might: verb<{ readonly n: number }>({ words: (p) => `Might ${p.n}`, worth: (p) => p.n }),
  crates: verb<{ readonly n: number }, Mine["hands"]>({ run: (c, p) => c.crates(p.n), words: (p) => `Get ${p.n} crates`, worth: (p) => p.n }),
};

/** Two lanes: straight on is always open, and between them there is a way over, from the one or from the other. */
function deal(d: () => number, act: number): Chart<Kind> {
  const pile: Kind[] = ["fight", "fight", "hard", "port", "port", "quiet", "quiet", "fight"];
  const who = (kind: Kind): string | undefined => Object.keys(GROUPS).find((id) => GROUPS[id]?.act === act && GROUPS[id]?.rank === kind);
  const stops = Array.from({ length: pile.length }, (_, i): Stop<Kind> => {
    const [row, col] = [Math.floor(i / 2), i % 2];
    const kind = pile.splice(Math.floor(d() * pile.length), 1)[0] as Kind;
    const group = who(kind);
    return { id: `${row}${col}`, row, col, kind, next: row === 3 ? ["end"] : [`${row + 1}${col}`, ...(row % 2 === col ? [`${row + 1}${1 - col}`] : [])], ...(group === undefined ? {} : { group }) };
  });
  return { stops: [...stops, { id: "end", row: 4, col: 0, kind: "boss", next: [], group: who("boss") as string }] };
}

const LEAVE: Act = { key: "leave", do: "leave" };

export const book: Book<Mine> = {
  tongue: tongue<Hands & Mine["hands"]>({ verbs: VERBS, cards: CARDS }),
  cards: CARDS, starter, groups: GROUPS, door, numbers,
  map: {
    kinds: ["fight", "hard", "port", "quiet"],
    draw: deal,
    ahead: ({ chart, path, own }) => ahead(chart, path).filter((x) => own.ordered === null || own.ordered === x.id),
  },
  own: () => ({ crates: 2, days: 0, ordered: null }),
  hands: (w) => ({ crates: (n) => void (w.s.own.crates += n) }),
  begin: (w) => void (w.s.place = { at: "quay" }),
  won(w, { rank }) {
    w.say([{ v: "crates", n: rank === "fight" ? 2 : 4 }]);
    w.s.own.ordered = null;
    if (rank === "hard") w.ask({ ask: "stranger", card: "hill" });
  },
  stops: {
    port(w) {
      w.s.own.ordered = null;
      const d = w.die("port");
      w.s.place = { at: "port", deals: Object.keys(CARDS).filter((id) => CARDS[id]?.rarity === "common").map((card) => ({ card, price: 1 + Math.floor(d() * 3) })) };
    },
    quiet(w) {
      w.s.own.ordered = null;
      w.s.place = { at: "quiet", done: 0 };
    },
  },
  places: {
    // A place that comes before the first stop, and goes on straight to a stop of the chart.
    quay: {
      legal: (book, s) => book.map.ahead(s).map((x): Act<Mine> => ({ key: `order:${x.id}`, do: "order", stop: x.id })),
      act: (w, a) => void (a.do === "order" && w.go(a.stop)),
    },
    port: {
      legal: (_book, s, { deals }) => [
        ...deals.filter((x) => x.price <= s.own.crates).map((x): Act<Mine> => ({ key: `deal:${x.card}`, do: "deal", card: x.card })),
        ...(s.own.ordered === null ? ahead(s.chart, s.path).map((x): Act<Mine> => ({ key: `order:${x.id}`, do: "order", stop: x.id })) : []),
        LEAVE,
      ],
      act(w, a, at) {
        if (a.do === "order") w.s.own.ordered = a.stop;
        if (a.do === "leave") w.leave();
        if (a.do !== "deal") return;
        w.s.own.crates -= at.deals.find((x) => x.card === a.card)?.price ?? 0;
        at.deals = at.deals.filter((x) => x.card !== a.card);
        w.addCard(a.card, 0, true);
        w.moment("dealt");
      },
      see: (_book, s, at, can) => ({ at: "port", crates: s.own.crates, deals: at.deals.map((x) => ({ ...x, open: can.has(`deal:${x.card}`) })) }),
    },
    quiet: {
      legal: (book, s) => [
        ...(s.health < s.healthMax ? [{ key: "heal", do: "heal" } as Act<Mine>] : []),
        ...(s.deck.some((c) => book.tongue.more(c.id, c.level)) ? [{ key: "grow", do: "grow" } as Act<Mine>] : []),
        LEAVE,
      ],
      act(w, a, at) {
        if (a.do === "leave") return w.leave();
        at.done++;
        w.s.own.days += at.done;
        w.tell({ e: "days", n: at.done });
        w.say(a.do === "heal" ? [{ v: "mend", share: 0.2 }] : [{ v: "upgrade", n: 1 }]);
      },
    },
  },
  asks: {
    stranger: {
      legal: () => [{ key: "aboard", do: "aboard" }, { key: "away", do: "away" }],
      act(w, a, at) {
        w.s.asks.shift();
        if (a.do === "aboard") w.addCard(at.card, 0, true);
      },
    },
  },
};

export const run = runOf(book);
