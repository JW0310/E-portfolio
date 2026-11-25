# Rendu d'aperçu (EEVEE) depuis des caméras données en repère site (cm).
import bpy, sys, math
from mathutils import Vector
args = sys.argv[sys.argv.index('--') + 1:]
out = args[0]
cams = [list(map(float, a.split(','))) for a in args[1:]]  # px,py,pz,tx,ty,tz,fov
def P(x, y, z): return Vector((x / 100, -z / 100, y / 100))
sc = bpy.context.scene
try:
    sc.render.engine = 'BLENDER_EEVEE'
except TypeError as e:
    print(e)
sc.render.resolution_x, sc.render.resolution_y = 960, 600
sc.view_settings.view_transform = 'AgX'
for i, c in enumerate(cams):
    cd = bpy.data.cameras.new('c')
    cd.angle_y = math.radians(c[6]) if len(c) > 6 else math.radians(34)
    cd.sensor_fit = 'VERTICAL'
    cam = bpy.data.objects.new('cam', cd)
    sc.collection.objects.link(cam)
    cam.location = P(*c[:3])
    d = P(*c[3:6]) - cam.location
    cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    sc.camera = cam
    sc.render.filepath = f'{out}_{i}.png'
    bpy.ops.render.render(write_still=True)
    print('@@', sc.render.filepath)
