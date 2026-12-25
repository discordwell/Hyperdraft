import sys; sys.path.insert(0,'/tmp/cleanold'); from plant import plant
R=['tests/test_magic_rules.py']
plant('counter raises','src/engine/game.py','stack_item = _stack_item_for(spell_id) if spell_id else None\n            if stack_item is None:','stack_item = 1/0\n            if stack_item is None:',R)
plant('counter: by source, any item','src/engine/game.py','''                if getattr(item, "card_id", None) == spell_id:
                    return item
            for item in items:
                if isinstance(item, StackItem) and item.source_id == spell_id:''','''                if item.source_id == spell_id:
                    return item
            for item in items:
                if isinstance(item, StackItem) and item.source_id == spell_id:''',R)
