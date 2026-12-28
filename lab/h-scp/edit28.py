W='~/wt/h-scp/frontend/src/table/'
def sub(f,*pairs):
    s=open(W+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(W+f,'w').write(s)
sub('road/api.ts',("  lies?: { deck: string; cards: string[] };","  lies?: { deck: string; cards: string[]; /** What it has done to that one, in the game's word: \"robbed\", \"caught\". */ fell: string };"))
sub('road/Meet.tsx',
('''{!!best[i].length && <div className="rd-best"><h3>Worth taking</h3><div>{best[i].map((p) => <RoadCard key={p.id} id={p.id} n={p.n} whose={offer.lies && road.decks[offer.lies.deck]} />)}</div></div>}''',
'''{(offer.lies || !!best[i].length) && (
                  <div className="rd-best">
                    <h3>{offer.lies && <Lies deck={road.decks[offer.lies.deck]} fell={offer.lies.fell} />}{!!best[i].length && <span>Worth taking</span>}</h3>
                    <div>{best[i].map((p) => <RoadCard key={p.id} id={p.id} n={p.n} />)}</div>
                  </div>
                )}'''),
("import { LEVEL_WORDS, type Board, type Level } from '../types';","import { LEVEL_WORDS, type Board, type Deck, type Level } from '../types';"),
("export function Meet(","/** Whose cards those one meets have for you, where they cannot be their own: a site has caught a crew, and that one's cards lie there. */\nconst Lies = ({ deck, fell }: { deck: Deck; fell: string }) => (\n  <span className=\"rd-lies\"><span className=\"rd-portrait\"><Painting art={deck.art} width={60}><b>{deck.name.charAt(0)}</b></Painting></span>They {fell} {deck.name}</span>\n);\n\nexport function Meet("),
)
sub('road/Take.tsx',('''<h2>{foe.name}</h2><Rows n={room}>{lie(theirs''','''<h2>{foe.name}{met.lies && <small>, {met.lies.fell} by {decks[met.deck].name}</small>}</h2><Rows n={room}>{lie(theirs'''))
sub('road/road.css',(".rd-best { flex: none;",".rd-offer h3:has(.rd-lies) { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; }\n.rd-lies { display: inline-flex; align-items: center; gap: 8px; } .rd-lies .rd-portrait { width: 30px; height: 30px; }\n.rd-take h2 small { font: 400 .8em var(--t-font); opacity: .85; }\n.rd-best { flex: none;"))
sub('games/scp/door.css',
("[data-game=scp] .t-door .t-start { background","[data-game=scp] :is(.t-door, .rd-offer, .rd-over) .t-start { background"),
("[data-game=scp] .t-door .t-start:hover {","[data-game=scp] :is(.t-door, .rd-offer, .rd-over) .t-start:hover {"),
("[data-game=scp] .t-door-ai { order: 2; }\n","[data-game=scp] .t-door-ai { order: 2; }\n[data-game=scp] :is(.rd-offer, .rd-over) .t-ways { --u: 1px; gap: 10px; } /* the door's sizes are the door's */\n"))
