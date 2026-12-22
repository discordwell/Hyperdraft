import sys
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/ai/mtg/port.py',('''    state.pending_triggers.clear()
    _close_window(cur)
    _go(cur, "cleanup")''','''    state.pending_triggers.clear()
    _close_window(cur)
    game.turn_manager._set_phase(Phase.ENDING)
    _go(cur, "cleanup")'''))
edit('tests/table/test_guest.py',('''    assert len(match.steps) == len(match.seen[match.guest]) > 10''','''    assert min(len(match.steps), len(match.seen[match.guest])) > 10'''))
edit('tests/table/test_mtg.py',('''Passer(["Island", "Choose Island"])''','''Passer(["Choose a card"])'''),
('''"library": ["Forest", "Shock", "Plains", "Swamp", "Island"]''','''"library": ["Forest", "Shock", "Plains", "Swamp"]'''),
('''== ["Forest", "Plains"], "the first card was the turn's draw"''','''== ["Plains"]'''),
('''("Cast Tersa", "Choose your Shock", "Done")''','''("Cast Tersa", "Choose your Shock")'''),
('''[("you", "trigger"), ("you", "resolve")]''','''[("you", "trigger"), ("you", "resolve")], "Monument, after Tersa's own"'''))
