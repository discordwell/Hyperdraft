// A progress rule for a run played end to end by its own controls: which legal action to take next, so that it reaches
// an ending on any game, a game whose actions undo each other included (a card placed in a slot and
// lifted again: the X5 check, 2026-12-08, saw the old policy loop on such a pair until its 400 steps ran out).
//
// The progress rule. Since the last action that commits, never take an action whose result was already seen; and
// prefer, in order:
//   1. a drag, until the run has made one (so the run shows one);
//   2. an action that commits (no legal action from its result leads back) and does not move the game on: a card
//      played;
//   3. one that does not commit and does not move on, if its result leaves fewer legal actions than now: a card placed
//      on the bench fills a slot, and lifting it again never qualifies, so a turn of such steps ends;
//   4. one that moves the game on (END TURN, FIRE, SKIP), one that commits first;
//   5. any whose result is new; and with none, the first.
// Pure: the page gives each action's look-ahead (ShellHooks.ahead) and how it is made. The play spec no longer takes its
// actions by this rule (it loses a first fight a player who plays to win does not: loops/play-plan.ts, 2026-12-09); it
// stays while the bench fixture (packages/shell/test/bench) and COPY.json name it.

/** A legal action as the policy weighs it. */
export type Choice = {
  readonly key: string;
  /** Made by a drag (a card onto its target). */
  readonly drag: boolean;
  /** Its control moves the game on (`data-move-on`). */
  readonly movesOn: boolean;
  /** What the player would see after it (ShellHooks.ahead `state`). */
  readonly state: string;
  readonly commits: boolean;
  /** How many legal actions its result has. */
  readonly options: number;
};

/** The action to take now, given what was seen since the last commit and how many legal actions there are now. */
export function choose(choices: readonly Choice[], o: { readonly seen: ReadonlySet<string>; readonly options: number; readonly dragged: boolean }): string {
  const fresh = choices.filter((c) => !o.seen.has(c.state));
  const pick =
    (o.dragged ? undefined : fresh.find((c) => c.drag)) ??
    fresh.find((c) => c.commits && !c.movesOn) ??
    fresh.filter((c) => !c.commits && !c.movesOn && c.options < o.options).sort((a, b) => a.options - b.options)[0] ??
    choices.find((c) => c.movesOn && c.commits) ??
    choices.find((c) => c.movesOn) ??
    fresh[0] ??
    choices[0];
  if (pick === undefined) throw new Error("no legal action to choose");
  return pick.key;
}

/** The policy's memory across a run: the results seen since the last commit, and whether a drag has been made. */
export class Progress {
  private seen = new Set<string>();
  dragged = false;

  /** What it knows now: call with the state the page stands in before choosing. */
  at(state: string | null): { readonly seen: ReadonlySet<string>; readonly dragged: boolean } {
    if (state !== null) this.seen.add(state);
    return { seen: this.seen, dragged: this.dragged };
  }

  /** The action taken: a commit starts a fresh span, where every state may be seen again. */
  took(c: Choice): void {
    if (c.drag) this.dragged = true;
    if (c.commits) this.seen = new Set();
  }
}
