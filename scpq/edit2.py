import re
def edit(p, subs):
    t=open(p).read()
    for a,b in subs:
        assert t.count(a)==1,(p,t.count(a),a[:90])
        t=t.replace(a,b)
    open(p,'w').write(t)
edit('types.ts',[('''export interface Scp extends Board {
''','''/** The guards' cards the thieves have not seen, wherever they lie: how many, and the monsters among them. In a preview it may be unsure. */
export interface Unseen {
  cards: number;
  monsters: { name: string; art: string; need: number; worth: number; left: number }[];
}

export interface Scp extends Board {
'''),('''  cells: Cell[];
  run: Run | null;
''','''  cells: Cell[];
  unseen: Unseen;
  run: Run | null;
''')])
edit('words.ts',[('''  purse: 'Money for the doors of this break-in only.',
''','''  purse: 'Money for the doors of this break-in only.',
  suspect: (name: string, need: number, worth: number, hot: boolean) => `${name}. Stolen, it is worth ${worth}. It needs ${need} heat${hot ? ': hot enough here for the guards to lock it up.' : '.'}`,
'''),('''    case 'open': return opened(b, step, board);
''','''    case 'open': return opened(b, step, board);
    case 'back': { // the guards see what their curtain has done; at the last door only the thieves' doubt can have turned them back
      const cell = board.cells[place - 1], card = cell?.card ? board.cards[cell.card] : undefined;
      if (sideOf(board, 'guards') !== 'you' || !known(card)) return null;
      const lie = card.kind !== 'monster', words = board.run?.door !== null ? 'They turn back' : lie ? 'They believed it' : 'They let it lie';
      return { kind: 'back', words, good: true, targets: [cell.card!], lasts: 1.8, set: { run: null }, says: null };
    }
''')])
edit('Corridor.tsx',[("import { Blow } from './Blow';","import { Blow } from './Blow';"),
("import { Back, Face, focusOf, personOf, whoIs } from './Face';","import { Back, Face, focusOf, personOf, whoIs } from './Face';\nimport { Suspects } from './Suspects';"),
('''<Stat of={`${cell?.place && `cells.${placeNumber(run.place) - 1}`}.heat`} floats={false} label="Heat behind it" /></span>}
''','''<Stat of={`${cell?.place && `cells.${placeNumber(run.place) - 1}`}.heat`} floats={false} label="Heat behind it" /></span>}
            {!run.office && !!behind?.nights && <span className="scp-nights" data-say={SAYS.nights(behind.nights)}>{Array.from({ length: Math.min(behind.nights, 5) }, (_, i) => <Sign key={i} is="moon" />)}</span>}
'''),
('''        <div className="scp-ways">
''','''        {last && !run.office && (mine || !known(behind)) && <Suspects unseen={board.unseen} heat={heat} mine={mine} />}
        <div className="scp-ways">
''')])
