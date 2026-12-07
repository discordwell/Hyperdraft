// The site's stylesheet and script. Black, cream and one spot colour, the
// dried-blood red of Act 1: a case file typed in 1931. No framework; the
// script sorts tables, filters them, and searches the index that the build
// writes as assets/search-index.js (a script, not a fetch, so search works
// from disk too).

import type { SearchEntry } from "./pages.ts";

export const CSS = `
:root {
  --paper: #f1e8d4;
  --paper-2: #e7dbc0;
  --ink: #17130f;
  --ink-2: #514737;
  --line: #c4b28c;
  --spot: #9b1c1c;
  --spot-soft: #9b1c1c1a;
  --night: #0f0d0b;
  --cream: #efe3c8;
  --rarity-uncommon: #3f78b0;
  --rarity-uncommon-corner: #a6c8ea;
  --rarity-rare: #c9a52c;
  --mono: "Courier Prime", "Courier New", Courier, monospace;
  --serif: "Libre Caslon Text", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif;
  color-scheme: light;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --paper: #12100d;
    --paper-2: #1c1914;
    --ink: #ece0c4;
    --ink-2: #a8997c;
    --line: #3b3428;
    --spot: #d4483a;
    --spot-soft: #d4483a24;
    color-scheme: dark;
  }
}
:root[data-theme="dark"] {
  --paper: #12100d; --paper-2: #1c1914; --ink: #ece0c4; --ink-2: #a8997c; --line: #3b3428; --spot: #d4483a; --spot-soft: #d4483a24; color-scheme: dark;
}
* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body {
  margin: 0;
  background: var(--paper);
  color: var(--ink);
  font: 17px/1.6 var(--serif);
  overflow-x: hidden;
}
a { color: var(--spot); text-decoration-thickness: 1px; text-underline-offset: 2px; }
a:hover { text-decoration-thickness: 2px; }
a.term { color: inherit; text-decoration: underline dotted var(--spot); text-decoration-thickness: 1.5px; }
a.term:hover { color: var(--spot); }
.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

/* Masthead: always night, whatever the page. */
.masthead { background: var(--night); color: var(--cream); border-bottom: 4px solid var(--spot); }
.masthead-inner { max-width: 1180px; margin: 0 auto; padding: 14px 16px 8px; display: flex; flex-wrap: wrap; gap: 12px 24px; align-items: center; justify-content: space-between; }
.brand { color: var(--cream); text-decoration: none; display: inline-flex; align-items: baseline; gap: 10px; font-family: var(--mono); }
.brand-city { font-weight: 700; font-size: 28px; letter-spacing: 0.32em; text-transform: uppercase; }
.brand-year { font-size: 15px; border: 2px solid #d4483a; color: #e8604f; padding: 0 6px; letter-spacing: 0.15em; transform: rotate(-3deg); }
.sitenav { max-width: 1180px; margin: 0 auto; padding: 0 16px 10px; display: flex; flex-wrap: wrap; gap: 4px 18px; font: 14px/1.4 var(--mono); text-transform: uppercase; letter-spacing: 0.08em; }
.sitenav a { color: #cdbf9f; text-decoration: none; padding: 2px 0; border-bottom: 2px solid transparent; }
.sitenav a:hover, .sitenav a[aria-current="page"] { color: var(--cream); border-bottom-color: #d4483a; }

.search { position: relative; flex: 1 1 260px; max-width: 420px; }
.search input { width: 100%; font: 15px var(--mono); padding: 8px 10px; background: #1d1a15; color: var(--cream); border: 1px solid #4a4236; border-radius: 0; }
.search input::placeholder { color: #8f8470; }
.search input:focus { outline: 2px solid #d4483a; outline-offset: 0; }
.results { position: absolute; z-index: 10; left: 0; right: 0; top: 100%; margin: 4px 0 0; padding: 0; list-style: none; background: var(--paper); color: var(--ink); border: 2px solid var(--ink); box-shadow: 6px 6px 0 #00000055; max-height: 70vh; overflow: auto; }
.results li a { display: block; padding: 8px 12px; color: var(--ink); text-decoration: none; border-bottom: 1px solid var(--line); }
.results li a:hover, .results li a:focus, .results li.active a { background: var(--spot-soft); outline: none; }
.results .r-kind { display: block; font: 12px var(--mono); text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-2); }
.results .r-snip { display: block; font-size: 14px; color: var(--ink-2); }
.results .r-none { padding: 8px 12px; color: var(--ink-2); font-style: italic; }

main { max-width: 1180px; margin: 0 auto; padding: 24px 16px 48px; }
.crumbs { font: 13px var(--mono); text-transform: uppercase; letter-spacing: 0.06em; color: var(--ink-2); }
.crumbs a { color: var(--ink-2); }
.kind { margin: 14px 0 0; font: 13px var(--mono); text-transform: uppercase; letter-spacing: 0.12em; color: var(--spot); }
h1 { font: 700 clamp(30px, 5vw, 46px)/1.1 var(--serif); margin: 4px 0 10px; letter-spacing: -0.01em; }
h2 { font: 700 22px/1.25 var(--serif); margin: 34px 0 10px; padding-top: 10px; border-top: 1px solid var(--line); }
h3 { font: 700 13px var(--mono); text-transform: uppercase; letter-spacing: 0.1em; margin: 18px 0 6px; color: var(--ink-2); }
.lede { font-size: 19px; color: var(--ink-2); max-width: 46em; margin-top: 0; }
p { max-width: 46em; }
.muted { color: var(--ink-2); }
.small { font-size: 14px; }
code { font-family: var(--mono); }

.badge, .chip, .stamp, .sym { font: 12px/1.2 var(--mono); text-transform: uppercase; letter-spacing: 0.08em; display: inline-block; vertical-align: 0.1em; }
.badge { padding: 2px 6px; border: 1px solid var(--ink-2); color: var(--ink-2); text-decoration: none; }
a.badge:hover { border-color: var(--spot); color: var(--spot); }
.badge-order { border-color: var(--spot); color: var(--paper); background: var(--spot); }
.badge-none { border-style: dashed; }
.badge-pass { border-color: var(--ink); color: var(--ink); }
.badge-fail { border-color: var(--spot); color: var(--spot); font-weight: 700; }
.chip { padding: 3px 8px; margin: 2px 2px 2px 0; border: 1px solid var(--line); background: var(--paper-2); color: var(--ink); text-decoration: none; }
a.chip:hover { border-color: var(--spot); color: var(--spot); }
.stamp { padding: 1px 6px; border: 2px solid var(--spot); color: var(--spot); font-weight: 700; transform: rotate(-2deg); }
.sym { padding: 1px 5px; border: 1px solid var(--ink); background: var(--paper); color: var(--ink); }
.sym-wild { border-color: var(--spot); color: var(--spot); font-weight: 700; }
.intent { font-family: var(--mono); font-size: 15px; background: var(--paper-2); border-left: 3px solid var(--ink); padding: 0 6px; box-decoration-break: clone; -webkit-box-decoration-break: clone; }

/* Rules */
ol.rules { list-style: none; padding: 0; margin: 12px 0; }
.rule { display: grid; grid-template-columns: 3.2em 1fr; gap: 0 12px; padding: 10px 0; border-bottom: 1px solid var(--line); scroll-margin-top: 16px; }
.rule:target { background: var(--spot-soft); }
.rule-n { font: 700 18px/1.5 var(--mono); color: var(--ink-2); text-align: right; }
.rule-order .rule-n { color: var(--spot); }
.rule-body p { margin: 0; }
.rule-body .rule-meta { margin-top: 4px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.rule-sec { font: 12px var(--mono); color: var(--ink-2); }
a.rule-ref { font-family: var(--mono); font-size: 0.92em; }

/* Cards */
.card-pair { display: flex; flex-wrap: wrap; gap: 20px; margin: 10px 0 18px; }
.card { margin: 0; width: 260px; max-width: 100%; min-height: 300px; display: flex; flex-direction: column; background: var(--paper); border: 2px solid var(--ink); box-shadow: 5px 5px 0 var(--ink); padding: 12px 14px 10px; position: relative; }
.card.relic { min-height: 0; margin: 10px 0 18px; }
.card-up { border-color: var(--spot); box-shadow: 5px 5px 0 var(--spot); }
.card-head { display: flex; align-items: center; gap: 10px; }
.card-cost { flex: none; width: 32px; height: 32px; border-radius: 50%; background: var(--ink); color: var(--paper); display: grid; place-items: center; font: 700 17px var(--mono); }
.card-up .card-cost { background: var(--spot); }
.card-name { font: 700 16px/1.2 var(--mono); text-transform: uppercase; letter-spacing: 0.06em; }
.card-type { font: 12px var(--mono); text-transform: uppercase; letter-spacing: 0.12em; color: var(--ink-2); margin: 8px 0 0; padding-bottom: 6px; border-bottom: 1px solid var(--line); }
.card-text { flex: 1; font-size: 17px; margin: 10px 0; }
.card-syms { display: flex; gap: 4px; flex-wrap: wrap; }
.card figcaption { position: absolute; top: -11px; left: 10px; background: var(--paper); padding: 0 6px; font: 11px var(--mono); text-transform: uppercase; letter-spacing: 0.12em; color: var(--ink-2); }
.card-up figcaption { color: var(--spot); }
/* A card's rarity (pages.ts rarityCorner; the game's shared/ui/card/rarity.tsx and skin B's inks): a printed corner on
   the face's top right and the frame in its ink, an uncommon's corner small and pale blue with a diamond in a blue
   frame, a rare's large and gold with a star in a gold frame. An upgraded face keeps its rarity's frame and shows the
   upgrade by its red shadow, cost and caption (the tidy look, 2026-12-06: it took the red frame in place of the gold). */
.card[data-rarity="uncommon"] { border-color: var(--rarity-uncommon); }
.card[data-rarity="rare"] { border-color: var(--rarity-rare); }
.rarity-corner { position: absolute; top: -2px; right: -2px; width: 28px; height: 28px; display: block; }
.card[data-rarity="rare"] > .rarity-corner { width: 40px; height: 40px; }
.rarity-corner svg { display: block; width: 100%; height: 100%; }
.rarity-corner path { fill: var(--rarity-uncommon-corner); }
.rarity-corner[data-rarity-mark="rare"] path { fill: var(--rarity-rare); }
.rarity-corner path.g { fill: #17130f; }
.rarity-glyph[data-rarity="uncommon"] { color: var(--rarity-uncommon); }
.rarity-glyph[data-rarity="rare"] { color: var(--rarity-rare); }
.rarity-sample { position: relative; display: inline-block; vertical-align: middle; width: 46px; height: 34px; margin-right: 10px; background: var(--paper-2); border: 2px solid var(--ink); }
.rarity-sample[data-rarity="uncommon"] { border-color: var(--rarity-uncommon); }
.rarity-sample[data-rarity="rare"] { border-color: var(--rarity-rare); }
.rarity-sample[data-rarity="rare"] > .rarity-corner { width: 30px; height: 30px; }
.rarity-sample[data-rarity="uncommon"] > .rarity-corner { width: 21px; height: 21px; }

dl.facts { display: grid; grid-template-columns: max-content 1fr; gap: 6px 18px; margin: 12px 0; }
dl.facts dt { font: 13px/1.9 var(--mono); text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-2); }
dl.facts dd { margin: 0; }
dl.term-defs dt, dl.glossary dt { font-weight: 700; margin-top: 12px; }
dl.term-defs dd, dl.glossary dd { margin: 2px 0 0; max-width: 46em; }

/* Tables */
.filter { margin: 8px 0; font: 14px var(--mono); }
.filter input { font: 15px var(--mono); padding: 6px 8px; margin-left: 6px; background: var(--paper); color: var(--ink); border: 1px solid var(--ink-2); width: min(320px, 70vw); }
.table-wrap { overflow-x: auto; border-top: 2px solid var(--ink); border-bottom: 2px solid var(--ink); margin: 8px 0 12px; }
table { border-collapse: collapse; width: 100%; font-size: 15px; }
table.wide { min-width: 860px; }
th, td { text-align: left; vertical-align: top; padding: 8px 10px; border-bottom: 1px solid var(--line); }
th { position: sticky; top: 0; background: var(--paper-2); }
th button.sort { all: unset; cursor: pointer; font: 700 12px var(--mono); text-transform: uppercase; letter-spacing: 0.08em; white-space: nowrap; }
th button.sort::after { content: " ↕"; color: var(--ink-2); }
th[aria-sort="ascending"] button.sort::after { content: " ↑"; color: var(--spot); }
th[aria-sort="descending"] button.sort::after { content: " ↓"; color: var(--spot); }
th button.sort:focus-visible { outline: 2px solid var(--spot); }
tbody tr:hover { background: var(--spot-soft); }
td .sym { margin: 1px 0; }
ul.intents { padding-left: 0; list-style: none; margin: 6px 0; }
ul.intents li { margin: 4px 0; }
ul.intents.compact li { margin: 2px 0; font-size: 14px; }
ul.intents.compact .intent { font-size: 13px; }
ul.notes { margin: 0; padding-left: 18px; }

/* Spoilers */
details.spoiler { border: 2px dashed var(--spot); padding: 10px 14px; margin: 14px 0; background: var(--paper-2); }
details.spoiler > summary { cursor: pointer; font: 14px var(--mono); text-transform: uppercase; letter-spacing: 0.06em; }
details.spoiler[open] > summary { margin-bottom: 10px; }
.spoiler-name { border-top: none; margin-top: 4px; }

/* Behaviour and checks */
.behaviour { font-size: 18px; margin: 8px 0; }
.verified { font-size: 14px; color: var(--ink-2); }
.verified.bad, .check.bad p { color: var(--spot); }
.check { border-left: 4px solid var(--ink); padding: 2px 0 8px 14px; margin: 18px 0; }
.check.bad { border-left-color: var(--spot); }
.check h2 { border-top: none; margin: 8px 0 4px; padding: 0; font-size: 19px; }

/* Examples */
ul.example-cards { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)); gap: 14px; }
.example-card { border: 1px solid var(--ink); background: var(--paper-2); padding: 12px 14px; }
.example-title { font-weight: 700; }
.caption { font-style: italic; }
ol.script { padding-left: 0; list-style: none; counter-reset: s; }
ol.script > li { position: relative; padding: 8px 0 8px 40px; border-bottom: 1px solid var(--line); }
ol.script > li.ex-act::before { counter-increment: s; content: counter(s); position: absolute; left: 0; top: 8px; width: 28px; height: 28px; border-radius: 50%; border: 2px solid var(--ink); display: grid; place-items: center; font: 700 13px var(--mono); }
.ex-action { margin: 0; font-weight: 700; padding-top: 2px; }
ul.narration { margin: 4px 0 0; padding-left: 0; list-style: none; font: 14px/1.5 var(--mono); color: var(--ink-2); }
ul.narration li::before { content: "> "; color: var(--spot); }
.ex-check { background: var(--paper-2); }
.ex-check.failed { background: var(--spot-soft); }
.ex-label { font: 700 12px var(--mono); text-transform: uppercase; letter-spacing: 0.08em; color: var(--spot); margin-right: 6px; }
.ex-failed { color: var(--spot); font: 13px var(--mono); }
ul.setup { font-size: 15px; }

/* Home and indexes */
.tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr)); gap: 14px; margin: 18px 0 8px; }
.tile { display: flex; flex-direction: column; gap: 4px; padding: 16px; border: 2px solid var(--ink); background: var(--paper); text-decoration: none; color: var(--ink); box-shadow: 4px 4px 0 var(--ink); transition: transform 0.08s, box-shadow 0.08s; }
.tile:hover { transform: translate(-2px, -2px); box-shadow: 6px 6px 0 var(--spot); }
.tile-title { font: 700 18px var(--mono); text-transform: uppercase; letter-spacing: 0.08em; }
.tile-sub { font-size: 15px; color: var(--ink-2); }
ol.toc { padding-left: 0; list-style: none; }
ol.toc li { padding: 8px 0; border-bottom: 1px solid var(--line); }
.sec-n { font-family: var(--mono); color: var(--spot); margin-right: 6px; }
.pager { display: flex; justify-content: space-between; gap: 12px; margin-top: 30px; font: 14px var(--mono); flex-wrap: wrap; }
.roster-entry h2 { font-size: 20px; }
.colophon { border-top: 4px solid var(--spot); background: var(--night); color: #bfb194; font: 13px/1.5 var(--mono); }
.colophon p { max-width: 1180px; margin: 0 auto; padding: 18px 16px 28px; }
@media (max-width: 560px) {
  body { font-size: 16px; }
  .brand-city { font-size: 22px; letter-spacing: 0.22em; }
  .rule { grid-template-columns: 2.4em 1fr; gap: 0 8px; }
  .card { width: 100%; }
}
`;

export const JS = `
(function () {
  var root = document.documentElement.getAttribute("data-root") || "";

  // Sortable tables: a click on a heading sorts by that column; numbers sort as numbers.
  document.querySelectorAll("table.sortable").forEach(function (table) {
    var heads = table.querySelectorAll("thead th");
    heads.forEach(function (th, col) {
      var button = th.querySelector("button");
      if (!button) return;
      button.addEventListener("click", function () {
        var asc = th.getAttribute("aria-sort") !== "ascending";
        heads.forEach(function (h) { h.removeAttribute("aria-sort"); });
        th.setAttribute("aria-sort", asc ? "ascending" : "descending");
        var body = table.tBodies[0];
        var rows = Array.prototype.slice.call(body.rows);
        var key = function (row) {
          var cell = row.cells[col];
          if (!cell) return "";
          var k = cell.getAttribute("data-sort");
          return k !== null ? k : cell.textContent.trim();
        };
        var numeric = rows.every(function (r) { var k = key(r); return k === "" || !isNaN(Number(k)); });
        rows.sort(function (a, b) {
          var x = key(a), y = key(b);
          var d = numeric ? Number(x) - Number(y) : x.localeCompare(y);
          return asc ? d : -d;
        });
        rows.forEach(function (r) { body.appendChild(r); });
      });
    });
  });

  // Table filters.
  document.querySelectorAll("input[data-filter-for]").forEach(function (input) {
    var table = document.getElementById(input.getAttribute("data-filter-for"));
    if (!table) return;
    input.addEventListener("input", function () {
      var words = input.value.toLowerCase().split(/\\s+/).filter(Boolean);
      Array.prototype.forEach.call(table.tBodies[0].rows, function (row) {
        var text = row.textContent.toLowerCase();
        row.hidden = !words.every(function (w) { return text.indexOf(w) >= 0; });
      });
    });
  });

  // Search.
  var input = document.getElementById("q");
  var list = document.getElementById("results");
  var index = (window.YARD_SEARCH || []).map(function (e) {
    return { e: e, title: e.t.toLowerCase(), words: (e.t + " " + e.k + " " + e.x + " " + (e.m || "")).toLowerCase().split(/[^a-z0-9+%]+/).filter(Boolean) };
  });
  var active = -1;
  function score(item, terms) {
    var s = 0;
    for (var i = 0; i < terms.length; i++) {
      var t = terms[i];
      var hit = false;
      if (item.title === t) { s += 30; hit = true; }
      else if (item.title.indexOf(t) === 0) { s += 15; hit = true; }
      else if (item.title.indexOf(t) > 0) { s += 8; hit = true; }
      for (var j = 0; j < item.words.length && !hit; j++) if (item.words[j].indexOf(t) === 0) { s += 2; hit = true; }
      if (!hit) return 0;
    }
    if (item.e.k.indexOf("Rule") === 0) s -= 1;
    return s;
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function render() {
    var q = input.value.toLowerCase().trim();
    active = -1;
    if (q === "") { list.hidden = true; list.innerHTML = ""; return; }
    var terms = q.split(/[^a-z0-9+%]+/).filter(Boolean);
    var hits = index.map(function (it) { return { it: it, s: score(it, terms) }; }).filter(function (h) { return h.s > 0; });
    hits.sort(function (a, b) { return b.s - a.s || a.it.e.t.localeCompare(b.it.e.t); });
    hits = hits.slice(0, 14);
    list.innerHTML = hits.length === 0
      ? '<li class="r-none">Nothing found.</li>'
      : hits.map(function (h) {
          var e = h.it.e;
          var snip = e.x.length > 140 ? e.x.slice(0, 137) + "…" : e.x;
          return '<li><a href="' + esc(root + e.u) + '"><span class="r-kind">' + esc(e.k) + "</span>" + esc(e.t) + (snip ? '<span class="r-snip">' + esc(snip) + "</span>" : "") + "</a></li>";
        }).join("");
    list.hidden = false;
  }
  function move(d) {
    var items = list.querySelectorAll("li a");
    if (items.length === 0) return;
    active = (active + d + items.length) % items.length;
    list.querySelectorAll("li").forEach(function (li, i) { li.classList.toggle("active", i === active); });
    items[active].scrollIntoView({ block: "nearest" });
  }
  if (input && list) {
    input.addEventListener("input", render);
    input.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowDown") { ev.preventDefault(); move(1); }
      else if (ev.key === "ArrowUp") { ev.preventDefault(); move(-1); }
      else if (ev.key === "Enter") {
        var items = list.querySelectorAll("li a");
        var pick = items[active >= 0 ? active : 0];
        if (pick) window.location.href = pick.getAttribute("href");
      } else if (ev.key === "Escape") { input.value = ""; render(); }
    });
    document.addEventListener("click", function (ev) { if (!ev.target.closest(".search")) list.hidden = true; });
    input.addEventListener("focus", function () { if (input.value) render(); });
    // A link may carry a search: index.html?q=grit
    var asked = new URLSearchParams(window.location.search).get("q");
    if (asked) { input.value = asked; render(); }
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "/" && document.activeElement !== input && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { ev.preventDefault(); input.focus(); }
    });
  }
})();
`;

export function searchIndexJs(entries: readonly SearchEntry[]): string {
  return `window.YARD_SEARCH = ${JSON.stringify(entries)};\n`;
}
