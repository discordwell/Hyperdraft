import runpy
V=runpy.run_path("~/lab/clean-magic-read/two.py"); C=V["C"]+V["NOT"]; B=V["B"]
W="src/ai/mtg/worth.py"
FAULTS=[f for f in V["FAULTS"] if "Hired Claw" in f[0]]+[
 ("target: Spell Snare 2 or more","src/cards/mtg/blue.py","target_spell(mana_value_min=2, mana_value_max=2)","target_spell(mana_value_min=2)",C),
 ("N glad of its own losses",W,"total += standing[seat] - standing[foe]","total += -standing[seat] - standing[foe]",B),
 ("N life is worth nothing",W,"    return LIFE_SCALE * (1.0 - math.exp(-life / LIFE_DECAY)) + LIFE_LINEAR * life","    return 0.0 * life",B),
 ("N life is worth nothing above nought",W,"    life = max(life, -20)  ","    life = 20 if life > 0 else max(life, -20)  ",B),
]
