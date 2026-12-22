// The census's row: one string a player can read, where it is kept, and where and when it shows.

/** What kind of screen or place a string shows on. */
export type Kind =
  | "page"
  | "title screen"
  | "new-run screen"
  | "notice"
  | "freeze line"
  | "black line"
  | "intro panel"
  | "act card"
  | "act call"
  | "case card"
  | "case opening"
  | "case line"
  | "step name"
  | "case close"
  | "channel passage"
  | "office passage"
  | "office caption"
  | "day off"
  | "walk line"
  | "map"
  | "lead card"
  | "seam panel"
  | "ending"
  | "won screen"
  | "loss screen"
  | "room 9"
  | "card name"
  | "relic name"
  | "enemy name"
  | "intent name"
  | "person name"
  | "room name"
  | "tooltip"
  | "button"
  | "heading"
  | "label"
  | "screen reader"
  | "settings"
  | "log line"
  | "rules"
  | "glossary"
  | "wiki";

/** Built: in the game now. Planned: in the story's plan, not built. Rules: rules text, counted, not rewritten for voice. */
export type Status = "built" | "planned" | "rules";

export type Row = {
  /** The content's own path to the string, a client file and line, or the plan's section and slot. */
  readonly key: string;
  readonly text: string;
  readonly words: number;
  readonly kind: Kind;
  /** The screen it shows on, in a player's words. */
  readonly screen: string;
  /** Who says it, or who narrates; null for a label nobody says. */
  readonly who: string | null;
  /** When a player sees it. */
  readonly when: string;
  /** The picture it stands on, in a clause; null for none. */
  readonly picture: string | null;
  readonly status: Status;
  /** The act it belongs to; null for the whole game. */
  readonly act: 1 | 2 | 3 | 4 | null;
};

/** A word: a run of characters between spaces that holds a letter or a digit ("1931" counts; "·" and "—" do not). */
export const wordCount = (text: string): number => text.split(/\s+/).filter((t) => /[\p{L}\p{N}]/u.test(t)).length;

/**
 * The stretch of a run a row belongs to, which orders the census: the page and the title, the run's opening, Act 1's
 * first case, the screens every case and day passes through, the rest of Act 1, each seam and act after it, the
 * ending, a loss, what any screen may open, and the names and rules.
 */
export const PHASE = {
  before: 0,
  opening: 1,
  firstCase: 2,
  screens: 3,
  act1: 4,
  seam12: 5,
  act2: 6,
  seam23: 7,
  act3: 8,
  ending: 9,
  over: 10,
  anytime: 11,
  names: 12,
  wiki: 13,
} as const;
export type Phase = (typeof PHASE)[keyof typeof PHASE];

/** Builds rows; `ordered` gives them by phase, and within a phase in the order they were pushed. */
export class Rows {
  private readonly rows: { readonly row: Row; readonly phase: number }[] = [];
  private readonly keys = new Set<string>();
  /** The phase rows pushed from now on belong to. */
  phase: number = PHASE.before;

  get all(): Row[] {
    return this.rows.map((r, i) => ({ ...r, i })).sort((a, b) => a.phase - b.phase || a.i - b.i).map((r) => r.row);
  }

  has(key: string): boolean {
    return this.keys.has(key);
  }

  /** The stretch of a run each row belongs to (PHASE), by key. */
  phases(): ReadonlyMap<string, number> {
    return new Map(this.rows.map((r) => [r.row.key, r.phase]));
  }

  /** `words` overrides the count where the text holds code in braces that shows as one word (a client template). */
  push(r: Omit<Row, "words"> & { readonly words?: number }, phase: number = this.phase): void {
    const text = r.text.trim();
    if (!/[\p{L}\p{N}]/u.test(text)) return;
    // The same string reached twice by one path (a variant that repeats its parent) is one row.
    if (this.keys.has(r.key)) return;
    this.keys.add(r.key);
    const row: Row = { key: r.key, text, words: r.words ?? wordCount(text), kind: r.kind, screen: r.screen, who: r.who, when: r.when, picture: r.picture, status: r.status, act: r.act };
    this.rows.push({ row, phase });
  }
}
