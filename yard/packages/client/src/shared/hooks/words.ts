// The word counter (audit 5.6 items 1 and 2; ui-v2 section 6's rule): every visible text token with a letter in it,
// read from the page as drawn. The owner, 2026-12-04 (BRIEF 5.4): "there are way too many words ... I want the combat
// to be visual. I don't want to read a bunch of language if I don't have to."
//
// A token is counted by where it stands:
// - `rules`: a card's or a relic's rules text (`[data-words=rules]`), reported beside the count;
// - `line`, `tooltip`, `prompt`: a line bubble, an open tooltip (`[role=tooltip]` too) and an action prompt
//   (`[data-words=...]`), counted apart;
// - `cards`: everything else on a card (`[data-card]`): its name, type word, tabs; and a relic's name
//   (`[data-relic-face]`), its text being `rules`;
// - `story`: the story's own text between cases (`[data-words=story]`: a how, a what, a case card's opening), held to
//   its place's word target with the screen's (office-and-city.md §12.1);
// - `screen`: the rest.
// At rest the screen and the cards together are the count the owner's point is measured by. A "block" is a text's
// nearest ancestor that is not inline: no block outside the exempt kinds may hold five words or more. Runs in the page
// (`__yard.words()`, and the graphics loop's checks).

export type WordKind = "screen" | "cards" | "rules" | "line" | "tooltip" | "prompt" | "story";

export type WordCount = {
  /** Visible tokens by kind. */
  readonly words: { readonly [K in WordKind]: readonly string[] };
  /** Blocks of five words or more outside a card's rules, a line, a tooltip and a prompt (audit 5.6 item 1's second clause). */
  readonly long: readonly { readonly text: string; readonly words: number }[];
  /** Elements that carry `data-turn`, and visible text that reads as a turn number or Heat (audit 5.6 item 2). */
  readonly clock: readonly string[];
};

/** At rest: the screen's words and the cards' names and type words (ui-v2 section 6's "screen + cards"). */
export const atRest = (c: WordCount): number => c.words.screen.length + c.words.cards.length;

/** The most words at rest on a fight screen (audit 5.6 item 1). */
export const MAX_AT_REST = 30;

/**
 * The places between cases (office-and-city.md §12.1), the story's words counted with the screen's: the office on
 * day 2 (run bar, caption and up to three passages), the map at rest (its district names, building signs and day
 * line), a district (name, tag and up to six hooks), the close scene (speaker, how, hands and what), the walk home,
 * the case file (the board's lead cards, 90 for four leads) and the opening's beats (a panel's lines, 30). The card before a
 * case is gone (BUILD-WORDS W3): a case no lead card named shows its name over the fight, the fight's own words.
 */
// The opening's beat holds its panel's lines as the words table writes them (WORDS.md rule 6: budget the screen, never
// the sentence): Ida's 27 words on panel 3, her line and Augie's under it on panel 4 (22), a cold open's freeze line.
const HUB_TARGETS = { office: 115, map: 45, district: 80, close: 85, walk: 10, file: 90, prologue: 30 } as const;

/**
 * The screens between fights (screen R4, 2026-12-05): the most words each may show at rest beyond card and relic
 * text, the run bar's included. The board's 90 is for four leads ("at most 90 words at rest with four leads, the hooks
 * included"); each lead past four may bring its name, its hook and FOLLOW, at most 18 more. Study's 8 is "no words
 * but card text and at most eight more". The new run's 40 is this run's own (the story's epigraph is 22). Measured
 * before: board 253 to 376, Study 152 to 229, the Fence about 90, a reward 33 to 55, the summary 164, the title 42.
 */
export const RUN_TARGETS = { board: 90, study: 8, fence: 40, reward: 20, over: 60, title: 20, newRun: 40, ...HUB_TARGETS } as const;
export type RunScreenKind = keyof typeof RUN_TARGETS;

/** A run screen's target for what it shows now; the board's grows by a lead's words past four leads. */
export function runTarget(kind: RunScreenKind, leads = 0): number {
  return kind === "board" || kind === "file" ? RUN_TARGETS[kind] + 18 * Math.max(0, leads - 4) : RUN_TARGETS[kind];
}

/** What a run screen's target counts: the screen's words and the story's, a card's and a relic's own words apart. */
export const runWords = (c: WordCount): number => c.words.screen.length + c.words.story.length;

export function countWords(doc: Document = document, root: Element = doc.body): WordCount {
  const view = doc.defaultView!;
  const vw = view.innerWidth;
  const vh = view.innerHeight;
  const tokens = (t: string): string[] => t.split(/\s+/).filter((w) => /\p{L}/u.test(w));
  const kindOf = (el: Element): WordKind => {
    const tagged = el.closest<HTMLElement>("[data-words]");
    if (tagged !== null) return tagged.dataset["words"] as WordKind;
    if (el.closest("[role=tooltip]") !== null) return "tooltip";
    if (el.closest("[data-card], [data-relic-face]") !== null) return "cards";
    return "screen";
  };
  /** The part of a rect left after every clipping ancestor (overflow, clip) cuts it. */
  const clipped = (r: DOMRect, el: Element): { w: number; h: number } => {
    let l = Math.max(0, r.left);
    let t = Math.max(0, r.top);
    let ri = Math.min(vw, r.right);
    let b = Math.min(vh, r.bottom);
    for (let e: Element | null = el; e !== null && e !== doc.documentElement; e = e.parentElement) {
      const s = view.getComputedStyle(e);
      if (s.overflowX === "visible" && s.overflowY === "visible" && s.clip === "auto") continue;
      const c = e.getBoundingClientRect();
      l = Math.max(l, c.left);
      t = Math.max(t, c.top);
      ri = Math.min(ri, c.right);
      b = Math.min(b, c.bottom);
    }
    return { w: ri - l, h: b - t };
  };
  // The hand's cards in the order they are drawn, each over those before it: a word under a later card is not seen
  // (screen look 5, defect 8, 2026-12-05: a fanned hand of nine counted every name and type its neighbours cover).
  const hand = [...doc.querySelectorAll<HTMLElement>("[data-hand-uid]")].map((el) => ({ el, z: Number(view.getComputedStyle(el).zIndex) || 0, r: el.getBoundingClientRect() }));
  const covered = (el: Element, r: DOMRect): boolean => {
    const card = el.closest("[data-hand-uid]");
    const mine = hand.find((h) => h.el === card);
    if (mine === undefined) return false;
    const x = (r.left + r.right) / 2;
    const y = (r.top + r.bottom) / 2;
    return hand.some((h) => h.z > mine.z && x > h.r.left && x < h.r.right && y > h.r.top && y < h.r.bottom);
  };
  const visible = (node: Text): boolean => {
    const el = node.parentElement;
    if (el === null || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const range = doc.createRange();
    range.selectNodeContents(node);
    return [...range.getClientRects()].some((r) => {
      const c = clipped(r, el);
      return c.w >= 2 && c.h >= 2 && !covered(el, r);
    });
  };
  const blockOf = (el: Element): Element => {
    let e: Element = el;
    while (e.parentElement !== null && view.getComputedStyle(e).display.startsWith("inline")) e = e.parentElement;
    return e;
  };
  const words: Record<WordKind, string[]> = { screen: [], cards: [], rules: [], line: [], tooltip: [], prompt: [], story: [] };
  const blocks = new Map<Element, string[]>();
  const clock: string[] = [];
  for (const el of doc.querySelectorAll("[data-turn]")) clock.push(`data-turn on <${el.tagName.toLowerCase()}>`);
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n !== null; n = walker.nextNode()) {
    const node = n as Text;
    const t = tokens(node.data);
    if (t.length === 0 || node.parentElement === null || node.parentElement.closest("script, style, noscript") !== null || !visible(node)) continue;
    const kind = kindOf(node.parentElement);
    words[kind].push(...t);
    // A card's or relic's rules text may name a turn ("if it is turn 1"): a rule, not a count of turns.
    if (kind !== "rules" && (/\bturn\s*\d+\b/i.test(node.data) || /\bheat\b/i.test(node.data))) clock.push(`"${node.data.trim()}"`);
    // A step's name is the case's own text, as a card's is (screen look 5, 2026-12-05: "Off at the car barn" is the
    // step's name, not the screen's sentence); so is the case's name over its first frame (W3: "Last Call at the Gilded
    // Bell"). Each counts, and is no block.
    if ((kind === "screen" || kind === "cards") && node.parentElement.closest(".enc-tile-name, .case-name") === null) {
      const b = blockOf(node.parentElement);
      blocks.set(b, [...(blocks.get(b) ?? []), ...t]);
    }
  }
  const long = [...blocks.values()].filter((w) => w.length >= 5).map((w) => ({ text: w.join(" "), words: w.length }));
  return { words, long, clock };
}
