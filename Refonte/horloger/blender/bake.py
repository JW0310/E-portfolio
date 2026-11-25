# Calcul de l'éclairage de l'atelier (Cycles) dans une lightmap unique 4096²,
# panorama de reflets depuis l'établi, vue de la fenêtre, puis export glTF.
# Usage : Blender -b atelier.blend -P bake.py -- <dossier_sortie> <échantillons> <taille>
import bpy, os, sys, math, time
import numpy as np
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:]
OUT = os.path.abspath(args[0])
SAMPLES = int(args[1]) if len(args) > 1 else 256
SIZE = int(args[2]) if len(args) > 2 else 4096
os.makedirs(OUT, exist_ok=True)
sc = bpy.context.scene
def P(x, y, z): return Vector((x / 100, -z / 100, y / 100))
t0 = time.time()
def log(*a): print('@@', round(time.time() - t0), 's', *a, flush=True)

sc.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'METAL'
prefs.get_devices()
for d in prefs.devices: d.use = True
sc.cycles.device = 'GPU'

# --- 1. Deux groupes éclairés (enveloppe de la pièce, meubles) ; le reste = accessoires
SHELL = ('Sol', 'Plafond', 'MurFond', 'Boiserie', 'MurGauche', 'MurDroit', 'Cimaise', 'Plinthe', 'Dormant', 'Meneau', 'PetitBois', 'Appui')
FURN = ('vintage_wooden_drawer', 'Plateau', 'Tapis', 'Gradin', 'Tiroir_', 'Bouton_', 'vintage_cabinet', 'vintage_grandfather', 'Ecran_', 'Cadre')
static = [o for o in bpy.data.collections['STATIC'].all_objects if o.type == 'MESH']
for o in static:
    mw = o.matrix_world.copy()
    o.parent = None
    o.matrix_world = mw
    if o.data.users > 1:
        o.data = o.data.copy()
def group(prefixes):
    return [o for o in static if o.name.startswith(prefixes)]
shell, furn = group(SHELL), group(FURN)
props = [o for o in static if o not in shell and o not in furn]
# matières propres à l'enveloppe (une matière ne peut viser qu'une image de calcul)
dup = {}
for o in shell:
    for i, m in enumerate(o.data.materials):
        if m and m.name not in dup:
            dup[m.name] = m.copy()
            dup[m.name].name = m.name + '_env'
        if m:
            o.data.materials[i] = dup[m.name]
def join(objs, name):
    for x in bpy.data.objects: x.select_set(False)
    for x in objs: x.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    ob.name = name
    return ob
env_ob = join(shell, 'ATELIER_PIECE')
furn_ob = join(furn, 'ATELIER_MEUBLES')
log('pièce', len(env_ob.data.polygons), 'faces ; meubles', len(furn_ob.data.polygons), 'faces ; accessoires', len(props))

# --- 2. UV de lightmap
def lm_uv(ob):
    me = ob.data
    me.uv_layers[0].name = 'UVMap'
    lm = me.uv_layers.new(name='LM')
    me.uv_layers.active = lm
    me.uv_layers['UVMap'].active_render = True
    for pl in me.polygons: pl.select = True
    for x in bpy.data.objects: x.select_set(False)
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.mode_set(mode='EDIT')
    r = bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.001, area_weight=0.0, scale_to_bounds=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    log('uv', ob.name, r)
lm_uv(env_ob)
lm_uv(furn_ob)

# --- 3. Images cibles branchées (non connectées) dans chaque matière
images = {}
for ob, nm in ((env_ob, 'lm_piece'), (furn_ob, 'lm_meubles')):
    img = bpy.data.images.new(nm, SIZE, SIZE, float_buffer=True, alpha=True)
    img.colorspace_settings.name = 'Linear Rec.709'
    images[nm] = (img, ob)
    for m in ob.data.materials:
        if not m or not m.node_tree:
            continue
        n = m.node_tree.nodes.new('ShaderNodeTexImage')
        n.image = img
        uvn = m.node_tree.nodes.new('ShaderNodeUVMap')
        uvn.uv_map = 'LM'
        m.node_tree.links.new(uvn.outputs['UV'], n.inputs['Vector'])
        for x in m.node_tree.nodes: x.select = False
        n.select = True
        m.node_tree.nodes.active = n
room = env_ob

# --- 4. Lumières du calcul : sans la lampe d'établi (elle reste en temps réel)
for o in bpy.data.collections['DESK'].all_objects:
    o.hide_render = True
for c in ('GLASS', 'LIVE'):
    for o in bpy.data.collections[c].all_objects:
        o.hide_render = True
sc.cycles.samples = SAMPLES
sc.render.bake.margin = 6
sc.render.bake.use_pass_direct = True
sc.render.bake.use_pass_indirect = True
sc.render.bake.use_pass_color = False
for o in bpy.data.objects: o.select_set(False)
env_ob.select_set(True)
furn_ob.select_set(True)
bpy.context.view_layer.objects.active = env_ob
log('calcul des lightmaps', SIZE, 'px,', SAMPLES, 'échantillons…')
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=6, use_clear=True)
log('calcul terminé')

# --- 5. Débruitage léger et enregistrement (même échelle pour les deux images)
import json
meta = {}
arrays = {}
for nm, (img, ob) in images.items():
    px = np.empty(SIZE * SIZE * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    px = px.reshape(SIZE, SIZE, 4)
    rgb, a = px[..., :3], (px[..., 3:4] > 0).astype(np.float32)
    acc = np.zeros_like(rgb); w = np.zeros_like(a)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            k = 2.0 if dx == 0 and dy == 0 else 1.0
            acc += np.roll(np.roll(rgb * a, dy, 0), dx, 1) * k
            w += np.roll(np.roll(a, dy, 0), dx, 1) * k
    arrays[nm] = (np.where(w > 0, acc / np.maximum(w, 1e-6), rgb), a)
    log(nm, 'couverture UV', round(float((a > 0).mean()), 3))
allv = np.concatenate([r[a[..., 0] > 0].max(axis=-1) for r, a in arrays.values()])
p97 = float(np.percentile(allv, 99.6))
SCALE = 1.0 / max(p97, 1e-3)
log('irradiance p97 =', round(p97, 3))
for nm, (rgb, a) in arrays.items():
    out = np.concatenate([np.clip(rgb * SCALE, 0, 1), np.ones_like(a)], axis=-1).astype(np.float32)
    im8 = bpy.data.images.new(nm + '_srgb', SIZE, SIZE, alpha=False)
    im8.colorspace_settings.name = 'sRGB'
    im8.pixels.foreach_set(out.ravel())
    im8.filepath_raw = os.path.join(OUT, nm + '.png')
    im8.file_format = 'PNG'
    im8.save()
    meta[nm] = images[nm][1].name
meta['intensity'] = 1.0 / SCALE
open(os.path.join(OUT, 'lightmap.json'), 'w').write(json.dumps(meta))
log('lightmaps enregistrées')
img = None

# retirer les nœuds de calcul avant export
lm_imgs = [v[0] for v in images.values()]
for ob in (env_ob, furn_ob):
    for m in ob.data.materials:
        if not m or not m.node_tree: continue
        for n in [n for n in m.node_tree.nodes if (n.type == 'TEX_IMAGE' and n.image in lm_imgs) or n.type == 'UVMAP']:
            m.node_tree.nodes.remove(n)

# --- 6. Panorama de reflets depuis l'établi (avec la lampe), en HDR
for o in bpy.data.collections['DESK'].all_objects: o.hide_render = False
for c in ('GLASS', 'LIVE'):
    for o in bpy.data.collections[c].all_objects: o.hide_render = False
cd = bpy.data.cameras.new('pano')
cd.type = 'PANO'
cd.panorama_type = 'EQUIRECTANGULAR'
cam = bpy.data.objects.new('pano', cd)
sc.collection.objects.link(cam)
cam.location = P(0, 12, 0)
cam.rotation_euler = (math.radians(90), 0, 0)  # horizon, regarde vers -y Blender (= -z site)
sc.camera = cam
sc.render.resolution_x, sc.render.resolution_y = 1024, 512
sc.cycles.samples = 256
sc.cycles.use_denoising = True
sc.render.image_settings.file_format = 'HDR'
sc.view_settings.view_transform = 'Standard'
sc.render.filepath = os.path.join(OUT, 'reflets.hdr')
bpy.ops.render.render(write_still=True)
log('panorama de reflets')

# --- 7. Vue de la fenêtre (la nuit seule, perspective depuis la pièce)
for o in bpy.data.objects:
    if o.type in ('MESH', 'LIGHT'): o.hide_render = True
cd2 = bpy.data.cameras.new('dehors')
cd2.angle = math.radians(75)
cam2 = bpy.data.objects.new('dehors', cd2)
sc.collection.objects.link(cam2)
cam2.location = P(-165, 60, 100)
cam2.rotation_euler = (math.radians(92), 0, 0)
sc.camera = cam2
sc.render.resolution_x, sc.render.resolution_y = 1024, 1024
sc.render.image_settings.file_format = 'JPEG'
sc.view_settings.view_transform = 'AgX'
sc.render.filepath = os.path.join(OUT, 'dehors.jpg')
bpy.ops.render.render(write_still=True)
for o in bpy.data.objects:
    if o.type in ('MESH', 'LIGHT'): o.hide_render = False
log('vue fenêtre')

# --- 8. Export glTF (ATELIER + verres + objets remplacés dans le site)
for o in bpy.data.objects: o.select_set(False)
keep = [env_ob, furn_ob] + props + list(bpy.data.collections['GLASS'].all_objects) + list(bpy.data.collections['LIVE'].all_objects)
for o in keep: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'atelier.glb'), export_format='GLB', use_selection=True,
                          export_apply=True, export_texcoords=True, export_normals=True, export_materials='EXPORT',
                          export_image_format='JPEG', export_jpeg_quality=82, export_lights=False, export_cameras=False)
log('export glb ok')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'atelier_baked.blend'))
log('fin')
