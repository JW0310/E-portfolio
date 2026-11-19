"""Local preview server with HTTP byte ranges required for video scrubbing."""
import argparse,re,os
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
class RangeHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        self.remaining=None
        path=self.translate_path(self.path)
        if not os.path.isfile(path): return super().send_head()
        f=open(path,'rb'); info=os.fstat(f.fileno()); total=info.st_size
        start,end=0,total-1; request=self.headers.get('Range')
        if request:
            m=re.fullmatch(r'bytes=(\d*)-(\d*)',request.strip())
            try:
                if not m or not any(m.groups()): raise ValueError()
                if m[1]:
                    start=int(m[1]);end=min(int(m[2]) if m[2] else end,end)
                else: start=max(0,total-int(m[2]))
                if start>end or start>=total: raise ValueError()
            except ValueError:
                f.close(); self.send_response(416);self.send_header('Content-Range',f'bytes */{total}');self.send_header('Content-Length','0');self.end_headers();return None
            self.send_response(206);self.send_header('Content-Range',f'bytes {start}-{end}/{total}')
        else:self.send_response(200)
        self.send_header('Content-Type',self.guess_type(path));self.send_header('Accept-Ranges','bytes')
        self.send_header('Content-Length',str(end-start+1));self.send_header('Last-Modified',self.date_time_string(info.st_mtime));self.send_header('Cache-Control','no-cache')
        self.end_headers();f.seek(start);self.remaining=end-start+1;return f
    def copyfile(self,source,outputfile):
        if self.remaining is None:return super().copyfile(source,outputfile)
        try:
            while self.remaining>0:
                block=source.read(min(1024*1024,self.remaining))
                if not block:break
                outputfile.write(block);self.remaining-=len(block)
        except (BrokenPipeError,ConnectionResetError):pass
p=argparse.ArgumentParser();p.add_argument('--port',type=int,default=8789);a=p.parse_args()
os.chdir(Path(__file__).resolve().parents[2])
print(f'Preview: http://127.0.0.1:{a.port}/Refonte/motion/',flush=True)
ThreadingHTTPServer(('127.0.0.1',a.port),RangeHandler).serve_forever()
