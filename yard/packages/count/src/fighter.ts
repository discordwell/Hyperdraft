// The quick player: it thinks one turn through on a guess at what is hidden, by what a position is worth to it, and plays
// that line until something hidden shows. It knows no game. A turn costs it some hundred acts.

import { mix } from "@yard/sim";
import { TURNS } from "./boards.ts";
import type { Bout, Over } from "./bout.ts";
import { FOES, Stands } from "./stands.ts";
import type { Lesson, Worth } from "./worth.ts";
import { Eye, ended } from "./worth.ts";

/** How hard it thinks: lines kept at each card, positions looked at in a turn, ends of the turn tried at each position (all of them at the best). */
type Look = { readonly lines: number; readonly looks: number; readonly ends: number };
/** `on`: so many of the best lines are played on into the next turn, on `hands` hands that might come, before one is chosen; `then`, how the next turn is thought through. */
export type Care = Look & { readonly on?: { readonly lines: number; readonly hands: number; readonly then: Look } };
export const QUICK: Care = { lines: 6, looks: 120, ends: 1 };
export const CAREFUL: Care = { lines: 8, looks: 160, ends: 2, on: { lines: 5, hands: 4, then: { lines: 3, looks: 24, ends: 1 } } };

const STRAYS = 6;

/** Cards in order and the end of the turn after them, or none: the fight is over by then, or a question is open. */
type Line<A> = { readonly acts: readonly A[]; readonly end: string | null; readonly worth: number };

export class Fighter<F, A> {
  acts = 0;
  private readonly bout: Bout<F, A>;
  private readonly care: Care;
  private readonly worth: Worth;
  private eye: Eye;
  /** What stands in the position looked at now. */
  private readonly here = new Stands();
  /** The foes' health as the fight began. */
  private foesAtFirst = 1;
  constructor(bout: Bout<F, A>, worth: Worth, care: Care = QUICK) {
    this.bout = bout;
    this.worth = worth;
    this.eye = new Eye(worth);
    this.care = care;
  }

  /** A fight begins: it looks at how much the foes have. */
  meets(f: F, act: number): void {
    this.eye = new Eye(this.worth.acts?.get(act) ?? this.worth);
    this.foesAtFirst = Math.max(1, this.look(f).get(FOES));
  }

  private look(f: F): Stands {
    this.bout.stands(f, this.here.clear());
    return this.here;
  }

  private end(f: F): number {
    const { bout } = this;
    const s = this.look(f);
    const over = bout.over(f);
    return over === null ? this.eye.worth(s, this.foesAtFirst) : ended(over, bout.health(f), s.get(FOES), this.foesAtFirst);
  }

  /** What the turn ended so leaves, on a copy. An end that lets the turn go on is worth what its own ends are. */
  private left(f: F, end: string, deep: number): number {
    const { bout } = this;
    const c = bout.copy(f);
    this.acts++;
    if (bout.foes(c, end)) return this.end(c);
    if (deep === 0 || bout.asked(c)) return -Infinity;
    return Math.max(...bout.ends(c).slice(0, 2).map((e) => this.left(c, e, deep - 1)));
  }

  /** The best line found from here, on this guess; or with `stray`, one of those looked at, by that roll. */
  private line(root: F, care: Look, stray?: number, others?: Line<A>[]): Line<A> {
    const { bout } = this;
    let best: Line<A> = { acts: [], end: null, worth: -Infinity };
    const see = (f: F, acts: readonly A[]): number => {
      if (bout.over(f) !== null) {
        const worth = this.end(f);
        if (worth > best.worth) best = { acts, end: null, worth };
        return worth;
      }
      if (bout.asked(f)) return -Infinity;
      let top = -Infinity;
      for (const end of bout.ends(f).slice(0, care.ends)) top = Math.max(top, close(f, acts, end));
      return top;
    };
    /** The turn ended so, on a copy, and what that leaves. */
    const close = (f: F, acts: readonly A[], end: string): number => {
      const worth = this.left(f, end, 3);
      const line = { acts, end, worth };
      if (worth > best.worth) best = line;
      others?.push(line);
      return worth;
    };
    let row: { readonly f: F; readonly acts: readonly A[]; readonly worth: number }[] = [{ f: root, acts: [], worth: see(root, []) }];
    const all = [...row];
    const met = new Set<string>();
    for (let looks = 0; row.length > 0 && looks < care.looks; ) {
      const next: typeof row = [];
      for (const at of row) {
        if (looks >= care.looks) break;
        for (const a of bout.acts(at.f)) {
          const f = bout.copy(at.f);
          bout.act(f, a);
          this.acts++;
          looks++;
          const acts = [...at.acts, a];
          if (bout.over(f) !== null) {
            see(f, acts);
            continue;
          }
          const key = bout.key(f);
          if (met.has(key)) continue;
          met.add(key);
          const worth = see(f, acts);
          next.push({ f, acts, worth: worth === -Infinity ? at.worth : worth });
        }
      }
      all.push(...next);
      row = next.sort((x, y) => y.worth - x.worth).slice(0, care.lines);
    }
    if (stray !== undefined) {
      const some = all.filter((x) => bout.over(x.f) === null && !bout.asked(x.f) && x.worth > -Infinity).sort((x, y) => y.worth - x.worth).slice(0, 24);
      const { f, acts, worth } = some[stray % Math.max(1, some.length)] ?? { f: root, acts: [], worth: -Infinity };
      if (some.length > 0) return { acts, end: bout.ends(f)[stray % Math.min(3, bout.ends(f).length)]!, worth };
    }
    // Every end is tried only for the lines that looked best with the likeliest; and where ends are put together, a part at a time.
    for (const { f, acts, worth } of all.sort((x, y) => y.worth - x.worth).slice(0, care.lines)) {
      if (bout.over(f) !== null || bout.asked(f)) continue;
      const tried = bout.ends(f).map((end, i) => ({ end, worth: i < care.ends ? worth : close(f, acts, end) }));
      if (bout.more === undefined) continue;
      const met = new Set<string>();
      for (let ends = tried; ends.length > 0; ) {
        const from = ends.sort((x, y) => y.worth - x.worth).slice(0, 2);
        ends = from.flatMap((x) => bout.more!(f, x.end)).filter((end) => !met.has(end) && (met.add(end), true)).map((end) => ({ end, worth: close(f, acts, end) }));
        if (ends.every((x) => x.worth <= from[0]!.worth)) break;
      }
    }
    return best;
  }

  /** What to do now. */
  think(f: F, salt: number, stray?: number): Line<A> {
    const { bout, care } = this;
    const { on } = care;
    if (on === undefined || stray !== undefined) return this.line(bout.guess(f, salt), care, stray);
    const found: Line<A>[] = [];
    const best = this.line(bout.guess(f, salt), care, undefined, found);
    if (best.end === null) return best;
    const some = found.sort((x, y) => y.worth - x.worth).slice(0, on.lines);
    if (some.length < 2) return best;
    // The same hands for each line, or one would be chosen for its luck.
    const worths = some.map((line) => {
      let sum = 0;
      for (let h = 0; h < on.hands; h++) sum += this.further(bout.guess(f, mix(salt, h, 5)), line, on.then);
      return sum / on.hands;
    });
    const top = worths.indexOf(Math.max(...worths));
    return { ...some[top]!, worth: worths[top]! };
  }

  /** What a line comes to by the end of the next turn, on one guess. Where the guess deals other cards on the way, what this turn still becomes. */
  private further(f: F, { acts, end }: Line<A>, then: Look): number {
    const { bout } = this;
    for (const a of acts) {
      if (bout.over(f) !== null) return this.end(f);
      const shown = bout.shown(f);
      if (!bout.can(f, a)) return this.line(f, then).worth;
      bout.act(f, a);
      this.acts++;
      if (bout.shown(f) !== shown && a !== acts.at(-1)) return this.line(f, then).worth;
    }
    if (bout.over(f) !== null) return this.end(f);
    if (end === null || bout.asked(f) || (!bout.ends(f).includes(end) && bout.more === undefined)) return this.line(f, then).worth;
    this.acts++;
    if (!bout.foes(f, end)) return this.line(f, then).worth;
    if (bout.over(f) !== null) return this.end(f);
    bout.turn(f);
    return bout.over(f) === null ? this.line(f, then).worth : this.end(f);
  }

  /**
   * Plays the fight to its end, changing it; `lessons` takes what stood at the end of each turn, for `learn`. Where it
   * strays, one turn in `STRAYS` is any of the lines it looked at: a foe that can only be beaten by what seems useless
   * (Moult's Corpse-carrier stops fifteen blows behind a body) would else never be beaten, and never understood.
   */
  play(f: F, act: number, salt: number, lessons?: Lesson[], strays = false, turns = TURNS): { readonly over: Over; readonly turns: number; readonly health: number; readonly worth: number } {
    const { bout } = this;
    this.meets(f, act);
    const stood: Map<string, number>[] = [];
    let turn = 0;
    let n = 0;
    while (bout.over(f) === null && turn < turns && n < 600) {
      const { acts, end } = this.think(f, salt * 7919 + n, strays && mix(salt, n) % STRAYS === 0 ? mix(salt, n, 3) : undefined);
      n++;
      let again = false;
      for (const a of acts) {
        const shown = bout.shown(f);
        if (!bout.can(f, a)) {
          again = true;
          break;
        }
        bout.act(f, a);
        if (bout.over(f) !== null) break;
        if (bout.shown(f) !== shown || bout.asked(f)) {
          again = true;
          break;
        }
      }
      if (bout.over(f) !== null || (again && n < 400)) continue;
      const how = end ?? bout.ends(f)[0]!;
      if (!bout.foes(f, how)) continue;
      turn++;
      if (bout.over(f) !== null) break;
      if (lessons !== undefined) stood.push(this.look(f).named());
      bout.turn(f);
    }
    const over = bout.over(f);
    const worth = ended(over ?? "lost", bout.health(f), this.look(f).get(FOES), this.foesAtFirst);
    if (lessons !== undefined && stood.length > 0) lessons.push({ act, foesAtFirst: this.foesAtFirst, stood, came: worth });
    return { over, turns: turn + 1, health: bout.health(f), worth };
  }
}
