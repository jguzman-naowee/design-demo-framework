/* Crea una demo desde el marco: copia limpia o, con --sobre <repo>, solo <repo>/marco/.
   Nunca hace push, commit ni repo remoto. Flags en docs/CREAR-DEMO.md. */
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { registrarProyectos } from "./registrar.mjs";

const marco = resolve(join(dirname(fileURLToPath(import.meta.url)), ".."));
const a = process.argv.slice(2);
const val = (f) => (a.includes(f) ? a[a.indexOf(f) + 1] : null);
const vals = (f) => a.flatMap((x, i) => (x === f ? [a[i + 1]] : []));
const fail = (m) => { console.error(m); process.exit(1); };
const cwd = process.env.INIT_CWD || process.cwd();

const id = a[0] && !a[0].startsWith("--") ? a[0] : null;
if (!id || !/^[a-z0-9-]+$/.test(id)) fail('Uso: npm run new-demo -- <id-en-kebab> --nombre "Texto" [--cliente "X"] [--fase "Fase 1"] --sdk <original|react|stencil> [--en <carpeta> | --sobre <repo>] [--web app=ruta]... [--mobile app=ruta]...');
// Regla 24: decidir con qué SDK sigue la demo es obligatorio; lo nuevo, stencil.
const SDKS = ["original", "react", "stencil"], sdk = val("--sdk");
if (!SDKS.includes(sdk)) fail("Falta --sdk: con qué sigue la demo. original = como viene · react · stencil (recomendado para lo nuevo). Regla 24.");

const nombre = val("--nombre") || id, cliente = val("--cliente") || "", fase = val("--fase") || "", proyectoId = val("--proyecto") || id;
if (!/^[a-z0-9-]+$/.test(proyectoId)) fail("--proyecto debe ir en kebab-case.");
const sobre = val("--sobre") ? resolve(cwd, val("--sobre")) : null;
if (sobre && !existsSync(sobre)) fail("No existe el repo " + sobre);
const dest = sobre ? join(sobre, "marco") : (val("--en") ? resolve(cwd, val("--en")) : join(marco, "..", "design-demo-" + id));
if (existsSync(dest)) fail("Ya existe " + dest + ": no se pisa.");
if (!sobre && (dest === marco || dest.startsWith(marco + sep))) fail("El destino no puede estar dentro del marco.");

const par = (s, flag) => { const i = s.indexOf("="); if (i < 1) fail(flag + " espera <app>=<ruta>, recibí «" + s + "»."); return [s.slice(0, i), s.slice(i + 1)]; };
const apps = new Map();
const app = (n) => { if (!/^[a-z0-9-]+$/.test(n)) fail("App «" + n + "»: id en kebab-case."); if (!apps.has(n)) apps.set(n, { id: n, nombre: n, sdk }); return apps.get(n); };
const pend = [];
for (const [flag, k] of [["--web", "web"], ["--mobile", "mobile"]]) for (const s of vals(flag)) {
  const [n, ruta] = par(s, flag);
  if (sobre) {
    const abs = resolve(sobre, ruta.split(/[?#]/)[0]);
    if (!existsSync(abs)) fail(flag + " " + n + ": no existe " + abs);
    app(n)[k] = { inicio: "../../../" + ruta.replace(/^\.?\//, "") };
  } else {
    const src = resolve(cwd, ruta);
    if (!existsSync(join(src, "index.html"))) fail(flag + " " + n + ": no hay index.html en " + src + ". ¿Es la carpeta del build?");
    app(n)[k] = { inicio: k + "/" + n + "/index.html" };
    pend.push([src, k, n]);
  }
}

/* Se copia exactamente el motor (motor.json → archivos); el contenido de esta demo nunca viaja. */
const motor = JSON.parse(readFileSync(join(marco, "motor", "motor.json"), "utf8"));
const IGNORAR = new Set([".DS_Store", "node_modules", ".git"]);
const filtro = (src) => !IGNORAR.has(src.split(/[\\/]/).pop());
mkdirSync(dest, { recursive: true });
for (const r of [...motor.archivos, ".gitignore", ".nojekyll", "LICENSE"]) {
  const src = join(marco, r);
  if (!existsSync(src)) continue;
  mkdirSync(dirname(join(dest, r)), { recursive: true });
  cpSync(src, join(dest, r), { recursive: true, filter: filtro });
}
for (const sf of ["web", "mobile"]) { mkdirSync(join(dest, sf, "apps"), { recursive: true }); writeFileSync(join(dest, sf, "apps", "index.js"), "/* Generado por scripts/registrar.mjs: no editar a mano. */\nwindow.APPS = [];\n"); }

const iniciales = nombre.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
writeFileSync(join(dest, "demo.json"), JSON.stringify({ nombre, cliente, iniciales, sdk }, null, 2) + "\n");

const pdir = join(dest, "proyectos", proyectoId);
mkdirSync(pdir, { recursive: true });
for (const [src, k, n] of pend) cpSync(src, join(pdir, k, n), { recursive: true });
writeFileSync(join(pdir, "proyecto.json"), JSON.stringify({ $schema: "../../motor/schema/proyecto.schema.json", motor: motor.contrato, nombre, fase, etiqueta: cliente, roles: [], apps: [...apps.values()], docs: { fases: [] } }, null, 2) + "\n");

const { avisos } = registrarProyectos(dest);
if (!sobre) {
  try { execFileSync("git", ["init", "-q", dest]); } catch (e) { console.log("(no pude hacer git init: " + e.message.split("\n")[0] + ")"); }
}

console.log("Listo: " + dest);
console.log("  demo.json  ·  proyectos/" + proyectoId + "/proyecto.json  ·  " + apps.size + " app(s)  ·  sdk: " + sdk);
for (const v of avisos) console.log("  aviso · " + v);
if (sobre) console.log("\nCorrer: cd " + dest + " && RAIZ=.. npm run dev   →  http://localhost:8770/marco/\n(No se tocó ningún archivo del repo fuera de marco/.)");
else console.log("\nCorrer: cd " + dest + " && npm run dev   →  http://localhost:8770/\nSin commitear: revisa y commitea cuando quieras.");
