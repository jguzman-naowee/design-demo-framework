/* Versión y changelog de un proyecto, guardados en «cambios» de su proyecto.json (regla 11).
   Uso: npm run cambio -- [proyecto] [rompe|nuevo|ajuste|arreglo "texto" [--app id] [--ambito demo|documentacion] [--detalle "…"] [--donde "Menú › Pantalla"] [--hu HU-1,HU-2] [--ver ruta] [--doc ruta.md] [--commit h1,h2]
        | doc <CH-id> | enlazar <CH-id|versión> <hash[,hash]> | quitar <n|CH-id> | cerrar [--version X.Y.Z]] */
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { registrarProyectos } from "./registrar.mjs";

const base = join(dirname(fileURLToPath(import.meta.url)), "..");
const raiz = join(base, "proyectos");
// Semver clásico: mayor rompe un flujo ya mostrado, menor agrega, parche corrige.
export const TIPOS = { rompe: "mayor", nuevo: "menor", ajuste: "parche", arreglo: "parche" };
export const INICIAL = "0.1.0";
const ETIQUETA = { rompe: "Rompe", nuevo: "Nuevo", ajuste: "Ajuste", arreglo: "Arreglo" };
const COMANDOS = ["cerrar", "quitar", "doc", "enlazar", "regenerar"];
// Demo: pantallas, lógica y reglas; Documentación: lo que cambia en las secciones de Documentación.
const AMBITOS = { demo: "Demo", documentacion: "Documentación" };
const ambitoDe = (x) => (x.ambito === "documentacion" ? "documentacion" : "demo");
const fail = (m) => { console.error(m); process.exit(1); };
const hoy = () => new Date().toLocaleDateString("sv-SE"); // fecha local, no UTC

export const actual = (c) => ((c && c.versiones) || [])[0]?.version || "";
const partes = (v) => String(v).split(".").map(Number);
const mayorQue = (a, b) => { const x = partes(a), y = partes(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
const esVersion = (v) => /^\d+\.\d+\.\d+$/.test(String(v));

export function siguiente(c) {
  const v = actual(c), pend = (c && c.pendiente) || [];
  if (!v) return INICIAL;
  const [M, m, p] = partes(v), nivel = pend.map((x) => TIPOS[x.tipo]);
  if (nivel.includes("mayor")) return M + 1 + ".0.0";
  if (nivel.includes("menor")) return M + "." + (m + 1) + ".0";
  return M + "." + m + "." + (p + 1);
}

const git = (cwd, ...a) => { try { return execFileSync("git", a, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return ""; } };
// Remoto → https sin «.git» ni credenciales: el navegador no puede correr git, así que se guarda al escribir.
export const urlRepo = (r) => { const m = /^(?:https?:\/\/(?:[^@/]+@)?|git@|ssh:\/\/git@)([^/:]+)[/:](.+?)(?:\.git)?\/?$/.exec(r || ""); return m ? "https://" + m[1] + "/" + m[2] : ""; };

export const numId = (x) => Number(/^CH-(\d+)$/.exec((x && x.id) || "")?.[1]) || 0;
const sinRuta = (r) => String(r).split(/[#?]/)[0];
const slug = (t) => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const corto = (t) => { const s = slug(t); return s.length <= 40 ? s : s.slice(0, 40).replace(/-[^-]*$/, ""); };

function plantillaDoc(x, p) {
  const app = x.app ? (p.apps || []).find((a) => a.id === x.app) : null;
  const fila = (k, v) => (v ? "| **" + k + "** | " + v + " |\n" : "");
  const sec = (n, t, ayuda) => "## " + n + ". " + t + "\n\n<!-- " + ayuda + " -->\n\n";
  return "# " + x.id + " · " + x.texto + "\n\n| | |\n|---|---|\n" + fila("Tipo", ETIQUETA[x.tipo]) + fila("Fecha", x.fecha || hoy()) +
    fila("App", app ? app.nombre || app.id : x.app) + fila("Dónde verlo", x.ver ? "`" + x.ver + "`" : "") +
    "\n> Borra las secciones que no apliquen. Un documento por cambio solo cuando rompe un flujo, se aparta de la especificación o deja una decisión abierta.\n\n" +
    sec(1, "Qué pasaba", "Lo que se veía o hacía antes, en una o dos frases.") +
    sec(2, "Por qué afectaba el flujo", "Qué costaba a quien recorre la demo o a quien usará el producto.") +
    sec(3, "Cómo entra ahora", "Pasos del flujo nuevo, tal como se ven en la demo.") +
    sec(4, "Qué cambia respecto a la especificación", "Campos o reglas de la HU que la demo cumple distinto, y qué hay que confirmar.") +
    sec(5, "Qué se necesita en el front", "Estado, componentes del SDK, visibilidad, validación.") +
    sec(6, "Qué se necesita en el back", "Datos, reglas y errores que debe devolver el servicio.") +
    sec(7, "Preguntas abiertas", "Lo que falta confirmar con el cliente o la entidad.") +
    sec(8, "Cómo se probó", "Qué se recorrió y qué no.");
}

function main(args) {
  const ids = existsSync(raiz) ? readdirSync(raiz, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(raiz, d.name, "proyecto.json"))).map((d) => d.name) : [];
  let id = args[0];
  if (!ids.includes(id)) {
    if (ids.length !== 1 || (id && !TIPOS[id] && !COMANDOS.includes(id))) fail("Proyecto desconocido «" + (id || "") + "». Hay: " + (ids.join(", ") || "(ninguno)"));
    id = ids[0];
  } else args = args.slice(1);

  const dir = join(raiz, id), archivo = join(dir, "proyecto.json"), p = JSON.parse(readFileSync(archivo, "utf8"));
  const c = (p.cambios = p.cambios || {});
  c.pendiente = c.pendiente || [];
  c.versiones = c.versiones || [];
  const val = (k) => { const i = args.indexOf(k); return i > -1 ? args[i + 1] : ""; };
  const [cmd, texto] = args;
  const todos = () => c.pendiente.concat(...c.versiones.map((v) => v.cambios || []));
  const siguienteId = () => "CH-" + String(Math.max(0, ...todos().map(numId)) + 1).padStart(3, "0");
  const buscar = (i) => todos().find((x) => x.id === i);
  // Los cambios anteriores a los IDs se numeran del más viejo al más nuevo.
  const numerar = () => [...c.versiones].reverse().map((v) => v.cambios || []).concat([c.pendiente]).forEach((l) => l.forEach((x, i) => { if (!x.id) l[i] = { id: siguienteId(), ...x }; }));

  numerar();
  const hashes = (s) => String(s || "").split(",").map((h) => h.trim()).filter(Boolean).map((h) => {
    const corto = git(dir, "rev-parse", "--short=7", "--verify", h + "^{commit}");
    if (!corto) fail("No encuentro el commit «" + h + "» en este repo.");
    return corto;
  });
  const docValido = (d) => { if (!existsSync(join(dir, d))) fail("No existe «" + d + "» (relativo a proyectos/" + id + "/). Anota sin --doc y corre: npm run cambio -- " + id + " doc CH-xxx"); return d; };
  const verValido = (v) => { if (!/^https?:/.test(v) && !existsSync(join(dir, sinRuta(v)))) console.warn("Aviso: «" + v + "» no existe bajo proyectos/" + id + "/."); return v; };

  const lineaMd = (x) => "- `" + x.id + "` **" + ETIQUETA[x.tipo] + "**: " + x.texto + (x.detalle ? " — " + x.detalle : "") + (x.app ? " _(" + x.app + ")_" : "") +
    (x.donde ? " · **Dónde:** " + x.donde : "") + ((x.hu || []).length ? " · **Documentado en:** " + x.hu.join(", ") : "") + (x.fecha ? " · " + x.fecha : "") +
    (x.doc ? " · [.md de contexto](" + x.doc + ")" : "") + (x.ver && !/^https?:/.test(x.ver) ? " · [abrir en la demo](" + x.ver + ")" : "") +
    (c.repo && (x.commits || []).length ? " · código en GitHub: " + x.commits.map((h) => "[" + h + "](" + c.repo + "/commit/" + h + ")").join(", ") : "");
  const grupos = (cs) => Object.keys(AMBITOS).map((k) => { const l = cs.filter((x) => ambitoDe(x) === k).reverse(); return l.length ? "### " + AMBITOS[k] + "\n\n" + l.map(lineaMd).join("\n") + "\n" : ""; }).filter(Boolean).join("\n");
  const rango = (i) => { const v = c.versiones[i], d = (c.versiones[i + 1] || {}).hasta; return c.repo && v.hasta ? (d ? c.repo + "/compare/" + d + "..." + v.hasta : c.repo + "/commits/" + v.hasta) : ""; };
  const changelog = () => "# Changelog · " + (p.nombre || id) + "\n\nGenerado desde `proyecto.json → cambios` con `npm run cambio`; no se edita a mano.\n" +
    (c.pendiente.length ? "\n## Sin publicar\n\n" + grupos(c.pendiente) : "") +
    c.versiones.map((v, i) => "\n## v" + v.version + " · " + v.fecha + (rango(i) ? " · [ver en GitHub](" + rango(i) + ")" : "") + "\n\n" + grupos(v.cambios || [])).join("");
  const guardar = () => {
    numerar();
    const r = urlRepo(git(dir, "remote", "get-url", "origin"));
    if (r) c.repo = r;
    writeFileSync(archivo, JSON.stringify(p, null, 2) + "\n");
    writeFileSync(join(dir, "CHANGELOG.md"), changelog());
    registrarProyectos();
  };

  if (TIPOS[cmd]) {
    const t = String(texto || "").trim();
    if (!t || t.startsWith("--")) fail('Falta el texto: npm run cambio -- ' + id + " " + cmd + ' "qué cambió"');
    const app = val("--app"), detalle = val("--detalle"), ver = val("--ver"), doc = val("--doc"), commit = val("--commit"), ambito = val("--ambito"), donde = val("--donde"), hu = val("--hu");
    if (ambito && !AMBITOS[ambito]) fail("Ámbito desconocido «" + ambito + "»: usa " + Object.keys(AMBITOS).join(" o ") + ".");
    if (app && !(p.apps || []).some((a) => a.id === app)) fail("App desconocida «" + app + "» en " + id);
    if (c.pendiente.some((x) => x.texto === t)) { console.log("Ya estaba anotado."); }
    else {
      const cs = commit ? hashes(commit) : [];
      c.pendiente.push({ id: siguienteId(), tipo: cmd, texto: t, ...(ambito ? { ambito } : {}), ...(detalle ? { detalle } : {}), ...(donde ? { donde } : {}), ...(hu ? { hu: hu.split(",").map((h) => h.trim()).filter(Boolean) } : {}), fecha: hoy(), ...(app ? { app } : {}), ...(ver ? { ver: verValido(ver) } : {}), ...(doc ? { doc: docValido(doc) } : {}), ...(cs.length ? { commits: cs } : {}) });
      guardar();
    }
  } else if (cmd === "doc") {
    const x = buscar(texto);
    if (!x) fail("No hay un cambio «" + (texto || "") + "». Uso: npm run cambio -- " + id + " doc CH-xxx");
    const ruta = x.doc || "cambios/" + x.id + "-" + corto(x.texto) + ".md";
    if (existsSync(join(dir, ruta))) console.log("Ya existe: proyectos/" + id + "/" + ruta);
    else { mkdirSync(dirname(join(dir, ruta)), { recursive: true }); writeFileSync(join(dir, ruta), plantillaDoc(x, p)); console.log("Creado: proyectos/" + id + "/" + ruta); }
    x.doc = ruta;
    guardar();
  } else if (cmd === "enlazar") {
    const cs = hashes(args[2]);
    if (!cs.length) fail("Uso: npm run cambio -- " + id + " enlazar <CH-id|versión> <hash[,hash]>");
    if (esVersion(texto)) {
      const v = c.versiones.find((y) => y.version === texto);
      if (!v) fail("No hay versión «" + texto + "».");
      if (cs.length > 1) fail("Una versión lleva un solo hash: el último commit que incluye.");
      v.hasta = cs[0];
    } else {
      const x = buscar(texto);
      if (!x) fail("No hay un cambio «" + (texto || "") + "».");
      x.commits = [...new Set([...(x.commits || []), ...cs])];
    }
    guardar();
  } else if (cmd === "quitar") {
    const n = /^CH-\d+$/.test(texto || "") ? c.pendiente.findIndex((x) => x.id === texto) + 1 : Number(texto);
    if (!n && buscar(texto)) fail(texto + " ya está en una versión cerrada; no se quita.");
    if (!(n >= 1 && n <= c.pendiente.length)) fail("No hay ese pendiente: hay " + c.pendiente.length + ".");
    c.pendiente.splice(n - 1, 1);
    guardar();
  } else if (cmd === "regenerar") {
    guardar();
  } else if (cmd === "cerrar") {
    if (!c.pendiente.length) fail("No hay cambios pendientes que cerrar.");
    const v = val("--version") || siguiente(c);
    if (!esVersion(v)) fail("Versión inválida «" + v + "»: usa X.Y.Z.");
    const minimo = siguiente(c);
    if (v !== minimo && !mayorQue(v, minimo)) fail("Con estos cambios la versión mínima es " + minimo + ", no " + v + ".");
    c.versiones.unshift({ version: v, fecha: hoy(), cambios: c.pendiente });
    c.pendiente = [];
    guardar();
    console.log(id + " → v" + v);
  } else if (cmd) fail("Comando desconocido «" + cmd + "». Tipos: " + Object.keys(TIPOS).join(", ") + " · o " + COMANDOS.join(", ") + ".");

  console.log(id + " · v" + (actual(c) || "— (sin versión)") + (c.pendiente.length ? " · al cerrar: v" + siguiente(c) : ""));
  c.pendiente.forEach((x, i) => console.log("  " + (i + 1) + ". " + (x.id ? x.id + " " : "") + "[" + x.tipo + "] " + x.texto + (x.app ? " · " + x.app : "") + " · " + x.fecha));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
