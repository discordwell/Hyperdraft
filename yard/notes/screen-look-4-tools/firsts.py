# Look 4: every Act 1 case's first turn at one size, from the page's { firstTurn } fixture: a still, the words, the
# geometry and crossing checks, the line's speaker and the face its bubble carries (a painted bust, or a drawn one),
# and what the stage's probe draws (who, pose, where, value, rim, clip). Usage: python3 firsts.py <w> <h> <tag>
import json, sys, time
from dr3 import *

CASES = ["somebodys_been_in_her_room", "night_court", "fulton_street_at_dawn", "the_jungle_under_the_viaduct", "wine_cellar",
         "closing_time_at_the_anchor", "ashworth_study", "chalk_on_the_water_tower", "the_gray_homburg", "a_clean_pair_of_hands",
         "ninth_street_shakedown", "smoke_over_tar_street", "sorkin_writes_everything_down", "shell_game_act1",
         "rats_in_the_coal_cellar_act1", "a_truck_off_pier_nine_act1", "two_drunks_swinging_act1", "the_paddy_wagon_act1",
         "the_ragmans_cart_act1", "coffee_in_the_jungle_act1", "dips_on_the_trolley_act1", "big_sals_back_office",
         "twelve_dollars_and_a_watch", "the_school_on_cable_street", "the_ledger_cage", "sorkins_vault", "the_roofs"]
w, h, tag = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
only = sys.argv[4:] or CASES
out = open(f"{HERE}/out/{tag}.jsonl", "w")
cmd("open", w=w, h=h)
cmd("click", x=5, y=5)
for c in only:
    ev(f"(async()=>{{window.__yard.setSpeed('fast'); await window.__yard.load({{firstTurn:{json.dumps(c)}}}); await window.__yard.settle(); return 1}})()")
    cmd("wait", ms=1900)
    idle()
    inject()
    name = f"{tag}-{c[:22]}"
    still(name)
    words = ev("window.__w3.count()")
    g = ev("window.__g3.check()")
    g4 = ev("window.__g4.check()")
    line = ev("""(()=>{const l=document.querySelector('[data-line]');if(!l||!l.checkVisibility())return null;const im=l.querySelector('img');const face=l.querySelector('[data-face],img,svg');return {speaker:l.dataset.speaker,label:l.getAttribute('aria-label'),img:im?im.getAttribute('src'):null,face:face?face.outerHTML.slice(0,160):null,tail:l.dataset.tailTo??null}})()""")
    o = obs(); st = o["screen"]["stage"]
    probe = ev("window.__yardStage ? window.__yardStage.probe().figures.map(f=>({who:f.who,kind:f.kind,id:f.id,pose:f.pose,x:Math.round(f.x),y:Math.round(f.y),value:f.value,rim:f.rim,clip:f.clip??null,face:f.face??null})) : null")
    rec = dict(still=name, case=c, words=words["atRest"], screenWords=words["screen"], cards=words["n"].get("cards"), geo=g["problems"], cross=g4["problems"], line=line, people=st.get("people"), waiting=st.get("waiting"), augie=st.get("augie"), place=st.get("place"), probe=probe)
    out.write(json.dumps(rec) + "\n"); out.flush()
    print(f"{name}: words {words['atRest']} line {line and line['speaker']} face {(line or {}).get('img')} GEO {g['problems'][:3]} CROSS {g4['problems'][:3]}", flush=True)
print("errors", cmd("errors", clear=True)["errors"][:5])
