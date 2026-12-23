// Who hangs where under her. Within a turn a hand keeps its place: one that is gone leaves a gap, and one that springs up comes at
// the end, where nothing else has to move, or in a gap if there is no room at the end. Only when there is no gap either do they all draw together.

export class Seats {
  private turn = -1;
  /** How many places they are spread over. */
  among = 1;
  private readonly at = new Map<string, number>();
  /** `fits`: whether a hand has room in this place, where so many are spread out evenly; `clear`: and nothing lies over its name there, or a gap is better. Answers with how many places there are, and which is whose. */
  lay(hands: readonly string[], turn: number, fits: (seat: number, among: number) => boolean, clear = fits): { readonly among: number; seat(id: string): number } {
    if (turn !== this.turn) this.spread(hands);
    this.turn = turn;
    for (const id of hands) if (!this.at.has(id)) {
      const last = Math.max(-1, ...this.at.values()) + 1, whose = new Set(hands.flatMap((h) => this.at.get(h) ?? [])), gap = Array.from({ length: last }, (_, i) => i).find((i) => !whose.has(i));
      if (last < this.among || clear(last, this.among)) this.at.set(id, last);
      else if (gap !== undefined) this.at.set(id, gap);
      else if (fits(last, this.among)) this.at.set(id, last);
      else { this.spread(hands); break; }
    }
    return { among: this.among, seat: (id) => this.at.get(id) ?? 0 };
  }
  /** Whose place that is; undefined: it has none yet. */
  of(id: string): number | undefined { return this.at.get(id); }
  private spread(hands: readonly string[]): void {
    this.at.clear();
    hands.forEach((id, i) => this.at.set(id, i));
    this.among = Math.max(1, hands.length);
  }
}
