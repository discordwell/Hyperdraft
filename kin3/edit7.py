def sub(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(p,a,s.count(a)); open(p,'w').write(s.replace(a,b))
p='tests/table/test_kindling.py'
sub(p,'''    st.sides[1].candles, st.sides[1].front.hurt, st.sides[1].bench[0].hurt = 2, 2, 2
    assert winning(st, 2000) is None, "they send the healthy one"
    st.sides[1].bench[1].hurt = 4
''','''    st.sides[0].front.rage, st.sides[1].candles = 1, 2  # the attack takes 3
    st.sides[1].front.hurt, st.sides[1].bench[0].hurt = 2, 1
    assert winning(st, 2000) is None, "they send the healthy one"
    st.sides[1].bench[1].hurt = 3
''')
sub(p,'''    st.sides[1].front.hurt, st.sides[1].bench[0].hurt, st.sides[1].candles = 0, 3, 2  # the bolt at the bench is the second candle
''','''    st.sides[1].bench[0].hurt, st.sides[1].candles = 3, 2  # the attack fells the one in front, and its bolt one of the bench
''')
