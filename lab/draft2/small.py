p='~/wt/mend2-draft/frontend/src/table/magic/magic.css'; s=open(p).read()
a="cubic-bezier(.5, 0, .9, .7) both, mx-mark 500ms var(--late) forwards; }"
assert a in s
s=s.replace(a,"cubic-bezier(.5, 0, .9, .7) forwards, mx-mark 500ms var(--late) forwards; } .mx-blow[data-spent] svg { animation-duration: var(--flew), 90ms; } /* at a player: it is gone as it lands, and the lamp jumps */")
open(p,'w').write(s)
p='~/wt/mend2-draft/frontend/src/table/magic/Blows.tsx'; s=open(p).read()
a="data-thrown={d.from ? '' : undefined} style"; assert a in s
s=s.replace(a,"data-thrown={d.from ? '' : undefined} data-spent={d.from && d.spent ? '' : undefined} style")
s=s.replace("  n: number | null;\n  /** How large","  n: number | null;\n  /** Nothing of it stays where it lands. */\n  spent?: boolean;\n  /** How large")
a="n: whom ? n : null /* a life says itself what it loses */,"; assert a in s
s=s.replace(a,a+" spent: !whom,")
a="hits.map((t) => ({ mark: does, ...lay(t)!,"; assert a in s
s=s.replace(a,a+" spent: !card(t),")
open(p,'w').write(s)
p='~/wt/mend2-draft/frontend/src/table/games/draft/match.css'; s=open(p).read()
s=s.rstrip('\n')+"""
/* What is called out stands on the seam between the two rows, and not on the creatures that are to be looked at. */
.t-table[data-game=draft] .t-banner { place-items: start center; padding-top: calc(40px + (100vh - 40px) * .357); } .t-table[data-game=draft] .t-banner span { translate: 0 -50%; padding-block: 5px 7px; font-size: 32px; }
@media (max-width: 699px) { .t-table[data-game=draft] .t-banner { padding-top: calc(44px + (100vh - 44px) * .3075); } .t-table[data-game=draft] .t-banner span { font-size: 24px; } }
"""
open(p,'w').write(s)
