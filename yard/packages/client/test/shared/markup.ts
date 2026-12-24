// What stands on a page as words and as pictures, read out of its markup: each run of text and each picture with the
// elements round it, so that a test can ask whose words they are and what explains them.

/** An element's opening tag: its name and its attributes. */
export type Tag = { readonly name: string; readonly attrs: Readonly<Record<string, string>> };
/** Something on the page, and the elements it stands in, the outermost first. */
export type Stands = { readonly text: string; readonly up: readonly Tag[] };

const VOID = new Set(["br", "hr", "img", "input", "link", "meta", "source"]);
const unescape = (s: string): string => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

function walk(markup: string, on: { readonly text?: (text: string, up: readonly Tag[]) => void; readonly tag?: (tag: Tag, up: readonly Tag[]) => void }): void {
  const up: Tag[] = [];
  for (const m of markup.matchAll(/<\/([a-zA-Z][a-zA-Z0-9]*)>|<([a-zA-Z][a-zA-Z0-9]*)((?:\s[^<>]*?)?)(\/?)>|([^<]+)/g)) {
    if (m[1] !== undefined) {
      while (up.length > 0 && up.pop()!.name !== m[1]);
    } else if (m[2] !== undefined) {
      const tag: Tag = { name: m[2], attrs: Object.fromEntries([...(m[3] ?? "").matchAll(/([a-zA-Z-]+)(?:="([^"]*)")?/g)].map((a) => [a[1]!, unescape(a[2] ?? "")])) };
      on.tag?.(tag, up);
      if (m[4] !== "/" && !VOID.has(m[2])) up.push(tag);
    } else if (m[5] !== undefined && m[5].trim() !== "") on.text?.(unescape(m[5].trim()), [...up]);
  }
}

/** Whether it is drawn at all. */
const shown = (up: readonly Tag[]): boolean => !up.some((t) => t.name === "style" || t.name === "script" || /visibility: ?hidden|display: ?none/.test(t.attrs["style"] ?? ""));

/** Every run of text on the page with a letter in it. */
export function textsOf(markup: string): Stands[] {
  const out: Stands[] = [];
  walk(markup, { text: (text, up) => void (/\p{L}/u.test(text) && shown(up) && out.push({ text, up })) });
  return out;
}

/** Every symbol, trait and thing drawn on the page, by its name. */
export function picturesOf(markup: string): Stands[] {
  const out: Stands[] = [];
  walk(markup, { tag: (t, up) => {
    const name = t.attrs["data-sym"] ?? t.attrs["data-drawing"] ?? t.attrs["data-trait-glyph"];
    if (name !== undefined && shown(up)) out.push({ text: name, up: [...up] });
  } });
  return out;
}

/** Whatever is pressed or explains itself: every button and every anchor of a tooltip, itself the last of `up`. */
export function pressedOf(markup: string): Stands[] {
  const out: Stands[] = [];
  walk(markup, { tag: (t, up) => {
    if ((t.name === "button" || t.attrs["data-tip"] !== undefined) && shown([...up, t])) out.push({ text: t.attrs["aria-label"] ?? t.name, up: [...up, t] });
  } });
  return out;
}

/** Whether a pointer gets through to it, by the styles written on it and on what it stands in: the innermost that says either way. */
export const reached = (s: Stands): boolean => s.up.map((t) => /pointer-events: ?(\w+)/.exec(t.attrs["style"] ?? "")?.[1]).findLast((v) => v !== undefined) !== "none";

/** Whether one of the elements round it is of this class, or carries this attribute (with this value). */
export const inClass = (s: Stands, ...names: readonly string[]): boolean => s.up.some((t) => (t.attrs["class"] ?? "").split(" ").some((c) => names.includes(c)));
export const inAttr = (s: Stands, name: string, value?: string): boolean => s.up.some((t) => t.attrs[name] !== undefined && (value === undefined || t.attrs[name] === value));
/** Where it stands, for a failure's own words. */
export const placeOf = (s: Stands): string => s.up.slice(-4).map((t) => [t.name, ...Object.entries(t.attrs).filter(([k]) => /^(class|data-(?!tip|words)[a-z-]+)$/.test(k)).slice(0, 2).map(([k, v]) => `${k}=${v.slice(0, 30)}`)].join(".")).join(" > ");
