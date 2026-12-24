d='~/wt/pokemon/frontend/src/table/games/pokemon/'
s=open(d+'pokemon.css').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r(".pk-spread-head .t-button:not(.t-main) { background: var(--key);",".pk-spread-head .t-button.t-main { background: #ffcb1f; color: #1b2b45; } /* as in the words over the table */\n.pk-spread-head .t-button:not(.t-main) { background: var(--key);")
r("  .pk-spread[data-gives] { --card: 98; min-width: calc(480 * var(--u)); }\n","  .pk-spread[data-gives] { --card: 92; min-width: calc(480 * var(--u)); }\n  .pk-spread[data-gives] .pk-spread-head { padding-block: calc(8 * var(--u)) calc(2 * var(--u)); }\n  .pk-spread[data-gives] .pk-spread-cards.pk-spread-cards { padding-block: calc(8 * var(--u)) calc(10 * var(--u)); }\n")
r("  .pk-spread[data-gives] .pk-spread-head { flex-wrap: nowrap; } .pk-spread[data-gives] .pk-spread-head > span:not(.pk-spread-by) { flex: 1 1 0; } .pk-spread[data-gives] .pk-spread-card { width: 74px; } /* low: the Bench stands above it */",
"""  .pk-hand .pk-heap { left: 1%; bottom: 14%; font-size: 12px; padding: 0 4px; border-radius: 9px; } /* whole at eleven cards side by side, and above the edge of the window */
  /* Low, and in one row: the Bench it goes to stands above it. */
  .pk-spread[data-gives] .pk-spread-head { flex-wrap: nowrap; padding: 6px 12px 2px 16px; }
  .pk-spread[data-gives] .pk-spread-head > span:not(.pk-spread-by) { flex: 1 1 0; }
  .pk-spread[data-gives] .pk-spread-head strong { font-size: 16px; }
  .pk-spread[data-gives] .pk-spread-head .t-button { flex: 0 0 96px; }
  .pk-spread[data-gives] :is(.pk-spread-cards, .pk-spread-group) { flex-wrap: nowrap; }
  .pk-spread[data-gives] .pk-spread-cards { padding-block: 6px 8px; }
  .pk-spread[data-gives] .pk-spread-card { width: min(74px, calc((100vw - 30px) / var(--n) - 10px)); }""")
r("  .pk-spread-group { gap: 9px; }","  .pk-spread-group { gap: 9px; } .pk-spread:is([data-n=few], [data-n=row], [data-n=some]):not([data-gives]) .pk-spread-group { display: contents; } /* as few rows as they need */")
r("  .pk-piles[data-who=foe] { top: calc(5 * var(--p)); right: calc(10 * var(--p)); }","  .pk-piles[data-who=foe] { top: calc(5 * var(--p)); right: calc(10 * var(--p)); }\n  .pk-piles[data-who=foe] .t-pile-count { top: calc(-3 * var(--p)); bottom: auto; } /* the bar of their last Benched Pokémon stands over the lower edge */")
open(d+'pokemon.css','w').write(s)
