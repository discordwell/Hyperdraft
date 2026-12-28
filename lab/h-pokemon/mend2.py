from pathlib import Path
root = Path("~/wt/h-pokemon")
def sub(path, *pairs):
    p = root / path; s = p.read_text()
    for old, new in pairs:
        assert s.count(old) == 1, (path, s.count(old), old[:80])
        s = s.replace(old, new)
    p.write_text(s)
G = "frontend/src/table/games/pokemon/"
sub(G + "says.ts",
    ("""      card.ability && `${card.ability.name}: ${card.ability.text}`,
""", """      card.ability && `{power:${card.ability.name}}: ${card.ability.text}`,
"""),
    ("""`${a.name}${n ? ` ${n}` : ''}${a.text""", """`${price(a)} ${a.name}${n ? ` ${n}` : ''}${a.text"""),
    ("""/** What a card does, for who reads it""", """const BEADS: Record<Type, string> = { Colorless: 'any', Fire: 'fire', Water: 'water', Grass: 'grass', Lightning: 'bolt', Psychic: 'mind', Darkness: 'dark', Fighting: 'fist', Metal: 'metal', Dragon: 'dragon' };
/** The Energy that an attack needs, in the signs of `manual.tsx`: that also tells it from an Ability, as on the card. */
const price = (a: Strike): string => a.cost.map((type) => `{${BEADS[type]}}`).join('');

/** What a card does, for who reads it"""))
sub(G + "terms.ts", ("'Rule Box': 'Pokémon ex and Radiant Pokémon have one. No other Pokémon has.'", "'Rule Box': 'The box with a rule of its own on a Pokémon ex and a Radiant Pokémon. No other Pokémon of these decks has one.'"))
sub("src/wiki/pokemon.py", ('("Rule Box", "Pokémon ex and Radiant Pokémon have one. No other Pokémon has."', '("Rule Box", "The box with a rule of its own on a Pokémon ex and a Radiant Pokémon. No other Pokémon of these decks has one."'))
sub("src/wiki/about/pokemon.py", ("First what brings cards: Supporter and search. Then Basics onto the Bench, evolve, give the Energy. Attack last, for an attack ends the turn.",
    "First Items and Abilities that search your deck. Then Basics onto the Bench, evolve, give the Energy. Then the Supporter: Professor's Research and Iono take what is left in your hand. Attack last, for an attack ends the turn."))
sub(G + "index.tsx", ("<em>One for each Pokémon you Knock Out, and six win</em>", "<em>One for each Knock Out, two for an ex. Six win</em>"))
sub("src/table/games/pokemon.py",
    ("""        spread = before.asked if theirs_to_spread(before, me) else None
""", """        spread = before.asked if theirs_to_spread(before, me) else None
        drawn = [b for b in after.beats if b["do"] == "draw"]
        no_basic = [b for b in after.beats if b["do"] == "mulligan" and len(drawn) > 2 and b["seat"] != drawn[2]["seat"]]  # and past both first hands a card for each
"""),
    ("""                    beat["asked_by"] = before.asked.source  # the card or Ability it is thrown away for, or taken with
""", """                    beat["asked_by"] = before.asked.source  # the card or Ability it is thrown away for, or taken with
                if no_basic and b is no_basic[-1]:
                    beat["more"] = drawn[2]["n"]
"""))
sub(G + "types.ts", ("""  /** Of cards off the top of the deck: none of them could be taken. */
""", """  /** Of the last hand of a side that had no Basic Pokémon: so many cards the other side draws for that. */
  more?: number;
  /** Of cards off the top of the deck: none of them could be taken. */
"""))
sub(G + "beat.ts",
    ("""/** Its line in the record of the match, in the words of the cards. */""", """/** What comes of a first hand without a Basic. Two of three new players had eight and nine cards and nothing said why (2026-12-27). */
export const dealtAgain = (b: PkBeat): string => `${b.n} new cards${b.more ? `, and ${b.more} more for ${b.seat === 'foe' ? 'you' : 'them'}` : ''}`;
/** Its line in the record of the match, in the words of the cards. */"""),
    ("""  if (b.kind === 'prize' && b.seat && b.n) return""", """  if (b.kind === 'mulligan') return `shows a hand without a Basic Pokémon: ${dealtAgain(b)}`;
  if (b.kind === 'prize' && b.seat && b.n) return"""),
    ("""...(last && { last }), ...(aside""", """...(b.kind === 'mulligan' && { by: b.seat }), ...(last && { last }), ...(aside"""))
sub(G + "Fx.tsx", ("'No Basic Pokémon: seven new cards'", "`No Basic Pokémon: ${dealtAgain(beat)}`"))
