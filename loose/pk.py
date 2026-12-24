import sys; sys.path.insert(0,'~/lab/ask18')
from way import way; from rep import rep; from hint import ask, also
rep("src/wiki/about/pokemon.py",
('That is your attack, so your turn is over. "','That is your attack, so your turn is over, and the card is thrown away. "'),
('''        return (card.name, f"When can I evolve into {card.name}?", f"Put it on a [{card.evolves_from}] that was there before this turn and has not evolved in it.{rare}{fire} Nobody evolves in their own first turn.",
''','''        an = lambda name: f"an [{name}]" if name[0] in "AEIO" else f"a [{name}]"
        put = f"Put it on {an(card.evolves_from)} that was there before this turn and has not evolved in it.{rare}{fire}" if card.evolves_from in _SERVED else (
            f"Play [Rare Candy] on {an(card.root)} that came in an earlier turn. No deck here has {card.evolves_from}, which stands between the two.")
        return (card.name, f"When can I evolve into {card.name}?", f"{put} Nobody evolves in their own first turn.",
'''))
way("pokemon","How do I use Technical Machine: Evolution?","evolution disc ended my turn and now its gone","where did the evolution disc go","the evolution card is gone after my attack","why did technical machine evolution end my turn")
way("pokemon","When can I evolve?","<basic|stage 1> wont evolve, i have the next one in my hand","i have the next one in my hand and it wont evolve")
way("pokemon","What is the difference between an Item and a Supporter?","why cant i play another trainer","why can i play only one trainer","a second trainer in one turn","how many trainers can i play")
ask("pokemon","Mine was Knocked Out. Whom do I send in?","One that can attack now, best one that Knocks theirs Out. If none can, one that gives only one Prize card, and give your Energy to the next attacker on the Bench meanwhile.",
 "mine got knocked out, who do i send in now","who do i put in front after a knock out","my pokemon died who comes next","who should i send in")
ask("pokemon","Which of two Pokémon should I put down first?","Both, in the same turn: Basic Pokémon cost nothing, and the Bench holds five. Only the Energy is one a turn: give it to the one that can attack soonest.",
 "<basic> or <basic> first","which pokemon first","which one do i play first")
also("kindling","Who should stand in front?","mine fell who do i send in now","my creature died who comes forward","who should i send in")
rep("tests/table/test_wikis.py",('''    said = get_wiki(game, get_loader()).hints
    assert len(entries.STEPS[game])''','''    signs = {s["sign"] for s in made["signs"]}  # "Put it on a [Pidgeotto]", which is in no deck and so in no wiki (2026-12-24)
    assert game == "clankers" or not {(a["q"], m) for a in made["asks"] for m in re.findall(r"(?<!\\[)\\[[^\\[\\]|]+\\](?!\\])", a["q"] + a["a"]) if m not in signs}
    said = get_wiki(game, get_loader()).hints
    assert len(entries.STEPS[game])'''))
