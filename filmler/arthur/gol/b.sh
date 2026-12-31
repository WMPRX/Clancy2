#!/bin/bash
# karakter anahtar kareleri; var olan kareyi atlar
cd "$(dirname "$0")"; PY=${PY:-python}; g() { grep "##\|Error\|line [0-9]"; }
$PY kar.py s5 1 16 10 2>&1 | g; $PY kar.py s2 1 16 12 2>&1 | g; $PY kar.py s3 1 16 12 2>&1 | g
echo "## B BITTI"
