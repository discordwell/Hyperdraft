// Written by tools/plates.mjs. Do not edit.

/** The pictures the pages draw, by the art table's key: `card/<id>`, `relic/<id>`, `jar/<id>`, `page/<name>`, `scene/<id>`, `event/<id>`, `person/<id>`. */
export const PLATES: Readonly<Record<string, string>> = {
  "card/cut": new URL("./pictures/card/cut.webp", import.meta.url).href,
  "relic/horn": new URL("./pictures/relic/horn.webp", import.meta.url).href,
  "relic/wedge": new URL("./pictures/relic/wedge.webp", import.meta.url).href,
  "person/cheale": new URL("./pictures/person/cheale.webp", import.meta.url).href,
  "person/loy": new URL("./pictures/person/loy.webp", import.meta.url).href,
  "person/lugg": new URL("./pictures/person/lugg.webp", import.meta.url).href,
  "person/pask": new URL("./pictures/person/pask.webp", import.meta.url).href,
  "person/walkelin": new URL("./pictures/person/walkelin.webp", import.meta.url).href,
  "page/chest-1": new URL("./pictures/page/chest-1.webp", import.meta.url).href,
  "page/chest-shut": new URL("./pictures/page/chest-shut.webp", import.meta.url).href,
  "page/her": new URL("./pictures/page/her.webp", import.meta.url).href,
  "page/rest-1": new URL("./pictures/page/rest-1.webp", import.meta.url).href,
  "page/shop-1": new URL("./pictures/page/shop-1.webp", import.meta.url).href,
  "scene/open-1": new URL("./pictures/scene/open-1.webp", import.meta.url).href,
  "scene/open-2": new URL("./pictures/scene/open-2.webp", import.meta.url).href,
  "scene/open-3": new URL("./pictures/scene/open-3.webp", import.meta.url).href,
  "scene/open-4": new URL("./pictures/scene/open-4.webp", import.meta.url).href,
  "event/foot": new URL("./pictures/event/foot.webp", import.meta.url).href,
  "event/heap": new URL("./pictures/event/heap.webp", import.meta.url).href,
  "event/lick": new URL("./pictures/event/lick.webp", import.meta.url).href,
  "event/stones": new URL("./pictures/event/stones.webp", import.meta.url).href,
  "event/weight": new URL("./pictures/event/weight.webp", import.meta.url).href,
};

/** Which of them the book's painter has made; the others are the bare drawings of older ones, until he has. */
export const PAINTED: ReadonlySet<string> = new Set(["card/cut", "relic/horn", "relic/wedge", "person/lugg", "page/chest-1", "page/chest-shut", "page/her", "page/shop-1", "scene/open-1", "scene/open-2", "scene/open-3", "scene/open-4"]);

/** How wide each is for its height: one shown whole has a frame of its own shape. */
export const SHAPES: Readonly<Record<string, number>> = {
  "card/cut": 1.475,
  "relic/horn": 1.000,
  "relic/wedge": 1.000,
  "person/cheale": 0.504,
  "person/loy": 0.267,
  "person/lugg": 0.636,
  "person/pask": 0.505,
  "person/walkelin": 0.417,
  "page/chest-1": 1.000,
  "page/chest-shut": 1.000,
  "page/her": 0.909,
  "page/rest-1": 1.500,
  "page/shop-1": 0.666,
  "scene/open-1": 2.999,
  "scene/open-2": 2.999,
  "scene/open-3": 2.999,
  "scene/open-4": 2.999,
  "event/foot": 1.500,
  "event/heap": 1.500,
  "event/lick": 1.500,
  "event/stones": 1.500,
  "event/weight": 1.500,
};
