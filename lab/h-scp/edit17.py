from pathlib import Path
R = Path("~/wt/h-scp/frontend/src/table/games/scp")
def put(path, *pairs):
    p = R / path; s = p.read_text()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a); s = s.replace(a, b)
    p.write_text(s)
put("types.ts", ('''  office: boolean;
  at: number;
''', '''  office: boolean;
  /** The guards can close no more doors this time (The Broken Curfew). */
  dark?: boolean;
  at: number;
'''))
put("words.ts", ('''  way: 'Up to 3 doors can stand here.',
''', '''  way: 'Up to 3 doors can stand here.',
  stays: 'It stays open: the guards can close no more doors in this break-in.',
'''))
put("House.tsx", ('''      {mine && sees && !shut && <Closes at={door.cost} />}
''', '''      {mine && sees && !shut && (board.run?.dark && board.run.place === `cell/${place}` // it had its price there still, and the guards waited to be asked (2026-12-28)
        ? <span className="scp-door-price" data-stays="" data-say={SAYS.stays}><Mark is="close" not /></span> : <Closes at={door.cost} />)}
'''))
