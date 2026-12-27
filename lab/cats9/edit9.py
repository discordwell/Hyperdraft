import pathlib
R = pathlib.Path('~/wt/mend2-cats/frontend/src/table/games/cats')
def edit(name, *subs):
    p = R / name; s = p.read_text(encoding='utf-8')
    for old, new in subs:
        assert s.count(old) == 1, (name, s.count(old), old[:90])
        s = s.replace(old, new)
    p.write_text(s, encoding='utf-8')
edit('types.ts', ("(`Said`, Signs.tsx)", "(`useSaid`, Signs.tsx)"))
edit('AsOnTable.tsx', ("""  deeds: (n) => <Deeds n={Number(n)} />,""", """  deeds: (n) => <span className="cats-more"><Deeds n={Number(n)} /></span>,"""), ("as they stand there, for a sentence that tells of them (the wiki's \"{ticket:+4}\"): `Told` takes both kinds. */", "as they stand there: `withSigns` puts both kinds into the sentences that tell of them (the wiki's \"{ticket:+4}\"). */"))
edit('Signs.tsx',
 ("""        <Paw /><Num size="calc(var(--h) * .26)">{signed(more)}</Num>
""", """        <Deeds n={more} />
"""),
 ("""const Paw = () => (""", """/** Of a house's points, those that came from what cats do. */
export const Deeds = ({ n }: { n: number }) => <><Paw /><Num size="calc(var(--h) * .26)">{signed(n)}</Num></>;

const Paw = () => ("""),
 ("""then={typeof eats === 'number' ? eats : null} holds={house.holds} />}""", """then={typeof eats === 'number' ? eats : null} holds={house.holds} says={said} />}"""),
)
edit('Board.tsx',
 ("import { Controls, Pile, Place, Thing, usePlay } from '../../kit';", "import { Controls, Place, Thing, usePlay } from '../../kit';"),
 ("import { PlaceSign, Rivals, Score, Token } from './Signs';", "import { PlaceSign, Rivals, Score, Token, useSaid } from './Signs';"),
 ("by: trick.why === 'power', hushed: hushes(other),\n  });", "by: trick.why === 'power', hushed: hushes(other), theirs: who === 'foe',\n  });"),
 ("""  const { table } = usePlay<CatsBoard>(), s = at.s, undo = table.undo.can;
""", """  const { table, bind } = usePlay<CatsBoard>(), s = at.s, undo = table.undo.can, { library, comes } = board.you, basket = useSaid('basket'), clock = useSaid('clock');
"""),
 ("""      <div className="cats-basket" style={{ left: at.basket.x - at.basket.w / 2, top: at.basket.y - at.basket.w * 0.66, width: at.basket.w, height: at.basket.w * 0.7, zIndex: Z.basket }}>
        <Pile of="you.library" label="Cats still to come">
          <Drawing name={board.you.library ? 'basket' : 'basket-empty'} u={at.basket.w / 176} style={{ left: '50%', top: '86%' }} />
        </Pile>
      </div>
""", """      {/* It counts the cats that still come, and not those that stay in it to the end. */}
      <div ref={bind('zone:you.library')} className="cats-basket" {...basket} style={{ left: at.basket.x - at.basket.w / 2, top: at.basket.y - at.basket.w * 0.66, width: at.basket.w, height: at.basket.w * 0.7, zIndex: Z.basket }}>
        <Drawing name={library ? 'basket' : 'basket-empty'} u={at.basket.w / 176} style={{ left: '50%', top: '86%' }} />
        {comes > 0 && <span className="cats-basket-count">{comes}</span>}
      </div>
"""),
 ("""        {!at.phone && <Drawing name={go ? 'clock' : 'clock-off'} n={board.turn} u={0.88 * s} className={go ? 'cats-clock cats-rings' : 'cats-clock'} style={{ left: '75%', top: 50 * s }} />}
""", """        {!at.phone && <span className="cats-clock-at" {...clock}><Drawing name={go ? 'clock' : 'clock-off'} n={board.turn} u={0.88 * s} className={go ? 'cats-clock cats-rings' : 'cats-clock'} style={{ left: '50%', top: 50 * s }} /></span>}
"""),
)
edit('AsOnTable.tsx', ('<span className="t-pile-count">{n}</span>', '<span className="cats-basket-count">{n}</span>'))
edit('cats.css',
 (""".cats-basket .t-pile { position: absolute; inset: 0; width: 100%; height: 100%; }
.cats-basket .t-pile-count { right: 14%; bottom: 14%; background: #fbf3dd; color: #6b4636; border-radius: 5px; font: 800 calc(19px * var(--k)) var(--t-font); }
""", """.cats-basket-count { position: absolute; right: 14%; bottom: 14%; min-width: calc(26px * var(--k)); box-sizing: border-box; padding: calc(3px * var(--k)) calc(7px * var(--k)); background: #fbf3dd; color: #6b4636; border-radius: 5px; font: 800 calc(19px * var(--k))/1 var(--t-font); text-align: center; rotate: -4deg; }
.cats-clock-at { position: absolute; left: 50%; top: 0; width: 50%; height: 78%; }
"""),
 (""".cats[data-phone] .cats-basket .t-pile-count { font-size: 13px; padding: 0 4px; min-width: 18px; right: 6%; bottom: 8%; }
""", """.cats[data-phone] .cats-basket-count { font-size: 13px; padding: 1px 4px; min-width: 18px; right: 6%; bottom: 8%; }
"""),
 (""".cats-rivals > b { display: flex;""", """.cats-rivals > b, .cats-beaten { display: flex;"""),
 (""".cats-does { position: absolute;""", """/* a sign of the table in a sentence */
.cats-as { display: inline-flex; align-items: center; vertical-align: -.42em; margin: 1px .3em 1px .1em; }
.cats-as > :is(.cats-more, .cats-mouths) { position: static; --h: 60px; }
.cats-as > .cats-mouths { --h: 44px; }
.cats-as > .cats-ticket { --h: 36px; animation: none; }
.cats-as > .cats-ring { position: relative; display: block; width: 34px; height: 24px; }
.cats-as > .cats-ring::before { inset: 0; }
.cats-does { position: absolute;"""),
)
