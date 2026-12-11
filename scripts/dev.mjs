/* Servidor estático en :8770.
   - Si una app declara "proxy" (app.json o proyecto.json), sus rutas van a ese dev server (mismo origen).
   - RAIZ=<carpeta> sirve esa carpeta en vez del marco: así el marco instalado en <repo>/marco/ llega a las apps del repo.
     Ahí «/» es el home de la demo: el marco responde desde la raíz, sin /marco (sigue disponible en /marco/).
   - Pages sirve el repo bajo /<repo>/: ese prefijo también se acepta acá, así que las URLs locales son las de Pages. */
import { createServer, request } from "node:http";
import { readFileSync, existsSync, statSync, realpathSync } from "node:fs";
import { join, extname, dirname, normalize, resolve, relative, posix, sep, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { registrar, registrarProyectos } from "./registrar.mjs";

const marco = resolve(join(dirname(fileURLToPath(import.meta.url)), ".."));
const raiz = resolve(process.env.RAIZ || marco);
const sub = relative(raiz, marco).split(sep).join("/");           // "" o "marco"
const PORT = +process.env.PORT || 8770;
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".woff": "font/woff", ".ico": "image/x-icon" };

if (sub.startsWith("..")) { console.error("RAIZ debe contener al marco (" + marco + ")."); process.exit(1); }

/* Prefijos de Pages: nombre del repo en origin y de la carpeta, solo si RAIZ es la raíz del repo. */
function prefijosPages() {
  const git = (...a) => { try { return execFileSync("git", ["-C", raiz, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return ""; } };
  const top = git("rev-parse", "--show-toplevel");
  if (!top || realpathSync(top) !== realpathSync(raiz)) return [];
  const remoto = (/([^/:]+?)(?:\.git)?\/?$/.exec(git("remote", "get-url", "origin")) || [])[1];
  return [...new Set([remoto, basename(raiz)].filter(Boolean))].map((n) => "/" + n);
}
const PAGES = prefijosPages();
const PROPIAS = ["motor", "proyecto", "proyectos", "web", "mobile"];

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
  const pre = PAGES.find((p) => url.pathname === p || url.pathname.startsWith(p + "/")) || "";
  if (pre && url.pathname === pre) { res.writeHead(301, { location: pre + "/" + url.search }); return res.end(); }
  if (pre) { url.pathname = url.pathname.slice(pre.length); req.url = url.pathname + url.search; }
  /* «/» y las carpetas del marco responden desde <repo>/marco/, salvo que el repo tenga una propia con ese nombre. */
  if (sub) {
    const seg = url.pathname.split("/")[1];
    if (url.pathname === "/" || (PROPIAS.includes(seg) && !existsSync(join(raiz, seg)))) { url.pathname = "/" + sub + url.pathname; req.url = url.pathname + url.search; }
  }
  const m = /^\/(mobile|web)\/apps\/([^/]+)\//.exec(url.pathname);
  const px = (m && legado(m[1])[m[2]]) || (proxiesDeProyectos().find(([pre]) => url.pathname.startsWith(pre)) || [])[1];
  if (px) {
    const t = new URL(px);
    const up = request({ hostname: t.hostname, port: t.port, path: req.url, method: req.method, headers: { ...req.headers, host: t.host } }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
    up.on("error", () => { res.writeHead(502); res.end("No responde el dev server de la app en " + px); });
    return req.pipe(up);
  }
  let f = normalize(join(raiz, decodeURIComponent(url.pathname)));
  if (!f.startsWith(raiz)) { res.writeHead(403); return res.end(); }
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html");
  /* SPA: una ruta interna de una app (sin extensión) que no existe sirve el index.html de la app, como el 404.html de Pages. */
  const sp = !existsSync(f) && !extname(url.pathname) && /^(\/(?:mobile|web)\/apps\/[^/]+)\/./.exec(url.pathname);
  if (sp && existsSync(join(raiz, sp[1], "index.html"))) f = normalize(join(raiz, sp[1], "index.html"));
  if (!existsSync(f)) { res.writeHead(404); return res.end("404"); }
  res.writeHead(200, { "content-type": MIME[extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(readFileSync(f));
}).listen(PORT, () => console.log(direcciones()));

/* Al arrancar: el marco y cada app, con el prefijo de Pages si lo hay, para no adivinar URLs. */
function direcciones() {
  const origen = "http://localhost:" + PORT + (PAGES[0] || "") + "/";
  const lineas = ["Marco en " + origen + "  (casos con ?dev=1 en el proyecto)"];
  if (PAGES[0]) lineas.push("  Mismas rutas que Pages; también responde sin " + PAGES[0] + ".");
  for (const p of registrarProyectos(marco, false).proyectos) for (const a of p.apps || []) for (const k of ["web", "mobile"]) {
    const c = a[k];
    const nombre = p.nombre || p.id, plataforma = k === "web" ? "Web" : "Móvil";
    if (c && c.inicio) lineas.push("  " + (nombre.includes(plataforma) ? nombre : nombre + " · " + plataforma) + " → " + origen + "proyectos/" + p.id + "/" + String(c.inicio).replace(/index\.html$/, ""));
  }
  if (sub) lineas.push("Sirviendo " + raiz);
  return lineas.join("\n");
}
