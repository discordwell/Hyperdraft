d='~/wt/pokemon/frontend/src/table/games/pokemon/'
def sub(p,*pairs):
    s=open(d+p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:100]); s=s.replace(a,b)
    open(d+p,'w').write(s)
sub('Asked.tsx',(" data-gives={gives ? '' : undefined} data-more"," data-stops={(of || gives) && ask.may_stop !== null ? '' : undefined} data-gives={gives ? '' : undefined} data-more"))
sub('pokemon.css',("  .pk-spread-head .t-main:not(.pk-yes) { display: none; }","  .pk-spread:not([data-stops]) .pk-spread-head .t-main:not(.pk-yes) { display: none; }\n  .pk-spread[data-stops] .pk-spread-head .t-main { visibility: hidden; } /* where \"None\" stood its place is kept: no card slides away under the pointer */\n  .pk-spread[data-stops] .pk-spread-head .t-button:last-child { min-width: calc(128 * var(--u)); }"))
