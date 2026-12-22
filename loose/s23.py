exec(open('~/lab/printed-1/sc.py').read())
S=lambda n:L(n,"Swamp")
scene("Renew dies in play", {"hand":["Bitter Triumph"],"board":S(5)+["Llanowar Elves","Qarsi Revenant"],"life":20},{"board":["Llanowar Elves"]},["Cast Bitter Triumph on your Qarsi","Renew","Choose your Llan"])
