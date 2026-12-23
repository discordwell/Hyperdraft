// Written by tools/plates.mjs. Do not edit.

/** The pictures the pages draw, by the art table's key: `card/<id>`, `relic/<id>`, `jar/<id>`, `page/<name>`, `scene/<id>`, `event/<id>`, `person/<id>`. */
export const PLATES: Readonly<Record<string, string>> = {
  "event/foot": new URL("./pictures/event/foot.webp", import.meta.url).href,
  "event/heap": new URL("./pictures/event/heap.webp", import.meta.url).href,
  "event/lick": new URL("./pictures/event/lick.webp", import.meta.url).href,
  "event/stones": new URL("./pictures/event/stones.webp", import.meta.url).href,
  "event/weight": new URL("./pictures/event/weight.webp", import.meta.url).href,
  "page/chest-1": new URL("./pictures/page/chest-1.webp", import.meta.url).href,
  "page/her": new URL("./pictures/page/her.webp", import.meta.url).href,
  "page/rest-1": new URL("./pictures/page/rest-1.webp", import.meta.url).href,
  "page/shop-1": new URL("./pictures/page/shop-1.webp", import.meta.url).href,
  "person/cheale": new URL("./pictures/person/cheale.webp", import.meta.url).href,
  "person/loy": new URL("./pictures/person/loy.webp", import.meta.url).href,
  "person/lugg": new URL("./pictures/person/lugg.webp", import.meta.url).href,
  "person/pask": new URL("./pictures/person/pask.webp", import.meta.url).href,
  "person/walkelin": new URL("./pictures/person/walkelin.webp", import.meta.url).href,
  "scene/open-1": new URL("./pictures/scene/open-1.webp", import.meta.url).href,
  "scene/open-4": new URL("./pictures/scene/open-4.webp", import.meta.url).href,
};

/** Which of them the book's painter has made; the others are the bare drawings of older ones, until he has. */
export const PAINTED: ReadonlySet<string> = new Set(["page/her"]);
