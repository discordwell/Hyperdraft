import sys
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/table/game.py',('''    hand: GamePort  # the person's, where it differs (one attacker at a time, say); the same ``port`` otherwise
''','''    hand: GamePort  # the person's, where it differs (one attacker at a time, say); the same ``port`` otherwise
    asides: frozenset[str] = frozenset()  # kinds of move that are no play (a setting): an AI is not told of them
'''))
edit('src/table/guest.py',("{telling.listed(match.legal(self.seat))}","{telling.listed(m for m in match.legal(self.seat) if m.kind not in match.rules.asides)}"))
edit('src/table/games/mtg.py',('''    id, name, port, hand = "mtg", "Magic", _BotPort(), _PersonPort()
''','''    id, name, port, hand = "mtg", "Magic", _BotPort(), _PersonPort()
    asides = frozenset({"stop", "hold", "mana"})
'''))
