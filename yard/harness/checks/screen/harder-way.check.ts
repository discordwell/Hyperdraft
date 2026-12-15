// The harder way, marked and its pay drawn (BRIEF 5.24, the owner: "I don't know what the hard fight is"; "does that
// give you any reward?"). On every recorded page where the player chooses among ways on (the run page between fights),
// read from the frame facts of either version (screen.ts):
//
// - **A way on** is a control that follows a lead: on a shell page, one whose action key is `follow:<lead>` or walks on
//   (`walkBeat`); on the first game's own client, a lead's pin (`data-pin`). It is harder when its lead is the game's
//   elite (by the content's own word for it: the lead's kind, its case's tier).
// - **What a way draws** is its control and everything drawn in its column beside it (its card: the lead's face, its
//   facts, the text over it), each thing given to the nearest way it stands over or under (`drawnBy`).
// - **Marked**: the harder way draws the game's own word for an elite on the board (core text/words.ts `eliteLead`) or
//   "elite", as words or an attribute, and no plain way does. A mark drawn only as a picture, with no word in its label,
//   its tooltip's title or its attributes, is not seen (the second game's elite glyph).
// - **Its pay drawn**: the way's words hold one of the words of what the harder way pays beyond a plain one
//   (packages/sim/src/fight-pay.ts `payWords`: its spendable gold, a named thing it gives, the game's word for a power
//   where it gives a take). A harder way that pays nothing more has nothing to draw, and fails.
// - **One way is one choice** (docs/yard/harness/WORDS.md rule 8; B5.21, narrowed by LN379 on 2026-12-14): a shell
//   page that draws a single way on and nothing else legal as if it were a choice is a page with one choice. A day or a
//   stretch of a map with one way on is fine ("One way on is fine. Look at the Slay the Spire maps"): a map's one stop
//   ahead, drawn on the map the page declares, is the map's lock-in, not one choice. The first game's own client lists
//   nothing legal on its pages, so it is not read for this.
//
// What the content and the core decide is held before T7 (ask delve T7-pay-order), and a fault here names that check
// where the content is the cause: a harder fight that pays nothing more (`fights.harder-pays`, from T5), a harder fight
// the board never offers beside a plain one (`content.board-ways`, from T4).
//
// A harder way is read on a page that offers it beside a plain one. A game whose content has a harder fight and whose
// recorded pages never offer one that way has not shown it: that fails too.
//
// On a run travelled on a map (core run/map.ts), a way on is a stop of the next row (`travel:<stop>`), harder when its
// kind is one of the game's harder fights (a fight of the elite tier), and its pay is what the page's declared map says
// it pays (page.ts `MapStopFacts.pays`). The game's word for that kind marks it, as the elite's word marks a lead.

import type { Game, LeadId } from "../../../packages/core/src/index.ts";
import { harderKinds, relicWord, wordsOf as wordsOf$ } from "../../../packages/core/src/index.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import type { Page } from "./facts.ts";
import { gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";
import type { ControlFact } from "./screen.ts";
import { screenOf } from "./screen.ts";

import type { Pay } from "../../../packages/sim/src/fight-pay.ts";

const ROW = "B5.24-harder-shown";
/** The page with one choice (B5.21, narrowed by LN379). */
const ONE_WAY_ROW = "B5.21-one-way-board";

/**
 * A way on drawn on a page: its control, its lead (null to walk on, or for a stop of a map), the map's stop it goes to
 * (absent off a map), and whether the game marks it harder.
 */
export type Way = { readonly control: ControlFact; readonly lead: string | null; readonly stop?: MapFacts["stops"][number]; readonly harder: boolean };

export function waysOn(game: Game, controls: readonly ControlFact[], map?: MapFacts): Way[] {
  const harderKind = new Set(game.content.map === undefined ? [] : harderKinds(game.content.map));
  const out: Way[] = [];
  const isHarder = (lead: string): boolean => {
    const l = game.content.leads[lead as LeadId];
    if (l === undefined) return false;
    const c = l.target.kind === "case" ? game.content.cases[l.target.case] : undefined;
    return l.kind === "elite" || c?.tier === "elite";
  };
  for (const c of controls) {
    const key = c.attrs["action-key"];
    const pin = c.attrs["pin"];
    if (key !== undefined && key.startsWith("follow:")) {
      const lead = key.split(":")[1]!;
      out.push({ control: c, lead, harder: isHarder(lead) });
    } else if (key === "walkBeat") out.push({ control: c, lead: null, harder: false });
    else if (key !== undefined && key.startsWith("travel:")) {
      const stop = map?.stops.find((s) => s.id === key.slice("travel:".length));
      out.push({ control: c, lead: null, ...(stop === undefined ? {} : { stop }), harder: stop !== undefined && harderKind.has(stop.kind) });
    }
    else if (key === undefined && pin !== undefined) out.push({ control: c, lead: pin, harder: isHarder(pin) });
  }
  return out;
}

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** Something drawn on the page with words: a control or label (its words, label and tooltip's title), or a run of text. */
export type Drawn = { readonly box: Box; readonly words: string; readonly attrs: Readonly<Record<string, string>> };

const overlapX = (a: Box, b: Box): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
const gapY = (a: Box, b: Box): number => Math.max(0, Math.max(a.y, b.y) - Math.min(a.y + a.h, b.y + b.h));

/**
 * What a way draws: its control, and everything drawn in its column next to it (its card: the lead's face, its facts,
 * the run of text over it), each thing given to the way whose control it stands over or under, at most twice that
 * control's height away. The first game draws a lead's pay and its elite's ring beside the FOLLOW button, in labels
 * with tooltips; a shell page may draw them inside the control.
 */
function drawnBy(ways: readonly Way[], s: { readonly controls: readonly ControlFact[]; readonly text: readonly { readonly text: string; readonly box: Box }[] }): Map<Way, Drawn[]> {
  const out = new Map<Way, Drawn[]>(ways.map((w) => [w, [{ box: w.control.box, words: [w.control.text, w.control.aria ?? "", w.control.attrs["tip"] ?? ""].join(" "), attrs: w.control.attrs }]]));
  const mine = new Set(ways.map((w) => w.control));
  // A map's stops (ask beast T7-harder-near): the next row's stops stand right over the stops open now, each saying its
  // kind, so a stop draws its own words and its own marks' (`data-mark-of`), never a neighbour's by nearness.
  if (ways.some((w) => w.stop !== undefined)) {
    for (const c of s.controls) {
      const of = c.attrs["mark-of"];
      const w = of === undefined ? undefined : ways.find((x) => x.stop?.id === of);
      if (w !== undefined && !mine.has(c)) out.get(w)!.push({ box: c.box, words: [c.text, c.aria ?? "", c.attrs["tip"] ?? ""].join(" "), attrs: c.attrs });
    }
    return out;
  }
  const things: Drawn[] = [
    ...s.controls.filter((c) => !mine.has(c)).map((c) => ({ box: c.box, words: [c.text, c.aria ?? "", c.attrs["tip"] ?? ""].join(" "), attrs: c.attrs })),
    ...s.text.map((t) => ({ box: t.box, words: t.text, attrs: {} })),
  ];
  for (const t of things) {
    let best: Way | null = null;
    let bestGap = Infinity;
    for (const w of ways) {
      const b = w.control.box;
      if (overlapX(t.box, b) < Math.min(t.box.w, b.w) / 2) continue;
      const g = gapY(t.box, b);
      if (g <= 2 * b.h && g < bestGap) [best, bestGap] = [w, g];
    }
    if (best !== null) out.get(best)!.push(t);
  }
  return out;
}

/**
 * The words a way draws, lower case, as single words, with its lead's title taken out: from everything it draws when the
 * words are read for its mark (a title holding "elite" is no mark), and from its own control's words alone when they
 * are read for its pay (ask delve T7-pay-title: the act 3 elite The Shield-bearer pays "The shield-bearer's shield",
 * drawn in a chip under its way, and with the title cut out of the chip too the pay read as not drawn).
 */
export function wordsOf(game: Game, w: Way, drawn: readonly Drawn[], titleOut: "all" | "own" = "all"): Set<string> {
  const title = w.lead === null ? "" : (game.content.leads[w.lead as LeadId]?.title ?? "").toLowerCase();
  const cut = (words: string, i: number): string => (title === "" || (titleOut === "own" && i > 0) ? words : words.split(title).join(" "));
  return new Set(drawn.map((d, i) => cut(d.words.toLowerCase(), i)).join(" ").split(/[^\p{L}\p{N}]+/u).filter((x) => x !== ""));
}

/**
 * The words that mark a way harder: the game's own word for an elite on the board (core text/words.ts `eliteLead`) and
 * the plain word "elite", as words drawn or an attribute's name or value. Not "hard": the first game's soured leads say
 * a case grew harder, and a plain way would read as marked.
 */
function markWords(game: Game): string[][] {
  const kinds = game.content.map === undefined ? [] : harderKinds(game.content.map).map((k) => game.content.map!.kinds[k]!.word);
  return [...new Set([wordsOf$(game).eliteLead ?? "elite", "elite", ...kinds])].map((m) => m.toLowerCase().split(/\s+/));
}

/**
 * What a stop of a map pays, as the pay of a fight is read (sim fight-pay.ts `FightPay`): what the map says it pays, and
 * what its modules pay in their own run resource (`MapStopFacts.modules`; ask A1-map-module-pay: a harder fight's ore on
 * a map was never counted as what it pays beyond a plain one). Undefined for a stop whose pay the map does not give.
 */
export function stopPay(stop: MapFacts["stops"][number], spendable: boolean): { readonly case: string; readonly pay: Pay } | undefined {
  const p = stop.pays;
  if (p === undefined) return undefined;
  const own = (stop.modules ?? []).filter((o) => o.n > 0);
  return { case: stop.id, pay: { gold: p.gold, goldSpent: spendable, relics: p.relic ? 1 : 0, cards: p.card ? 1 : 0, takes: p.takes.length, things: [], rares: 0, ...(own.length > 0 ? { own } : {}) } };
}

function marked(game: Game, words: Set<string>, drawn: readonly Drawn[]): boolean {
  const attrs = drawn.flatMap((d) => Object.entries(d.attrs).flatMap(([k, v]) => [k.toLowerCase(), v.toLowerCase()]));
  return markWords(game).some((m) => m.every((x) => words.has(x)) || attrs.some((a) => a === m.join(" ") || a === m.join("-")));
}

const check: Check = {
  id: "screen.harder-way",
  rows: [ROW, ONE_WAY_ROW, "LN379"],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "the harder way unmarked; the run goes on" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.harder-way-unmarked"],
  reads: ["facts"],
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const { fightPays, goldSpendable, payWords, seen } = await import("../../../packages/sim/src/index.ts");
    const pays = fightPays(game);
    const spendable = goldSpendable(game);
    const payOf = (w: Way) => {
      // A stop of a map pays what the map says it pays.
      const atStop = w.stop === undefined ? undefined : stopPay(w.stop, spendable);
      if (atStop !== undefined) return atStop;
      const t = w.lead === null ? undefined : game.content.leads[w.lead as LeadId]?.target;
      return t?.kind === "case" ? pays.find((x) => x.case === t.case) : undefined;
    };
    const hasHarder = pays.some((p) => p.tier === "elite");
    const faults: Fault[] = [];
    let choicePages = 0;
    let harderShown = 0;
    for (const page of got.set.pages() as Iterable<Page>) {
      const s = screenOf(page.facts);
      const ways = waysOn(game, s.controls, "game" in page.facts ? (page.facts.game as { readonly map?: MapFacts } | null)?.map : undefined);
      if (ways.length === 0) continue;
      choicePages++;
      // A shell page lists what is legal on it; the first game's own client does not, and its case file shows one lead's
      // follow beside the map's pins, so only a shell page is read for one way.
      const legal = "legal" in page.facts && Array.isArray(page.facts.legal) ? page.facts.legal.length : null;
      // One way on is fine (LN379): a map's one stop ahead is drawn on its map; a single way drawn alone as a choice is not.
      if (ways.length === 1 && legal !== null && legal <= 1 && ways[0]!.stop === undefined)
        faults.push(
          pageFault(
            "screen.one-way",
            page,
            `the page offers one way on (${ways[0]!.control.aria ?? ways[0]!.control.text}) and nothing else, drawn as if it were a choice: a page with one choice`,
            ONE_WAY_ROW,
            game.content.map === undefined && game.content.oneWay !== "on"
              ? 'go straight on with no page: a lead board states oneWay: "on" (core content.ts), so the run goes on to the day\'s one fight'
              : "go straight on with no page: one way on needs no choice",
          ),
        );
      const plain = ways.filter((w) => !w.harder);
      // A harder way is read where the page offers it beside a plain one: a choice among ways.
      if (plain.length === 0) continue;
      const drawn = drawnBy(ways, s);
      const plainMarked = plain.some((p) => marked(game, wordsOf(game, p, drawn.get(p)!), drawn.get(p)!));
      for (const w of ways.filter((x) => x.harder)) {
        harderShown++;
        const name = w.control.aria ?? w.control.text;
        const mine = drawn.get(w)!;
        const words = wordsOf(game, w, mine);
        const payDrawn = wordsOf(game, w, mine, "own");
        if (!marked(game, words, mine) || plainMarked)
          faults.push(pageFault("screen.harder-unmarked", page, `the harder way ${name} draws no word or mark saying it is harder (${markWords(game).map((m) => `"${m.join(" ")}"`).join(", ")})${plainMarked ? ", or a plain way draws one too" : ""}`, ROW, "mark the harder way where a glance sees it, in words its label or tooltip title says as well"));
        const pay = payOf(w);
        if (pay === undefined) continue;
        // What a harder fight pays is read against the plain fights on the page. A stop with no fight (a prize room, a
        // shop, a rest) is another kind of choice: what it gives is not what a plain fight pays, and counted with the
        // fights it left a Hard room that pays a trophy and a card, beside a plain room that pays a card and a prize
        // room that gives a trophy, with nothing beyond them (ask beast T7-harder-each, 2026-12-11).
        const isFight = (p: Way): boolean => p.stop === undefined || game.content.map?.kinds[p.stop.kind]?.does.does === "fight";
        const plainPays = plain.filter(isFight).map((p) => payOf(p)).filter((p) => p !== undefined);
        // The words of what it pays beyond the plain ways on the page, and a relic by the game's word for one where it pays
        // more of them than every plain way (ask beast T7-harder-pay-words: a Hard room pays a trophy, and payWords counts
        // no relic).
        const relics = pay.pay.relics > Math.max(0, ...plainPays.map((p) => p.pay.relics)) ? [relicWord(wordsOf$(game))] : [];
        const beyond = [...payWords(game, pay.pay).filter((t) => !plainPays.some((p) => payWords(game, p.pay).includes(t))), ...relics];
        if (beyond.length === 0) {
          const parts = seen(pay.pay);
          faults.push(pageFault("screen.harder-pay-undrawn", page, `the harder way ${name} pays nothing beyond a plain way that a word could draw (${Object.entries(parts).filter(([, n]) => n > 0).map(([k, n]) => `${k} ${n}`).join(", ") || "nothing"}): the content's, which fights.harder-pays holds at T5`, ROW, "the content's: pay the harder fight something a player sees, as fights.harder-pays asks, then draw it on its way"));
        } else if (!beyond.some((t) => t.toLowerCase().split(/[^\p{L}\p{N}]+/u).every((x) => x === "" || payDrawn.has(x))))
          faults.push(pageFault("screen.harder-pay-undrawn", page, `the harder way ${name} does not draw what it pays beyond a plain way (${beyond.join(", ")})`, ROW, "draw the pay on the way before it is taken: its number or its name, with a tooltip"));
      }
    }
    if (hasHarder && harderShown === 0)
      faults.push({ code: "screen.harder-unseen", path: "frames", message: `the game has a harder fight, and none of the ${choicePages} recorded pages that offer ways on offers it`, row: ROW, fix: "record a frame of the run page with the harder way on offer beside a plain one; where the run's own board never offers one so, that is the content's (content.board-ways)" });
    const said = [`${choicePages} pages offer ways on; a harder way on ${harderShown} of them`];
    return { ...gateVerdict(check.id, ctx, got.set, faults, said), examined: choicePages };
  },
};

export default check;
