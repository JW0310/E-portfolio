# Réexport web de l'atelier calculé : on « aplatit » les teintes (Mix Multiply,
# Teinte/Saturation) dans les textures, car l'export glTF ne garde que les images.
# Usage : Blender -b ../assets-src/bake/atelier_baked.blend -P export.py -- <sortie.glb>
import bpy, os, sys, colorsys
import numpy as np
out = sys.argv[sys.argv.index('--') + 1]
done = {}

def img_of(sock):
    l = sock.links[0].from_node if sock.links else None
    return l if l and l.type == 'TEX_IMAGE' else None

def pixels(img):
    a = np.empty(img.size[0] * img.size[1] * 4, dtype=np.float32)
    img.pixels.foreach_get(a)
    return a.reshape(-1, 4)

def rgb_to_hsv(c):
    r, g, b = c[:, 0], c[:, 1], c[:, 2]
    mx = c[:, :3].max(1); mn = c[:, :3].min(1); d = mx - mn
    h = np.zeros_like(mx)
    m = d > 1e-6
    rr = m & (mx == r); gg = m & (mx == g) & ~rr; bb = m & ~rr & ~gg
    h[rr] = ((g - b)[rr] / d[rr]) % 6
    h[gg] = (b - r)[gg] / d[gg] + 2
    h[bb] = (r - g)[bb] / d[bb] + 4
    h /= 6
    s = np.where(mx > 1e-6, d / np.maximum(mx, 1e-6), 0)
    return h, s, mx

def hsv_to_rgb(h, s, v):
    i = np.floor(h * 6).astype(int) % 6
    f = h * 6 - np.floor(h * 6)
    p, q, t = v * (1 - s), v * (1 - f * s), v * (1 - (1 - f) * s)
    out = np.zeros((len(h), 3), dtype=np.float32)
    for k, (a, b, c) in enumerate([(v, t, p), (q, v, p), (p, v, t), (p, q, v), (t, p, v), (v, p, q)]):
        sel = i == k
        out[sel, 0], out[sel, 1], out[sel, 2] = a[sel], b[sel], c[sel]
    return out

for m in bpy.data.materials:
    if not m.node_tree:
        continue
    nt = m.node_tree
    bsdf = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if not bsdf or not bsdf.inputs['Base Color'].links:
        continue
    node = bsdf.inputs['Base Color'].links[0].from_node
    if node.type not in ('MIX', 'HUE_SAT'):
        continue
    if node.type == 'MIX':
        if next(i for i in node.inputs if i.identifier == 'B_Color').links:
            continue  # mélange d'origine du modèle (ex. occlusion) : on n'y touche pas
        src = img_of(next(i for i in node.inputs if i.identifier == 'A_Color'))
        tint = np.array(next(i for i in node.inputs if i.identifier == 'B_Color').default_value[:3], dtype=np.float32)
    else:
        src = img_of(node.inputs['Color'])
    if not src:
        continue
    key = (src.image.name, node.type, m.name)
    px = pixels(src.image).copy()  # valeurs linéaires (espace de rendu)
    if node.type == 'MIX':
        px[:, :3] *= tint
    else:
        dh = node.inputs['Hue'].default_value - 0.5
        sat = node.inputs['Saturation'].default_value
        val = node.inputs['Value'].default_value
        h, s, v = rgb_to_hsv(px)
        px[:, :3] = hsv_to_rgb((h + dh) % 1.0, np.clip(s * sat, 0, 1), v * val)
    new = bpy.data.images.new(src.image.name + '_teinte', src.image.size[0], src.image.size[1], alpha=False)
    new.colorspace_settings.name = 'sRGB'
    new.pixels.foreach_set(px.ravel())
    new.filepath_raw = os.path.join(bpy.app.tempdir, new.name + '.png')
    new.file_format = 'PNG'
    new.save()
    tn = nt.nodes.new('ShaderNodeTexImage')
    tn.image = new
    if src.inputs['Vector'].links:
        nt.links.new(src.inputs['Vector'].links[0].from_socket, tn.inputs['Vector'])
    nt.links.new(tn.outputs['Color'], bsdf.inputs['Base Color'])
    print('@@ teinte intégrée :', m.name)

keep = [o for o in bpy.data.objects if o.type == 'MESH' and not o.hide_render and o.visible_get() or o.name.startswith(('ATELIER', 'ECRAN', 'TIRAGE', 'CARTON', 'Vitre'))]
for o in bpy.data.objects: o.select_set(False)
sel = [o for o in bpy.data.objects if o.type == 'MESH' and (o.name.startswith(('ATELIER', 'ECRAN', 'TIRAGE', 'CARTON', 'Vitre')) or o.users_collection and o.users_collection[0].name == 'STATIC')]
for o in sel: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=True, export_texcoords=True,
                          export_normals=True, export_materials='EXPORT', export_image_format='JPEG', export_jpeg_quality=82,
                          export_lights=False, export_cameras=False)
print('@@ export', out, len(sel), 'objets')
