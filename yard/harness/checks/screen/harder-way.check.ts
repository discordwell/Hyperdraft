// The harder way, marked and its pay drawn (BRIEF 5.24, the owner: "I don't know what the hard fight is"; "does that
// give you any reward?"). On every recorded page where the player chooses among ways on (the run page between fights),
// read from the frame facts of either version (screen.ts):
//
// - **A way on** is a control that follows a lead: on a shell page, one whose action key is `follow:<lead>` or walks on
//   (`walkBeat`); on the first game's own client, a lead's pin (`data-pin`). It is harder when its lead is the game's
//   elite (by the content's own word for it: the lead's kind, its case's tier).
// - **Marked**: the harder way's control carries something no plain way's control on the page carries, beyond its own
//   name and its place: a word, a number or an attribute (the first game's red pencil ring is `data-elite`). A mark
//   drawn only as a picture inside it, with no word, label or attribute, is not seen.
// - **Its pay drawn**: the control's words hold one of the words of what the harder way pays beyond a plain one
//   (packages/sim/src/fight-pay.ts `payWords`: its spendable gold, a named thing it gives, the game's word for a power
//   where it gives a take). A harder way that pays nothing more has nothing to draw, and fails.
// - **One way is one choice** (docs/yard/harness/WORDS.md rule 8): a page that offers a single way on and nothing else
//   to do is a page with one choice.
//
// A game whose content has a harder fight and whose recorded pages never offer one has not shown it: that fails too.

import type { Game, LeadId } from "../../../packages/core/src/index.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import type { Page } from "./facts.ts";
import { gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";
import type { ControlFact } from "./screen.ts";
import { screenOf } from "./screen.ts";

const ROW = "B5.24-harder-shown";

/** A way on drawn on a page: its control, its lead (null to walk on), and whether the game marks it harder. */
export type Way = { readonly control: ControlFact; readonly lead: string | null; readonly harder: boolean };

/** Attributes that name a control or its place, never a mark: what every way carries in its own value. */
const NAMING = new Set(["action-key", "action-name", "tip", "control", "pin", "route", "move-on", "region", "cell"]);

export function waysOn(game: Game, controls: readonly ControlFact[]): Way[] {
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
    else if (key === undefined && pin !== undefined) out.push({ control: c, lead: pin, harder: isHarder(pin) });
  }
  return out;
}

/** The control's words, lower case, with its lead's title taken out: what it says beyond its name. */
function wordsOf(game: Game, w: Way): string {
  const title = w.lead === null ? "" : (game.content.leads[w.lead as LeadId]?.title ?? "");
  const all = [w.control.text, w.control.aria ?? "", w.control.attrs["tip"] ?? ""].join(" ").toLowerCase();
  return title === "" ? all : all.split(title.toLowerCase()).join(" ");
}

/** What a way carries that names it nothing: its words beyond its name, and its attributes beyond those that name it. */
function marksOf(game: Game, w: Way): Set<string> {
  const out = new Set<string>();
  for (const t of wordsOf(game, w).split(/[^\p{L}\p{N}]+/u)) if (t !== "" && !/^lead$/.test(t)) out.add(`word:${t}`);
  for (const [k, v] of Object.entries(w.control.attrs)) if (!NAMING.has(k)) out.add(`attr:${k}=${v}`);
  return out;
}

const check: Check = {
  id: "screen.harder-way",
  rows: [ROW],
  level: "data",
  cls: "gate",
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.harder-way-unmarked"],
  reads: ["facts"],
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const { fightPays, payWords, seen } = await import("../../../packages/sim/src/index.ts");
    const pays = fightPays(game);
    const payOf = (lead: string | null) => {
      const t = lead === null ? undefined : game.content.leads[lead as LeadId]?.target;
      return t?.kind === "case" ? pays.find((p) => p.case === t.case) : undefined;
    };
    const hasHarder = pays.some((p) => p.tier === "elite");
    const faults: Fault[] = [];
    let choicePages = 0;
    let harderShown = 0;
    for (const page of got.set.pages() as Iterable<Page>) {
      const s = screenOf(page.facts);
      const ways = waysOn(game, s.controls);
      if (ways.length === 0) continue;
      choicePages++;
      const legal = "legal" in page.facts && Array.isArray(page.facts.legal) ? page.facts.legal.length : null;
      if (ways.length === 1 && (legal === null || legal <= 1))
        faults.push(pageFault("screen.one-way", page, `the page offers one way on (${ways[0]!.control.aria ?? ways[0]!.control.text}) and nothing else: a page with one choice`, ROW, "go straight on with no page, or offer another way"));
      const plain = ways.filter((w) => !w.harder);
      for (const w of ways.filter((x) => x.harder)) {
        harderShown++;
        const name = w.control.aria ?? w.control.text;
        const mine = marksOf(game, w);
        const theirs = new Set(plain.flatMap((p) => [...marksOf(game, p)]));
        const marks = [...mine].filter((x) => !theirs.has(x));
        if (marks.length === 0) faults.push(pageFault("screen.harder-unmarked", page, `the harder way ${name} carries nothing the plain ways do not: no word, number or attribute marks it harder`, ROW, "mark the harder way where a glance sees it, with a word or a number and its label saying so"));
        const pay = payOf(w.lead);
        const plainPays = plain.map((p) => payOf(p.lead)).filter((p) => p !== undefined);
        if (pay === undefined) continue;
        // The words of what it pays beyond the plain ways on the page.
        const beyond = payWords(game, pay.pay).filter((t) => !plainPays.some((p) => payWords(game, p.pay).includes(t)));
        const drawn = new Set(wordsOf(game, w).split(/[^\p{L}\p{N}]+/u));
        if (beyond.length === 0) {
          const parts = seen(pay.pay);
          faults.push(pageFault("screen.harder-pay-undrawn", page, `the harder way ${name} pays nothing beyond a plain way that a word could draw (${Object.entries(parts).filter(([, n]) => n > 0).map(([k, n]) => `${k} ${n}`).join(", ") || "nothing"})`, ROW, "pay the harder fight something a player sees (fights.harder-pays), and draw it on its way"));
        } else if (!beyond.some((t) => t.toLowerCase().split(/[^\p{L}\p{N}]+/u).every((x) => x === "" || drawn.has(x))))
          faults.push(pageFault("screen.harder-pay-undrawn", page, `the harder way ${name} does not draw what it pays beyond a plain way (${beyond.join(", ")})`, ROW, "draw the pay on the way before it is taken: its number or its name, with a tooltip"));
      }
    }
    if (hasHarder && harderShown === 0)
      faults.push({ code: "screen.harder-unseen", path: "frames", message: `the game has a harder fight, and none of the ${choicePages} recorded pages that offer ways on offers it`, row: ROW, fix: "record a frame of the run page with the harder way on offer" });
    const said = [`${choicePages} pages offer ways on; a harder way on ${harderShown} of them`];
    return { ...gateVerdict(check.id, ctx, got.set, faults, said), examined: choicePages };
  },
};

export default check;
