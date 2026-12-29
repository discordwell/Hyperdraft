"""The decks: forty cards each. ``line`` is for whoever plays it, ``across`` for whoever plays against it."""
from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Deck:
    id: str
    name: str
    line: str
    across: str
    art: str
    lights: tuple[str, str]
    counts: dict[str, int]

    @property
    def cards(self) -> list[str]:
        return [card for card, n in self.counts.items() for _ in range(n)]


def _deck(id: str, name: str, line: str, across: str, art: str, lights: tuple[str, str], **counts: int) -> Deck:
    assert sum(counts.values()) == 40, (id, sum(counts.values()))
    return Deck(id, name, line, across, art, lights, counts)


DECKS = {d.id: d for d in (
    _deck("storm", "Storm in a Jar", "Draw many cards and feed several in a turn. Sizzle soon becomes a wyrm that can beat almost anything.",
          "They draw many cards and feed several in a turn. Sizzle soon becomes a wyrm that can beat almost anything.",
          "card/beyond/ravnica/niv_mizzet_parun_ex.png", ("ember", "rain"),
          sizzle=4, bookdrop=3, windup=3, sparkwright=1, indexowl=2,
          bellows=3, deepbreath=4, firecracker=2, undertow=2, slipaway=1, lullaby=2, prism=2, pourover=1, temper=2, pack=2,
          stormglass=4, workshop=2),
    _deck("orchard", "The Old Orchard", "Your bench gains light without being fed. Large trees grow there, which heal and are hard to bring down.",
          "Their bench gains light without being fed. Large trees grow there, which heal and are hard to bring down.",
          "card/beyond/ravnica/trostani_selesnyas_voice_ex.png", ("leaf", "sun"),
          twiglet=4, quillkit=4, lamplighter=4, petal=1, acornguard=3,
          secondhelping=3, harvest=2, mending=2, dew=2, relight=2, spring=1, archive=1, reliefguard=2, holdfast=3, lure=1,
          blossomstone=4, stairtree=1),
    _deck("fen", "The Fen King's Court", "When a creature falls, feed its ghost to the next. The Fen King is fed all ghosts at once and hits harder for each.",
          "When a creature falls, they feed its ghost to the next. The Fen King is fed all ghosts at once and hits harder for each.",
          "card/beyond/ravnica/jarad_golgari_lich_lord_ex.png", ("leaf", "moon"),
          mossling=4, eightlet=3, munch=3, alleyreaper=2, greenwolf=2,
          callback=2, wake=3, bargain=2, spring=2, secondhelping=3, harvest=2, snuff=1, lullaby=1, homesick=1, lure=2,
          rotstone=4, tangle=3),
    _deck("thieves", "Thieves by Moonlight", "Steal the lights from their creatures and feed their ghosts to yours. Yours grow, and theirs stay small.",
          "They steal the lights from your creatures and feed your ghosts to theirs. Theirs grow, and yours stay small.",
          "card/beyond/ravnica/lazav_dimir_mastermind_ex.png", ("rain", "moon"),
          flitter=4, snitch=4, capelet=3, indexowl=1, candle_eater=2,
          undertow=2, lure=2, homesick=2, lullaby=1, firecracker=3, fingers=3, wake=2, callback=2, bargain=1, prismweasel=1, pourover=1,
          nightstone=4, moonhouse=2),
    _deck("tent", "The Red Tent", "Attack every turn with small creatures. Their attacks are free, and your other cards make them stronger.",
          "They attack every turn with small creatures. Those attacks are free, and their other cards make them stronger.",
          "card/beyond/ravnica/rakdomore.png", ("ember", "moon"),
          rattle=4, cackle=4, sip=4, alleyreaper=2,
          firecracker=3, temper=3, pack=3, bargain=2, lure=2, snuff=1, homesick=1, wake=2, callback=1, spring=2,
          showstone=4, redtent=2),
    _deck("dawn", "First Light", "Keep changing who stands in front. Many of your creatures do damage or heal when they come there.",
          "They keep changing who stands in front. Many of their creatures do damage or heal when they come there.",
          "card/beyond/ravnica/aurelia_the_warleader_ex.png", ("ember", "sun"),
          downy=4, emberchick=4, lamplighter=1, gryphon=3, musketeer=2, halberds=2, doorstone=1,
          reliefguard=4, holdfast=3, mending=2, archive=3, relight=2, temper=2, firecracker=2,
          dawnglass=4, sunfort=1),
)}
