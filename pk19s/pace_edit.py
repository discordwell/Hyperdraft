d='~/wt/pokemon/frontend/src/table/'
def sub(p,*pairs):
    s=open(d+p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:100]); s=s.replace(a,b)
    open(d+p,'w').write(s)
sub('beats.ts',
("read: GameModule<B>['beat']): Played<B>[] {","read: GameModule<B>['beat'], met?: number): Played<B>[] {"),
("read(raw, board, step)","read(raw, board, step, met)"),
)
sub('module.ts',
("  beat?: (raw: Record<string, unknown>, board: B, step: Step<B>) => Beat | null;","  beat?: (raw: Record<string, unknown>, board: B, step: Step<B>, met?: number) => Beat | null;"),
)
sub('pace.ts',
("/** The same thing used for the second time in one turn, and from the third on: you know what it does. */","/** The same thing used or played for the second time in a match, and from the third on: you know what it does. */"),
('''/** How long what `steps[n]` brought,''','''/** How often the same side has used or played this card before in the match. */
function metBefore<B extends Board>(steps: readonly Step<B>[], n: number): number {
  const nameOf = (i: number): string | undefined => {
    const board = steps[i - 1].board, id = cardOf(steps[i], board);
    return id === null ? undefined : (steps[i].board.cards[id] ?? board.cards[id])?.name;
  };
  const name = nameOf(n);
  let met = 0;
  for (let i = n - 1; name && i > 0; i--) if (steps[i].by === steps[n].by && nameOf(i) === name) met++;
  return met;
}

/** How long what `steps[n]` brought,'''),
("  const inside = played(step, last.board, game.beat);","  const met = metBefore(steps, n), inside = played(step, last.board, game.beat, met);"),
("  const swift = USED[Math.min(used, USED.length - 1)]","  const swift = USED[Math.min(theirs ? met : 0, USED.length - 1)]"),
)
