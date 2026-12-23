// Which card, relic or act a step's damage is credited to, read from the engine's log of the step.

import type { CardUid, Game, GameState } from "../../core/src/index.ts";

type Ev = { readonly e: string; readonly [k: string]: unknown };
type Entry = Ev | { readonly block: string; readonly label?: string; readonly children: readonly Entry[] };
const isBlock = (x: Entry): x is Extract<Entry, { readonly block: string }> => "children" in x;

/** Escapes a name for a pattern. */
const re = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The card a module's words name: the longest card name standing as words in them, or null. */
function namedIn(words: string, names: readonly string[]): string | null {
  for (const n of names) if (new RegExp(`(^|[^A-Za-z])${re(n)}([^A-Za-z]|$)`).test(words)) return n;
  return null;
}

/**
 * A step's log walked for its damage by source, the cards played or fired in it, and its foe turns' loss to the hero.
 * `acted`: the step is a module's act in the player's turn (core mechanic.ts Acts).
 */
export function walkStep(game: Game, before: GameState, log: readonly Entry[], names: readonly string[], onDamage: (source: string, n: number) => void, acted = false): { readonly sources: ReadonlySet<string>; readonly foeTurns: readonly number[]; readonly endsTurn: boolean; readonly endedOn: number | null; readonly fell: boolean } {
  const cards = game.content.cards as Readonly<Record<string, { readonly name: string } | undefined>>;
  const relics = game.content.relics as Readonly<Record<string, { readonly name: string } | undefined>>;
  const cardName = (uid: unknown): string => cards[before.run.deck[uid as CardUid]?.card ?? ""]?.name ?? "a card";
  const sources = new Set<string>();
  const foeTurns: number[] = [];
  let endsTurn = false;
  let endedOn: number | null = null;
  let fell = false;
  // A module's event that names the cards behind what it lands by share (core MechAbout.shares): the damage after it in its step that no event names is theirs by share, until a card is played
  // or another event names a source, as the strength measure reads it (discover strength.ts creditNamedLoss).
  type Shares = readonly { readonly name: string; readonly share: number }[];
  const sharesOf = (about: unknown): Shares | null => {
    const list = (about as { readonly shares?: readonly { readonly card: number; readonly share: number }[] } | undefined)?.shares ?? [];
    const named = list.flatMap((x) => (typeof x?.card === "number" && x.share > 0 && before.run.deck[x.card as CardUid] !== undefined ? [{ name: cardName(x.card), share: x.share }] : []));
    return named.length === 0 ? null : named;
  };
  const walk = (entries: readonly Entry[], from: string, foeTurn: { n: number } | null, inherited: Shares | null = null): void => {
    let cur = from;
    let shares = inherited;
    for (const x of entries) {
      if (isBlock(x)) {
        let src = cur;
        if (x.block === "play") {
          shares = null;
          const moved = x.children.find((y) => !isBlock(y) && y.e === "cardMoved" && y["from"] === "hand" && y["to"] === "resolving") as Ev | undefined;
          if (moved !== undefined) src = cardName(moved["card"]);
          // A module's act in the turn plays no card: what it does is the act's, by its name, until an event names a card.
          else if (acted && x.label !== undefined) src = x.label;
          sources.add(src);
        }
        if (x.block === "endTurn") endsTurn = true;
        if (x.block === "enemyTurn") {
          const t = { n: 0 };
          walk(x.children, src, t, shares);
          foeTurns.push(t.n);
          continue;
        }
        walk(x.children, src, foeTurn, shares);
        continue;
      }
      if (x.e === "triggered") {
        const by = x["by"] as { readonly src: string; readonly relic?: string; readonly card?: number };
        cur = by.src === "relic" ? (relics[by.relic ?? ""]?.name ?? "a relic") : by.src === "habit" ? cardName(by.card) : "a foe's own act";
        shares = null;
      } else if (x.e === "mech") {
        const about = x["about"] as { readonly card?: number } | undefined;
        shares = sharesOf(about);
        for (const sh of shares ?? []) sources.add(sh.name);
        const named = about?.card !== undefined ? cardName(about.card) : typeof x["told"] === "string" ? namedIn(x["told"], names) : null;
        if (named !== null) {
          cur = named;
          sources.add(named);
        }
      } else if (x.e === "defeated") {
        fell = true;
      } else if (x.e === "encounterEnded") {
        endedOn = x["turn"] as number;
      } else if (x.e === "hp") {
        const unit = x["unit"] as { readonly unit: string };
        const delta = x["delta"] as number;
        // A loss whose event names its card or relic (core loseHp's `by`) is that one's, whatever came before it.
        const by = x["by"] as { readonly src: string; readonly card?: number; readonly relic?: string } | undefined;
        const named = by?.card !== undefined ? cardName(by.card) : by?.src === "relic" ? (relics[by.relic ?? ""]?.name ?? null) : null;
        if (unit.unit === "enemy" && delta < 0) {
          if (named === null && shares !== null && x["cause"] !== "bleeding") {
            const total = shares.reduce((a, sh) => a + sh.share, 0);
            for (const sh of shares) onDamage(sh.name, (-delta * sh.share) / total);
          } else onDamage(named ?? (x["cause"] === "bleeding" ? "Bleeding" : cur), -delta);
        }
        if (unit.unit === "player" && delta < 0 && foeTurn !== null) foeTurn.n += -delta;
      }
    }
  };
  walk(log, "something the log does not name", null);
  return { sources, foeTurns, endsTurn, endedOn, fell };
}
