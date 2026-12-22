// Who hangs where under her. Within a turn a hand keeps its place: one that is gone leaves a gap, and one that springs up comes at
// the end, where nothing else has to move. Only when there is no room at the end do they all draw together.

export class Seats {
  private turn = -1;
  /** How many places they are spread over. */
  among = 1;
  private readonly at = new Map<string, number>();
  /** `fits`: whether a hand has room in this place, where so many are spread out evenly. Answers with how many places there are, and which is whose. */
  lay(hands: readonly string[], turn: number, fits: (seat: number, among: number) => boolean): { readonly among: number; seat(id: string): number } {
    if (turn !== this.turn) this.spread(hands);
    this.turn = turn;
    for (const id of hands) if (!this.at.has(id)) {
      const last = Math.max(-1, ...this.at.values()) + 1;
      if (last >= this.among && !fits(last, this.among)) { this.spread(hands); break; }
      this.at.set(id, last);
    }
    return { among: this.among, seat: (id) => this.at.get(id) ?? 0 };
  }
  private spread(hands: readonly string[]): void {
    this.at.clear();
    hands.forEach((id, i) => this.at.set(id, i));
    this.among = Math.max(1, hands.length);
  }
}
