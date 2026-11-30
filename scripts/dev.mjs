/* Servidor estático en :8770.
   - Si una app declara "proxy" (app.json o proyecto.json), sus rutas van a ese dev server (mismo origen).
   - RAIZ=<carpeta> sirve esa carpeta en vez del marco: así el marco instalado en <repo>/marco/ llega a las apps del repo. */
import { createServer, request } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname, dirname, normalize, resolve, relative, posix, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { registrar, registrarProyectos } from "./registrar.mjs";

const marco = resolve(join(dirname(fileURLToPath(import.meta.url)), ".."));
const raiz = resolve(process.env.RAIZ || marco);
const sub = relative(raiz, marco).split(sep).join("/");           // "" o "marco"
const PORT = +process.env.PORT || 8770;
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".woff": "font/woff", ".ico": "image/x-icon" };

if (sub.startsWith("..")) { console.error("RAIZ debe contener al marco (" + marco + ")."); process.exit(1); }

const legado = (sf) => Object.fromEntries(registrar(sf).filter((a) => a.proxy).map((a) => [a.id, a.proxy]));

/* Prefijo de URL → destino, a partir de la carpeta del «inicio» de cada app con proxy. */
function proxiesDeProyectos() {
  const out = [];
  const { proyectos } = registrarProyectos(marco, false);
  for (const p of proyectos) for (const a of p.apps || []) for (const k of ["web", "mobile"]) {
    const c = a[k];
    if (!c || !c.proxy) continue;
    const dir = posix.normalize(posix.join("/", sub, "proyectos", p.id, posix.dirname(String(c.inicio).split(/[?#]/)[0]))) + "/";
    out.push([dir, c.proxy]);
  }
  return out.sort((x, y) => y[0].length - x[0].length);
}

for (const a of registrarProyectos(marco).avisos) console.log("aviso · " + a);

createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  const m = /^\/(mobile|web)\/apps\/([^/]+)\//.exec(url.pathname);
  const px = (m && legado(m[1])[m[2]]) || (proxiesDeProyectos().find(([pre]) => url.pathname.startsWith(pre)) || [])[1];
  if (px) {
    const t = new URL(px);
    const up = request({ hostname: t.hostname, port: t.port, path: req.url, method: req.method, headers: { ...req.headers, host: t.host } }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
    up.on("error", () => { res.writeHead(502); res.end("No responde el dev server de la app en " + px); });
    return req.pipe(up);
  }
  if (url.pathname === "/" && sub) { res.writeHead(302, { location: "/" + sub + "/" }); return res.end(); }
  let f = normalize(join(raiz, decodeURIComponent(url.pathname)));
  if (!f.startsWith(raiz)) { res.writeHead(403); return res.end(); }
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html");
  if (!existsSync(f)) { res.writeHead(404); return res.end("404"); }
  res.writeHead(200, { "content-type": MIME[extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(readFileSync(f));
}).listen(PORT, () => console.log("Marco en http://localhost:" + PORT + "/" + (sub ? sub + "/" : "") + "  (casos con ?dev=1 en el proyecto)" + (sub ? "\nSirviendo " + raiz : "")));
