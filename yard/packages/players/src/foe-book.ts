// What a page draws on a foe's plate and on its health bar from its module's own book of rules, where the module gives core
// none of it as traits (mechanic.ts `foes.traits`), which our text prints for every other game. Last Train is one: its
// train keeps what a foe has of its own as data, with the words beside the rules (mechanics/train/foe-words), and its page
// asks for them there (client/table.tsx `badgeOf`, `barMarkOf`). They are asked for in the same place here, so a foe made
// later is told too.
// Regression (three test players on Hard, 2026-12-25): the dark moon in which nothing hurts the Devil, the Strength that
// passes Block and the Vulture that moves before it falls stood on the page alone, and two of the three runs were lost to them.

import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { EncSim, Game, GameState, Manifest } from "@yard/core";
import { createLog, encSim, observe } from "@yard/core";

/** What a foe has of its own: the sentences that say how it stands this turn, and those that hold for the whole of the fight. */
export type OwnRules = { readonly now: readonly string[]; readonly ever: readonly string[] };

export type FoeBook = {
  /** Of each foe on the screen that has any, by its uid. */
  readonly of: (game: Game, state: GameState) => ReadonlyMap<number, OwnRules>;
  /** The rules of the module's rule book that the page tells by a sign in the fight, by id: always, and once a foe goes for a carriage. */
  readonly rules: { readonly always: readonly string[]; readonly atCarriage: readonly string[] };
  /** What a player may type at any time in a turn and no list names, as the module names it; null while there is none. */
  readonly typed: (game: Game, state: GameState) => readonly string[] | null;
};

type Data = Readonly<Record<string, unknown>>;
type Ctx = { readonly foe: (kind: string) => Data | null };
type NameOf = (kind: string) => string;
type Files = {
  readonly port: { readonly trainIn: (es: EncSim) => object | null; readonly ctxOf: (es: EncSim, s: object) => Ctx };
  readonly table: { readonly asNow: (ctx: Ctx, kind: string, foe: number) => Data | null; readonly foeTraitsSay: (d: Data, nameOf: NameOf) => string[]; readonly foeTraitsTell: (d: Data, nameOf: NameOf) => string[] };
  readonly lays: { readonly layName: (l: { readonly card: number; readonly flatcar: number }, name: (card: number) => string) => string; readonly liftName: (card: number, flatcar: number | null, name: (card: number) => string) => string };
};
/** The part of the train's view that says which of a foe's own things still hold. */
type View = {
  readonly parting: readonly number[];
  readonly songs: Readonly<Record<string, unknown>>;
  readonly thrown: { readonly foe: number | null } | null;
  readonly flatcars: readonly { readonly flatcar: number; readonly card: unknown; readonly laid: unknown; readonly boarded: boolean }[];
};

const sentences = (says: readonly string[]): string[] => says.flatMap((s) => s.split("\n")).flatMap((s) => s.split(/(?<=[.!?]) (?=[A-Z])/));

function trainBook({ port, table, lays }: Files): FoeBook {
  const viewOf = (game: Game, state: GameState): View | undefined => {
    const { screen } = observe(game, state);
    return screen.view === "encounter" ? (screen.mech?.["train"] as unknown as View | undefined) : undefined;
  };
  return {
    of: (game, state) => {
      const { screen } = observe(game, state), view = viewOf(game, state), out = new Map<number, OwnRules>();
      if (screen.view !== "encounter" || view === undefined) return out;
      const es = encSim({ game, state, log: createLog(false) }), train = port.trainIn(es);
      if (train === null) return out;
      const ctx = port.ctxOf(es, train);
      const nameOf: NameOf = (kind) => ((name) => (/^The /.test(name) ? name.replace(/^The /, "the ") : `${/^[AEIOU]/.test(name) ? "an" : "a"} ${name}`))(Object.values(game.content.enemies).find((d) => d.id === kind)?.name ?? kind);
      for (const { uid, enemy } of screen.enemies) {
        const kind = ctx.foe(enemy), own = table.asNow(ctx, enemy, uid);
        if (kind === null || own === null) continue;
        // What has gone by is off its plate: the move before its fall, the song it has sung, the house it has thrown.
        const gone = new Set([...(view.parting.includes(uid) ? [] : ["parting"]), ...(view.songs[String(uid)] === undefined ? ["sings"] : []), ...(view.thrown !== null && view.thrown.foe !== null ? ["throws"] : [])]);
        const holds = (d: Data, keep: (key: string) => boolean): Data => Object.fromEntries(Object.entries(d).filter(([k]) => !gone.has(k) && keep(k)));
        // One that may be gone a turn later is said while it is there, as the numbers and lights that change are.
        const passing = (k: string): boolean => k === "parting" || k === "sings";
        const lasting = new Set(sentences(table.foeTraitsSay(holds(kind, (k) => !passing(k)), nameOf)));
        const all = sentences(table.foeTraitsSay(holds(own, () => true), nameOf));
        // What he does at half his health, while he has not: the mark on his bar, which his plate leaves out.
        const beside = own["beside"] as { readonly back?: true } | undefined;
        const mark = beside === undefined || beside.back === true ? [] : table.foeTraitsTell({ at: own["at"], beside }, nameOf).slice(-1);
        if (all.length + mark.length > 0) out.set(uid, { now: all.filter((s) => !lasting.has(s)), ever: [...all.filter((s) => lasting.has(s)), ...mark] });
      }
      return out;
    },
    rules: { always: ["train.lay"], atCarriage: ["train.car-hit"] },
    typed: (game, state) => {
      const { screen } = observe(game, state), free = viewOf(game, state)?.flatcars.find((f) => f.card === null && f.laid === null && !f.boarded);
      const card = screen.view === "encounter" ? screen.hand[0] : undefined;
      if (free === undefined || card === undefined) return null;
      const name = `${card.name}${card.upgraded ? "+" : ""}`;
      // A card on a carriage has no number there: the train tells two of a name apart by the carriage.
      return [lays.layName({ card: card.uid, flatcar: free.flatcar }, () => `${name} #${card.uid}`), lays.liftName(card.uid, free.flatcar, () => name)];
    },
  };
}

/** The game's book of its foes, or null for a game whose foes' rules all come as core's traits or in its modules' lines. */
export async function foeBookOf(m: Manifest): Promise<FoeBook | null> {
  if (m.id !== "last-train") return null;
  const file = async (path: string): Promise<unknown> => import(pathToFileURL(join(m.root, "yard", "games", m.id, "mechanics", "train", path)).href);
  const [port, table, lays] = await Promise.all([file("port.ts"), file("foe-words/table.ts"), file("lays.ts")]);
  return trainBook({ port, table, lays } as Files);
}
