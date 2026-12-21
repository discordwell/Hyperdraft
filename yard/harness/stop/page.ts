// The stop page as one self-contained HTML file (DESIGN 1.3), for an owner with little time, who plays first and reads
// second, by eye (BRIEF 5.4). Its first screen is what he needs in five minutes, in this order: how to play it, the
// game's own pictures as it now plays, what changed since he last looked, the worst still open in plain words, and what
// is his to decide (first.ts), held to a screen's budget of words (LIMITS `stop.first-screen-words`; the gate
// `stop.page`). Everything else is below it, folded shut, each fold's heading a plain sentence with its count; the
// marks page first when asked. Light and dark. No script, style, font or picture is fetched: everything is inside the
// file. (The second game's first stop, 2026-12-11, opened on its story, twenty composed style screens and 170 lines of
// it, and listed what was open as check ids and ask ids.)

import type { Decision } from "../run/decisions.ts";
import { LIMITS } from "../targets.ts";
import { addConesLine } from "../run/play-copy.ts";
import { THE_REST, balanceGlance, balanceParts } from "./balance.ts";
import type { FirstScreen, StopData } from "./read.ts";

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const day = (iso: string): string => iso.slice(0, 16).replace("T", " ");

/** A link the page may carry: an anchor, or a path with no scheme and no host. Anything else is shown as text. */
export const safeHref = (href: string): boolean => /^#[a-z0-9-]+$/i.test(href) || (!/^[a-z][a-z0-9+.-]*:/i.test(href) && !href.startsWith("//"));

const CSS = `
:root{--bg:#f6f6f2;--panel:#ffffff;--ink:#1c2230;--muted:#5d6676;--line:#dcdfe5;--accent:#2b63b0;--good:#2c7a4b;--bad:#b23a4a;--warn:#8a5a00;--tile:#eef1f6;--code:#eef0f3}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--bg:#12151c;--panel:#1a1f29;--ink:#e5e8ee;--muted:#9aa3b2;--line:#2c3340;--accent:#86b4ff;--good:#6fcf97;--bad:#ff8090;--warn:#e7c06a;--tile:#202734;--code:#222936}}
:root[data-theme="dark"]{--bg:#12151c;--panel:#1a1f29;--ink:#e5e8ee;--muted:#9aa3b2;--line:#2c3340;--accent:#86b4ff;--good:#6fcf97;--bad:#ff8090;--warn:#e7c06a;--tile:#202734;--code:#222936}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
main,header,footer{max-width:1100px;margin:0 auto;padding:0 16px}
header{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding-top:24px}
header .kicker{color:var(--muted);font-size:13px;letter-spacing:.06em;text-transform:uppercase}
header h1{margin:4px 0 2px;font-size:28px;line-height:1.15}
header .theme{color:var(--muted);margin:0}
.pill{display:inline-block;padding:1px 8px;border-radius:999px;border:1px solid var(--line);font-size:12px;color:var(--muted);white-space:nowrap}
.pill.wait{color:var(--accent);border-color:var(--accent)}
.pill.kept{color:var(--accent)}.pill.loose{color:var(--muted)}
button#theme{background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:6px 10px;cursor:pointer;font:inherit}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;margin:20px 0}
.tile{display:block;background:var(--tile);border-radius:10px;padding:12px 14px;color:inherit;text-decoration:none}
.tile b{display:block;font-size:26px;line-height:1.1}
.tile span{color:var(--muted);font-size:13px}
.tile.bad b{color:var(--bad)}.tile.good b{color:var(--good)}
.strip{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 6px}
.strip img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:8px;border:1px solid var(--line);display:block}
section{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:16px 18px;margin:14px 0}
section h2{margin:0 0 10px;font-size:18px}
section p{margin:6px 0}
.muted{color:var(--muted)}
.indent{margin:2px 0 2px 1.5em}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}
.card{border:1px solid var(--line);border-radius:10px;padding:12px}
.card a.go{display:inline-block;background:var(--accent);color:var(--panel);padding:6px 12px;border-radius:8px;text-decoration:none;font-weight:600}
.card b{font-size:16px}
code{background:var(--code);padding:1px 5px;border-radius:5px;font-size:13px;word-break:break-all}
table{border-collapse:collapse;width:100%;font-size:14px}
th,td{text-align:left;vertical-align:top;padding:6px 8px;border-top:1px solid var(--line)}
th{color:var(--muted);font-weight:600;border-top:0}
.scroll{overflow-x:auto}
.down{color:var(--bad);font-weight:700}.up{color:var(--good);font-weight:700}
.grade{font-size:22px;font-weight:700}
.grade.tuned{color:var(--good)}.grade.notdone{color:var(--bad)}.grade.untuned{color:var(--warn)}
ul.plain{margin:6px 0;padding-left:20px}
.row{padding:8px 0;border-top:1px solid var(--line)}.row:first-of-type{border-top:0}
.row q{font-style:italic;color:var(--muted)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
figure{margin:0}figure img{width:100%;height:auto;border-radius:8px;border:1px solid var(--line);display:block}
figcaption{font-size:13px;margin-top:4px}
details{border-top:1px solid var(--line);padding:8px 0}details:first-of-type{border-top:0}
summary{cursor:pointer;font-weight:600}
pre{white-space:pre-wrap;font-size:13px;background:var(--code);padding:10px;border-radius:8px}
ol.q li{margin:8px 0}
footer{color:var(--muted);font-size:12px;padding-bottom:28px}
.hook{font-size:20px;line-height:1.35;font-weight:600;margin:4px 0 10px}
.villain q{font-style:italic;color:var(--muted)}
.missing{color:var(--warn)}
textarea.told{width:100%;min-height:12em;font:14px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--ink);background:var(--code);border:1px solid var(--line);border-radius:8px;padding:10px;resize:vertical}
.grade-line{margin:2px 0 4px}
#first{border-width:2px}
#first h2{font-size:16px;margin:14px 0 6px}#first h2:first-child{margin-top:0}
#first p.cmd{font-size:17px}
.shots{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px;margin:8px 0}
.shots figure img{aspect-ratio:16/10;object-fit:cover}
details.fold{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 18px;margin:10px 0}
details.fold>summary{font-size:15px}
details.fold>section{border:0;padding:8px 0 0;margin:0}
@media (max-width:600px){header h1{font-size:22px}.tile b{font-size:22px}}
`;

const SCRIPT = `(function(){var r=document.documentElement,b=document.getElementById("theme");try{var t=localStorage.getItem("yard-stop-theme");if(t)r.setAttribute("data-theme",t)}catch(e){}
b.addEventListener("click",function(){var d=r.getAttribute("data-theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");var n=d==="dark"?"light":"dark";r.setAttribute("data-theme",n);try{localStorage.setItem("yard-stop-theme",n)}catch(e){}})})();`;

const section = (id: string, title: string, body: string): string => `<section id="${id}"><h2>${esc(title)}</h2>${body}</section>`;
const list = (items: readonly string[], empty: string): string => (items.length ? `<ul class="plain">${items.map((i) => `<li>${i}</li>`).join("")}</ul>` : `<p class="muted">${esc(empty)}</p>`);
const tableOf = (cols: readonly string[], rows: readonly (readonly string[])[]): string =>
  `<div class="scroll"><table><thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

/** One ledger row as the owner reads it: the id and its reading, the words, what the harness took from them. */
const rowHtml = (r: StopData["readAs"][number]): string =>
  `<div class="row"><code>${esc(r.id)}</code> <span class="pill ${r.reading.includes(", kept,") ? "kept" : "loose"}">${esc(r.reading)}</span>${r.changed ? ` <span class="pill">${esc(r.changed)}</span>` : ""}<br>${r.quote ? `<q>${esc(r.quote)}</q><br>` : ""}→ ${esc(r.rule)}<br><span class="muted">Held by: ${esc(r.held)}</span>${r.other ? `<br><span class="muted">${esc(/^Or\b/.test(r.other) ? r.other : `Or: ${r.other}`)}</span>` : ""}</div>`;

function marks(m: NonNullable<StopData["marks"]>): string {
  return section(
    "marks",
    "The marks page",
    `${m.head.filter((h) => !h.startsWith("Each line:")).map((h) => `<p${h.startsWith("One word") ? "" : ' class="muted"'}>${esc(h)}</p>`).join("")}${m.sections
      .map((s, i) => `<details${i === 0 || s.title.startsWith("Every game, held by a gate") ? " open" : ""}><summary>${esc(s.title)}</summary>${s.rows.map(rowHtml).join("")}</details>`)
      .join("")}`,
  );
}

/** The other ways to play (the text game, each variant, each open direction): the first screen names the main one. */
function play(d: StopData): string {
  const card = (p: StopData["play"][number]) => {
    const link = p.href !== null && safeHref(p.href) ? `<p><a class="go" href="${esc(p.href)}">Play</a></p>` : "";
    const cmd = p.command ? `<p><code>${esc(p.command)}</code></p>` : "";
    return `<div class="card"><b>${esc(p.label)}</b>${p.note ? `<p class="muted">${esc(p.note)}</p>` : ""}${link}${cmd}</div>`;
  };
  // The slice may draw a picture not made yet as its stand-in; the page names each (T7.md, HO 2026-12-10).
  const intro = d.intro === null ? "" : d.intro.standIns.length === 0 ? `<p class="muted">The intro's ${d.intro.screens} screens are drawn with the game's own pictures.</p>` : `<p class="missing">The intro's ${d.intro.screens} screens draw ${d.intro.standIns.length === 1 ? "one picture" : `${d.intro.standIns.length} pictures`} not made yet as ${d.intro.standIns.length === 1 ? "a stand-in" : "stand-ins"}: ${esc(d.intro.standIns.map((x) => `screen ${x.screen}${x.picture ? ` (${x.picture})` : ""}`).join(", "))}.</p>`;
  const copy = d.copy === null ? "" : `<p class="muted">The play copy: built at ${esc(d.copy.commit.slice(0, 12))} by ${esc(d.copy.stage)}'s end in its ${esc(d.copy.lane)} lane, ${esc(day(d.copy.built))}.</p>`;
  return section("play", "Other ways to play", `${copy}${d.play.length ? `<div class="cards">${d.play.map(card).join("")}</div>` : '<p class="muted">None.</p>'}${intro}`);
}

/**
 * The balance read of the owner's recorded runs (BRIEF 5.23, 5.24; balance.ts), in plain words and few numbers: a
 * reading, never a gate. Its first screen shows, and the rest is folded behind it (harness unit HR-C: the owner reads
 * by eye and wants few words). Its ids and files are in the maintainer's part.
 */
function yourPlay(d: StopData): string {
  const p = d.yourPlay;
  if ("missing" in p) return section("your-play", "Your play", `<p class="muted">${esc(p.missing)}</p>`);
  const glance = balanceGlance(p).map((l) => (l.startsWith("  ") ? `<p class="indent">${esc(l.trim())}</p>` : `<p>${esc(l)}</p>`)).join("");
  const parts = p.runs.length === 0 && p.refused.length === 0 ? [] : balanceParts(p, { ids: false });
  const rest = parts.length === 0 ? "" : `<details><summary>${esc(THE_REST)}</summary>${parts.map((x) => `<h3>${esc(x.title)}</h3>${list(x.lines.map(esc), "")}`).join("")}</details>`;
  return section("your-play", "Your play", `${glance}${rest}`);
}

/** What the owner's parts leave out for the maintainer (ids, files, a speaker's workshop id), folded shut. */
function maintainer(d: StopData): string {
  if (d.maintainer.length === 0) return "";
  return section("maintainer", "For the maintainer", d.maintainer.map((m) => `<details><summary>${esc(m.title)}</summary>${list(m.lines.map(esc), "")}</details>`).join(""));
}

function grade(d: StopData): string {
  if (d.grade === null) return "";
  const cls = d.grade.grade === "tuned" ? "tuned" : d.grade.grade === "not done" ? "notdone" : "untuned";
  const bands = d.bands.length
    ? tableOf(["Band", "Value", "State", "Source"], d.bands.map((b) => [`<code>${esc(b.check)}</code>`, esc(b.value), esc(b.state), esc(b.source)]))
    : '<p class="muted">No band has been read yet.</p>';
  return section(
    "grade",
    "The grade",
    `${d.grade.why.length ? list(d.grade.why.map(esc), "") : `<p class="grade ${cls}">Every gate passes and every deciding band holds.</p>`}${bands}<h3>Open, furthest out first</h3>${list(d.open.map(esc), "No band is open.")}`,
  );
}

function changes(d: StopData): string {
  if (d.n === 1) return "";
  const arrow = (p: string) => (p === "down" ? '<span class="down" title="cut">▼ cut</span>' : p === "up" ? '<span class="up" title="power up">▲</span>' : "");
  const rows = d.changes.map((c) => [arrow(c.power), `<code>${esc(c.path)}</code>`, `${esc(c.before)} → ${esc(c.after)}`, esc(c.why || c.cause), esc([c.probe, c.confirm].filter(Boolean).join("; ")), esc(c.effect)]);
  return section(
    "changes",
    "Changes",
    `${d.changes.length ? tableOf(["", "What", "Moved", "Why", "Measured", "Eases or hardens"], rows) : '<p class="muted">Nothing moved player power or an example of yours since the last stop.</p>'}` +
      `<p>Caps removed: ${d.caps.removed.length}. Caps kept: ${d.caps.kept.length}.</p>${d.caps.kept.length ? list(d.caps.kept.map(esc), "") : ""}` +
      `<p>Easing ledger: ${d.easing.eases} of ${d.easing.total} changes eased the game; ${d.easing.hardens} hardened it.</p>`,
  );
}

function readAs(d: StopData): string {
  const rows = d.readAs.map(rowHtml);
  return section("read-as", "Read as", `${rows.length ? `<p class="muted">One word changes a reading: "${esc(d.readAs[0]!.id)} example", "${esc(d.readAs[0]!.id)} loose", "${esc(d.readAs[0]!.id)} every game".</p>${rows.join("")}` : '<p class="muted">No sentence of yours was read since the last stop.</p>'}`);
}

function decided(d: StopData): string {
  const order = ["owner-seat", "design", "tuning", "taste-proxy", "runner"];
  const sorted = [...d.decided].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
  const one = (x: Decision) => `<div class="row"><b>${esc(x.stage)}</b> ${esc(x.what)}<br><span class="muted">Instead: ${esc(x.alternative)}. To overrule: ${esc(x.overrule)}.</span></div>`;
  const measured = (t: StopData["daggers"][number]) => !/^(no check reads it|not measured)/.test(t.measured);
  const daggers = [...d.daggers].sort((a, b) => Number(measured(b)) - Number(measured(a)));
  const dagger = daggers.length
    ? `<details><summary>Proposed and invented numbers: ${daggers.length}, ${daggers.filter(measured).length} measured in this run</summary>${tableOf(["Target", "Line", "Source", "Measured"], daggers.map((t) => [`<code>${esc(t.id)}</code>`, esc(t.line), esc(t.source), esc(t.measured)]))}</details>`
    : "";
  const red = d.lateNotes.red.length ? `<p class="down">Notes nobody took: ${esc(d.lateNotes.red.join(", "))}. They go back to intake.</p>` : "";
  return section("decided", "Decided in your seat", `${red}${sorted.length ? sorted.map(one).join("") : '<p class="muted">Nothing was decided in your seat since the last stop.</p>'}${dagger}`);
}

function look(d: StopData): string {
  const shown = d.look.filter((p) => p.uri !== null);
  const left = d.look.filter((p) => p.uri === null);
  const fig = (p: StopData["look"][number]) => `<figure><img src="${p.uri}" alt="${esc(p.caption)}" loading="lazy"><figcaption>${esc(p.caption)}${p.measures ? `<br><span class="muted">${esc(p.measures)}</span>` : ""}</figcaption></figure>`;
  return section(
    "look",
    "Look",
    `${shown.length ? `<div class="grid">${shown.map(fig).join("")}</div>` : '<p class="muted">No pictures were left for this stop.</p>'}${left.length ? `<p class="muted">Not embedded, over the page's size: ${esc(left.map((p) => p.file).join(", "))}.</p>` : ""}`,
  );
}

function questions(d: StopData): string {
  if (d.n === 3) return "";
  const body = d.questions.length
    ? `<p class="muted">Silence keeps the default.</p><ol class="q">${d.questions.map((q) => `<li id="${esc(q.id.toLowerCase())}"><b>${esc(q.ask)}</b><br>Default: <b>${esc(q.default)}</b>${q.why ? `<br><span class="muted">${esc(q.why)}</span>` : ""}</li>`).join("")}</ol>`
    : '<p class="muted">No questions.</p>';
  return section("questions", "Questions", body);
}

/**
 * How the owner's "this is wrong, go back" is taken (DESIGN 1.4), on every page, and each time since the last stop he
 * sent the run back.
 */
function goBack(d: StopData): string {
  const sent = d.backs.map(
    (b) =>
      `<div class="row">${esc(day(b.at))}: back to <b>${esc(b.to.join(", "))}</b> on your words (<code>${esc(b.notes.join(", "))}</code>)${b.keep.length ? `, keeping ${esc(b.keep.join(", "))}` : ""}. ${b.to.length === 1 ? "It was" : "They were"} done again${b.following.length ? `; ${esc(b.following.join(", "))} followed on what changed` : ""}.</div>`,
  );
  return section(
    "go-back",
    "If something built is wrong",
    `<p>Say so, in your words, and say what stands. A stage already done reads no new note, so the session sends the run back to the stage your words bear on (<code>pnpm yard back</code>): that stage is done again with your words, and every stage after it goes round on what changed, keeping the rest. What you say stands only follows.</p>${sent.join("")}`,
  );
}

function spoilers(d: StopData): string {
  const one = (s: StopData["spoilers"][number]) =>
    `<details><summary>${esc(s.title)}</summary>${s.table ? tableOf(s.table.columns, s.table.rows.map((r) => r.map(esc))) : `<pre>${esc(s.text ?? "")}</pre>`}</details>`;
  return section("spoilers", "Spoilers", d.spoilers.length ? `<p class="muted">Folded shut. Play first.</p>${d.spoilers.map(one).join("")}` : '<p class="muted">None for this stop.</p>');
}

/** A few markdown marks a one page uses: **bold**, *italic*, `code`. Escaped first. */
const inline = (s: string): string =>
  esc(s)
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/\*([^*]+)\*/g, "<i>$1</i>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");

/** Markdown lines as paragraphs and one level of bullets; a line indented under a bullet continues it. */
function markdown(lines: readonly string[]): string {
  const blocks: { kind: "li" | "p"; text: string }[] = [];
  for (const l of lines) {
    if (l.trim() === "") blocks.push({ kind: "p", text: "" });
    else if (/^\s*[-*]\s/.test(l)) blocks.push({ kind: "li", text: l.replace(/^\s*[-*]\s+/, "") });
    else if (blocks.length > 0 && blocks[blocks.length - 1]!.text !== "") blocks[blocks.length - 1]!.text += ` ${l.trim()}`;
    else blocks.push({ kind: "p", text: l.trim() });
  }
  let out = "";
  let open = false;
  for (const b of blocks.filter((x) => x.text !== "")) {
    if (b.kind === "li" && !open) out += '<ul class="plain">';
    if (b.kind !== "li" && open) out += "</ul>";
    open = b.kind === "li";
    out += b.kind === "li" ? `<li>${inline(b.text)}</li>` : `<p>${inline(b.text)}</p>`;
  }
  return open ? `${out}</ul>` : out;
}

const missingP = (why: string): string => `<p class="missing">${esc(why.charAt(0).toUpperCase() + why.slice(1))}.</p>`;

/**
 * The hook sentence, and at the theme the villain: under the title, before anything else (BRIEF 5.17: "the hook, the
 * title and the villain are settled at the story stage and shown first at the theme stop"; LN12).
 */
function storyHead(d: StopData): string {
  const s = d.story;
  const hook = "text" in s.hook ? `<p class="hook">${esc(s.hook.text)}</p>` : missingP(s.hook.missing);
  const v = s.villain;
  if (d.n !== 1) return hook;
  const villain =
    "missing" in v
      ? missingP(v.missing)
      : `<p class="villain"><span class="muted">The villain:</span> <b>${esc(v.name)}</b>${v.want ? `. Wants ${esc(v.want)}.` : ""}${v.line ? ` <q>${esc(v.line)}</q>` : ""}</p>`;
  return `${hook}${villain}`;
}

/** At the theme: the story's one page, then the picked style's composed screens. */
function onePage(d: StopData): string {
  const p = d.story.onePage;
  if (p === null) return "";
  return section("one-page", "On one page", "missing" in p ? missingP(p.missing) : `${markdown(p.lines)}<p class="muted">From <code>${esc(p.from)}</code>.</p>`);
}

/**
 * The story as a run tells it, every line with who says it, as plain text the owner writes over (BRIEF 5.22). A speaker
 * the game gives no name is shown by where they first speak; their workshop ids are in the maintainer's part.
 */
function told(d: StopData): string {
  const t = d.story.told;
  if ("missing" in t) return section("told", "The story, as it is told", `<p class="muted">${esc(t.missing)}</p>`);
  const rows = Math.min(40, t.text.split("\n").length + 1);
  const unnamed = t.speakers.some((x) => x.from === "where they speak") ? '<p class="muted">A speaker the game gives no name is shown by where they first speak.</p>' : "";
  return section(
    "told",
    "The story, as it is told",
    `<p class="muted">Every line in the order a run plays it, ${t.lines} in all.</p><textarea class="told" rows="${rows}" spellcheck="false" aria-label="The story, every line in order">${esc(t.text)}</textarea>${unnamed}<p class="muted">From <code>${esc(t.from)}</code>.</p>`,
  );
}

/** The advisory lists the stages hold open, each line as its check wrote it; drawn only when a stage holds one. */
function listed(d: StopData): string {
  if (d.listed.length === 0) return "";
  const one = (x: StopData["listed"][number]) => `<details><summary>${esc(x.stage)}: <code>${esc(x.check)}</code>, ${x.lines.length} ${x.lines.length === 1 ? "line" : "lines"}</summary>${list(x.lines.map(esc), "")}</details>`;
  return section("listed", "Listed, blocking nothing", `<p class="muted">Each line as its check wrote it. They block nothing; the stage that holds them works from them.</p>${d.listed.map(one).join("")}`);
}

function screens(d: StopData): string {
  const sc = d.story.screens;
  if (sc === null) return "";
  if ("missing" in sc) return section("screens", "The picked style, composed", missingP(sc.missing));
  const shown = sc.pictures.filter((p) => p.uri !== null);
  const left = sc.pictures.filter((p) => p.uri === null);
  return section(
    "screens",
    "The picked style, composed",
    `<div class="grid">${shown.map((p) => `<figure><img src="${p.uri}" alt="${esc(p.caption)}" loading="lazy"><figcaption>${esc(p.caption)}</figcaption></figure>`).join("")}</div>${left.length ? `<p class="muted">Not embedded, over the page's size: ${esc(left.map((p) => p.file).join(", "))}.</p>` : ""}<p class="muted">From <code>${esc(sc.from)}</code>.</p>`,
  );
}

// ---- the first screen ------------------------------------------------------------------------------------------

/** The words of a page's first screen, as the owner reads them: its header and `#first`, tags out, each word once. */
export function firstScreenWords(html: string): number {
  const header = /<header>([\s\S]*?)<\/header>/.exec(html)?.[1] ?? "";
  const first = /<section id="first">([\s\S]*?)<\/section>/.exec(html)?.[1] ?? "";
  const text = `${header} ${first}`
    .replace(/<button[\s\S]*?<\/button>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(?:amp|lt|gt|quot|#39);/g, " ");
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

function firstSection(f: FirstScreen): string {
  const p = f.play;
  const lacks = p.lacks.length > 0 ? `<p class="missing">This checkout lacks what the game's client imports. First run <code>${esc(addConesLine(p.lacks))}</code>.</p>` : "";
  const how = `${lacks}<p class="cmd">In <code>yard/</code>, run <code>${esc(p.command)}</code>, then open <code>${esc(p.address)}</code>.</p>${p.built === null ? '<p class="missing">No play copy is recorded, so this builds the game where you run it.</p>' : `<p class="muted">${esc(p.built)}</p>`}`;
  const shots = f.pictures.length ? `<div class="shots">${f.pictures.map((x) => `<figure><img src="${x.uri}" alt="${esc(x.caption)}"><figcaption>${esc(x.caption)}</figcaption></figure>`).join("")}</div>` : "";
  const ul = (xs: readonly string[], none: string, tag = "ul") => (xs.length ? `<${tag} class="plain">${xs.map((x) => `<li>${esc(x)}</li>`).join("")}</${tag}>` : `<p class="muted">${esc(none)}</p>`);
  return `<section id="first"><h2>Play it</h2>${how}${shots}<h2>What changed</h2>${ul(f.changed, "Nothing since you last looked.")}<h2>Worst still open</h2>${ul(f.worst, "Nothing is open.", "ol")}<h2>Yours to decide</h2>${ul(f.decide, "Nothing waits on your answer. Play it, then say what is wrong in your own words, or that it can go on.")}</section>`;
}

/**
 * The first screen at most the budget's words: lines leave from the end of what changed, then of what is open, down to
 * two of each, then the rest of what changed, then what is open down to one. What leaves is still on the page, folded.
 */
function fitFirst(f: FirstScreen, header: string, budget: number): string {
  let cut: FirstScreen = f;
  const words = (x: FirstScreen) => firstScreenWords(`<header>${header}</header>${firstSection(x)}`);
  const steps: ((x: FirstScreen) => FirstScreen | null)[] = [
    (x) => (x.changed.length > 2 ? { ...x, changed: x.changed.slice(0, -1) } : null),
    (x) => (x.worst.length > 2 ? { ...x, worst: x.worst.slice(0, -1) } : null),
    (x) => (x.changed.length > 0 ? { ...x, changed: x.changed.slice(0, -1) } : null),
    (x) => (x.worst.length > 1 ? { ...x, worst: x.worst.slice(0, -1) } : null),
  ];
  for (const step of steps)
    for (let next = step(cut); next !== null && words(cut) > budget; next = step(cut)) cut = next;
  return firstSection(cut);
}

/** One part below the first screen, folded shut, its heading a plain sentence with its count. A part with nothing in
 * it (`n` 0) is left out. */
const fold = (summary: string, body: string, n = 1): string => (body === "" || n === 0 ? "" : `<details class="fold"><summary>${esc(summary)}</summary>${body}</details>`);
const count = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

/** Every open item with its ids and all, and what is still being read. */
function openAll(d: StopData): string {
  const reading = d.reading.length === 0 ? "" : `<p class="muted">Still being read, and this page is written again when it ends:</p>${list(d.reading.map(esc), "")}`;
  if (d.openAll.length === 0) return reading === "" ? "" : section("open", "Everything still open", reading);
  return section("open", "Everything still open", `<p class="muted">Worst first. None of it holds the game back unless it says the game cannot be played.</p>${list(d.openAll.map((x) => `<b>${esc(x.stage)}</b> ${esc(x.raw)}`), "")}${reading}`);
}

/** The page, whole. */
export function renderStopPage(d: StopData): string {
  const name = "text" in d.story.title ? d.story.title.text : d.game.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  const gradeCls = d.grade === null ? "" : d.grade.grade === "tuned" ? "tuned" : d.grade.grade === "not done" ? "notdone" : "untuned";
  const header = `<div><div class="kicker">stop ${d.n} · ${esc(d.title)}</div><h1>${esc(name)}</h1>${"missing" in d.story.title ? missingP(d.story.title.missing) : ""}${storyHead(d)}${d.grade ? `<p class="grade-line grade ${gradeCls}">${d.n === 3 ? "Grade" : "Grade so far"}: ${esc(d.grade.grade)}</p>` : ""}<p class="theme"><span class="pill${d.standing === "waiting for you" ? " wait" : ""}">${esc(d.standing)}</span></p></div><button id="theme" type="button" aria-label="Light or dark">◐</button>`;
  const t = d.story.told;
  const lines = "missing" in t ? 0 : t.lines;
  const shown = d.story.screens === null || "missing" in d.story.screens ? 0 : d.story.screens.pictures.length;
  const yours = "missing" in d.yourPlay ? 0 : d.yourPlay.runs.length;
  const listedLines = d.listed.reduce((a, x) => a + x.lines.length, 0);
  const rows = d.marks?.sections.reduce((a, x) => a + x.rows.length, 0) ?? 0;
  const folds = [
    d.marks ? fold(`The marks page: ${count(rows, "row", "rows")}.`, marks(d.marks)) : "",
    fold(`Everything still open, with where each came from: ${count(d.openAll.length, "item", "items")}.`, openAll(d), d.openAll.length),
    fold(`The story as it is told: ${count(lines, "line", "lines")}.`, `${onePage(d)}${told(d)}`),
    d.story.screens === null ? "" : fold(`The picked style, composed: ${count(shown, "screen", "screens")}.`, screens(d)),
    fold(`Other ways to play: ${count(d.play.length, "way", "ways")}.`, play(d), d.play.length),
    fold(`Your recorded runs, read: ${count(yours, "run", "runs")}.`, yourPlay(d), yours),
    d.grade === null ? "" : fold(`The grade and its bands: ${count(d.bands.length, "band", "bands")}.`, grade(d)),
    d.n === 1 ? "" : fold(`Changes to the game's strength: ${count(d.changes.length, "change", "changes")}.`, changes(d), d.changes.length),
    fold(`Your sentences, as read: ${count(d.readAs.length, "sentence", "sentences")}.`, readAs(d), d.readAs.length),
    fold(`Decided in your seat: ${count(d.decided.length, "decision", "decisions")}.`, decided(d), d.decided.length + d.daggers.length),
    fold(`Lists that block nothing: ${count(listedLines, "line", "lines")}.`, listed(d), listedLines),
    fold(`The look, with its measures: ${count(d.look.length, "picture", "pictures")}.`, look(d), d.look.length),
    fold(`What no number here measures: ${count(d.notMeasured.length, "line", "lines")}.`, section("not-measured", "Not measured", list(d.notMeasured.map(esc), ""))),
    d.n === 3 ? "" : fold(`Every question, with its default: ${count(d.questions.length, "question", "questions")}.`, questions(d), d.questions.length),
    fold(`If something built is wrong: you sent the run back ${count(d.backs.length, "time", "times")}.`, goBack(d)),
    fold(`Spoilers: ${count(d.spoilers.length, "part", "parts")}.`, spoilers(d), d.spoilers.length),
    fold(`For the maintainer: ${count(d.maintainer.length, "part", "parts")}.`, maintainer(d), d.maintainer.length),
  ];
  return [
    "<!doctype html>",
    '<html lang="en">',
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${esc(name)}: stop ${d.n}</title>`,
    `<style>${CSS}</style>`,
    "</head>",
    "<body>",
    `<header>${header}</header>`,
    `<main>${fitFirst(d.first, header, LIMITS["stop.first-screen-words"].value)}${folds.join("")}</main>`,
    `<footer>Built from the run folder at ${esc(day(d.now))}, covering ${esc(day(d.since))} on.${d.unread.length ? ` Not read: ${esc(d.unread.join("; "))}.` : ""}</footer>`,
    `<script>${SCRIPT}</script>`,
    "</body>",
    "</html>",
    "",
  ].join("\n");
}

/** Every link of a page that does not resolve inside it: an anchor with no element of that id, or a link with a host. */
export function brokenLinks(html: string): string[] {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]!));
  const out: string[] = [];
  for (const m of html.matchAll(/\b(href|src)="([^"]*)"/g)) {
    const v = m[2]!;
    if (m[1] === "src" && v.startsWith("data:")) continue;
    if (v.startsWith("#")) {
      if (!ids.has(v.slice(1))) out.push(v);
    } else if (!safeHref(v)) out.push(v);
  }
  return out;
}
