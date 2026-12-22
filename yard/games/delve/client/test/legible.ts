// Words against what they sit on, measured off a page's markup (ADDENDUM-15 item 1, 2026-12-20). A page rendered to
// static markup is read with the stylesheets the shell installs (theme/css.ts `skinCss`, ui/card/style.ts `CARD_CSS`):
// each run of words gets its computed ink and the fill under it, the nearest fill among its own elements and the page's
// ground under all, every opacity on the way composited in, and the WCAG 2.2 contrast ratio of the two. The floor is
// WCAG's AA (1.4.3): 4.5 to 1, or 3 to 1 for large words (24 px and up).
//
// A scene drawn behind the page is no element over which the words stand: a test names its inks (`behind`), and words
// with no fill of the page's own under them are held against the worst of them. What it does not read: an image under
// the words, words inside an SVG or a canvas, and words a covered (`inert`) part of the page holds. The words of a
// control that cannot be pressed now, and words inside a picture (`role="img"`, its label the words it says), are
// measured and marked `off`: WCAG 1.4.3 holds an inactive control's words and a picture's incidental words to no ratio.

type Rgba = readonly [number, number, number, number];

type El = { readonly tag: string; readonly attrs: ReadonlyMap<string, string>; readonly kids: Node[]; readonly up: El | null };
type Node = El | { readonly text: string };

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const UNREAD = new Set(["svg", "canvas", "style", "script", "title", "noscript", "template"]);

const unescape = (s: string): string =>
  s.replace(/&(#x[0-9a-f]+|#[0-9]+|amp|quot|lt|gt|apos|nbsp);/gi, (_, e: string) => {
    const k = e.toLowerCase();
    if (k.startsWith("#x")) return String.fromCodePoint(parseInt(k.slice(2), 16));
    if (k.startsWith("#")) return String.fromCodePoint(parseInt(k.slice(1), 10));
    return ({ amp: "&", quot: '"', lt: "<", gt: ">", apos: "'", nbsp: "\u00a0" } as Record<string, string>)[k]!;
  });

/** The markup as a tree, under the document's own html, body and #root, as the shell's page stands in a browser. */
function parse(markup: string): El {
  const html: El = { tag: "html", attrs: new Map(), kids: [], up: null };
  const body: El = { tag: "body", attrs: new Map(), kids: [], up: html };
  const root: El = { tag: "div", attrs: new Map([["id", "root"]]), kids: [], up: body };
  html.kids.push(body);
  body.kids.push(root);
  let at = root;
  const token = /<!--[\s\S]*?-->|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:\s+[^\s"'>/=]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/g;
  for (const m of markup.matchAll(token)) {
    const [, close, open, attrText, selfClose, text] = m;
    if (close !== undefined) {
      if (at.tag !== close.toLowerCase()) throw new Error(`markup closes <${close}> inside <${at.tag}>`);
      at = at.up!;
    } else if (open !== undefined) {
      const attrs = new Map<string, string>();
      for (const a of (attrText ?? "").matchAll(/([^\s"'>/=]+)(?:="([^"]*)")?/g)) attrs.set(a[1]!.toLowerCase(), unescape(a[2] ?? ""));
      const el: El = { tag: open.toLowerCase(), attrs, kids: [], up: at };
      at.kids.push(el);
      if (selfClose !== "/" && !VOID.has(el.tag)) at = el;
    } else if (text !== undefined) at.kids.push({ text: unescape(text) });
  }
  if (at !== root) throw new Error(`markup leaves <${at.tag}> open`);
  return html;
}

// ---- the stylesheets -------------------------------------------------------------------------------------------------

type Simple = { readonly tag: string | null; readonly ids: string[]; readonly classes: string[]; readonly attrs: [string, string | null][]; readonly disabled: boolean; readonly not: Complex[]; readonly has: Complex[] };
/** A selector as its compounds, rightmost last, each with the combinator to its left (" " or ">"). */
type Complex = readonly { readonly s: Simple; readonly by: " " | ">" }[];
type Rule = { readonly sel: Complex; readonly spec: number; readonly order: number; readonly decls: ReadonlyMap<string, string> };

/** Splits at `sep` outside brackets and quotes. */
function split(s: string, sep: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (c === sep && depth === 0) {
      out.push(s.slice(from, i));
      from = i + 1;
    }
  }
  out.push(s.slice(from));
  return out.map((x) => x.trim()).filter((x) => x !== "");
}

function decls(body: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const d of split(body, ";")) {
    const i = d.indexOf(":");
    if (i > 0) out.set(d.slice(0, i).trim().toLowerCase(), d.slice(i + 1).replace(/!important\s*$/, "").trim());
  }
  return out;
}

/** A compound selector, or null for one that holds only in a passing state (`:hover`, `:focus-visible`, `::before`). */
function simple(src: string): Simple | null {
  const s: { tag: string | null; ids: string[]; classes: string[]; attrs: [string, string | null][]; disabled: boolean; not: Complex[]; has: Complex[] } = { tag: null, ids: [], classes: [], attrs: [], disabled: false, not: [], has: [] };
  let rest = src;
  const tag = /^(\*|[a-zA-Z][\w-]*)/.exec(rest);
  if (tag !== null) {
    s.tag = tag[1] === "*" ? null : tag[1]!.toLowerCase();
    rest = rest.slice(tag[0].length);
  }
  while (rest !== "") {
    let m: RegExpExecArray | null;
    if ((m = /^\.([\w-]+)/.exec(rest)) !== null) s.classes.push(m[1]!);
    else if ((m = /^#([\w-]+)/.exec(rest)) !== null) s.ids.push(m[1]!);
    else if ((m = /^\[([\w-]+)(?:="([^"]*)")?\]/.exec(rest)) !== null) s.attrs.push([m[1]!.toLowerCase(), m[2] ?? null]);
    else if ((m = /^:disabled/.exec(rest)) !== null) s.disabled = true;
    else if ((m = /^:(not|has)\(/.exec(rest)) !== null) {
      let depth = 1;
      let i = m[0].length;
      for (; depth > 0; i++) depth += rest[i] === "(" ? 1 : rest[i] === ")" ? -1 : 0;
      const inner = complex(rest.slice(m[0].length, i - 1));
      if (inner === null) return null;
      (m[1] === "not" ? s.not : s.has).push(inner);
      rest = rest.slice(i);
      continue;
    } else return null;
    rest = rest.slice(m[0].length);
  }
  return s;
}

/**
 * A selector's compounds and the `>` between them, in order. What stands inside brackets is its compound's own: cut there,
 * `:not([data-region="page-rules"] *)` lost the bracket that ends it, and the search for that bracket never ended
 * (2026-12-22, once the shell's own css held such a rule: this game's suite ran until it was stopped).
 */
function compounds(src: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let part = "";
  const end = () => {
    if (part !== "") out.push(part);
    part = "";
  };
  for (const c of src) {
    if (c === "(" || c === "[") depth++;
    if (c === ")" || c === "]") depth--;
    if (depth > 0 || !/[\s>]/.test(c)) part += c;
    else {
      end();
      if (c === ">") out.push(c);
    }
  }
  end();
  return out;
}

function complex(src: string): Complex | null {
  const parts = compounds(src);
  const out: { s: Simple; by: " " | ">" }[] = [];
  let by: " " | ">" = " ";
  for (const p of parts) {
    if (p === ">") {
      by = ">";
      continue;
    }
    const s = simple(p);
    if (s === null) return null;
    out.push({ s, by });
    by = " ";
  }
  return out;
}

const specOf = (c: Complex): number =>
  c.reduce((n, { s }) => n + s.ids.length * 10000 + (s.classes.length + s.attrs.length + (s.disabled ? 1 : 0)) * 100 + (s.tag === null ? 0 : 1) + Math.max(0, ...[...s.not, ...s.has].map(specOf)), 0);

/** The stylesheet's custom properties at :root, and its rules that hold at rest, outside any at-rule. */
function sheet(css: string): { readonly vars: ReadonlyMap<string, string>; readonly rules: readonly Rule[] } {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const vars = new Map<string, string>();
  const rules: Rule[] = [];
  let i = 0;
  while (i < src.length) {
    const open = src.indexOf("{", i);
    if (open < 0) break;
    const head = src.slice(i, open).trim();
    let depth = 1;
    let j = open + 1;
    for (; depth > 0 && j < src.length; j++) depth += src[j] === "{" ? 1 : src[j] === "}" ? -1 : 0;
    const body = src.slice(open + 1, j - 1);
    i = j;
    if (head.startsWith("@")) continue;
    const d = decls(body);
    for (const sel of split(head, ",")) {
      if (sel === ":root") for (const [k, v] of d) if (k.startsWith("--")) vars.set(k, v);
      const c = complex(sel);
      if (c !== null && c.length > 0) rules.push({ sel: c, spec: specOf(c), order: rules.length, decls: d });
    }
  }
  return { vars, rules };
}

// ---- matching --------------------------------------------------------------------------------------------------------

const classesOf = (el: El): string[] => (el.attrs.get("class") ?? "").split(/\s+/).filter((x) => x !== "");

function matchSimple(el: El, s: Simple): boolean {
  if (s.tag !== null && el.tag !== s.tag) return false;
  if (s.ids.some((id) => el.attrs.get("id") !== id)) return false;
  const cls = classesOf(el);
  if (s.classes.some((c) => !cls.includes(c))) return false;
  if (s.attrs.some(([k, v]) => !el.attrs.has(k) || (v !== null && el.attrs.get(k) !== v))) return false;
  if (s.disabled && !(["button", "input", "select", "textarea"].includes(el.tag) && el.attrs.has("disabled"))) return false;
  if (s.not.some((c) => matches(el, c))) return false;
  if (s.has.some((c) => !below(el).some((d) => matches(d, c)))) return false;
  return true;
}

const below = (el: El): El[] => el.kids.flatMap((k) => ("tag" in k ? [k, ...below(k)] : []));

function matches(el: El, c: Complex, last = c.length - 1): boolean {
  const part = c[last];
  if (part === undefined) return true;
  if (!matchSimple(el, part.s)) return false;
  if (last === 0) return true;
  if (part.by === ">") return el.up !== null && matches(el.up, c, last - 1);
  for (let up = el.up; up !== null; up = up.up) if (matches(up, c, last - 1)) return true;
  return false;
}

// ---- computed style --------------------------------------------------------------------------------------------------

type Computed = { readonly vars: ReadonlyMap<string, string>; readonly color: Rgba; readonly fill: Rgba | "picture" | null; readonly opacity: number; readonly hidden: boolean; readonly none: boolean; readonly size: number };

function colour(v: string): Rgba | null {
  const s = v.trim().toLowerCase();
  if (s === "transparent") return [0, 0, 0, 0];
  if (s === "white") return [255, 255, 255, 1];
  if (s === "black") return [0, 0, 0, 1];
  let m = /^#([0-9a-f]{3,8})$/.exec(s);
  if (m !== null) {
    const h = m[1]!;
    const x = h.length <= 4 ? [...h].map((c) => c + c).join("") : h;
    return [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16), x.length === 8 ? parseInt(x.slice(6, 8), 16) / 255 : 1];
  }
  m = /^rgba?\(([^)]*)\)$/.exec(s);
  if (m !== null) {
    const n = m[1]!.split(/[\s,/]+/).filter((x) => x !== "").map(Number);
    return [n[0]!, n[1]!, n[2]!, n[3] ?? 1];
  }
  // A ground let through in part: the shell's opened deck over the page (ui/TakeOut.tsx).
  m = /^color-mix\(in srgb,\s*(.+?)\s+([\d.]+)%,\s*transparent\)$/.exec(s);
  const of = m === null ? null : colour(m[1]!);
  return of === null ? null : [of[0], of[1], of[2], (of[3] * Number(m![2])) / 100];
}

/** `v` with every `var(--x[, fallback])` read from `vars`. */
function resolve(v: string, vars: ReadonlyMap<string, string>): string {
  for (let n = 0; n < 20 && v.includes("var("); n++)
    v = v.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*))?\)/g, (_, k: string, fb?: string) => vars.get(k) ?? fb ?? "");
  return v;
}

function styleOf(el: El): Map<string, string> {
  return decls(el.attrs.get("style") ?? "");
}

function compute(el: El, up: Computed | null, rules: readonly Rule[], rootVars: ReadonlyMap<string, string>): Computed {
  const won = new Map<string, { spec: number; order: number; v: string }>();
  for (const r of rules) {
    if (!matches(el, r.sel)) continue;
    for (const [k, v] of r.decls) {
      const was = won.get(k);
      if (was === undefined || r.spec > was.spec || (r.spec === was.spec && r.order >= was.order)) won.set(k, { spec: r.spec, order: r.order, v });
    }
  }
  const d = new Map<string, string>([...won].map(([k, w]) => [k, w.v]));
  for (const [k, v] of styleOf(el)) d.set(k, v);
  const vars = new Map(up?.vars ?? rootVars);
  for (const [k, v] of d) if (k.startsWith("--")) vars.set(k, v);
  const read = (k: string): string | undefined => {
    const v = d.get(k);
    return v === undefined ? undefined : resolve(v, vars).trim();
  };
  const parentColor = up?.color ?? [0, 0, 0, 1];
  const c = read("color");
  const color = c === undefined || c === "inherit" ? parentColor : c === "currentcolor" || c === "currentColor" ? parentColor : (colour(c) ?? parentColor);
  const b = read("background-color") ?? read("background");
  let fill: Rgba | "picture" | null = null;
  if (b !== undefined && b !== "" && b !== "none") {
    if (/gradient\(|url\(/.test(b)) fill = "picture";
    else if (/^currentcolor$/i.test(b)) fill = color;
    else fill = colour(b.split(/\s+(?![^(]*\))/)[0]!) ?? null;
  }
  // A backing drawn as an SVG under the element's words, its first child laid over the whole of it (the shell's card
  // face, Card.tsx: its fill one path in `--card`).
  const first = el.kids.find((k): k is El => "tag" in k);
  if ((fill === null || fill[3] === 0) && first?.tag === "svg" && /position:\s*absolute/.test(first.attrs.get("style") ?? "") && /inset:\s*0/.test(first.attrs.get("style") ?? "")) {
    const path = first.kids.find((k): k is El => "tag" in k && k.tag === "path");
    const paint = path === undefined ? undefined : (styleOf(path).get("fill") ?? path.attrs.get("fill"));
    const backing = paint === undefined ? null : colour(resolve(paint, vars));
    if (backing !== null) fill = backing;
  }
  const o = read("opacity");
  const vis = read("visibility");
  const fs = read("font-size");
  const parentSize = up?.size ?? 16;
  const size = fs === undefined ? parentSize : fs.endsWith("px") ? parseFloat(fs) : fs.endsWith("em") ? parseFloat(fs) * parentSize : fs.endsWith("%") ? (parseFloat(fs) / 100) * parentSize : parentSize;
  return { vars, color, fill, opacity: o === undefined ? 1 : Number(o), hidden: vis === undefined || vis === "inherit" ? (up?.hidden ?? false) : vis === "hidden" || vis === "collapse", none: read("display") === "none", size };
}

// ---- compositing and the ratio ---------------------------------------------------------------------------------------

type Rgb = readonly [number, number, number];
const over = (top: Rgba, under: Rgb): Rgb => [0, 1, 2].map((i) => top[i]! * top[3] + under[i]! * (1 - top[3])) as unknown as Rgb;
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [0, 1, 2].map((i) => a[i]! * t + b[i]! * (1 - t)) as unknown as Rgb;
const lin = (v: number): number => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const lum = (c: Rgb): number => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
/** The WCAG 2.2 contrast ratio of two opaque colours. */
export const contrast = (a: Rgb, b: Rgb): number => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};
const hex = (c: Rgb): string => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();

/**
 * A run of words as drawn: its ink and the paint under it, composited, their ratio, and the floor WCAG AA sets it. `bare`:
 * no element of the page fills under it, so it stands on what is behind the page (its ground, or `behind`).
 */
export type Run = { readonly text: string; readonly ink: string; readonly under: string; readonly ratio: number; readonly floor: number; readonly off: boolean; readonly picture: boolean; readonly bare: boolean };

/** The ink and the paint under it of words in `color` down `layers` (html first), over `base` at the page's root. */
function paint(layers: readonly Computed[], color: Rgba, base: Rgb | null): { readonly ink: Rgb; readonly back: Rgb } {
  // Down the chain: each fill over what is under it; then back up, each opacity mixing its part over what was under it.
  let under: Rgb = [255, 255, 255];
  const unders: Rgb[] = [];
  layers.forEach((x, i) => {
    unders.push(under);
    if (x.fill !== null && x.fill !== "picture") under = over(x.fill, under);
    if (i === ROOT && base !== null) under = base;
  });
  let ink = over(color, under);
  let back = under;
  for (let i = layers.length - 1; i >= 0; i--) {
    const a = layers[i]!.opacity;
    if (a < 1) {
      ink = mix(ink, unders[i]!, a);
      back = mix(back, unders[i]!, a);
    }
  }
  return { ink, back };
}

/** The place of the page's root (#root) in a chain: html, body, #root. */
const ROOT = 2;

/**
 * Every run of words `markup` draws (letters or digits), read with `css`, its ink and the paint under it. Words inside a
 * disabled control or a picture are `off`; words over a picture fill of their own elements are `picture` (their ratio is against the
 * fill under the picture). `behind`: the inks of a picture drawn behind the page (a scene), any of which may stand under
 * a bare run; its ratio is then its least against them.
 */
export function wordsOn(markup: string, css: string, behind: readonly string[] = []): Run[] {
  const { vars, rules } = sheet(css);
  const under = behind.map((h) => colour(h)!).map((c) => [c[0], c[1], c[2]] as Rgb);
  const runs: Run[] = [];
  const walk = (el: El, up: Computed | null, chain: readonly { readonly c: Computed; readonly el: El }[]) => {
    if (UNREAD.has(el.tag) || el.attrs.has("inert")) return;
    const c = compute(el, up, rules, vars);
    if (c.none) return;
    const at = [...chain, { c, el }];
    if (classesOf(el).includes("sr-only")) return;
    for (const k of el.kids) {
      if ("tag" in k) {
        walk(k, c, at);
        continue;
      }
      const text = k.text.trim();
      if (!/[\p{L}\p{N}]/u.test(text) || c.hidden) continue;
      const layers = at.map((x) => x.c);
      const bare = layers.slice(ROOT + 1).every((x) => x.fill === null || (x.fill !== "picture" && x.fill[3] === 0));
      const seen = [null, ...(bare ? under : [])].map((base) => paint(layers, c.color, base));
      const ratios = seen.map((p) => contrast(p.ink, p.back));
      const worst = seen[ratios.indexOf(Math.min(...ratios))]!;
      const off = at.some(({ el: e }) => (e.tag === "button" && e.attrs.has("disabled")) || e.attrs.get("role") === "img");
      const picture = layers.some((x) => x.fill === "picture");
      runs.push({ text, ink: hex(worst.ink), under: hex(worst.back), ratio: Math.floor(Math.min(...ratios) * 100) / 100, floor: c.size >= 24 ? 3 : 4.5, off, picture, bare });
    }
  };
  walk(parse(markup), null, []);
  return runs;
}

/** The runs that fall under their floor, as "words: ratio < floor (ink on paint)"; the `off` runs apart. */
export const faint = (runs: readonly Run[]): string[] => runs.filter((r) => !r.off && r.ratio < r.floor).map((r) => `${r.text}: ${r.ratio} < ${r.floor} (${r.ink} on ${r.under})`);
