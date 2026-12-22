import re
p='Board.tsx'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
sub("""    const row = { x0: x - w * 0.54, x1: x + w * 0.54, y: foeUp ? l.lane.you : l.lane.foe, rise: 0, k: l.lane.k };
    for (const [id, spot] of line(bodies(board, lane.blockers, l, !foeUp).map((body) => ({ ...body, tag: l.phone ? 40 : 60 })), row, 24, 4).spots)""","""    // Those who block the only attacker have the whole width to stand in.
    const [x0, x1] = lanes.length > 1 ? [x - w * 0.54, x + w * 0.54] : [l.lane.from, l.lane.to], row = { x0, x1, y: foeUp ? l.lane.you : l.lane.foe, rise: 0, k: l.lane.k };
    for (const [id, spot] of line(bodies(board, lane.blockers, l, !foeUp).map((body) => ({ ...body, tag: lanes.length > 1 ? (l.phone ? 40 : 60) : body.tag })), row, 24, 4).spots)""")
sub("""/** Spells and abilities on their way, numbered in the order they will happen. */""","""const nth = (n: number) => ['1st', '2nd', '3rd'][n - 1] ?? `${n}th`;

/** Spells and abilities on their way; of several, in which order they will happen. */""")
sub("""            <span className="ty-nth">{i + 1}</span>""","""            {stack.length > 1 && <span className="ty-nth">{nth(i + 1)}</span>}""")
sub("""<b>{i + 1}</b><DoesSign of={does} />{n}</span></span>;
          }))}""","""{board.stack.length > 1 && <b>{nth(i + 1)}</b>}<DoesSign of={does} />{n}</span></span>;
          }))}
          {struckFirst.map((id, i) => {
            const at = stands.find((s) => s.id === id);
            return at && <span key={id} className="ty-hit" style={{ transform: `translate(${u(at.spot.x)}, ${u(at.spot.y - sizeOf(card(id)).h * at.spot.k * 0.7)})` }}><span className="ty-bead"><b>{nth(i + 1)}</b></span></span>;
          })}""")
i=s.index("  const { attacker_dies: mine, blocker_dies: theirs } = could;"); j=s.index("}\n",i)
s=s[:i]+"""  const { attacker_dies: mine, blocker_dies: theirs } = could;
  return <span className="ty-could" data-way={mine === theirs ? 'even' : theirs ? 'good' : 'bad'}>{mine ? (theirs ? 'Both die' : 'Yours dies') : theirs ? 'It dies' : 'Both live'}</span>;
"""+s[j:]
sub("""  const worn = (id: string) =>""","""  const { ask } = then?.ask?.kind === 'divide' ? then : board, struckFirst = ask?.kind === 'divide' ? ask.picked : [];
  const worn = (id: string) =>""")
sub("""data-yours={table.yours && board.active === 'foe' ? '' : undefined}>""","""data-yours={table.yours && board.active === 'foe' ? '' : undefined}
        style={askedAt(l, board, !!fight)}>""")
sub("""/** What each of theirs could do alone about the attacker in the hand. */""","""/** Where a question stands: in the middle of the cloth, unless a fight or a spell is there. Then at a desk between the trees on
 * the right, and on a phone over the hand, or above it when the answer is a card in it. */
function askedAt(l: Layout, { stack, ask, you }: MagicBoard, fight: boolean): CSSProperties {
  const [x, y, up] = !fight && !stack.length ? [l.W / 2, l.phone ? l.stack.y - 10 : 372, 50] : !l.phone ? [l.W - 184, 336, 50] : [l.W / 2, ask?.options.some((o) => o.card && you.hand.includes(o.card)) ? l.hand.y - 132 : l.H - 58, 100];
  return { '--ask-x': u(x), '--ask-y': u(y), '--ask-up': `-${up}%`, '--ask-w': l.phone ? '94%' : u(fight || stack.length ? 344 : 760) } as CSSProperties;
}

/** What each of theirs could do alone about the attacker in the hand. */""")
open(p,'w').write(s)
p='Figure.tsx'; s=open(p).read()
sub("""        {doom && <span className="ty-skull"><Skull /></span>}\n""","")
sub("""data-new={changes ? '' : undefined}>{changes && <s>{now}</s>}<b data-way={changes ? (after! > now! ? 'up' : 'down') : undefined}>{changes ? after : now}</b></span>""","""data-new={changes ? '' : undefined}>{changes && <s>{now}</s>}<b data-way={changes ? (after! > now! ? 'up' : 'down') : undefined}>{fall?.dies ? <Skull /> : changes ? after : now}</b></span>""")
sub("""        <span className="ty-pt" data-new={changes ? '' : undefined} aria-label={`${shown.p} power, ${shown.t} toughness left`}>
          {changes && <s>{was.p}/{was.t}</s>}
          <b""","""        <span className="ty-pt" data-new={changes ? '' : undefined} aria-label={fall?.dies ? `${was.p} power, ${was.t} toughness left: it dies` : `${shown.p} power, ${shown.t} toughness left`}>
          {(changes || fall?.dies) && <s>{was.p}/{was.t}</s>}
          {fall?.dies ? <Skull /> : <><b""")
sub("""<b data-way={way(shown.t, was.t, t0)}>{shown.t}</b>""","""<b data-way={way(shown.t, was.t, t0)}>{shown.t}</b></>}""")
sub("""/** Power and what is left of toughness, as they will be: the old pair struck out above when something changes them. */""","""/** Power and what is left of toughness, as they will be: the old pair struck out above when something changes them, and a skull
 *  for one that dies. */""")
open(p,'w').write(s)
p='tapestry.css'; s=open(p).read()
i=s.index(".ty-skull { position"); j=s.index("\n",i); s=s[:i]+s[j+1:]
i=s.index("  .ty-skull {"); j=s.index("\n",i); s=s[:i]+s[j+1:]
i=s.index(".ty-could {"); j=s.index(".ty-could[data-way=good]",i)
s=s[:i]+""".ty-could { position: absolute; left: 50%; top: -4%; padding: calc(var(--u) * 5) calc(var(--u) * 12); transform: translateX(-50%); border-radius: 99px; background: var(--ink); color: #fff; font: 800 calc(var(--u) * 25 / var(--k, 1))/1.1 Grenze, serif; white-space: nowrap; box-shadow: 0 0 0 calc(var(--u) * 2 / var(--k, 1)) var(--gold); }
"""+s[j:]
i=s.index(".ty-could i {"); j=s.index("\n",i); s=s[:i]+s[j+1:]
sub(".ty-plate[data-doom] { opacity: .6; }",".ty-plate[data-doom] .ty-signs { opacity: .5; } .ty-plate[data-doom] .ty-pt { background: var(--ink); color: var(--cream); box-shadow: 0 0 0 calc(var(--u) * 2.5) var(--gold); }")
sub(".ty-bead b { display: grid; place-items: center; width: calc(var(--u) * 27); height: calc(var(--u) * 27); border-radius: 50%;",".ty-bead b { padding: 0 calc(var(--u) * 7); border-radius: 99px;")
sub(".ty-nth { position: absolute; left: calc(var(--u) * -13); top: calc(var(--u) * -15); display: grid; place-items: center; width: calc(var(--u) * 44); height: calc(var(--u) * 44); border-radius: 50%;",".ty-nth { position: absolute; left: calc(var(--u) * -13); top: calc(var(--u) * -15); padding: calc(var(--u) * 5) calc(var(--u) * 9); border-radius: 99px;")
sub("font-weight: 800; font-size: calc(var(--u) * 33); line-height: 1; }\n.ty-ability","font-weight: 800; font-size: calc(var(--u) * 28); line-height: 1; }\n.ty-ability")
sub(" .ty-bead b { width: calc(var(--u) * 21); height: calc(var(--u) * 21); font-size: calc(var(--u) * 17); }"," .ty-bead b { font-size: calc(var(--u) * 16); }")
sub(".ty .mx-asked { left: 50%; top: calc(var(--u) * 372); bottom: auto; translate: none; transform: translate(-50%, -50%);",".ty .mx-asked { left: var(--ask-x); top: var(--ask-y); bottom: auto; width: max-content; max-width: var(--ask-w); translate: none; transform: translate(-50%, var(--ask-up));")
sub(".ty[data-asked=mulligan] .mx-asked { top: auto;",".ty[data-asked=mulligan] .mx-asked { left: 50%; top: auto; max-width: none;")
sub("  .ty .mx-asked { top: 40%; width: max-content; max-width: 94%; } .ty .mx-asked p","  .ty .mx-asked p")
open(p,'w').write(s)
