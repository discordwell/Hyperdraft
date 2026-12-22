p='Board.tsx'; s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
i=s.index("/** What each of theirs could do alone about the attacker in the hand. */"); j=s.index("/** The hand. A card's name keeps")
s=s[:i]+"""/** What comes of it if this one of theirs, alone, blocks the attacker in the hand. */
function Could({ could, at, tall }: { could: Combat['could'][number]; at: Spot; tall: number }) {
  const { attacker_dies: mine, blocker_dies: theirs } = could;
  return (
    <span className="ty-hit" style={{ transform: `translate(${u(at.x)}, ${u(at.y - tall * at.k)})` }}>
      <span className="ty-could" data-way={mine === theirs ? 'even' : theirs ? 'good' : 'bad'}>{mine ? (theirs ? 'Both die' : 'Yours dies') : theirs ? 'It dies' : 'Both live'}</span>
    </span>
  );
}

"""+s[j:]
sub("""worn={worn(s.id)}>
              {s.who === 'foe' && <Could fight={shown ?? board.combat} attacker={attacking} blocker={s.id} />}
            </Figure>""","""worn={worn(s.id)} />""")
sub("""          {struckFirst.map(""","""          {met.length > 0 && <span className="ty-if-blocks" style={{ left: u(l.W / 2), top: u(l.row.foe.y + (l.phone ? 34 : 62)) }}>If it blocks</span>}
          {met.map((could) => {
            const at = stands.find((s) => s.id === could.blocker);
            return at && <Could key={could.blocker} could={could} at={at.spot} tall={sizeOf(card(could.blocker)).h} />;
          })}
          {struckFirst.map(""")
sub("""  const worn = (id: string) =>""","""  const met = attacking ? ((shown ?? board.combat)?.could ?? []).filter((c) => c.attacker === attacking) : [];
  const worn = (id: string) =>""")
open(p,'w').write(s)
p='tapestry.css'; s=open(p).read()
i=s.index(".ty-could {"); j=s.index("\n",i)
s=s[:i]+s[j+1:]
i=s.index(".ty-could[data-way=good]"); j=s.index("\n",i); s=s[:i]+s[j+1:]
sub(".ty-hit > .ty-bead {",""".ty-could { position: absolute; padding: calc(var(--u) * 5) calc(var(--u) * 12); transform: translate(-50%, -30%); border-radius: 99px; background: var(--ink); color: #fff; font: 800 calc(var(--u) * 24)/1.1 Grenze, serif; white-space: nowrap; box-shadow: 0 0 0 calc(var(--u) * 2) var(--gold); }
.ty-could[data-way=good] { background: #2c6b3f; } .ty-could[data-way=bad] { background: #b0232f; }
.ty-if-blocks { position: absolute; transform: translateX(-50%); color: var(--cream); font: 700 calc(var(--u) * 26)/1 Grenze, serif; white-space: nowrap; text-shadow: 0 0 3px var(--ink), 0 0 4px var(--ink), 0 0 7px var(--ink); }
.ty-hit > .ty-bead {""")
sub("  .ty-bead { height: calc(var(--u) * 26);","  .ty-could { padding: calc(var(--u) * 3) calc(var(--u) * 7); font-size: calc(var(--u) * 15.5); } .ty-if-blocks { font-size: calc(var(--u) * 17); }\n  .ty-bead { height: calc(var(--u) * 26);")
open(p,'w').write(s)
