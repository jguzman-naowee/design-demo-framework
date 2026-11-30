/* Trae el motor nuevo de la plantilla a esta copia: reemplaza solo las rutas de motor.json → archivos.
   Nunca toca motor.json → contenido, ni hace commit ni push.
   Uso: npm run update-motor -- [--desde <plantilla>] [--dry-run] [--forzar] */
import { cpSync, existsSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, mkdirSync } from "node:fs";
import { join, dirname, resolve, isAbsolute, posix } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

export const base = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const IGNORAR = new Set([".DS_Store", "node_modules", ".git"]);

export function plantillaDe(desde) {
  if (desde) return resolve(process.env.INIT_CWD || process.cwd(), desde);
  return resolve(process.env.PLANTILLA || join(homedir(), "Naowee", "design-demo-framework"));
}

export function esMisma(a, b) {
  try { return realpathSync(a) === realpathSync(b); } catch { return false; }
}

/* Copias anteriores al motor no tienen motor.json: cuentan como 0.0.0 sin rutas propias. */
export function leerMotor(dir) {
  const f = join(dir, "motor", "motor.json");
  if (!existsSync(f)) return null;
  const m = JSON.parse(readFileSync(f, "utf8"));
  return { version: m.version || "0.0.0", contrato: m.contrato || 1, foundations: m.foundations ?? null, archivos: m.archivos || [], contenido: m.contenido || [] };
}

export function cmpVer(a, b) {
  const pa = String(a).split(".").map(Number), pb = String(b).split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  return 0;
}

/* Secciones «## X.Y.Z …» con desde < X.Y.Z <= hasta. */
export function seccionesChangelog(texto, desde, hasta) {
  const out = [];
  let actual = null;
  for (const linea of texto.split("\n")) {
    const m = linea.match(/^## (\d+\.\d+\.\d+)/);
    if (m) actual = cmpVer(m[1], desde) > 0 && cmpVer(m[1], hasta) <= 0 ? (out.push([linea]), out[out.length - 1]) : null;
    else if (/^## /.test(linea)) actual = null;
    else if (actual) actual.push(linea);
  }
  return out.map((s) => s.join("\n").trim());
}

const limpia = (r) => posix.normalize(String(r).replace(/\\/g, "/")).replace(/\/+$/, "");

/* Una ruta del motor no puede salir de la copia ni pisar (o contener) contenido de la demo. */
export function validarRutas(archivos, contenido) {
  const errores = [];
  const cont = contenido.map(limpia);
  for (const r of archivos) {
    const a = limpia(r);
    if (!a || a === "." || isAbsolute(r) || a.split("/").includes("..")) { errores.push("ruta fuera de la copia: " + r); continue; }
    for (const c of cont) if (a === c || c.startsWith(a + "/") || a.startsWith(c + "/")) errores.push("«" + r + "» se cruza con el contenido «" + c + "»");
  }
  return errores;
}

function listar(raiz, rel, out = new Map()) {
  const abs = join(raiz, rel);
  if (!existsSync(abs)) return out;
  if (statSync(abs).isDirectory()) {
    for (const d of readdirSync(abs)) if (!IGNORAR.has(d)) listar(raiz, posix.join(rel, d), out);
  } else out.set(rel, abs);
  return out;
}

export function git(dir, args) {
  try { return execFileSync("git", ["--no-optional-locks", "-C", dir, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trimEnd(); } catch { return null; }
}

/* Compara la copia con la plantilla. Devuelve el plan sin escribir nada. */
export function planear(dir, plantilla) {
  const viejo = leerMotor(dir) || { version: "0.0.0", archivos: [], contenido: [] };
  const nuevo = leerMotor(plantilla);
  const errores = validarRutas([...nuevo.archivos, ...viejo.archivos], [...nuevo.contenido, ...viejo.contenido]);
  const avisos = [], reemplazar = [], quitar = [];
  const anadidos = [], borrados = [], modificados = [];
  const nuevas = new Set(nuevo.archivos.map(limpia));
  for (const r of nuevo.archivos.map(limpia)) {
    if (!existsSync(join(plantilla, r))) { avisos.push("la plantilla declara " + r + " pero no lo tiene: se deja como está"); continue; }
    reemplazar.push(r);
    const de = listar(plantilla, r), a = listar(dir, r);
    for (const [f, abs] of de) {
      if (!a.has(f)) anadidos.push(f);
      else if (!readFileSync(abs).equals(readFileSync(a.get(f)))) modificados.push(f);
    }
    for (const f of a.keys()) if (!de.has(f)) borrados.push(f);
  }
  for (const r of viejo.archivos.map(limpia)) {
    if (nuevas.has(r) || !existsSync(join(dir, r))) continue;
    quitar.push(r);
    borrados.push(...listar(dir, r).keys());
  }
  return { viejo, nuevo, errores, avisos, reemplazar, quitar, anadidos, borrados, modificados };
}

async function importarDe(dir, archivo) {
  const f = join(dir, "scripts", archivo);
  if (!existsSync(f)) return null;
  try { return await import(pathToFileURL(f).href + "?t=" + Date.now()); } catch (e) { return { error: e.message.split("\n")[0] }; }
}

/* checkSdk puede ser sync o async, y devolver arreglos o conteos. */
export async function correrCheckSdk(dir) {
  const mod = await importarDe(dir, "check-sdk.mjs");
  if (!mod) return null;
  if (mod.error || typeof mod.checkSdk !== "function") return { error: mod.error || "check-sdk.mjs no exporta checkSdk" };
  try {
    const r = (await mod.checkSdk(dir)) || {};
    const n = (x) => (Array.isArray(x) ? x.length : Number(x) || 0);
    return { errores: n(r.errores), avisos: n(r.avisos), detalle: r };
  } catch (e) { return { error: e.message.split("\n")[0] }; }
}

export async function registrarEn(dir, escribir) {
  const mod = await importarDe(dir, "registrar.mjs");
  if (!mod || mod.error || typeof mod.registrarProyectos !== "function") return null;
  return mod.registrarProyectos(dir, escribir);
}

async function main() {
  const a = process.argv.slice(2);
  const val = (f) => (a.includes(f) ? a[a.indexOf(f) + 1] : null);
  const seco = a.includes("--dry-run"), forzar = a.includes("--forzar");
  const fail = (m) => { console.error(m); process.exit(1); };
  const dir = base, plantilla = plantillaDe(val("--desde"));

  if (esMisma(dir, plantilla)) fail("Esta carpeta es la plantilla (" + plantilla + "): update-motor se corre en una copia.");
  if (!leerMotor(plantilla)) fail("No encuentro la plantilla en " + plantilla + " (falta motor/motor.json). Usa --desde <carpeta> o PLANTILLA=<carpeta>.");

  const plan = planear(dir, plantilla);
  const { viejo, nuevo } = plan;
  if (plan.errores.length) fail("motor.json no es seguro de aplicar:\n  " + plan.errores.join("\n  "));
  const c = cmpVer(viejo.version, nuevo.version);
  if (c === 0) { console.log("El motor ya está en v" + nuevo.version + " (igual que la plantilla). Nada que hacer."); return; }
  if (c > 0) { console.log("Esta copia (v" + viejo.version + ") va delante de la plantilla (v" + nuevo.version + "): no se baja de versión."); return; }

  console.log("Motor v" + viejo.version + " → v" + nuevo.version + "  (plantilla: " + plantilla + ")");
  if (nuevo.contrato > (viejo.contrato || 1)) console.log("Contrato de proyecto.json v" + (viejo.contrato || 1) + " → v" + nuevo.contrato + ": registrar avisará qué migrar.");
  const log = join(plantilla, "motor", "CHANGELOG.md");
  const secs = existsSync(log) ? seccionesChangelog(readFileSync(log, "utf8"), viejo.version, nuevo.version) : [];
  console.log(secs.length ? "\n" + secs.join("\n\n") + "\n" : "(sin entradas de CHANGELOG entre ambas versiones)");
  for (const v of plan.avisos) console.log("aviso · " + v);

  const rutas = [...new Set([...plan.reemplazar, ...plan.quitar])];
  const esRepo = git(dir, ["rev-parse", "--is-inside-work-tree"]) === "true";
  if (!esRepo) console.log("aviso · esta carpeta no es un repo git: no habrá cómo deshacer el cambio.");
  else {
    const sucio = git(dir, ["status", "--porcelain", "--", ...rutas]) || "";
    if (sucio) {
      const msg = "Hay cambios sin commit en rutas del motor:\n" + sucio.split("\n").map((l) => "  " + l).join("\n");
      if (seco) console.log("aviso · " + msg);
      else if (!forzar) fail(msg + "\nCommitea o descarta primero (o usa --forzar para pisarlos).");
      else console.log("aviso · --forzar: se pisan cambios sin commit.");
    }
  }

  const resumen = () => {
    for (const [t, l] of [["añadidos", plan.anadidos], ["borrados", plan.borrados], ["modificados", plan.modificados]]) {
      console.log(t + " (" + l.length + ")" + (l.length ? ":" : ""));
      for (const f of l) console.log("  " + f);
    }
  };
  if (seco) { console.log("--dry-run: no se escribió nada."); resumen(); return; }

  const filtro = (src) => !IGNORAR.has(src.split(/[\\/]/).pop());
  for (const r of plan.reemplazar) {
    const dst = join(dir, r);
    rmSync(dst, { recursive: true, force: true });
    mkdirSync(dirname(dst), { recursive: true });
    cpSync(join(plantilla, r), dst, { recursive: true, filter: filtro });
  }
  for (const r of plan.quitar) rmSync(join(dir, r), { recursive: true, force: true });

  resumen();
  const reg = await registrarEn(dir, true);
  if (reg) { console.log("registrar: " + (reg.proyectos.map((p) => p.id).join(", ") || "(sin proyectos)")); for (const v of reg.avisos) console.log("  aviso · " + v); }
  const sdk = await correrCheckSdk(dir);
  if (sdk?.error) console.log("check-sdk: no corrió (" + sdk.error + ")");
  else if (sdk) console.log("check-sdk: " + sdk.errores + " error(es), " + sdk.avisos + " aviso(s)");
  console.log("\nRevisa y commitea cuando quieras.");
}

if (process.argv[1] && esMisma(process.argv[1], fileURLToPath(import.meta.url))) await main();
