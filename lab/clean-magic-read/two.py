import runpy, os
V=runpy.run_path(os.path.dirname(__file__)+"/one.py" if "__file__" in globals() else "~/lab/clean-magic-read/one.py")
F0=V["FAULTS"]; B,DR,DT,C,T,W,DC,F=(V[k] for k in ("B","DR","DT","C","T","W","DC","F"))
again=("second door","all targets gone","Cub adds","end step","what a spell is aimed","stays tapped","who begins","cost:","condition:","target:")
where={"end step":T,"what a spell":DT,"stays tapped":DT,"who begins":W}
NOT=" --deselect tests/table/test_mtg_cards.py::test_a_card_does_what_it_prints --deselect tests/draft/test_cards.py::test_a_card_does_what_it_prints"
FAULTS=[(n,p,a,b,next((v for k,v in where.items() if k in n),t)+NOT) for n,p,a,b,t in F0 if any(k in n for k in again)]
bot="src/ai/mtg/bot.py"
FAULTS+=[
 ("N its own losses do not count (Sear)","src/ai/mtg/worth.py","total += standing[seat] - standing[foe]","total += -standing[foe]",B),
 ("N counters anything",bot,"        margin = ANSWER_FOR","        margin = -9.0",B),
 ("N 2 life for any land",bot,'return {"yes": 1.0, "pay": 1.0, "no": 0.0','return {"yes": 1.0, "pay": 99.0, "no": 0.0',B),
 ("22 packs new after a deploy","src/ai/draft/run.py","        if run.packs is None and run.pools is None:","        if run.pools is None:",DR),
 ("22 the record names what went face down","src/ai/mtg/words.py","return not obj.state.face_down or (","return True or (",T),
 ("23 an ability does not say whom","src/ai/draft/words.py",'return f" → {listed(aims)}" if aims else','return "" if aims else',DT),
 ("22 a land sweeps past","src/cards/mtg/black.py","if obj.zone == ZoneType.BATTLEFIELD and is_creature(obj, state):","if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.card_def.characteristics.types:",C+NOT),
 ("24 Cub's mana is not counted","src/engine/mana.py","            for symbol in _ADDED_FOR_CREATURES_RE.findall(obj.card_def.text or ''):","            for symbol in []:",C+NOT),
]
