def edit(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
F='frontend/src/table/games/mtg/'
s=open(F+'Board.tsx').read()
i=s.index("/** Where a question stands:"); j=s.index("/** What comes of it if this one of theirs")
s=s[:i]+"""/** Where a question stands: in the middle of the cloth, unless a fight or a spell is there. Then at a desk between the trees on
 * the right, and on a phone over the hand, or above it when the answer is a card in it. */
const askedAt = ({ stack, ask, you }: MagicBoard, fight: boolean) => (!fight && !stack.length ? 'middle' : ask?.options.some((o) => o.card && you.hand.includes(o.card)) ? 'above' : 'aside');

"""+s[j:]
open(F+'Board.tsx','w').write(s)
edit(F+'Board.tsx',("""
        style={askedAt(l, board, !!fight)}>""",""" data-asks={askedAt(board, !!fight)}>"""))
edit(F+'tapestry.css',(".ty .mx-asked { left: var(--ask-x); top: var(--ask-y); bottom: auto; width: max-content; max-width: var(--ask-w); translate: none; transform: translate(-50%, var(--ask-up));",".ty .mx-asked { left: 50%; top: calc(var(--u) * 372); bottom: auto; width: max-content; translate: none; transform: translate(-50%, -50%);"),
(".ty .mx-asked p { font: 700","""@media (min-width: 701px) { .ty:not([data-asks=middle]) .mx-asked { left: auto; right: calc(var(--u) * 14); top: calc(var(--u) * 336); max-width: calc(var(--u) * 344); transform: translateY(-50%); } .ty:not([data-asks=middle]) .mx-asked:not(.mx-ends) > div { display: grid; gap: calc(var(--u) * 8); } }
.ty .mx-asked p { font: 700"""),
(".ty[data-asked=mulligan] .mx-asked { left: 50%; top: auto; max-width: none;",".ty[data-asked=mulligan] .mx-asked { top: auto;"),
("  .ty .mx-asked p","  .ty .mx-asked { top: 40%; max-width: 94%; } .ty:not([data-asks=middle]) .mx-asked { top: auto; bottom: calc(var(--u) * 58); transform: translateX(-50%); } .ty[data-asks=above] .mx-asked { bottom: calc(var(--u) * 190); }\n  .ty .mx-asked p"))
