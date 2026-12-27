"""tests.table.test_arrivals' hands with libraries that hold lands, creatures and spells in turn."""
from tests.table import test_arrivals as T
from tests.draft.scene import Scene
from tests.table.mtg_table import table
from src.engine import draft_core as D
from src.table.match import Match
MIX = ["Grave Titan", "Swamp", "Lightning Bolt", "Forest", "Doom Blade", "Island", "Attended Knight", "Plains"] * 3
def drafting(name):
    class Laid(T.drafted.DraftTable):
        def deal(self, setup):
            s = Scene(hand=[name], mine=["Angel of Invention"], theirs=["Attended Knight"], grave=["Grave Titan", "Attended Knight", "Doom Blade", "Lightning Bolt"], library=MIX,
                      colours="".join(sorted(D.card_named(name).colors)) or "W", lands=12)
            return T.Dealt(T.DraftGame(s.g, (0,)), T.drafted.SEATS, {(them := T.drafted.SEATS[1]): self.bot(them, setup.decks[1], "regular", 1)})
    return Match("laid", T.Setup("draft", tuple(sorted(T.drafted.DECKS)[:2]), 0, "regular", 1), Laid())
