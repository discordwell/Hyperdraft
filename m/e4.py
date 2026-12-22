p='Board.tsx'; s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
sub("""          {met.map((could) => {
            const at = stands.find((s) => s.id === could.blocker);
            return at && <Could key={could.blocker} could={could} at={at.spot} tall={sizeOf(card(could.blocker)).h} />;
          })}""","""          {met.map(({ could, at }, i) => <Could key={could.blocker} could={could} at={at} tall={sizeOf(card(could.blocker)).h + (l.phone && i % 2 ? 46 : 0)} />)}""")
sub("""  const met = attacking ? ((shown ?? board.combat)?.could ?? []).filter((c) => c.attacker === attacking) : [];
""","""  const met = ((shown ?? board.combat)?.could ?? []).flatMap((could) => {
    const at = could.attacker === attacking && stands.find((s) => s.id === could.blocker);
    return at ? [{ could, at: at.spot }] : [];
  }).sort((a, b) => a.at.x - b.at.x);
""")
open(p,'w').write(s)
p='Figure.tsx'; s=open(p).read()
sub("worn = [], children }: {","worn = [] }: {")
sub("worn?: string[]; children?: ReactNode;","worn?: string[];")
sub("      {children}\n","")
sub("type CSSProperties, type ReactNode }","type CSSProperties }")
open(p,'w').write(s)
