import re
d='~/wt/pokemon/frontend/src/table/games/pokemon/'
def sub(p,*pairs):
    s=open(d+p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:100]); s=s.replace(a,b)
    open(d+p,'w').write(s)
css=open(d+'pokemon.css').read().split('\n')
css=[l for l in css if not l.lstrip().startswith('.pk-looked') and not l.startswith('.pk-hand [data-picked]') and not l.startswith('.pk .pk-hand .t-hand-card[data-picked]') and not l.startswith("  .pk-hand [data-picked]") and not l.startswith('  .pk .pk-hand .t-chosen') and not l.startswith('.pk[data-asked=hand] .t-hand-card[data-can=spot]') and not l.startswith('.pk-tray .pk-bead {')]
open(d+'pokemon.css','w').write('\n'.join(css))
sub('pokemon.css',
(".pk-tray .pk-counter, .pk-tray .pk-bead {",".pk-tray .pk-counter {"),
(".pk :is(.pk-hand, .pk-spread) .t-chosen {",".pk .pk-spread .t-chosen {"),
(":is(.pk-hand, .pk-spread) .pk-heap { position: absolute; width: auto; height: auto; left: calc(-6 * var(--u)); top: calc(-8 * var(--u));",":is(.pk-hand, .pk-spread) .pk-heap { position: absolute; width: auto; height: auto; left: 4%; bottom: 3%;"),
(".pk-spread .pk-heap { left: 4%; top: auto; bottom: 3%; } /* a chosen neighbour grows over the edge, and the mark of a chosen one has the upper corner */\n",""),
("box-shadow: 0 0 0 2px #fff; z-index: 2; }\n","box-shadow: 0 0 0 2px #fff; z-index: 2; } /* where nothing is written: the name is above, and the next card covers the other corner */\n"),
(".pk[data-asked=deck] .pk-end .t-end, .pk[data-asked=discard] .pk-end .t-end { visibility: hidden; }",".pk[data-tray] .pk-end .t-end { visibility: hidden; }\n/* The bright button is what one wants: what declines is white until something is chosen. */\n.pk[data-refuses] .pk-end .t-end:not(:disabled) { background: var(--key-white, linear-gradient(#fff, #eef1f4)); color: #1b2b45; }"),
("  .pk-spread:is([data-n=many], [data-n=all]):not([data-aside]) { top:","""  /* What goes on to your Pokémon lies below them, and covers none. */
  .pk-spread[data-gives] { --card: 98; min-width: calc(480 * var(--u)); }
  .pk-spread:is([data-n=many], [data-n=all]):not([data-aside]) { top:"""),
(".pk-spread-card[data-no] { opacity: .42; filter: saturate(.4); }",""".pk-spread-card[data-no] { opacity: .42; filter: saturate(.4); }
.pk-spread[data-gives] .pk-spread-card { touch-action: none; }
.pk-spread[data-gives] .pk-spread-card[data-can=use]::after { box-shadow: 0 0 0 calc(4 * var(--u)) var(--t-can); opacity: 1; }
.pk-spread-card[data-gone] { opacity: .16; pointer-events: none; } /* it lies on a Pokémon now */"""),
("  .pk-spread .pk-heap { font-size: 14px; padding: 0 7px; }","  :is(.pk-hand, .pk-spread) .pk-heap { font-size: 14px; padding: 0 7px; }\n  .pk-spread[data-gives] .pk-spread-head { flex-wrap: nowrap; } .pk-spread[data-gives] .pk-spread-head > span:not(.pk-spread-by) { flex: 1 1 0; } .pk-spread[data-gives] .pk-spread-card { width: 74px; } /* low: the Bench stands above it */"),
)
sub('ending.css',(".pk-asked, .pk-looked, .pk-tray)",".pk-asked, .pk-tray)"))
sub('index.tsx',
("  const { preview, hold, aimed } = usePlay<PokemonBoard>();\n  const mine","  const { preview, hold, aimed, marked, laid } = usePlay<PokemonBoard>();\n  const { ask } = board, refuses = !!ask?.may_stop && board.phase !== 'setup' && !marked && !laid.size && !ask.picked.length;\n  const mine"),
("data-asked={board.ask?.where} data-holding","data-tray={inTray(board) ? '' : undefined} data-refuses={refuses ? '' : undefined} data-holding"),
)
sub('Asked.tsx',
("const open = (id: string) => has(id) || (gives ? gives.includes(id) && !gone.includes(id) :","const open = (id: string) => has(id) || (gives ? gone.length < ask.lay!.many && gives.includes(id) && !gone.includes(id) :"),
)
