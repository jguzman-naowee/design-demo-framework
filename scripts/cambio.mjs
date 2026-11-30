/* Versión y changelog de un proyecto, guardados en «cambios» de su proyecto.json (regla 11).
   Uso: npm run cambio -- [proyecto] [rompe|nuevo|ajuste|arreglo "texto" [--app id] | cerrar [--version X.Y.Z] | quitar <n>] */
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { registrarProyectos } from "./registrar.mjs";

const base = join(dirname(fileURLToPath(import.meta.url)), "..");
const raiz = join(base, "proyectos");
// Semver clásico: mayor rompe un flujo ya mostrado, menor agrega, parche corrige.
export const TIPOS = { rompe: "mayor", nuevo: "menor", ajuste: "parche", arreglo: "parche" };
export const INICIAL = "0.1.0";
const fail = (m) => { console.error(m); process.exit(1); };
const hoy = () => new Date().toLocaleDateString("sv-SE"); // fecha local, no UTC

export const actual = (c) => ((c && c.versiones) || [])[0]?.version || "";
const partes = (v) => String(v).split(".").map(Number);
const mayorQue = (a, b) => { const x = partes(a), y = partes(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };

export function siguiente(c) {
  const v = actual(c), pend = (c && c.pendiente) || [];
  if (!v) return INICIAL;
  const [M, m, p] = partes(v), nivel = pend.map((x) => TIPOS[x.tipo]);
  if (nivel.includes("mayor")) return M + 1 + ".0.0";
  if (nivel.includes("menor")) return M + "." + (m + 1) + ".0";
  return M + "." + m + "." + (p + 1);
}

function main(args) {
  const ids = existsSync(raiz) ? readdirSync(raiz, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(raiz, d.name, "proyecto.json"))).map((d) => d.name) : [];
  let id = args[0];
  if (!ids.includes(id)) {
    if (ids.length !== 1 || (id && !TIPOS[id] && id !== "cerrar" && id !== "quitar")) fail("Proyecto desconocido «" + (id || "") + "». Hay: " + (ids.join(", ") || "(ninguno)"));
    id = ids[0];
  } else args = args.slice(1);

  const archivo = join(raiz, id, "proyecto.json"), p = JSON.parse(readFileSync(archivo, "utf8"));
  const c = (p.cambios = p.cambios || {});
  c.pendiente = c.pendiente || [];
  c.versiones = c.versiones || [];
  const val = (k) => { const i = args.indexOf(k); return i > -1 ? args[i + 1] : ""; };
  const guardar = () => { writeFileSync(archivo, JSON.stringify(p, null, 2) + "\n"); registrarProyectos(); };
  const [cmd, texto] = args;

  if (TIPOS[cmd]) {
    const t = String(texto || "").trim();
    if (!t || t.startsWith("--")) fail('Falta el texto: npm run cambio -- ' + id + " " + cmd + ' "qué cambió"');
    const app = val("--app");
    if (app && !(p.apps || []).some((a) => a.id === app)) fail("App desconocida «" + app + "» en " + id);
    if (c.pendiente.some((x) => x.texto === t)) { console.log("Ya estaba anotado."); }
    else { c.pendiente.push({ tipo: cmd, texto: t, fecha: hoy(), ...(app ? { app } : {}) }); guardar(); }
  } else if (cmd === "quitar") {
    const n = Number(texto);
    if (!(n >= 1 && n <= c.pendiente.length)) fail("Número fuera de rango: hay " + c.pendiente.length + " pendientes.");
    c.pendiente.splice(n - 1, 1);
    guardar();
  } else if (cmd === "cerrar") {
    if (!c.pendiente.length) fail("No hay cambios pendientes que cerrar.");
    const v = val("--version") || siguiente(c);
    if (!/^\d+\.\d+\.\d+$/.test(v)) fail("Versión inválida «" + v + "»: usa X.Y.Z.");
    const minimo = siguiente(c);
    if (v !== minimo && !mayorQue(v, minimo)) fail("Con estos cambios la versión mínima es " + minimo + ", no " + v + ".");
    c.versiones.unshift({ version: v, fecha: hoy(), cambios: c.pendiente.map(({ fecha, ...x }) => x) });
    c.pendiente = [];
    guardar();
    console.log(id + " → v" + v);
  } else if (cmd) fail("Comando desconocido «" + cmd + "». Tipos: " + Object.keys(TIPOS).join(", ") + " · o cerrar, quitar.");

  console.log(id + " · v" + (actual(c) || "— (sin versión)") + (c.pendiente.length ? " · al cerrar: v" + siguiente(c) : ""));
  c.pendiente.forEach((x, i) => console.log("  " + (i + 1) + ". [" + x.tipo + "] " + x.texto + (x.app ? " · " + x.app : "") + " · " + x.fecha));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
