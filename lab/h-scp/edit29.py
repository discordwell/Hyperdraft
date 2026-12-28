W='~/wt/h-scp/frontend/src/table/'
def sub(f,*pairs):
    s=open(W+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(W+f,'w').write(s)
sub('road/Meet.tsx',
('''{(offer.lies || !!best[i].length) && (
                  <div className="rd-best">
                    <h3>{offer.lies && <Lies deck={road.decks[offer.lies.deck]} fell={offer.lies.fell} />}{!!best[i].length && <span>Worth taking</span>}</h3>
                    <div>{best[i].map((p) => <RoadCard key={p.id} id={p.id} n={p.n} />)}</div>
                  </div>
                )}''','''{!!best[i].length && <div className="rd-best"><h3>Worth taking</h3><div>{best[i].map((p) => <RoadCard key={p.id} id={p.id} n={p.n} />)}</div></div>}'''),
("<p>{deck.across || deck.line}</p>}</header>","<p>{deck.across || deck.line}</p>}{offer.lies && <Lies deck={road.decks[offer.lies.deck]} fell={offer.lies.fell} />}</header>"),
('''  <span className="rd-lies"><span className="rd-portrait">''','''  <p className="rd-lies"><span className="rd-portrait">'''),
("They {fell} {deck.name}</span>\n","They {fell} {deck.name}</p>\n"),
)
sub('road/road.css',(".rd-offer h3:has(.rd-lies) { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; }\n.rd-lies { display: inline-flex; align-items: center; gap: 8px; } .rd-lies .rd-portrait { width: 30px; height: 30px; }\n",".rd-lies { display: flex; align-items: center; gap: 9px; font-weight: 700; } .rd-lies .rd-portrait { flex: none; width: 1.7em; height: 1.7em; }\n"))
