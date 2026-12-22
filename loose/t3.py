exec(open('/tmp/door2.py').read().split("sub('src/engine/priority.py'")[0])
sub('tests/table/test_mtg.py',[('''    assert (you["mana"]["total"], you["pool"]) == (0, {})
''','''    assert (you["mana"]["total"], you["pool"]) == (3, {})   # a spell of mana value 9 has untapped the Spider Manifestation
''')])
