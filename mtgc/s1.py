exec(open('/tmp/mtgc/see.py').read())
BURN={"board":["Mountain"]*4,"hand":["Lightning Strike"]*4,"library":["Lightning Strike"]*10+["Mountain"]*4}
lands=["Hallowed Fountain","Steam Vents","Hallowed Fountain","Steam Vents","Riverpyre Verge"]
see({"life":3,"board":lands,"hand":["Quantum Riddler","No More Lies","No More Lies"]},BURN,(1,2))
B2={"board":["Mountain"]*4,"hand":["Lightning Strike","Mountain"],"library":["Lightning Strike","Mountain"]*8}
see({"life":3,"board":lands,"hand":["Quantum Riddler","No More Lies","No More Lies"]},B2,(1,2,3,4))
