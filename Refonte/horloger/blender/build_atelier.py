# Monte l'atelier dans Blender à partir des assets Poly Haven (CC0).
# Repère : on raisonne en centimètres « repère du site » (x droite, y haut, z vers la caméra,
# dessus du tapis à y = 0, montre à l'origine), converti en mètres Blender (z haut).
# Usage : Blender -b --factory-startup -P build_atelier.py -- <sortie.blend>
import bpy, bmesh, math, os, sys, mathutils
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
PH = os.path.join(HERE, '..', 'assets-src', 'polyhaven')
OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else os.path.join(HERE, 'atelier.blend')

FLOOR = -113.4  # sol (cm, repère site)
CEIL = FLOOR + 290
BACK = -80  # mur du fond (z)
LEFT, RIGHT = -250, 250


def P(x, y, z):
    """cm repère site → m Blender."""
    return Vector((x / 100, -z / 100, y / 100))


def S(cm):
    return cm / 100


scene = bpy.context.scene
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
coll_static = bpy.data.collections.new('STATIC')  # sera fusionné et éclairé (lightmap)
coll_glass = bpy.data.collections.new('GLASS')  # verres : pas de lightmap
coll_live = bpy.data.collections.new('LIVE')  # objets remplacés/animés dans le site
coll_light = bpy.data.collections.new('LIGHTS')
for c in (coll_static, coll_glass, coll_live, coll_light):
    scene.collection.children.link(c)


# ---------------------------------------------------------------------------
# Matières à partir des textures Poly Haven
# ---------------------------------------------------------------------------
def tex_path(name, kind):
    d = os.path.join(PH, 'textures', name)
    for f in os.listdir(d):
        if kind.lower() in f.lower():
            return os.path.join(d, f)
    return None


def pbr(name, tex, tint=None, rough_mul=1.0, scale=1.0):
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    def img(kind, colorspace):
        p = tex_path(tex, kind)
        if not p:
            return None
        n = nt.nodes.new('ShaderNodeTexImage')
        n.image = bpy.data.images.load(p, check_existing=True)
        n.image.colorspace_settings.name = colorspace
        return n
    d = img('diff', 'sRGB') or img('albedo', 'sRGB')
    if d:
        if tint:
            mix = nt.nodes.new('ShaderNodeMix')
            mix.data_type = 'RGBA'
            mix.blend_type = 'MULTIPLY'
            ia = next(i for i in mix.inputs if i.identifier == 'A_Color')
            ib = next(i for i in mix.inputs if i.identifier == 'B_Color')
            orr = next(o for o in mix.outputs if o.identifier == 'Result_Color')
            mix.inputs[0].default_value = 1.0
            ib.default_value = (*tint, 1)
            nt.links.new(d.outputs['Color'], ia)
            nt.links.new(orr, bsdf.inputs['Base Color'])
        else:
            nt.links.new(d.outputs['Color'], bsdf.inputs['Base Color'])
    r = img('rough', 'Non-Color')
    if r:
        if rough_mul != 1.0:
            mm = nt.nodes.new('ShaderNodeMath')
            mm.operation = 'MULTIPLY'
            mm.inputs[1].default_value = rough_mul
            nt.links.new(r.outputs['Color'], mm.inputs[0])
            nt.links.new(mm.outputs[0], bsdf.inputs['Roughness'])
        else:
            nt.links.new(r.outputs['Color'], bsdf.inputs['Roughness'])
    n = img('nor_gl', 'Non-Color')
    if n:
        nm = nt.nodes.new('ShaderNodeNormalMap')
        nt.links.new(n.outputs['Color'], nm.inputs['Color'])
        nt.links.new(nm.outputs['Normal'], bsdf.inputs['Normal'])
    return m


def flat(name, color, rough=0.5, metal=0.0, emission=None, strength=0):
    m = bpy.data.materials.new(name)
    bsdf = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    bsdf.inputs['Base Color'].default_value = (*color, 1)
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    if emission:
        bsdf.inputs['Emission Color'].default_value = (*emission, 1)
        bsdf.inputs['Emission Strength'].default_value = strength
    return m


M_FLOOR = pbr('Parquet', 'herringbone_parquet', tint=(0.62, 0.5, 0.42))
M_PANEL = pbr('Boiserie', 'dark_paneled_wood')
M_WALL = pbr('Platre', 'painted_plaster_wall', tint=(0.32, 0.42, 0.36))
M_CEIL = pbr('Plafond', 'painted_plaster_wall', tint=(0.25, 0.24, 0.22))
M_WALNUT = pbr('Noyer', 'american_walnut_veneer', tint=(0.42, 0.28, 0.19), rough_mul=0.7)
M_LEATHER = pbr('CuirTapis', 'brown_leather', tint=(0.16, 0.3, 0.2), rough_mul=1.1)
M_BRASS = flat('Laiton', (0.78, 0.6, 0.32), 0.3, 1.0)
M_FRAME = flat('Menuiserie', (0.05, 0.045, 0.04), 0.55)
M_BEIGE = flat('PlastiqueBeige', (0.5, 0.45, 0.36), 0.5)
M_BLACK = flat('Noir', (0.01, 0.01, 0.01), 0.5)


def recolor(m):
    """Lampe orange → émail vert sombre (on garde le grain de la texture)."""
    if not m or not m.node_tree:
        return
    nt = m.node_tree
    bsdf = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    lk = bsdf and bsdf.inputs['Base Color'].links
    if not lk:
        return
    src = lk[0].from_socket
    hs = nt.nodes.new('ShaderNodeHueSaturation')
    hs.inputs['Hue'].default_value = 0.79
    hs.inputs['Saturation'].default_value = 0.55
    hs.inputs['Value'].default_value = 0.42
    nt.links.new(src, hs.inputs['Color'])
    nt.links.new(hs.outputs['Color'], bsdf.inputs['Base Color'])


# ---------------------------------------------------------------------------
# Géométrie de base
# ---------------------------------------------------------------------------
def box_uv(ob, tile_m=1.0):
    """UV 0 par projection selon la normale dominante (texture en mètres réels)."""
    me = ob.data
    bm = bmesh.new()
    bm.from_mesh(me)
    uv = bm.loops.layers.uv.verify()
    mw = ob.matrix_world
    for f in bm.faces:
        n = (mw.to_3x3() @ f.normal)
        ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            w = mw @ l.vert.co
            if ax == 0:
                u, v = w.y, w.z
            elif ax == 1:
                u, v = w.x, w.z
            else:
                u, v = w.x, w.y
            l[uv].uv = (u / tile_m, v / tile_m)
    bm.to_mesh(me)
    bm.free()


def cube(name, c0, c1, mat, coll=coll_static, bevel=0.0, tile=1.0):
    """Boîte entre deux coins (cm, repère site)."""
    a, b = P(*c0), P(*c1)
    lo = Vector(map(min, a, b))
    hi = Vector(map(max, a, b))
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((lo[i] + (v.co[i] + 0.5) * (hi[i] - lo[i]) for i in range(3)))
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=S(bevel), segments=3, affect='EDGES', profile=0.5)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = bevel > 0
    box_uv(ob, tile)
    return ob


def import_gltf(name, coll=coll_static):
    path = os.path.join(PH, 'models', name, f'{name}_1k.gltf')
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    root = bpy.data.objects.new(name + '_root', None)
    scene.collection.objects.link(root)
    for o in new:
        for c in o.users_collection:
            c.objects.unlink(o)
        coll.objects.link(o)
        if o.parent is None:
            o.parent = root
    return root, new


def place(root, x, y, z, rot_deg=0.0, scale=1.0):
    root.location = P(x, y, z)
    root.rotation_euler = (0, 0, math.radians(rot_deg))
    root.scale = (scale,) * 3


# ---------------------------------------------------------------------------
# La pièce
# ---------------------------------------------------------------------------
WAIN = FLOOR + 100  # hauteur des boiseries
cube('Sol', (LEFT, FLOOR - 2, BACK), (RIGHT, FLOOR, 330), M_FLOOR, tile=2.0)
cube('Plafond', (LEFT, CEIL, BACK), (RIGHT, CEIL + 2, 330), M_CEIL, tile=2.0)
# mur du fond avec fenêtre (x -165, 120 × 150)
WX0, WX1, WY0, WY1 = -225, -105, FLOOR + 105, FLOOR + 255
for nm, c0, c1 in [
    ('MurFond_g', (LEFT, WAIN, BACK - 6), (WX0, CEIL, BACK)),
    ('MurFond_d', (WX1, WAIN, BACK - 6), (RIGHT, CEIL, BACK)),
    ('MurFond_h', (WX0, WY1, BACK - 6), (WX1, CEIL, BACK)),
    ('MurFond_b', (WX0, WAIN, BACK - 6), (WX1, WY0, BACK)),
]:
    cube(nm, c0, c1, M_WALL, tile=1.5)
cube('BoiserieFond', (LEFT, FLOOR, BACK - 6), (RIGHT, WAIN, BACK + 1.5), M_PANEL, tile=1.2)
cube('MurGauche', (LEFT - 6, WAIN, BACK), (LEFT, CEIL, 330), M_WALL, tile=1.5)
cube('BoiserieGauche', (LEFT - 6, FLOOR, BACK), (LEFT + 1.5, WAIN, 330), M_PANEL, tile=1.2)
cube('MurDroit', (RIGHT, WAIN, BACK), (RIGHT + 6, CEIL, 330), M_WALL, tile=1.5)
cube('BoiserieDroite', (RIGHT - 1.5, FLOOR, BACK), (RIGHT + 6, WAIN, 330), M_PANEL, tile=1.2)
# cimaise et plinthes
cube('Cimaise', (LEFT, WAIN, BACK + 1.5), (RIGHT, WAIN + 4, BACK + 4), M_WALNUT, bevel=0.6)
cube('PlintheFond', (LEFT, FLOOR, BACK + 1.5), (RIGHT, FLOOR + 12, BACK + 3), M_WALNUT, bevel=0.4)
# fenêtre : dormant, petits bois, appui
fz = BACK - 3
for nm, c0, c1 in [
    ('Dormant_h', (WX0 - 6, WY1, fz - 3), (WX1 + 6, WY1 + 7, fz + 4)),
    ('Dormant_b', (WX0 - 6, WY0 - 7, fz - 3), (WX1 + 6, WY0, fz + 4)),
    ('Dormant_g', (WX0 - 6, WY0, fz - 3), (WX0, WY1, fz + 4)),
    ('Dormant_d', (WX1, WY0, fz - 3), (WX1 + 6, WY1, fz + 4)),
    ('Meneau', (-167.5, WY0, fz - 2), (-162.5, WY1, fz + 2)),
    ('PetitBois1', (WX0, WY0 + 49, fz - 1.5), (WX1, WY0 + 52, fz + 1.5)),
    ('PetitBois2', (WX0, WY0 + 99, fz - 1.5), (WX1, WY0 + 102, fz + 1.5)),
]:
    cube(nm, c0, c1, M_FRAME, bevel=0.5)
cube('Appui', (WX0 - 14, WY0 - 9, fz - 2), (WX1 + 14, WY0 - 5, fz + 18), M_WALNUT, bevel=0.8)
M_GLASS = flat('Verre', (1, 1, 1), 0.02)
next(n for n in M_GLASS.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Transmission Weight'].default_value = 1.0
vitre = cube('Vitre', (WX0, WY0, fz - 0.3), (WX1, WY1, fz + 0.3), M_GLASS, coll=coll_glass)

# ---------------------------------------------------------------------------
# L'établi : grand meuble d'apothicaire + plateau noyer + gradin à petits tiroirs
# ---------------------------------------------------------------------------
r, _ = import_gltf('vintage_wooden_drawer_01')
place(r, 0, FLOOR, -20, 0)
cube('Plateau', (-90, -4.4, -72), (90, -0.4, 34), M_WALNUT, bevel=1.0, tile=1.5)
cube('Tapis', (-23, -0.4, -17), (23, 0, 17), M_LEATHER, bevel=0.15, tile=0.22)
# gradin arrière (mêmes coordonnées que les fils de données du site)
cube('Gradin', (-88, -0.4, -46), (88, 25, -22), M_WALNUT, bevel=0.8)
for rr in range(3):
    for c in range(10):
        x = -78 + c * 17.3
        y = 3.4 + rr * 9
        cube(f'Tiroir_{rr}_{c}', (x - 7.75, y - 3.8, -22.4), (x + 7.75, y + 3.8, -20.8), M_WALNUT, bevel=0.35)
        k = bpy.data.objects.new(f'Bouton_{rr}_{c}', bpy.data.meshes.new('b'))
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=S(0.8))
        bm.to_mesh(k.data)
        bm.free()
        k.location = P(x, y, -20.2)
        k.data.materials.append(M_BRASS)
        for p in k.data.polygons:
            p.use_smooth = True
        coll_static.objects.link(k)
cube('GradinDessus', (-89, 25, -47), (89, 27.4, -20), M_WALNUT, bevel=0.6)

# ---------------------------------------------------------------------------
# Meubles et objets
# ---------------------------------------------------------------------------
r, _ = import_gltf('vintage_cabinet_01')  # la vitrine (portes vitrées)
place(r, LEFT + 34, FLOOR, 40, 90)
r, _ = import_gltf('vintage_grandfather_clock_01')
place(r, 150, FLOOR, BACK + 22, 0)
r, _ = import_gltf('potted_plant_02')
place(r, -200, FLOOR, BACK + 40, 30, 0.9)
r, _ = import_gltf('mantel_clock_01')
place(r, 58, 27.4, -34, 0)
r, _ = import_gltf('vintage_microscope')
place(r, -56, -0.4, -8, 25)
r, _ = import_gltf('vintage_pocket_watch')
place(r, 34, -0.4 + 1.2, 12, -30)
r, _ = import_gltf('screwdrivers_02')
place(r, -36, -0.4 + 1.0, 10, 70)
lamp_root, lamp_objs = import_gltf('desk_lamp_arm_01')
place(lamp_root, 40, 8.6, -26, 205)
for o in lamp_objs:
    for ms in getattr(o.data, 'materials', []) or []:
        recolor(ms)
pend_root, _ = import_gltf('hanging_industrial_lamp')
place(pend_root, -8, CEIL, -8, 0, 0.8)
# hauteur du plateau du buffet-vitrine : point le plus haut de la caisse devant le haut vitré
bpy.context.view_layer.update()
body = next(o for o in bpy.data.objects if o.name.startswith('vintage_cabinet_01_body'))
mw = body.matrix_world
COUNTER = max(((mw @ v.co).z * 100 for v in body.data.vertices if -1.99 < (mw @ v.co).x < -1.82 and (mw @ v.co).z < 0.1), default=-25)
print('@@ comptoir y =', round(COUNTER, 1))

# Vitrine : écran ancien + tirage RX-8 (les dalles sont remplacées dans le site)
CT = COUNTER
cube('Ecran_corps', (-201, CT, 14), (-182, CT + 17, 36), M_BEIGE, bevel=1.6)
cube('Ecran_pied', (-198, CT - 0.5, 18), (-186, CT + 0.6, 32), M_BEIGE, bevel=0.3)
scr = cube('ECRAN', (-181.9, CT + 2.6, 16.6), (-181.7, CT + 13.8, 33.4), M_BLACK, coll=coll_live)
cube('Cadre', (-199, CT + 1, 66), (-197.6, CT + 20, 96), M_FRAME, bevel=0.4)
pr = cube('TIRAGE', (-197.5, CT + 3.2, 67.8), (-197.3, CT + 17.8, 94.2), flat('Tirage', (0.8, 0.8, 0.8), 0.6), coll=coll_live)
crd = cube('CARTON', (-185, CT, 76), (-184.8, CT + 4.5, 86), flat('Carton', (0.9, 0.86, 0.78), 0.8), coll=coll_live)
# le cadre est appuyé (léger recul)
for o in (bpy.data.objects['Cadre'], pr):
    o.rotation_euler = (0, 0, 0)


# ---------------------------------------------------------------------------
# Lumières du calcul (la lampe d'établi reste en temps réel dans le site)
# ---------------------------------------------------------------------------
def light(name, kind, loc, energy, color, size=0.1, rot=None):
    ld = bpy.data.lights.new(name, kind)
    ld.energy = energy
    ld.color = color
    if kind == 'AREA':
        ld.size = size
    else:
        ld.shadow_soft_size = size
    ob = bpy.data.objects.new(name, ld)
    ob.location = loc
    if rot:
        ob.rotation_euler = rot
    coll_light.objects.link(ob)
    ob.visible_camera = False
    return ob

light('Suspension', 'POINT', P(-8, CEIL - 100, -8), 90, (1.0, 0.74, 0.46), 0.06)
light('LuneFenetre', 'AREA', P(-165, FLOOR + 180, BACK - 10), 45, (0.5, 0.62, 1.0), 1.4, (math.radians(-70), 0, 0))
light('VitrineInt', 'AREA', P(-200, 60, 40), 35, (1.0, 0.8, 0.58), 0.6, (0, 0, 0))
light('Applique', 'POINT', P(150, FLOOR + 250, BACK + 30), 40, (1.0, 0.72, 0.46), 0.15)

# Monde : la vraie nuit (vue par la fenêtre)
world = bpy.data.worlds.new('Nuit')
scene.world = world
wn = world.node_tree
bg = next(n for n in wn.nodes if n.type == 'BACKGROUND')
env = wn.nodes.new('ShaderNodeTexEnvironment')
env.image = bpy.data.images.load(os.path.join(PH, 'hdri', 'cobblestone_street_night', 'cobblestone_street_night_2k.hdr'))
wn.links.new(env.outputs['Color'], bg.inputs['Color'])
bg.inputs['Strength'].default_value = 0.35
mp = wn.nodes.new('ShaderNodeMapping')
tc = wn.nodes.new('ShaderNodeTexCoord')
wn.links.new(tc.outputs['Generated'], mp.inputs['Vector'])
wn.links.new(mp.outputs['Vector'], env.inputs['Vector'])
mp.inputs['Rotation'].default_value[2] = math.radians(float(os.environ.get('HDRI_ROT', '240')))

bpy.context.view_layer.update()
# tête de la lampe d'établi : centre des sommets les plus hauts
import numpy as np
lo = next(o for o in lamp_objs if o.type == 'MESH')
co = np.array([tuple(lo.matrix_world @ v.co) for v in lo.data.vertices])
top = co[co[:, 2] > co[:, 2].max() - 0.12]
head = top.mean(axis=0)
HEAD = (head[0] * 100, head[2] * 100, -head[1] * 100)
print('@@ tete lampe (site cm) =', tuple(round(v, 1) for v in HEAD))
scene['lamp_head'] = HEAD
# spot de la lampe : sert aux aperçus et au panorama, PAS au calcul de lightmap
coll_desk = bpy.data.collections.new('DESK')
scene.collection.children.link(coll_desk)
sp = bpy.data.lights.new('LampeEtabli', 'SPOT')
sp.energy = 120
sp.color = (1.0, 0.86, 0.7)
sp.spot_size = math.radians(80)
sp.spot_blend = 0.6
sp.shadow_soft_size = 0.03
spo = bpy.data.objects.new('LampeEtabli', sp)
spo.location = P(HEAD[0], HEAD[1] - 3, HEAD[2])
spo.rotation_euler = (P(0, 0, 0) - spo.location).to_track_quat('-Z', 'Y').to_euler()
coll_desk.objects.link(spo)
bpy.ops.wm.save_as_mainfile(filepath=OUT)
print('@@ saved', OUT, len(bpy.data.objects), 'objets')
