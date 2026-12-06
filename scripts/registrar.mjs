/* Regenera los índices que lee el marco:
   - <superficie>/apps/index.js (mobile o web, marco anterior) con las carpetas que tienen app.json.
   - proyectos/index.js con demo.json y cada proyectos/<id>/proyecto.json. */
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const base = join(dirname(fileURLToPath(import.meta.url)), "..");

export function registrar(superficie = "mobile") {
  const raiz = join(base, superficie, "apps");
  if (!existsSync(raiz)) return [];
  const apps = readdirSync(raiz, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(raiz, d.name, "app.json")))
    .map((d) => ({ id: d.name, ...JSON.parse(readFileSync(join(raiz, d.name, "app.json"), "utf8")) }));
  writeFileSync(join(raiz, "index.js"), "/* Generado por scripts/registrar.mjs: no editar a mano. */\nwindow.APPS = " + JSON.stringify(apps, null, 2) + ";\n");
  return apps;
}

/* «cambios» lo escribe scripts/cambio.mjs; esto atrapa ediciones a mano. */
function avisosCambios(p, apps, carpeta) {
  const c = p.cambios, av = [], TIPOS = ["rompe", "nuevo", "ajuste", "arreglo"];
  if (!c) return av;
  const ver = (c.versiones || []).map((v) => v.version);
  const cmp = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; };
  const vistos = new Set();
  const revisar = (x, donde) => {
    if (!TIPOS.includes(x.tipo)) av.push(donde + ": tipo «" + x.tipo + "» (usa " + TIPOS.join(", ") + ")");
    if (!x.texto) av.push(donde + ": cambio sin texto");
    if (x.app && !apps.has(x.app)) av.push(donde + ": app desconocida «" + x.app + "»");
    if (x.id) { if (vistos.has(x.id)) av.push(donde + ": id repetido «" + x.id + "»"); vistos.add(x.id); }
    if (x.doc && !existsSync(join(carpeta, x.doc))) av.push(donde + (x.id ? " " + x.id : "") + ": doc «" + x.doc + "» no existe");
    if (x.ver && !/^https?:/.test(x.ver) && !existsSync(join(carpeta, x.ver.split(/[#?]/)[0]))) av.push(donde + (x.id ? " " + x.id : "") + ": ver «" + x.ver + "» no existe");
  };
  (c.pendiente || []).forEach((x) => revisar(x, "cambio pendiente"));
  (c.versiones || []).forEach((v) => (v.cambios || []).forEach((x) => revisar(x, "v" + v.version)));
  ver.forEach((v, i) => {
    if (!/^\d+\.\d+\.\d+$/.test(v)) av.push("versión inválida «" + v + "»");
    else if (i && /^\d+\.\d+\.\d+$/.test(ver[i - 1]) && cmp(ver[i - 1], v) <= 0) av.push("versiones fuera de orden: v" + v + " después de v" + ver[i - 1]);
  });
  return av;
}

/* Historias del panel: el archivo existe, ids únicos y cada pantalla citada está en alguna app. */
function avisosHistorias(p, carpeta) {
  const ruta = p.docs && p.docs.historias, av = [];
  if (!ruta) return av;
  if (!existsSync(join(carpeta, ruta))) return ["historias: no existe " + ruta];
  let h;
  try { h = JSON.parse(readFileSync(join(carpeta, ruta), "utf8")); } catch (e) { return ["historias: " + ruta + " no es JSON válido (" + e.message + ")"]; }
  const pant = new Set((p.apps || []).flatMap((a) => (a.pantallas || []).map((s) => (a.id + ":" + s.id))));
  const solo = new Set([...pant].map((x) => x.split(":")[1])), vistos = new Set();
  for (const x of h.historias || []) {
    if (!x.id) { av.push("historias: una historia sin «id»"); continue; }
    if (vistos.has(x.id)) av.push("historias: id repetido «" + x.id + "»");
    vistos.add(x.id);
    for (const s of x.pantallas || []) if (!(s.includes(":") ? pant.has(s) : solo.has(s))) av.push("historias " + x.id + ": pantalla desconocida «" + s + "»");
  }
  return av;
}

/* Secciones de Documentación: cada pestaña con url o seccion, fuentes existentes y vistas que apuntan a apps y pantallas reales. */
function leerJSON(carpeta, ruta, av, que) {
  if (!existsSync(join(carpeta, ruta))) { av.push(que + ": no existe " + ruta); return null; }
  try { return JSON.parse(readFileSync(join(carpeta, ruta), "utf8")); } catch (e) { av.push(que + ": " + ruta + " no es JSON válido (" + e.message + ")"); return null; }
}
function avisosSecciones(p, carpeta) {
  const flujos = [];
  const av = [], d = p.docs || {}, SEC = ["para", "historias", "superficie", "flujos", "datos", "tecnica", "anexos", "responsive", "cambios", "casos"];
  for (const f of d.fases || []) for (const t of f.pestanas || []) {
    if (!t.url && !t.seccion) av.push("docs " + f.id + "/" + t.id + ": falta «url» o «seccion»");
    if (t.seccion === "roles" || (t.junta || []).some((j) => j.seccion === "roles")) av.push("docs " + f.id + "/" + t.id + ": Roles es una pestaña fija; quita la sección «roles»");
    if (t.seccion && t.seccion !== "roles" && !SEC.includes(t.seccion)) av.push("docs " + f.id + "/" + t.id + ": sección desconocida «" + t.seccion + "»");
    if (t.fuente && !existsSync(join(carpeta, t.fuente))) av.push("docs " + f.id + "/" + t.id + ": no existe " + t.fuente);
    if (t.seccion === "superficie" && !t.fuente && !d.vistas) av.push("docs " + f.id + "/" + t.id + ": Superficie sin docs.vistas");
    if (["para", "flujos", "datos", "tecnica", "anexos", "responsive"].includes(t.seccion) && !t.fuente) av.push("docs " + f.id + "/" + t.id + ": la sección «" + t.seccion + "» necesita «fuente»");
    if (t.seccion === "flujos" && t.fuente && existsSync(join(carpeta, t.fuente))) flujos.push(t.fuente);
  }
  if (!d.vistas) return av;
  const cat = leerJSON(carpeta, d.vistas, av, "vistas");
  if (!cat) return av;
  const vs = cat.vistas || {}, hus = new Set();
  for (const ruta of [...new Set(flujos)]) {
    const fj = leerJSON(carpeta, ruta, av, "flujos");
    for (const fl of (fj && fj.flujos) || []) {
      const cs = new Set((fl.carriles || []).map((c) => c.id)), ns = new Set((fl.nodos || []).map((n) => n.carril + ":" + n.id));
      for (const n of fl.nodos || []) {
        if (!cs.has(n.carril)) av.push(ruta + " " + n.id + ": carril desconocido «" + n.carril + "»");
        if (n.vista && !vs[n.vista]) av.push(ruta + " " + n.id + ": vista desconocida «" + n.vista + "»");
        if (n.de && !ns.has(n.carril + ":" + n.de)) av.push(ruta + " " + n.id + ": padre desconocido «" + n.de + "»");
      }
      for (const c of fl.cruces || []) for (const x of [c.de, c.a]) if (!ns.has(x)) av.push(ruta + ": cruce a un nodo desconocido «" + x + "»");
    }
  }
  const h = d.historias && existsSync(join(carpeta, d.historias)) ? leerJSON(carpeta, d.historias, [], "historias") : null;
  if (h) for (const x of h.historias || []) { hus.add(x.id); for (const v of x.vistas || []) if (!vs[v]) av.push("historias " + x.id + ": vista desconocida «" + v + "»"); }
  for (const [id, v] of Object.entries(vs)) {
    const a = (p.apps || []).find((x) => x.id === v.app);
    if (!a) { av.push("vistas " + id + ": app desconocida «" + v.app + "»"); continue; }
    if (v.pantalla && !(a.pantallas || []).some((x) => x.id === v.pantalla)) av.push("vistas " + id + ": pantalla desconocida «" + v.pantalla + "»");
    if (v.rol && !(p.roles || []).some((r) => r.id === v.rol)) av.push("vistas " + id + ": rol desconocido «" + v.rol + "»");
    if (h) for (const x of v.hu || []) if (!hus.has(x)) av.push("vistas " + id + ": historia desconocida «" + x + "»");
  }
  return av;
}

/* Devuelve { demo, proyectos, avisos }. Los avisos no frenan: el marco los muestra vacíos antes que romperse. */
/* El ?v= de las páginas sigue a motor.json → version; sin eso el navegador sirve el motor viejo tras update-motor. */
export function sellarVersion(dir = base) {
  const mj = join(dir, "motor", "motor.json");
  let v = null;
  try { v = JSON.parse(readFileSync(mj, "utf8")).version; } catch { return []; }
  if (!v) return [];
  const re = /(<(?:script|link)\b[^>]*\b(?:src|href)="[^"?]+)\?v=[^"]*"/g;
  const hechos = [];
  for (const f of ["index.html", "proyecto/index.html"]) {
    const ruta = join(dir, f);
    if (!existsSync(ruta)) continue;
    const antes = readFileSync(ruta, "utf8"), despues = antes.replace(re, "$1?v=" + v + '"');
    if (despues !== antes) { writeFileSync(ruta, despues); hechos.push(f); }
  }
  return hechos;
}

export function registrarProyectos(dir = base, escribir = true) {
  const avisos = [];
  const archivoDemo = join(dir, "demo.json");
  const demo = existsSync(archivoDemo) ? JSON.parse(readFileSync(archivoDemo, "utf8")) : { nombre: "Demo", cliente: "" };
  const raiz = join(dir, "proyectos");
  const proyectos = [];
  const archivoMotor = join(dir, "motor", "motor.json");
  const contrato = existsSync(archivoMotor) ? JSON.parse(readFileSync(archivoMotor, "utf8")).contrato || 1 : 1;
  if (existsSync(raiz)) {
    for (const d of readdirSync(raiz, { withFileTypes: true }).filter((x) => x.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
      const f = join(raiz, d.name, "proyecto.json");
      if (!existsSync(f)) { avisos.push(d.name + ": falta proyecto.json"); continue; }
      let p;
      try { p = { id: d.name, ...JSON.parse(readFileSync(f, "utf8")) }; } catch (e) { avisos.push(d.name + ": proyecto.json no es JSON válido (" + e.message + ")"); continue; }
      delete p.$schema;
      if (!p.nombre) avisos.push(d.name + ": falta «nombre»");
      if (!Number.isInteger(p.motor)) avisos.push(d.name + ": falta «motor» (contrato actual v" + contrato + ")");
      else if (p.motor < contrato) avisos.push(d.name + ": contrato v" + p.motor + ", actual v" + contrato);
      const ids = new Set();
      for (const a of p.apps || []) {
        if (!a.id) { avisos.push(d.name + ": una app sin «id»"); continue; }
        if (ids.has(a.id)) avisos.push(d.name + ": app repetida «" + a.id + "»");
        ids.add(a.id);
        if (!a.web && !a.mobile) avisos.push(d.name + "/" + a.id + ": no declara web ni mobile");
        if (!["original", "react", "stencil"].includes(a.sdk)) avisos.push(d.name + "/" + a.id + ": falta «sdk» (original, react o stencil; regla 24)");
        for (const k of ["web", "mobile"]) {
          const c = a[k];
          if (!c) continue;
          const ruta = String(c.inicio || "").split(/[?#]/)[0];
          if (!ruta) avisos.push(d.name + "/" + a.id + "." + k + ": falta «inicio»");
          else if (!c.proxy && !existsSync(resolve(raiz, d.name, ruta))) avisos.push(d.name + "/" + a.id + "." + k + ": no existe " + ruta);
        }
        if (typeof a.casos === "string" && !existsSync(join(raiz, d.name, a.casos))) avisos.push(d.name + "/" + a.id + ": no existe " + a.casos);
        const pids = new Set();
        for (const s of a.pantallas || []) {
          if (!s.id) avisos.push(d.name + "/" + a.id + ": una pantalla sin «id»");
          else if (pids.has(s.id)) avisos.push(d.name + "/" + a.id + ": pantalla repetida «" + s.id + "»");
          pids.add(s.id);
        }
      }
      avisosHistorias(p, join(raiz, d.name)).forEach((x) => avisos.push(d.name + ": " + x));
      avisosSecciones(p, join(raiz, d.name)).forEach((x) => avisos.push(d.name + ": " + x));
      avisosCambios(p, ids, join(raiz, d.name)).forEach((x) => avisos.push(d.name + ": " + x));
      proyectos.push(p);
    }
  }
  /* Portada: primero los que traen «orden» (de menor a mayor); el resto, por carpeta (Array.sort es estable). */
  proyectos.sort((x, y) => (Number.isFinite(x.orden) ? x.orden : Infinity) - (Number.isFinite(y.orden) ? y.orden : Infinity) || 0);
  if (escribir) mkdirSync(raiz, { recursive: true });
  if (escribir) writeFileSync(join(raiz, "index.js"), "/* Generado por scripts/registrar.mjs: no editar a mano. */\nwindow.DEMO = " + JSON.stringify(demo, null, 2) + ";\nwindow.PROYECTOS = " + JSON.stringify(proyectos, null, 2) + ";\n");
  const sellos = escribir ? sellarVersion(dir) : [];
  return { demo, proyectos, avisos, sellos };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const sf of ["mobile", "web"]) console.log(sf + ": " + registrar(sf).map((a) => a.id).join(", "));
  const { proyectos, avisos, sellos } = registrarProyectos();
  if (sellos.length) console.log("?v= actualizado: " + sellos.join(", "));
  console.log("proyectos: " + (proyectos.map((p) => p.id).join(", ") || "(ninguno)"));
  for (const a of avisos) console.log("  aviso · " + a);
}
