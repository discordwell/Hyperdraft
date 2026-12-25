import sys; sys.path.insert(0,'/tmp/cleanold'); from plant import plant
R=['tests/test_magic_rules.py']
plant('counter: != ','src/engine/game.py','if getattr(item, "card_id", None) == spell_id:','if getattr(item, "card_id", None) != spell_id:',R)
plant('left as printed + nothing taken','src/engine/abilities.py',"""    if obj.card_def is not None and obj.card_def.characteristics is not None and not obj.state.face_down:
        obj.name, obj.characteristics = obj.card_def.name, copy.deepcopy(obj.card_def.characteristics)
    vars(obj.state).update(_ON_THE_TABLE)
    for name in _ON_THE_TABLE_ONLY:
        vars(obj.state).pop(name, None)""","    pass",R)
plant('move on','src/engine/abilities.py',"    obj.state.counters, obj.state.damage, obj.state.last_damage_source = {}, 0, None","    pass",R)
