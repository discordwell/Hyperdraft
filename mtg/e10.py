import sys
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/cards/lost_caverns_ixalan.py',('''    """Whenever this land attacks, create a Map token."""
    def attack_effect''','''    """{1}{W}{U}: a 2/3 white and blue Bird creature with flying until end of turn. Whenever it attacks, a Map token."""
    from src.cards.interceptor_helpers import make_animate_ability

    make_animate_ability(obj, "{1}{W}{U}", 2, 3, subtypes={'Bird'}, colors={Color.WHITE, Color.BLUE}, keywords=['flying'],
                         description="{1}{W}{U}: This land becomes a 2/3 Bird creature with flying until end of turn.")

    def attack_effect'''))
edit('tests/table/test_mtg.py',('''    assert match.board()["foe"]["life"] == 16 and len(names(match, "foe", "graveyard")) == 4
''','''    assert match.board()["foe"]["life"] == 16 and len(names(match, "foe", "graveyard")) == 4

    match = table({"board": ["Hallowed Fountain"] * 3 + ["Restless Anchorage"]}, {"board": ["Sentinel of the Nameless City"]})
    for start in ("Restless Anchorage", "Attack them with Restless Anchorage", "Declare the attack"):
        do(match, start)
    assert match.board()["foe"]["life"] == 18 and names(match, "you", "others") == ["Map Token"]
'''))
