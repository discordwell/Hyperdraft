exec(open("/tmp/mcl/edit.py").read().split("W = ")[0])
D = "frontend/src/table/games/minecraft/"
sub(D + "World.tsx",
 ("""function Plate({ id, card, ghost }: { id: string; card: McCard; ghost?: boolean }) {
  const hurt = (card.health ?? 0) < (card.max_health ?? 0) ? '' : undefined;
  const mob = MOBS.has(card.kind);
""", """function Plate({ id, card, ghost }: { id: string; card: McCard; ghost?: boolean }) {
  const hurt = (card.health ?? 0) < (card.max_health ?? 0) ? '' : undefined;
  const mob = MOBS.has(card.kind);
  // who cannot act shows it in the blade's place: a mark over its head would lie on the numbers of the lane above
  const blade = card.frozen ? <Sign of="ice" title="Frozen" /> : card.tired ? <Sign of="sleep" title="Tired: it does not guard" /> : <Sign of="sword" />;
"""),
 ("""label="Attack"><Sign of="sword" /></Stat>}""", """label="Attack">{blade}</Stat>}"""),
 ("""data-tired={card.tired ? '' : undefined} data-crowd""", """data-tired={card.tired ? '' : undefined} data-frozen={card.frozen ? '' : undefined} data-crowd"""),
 ("""      {card.frozen ? <Sign of="ice" className="mc-over" title="Frozen" /> : mob && card.tired && <Sign of="sleep" className="mc-over" title="Tired: it does not guard" />}
""", ""),
 ("""function Spot({ name, box, label, className = '', children }: { name: string; box: Box; label: string; className?: string; children?: ReactNode }) {""",
  """function Spot({ name, box, label, className = '', children, ...rest }: { name: string; box: Box; label: string; className?: string; children?: ReactNode; 'data-refuses'?: string }) {"""),
 ("""      <Place name={name} className={`mc-spot ${className}`} style={style} label={label}>{children}</Place>""",
  """      <Place {...rest} name={name} className={`mc-spot ${className}`} style={style} label={label}>{children}</Place>"""),
 ("""      {lane.torch && <Spot name={`torch${n}`} box={torch} label="The torch" />}
""", """      {lane.torch && (
        <Spot name={`torch${n}`} className="mc-torch" box={torch} label="The torch" data-refuses={refuses.includes(`torch${n}`) ? '' : undefined}>
          <span className="mc-plate"><span className="mc-num"><Sign of="Burns" /></span></span>
        </Spot>
      )}
"""),
 ("""function Lane({ n, board, places }: Standing & { n: number }) {
  const lane = board.lanes[n];
""", """/** The torches whose light keeps out the card that has just been refused. */
function useRefuses(): readonly string[] {
  const { notes, table } = usePlay<McBoard>();
  return notes?.at ? table.moves.find((m) => m.why_not === notes.words && notes.at === `thing:${m.source}`)?.targets ?? [] : [];
}

function Lane({ n, board, places }: Standing & { n: number }) {
  const lane = board.lanes[n];
  const refuses = useRefuses();
"""),
 (""" : comesTo(aimed.label);""", """ : /^torch/.test(aimed.placement ?? '') ? ['The torch goes out'] : comesTo(aimed.label);"""),
)
sub(D + "index.tsx", ("Monsters can come onto any square that is dark and empty, inside your base too. Light a torch, or build there. They are after your Bed", "Monsters come where it is dark and empty, inside your base too. A torch keeps them out until somebody strikes it. They are after your Bed"))
sub(D + "minecraft.css",
 (".mc-body[data-crowd] :is(.mc-plate .mc-sign, .mc-over[data-sign=sleep]) { display: none; }", ".mc-body[data-crowd] .mc-plate .mc-sign { display: none; }"),
 (".mc-body[data-can=spot][data-side=foe] .mc-plate { outline-color: #ff3d47; box-shadow: 0 0 0 6px rgb(255 61 71 / .45); }",
  ".mc-body[data-can=spot][data-side=foe] .mc-plate, .mc-torch .mc-plate { outline: 3px solid #ff3d47; outline-offset: 2px; box-shadow: 0 0 0 6px rgb(255 61 71 / .45); }\n"
  ".mc-torch .mc-plate { z-index: 2; } /* a torch has no numbers: it shows its flame while it can be struck, or keeps a monster out */\n"
  ".mc-torch .mc-num { color: #c3203a; }\n"
  ".mc-torch:not([data-can=spot], [data-refuses]) .mc-plate { display: none; }"),
 (""".mc-over { position: absolute; left: 50%; bottom: calc(100% + 1px); width: 20px; height: 20px; margin-left: -10px; color: var(--bone); filter: drop-shadow(2px 0 0 var(--ink)) drop-shadow(-2px 0 0 var(--ink)) drop-shadow(0 2px 0 var(--ink)); }
.mc-over[data-sign=ice] { color: #a9ecff; }
""", """.mc-body[data-frozen] .mc-attack { background: #a9ecff; color: var(--ink); }
"""),
 (""".mc[data-phone] .mc-over[data-sign=sleep] { display: none; }
""", ""),
 (""".mc[data-phone] .mc-over { bottom: calc(100% + 1px); width: 14px; height: 14px; margin-left: -7px; }
""", ""))
