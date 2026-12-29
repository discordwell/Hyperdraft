// What the page shows, read back from the DOM's data attributes, beside what
// the observation says it should show (SPEC §14.1). After every action of an
// e2e run the two must be equal: the numbers a player reads (HP, gold, energy,
// Drunk, Block, each enemy's HP, the heart tag, every intent chip's symbol and
// number, the steps filled), the cards in the hand in order, the leads, the
// offers, and on the run screens the controls that carry each legal action.
// The screen may not lie (audit 5.6 item 7): a chip's number is its part's,
// and the tag is rule 154's `incoming` past Block.

import type { Page } from "@playwright/test";
import type { Observation } from "@yard/core";
import type { CaseView } from "@yard/mechanics";
import { HIDDEN_CHIP, intentChips } from "../src/encounter/chips.ts";
import type { Chip } from "../src/encounter/chips.ts";

export type Shown = {
  readonly screen: string;
  readonly hp: readonly number[];
  readonly gold: readonly number[];
  readonly encounter?: {
    readonly hand: readonly number[];
    readonly enemies: readonly { readonly uid: number; readonly hp: number; readonly block: number }[];
    /** Null where it is not drawn: no card costs any and nothing in the room is bought with it. */
    readonly energy: number | null;
    readonly drunk: number;
    readonly block: number;
    /** The heart tag's number with nothing staged (the health ending the turn takes), or null when it is not drawn. */
    readonly heart: number | null;
    /** Each enemy's chips that it draws, as "symbol:number:hits", and whether its row is marked just in (rule 54). */
    readonly intents: readonly { readonly uid: number; readonly justIn: boolean; readonly chips: readonly string[] }[];
    /** What each does in the turn after, small and grey behind that, where he shows it already (IntentChips.tsx `Ahead`). */
    readonly ahead: readonly { readonly uid: number; readonly action: string; readonly chips: readonly string[] }[];
    readonly spendLimit: number;
    readonly steps: readonly { readonly key: string; readonly filled: boolean }[];
    /** A scry's new cards as its panel counts them, or null with no scry open (the panel shows every card at once). */
    readonly remaining: number | null;
  };
  readonly leads?: readonly string[];
  readonly today?: number;
  readonly offers?: readonly string[];
  readonly relicOffers?: readonly string[];
  readonly sold?: readonly string[];
  /** A page of a witness's draft: what lies on it, how many it asks for and how many pages come after it. */
  readonly draft?: { readonly lies: readonly string[]; readonly picks: number; readonly after: number };
  /** Run screens: the enabled controls' action keys, sorted. */
  readonly keys?: readonly string[];
};

/**
 * Each key that works on a card of the deck, with that of the first card that is equal to it in all the game tells of the
 * two: a list shows equal cards once, and one button does for them. A card that differs in anything has its own.
 */
export function stacks(o: Observation): ReadonlyMap<string, string> {
  const told = new Map(o.run.deck.map((c) => [c.uid as number, JSON.stringify({ ...c, uid: null })]));
  const first = new Map<string, string>();
  return new Map(
    o.legal.flatMap(({ key, action: a }) => {
      if (a.t !== "upgrade" && a.t !== "removeCard" && a.t !== "copyCard") return [];
      const card = `${a.t} ${told.get(a.card)}`;
      if (!first.has(card)) first.set(card, key);
      return [[key, first.get(card)!] as const];
    }),
  );
}

/** Reads the page once React has drawn the settled state; `o`, the observation it is read beside: a button for equal cards then counts as the first one's. */
export async function shown(page: Page, o?: Observation): Promise<Shown> {
  const read = passing(await readPage(page), o);
  // Two things the tag says are not in the observation's number: where he changes places with one of them, what the swings take and then
  // the health he gets; and nothing at all, where some move is hidden but ending the turn closes the case before anybody acts.
  if (read.encounter !== undefined && o?.screen.view === "encounter") {
    const { heart } = expected(o, false).encounter!;
    if ((heart === 0 && read.encounter.heart === null) || (await page.locator("[data-heart-then]").count()) > 0) return { ...read, encounter: { ...read.encounter, heart } };
  }
  const as = o === undefined ? null : stacks(o);
  return as === null || read.keys === undefined ? read : { ...read, keys: read.keys.map((k) => as.get(k) ?? k).sort() };
}

/** A pause over somebody whose move only passes the time says no number, and the observation gives him none: it is left out. */
function passing(read: Shown, o: Observation | undefined): Shown {
  const s = o?.screen;
  if (s?.view !== "encounter" || read.encounter === undefined) return read;
  const idle = new Set<number>(s.enemies.filter((e) => e.intent === null).map((e) => e.uid));
  return { ...read, encounter: { ...read.encounter, intents: read.encounter.intents.filter((r) => !(idle.has(r.uid) && r.chips.join() === "hesitate::")) } };
}

function readPage(page: Page): Promise<Shown> {
  return page.evaluate(async () => {
    await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    // A page he has left still stands beside the one he came to, for as long as it takes to go.
    const all = (css: string, root: ParentNode = document) => [...root.querySelectorAll<HTMLElement>(css)].filter((e) => e.closest("[inert]") === null);
    const num = (el: Element | null | undefined, attr: string): number => Number(el?.getAttribute(attr) ?? Number.NaN);
    const chips = (row: ParentNode): HTMLElement[] => all("[data-chip-sym]", row);
    const said = (c: HTMLElement): string => `${c.dataset["chipSym"]}:${c.dataset["chipN"] ?? ""}:${c.dataset["chipHits"] ?? ""}`;
    const screen = document.body.dataset["screen"] ?? "";
    const out: Record<string, unknown> = {
      screen,
      hp: all("[data-hp]").map((e) => num(e, "data-hp")),
      gold: all("[data-gold]").map((e) => num(e, "data-gold")),
    };
    if (screen === "encounter") {
      const plate = document.querySelector("[data-region=player-plate]");
      out["encounter"] = {
        hand: all("[data-hand-uid]").map((e) => num(e, "data-hand-uid")),
        enemies: all("[data-enemy-uid]")
          .filter((e) => e.querySelector("[data-enemy-hp]") !== null)
          .map((e) => ({ uid: num(e, "data-enemy-uid"), hp: num(e.querySelector("[data-enemy-hp]"), "data-enemy-hp"), block: e.querySelector("[data-enemy-block]") === null ? 0 : num(e.querySelector("[data-enemy-block]"), "data-enemy-block") })),
        energy: document.querySelector("[data-energy]") === null ? null : num(document.querySelector("[data-energy]"), "data-energy"),
        // The Drunk chip stands on Augie's row only while he has drunk.
        drunk: document.querySelector("[data-drunk]") === null ? 0 : num(document.querySelector("[data-drunk]"), "data-drunk"),
        block: plate?.querySelector("[data-block]") == null ? 0 : num(plate.querySelector("[data-block]"), "data-block"),
        heart: plate?.querySelector("[data-heart-tag]") == null ? null : num(plate.querySelector("[data-heart-tag]"), "data-heart-tag"),
        // Not the rows at the door: who comes in next turn, a foe the board does not hold yet (WayChips, `data-arrival-of`).
        intents: all("[data-intent-of]:not([data-arrival-of])").map((row) => ({ uid: num(row, "data-intent-of"), justIn: row.dataset["justIn"] === "true" && row.querySelector("[data-just-in-mark]") !== null, chips: chips(row).filter((c) => c.closest("[data-ahead]") === null).map(said) })),
        ahead: all("[data-ahead-of]").map((e) => ({ uid: num(e, "data-ahead-of"), action: e.dataset["ahead"]!, chips: chips(e).map(said) })),
        // The spend limit is the number of slots (ui-v2 D19): open or holding a staged card, and one a card would close.
        spendLimit: all(".enc-clip-place:not([data-opens])").length || all('[data-slot]:not([data-preview="true"]), [data-slot][data-cracked="true"]').length,
        steps: all("[data-step-key]:not([data-optional])").map((e) => ({ key: e.dataset["stepKey"]!, filled: e.dataset["filled"] === "true" })),
        // The scry panel shows every card at once (BRIEF 5.12), its new ones counted «+N» (ScryPanel's Count "new").
        remaining: document.querySelector("[data-scry-count=new]") === null ? null : Number((document.querySelector("[data-scry-count=new]")?.textContent ?? "").replace("+", "")),
      };
    } else if (screen !== "title") {
      // A card at the desk is picked up first; its key is on the press that upgrades it.
      out["keys"] = all("[data-action-key]:not([disabled]), [data-pick-up]")
        .map((e) => e.dataset["actionKey"] ?? e.dataset["pickUp"]!)
        .sort();
    }
    if (screen === "board") {
      // Nor what lies behind the open case file: who stands at the office door and what the telephone is good for are seen once it is shut.
      out["keys"] = (out["keys"] as string[]).filter((k) => !k.startsWith("offDuty:") && !k.startsWith("mech:case:door:") && !k.startsWith("mech:case:ask:"));
      out["leads"] = all("[data-lead-id]").map((e) => e.dataset["leadId"]!);
      out["today"] = num(document.querySelector("[data-day][data-today]"), "data-day");
    }
    if (screen === "reward" || screen === "fence") {
      out["offers"] = all("[data-offer]").map((e) => e.dataset["offer"]!);
      out["relicOffers"] = all(".relic-offer[data-relic-id]").map((e) => e.dataset["relicId"]!);
    }
    const draft = document.querySelector("[data-region=draft]");
    if (draft !== null) out["draft"] = { lies: all("[data-drafts]", draft).map((e) => e.dataset["drafts"]!), picks: num(draft.querySelector("[data-picks]"), "data-picks"), after: Number(draft.querySelector("[data-after]")?.getAttribute("data-after") ?? 0) };
    if (screen === "fence") out["sold"] = all("[data-offer][data-sold=true]").map((e) => e.dataset["offer"]!);
    return out as Shown;
  });
}

type Fight = Extract<Observation["screen"], { readonly view: "encounter" }>;
const contextOf = (s: Fight, e: Fight["enemies"][number]) => ({ actor: e.statuses, you: s.statuses, meter: s.meter, steps: s.beats.flatMap((b) => b.steps) });
const said = (chips: readonly Chip[]): string[] => chips.map((c) => `${c.sym}:${c.n ?? ""}:${c.hit?.hits ?? ""}`);

/** What the page should show for an observation. `room9`: a lost run shows Room 9 before its summary. */
export function expected(o: Observation, room9: boolean): Shown {
  const s = o.screen;
  const screen = s.view === "over" && s.result === "lost" && room9 ? "room9" : s.view;
  const base = { screen, hp: [], gold: [] };
  const run = { hp: [o.run.hp], gold: [o.run.gold] };
  const as = stacks(o);
  const keys = [...new Set(o.legal.map((l) => as.get(l.key) ?? l.key))].sort();
  switch (s.view) {
    case "encounter": {
      // One just in who falls before his move has the pause of a move that comes to nothing, and no mark (plan.ts `plannedIntent`).
      const waits = (e: (typeof s.enemies)[number]): boolean => e.justIn && (e.intent?.nothing ?? null) === null;
      return {
        screen,
        ...run,
        hp: [o.run.hp],
        encounter: {
          hand: s.hand.map((h) => h.uid),
          // Those who are not yours to hit show no health.
          enemies: s.enemies.filter((e) => e.untouchable !== true).map((e) => ({ uid: e.uid, hp: e.hp, block: e.block })),
          energy: s.playsFree === true && (s.mech?.["case"] as CaseView | undefined)?.sale?.pays !== "energy" ? null : s.energy,
          drunk: s.drunk,
          block: s.block,
          heart: s.incoming.total === 0 && s.incoming.early === undefined && s.incoming.lost <= 0 && s.incoming.unknown.length === 0 ? null : Math.max(0, s.incoming.lost),
          intents: s.enemies.flatMap((e) => {
            const ctx = contextOf(s, e);
            // What he does instead if you make him stands beside his move (SecondMove.tsx), of one who acts this turn.
            const second = e.intent?.second === undefined || e.justIn ? [] : intentChips({ action: "second" as never, name: e.intent.second.name, text: e.intent.second.text, hesitate: false, nothing: null, parts: e.intent.second.parts }, ctx);
            const chips: readonly Chip[] = s.intentsHidden ? [HIDDEN_CHIP] : e.intent === null ? [] : [...intentChips(e.intent, ctx), ...second];
            return chips.length === 0 ? [] : [{ uid: e.uid, justIn: waits(e), chips: said(chips) }];
          }),
          ahead: s.intentsHidden ? [] : s.enemies.flatMap((e) => (e.next === undefined || waits(e) ? [] : [{ uid: e.uid, action: e.next.action, chips: said(intentChips(e.next, contextOf(s, e))) }])),
          // More of them than are counted lie in one place (SpendClip.tsx `Slips`), which is one slot open.
          spendLimit: s.spendLimit > 6 ? 1 : s.spendLimit,
          steps: s.beats.flatMap((b) => b.steps).map((x) => ({ key: x.key, filled: x.filled })),
          remaining: s.pending?.choice === "scryPlace" && s.pending.revealed.length > 0 ? s.pending.revealed.length : null,
        },
      };
    }
    case "board":
      // Read in the case file (act1.spec's playThrough opens it): its FOLLOWs; a day off asks at its place first (the
      // cot, the lamp, the shop's sign: hub look, defect 2), so its key shows only in its look. While somebody calls at
      // the office he is answered first (run/hub/Caller.tsx), and the leads show after.
      return { screen, ...run, keys: keys.filter((k) => !k.startsWith("offDuty:") && !k.startsWith("mech:case:door:") && !k.startsWith("mech:case:ask:")), leads: s.caller === undefined ? s.leads.map((l) => l.lead) : [], today: o.run.day };
    case "reward":
      // A page of a draft is one press for all that is picked on it, so none of its things carries a key of its own.
      if (s.choice.choice !== "thing" && s.choice.draft !== undefined) return { screen, ...run, keys: [], offers: [], relicOffers: [], draft: { lies: s.choice.choice === "card" ? s.choice.options.map((c) => c.card) : s.choice.options.map((r) => r.relic), picks: s.choice.picks ?? 1, after: s.choice.draft.after } };
      // Of several things to choose from, a card and a relic are drawn as they are anywhere else.
      if (s.choice.choice === "thing") return { screen, ...run, keys, offers: s.choice.options.flatMap((t) => (t.gives === "card" ? [t.card.card] : [])), relicOffers: s.choice.options.flatMap((t) => (t.gives === "relic" ? [t.relic] : [])) };
      return { screen, ...run, keys, offers: s.choice.choice === "card" ? s.choice.options.map((c) => c.card) : [], relicOffers: s.choice.choice === "card" ? [] : s.choice.options.map((r) => r.relic) };
    case "fence":
      return {
        screen,
        ...run,
        // REMOVE A CARD opens a dialog of the deck; each removal's control lives there (SPEC §7.4).
        keys: keys.filter((k) => !k.startsWith("removeCard:")),
        offers: s.cards.map((c) => c.card.card),
        relicOffers: s.relics.map((r) => r.relic),
        sold: s.cards.filter((c) => c.sold).map((c) => c.card.card),
      };
    case "study":
      return { screen, ...run, keys };
    case "over":
      // A won run ends on its pictures and then on a page without the run's numbers.
      return { ...base, screen, ...(screen === "over" && s.result === "lost" ? run : {}), keys: [] };
  }
}
