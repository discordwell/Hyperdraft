def edit(p, subs):
    t=open(p).read()
    for a,b in subs:
        assert t.count(a)==1,(p,t.count(a),a[:90])
        t=t.replace(a,b)
    open(p,'w').write(t)
edit('words.ts',[('''const lie = card.kind !== 'monster', words = board.run?.door !== null ? 'They turn back' : lie ? 'They believed it' : 'They let it lie';
      return { kind: 'back', words, good: true, targets: [cell.card!], lasts: 1.8, set: { run: null }, says: null };''',
'''const lie = card.kind !== 'monster', tape = board.run?.door !== null ? 'They turn back' : lie ? 'They believed it' : 'They let it lie';
      return { kind: 'back', place: b.place, tape, lasts: 2.2, sound: 'block', set: { run: null }, says: null }; // written on the curtain (`Room`)''')])
edit('House.tsx',[('''        {tomorrow && !hold &&''','''        {table.beat?.kind === 'back' && table.beat.place === cell.place && <span className="scp-worked scp-tape">{String(table.beat.tape)}</span>}
        {tomorrow && !hold &&''')])
edit('Corridor.tsx',[('''        {last && !run.office && (mine || !known(behind)) && <Suspects unseen={board.unseen} heat={heat} mine={mine} />}
''',''),('''<em>{mine ? 'you win' : 'you lose'}</em>}</b></span>
          )}
''','''<em>{mine ? 'you win' : 'you lose'}</em>}</b></span>
          )}
          {last && !run.office && (mine || !known(behind)) && <Suspects unseen={board.unseen} heat={heat} mine={mine} />}
''')])
edit('Story.tsx',[('''import type { Step } from '../../types';
''','''import { standing } from '../../Log';
import type { Step } from '../../types';
'''),('''  steps.forEach((step, i) => {
    const before = steps[i - 1]?.board;
    if (step.board.cells[placeNumber(place) - 1]?.card === null || step.kind === 'undo') found = null;
    else if (step.kind === 'back' && before?.run?.place === place && before.run.door === null) found = step;
  });
''','''  for (const step of standing(steps) as Step<Scp>[]) {
    const run = steps[step.n - 1]?.board.run;
    if (step.board.cells[placeNumber(place) - 1]?.card === null) found = null;
    else if (step.kind === 'back' && run?.place === place && run.door === null) found = step;
  }
''')])
edit('index.tsx',[("import { TERMS,","import { Story } from './Story';\nimport { TERMS,"),("  Face,\n  Picture","  Face,\n  Story,\n  Picture")])
