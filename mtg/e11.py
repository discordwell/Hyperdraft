import sys
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/engine/mana.py',('''        ordered = sorted((s for s in sources if id(s) in ways), key=lambda s: (
            not s.is_land,
            any(option is not None and len(option) > 1 for _, option in ways[id(s)]),
            len(''','''        wanted = self._wanted_after(player_id, sources, for_card)
        ordered = sorted((s for s in sources if id(s) in ways), key=lambda s: (
            not s.is_land,
            any(option is not None and len(option) > 1 for _, option in ways[id(s)]),
            wanted[id(s)],
            len('''),
('''        floating mana, lands, then other permanents; among each, sources of
        one unit before sources of several, and one colour before several.
''','''        floating mana, lands, then other permanents; among each, sources of
        one unit before sources of several, then those the rest of the hand
        wants least (``_wanted_after``), and one colour before several.
'''),
('''    @staticmethod
    def _units_made(source: LandManaSource,''','''    def _wanted_after(self, player_id: str, sources: list['LandManaSource'], for_card: Any) -> dict[int, float]:
        """How much the player's other cards in hand want each source left untapped: for each colour it makes, the
        symbols of that colour they ask for, over the untapped sources that make it."""
        asked: Counter = Counter()
        hand = self.state.zones.get(f"hand_{player_id}")
        for oid in hand.objects if hand else []:
            card = self.state.objects.get(oid)
            if card is None or card is for_card or not card.characteristics.mana_cost:
                continue
            cost = ManaCost.parse(card.characteristics.mana_cost)
            asked.update({ManaType.WHITE: cost.white, ManaType.BLUE: cost.blue, ManaType.BLACK: cost.black,
                          ManaType.RED: cost.red, ManaType.GREEN: cost.green})
        makes = {id(s): {unit for ability in s.abilities for unit in ability.colours} for s in sources}
        makers = Counter(colour for colours in makes.values() for colour in colours)
        return {s: sum(asked[c] / makers[c] for c in colours) for s, colours in makes.items()}

    @staticmethod
    def _units_made(source: LandManaSource,'''))
