// Every word and thing on screen explains itself and opens its wiki page (row LN496, the owner, 2026-12-19: "like every
// other game, hovering over something should bring up a tooltip and clicking should bring up the wiki."; and LN473's
// hover and click: "if I hover over them it pulls up a popout and if I click on the keyword it opens up the wiki page
// for that mechanic.").
//
// What it reads, from the facts step's explanation pass (loops/explain-facts.ts) on the frames at rest of the game's
// run, each meaning (a word by its term, a thing by its page) taken once on the first frame that draws it:
//
// - by the mouse (1440 by 900): resting on each `[data-term]` and `[data-thing]` shows its explanation
//   (`screen.tip-unshown`), which stays while the mouse rests there (`screen.tip-closes`); a click on one that does nothing else opens its page where the build's wiki file holds it,
//   and nothing where it does not (`screen.click-no-wiki`, `screen.click-wiki-unasked`), and plays nothing
//   (`screen.click-acted`) (packages/shell/gfx/explain.ts `hoverShows`, GRAMMAR rules 1 and 6);
// - by a finger in Chromium and in WebKit (the phone's first size for a game drawn in the phone form, a touch desk
//   else): a tap on one that does nothing else, a hold on one that acts, shows its explanation (`screen.tip-untapped`,
//   `screen.tip-unheld`) and plays nothing (`screen.tip-acted`);
// - its way to its page, by the mouse and by a finger: a click where it does nothing else, else the one stated step
//   (its held explanation's Wiki control, or for a word in a card or a control the word inside the card's held
//   explanation); the page opens over the game (`screen.wiki-not-over`), is its own (`screen.wiki-other`), closes
//   (`screen.wiki-no-close`), and closing returns to the same moment, the same view and revision, page and layer
//   (`screen.wiki-moment-lost`); none reached is `screen.wiki-unreached`;
// - the census, every frame: what looks like it means something and carries neither mark, a card face, a glyph (not one
//   beside words in its own row: their icon), anything with a title or an aria-label, with no explanation either, in the game's regions
//   (packages/shell/gfx/marks.ts), is `screen.thing-unmarked`, once a thing; so is a named picture, or an anchor of words that is no control
//   and carries no mark where its words name a page the build's wiki file holds (a foe's plate named as its page is, with
//   no `PlateModel.page`); one whose words name no page has no page to open: those are listed once,
//   `screen.thing-no-page`, a plain finding, and each is walked as a `tip` (a hover, and a finger's tap, must show its
//   words: `screen.tip-unshown`, `screen.tip-untapped`; a click on it opens nothing and plays nothing);
// - each mark's page against the wiki file: a word, a thing or a card offered marked with a page the file does not hold,
//   where its name names a page the file holds (a card face's id mistyped: its click and its Wiki control reach nothing),
//   is `screen.wiki-page-missing`; one whose name names no page of the file (a thing of the client alone, as the
//   bench's Bench Bell) is listed once, `screen.thing-page-absent`, a plain finding. A game cannot pass by marking
//   nothing: one whose pages mark no word and no thing at all is `screen.nothing-marked`;
// - each mark drawn on frames at rest that no way walked, as no frame has it in reach: in sight there under what draws
//   nothing and takes the pointer (a clear layer over it) is `screen.mark-unreached`; under what is drawn over it, or
//   past the window's edge, on every frame, is listed, `screen.mark-unwalked`, a plain finding (the run never shows it in
//   reach; the holds, going in and the upgrades say so too).
//
// A game that names no terms says so once (`wiki.no-registry`, a plain finding); its things are read as any game's.

import type { MarksFrame, WayRead } from "../../../packages/shell/gfx/marks.ts";
import { spoilerFoe } from "../../../packages/wiki/src/ask.ts";
import type { GameTerms } from "../../../packages/wiki/src/registry.ts";
import { compileTerms } from "../../../packages/wiki/src/registry.ts";
import type { Check, Fault, Game } from "../types.ts";
import { termsFor } from "../wiki/terms-read.ts";
import { tally } from "./facts.ts";
import { explainVerdict, noExplain, note, openExplain, spotsOf, termNamer, unreachedMarks, unreachedNote, walkFaults, walkedSaid } from "./explain.ts";

const ROW = "LN496";

const WHAT: Readonly<Record<string, string>> = { card: "a card face", glyph: "a glyph", image: "an image", titled: "a title or a label", explained: "an anchor of words" };

/** The page of the build's wiki file whose title an anchor's words name (its title whole, or before a colon, its count and a tier's "+" dropped), or null. */
export function pageNamed(name: string, titles: Readonly<Record<string, string>>): string | null {
  const fold = (s: string) => s.replace(/\++\s*$/, "").replace(/\d+/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  const said = [fold(name), fold(name.split(":")[0] ?? "")].filter((s) => s !== "");
  for (const [id, title] of Object.entries(titles)) if (said.includes(fold(title))) return id;
  return null;
}

/**
 * The census: each thing that carries no mark, once, at the first frame that draws it, with how many frames draw it.
 * A card face, a glyph or a label with no mark and no explanation is a fault. A named picture is one where its name names
 * a page the wiki file holds (`titles`, page id to title), and else is art with no page of its own. An anchor of words
 * with no mark explains itself (a hover shows it): it is a fault where its words name a page the wiki file holds, which
 * no click on it reaches, and else is listed in `alone` (no page to reach: the wiki holds none of it).
 */
export function unmarkedThings(frames: readonly Pick<MarksFrame, "frame" | "kind" | "marks">[], titles: Readonly<Record<string, string>> = {}, termNamed: (title: string) => string | null = () => null): { readonly faults: Fault[]; readonly alone: readonly string[] } {
  const found = new Map<string, { fault: Fault; n: number }>();
  const alone = new Set<string>();
  for (const f of frames)
    for (const u of f.marks.unmarked) {
      const page = u.what === "explained" || u.what === "image" ? pageNamed(u.name, titles) : null;
      // An anchor of words whose title names a term whole is that term's (packages/shell/src/ui/Tip.tsx `pageOfOpen`):
      // a click on it opens the term's page, with no mark. Regression (harness-words verify r4): delve's Rise, Guard and
      // Rime were called out of their pages' reach here, and faulted for opening them by the click's walk.
      if (u.what === "explained" && ((t) => t !== null && titles[`t:${t}`] !== undefined)(termNamed(u.name))) continue;
      if (u.what === "explained" && page === null) {
        alone.add(u.name.replace(/\d+/g, "#"));
        continue;
      }
      // A picture named by no page (the title's, an ending's art) is legitimately without one (harness-words, 2026-12-20).
      if (u.what === "image" && page === null) continue;
      const key = `${u.what}\u0000${u.name.replace(/\d+/g, "#")}`;
      const had = found.get(key);
      if (had !== undefined) {
        had.n++;
        continue;
      }
      const where = u.region === null ? "" : ` in ${u.region}`;
      found.set(key, {
        n: 1,
        fault: {
          code: "screen.thing-unmarked",
          path: `${f.frame} (${f.kind ?? "a page"})`,
          message:
            page !== null
              ? `${WHAT[u.what]} "${u.name}"${where} explains itself but carries no mark, so no click reaches its page, though the wiki file holds it (${page}, "${titles[page]}")`
              : u.what === "card"
                ? `a card face "${u.name}"${where} carries no mark: no data-thing (its page, c:<id>) and it is no card offered (data-pick), so no page is reached from it`
                : `${WHAT[u.what] ?? u.what} "${u.name}"${where} carries no mark and stands in no explanation: no data-thing, data-term or data-term-of on it or round it, so neither an explanation nor a page is reached from it`,
          row: ROW,
          fix: u.what === "card" ? "give the card face its pack id (CardFace `id`, page c:<id>): the shell marks it data-thing" : page !== null ? `give its anchor its page: useTip(words, { page: "${page}" }) or useThing (a foe's plate: PlateModel.page)` : "draw it through the shell's anchors with its page: useThing(page, words) or useTip(words, { page }) (packages/shell/src/ui/Tip.tsx), a term's chip with data-term-of",
        },
      });
    }
  return { faults: [...found.values()].map(({ fault, n }) => (n === 1 ? fault : { ...fault, message: `${fault.message} (on ${n} frames)` })), alone: [...alone] };
}

/**
 * The pages the wiki file holds for the game's own things, by its data (packages/wiki/src/ask.ts `askFile`): each card's
 * and each trophy's of its pack, each foe's but one met first in the act the wiki hides, and each term's of its registry.
 */
export function pagesOwned(game: Partial<Pick<Game, "content">>, terms: GameTerms | null): ReadonlySet<string> {
  const c = game.content;
  const out = new Set<string>((terms?.terms ?? []).map((t) => `t:${t.id}`));
  if (c === undefined) return out;
  for (const d of Object.values(c.cards ?? {})) out.add(`c:${d.id}`);
  for (const d of Object.values(c.relics ?? {})) out.add(`r:${d.id}`);
  for (const d of Object.values(c.enemies ?? {})) if (!spoilerFoe(game as Game, d)) out.add(`e:${d.id}`);
  return out;
}

/**
 * Each mark whose page the wiki file does not hold, once a page, read on every frame's marks and on every spot the ways
 * walked (a frame drawn at a phone's size or touched marks what the desk may draw plain): a fault where the page is one
 * the file holds for the game's own things (`owned`: the file lost it, so its click and its Wiki control reach nothing),
 * or where its name names a page the file holds (the mark's page is wrong); else listed in `absent` (a thing of the
 * client alone, which the wiki has no page of). Regressions (harness-words): a hand card's face id mistyped
 * (c:scaffold_strike_x for Scaffold Strike) was walked as a thing legitimately without a page, and passed (verify r1);
 * and a card of the pack whose page the wiki file lost, marked with it at a phone's size and drawn with no mark on the
 * desk, was read nowhere (verify r2, c:scaffold_look).
 */
export function missingPages(frames: readonly Pick<MarksFrame, "frame" | "kind" | "marks">[], pages: readonly string[], titles: Readonly<Record<string, string>> = {}, more: { readonly ways?: readonly Pick<WayRead, "way" | "size" | "spots">[]; readonly owned?: ReadonlySet<string> } = {}): { readonly faults: Fault[]; readonly absent: readonly string[] } {
  const held = new Set(pages);
  const owned = more.owned ?? new Set<string>();
  const faults = new Map<string, { fault: Fault; n: number }>();
  const absent = new Map<string, string>();
  const marks = [
    ...frames.flatMap((f) => f.marks.spots.map((s) => ({ path: `${f.frame} (${f.kind ?? "a page"})`, kind: s.kind, name: s.name, page: s.page }))),
    ...(more.ways ?? []).flatMap((w) => w.spots.map((s) => ({ path: `${s.frame} (${w.way} at ${w.size})`, kind: s.spot.kind, name: s.spot.name, page: s.spot.page }))),
  ];
  for (const s of marks) {
    if (s.page === null || held.has(s.page)) continue;
    const named = pageNamed(s.name, titles);
    if (named === null && !owned.has(s.page)) {
      absent.set(s.page, `${s.page} "${s.name}"`);
      continue;
    }
    const had = faults.get(s.page);
    if (had !== undefined) {
      had.n++;
      continue;
    }
    const why = named !== null ? `which the wiki file does not hold, though it holds ${named} ("${titles[named]}") for its name` : `the page of the game's own ${KIND_OF[s.page.slice(0, 2)] ?? "thing"} ${s.page.slice(2)}, and the wiki file does not hold it`;
    faults.set(s.page, {
      n: 1,
      fault: {
        code: "screen.wiki-page-missing",
        path: s.path,
        message: `${s.kind} "${s.name}" is marked with the page ${s.page}, ${why}: its click and its Wiki control reach no page`,
        row: ROW,
        fix: named === null ? "build the wiki file from the game as it is (its shelf build writes wiki/ask.json): every card, trophy and term of the game has its page there" : s.page.startsWith("c:") ? "give the card face its pack id (CardFace `id`: the card's id in the game's pack, page c:<id>)" : `mark it with the page the wiki file holds for it (${named})`,
      },
    });
  }
  return { faults: [...faults.values()].map(({ fault, n }) => (n === 1 ? fault : { ...fault, message: `${fault.message} (${n} more marks)` })), absent: [...absent.values()] };
}

/** The kind of a page by its id's prefix. */
const KIND_OF: Readonly<Record<string, string>> = { "c:": "card", "r:": "trophy", "e:": "foe", "t:": "term", "u:": "rule" };

const check: Check = {
  id: "screen.hover-tooltip-click-wiki",
  rows: [ROW, "LN473"],
  level: "data",
  cls: "advisory",
  holds: { stage: false, why: "an explanation or a wiki page out of reach; the game plays" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.popout-off", "screen.click-opens-nothing", "screen.chip-unmarked", "screen.page-missing", "screen.tip-dead", "screen.tip-flickers", "screen.mark-covered"],
  reads: ["facts"],
  needs: "a client that marks each thing it draws with its wiki page (data-thing through useThing or useTip's page, a card face's id) and its terms (GameWords.terms), so each shows its explanation on a hover, a tap or a hold and opens its page",
  async run(game, ctx) {
    const got = await openExplain(ctx);
    if ("state" in got) return noExplain(check, ctx, got);
    const { index } = got.set;
    const t = await termsFor(ctx);
    const notes: Fault[] = t.terms === null ? [note("wiki.no-registry", t.file, `no registry: the game names no terms (no ${t.file}), so no word is marked or walked; its things are`, "LN473", "copy the scaffold's yard/harness/scaffold/wiki/terms.ts to yard/games/<game>/wiki/terms.ts and state each of the game's terms in it")] : [];
    const walked = walkFaults(index.ways, ["show", "wiki", "tip"], ROW);
    const census = unmarkedThings(index.frames, index.titles ?? {}, termNamer(t.terms === null ? null : compileTerms(t.terms, t.title)));
    const spots = spotsOf(index.ways, ["show", "wiki", "tip"]);
    // An anchor's words as the census keeps them (marks.ts: its first 60 characters), so a long one walked is counted.
    const tipped = new Set(spotsOf(index.ways, ["tip"]).map((s) => s.spot.name.slice(0, 60).replace(/\d+/g, "#")));
    const listed = census.alone.slice(0, 12).map((n) => `"${n}"`).join(", ");
    if (census.alone.length > 0)
      notes.push(note("screen.thing-no-page", got.set.dir, `${census.alone.length} anchors of words carry no page, and the wiki file holds none of them, so a click on them opens nothing (LN496 asks it to open the wiki); ${census.alone.filter((n) => tipped.has(n)).length} of them walked by a hover and a finger's tap: ${listed}${census.alone.length > 12 ? ` and ${census.alone.length - 12} more` : ""}`, ROW, "give the wiki a page of each (a rule's page, u:<rule>) and its anchor that page (useTip(words, { page }))"));
    const missing = missingPages(index.frames, index.pages, index.titles ?? {}, { ways: index.ways, owned: pagesOwned(game, t.terms) });
    if (missing.absent.length > 0)
      notes.push(note("screen.thing-page-absent", got.set.dir, `${missing.absent.length} marks name a page the wiki file does not hold and their names name none of its pages, so their explanations draw no Wiki control: ${missing.absent.slice(0, 8).join(", ")}${missing.absent.length > 8 ? ` and ${missing.absent.length - 8} more` : ""}`, ROW, "give the wiki a page of each, or mark it with no page"));
    // What a game marks: its words and things (a card offered and an anchor with no mark are no mark of their own).
    const marked = index.frames.reduce((n, f) => n + f.marks.spots.filter((s) => s.kind === "word" || s.kind === "thing").length, 0);
    const none: Fault[] = marked === 0 ? [{ code: "screen.nothing-marked", path: got.set.dir, message: `no page of the ${index.frames.length} read marks a word or a thing (data-term, data-thing): nothing on screen explains itself or reaches the wiki`, row: ROW, fix: "draw the game's words through <Words> with its terms, and mark each thing with its page (useThing, a card face's id)" }] : [];
    // A mark no way walked, as no frame has it in reach: a fault where it is in sight under what draws nothing and takes
    // the pointer (a player sees it and cannot reach it), else a plain finding (drawn over, or past the window's edge,
    // on every frame: the run's frames never show it in reach).
    const unreached = unreachedMarks(index);
    const kindOf = new Map(index.frames.map((f) => [f.frame, f.kind]));
    const blocked: Fault[] = unreached
      .filter((u) => u.clear.length > 0)
      .map((u) => ({ code: "screen.mark-unreached", path: `${u.clear[0]!.frame} (${kindOf.get(u.clear[0]!.frame) ?? "a page"})`, message: `${u.kind} "${u.name}"${u.page === null ? "" : ` (${u.page})`} is in sight on ${u.clear.length} of the ${u.frames.length} frames at rest that draw it, under ${u.clear[0]!.under}, which draws nothing there and takes the pointer, and in reach on none: no hover, tap or click reaches it, so neither its explanation nor its page opens`, row: ROW, fix: "take what lies over it out of the pointer's way (pointer-events: none) or off it" }));
    notes.push(...unreachedNote(unreached.filter((u) => u.clear.length === 0), got.set.dir, "walked", ROW));
    const faults = [...none, ...blocked, ...walked, ...census.faults, ...missing.faults];
    const said = [
      walkedSaid(index.ways, ["show", "wiki", "tip"]),
      `the census read ${index.frames.length} frames: ${census.faults.length} things with no mark and no way to their page, ${census.alone.length} anchors of words with no page in the wiki`,
      `wiki file: ${index.pages.length} pages`,
      ...(faults.length === 0 ? [] : [`by code: ${tally(faults.map((f) => f.code))}`]),
    ];
    return explainVerdict(check, ctx, got.set, spots.length + index.frames.length, faults, notes, said);
  },
};

export default check;
