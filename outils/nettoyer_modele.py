"""Prépare un modèle de chaussure pour le site.

Usage :
  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
      -P outils/nettoyer_modele.py -- entree.glb sortie.glb [--pointe -Y] [--tris 50000] [--texture 2048]

Le modèle est centré, posé au sol (y = 0 en glTF), sa pointe tournée vers +X,
ramené à une longueur de 1, allégé sous --tris triangles et sa texture limitée à --texture px.
--pointe donne l'axe Blender vers lequel pointe la chaussure dans le fichier d'origine (+X, -X, +Y, -Y).
Ensuite : npx gltfpack -i sortie.glb -o final.glb -cc  (compression meshopt, lue par le site).
"""
import bpy, sys, math
from mathutils import Vector, Matrix

args = sys.argv[sys.argv.index("--") + 1:]
entree, sortie = args[0], args[1]
def opt(nom, defaut):
    return args[args.index(nom) + 1] if nom in args else defaut
pointe = opt("--pointe", "+X")
max_tris = int(opt("--tris", 50000))
max_tex = int(opt("--texture", 2048))

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=entree)
maillages = [o for o in bpy.context.scene.objects if o.type == "MESH"]

# Tout ramener dans un seul objet, transformations appliquées
bpy.ops.object.select_all(action="DESELECT")
for o in maillages: o.select_set(True)
bpy.context.view_layer.objects.active = maillages[0]
if len(maillages) > 1: bpy.ops.object.join()
obj = bpy.context.view_layer.objects.active
obj.parent = None
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

# Pointe vers +X (en Blender, +X reste +X en glTF)
angle = {"+X": 0, "+Y": -math.pi / 2, "-X": math.pi, "-Y": math.pi / 2}[pointe]
obj.data.transform(Matrix.Rotation(angle, 4, "Z"))

# Longueur 1, centré en X/Y, posé au sol
pts = [Vector(v.co) for v in obj.data.vertices]
mn = Vector([min(p[i] for p in pts) for i in range(3)])
mx = Vector([max(p[i] for p in pts) for i in range(3)])
k = 1 / max(mx.x - mn.x, 1e-6)
centre = Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z))
obj.data.transform(Matrix.Scale(k, 4) @ Matrix.Translation(-centre))

# Allègement
tris = sum(len(p.vertices) - 2 for p in obj.data.polygons)
if tris > max_tris:
    m = obj.modifiers.new("allege", "DECIMATE"); m.ratio = max_tris / tris
    bpy.ops.object.modifier_apply(modifier=m.name)

# Textures plafonnées
for im in bpy.data.images:
    if max(im.size) > max_tex:
        f = max_tex / max(im.size); im.scale(int(im.size[0] * f), int(im.size[1] * f))

tris = sum(len(p.vertices) - 2 for p in obj.data.polygons)
print("NETTOYE", "tris", tris, "textures", [tuple(im.size) for im in bpy.data.images])
bpy.ops.export_scene.gltf(filepath=sortie, export_format="GLB", use_selection=False)
