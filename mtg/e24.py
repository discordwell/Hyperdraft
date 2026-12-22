import sys,re
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/ai/mtg/bot.py',
('''    table = tuple((o, state.objects[o].state.tapped, tuple(sorted(state.objects[o].state.counters.items())))
                  for o in state.zones["battlefield"].objects)
    return (game.turn_manager.phase, state.turn_number, tuple(sorted(_hand(game, seat))), table,
''','''    table = sorted((obj.controller, obj.name, bool(obj.state.tapped), sorted(obj.state.counters.items()))
                   for obj in map(state.objects.get, state.zones["battlefield"].objects))
    return (game.turn_manager.phase, state.turn_number, sorted(state.objects[o].name for o in _hand(game, seat)), table,
'''))
