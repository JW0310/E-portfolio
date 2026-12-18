// Petit serveur statique pour les tests : sert la racine du dépôt comme Netlify (sans dépendance).
const http = require("http"), fs = require("fs"), path = require("path");
const RACINE = path.resolve(__dirname, ".."), PORT = Number(process.argv[2] || 5193);
const TYPES = { ".html":"text/html; charset=utf-8", ".js":"text/javascript", ".mjs":"text/javascript", ".css":"text/css",
  ".jpg":"image/jpeg", ".png":"image/png", ".webp":"image/webp", ".ico":"image/x-icon", ".svg":"image/svg+xml",
  ".woff2":"font/woff2", ".pdf":"application/pdf", ".glb":"model/gltf-binary", ".mp4":"video/mp4", ".txt":"text/plain", ".xml":"application/xml" };
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const f = path.join(RACINE, p);
  if (!f.startsWith(RACINE)) { res.writeHead(403); return res.end(); }
  fs.stat(f, (err, st) => {
    if (err || !st.isFile()) {
      const page404 = path.join(RACINE, "404.html");
      res.writeHead(404, { "Content-Type": TYPES[".html"] });
      return fs.existsSync(page404) ? fs.createReadStream(page404).pipe(res) : res.end("404");
    }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(f).toLowerCase()] || "application/octet-stream", "Content-Length": st.size });
    fs.createReadStream(f).pipe(res);
  });
}).listen(PORT, "127.0.0.1");
