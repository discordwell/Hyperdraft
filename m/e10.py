def edit(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
F='frontend/src/table/'
edit(F+'module.ts',('''   * verb for "You". Default: "Warrior: " and the step's label. */''','''   * verb for "You". Empty for what is no news: the log leaves it out. Default: "Warrior: " and the step's label. */'''))
edit(F+'Log.tsx',('''    const said = game.tell(step, before);
    return <>''','''    const said = game.tell(step, before);
    return said && <>'''),
('''          const head = at && at.turn !== turn''','''          const said = s.kind === 'over' && page?.over ? `${resultOf(page.over, page)}. ${causeOf(game, page.over, s, page)}` : tell(s, at ?? s.board);
          if (!said) return null;
          const head = at && at.turn !== turn'''),
('''              >{s.kind === 'over' && page?.over ? `${resultOf(page.over, page)}. ${causeOf(game, page.over, s, page)}` : tell(s, at ?? s.board)}</button>''','''              >{said}</button>'''))
edit(F+'magic/rules.ts',('''const VERBS: [RegExp''','''/** What a player does with their own things before it comes to anything, and waving on what comes. */
const NO_NEWS = ['pass', 'pick', 'drop', 'stop', 'hold', 'send', 'home', 'send_all', 'guard', 'unguard', 'first', 'mana', 'combat'];

const VERBS: [RegExp'''),
('''export function tell(step: Pick<Step<MagicBoard>, 'label' | 'by'>): string {
''','''export function tell(step: Pick<Step<MagicBoard>, 'label' | 'by' | 'kind'>): string {
  if (NO_NEWS.includes(step.kind)) return '';
'''),
('''[/^Let /, 'lets '], [/^On to the damage/, 'goes on to the damage'],
''','''[/^Yes: Pay /, 'pays '], [/^No: Pay /, 'does not pay '], [/^Choose /, 'chooses '],
'''),
(''''modeName' | 'dies'> = {''',''''modeName' | 'dies' | 'cause'> = {'''),
('''  dies: (from, to)''','''  cause: ({ won, cause }, _last, _page, whose) => (won === null ? 'Both fell at once' : `${whose(won ? 'foe' : 'you')} ${{ life: 'life ran out', library: 'library ran out' }[cause] ?? cause}`),
  dies: (from, to)'''))
edit(F+'magic/shape.test.ts',("their Goblin', by: 'foe' })).toBe('casts Giant","their Goblin', by: 'foe', kind: 'cast' })).toBe('casts Giant"),("your Goblin', by: 'foe' })","your Goblin', by: 'foe', kind: 'cast' })"),("their Goblin', by: 'you' })","their Goblin', by: 'you', kind: 'cast' })"))
