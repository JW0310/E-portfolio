# Rendu Cycles (GPU Metal) depuis des caméras en repère site (cm) : juger l'éclairage réel.
import bpy, sys, math
from mathutils import Vector
args = sys.argv[sys.argv.index('--') + 1:]
out, samples = args[0], int(args[1])
cams = [list(map(float, a.split(','))) for a in args[2:]]
def P(x, y, z): return Vector((x / 100, -z / 100, y / 100))
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'METAL'
prefs.get_devices()
for d in prefs.devices: d.use = True
sc.cycles.device = 'GPU'
sc.cycles.samples = samples
sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = 960, 600
sc.view_settings.view_transform = 'AgX'
for i, c in enumerate(cams):
    cd = bpy.data.cameras.new('c'); cd.sensor_fit = 'VERTICAL'; cd.angle_y = math.radians(c[6])
    cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam)
    cam.location = P(*c[:3]); d = P(*c[3:6]) - cam.location
    cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    sc.camera = cam
    sc.render.filepath = f'{out}_{i}.png'
    bpy.ops.render.render(write_still=True)
    print('@@', sc.render.filepath)
