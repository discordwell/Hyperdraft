cd ~/lab/cats-balance; g++ -O3 -march=native -o swaps swaps.cpp; nice -n 5 ./swaps spec=${1:-spec16.txt} n=${2:-12000} k=4 its=700 th=4 seed=${3:-1} > ${4:-sw1}.out; wc -l ${4:-sw1}.out
