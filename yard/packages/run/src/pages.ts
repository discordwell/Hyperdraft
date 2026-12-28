// Where the player is, and what can be done there. An ask that waits is the page; when none does, the place is. The
// parts bring a page each, and a game's own places and asks stand beside them.

import type { Book, PageRules, PlacePage } from "./book.ts";
import { event } from "./parts/events.ts";
import { offer } from "./parts/offers.ts";
import { pick } from "./parts/pick.ts";
import { rest } from "./parts/rest.ts";
import { shop } from "./parts/shop.ts";
import { seamMends } from "./reckon.ts";
import type { Act, Ask, Place, RunState } from "./types.ts";

const chart: PlacePage<"chart"> = {
  legal: (book, s) => book.map.ahead(s).map((x): Act => ({ key: `go:${x.id}`, do: "go", stop: x.id })),
  act: (w, a) => void (a.do === "go" && w.go(a.stop)),
};
const fight: PlacePage<"fight"> = {
  legal: (book, _s, at) => book.door.legal(at.fight).map((a): Act => ({ key: `f:${a.key}`, do: "fight", fight: a })),
  act() {
    throw new Error("a fight's act is its door's");
  },
  see: (book, _s, { rank, group, fight: f }) => ({ at: "fight", rank, group, turn: book.door.result(f).turns, fight: book.door.see(f) }),
};
const seam: PlacePage<"seam"> = {
  legal: () => [{ key: "on", do: "on" }],
  act: (w) => w.goOn(),
  see: (book, s) => ({ at: "seam", mends: seamMends(book, s) }),
};
const end: PlacePage<"end"> = { legal: () => [], act: () => undefined };

type Any = PageRules<Place | Ask>;
const PLACES = { chart, fight, shop, rest, event, seam, end } as unknown as Readonly<Record<string, Any>>;
const ASKS = { offer, pick } as unknown as Readonly<Record<string, Any>>;

/** The page a state stands on, its rules with it. */
export function pageOf(book: Book, s: RunState): { readonly rules: Any; readonly at: Place | Ask } {
  const at = s.asks[0] ?? s.place;
  const name = "ask" in at ? at.ask : at.at;
  const own = ("ask" in at ? book.asks : book.places) as Readonly<Record<string, Any>> | undefined;
  const rules = own?.[name] ?? ("ask" in at ? ASKS : PLACES)[name];
  if (!rules) throw new Error(`the Book has no ${"ask" in at ? "ask" : "place"} "${name}"`);
  return { rules, at };
}
