from real import *
J=["Island"]*4+["Mountain"]*3+["Plains"]*3
def fizz(card,label,want="Aang",foeb=("Hexing Squelcher",)):
    print("---",card)
    # they answer by bouncing/sacrificing: Three Steps cannot; use Boomerang Basics? instant: none. They Shock their own creature
    r=Laid(dict(hand=[card],board=J),dict(hand=["Shock"],board=["Burnout Bashtronaut","Mountain"]),wants=["Cast Shock on their Burn","Cast Shock on your Burn"],quiet=False)
    r.do(label); 
    for _ in range(3):
        if r.m.board()["ask"]["kind"]=="main": break
        r.do(r.labels()[0])
    r.show(False)
fizz("Lightning Helix","Cast Lightning Helix on their Burnout")
fizz("Jeskai Revelation","Cast Jeskai Revelation on their Burnout Bashtronaut and their Burnout")
