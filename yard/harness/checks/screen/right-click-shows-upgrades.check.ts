// A card offered shows its upgrades on a right click, each the card it becomes (row LN528, the owner, 2026-12-19: "some
// rules for every game--right clicking on a card selection should show upgrades").
//
// What it reads, from the facts step's explanation pass (loops/explain-facts.ts), on every frame at rest where a card is
// offered or chosen (`[data-pick]`: a reward, a ware, a card to change or take out), each card once:
//
// - by the mouse (packages/shell/gfx/explain.ts `rightClickShowsUpgrades`, GRAMMAR rule 7) and by a finger's hold in
//   Chromium and in WebKit (explain-finger.ts `fingerUpgrades`): its held explanation is the card's
//   (`screen.upgrades-unheld`, `screen.upgrades-unshown`), with its upgrades as faces or "No further upgrade."
//   (`screen.upgrades-unshown`), the faces' rules at 12 px at least and inside the window (`screen.upgrades-small`,
//   `screen.upgrades-outside`); a hold picks nothing (`screen.upgrades-hold-picks`);
// - each face drawn against the game's own pack (core `CardDef`, `cardTextAt` with no fight): as many faces as tiers
//   above the card's to the pack's top, and each one's title, cost and text the pack's for its tier
//   (`screen.upgrades-differ`);
// - a plain click and a plain tap on a card offered, once a kind of page, still pick it (`screen.pick-does-nothing`);
// - cards offered behind a control (a removal's deck behind its offer: a click's `via`, page.ts) are reached by pressing
//   the via's controls in turn on the first frame of each kind of page that draws one, walked as above, and left by
//   their ways back (`[data-control="back"]`); the evidence says what each way in opened (holding the way back itself is
//   the behind proof's, gfx/drive.ts `backOut`);
// - the census: a page of the run that shows three or more card faces outside the hand on a reward, a service or a rest
//   page, none marked as a pick, is `screen.pick-unmarked`.
//
// A card's tier is what its face says (`data-tier`, CardFace `tier`), else read from it as drawn (upgraded: 1, or not: 0).
// A face whose rules are a line of glyphs and numbers (no word of two letters: delve's "2 16 +8") is held by its number
// of faces, its title and its cost, and not by its text: the pack's sentence says the same in words. A run that offers no card passes with a plain finding (`screen.no-offer`); a card offered
// no frame at rest has in reach, so no way held it, is listed (`screen.mark-unwalked`, a plain finding).

import type { CardDef } from "../../../packages/core/src/index.ts";
import type { MarksFrame, UpgradesDrawn, WayRead } from "../../../packages/shell/gfx/marks.ts";
import type { Check, Fault, Game } from "../types.ts";
import { tally } from "./facts.ts";
import { explainVerdict, noExplain, note, openExplain, spotsOf, unreachedMarks, unreachedNote, walkFaults, walkedSaid } from "./explain.ts";

const ROW = "LN528";

/** The kinds of page where cards are shown to pick from. */
const PICK_PAGES = new Set(["reward", "service", "rest"]);

/** The census: pages that show three or more card faces to pick from with none marked as a pick, once a kind of page. */
export function unpickedPages(frames: readonly Pick<MarksFrame, "frame" | "kind" | "tags" | "marks">[]): Fault[] {
  const out: Fault[] = [];
  const kinds = new Set<string>();
  for (const f of frames) {
    if (f.kind === null || !PICK_PAGES.has(f.kind) || kinds.has(f.kind)) continue;
    if (f.marks.cards.faces >= 3 && f.marks.cards.picks === 0) {
      kinds.add(f.kind);
      out.push({ code: "screen.pick-unmarked", path: `${f.frame} (${f.kind})`, message: `the ${f.kind} page shows ${f.marks.cards.faces} card faces and marks none of them as a pick (data-pick), so none is held for its upgrades`, row: ROW, fix: "draw a card offered with the Card prop `pick` (or an onClick, outside the hand): the shell marks it data-pick and gives it its right click and hold" });
    }
  }
  return out;
}

const words = (s: string): string => (s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join(" ");
const titleWords = (s: string): string => words(s.replace(/\++\s*$/, ""));

/** A drawn card's pack card: by its page (`c:<id>`), else by its title with a tier's "+" dropped. */
function packCard(game: Game, card: UpgradesDrawn["card"]): CardDef | null {
  const cards = game.content.cards as Readonly<Record<string, CardDef>>;
  if (card.page !== null && card.page.startsWith("c:")) return cards[card.page.slice(2)] ?? null;
  const t = titleWords(card.title);
  return Object.values(cards).find((d) => words(d.name) === t) ?? null;
}

/** Each held card's upgrade faces against the pack: their number, and each one's title, cost and text. One finding a card a way. */
export async function packFaults(game: Game, drawn: readonly { readonly where: string; readonly at: string; readonly up: UpgradesDrawn }[]): Promise<{ readonly faults: Fault[]; readonly held: number; readonly unknown: string[] }> {
  const faults: Fault[] = [];
  const unknown: string[] = [];
  if (game.content?.cards === undefined) return { faults, held: 0, unknown };
  const { cardTextAt } = await import("../../../packages/core/src/index.ts");
  const top = game.content.tuning.topTier ?? 1;
  const seen = new Set<string>();
  let held = 0;
  for (const d of drawn) {
    const key = `${d.where.replace(/^.*\(/, "")}\u0000${d.up.card.title}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const def = packCard(game, d.up.card);
    if (def === null) {
      unknown.push(d.up.card.title);
      continue;
    }
    held++;
    // Regression (harness-words verify r4): every card of delve's starts a tier up, and each of its 58 held cards was
    // held to the pack a tier too low, and its line of glyphs to the pack's sentence.
    const from = d.up.card.tier ?? (d.up.card.upgraded ? 1 : 0);
    const want = def.type === "junk" ? [] : Array.from({ length: Math.max(0, top - from) }, (_, i) => from + 1 + i).map((tier) => ({ tier, title: def.name, cost: ((tier > 0 ? (def.upgraded ?? def.base) : def.base) as { readonly cost?: number | null } | undefined)?.cost ?? null, text: cardTextAt({ game, combat: null }, def, tier) }));
    const wrong: string[] = [];
    if (d.up.none && want.length > 0) wrong.push(`it says it has no further upgrade, and the pack has ${want.length}`);
    else if (!d.up.none && d.up.faces.length !== want.length) wrong.push(`it draws ${d.up.faces.length} upgrade face${d.up.faces.length === 1 ? "" : "s"}, and the pack has ${want.length}`);
    d.up.faces.forEach((f, i) => {
      const w = want[i];
      if (w === undefined) return;
      if (titleWords(f.title) !== words(w.title)) wrong.push(`face ${i + 1} is titled "${f.title}", the pack's tier ${w.tier} "${w.title}"`);
      if (f.cost !== null && typeof w.cost === "number" && words(f.cost) !== String(w.cost)) wrong.push(`face ${i + 1} costs "${f.cost}", the pack's tier ${w.tier} ${w.cost}`);
      if (/\p{L}{2}/u.test(f.text) && words(f.text) !== words(w.text)) wrong.push(`face ${i + 1} reads "${f.text}", the pack's tier ${w.tier} "${w.text}"`);
    });
    if (wrong.length > 0) faults.push({ code: "screen.upgrades-differ", path: d.where, message: `${d.at}: ${wrong.join("; ")}`, row: ROW, fix: "draw each upgrade from the game's own pack (GameClient.upgradesOf reading CardDef and cardTextAt, as packages/shell/test/bench/upgrades.ts does), with the face's `id` and `tier`" });
  }
  return { faults, held, unknown };
}

/** The ways in to cards behind a control the ways pressed (a click's `via`): what each opened and whether its ways back left the game where it was. */
export function behindSaid(ways: readonly Pick<WayRead, "way" | "behind">[]): string {
  const tries = ways.flatMap((w) => (w.behind ?? []).map((b) => `${b.frame} behind ${b.via.join(", then ")} (${w.way}): ${b.opened} cards offered opened, ${b.back ? "the way back left the game where it was" : "the way back did not leave the game where it was"}`));
  return tries.length === 0 ? "no card offered behind a control (a click's via)" : `cards behind a control, pressed through the click's via and left by its way back: ${tries.join("; ")}`;
}

const check: Check = {
  id: "screen.right-click-shows-upgrades",
  rows: [ROW],
  level: "data",
  cls: "advisory",
  holds: { stage: false, why: "a card's upgrades out of sight; the game plays" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.offer-shows-nothing", "screen.upgrade-face-differs", "screen.hold-picks-card"],
  reads: ["facts"],
  needs: "a client that gives `upgradesOf` reading its own pack (packages/shell/src/game.ts GameClient) and draws each card offered with `pick` and its face's `id` and `tier`",
  async run(game, ctx) {
    const got = await openExplain(ctx);
    if ("state" in got) return noExplain(check, ctx, got);
    const { index } = got.set;
    const spots = spotsOf(index.ways, ["upgrades"]);
    const walked = walkFaults(index.ways, ["upgrades"], ROW);
    const drawn = index.ways.flatMap((w) => w.spots.filter((s) => s.walk === "upgrades" && s.upgrades !== undefined).map((s) => ({ where: `${s.frame} (${w.way} at ${w.size})`, at: `card "${s.spot.name}"`, up: s.upgrades! })));
    const pack = await packFaults(game, drawn);
    const picks = index.ways.flatMap((w) => w.picks.filter((p) => !p.picked).map((p): Fault => ({ code: "screen.pick-does-nothing", path: `${p.frame} (${w.way} at ${w.size})`, message: `a plain ${w.way === "mouse" ? "click" : "tap"} on the card offered "${p.card}" on the ${p.kind} page did not pick it`, row: ROW, fix: "a plain click or tap on a card offered takes it (GRAMMAR rule 6); the right click and the hold alone read it" })));
    const census = unpickedPages(index.frames);
    const faults = [...walked, ...pack.faults, ...picks, ...census];
    const notes = [
      ...(spots.length === 0 && census.length === 0 ? [note("screen.no-offer", got.set.dir, "no frame at rest of the run offers a card (data-pick), so no upgrade is read", ROW)] : []),
      ...unreachedNote(unreachedMarks(index).filter((u) => u.kind === "pick"), got.set.dir, "held for its upgrades", ROW),
    ];
    const said = [
      walkedSaid(index.ways, ["upgrades"]),
      game.content?.cards === undefined ? "the pack was not read (no game given)" : `${pack.held} cards held to the pack's faces${pack.unknown.length === 0 ? "" : `; not in the pack: ${[...new Set(pack.unknown)].slice(0, 6).join(", ")}`}`,
      `a plain click or tap tried on ${index.ways.reduce((n, w) => n + w.picks.length, 0)} pages`,
      behindSaid(index.ways),
      ...(faults.length === 0 ? [] : [`by code: ${tally(faults.map((f) => f.code))}`]),
    ];
    return explainVerdict(check, ctx, got.set, spots.length, faults, notes, said);
  },
};

export default check;
