cd ~/lab/cats-balance; g++ -O3 -march=native -o facts facts.cpp; nice -n 8 ./facts spec=$1 n=$2 its=${4:-2600} th=3 seed=77 > $3; grep -c ^G $3
