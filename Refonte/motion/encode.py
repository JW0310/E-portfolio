"""Encode a complete 1152-frame film and its titled presentation. FFmpeg required."""
import sys, subprocess, json
from pathlib import Path
base=Path(__file__).resolve().parent; name=sys.argv[1]; folder=base/name
frames=folder/'work'/'frames'; out=folder/'outputs'; out.mkdir(exist_ok=True)
expected=[frames/f'frame_{n:04d}.png' for n in range(1,1153)]
missing=[str(p) for p in expected if not p.exists()]
if missing: raise RuntimeError(f'Missing {len(missing)} frames, first: {missing[0]}')
def run(args): subprocess.run(args,check=True)
clean=out/f'{name}.mp4'
run(['ffmpeg','-hide_banner','-loglevel','error','-y','-framerate','24','-start_number','1','-i',str(frames/'frame_%04d.png'),'-frames:v','1152','-an','-c:v','libx264','-preset','fast','-crf','20','-g','6','-keyint_min','6','-sc_threshold','0','-bf','0','-pix_fmt','yuv420p','-movflags','+faststart',str(clean)])
args=['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(clean)]
for i in range(8): args+=['-loop','1','-framerate','24','-i',str(folder/'work'/'titles'/f'title_{i:02d}.png')]
filters=[]
for i in range(8):
    prev='0:v' if i==0 else f'v{i-1}'
    filters.append(f'[{prev}][{i+1}:v]overlay=0:0:enable=\'gte(t,{i*6})*lt(t,{(i+1)*6})\'[v{i}]')
args+=['-filter_complex',';'.join(filters),'-map','[v7]','-t','48','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',str(out/f'{name}-presentation.mp4')]
run(args)
run(['ffmpeg','-hide_banner','-loglevel','error','-y','-ss','1.5','-i',str(clean),'-frames:v','1','-q:v','2',str(out/'poster.jpg')])
for i in range(8):
    run(['ffmpeg','-hide_banner','-loglevel','error','-y','-ss',str(i*6+1.5),'-i',str(clean),'-frames:v','1','-q:v','2',str(out/f'chapter-{i+1:02d}.jpg')])
report={}
for suffix in ('','-presentation'):
    path=out/f'{name}{suffix}.mp4'
    data=json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-show_streams','-show_format','-of','json',str(path)]))
    v=data['streams'][0]
    assert v['codec_name']=='h264' and int(v['nb_read_frames'])==1152 and v['r_frame_rate']=='24/1' and abs(float(data['format']['duration'])-48)<.01
    run(['ffmpeg','-v','error','-i',str(path),'-f','null','-'])
    report[path.name]={'bytes':path.stat().st_size,'width':v['width'],'height':v['height'],'fps':v['r_frame_rate'],'frames':v['nb_read_frames'],'duration':data['format']['duration'],'full_decode':'passed','audio':'intentionally silent'}
(out/'media-report.json').write_text(json.dumps(report,indent=2)); print(json.dumps(report,indent=2))
