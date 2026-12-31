// HTML helpers: escaping, relative links, the page frame, glyphs, and rich
// text that links what a sentence names: glossary terms (with a tooltip),
// cards, relics, enemies, cases and people, and cited rules. Every link is
// relative to the page that holds it and names its file ("cards/index.html",
// never "cards/"), so the site works from any subpath and straight from disk.
// Nothing here names a game's word; the game's data drives all of it.

import type { RuleBook } from "../rules.ts";
import type { Term } from "../glossary.ts";
import { findTerms, slugOf, termPath } from "../glossary.ts";

export function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * A page with every name that is struck out in it ("█████ O5"; the shell's ui/struck-out.tsx) as a black box, with a voice's
 * word for it. A tag, a script and the tab's title keep their letters: plain ones are all that can stand there. site.js does
 * the same to what it writes itself.
 */
export const struckOut = (html: string): string => html.replace(/(<(script|style|title)\b[\s\S]*?<\/\2>|<[^>]*>)|█+/g, (boxes: string, kept?: string) => kept ?? `<span class="struck-out" role="img" aria-label="redacted,">${boxes}</span>`);

/** A game's hook as its title page shows it (shell app/Title.tsx): each `*word*` emphasised, the rest as written. */
export function hookHtml(hook: string): string {
  return hook
    .split(/(\*[^*]+\*)/g)
    .map((part) => (/^\*[^*]+\*$/.test(part) ? `<em>${esc(part.slice(1, -1))}</em>` : esc(part)))
    .join("");
}

/** A site path (from the root, no leading slash) as seen from the page at `from`. */
export function rel(from: string, to: string): string {
  const depth = from.split("/").length - 1;
  return `${"../".repeat(depth)}${to}`;
}

export function a(from: string, to: string, label: string, cls = "", extra = ""): string {
  return `<a href="${esc(rel(from, to))}"${cls === "" ? "" : ` class="${cls}"`}${extra}>${label}</a>`;
}

export function sectionPath(book: RuleBook, sectionId: string): string {
  const s = book.sections.find((x) => x.id === sectionId);
  return `rules/${slugOf(s?.title ?? sectionId)}.html`;
}

export function rulePath(book: RuleBook, n: number): string {
  const r = book.rules.find((x) => x.n === n);
  return `${sectionPath(book, r?.section ?? "")}#rule-${n}`;
}

/** A glyph of the game's symbol table, drawn from the page's sprite (see `withSprite`). */
export function glyph(name: string, cls = "g"): string {
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#g-${esc(name)}"></use></svg>`;
}

/**
 * The page with a sprite of the glyphs it uses, so each glyph's drawing is written once per page, and the filters of the
 * shades its pictures use (`filters`: filter id to its markup), in a sheet of their own that is laid out, since a filter
 * in a hidden sheet draws nothing.
 */
export function withSprite(html: string, glyphs: Readonly<Record<string, string>>, filters: Readonly<Record<string, string>> = {}): string {
  const used = new Set<string>();
  for (const m of html.matchAll(/href="#g-([\w-]+)"/g)) used.add(m[1]!);
  const shades = new Set<string>();
  for (const m of html.matchAll(/filter:url\(#([\w-]+)\)/g)) if (filters[m[1]!] !== undefined) shades.add(m[1]!);
  if (used.size === 0 && shades.size === 0) return html;
  const symbols = [...used].map((n) => `<symbol id="g-${n}" viewBox="0 0 24 24">${glyphs[n] ?? ""}</symbol>`).join("");
  const sprite = used.size === 0 ? "" : `\n<svg class="sprite" aria-hidden="true">${symbols}</svg>`;
  const defs = shades.size === 0 ? "" : `\n<svg class="defs" width="0" height="0" aria-hidden="true">${[...shades].map((id) => filters[id]).join("")}</svg>`;
  return html.replace("<body>", `<body>${sprite}${defs}`);
}

/**
 * A thing pages name and link: a card, relic, enemy, case, person or held thing (a flag's). `key` is its key in the
 * tooltip table. A thing with no page (`path` ""), a foe's move, is a name all the same: its words are never a term's,
 * and only a foe it names inside it is linked.
 */
export type Entity = { readonly key: string; readonly name: string; readonly path: string; readonly matchers: readonly RegExp[] };

/**
 * The words that name an entity: its name, "the X" for "The X", and a plural for an enemy. `loose`: each word of a name of
 * two words or more may start in either case, as a sentence names a place ("the Ashworth study").
 */
export function entityMatchers(name: string, plural: boolean, loose = false): RegExp[] {
  const e = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const bare = name.replace(/^The /, "");
  const words = (s: string) => (loose && bare.split(" ").length >= 2 ? s.split(" ").map((w) => (/^[A-Za-z]/.test(w) ? `[${w[0]!.toUpperCase()}${w[0]!.toLowerCase()}]${e(w.slice(1))}` : e(w))).join(" ") : e(s));
  const forms = [words(name)];
  if (name.startsWith("The ")) forms.push(`the ${words(bare)}`);
  const tail = plural ? "s?" : "";
  return forms.map((f) => new RegExp(`(?<![\\w-])${f}${tail}(?![\\w-])`, "g"));
}

export type RichOpts = {
  readonly from: string;
  readonly terms: readonly Term[];
  readonly book: RuleBook;
  readonly entities?: readonly Entity[];
  /** A term id or entity key not to link (the page's own). */
  readonly self?: string;
  /** Glyph names by term id, for a symbol or status term. */
  readonly glyphOf?: (t: Term) => string | null;
  /** The text is a foe's own place (its row of the manual): a name it shares with a card or a fight is the foe's. */
  readonly foe?: boolean;
};

/** `of`: the entity a name links to, by its key. */
type Hit = { readonly start: number; readonly end: number; readonly html: string; readonly rank: number; readonly of?: string };

/** Between two names of one list: "Fieldstone, Standing Stone and Root Gnawer". */
const LISTED = /^(?:, (?:and |or )?| and | or )$/;

/**
 * The hits with a name a foe shares with something else told apart by its place: it is the foe's in a list of foes, where
 * the name before it or after it is a foe's alone or was told so in its turn, and else what comes first of the entities.
 * Regression (2026-12-22, a reader of Delve!): "Foes whose own rule names Cracks: Risen Stone, The Thaw, Standing Stone"
 * led to the card of that name.
 */
function foesTold(raw: string, hits: readonly Hit[], all: boolean): readonly Hit[] {
  const names = new Map<string, Hit[]>();
  for (const h of hits) if (h.of !== undefined) names.set(`${h.start} ${h.end}`, [...(names.get(`${h.start} ${h.end}`) ?? []), h]);
  const isFoe = (h: Hit): boolean => h.of!.startsWith("e:");
  const spans = [...names.values()].sort((x, y) => x[0]!.start - y[0]!.start);
  if (!spans.some((s) => s.some(isFoe) && !s.every(isFoe))) return hits;
  const foes = new Set(spans.filter((s) => s.every(isFoe) || (all && s.some(isFoe))));
  for (let before = -1; before !== foes.size; ) {
    before = foes.size;
    for (const [i, s] of spans.entries()) {
      const beside = (x: Hit[] | undefined, y: Hit[] | undefined): boolean => x !== undefined && y !== undefined && LISTED.test(raw.slice(x[0]!.end, y[0]!.start));
      if (s.some(isFoe) && ((foes.has(spans[i - 1]!) && beside(spans[i - 1], s)) || (foes.has(spans[i + 1]!) && beside(s, spans[i + 1])))) foes.add(s);
    }
  }
  const others = new Set([...foes].flatMap((s) => s.filter((h) => !isFoe(h))));
  return hits.filter((h) => !others.has(h));
}

/** The kind a term is dressed as. A symbol with no drawing is a word like a keyword: the round a symbol stands in holds one sign. */
export const dressOf = (t: Term, glyphName: string | null): Term["kind"] => (t.kind === "symbol" && glyphName === null ? "keyword" : t.kind);

/** A term as a link to its glossary entry, with its tooltip, drawn as its glyph when it is a symbol. */
export function termLink(from: string, t: Term, label: string, glyphName: string | null): string {
  const tip = ` data-tip="t:${esc(t.id)}"`;
  if (t.kind === "symbol" && glyphName !== null) {
    return a(from, termPath(t), `${glyph(glyphName)}<span class="vh">${esc(label)}</span>`, `kw kw-symbol kw-${esc(t.id)}`, tip);
  }
  const g = glyphName !== null && t.kind === "status" ? glyph(glyphName) : "";
  return a(from, termPath(t), `${g}${esc(label)}`, `kw kw-${dressOf(t, glyphName)}`, tip);
}

/**
 * `raw` (rule, card, relic or intent text; Markdown bold allowed) as HTML, with its cited rules, the entities it names
 * and the glossary terms it uses linked. A term is linked at its first use in the text, and every symbol at every use
 * (a symbol is drawn as its glyph).
 */
export function rich(raw: string, o: RichOpts): string {
  let hits: Hit[] = [];
  for (const m of raw.matchAll(/\brules? (\d+)(?: (to|and) (\d+))?/g)) {
    const link = (n: string) => a(o.from, rulePath(o.book, Number(n)), n, "rule-ref");
    const html = `${m[0].startsWith("rules") ? "rules" : "rule"} ${link(m[1]!)}${m[3] === undefined ? "" : ` ${m[2]} ${link(m[3])}`}`;
    hits.push({ start: m.index, end: m.index + m[0].length, html, rank: 0 });
  }
  // A name with no page (a foe's move) links no term inside it, only a foe it names: "Call Another Debtor" links the
  // Debtor, "Face In" no face (W1 r1 p1, looker-rules F15).
  const inName = (text: string): string => rich(text, { ...o, terms: [], entities: (o.entities ?? []).filter((x) => x.key.startsWith("e:")) });
  for (const e of o.entities ?? []) {
    if (e.key === o.self) continue;
    for (const re of e.matchers) {
      re.lastIndex = 0;
      for (const m of raw.matchAll(re)) hits.push({ start: m.index, end: m.index + m[0].length, html: e.path === "" ? inName(m[0]) : a(o.from, e.path, esc(m[0]), "ent", ` data-tip="${esc(e.key)}"`), rank: 1, of: e.key });
    }
  }
  hits = [...foesTold(raw, hits, o.foe === true)];
  const linked = new Set<string>();
  for (const h of findTerms(o.terms, raw)) {
    if (h.term.id === o.self) continue;
    const g = o.glyphOf?.(h.term) ?? null;
    const symbol = h.term.kind === "symbol" && g !== null;
    if (!symbol && linked.has(h.term.id)) continue;
    if (hits.some((x) => h.start < x.end && x.start < h.end)) continue;
    linked.add(h.term.id);
    hits.push({ start: h.start, end: h.end, html: termLink(o.from, h.term, raw.slice(h.start, h.end), g), rank: 2 });
  }
  hits.sort((x, y) => x.start - y.start || x.rank - y.rank || y.end - x.end);
  let out = "";
  let at = 0;
  for (const h of hits) {
    if (h.start < at) continue;
    out += esc(raw.slice(at, h.start)) + h.html;
    at = h.end;
  }
  out += esc(raw.slice(at));
  return out.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

/** The visible text of some HTML: tags, the sprite and hidden labels dropped. */
export function visibleText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<svg[\s\S]*?<\/svg>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export type PageSpec = {
  readonly path: string;
  readonly title: string;
  /** Breadcrumbs above the title: [path, label]. */
  readonly crumbs: readonly (readonly [string, string])[];
  readonly body: string;
  /** The browser tab's title, when it says more than the page's heading (a spoiler page's name). */
  readonly tab?: string;
  /** Text under the title. */
  readonly lede?: string | undefined;
  readonly kind?: string;
  /** A class on <main>, for pages laid out wider. */
  readonly wide?: boolean;
};

/** The wiki as every page's frame shows it: its title, its tagline and the sections its bar links, [path, label]. */
export type Site = {
  readonly title: string;
  /** True: the title is drawn as written, not in capitals (own.ts `titleAsWritten`). */
  readonly titleAsWritten?: boolean;
  readonly tagline: string;
  readonly nav: readonly (readonly [string, string])[];
  /** The line at the foot of every page, with the page it links (the licence, and the credits that state it), or none. */
  readonly foot?: { readonly line: string; readonly to: string; readonly label: string };
  /** True: the page is set in the game's own faces, which the device has (look.ts `WikiLook.faces`) or the site brings (letters.ts), and asks no other site for any. */
  readonly ownFaces?: boolean;
};

/**
 * A title longer than this many letters is set smaller, so a page whose title is a sentence (an example) still shows its
 * first words in the first view (W1 r1, looker-screen 11: up to 251 px of title over two blank boxes).
 */
const LONG_TITLE = 40;

/** The site's own faces, from the web. */
const WEB_FACES = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=League+Gothic&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,700;1,8..60,400&display=swap">
`;

export function page(site: Site, p: PageSpec): string {
  const root = rel(p.path, "");
  // A page titled as the site is (the home page) names it once in its tab: it read "Harrow, 1931 · Harrow, 1931".
  const tab = p.tab ?? p.title;
  const nav = site.nav.map(([to, label]) => {
    const here = p.path === to || (to.endsWith("/index.html") && p.path.startsWith(to.slice(0, to.indexOf("/") + 1)));
    return `<a href="${esc(rel(p.path, to))}"${here ? ' aria-current="page"' : ""}>${label}</a>`;
  }).join("");
  const crumbs =
    p.crumbs.length === 0
      ? ""
      : `<nav class="crumbs" aria-label="Breadcrumbs">${p.crumbs.map(([to, label]) => a(p.path, to, esc(label))).join('<span aria-hidden="true"> / </span>')}</nav>`;
  return struckOut(`<!doctype html>
<html lang="en" data-root="${esc(root)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${tab === site.title ? esc(site.title) : `${esc(tab)} · ${esc(site.title)}`}</title>
${site.ownFaces === true ? "" : WEB_FACES}<link rel="stylesheet" href="${esc(rel(p.path, "assets/site.css"))}">
<script defer src="${esc(rel(p.path, "assets/tips.js"))}"></script>
<script defer src="${esc(rel(p.path, "assets/search-index.js"))}"></script>
<script defer src="${esc(rel(p.path, "assets/site.js"))}"></script>
</head>
<body>
<header class="masthead">
  <div class="masthead-inner">
    <a class="brand" href="${esc(rel(p.path, "index.html"))}"><span class="brand-name${site.titleAsWritten === true ? " as-written" : ""}">${esc(site.title)}</span><span class="brand-tag">Wiki</span></a>
    <div class="search" role="search">
      <label class="vh" for="q">Search the wiki</label>
      <input id="q" type="search" placeholder="Search cards, enemies, rules…" autocomplete="off">
      <ol id="results" class="results" hidden></ol>
    </div>
  </div>
  <nav class="sitenav" aria-label="Sections">${nav}</nav>
</header>
<main id="main"${p.wide === true ? ' class="wide"' : ""}>
${crumbs}
${p.kind === undefined ? "" : `<p class="kind">${esc(p.kind)}</p>`}
<h1${site.titleAsWritten === true && p.title === site.title ? ' class="as-written"' : p.title.length > LONG_TITLE ? ' class="h1-long"' : ""}>${esc(p.title)}</h1>
${p.lede === undefined ? "" : `<p class="lede">${p.lede}</p>`}
${p.body}${site.foot === undefined ? "" : `\n<footer class="foot"><p><small>${esc(site.foot.line)} <a href="${esc(rel(p.path, site.foot.to))}">${esc(site.foot.label)}</a></small></p></footer>`}
</main>
<div id="tip" class="tip" role="tooltip" hidden></div>
</body>
</html>
`);
}

/** A sortable table. `rows` cells are HTML; a cell may carry a sort key as [html, key]. */
export function table(id: string, head: readonly string[], rows: readonly (readonly (string | readonly [string, string | number])[])[], opts: { filter?: string; caption?: string; wide?: boolean } = {}): string {
  const th = head.map((h) => `<th scope="col"><button type="button" class="sort">${esc(h)}</button></th>`).join("");
  const tr = rows
    .map(
      (r) =>
        `<tr>${r
          .map((c) => (typeof c === "string" ? `<td>${c}</td>` : `<td data-sort="${esc(String(c[1]))}">${c[0]}</td>`))
          .join("")}</tr>`,
    )
    .join("\n");
  const filter =
    opts.filter === undefined
      ? ""
      : `<p class="filter"><label>Filter <input type="search" data-filter-for="${id}" placeholder="${esc(opts.filter)}"></label></p>`;
  const caption = opts.caption === undefined ? "" : `<caption>${opts.caption}</caption>`;
  return `${filter}<div class="table-wrap"><table id="${id}" class="sortable${opts.wide === true ? " wide" : ""}">${caption}<thead><tr>${th}</tr></thead><tbody>
${tr}
</tbody></table></div>`;
}

export function spoiler(label: string, inner: string): string {
  return `<details class="spoiler"><summary><span class="stamp">Spoiler</span> ${esc(label)}</summary><div class="spoiler-body">${inner}</div></details>`;
}

/**
 * A picture of the game's art, by its catalog key. The client's build fills `src` from its own art folder (real art,
 * else a stand-in, else the drawing it makes in code), so the page never names a file; without the client's art the
 * frame shows its drawn ground and the name.
 */
export function picture(key: string, alt: string, cls: string, shade?: string, focus?: readonly [number, number]): string {
  const rules = [...(shade === undefined ? [] : [`filter:url(#${esc(shade)})`]), ...(focus === undefined ? [] : [`object-position:${focus[0]}% ${focus[1]}%`, `transform-origin:${focus[0]}% ${focus[1]}%`])];
  const style = rules.length === 0 ? "" : ` style="${rules.join(";")}"`;
  return `<span class="pic ${cls}"><img data-art="${esc(key)}" alt="${esc(alt)}" loading="lazy" decoding="async"${style}></span>`;
}

/** A shade's filter: every pixel drawn `k` of the way toward `color`, its alpha kept (the stage's ColorMatrixFilter). */
export function shadeFilter(id: string, color: string, k: number): string {
  const n = Number.parseInt(color.replace("#", "").slice(0, 6), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => ((v / 255) * k).toFixed(4));
  const keep = (1 - k).toFixed(4);
  const values = `${keep} 0 0 0 ${ch[0]} 0 ${keep} 0 0 ${ch[1]} 0 0 ${keep} 0 ${ch[2]} 0 0 0 1 0`;
  return `<filter id="${esc(id)}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${values}"/></filter>`;
}
