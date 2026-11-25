#!/bin/zsh
# Compresse l'atelier calculé pour le web et le copie dans public/atelier/.
set -e
cd "$(dirname "$0")/.."
SRC=assets-src/bake
DST=public/atelier
mkdir -p $DST
/Applications/Blender.app/Contents/MacOS/Blender -b $SRC/atelier_baked.blend --python-exit-code 1 -P blender/export.py -- $SRC/atelier.glb
npx gltf-transform optimize $SRC/atelier.glb $DST/atelier.glb --compress meshopt --texture-compress webp --texture-size 1024 --simplify-error 0.0004 --join false --flatten false --palette false
for n in lm_piece lm_meubles; do sips -s format jpeg -s formatOptions 90 $SRC/$n.png --out $DST/$n.jpg >/dev/null; done
cp $SRC/reflets.hdr $SRC/dehors.jpg $SRC/lightmap.json $DST/
ls -la $DST
