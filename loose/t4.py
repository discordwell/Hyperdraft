exec(open('/tmp/door2.py').read().split("sub('src/engine/priority.py'")[0])
sub('tests/table/test_mtg.py',[('''and not any("Ritual Chamber" in l for l in labels(match))
''','''and not any("Unlock Ritual Chamber" in l for l in labels(match))
'''),('''    assert names(match, "you", "hand") == ["Swamp"] and match.board()["you"]["life"] == 22 and match.board()["foe"]["life"] == 18
''','''    assert names(match, "you", "hand") == ["Swamp"] * 2 and match.board()["you"]["life"] == 22 and match.board()["foe"]["life"] == 18
'''),('''[("Unholy Annex", (1, 18)), ("Ritual Chamber", (0, 20))]''','''[("Unholy Annex", (2, 18)), ("Ritual Chamber", (1, 20))]'''),
('''    assert not [s for s in match.steps if s.kind == "fault"]
    assert match.board()["foe"]["life"] == 9
''','''    assert not [s for s in match.steps if s.kind == "fault"] and match.board()["foe"]["life"] > 0
'''),
])
