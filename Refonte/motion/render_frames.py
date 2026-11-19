"""Resumable single-worker renderer; accepts explicit frames or an inclusive range."""
import bpy, argparse, sys, time, json
from pathlib import Path
p=argparse.ArgumentParser(); p.add_argument('--output',required=True); p.add_argument('--frames'); p.add_argument('--start',type=int); p.add_argument('--end',type=int); p.add_argument('--step',type=int,default=1); p.add_argument('--width',type=int); p.add_argument('--samples',type=int); p.add_argument('--force',action='store_true')
a=p.parse_args(sys.argv[sys.argv.index('--')+1:]); sc=bpy.context.scene
if a.width:
    sc.render.resolution_y=round(sc.render.resolution_y*a.width/sc.render.resolution_x); sc.render.resolution_x=a.width
if a.samples: sc.eevee.taa_render_samples=a.samples
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGB'; sc.render.image_settings.color_depth='8'
sc.render.use_file_extension=True; out=Path(a.output).resolve(); out.mkdir(parents=True,exist_ok=True)
frames=[int(x) for x in a.frames.split(',')] if a.frames else list(range(a.start or 1,(a.end or sc.frame_end)+1,a.step))
times=[]
for f in frames:
    target=out/f'frame_{f:04d}.png'
    if target.exists() and not a.force: continue
    t=time.monotonic(); sc.frame_set(f); sc.render.filepath=str(target); bpy.ops.render.render(write_still=True)
    elapsed=time.monotonic()-t; times.append(elapsed)
    print(json.dumps({'frame':f,'seconds':round(elapsed,3),'mean':round(sum(times)/len(times),3)}),flush=True)
if times: (out/'render-timing.json').write_text(json.dumps({'frames_rendered':len(times),'total_seconds':sum(times),'mean_seconds':sum(times)/len(times),'resolution':[sc.render.resolution_x,sc.render.resolution_y],'samples':sc.eevee.taa_render_samples},indent=2))
