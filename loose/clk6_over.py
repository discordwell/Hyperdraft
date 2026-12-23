p='layout.ts'; s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
sub("""function stand(hall: Hall, x: number, y: number, h: number, cell: number): Spot {""","""function stand(hall: Hall, x: number, y: number, h: number, cell: number, wide = cell * (hall.phone ? 1.2 : 1.3)): Spot {""")
sub("""cell / (2 * r) - 1.13)), wide: cell * (hall.phone ? 1.2 : 1.3) };""","""cell / (2 * r) - 1.13)), wide };""")
sub("""  short?: { y: number; hi: number };
}
""","""  short?: { y: number; hi: number };
  /** They only wait there: shoulder before shoulder, so many of its cells wide a figure may be. */
  over?: number;
}
""")
sub("""...cells.map((c, j) => (c * (hall.phone ? 1.45 : 1.3)) / rows[j].k));""","""...cells.map((c, j) => (c * (f.over ?? (hall.phone ? 1.45 : 1.3))) / rows[j].k));""")
sub("""row.y, h * row.k, row.cell)));""","""row.y, h * row.k, row.cell, f.over && row.cell * f.over)));""")
sub("""top: hall.wall - 34, roof: hall.wall - 74, tall: 56 }
    : {""","""top: hall.wall - 34, roof: hall.wall - 74, tall: 74, over: 2.3 }
    : {""")
open(p,'w').write(s)
