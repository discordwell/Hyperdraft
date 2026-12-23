/**
 * The words on a rendered screen, counted by the rule of docs/draft-door/PLAN.md §3.2: a word is a
 * whitespace-separated token that contains a letter, so numbers, "4/2", "⌑2" and icons are not words.
 *
 * Visible means not inside `hidden`, `aria-hidden="true"`, `role="tooltip"`, the open Inspector
 * (`data-inspector`), `script`, `style`, `template` or `noscript`, and not under an inline
 * `display: none` or `visibility: hidden`. happy-dom has no layout, so the viewport and clipping are
 * not measured here; the real-browser counts belong to the BROWSER units.
 *
 * Text is tokenized per run of adjacent text nodes in one element, so `{name}'s turn` counts as two
 * words, and every element boundary separates tokens.
 *
 * A card face is the nearest `data-card` ancestor and a log line the nearest `data-log-line`
 * ancestor. A log line is held to its own budget and is not counted in the screen's: the log of both
 * seats is visible by default (§3.3 item 2), and at the play notes' rate it would fill the 40 words
 * outside card faces on its own.
 */

export const WORD_BUDGETS = {
  /** A card face at rest, its name included (§3.2 rule 1). */
  face: 8,
  /** Every word on the board at rest, card faces included (§3.2 rule 5). */
  screen: 100,
  /** The board's words outside card faces (§3.2 rule 5). */
  outsideFaces: 40,
  /** One log line (§3.2 rule 7). */
  logLine: 8,
  /** One introduction screen (§3.4). */
  introScreen: 60,
} as const;

export interface FaceWords {
  /** The face's `data-card` value. */
  id: string;
  words: string[];
}

export interface LogLineWords {
  text: string;
  words: string[];
}

export interface WordCount {
  /** One entry per card face, in document order. */
  faces: FaceWords[];
  /** Words outside every card face and log line. */
  outside: string[];
  /** One entry per log line, in document order. */
  logLines: LogLineWords[];
  /** The screen's count: the faces' words and the words outside them. Log lines are apart. */
  total: number;
}

const INVISIBLE = '[hidden], [aria-hidden="true"], [role="tooltip"], [data-inspector], script, style, template, noscript';

/** The tokens of `text` that contain a letter. */
export function wordsIn(text: string): string[] {
  return text.split(/\s+/).filter((token) => /\p{L}/u.test(token));
}

function isVisible(el: Element): boolean {
  if (el.closest(INVISIBLE)) return false;
  for (let e: Element | null = el; e; e = e.parentElement) {
    const style = (e as HTMLElement).style;
    if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
  }
  return true;
}

/**
 * Each run of adjacent text nodes under `root`, with the element that holds it, in document order.
 * A plain walk: happy-dom 15's TreeWalker yields no text nodes.
 */
function textRuns(root: Element): { el: Element; text: string }[] {
  const runs: { el: Element; text: string }[] = [];
  const walk = (el: Element) => {
    let run: { el: Element; text: string } | null = null;
    for (const node of Array.from(el.childNodes)) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (!run) runs.push((run = { el, text: '' }));
        run.text += node.nodeValue ?? '';
      } else {
        run = null;
        if (node.nodeType === Node.ELEMENT_NODE) walk(node as Element);
      }
    }
  };
  walk(root);
  return runs;
}

export function countWords(root: Element): WordCount {
  const faces = new Map<Element, FaceWords>();
  const lines = new Map<Element, LogLineWords>();
  const outside: string[] = [];
  for (const { el, text } of textRuns(root)) {
    const words = wordsIn(text);
    if (words.length === 0 || !isVisible(el)) continue;
    const holder = el.closest('[data-card], [data-log-line]');
    if (holder && holder.hasAttribute('data-card')) {
      const face = faces.get(holder) ?? { id: holder.getAttribute('data-card') ?? '', words: [] };
      face.words.push(...words);
      faces.set(holder, face);
    } else if (holder) {
      const line = lines.get(holder) ?? { text: (holder.textContent ?? '').replace(/\s+/g, ' ').trim(), words: [] };
      line.words.push(...words);
      lines.set(holder, line);
    } else {
      outside.push(...words);
    }
  }
  const faceList = [...faces.values()];
  const total = outside.length + faceList.reduce((sum, face) => sum + face.words.length, 0);
  return { faces: faceList, outside, logLines: [...lines.values()], total };
}

/** Every place under `root` that holds text or an attribute value, hidden ones and template content included. */
function haystacks(root: Element): { where: string; text: string }[] {
  const found: { where: string; text: string }[] = [{ where: 'text', text: root.textContent ?? '' }];
  const elements = (scope: ParentNode): Element[] => [...scope.querySelectorAll('*')];
  const all = [root, ...elements(root)];
  for (const template of all.filter((el): el is HTMLTemplateElement => el.tagName === 'TEMPLATE')) {
    found.push({ where: 'template text', text: template.content.textContent ?? '' });
    all.push(...elements(template.content));
  }
  for (const el of all) {
    for (const attr of Array.from(el.attributes)) {
      found.push({ where: `the ${attr.name} attribute of <${el.tagName.toLowerCase()}>`, text: attr.value });
    }
  }
  return found;
}

const squeeze = (s: string): string => s.replace(/\s+/g, '');

/**
 * One plain message for each card face, screen or log line over its budget, and for each flavor
 * string found anywhere under `root`: in text, hidden text or an attribute value. At rest, flavor is
 * never in the DOM at all. Whitespace is ignored when matching, so a flavor split across elements is
 * still found.
 */
export function checkAtRest(root: Element, options: { flavors?: readonly string[] } = {}): string[] {
  const problems: string[] = [];
  const count = countWords(root);
  for (const face of count.faces) {
    if (face.words.length > WORD_BUDGETS.face) {
      problems.push(`Card face ${face.id} has ${face.words.length} words (budget ${WORD_BUDGETS.face}): ${face.words.join(' ')}`);
    }
  }
  if (count.total > WORD_BUDGETS.screen) {
    problems.push(`The screen has ${count.total} words (budget ${WORD_BUDGETS.screen}).`);
  }
  if (count.outside.length > WORD_BUDGETS.outsideFaces) {
    problems.push(
      `The screen has ${count.outside.length} words outside card faces (budget ${WORD_BUDGETS.outsideFaces}): ${count.outside.join(' ')}`,
    );
  }
  for (const line of count.logLines) {
    if (line.words.length > WORD_BUDGETS.logLine) {
      problems.push(`A log line has ${line.words.length} words (budget ${WORD_BUDGETS.logLine}): ${line.text}`);
    }
  }
  const places = haystacks(root).map((place) => ({ ...place, text: squeeze(place.text) }));
  for (const flavor of options.flavors ?? []) {
    const needle = squeeze(flavor);
    if (needle === '') continue;
    const place = places.find((p) => p.text.includes(needle));
    if (place) problems.push(`Flavor is in the DOM at rest, in ${place.where}: "${flavor}"`);
  }
  return problems;
}
