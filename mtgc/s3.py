exec(open('/tmp/mtgc/see.py').read())
lands=["Hallowed Fountain","Steam Vents","Hallowed Fountain","Steam Vents","Riverpyre Verge"]
B2={"board":["Mountain"]*3,"hand":["Lightning Strike","Mountain","Mountain"],"library":["Lightning Strike","Mountain"]*8}
see({"life":3,"board":lands,"hand":["Quantum Riddler","No More Lies","No More Lies"]},B2,(1,2,3,4,5))
