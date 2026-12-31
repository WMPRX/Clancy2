#!/bin/bash
# geniş plan katmanları; var olan dosyayı atlar
cd "$(dirname "$0")"; PY=${PY:-python}; g() { grep "##\|Error\|line [0-9]"; }
for s in s1 s4 s6; do $PY plaka.py $s 1 40 yakin,uzak,agac,ayna,hacim 2>&1 | g; done
for s in s5 s2 s3; do $PY plaka.py $s 1 32 uzak,agac,ayna,hacim 2>&1 | g; done
echo "## A BITTI"
