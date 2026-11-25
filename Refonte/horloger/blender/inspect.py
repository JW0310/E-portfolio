import bpy, os, glob, mathutils
root = os.path.abspath(os.path.join(os.path.dirname(bpy.data.filepath or __file__), '..', 'assets-src', 'polyhaven', 'models'))
for f in sorted(glob.glob(root + '/*/*.gltf')):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=f)
    objs = [o for o in bpy.data.objects if o not in before and o.type == 'MESH']
    mn = mathutils.Vector((1e9,)*3); mx = -mn
    tris = 0
    for o in objs:
        for c in o.bound_box:
            w = o.matrix_world @ mathutils.Vector(c)
            mn = mathutils.Vector(map(min, mn, w)); mx = mathutils.Vector(map(max, mx, w))
        tris += sum(len(p.vertices) - 2 for p in o.data.polygons)
    d = mx - mn
    print('@@', os.path.basename(f), 'size(m) x=%.2f y=%.2f z=%.2f' % tuple(d), 'min z=%.2f' % mn.z, 'tris', tris, 'objs', len(objs))
