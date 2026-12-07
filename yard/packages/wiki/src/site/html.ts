// HTML helpers: escaping, relative links, the page frame, and rich text that
// links the terms and rule numbers a sentence uses. Every link is relative to
// the page that holds it and names its file ("cards/index.html", never
// "cards/"), so the site works from any subpath and straight from disk.

import type { RuleBook } from "../rules.ts";
import type { Term } from "../terms.ts";
import { findTerms } from "../terms.ts";
import { slugOf } from "../terms.ts";

export function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** A site path (from the root, no leading slash) as seen from the page at `from`. */
export function rel(from: string, to: string): string {
  const depth = from.split("/").length - 1;
  return `${"../".repeat(depth)}${to}`;
}

export function a(from: string, to: string, label: string, cls = ""): string {
  return `<a href="${esc(rel(from, to))}"${cls === "" ? "" : ` class="${cls}"`}>${label}</a>`;
}

export function termPath(t: Term): string {
  return `${t.kind === "status" ? "statuses" : "keywords"}/${t.slug}.html`;
}

export function sectionPath(book: RuleBook, sectionId: string): string {
  const s = book.sections.find((x) => x.id === sectionId);
  return `mechanics/${slugOf(s?.title ?? sectionId)}.html`;
}

export function rulePath(book: RuleBook, n: number): string {
  const r = book.rules.find((x) => x.n === n);
  return `${sectionPath(book, r?.section ?? "")}#rule-${n}`;
}

export type RichOpts = {
  readonly from: string;
  readonly terms: readonly Term[];
  readonly book: RuleBook;
  /** A term not to link (the page's own). */
  readonly self?: string;
};

type Hit = { readonly start: number; readonly end: number; readonly html: string };

/** `raw` (a rule or card text, Markdown bold allowed) as HTML with its terms and cited rules linked. */
export function rich(raw: string, o: RichOpts): string {
  const hits: Hit[] = [];
  for (const m of raw.matchAll(/\brules? (\d+)(?: (to|and) (\d+))?/g)) {
    const link = (n: string) => a(o.from, rulePath(o.book, Number(n)), n, "rule-ref");
    const html = `${m[0].startsWith("rules") ? "rules" : "rule"} ${link(m[1]!)}${m[3] === undefined ? "" : ` ${m[2]} ${link(m[3])}`}`;
    hits.push({ start: m.index, end: m.index + m[0].length, html });
  }
  for (const h of findTerms(o.terms, raw)) {
    if (h.term.slug === o.self) continue;
    if (hits.some((x) => h.start < x.end && x.start < h.end)) continue;
    hits.push({ start: h.start, end: h.end, html: a(o.from, termPath(h.term), esc(raw.slice(h.start, h.end)), "term") });
  }
  hits.sort((x, y) => x.start - y.start);
  let out = "";
  let at = 0;
  for (const h of hits) {
    out += esc(raw.slice(at, h.start)) + h.html;
    at = h.end;
  }
  out += esc(raw.slice(at));
  return out.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

export const SITE_NAME = "Harrow, 1931";

export type PageSpec = {
  readonly path: string;
  readonly title: string;
  /** Breadcrumbs above the title: [path, label]. */
  readonly crumbs: readonly (readonly [string, string])[];
  readonly body: string;
  /** Text under the title. */
  readonly lede?: string | undefined;
  readonly kind?: string;
};

/** Where buildPages puts the sentence naming the tuning the numbers are for (site/tunings.ts tuningNote). */
export const TUNING_MARK = "<!--tuning-->";

const NAV: readonly (readonly [string, string])[] = [
  ["manual.html", "Manual"],
  ["cards/index.html", "Cards"],
  ["relics/index.html", "Relics"],
  ["enemies/index.html", "Enemies"],
  ["statuses/index.html", "Statuses"],
  ["keywords/index.html", "Keywords"],
  ["mechanics/index.html", "Mechanics"],
  ["order.html", "Order of play"],
  ["glossary.html", "Glossary"],
  ["examples/index.html", "Examples"],
  ["cases/index.html", "Cases"],
];

export function page(p: PageSpec): string {
  const root = rel(p.path, "");
  const nav = NAV.map(([to, label]) => {
    const here = p.path === to || (to.endsWith("/index.html") && p.path.startsWith(to.slice(0, to.indexOf("/") + 1)));
    return `<a href="${esc(rel(p.path, to))}"${here ? ' aria-current="page"' : ""}>${label}</a>`;
  }).join("");
  const crumbs =
    p.crumbs.length === 0
      ? ""
      : `<nav class="crumbs" aria-label="Breadcrumbs">${p.crumbs.map(([to, label]) => a(p.path, to, esc(label))).join('<span aria-hidden="true"> / </span>')}</nav>`;
  return `<!doctype html>
<html lang="en" data-root="${esc(root)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)} · ${SITE_NAME}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Libre+Caslon+Text:ital,wght@0,400;0,700;1,400&display=swap">
<link rel="stylesheet" href="${esc(rel(p.path, "assets/site.css"))}">
<script defer src="${esc(rel(p.path, "assets/search-index.js"))}"></script>
<script defer src="${esc(rel(p.path, "assets/site.js"))}"></script>
</head>
<body>
<header class="masthead">
  <div class="masthead-inner">
    <a class="brand" href="${esc(rel(p.path, "index.html"))}"><span class="brand-city">Harrow</span><span class="brand-year">1931</span></a>
    <div class="search" role="search">
      <label class="visually-hidden" for="q">Search the wiki</label>
      <input id="q" type="search" placeholder="Search cards, enemies, rules…" autocomplete="off">
      <ol id="results" class="results" hidden></ol>
    </div>
  </div>
  <nav class="sitenav" aria-label="Sections">${nav}</nav>
</header>
<main id="main">
${crumbs}
${p.kind === undefined ? "" : `<p class="kind">${esc(p.kind)}</p>`}
<h1>${esc(p.title)}</h1>
${p.lede === undefined ? "" : `<p class="lede">${p.lede}</p>`}
${p.body}
</main>
<footer class="colophon">
  <p>Built from the game's own content and rules. Every rule here is quoted from the rulebook, every card and intent text is the text the game prints, and every example ran through the engine when this site was built.</p>${TUNING_MARK}
</footer>
</body>
</html>
`;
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

export function symbolTags(symbols: readonly string[]): string {
  if (symbols.length === 0) return '<span class="muted">none</span>';
  return symbols.map((s) => `<span class="sym sym-${esc(s)}">${esc(s)}</span>`).join(" ");
}
