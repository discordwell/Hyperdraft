cd /tmp/finlook; g++ -O3 -march=native -ffast-math -o balloons_f balloons.cpp -lpthread; g++ -O3 -march=native -ffast-math -o street_f street.cpp -lpthread; mkdir -p out; rm -f out/meta.txt out/done
while read n fs px; do for f in ${fs//,/ }; do nice -n 4 ./balloons_f $n $f $px 9 out/${n}_$f.raw 8 >> out/meta.txt; done; done < $1
[ "$1" = j1.txt ] && nice -n 4 ./street_f 2160 1168 25 0.60 0.50 out/desk.raw 8 15 8.5 0
[ "$1" = j3.txt ] && nice -n 4 ./street_f 1014 2194 25 0.36 0.47 out/phone.raw 8 13 8.5 0
nice ./street_f 2160 1168 9 0.60 0.50 out/deskl.raw 8 15 8.5 1 .5; nice ./street_f 1014 2194 9 0.36 0.47 out/phonel.raw 8 13 8.5 1 1.34
touch out/done
