// The markup React renders, read back as elements: for the tests that ask of every control and every sign on a page what
// it says (tips.test.tsx, signs.test.tsx).

/** An element of rendered markup: its tag, its attributes, the element it stands in, those in it, and its words (theirs in it). */
export type El = { readonly tag: string; readonly attrs: Readonly<Record<string, string>>; readonly parent: El | null; readonly kids: El[]; text: string };

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr", "path", "circle", "rect", "ellipse", "line", "polyline", "polygon", "use", "stop"]);

/** The elements of the markup React renders, each with its parent and children, in document order. */
export function elements(markup: string): El[] {
  const out: El[] = [];
  let at: El = { tag: "#root", attrs: {}, parent: null, kids: [], text: "" };
  for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (m[5] !== undefined) {
      for (let e: El | null = at; e !== null; e = e.parent) e.text += m[5];
      continue;
    }
    if (m[1] === "/") {
      // React closes an svg leaf (`<path ...></path>`), which opened nothing: its close pops nothing (ask T7-tips-parser:
      // popping it stood a card's later parts beside the button that holds the card, so a control read as bare).
      if (!VOID.has(m[2]!.toLowerCase())) at = at.parent ?? at;
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const a of m[3]!.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) attrs[a[1]!] = a[2] ?? "";
    const el: El = { tag: m[2]!.toLowerCase(), attrs, parent: at, kids: [], text: "" };
    at.kids.push(el);
    out.push(el);
    if (!VOID.has(el.tag) && m[4] !== "/") at = el;
  }
  return out;
}
