from real import *
r=Real(["Mountain","Mountain","Mountain","Mountain","Shock","Lightning Strike","Hired Claw","Burnout Bashtronaut","Burst Lightning"],[], fill="Mountain")
r.show()
r.to(1); r.show()
r.do("Play Mountain"); r.show()
r.do("Cast Hired Claw",look=True)
r.do("End turn",look=True)
