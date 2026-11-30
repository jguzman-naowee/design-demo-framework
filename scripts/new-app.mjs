/* Agrega (o completa) una app en proyectos/<proyecto>/proyecto.json. Nunca pisa una plataforma ya declarada.
   --web/--mobile <build> copia el build; --web-inicio/--mobile-inicio <ruta> solo apunta (relativa a proyectos/<p>/). */
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { registrarProyectos } from "./registrar.mjs";

const dir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const cwd = process.env.INIT_CWD || process.cwd();
const a = process.argv.slice(2);
const val = (f) => (a.includes(f) ? a[a.indexOf(f) + 1] : null);
const fail = (m) => { console.error(m); process.exit(1); };
const USO = 'Uso: npm run new-app -- <proyecto> <app> [--nombre "X"] [--web <build> | --web-inicio <ruta>] [--mobile <build> | --mobile-inicio <ruta>] [--sdk <original|react|stencil>]';
const SDKS = ["original", "react", "stencil"];

const [pid, appId] = a;
if (!pid || !appId || pid.startsWith("--") || appId.startsWith("--")) fail(USO);
if (!/^[a-z0-9-]+$/.test(appId)) fail("App «" + appId + "»: id en kebab-case.");
const pdir = join(dir, "proyectos", pid);
const archivo = join(pdir, "proyecto.json");
if (!existsSync(archivo)) fail("No existe proyectos/" + pid + "/proyecto.json. Créalo con: npm run new-proyecto -- " + pid + ' --nombre "X"');
const proyecto = JSON.parse(readFileSync(archivo, "utf8"));
proyecto.apps ||= [];
let app = proyecto.apps.find((x) => x.id === appId);
const nueva = !app;

/* Valida todo antes de escribir: o entra completa o no entra nada. */
const copias = [], cambios = [];
for (const k of ["web", "mobile"]) {
  const build = val("--" + k), inicio = val("--" + k + "-inicio");
  if (!build && !inicio) continue;
  if (build && inicio) fail("--" + k + " y --" + k + "-inicio son excluyentes.");
  if (app?.[k]) fail(appId + " ya declara «" + k + "» (" + app[k].inicio + "): no se pisa. Edita proyecto.json si quieres cambiarla.");
  if (build) {
    const src = resolve(cwd, build);
    if (!existsSync(join(src, "index.html"))) fail("--" + k + ": no hay index.html en " + src + ". ¿Es la carpeta del build?");
    const dst = join(pdir, k, appId);
    if (existsSync(dst)) fail("Ya existe proyectos/" + pid + "/" + k + "/" + appId + ": no se pisa.");
    copias.push([src, dst]);
    cambios.push([k, { inicio: k + "/" + appId + "/index.html" }]);
  } else {
    const ruta = inicio.replace(/^\.\//, "");
    if (!existsSync(resolve(pdir, ruta.split(/[?#]/)[0]))) fail("--" + k + "-inicio: no existe " + resolve(pdir, ruta.split(/[?#]/)[0]) + " (la ruta es relativa a proyectos/" + pid + "/).");
    cambios.push([k, { inicio: ruta }]);
  }
}
// Regla 24: toda app declara su SDK; sin --sdk hereda el de demo.json.
const demoJson = join(dir, "demo.json"), sdkDemo = existsSync(demoJson) ? JSON.parse(readFileSync(demoJson, "utf8")).sdk : null;
const sdk = val("--sdk") || (nueva || !app.sdk ? sdkDemo : null);
if (sdk && !SDKS.includes(sdk)) fail("--sdk «" + sdk + "»: usa original, react o stencil.");
if (nueva && !sdk) fail("Falta --sdk (y demo.json no trae uno): original = como viene · react · stencil (recomendado). Regla 24.");
if (!nueva && sdk && app.sdk && app.sdk !== sdk && val("--sdk")) fail(appId + " ya declara sdk «" + app.sdk + "»: no se pisa. Edita proyecto.json si de verdad cambia.");
if (!cambios.length && !(val("--nombre") && !nueva) && !(sdk && !nueva && !app.sdk)) fail(USO);

if (nueva) { app = { id: appId, nombre: val("--nombre") || appId, sdk }; proyecto.apps.push(app); }
else if (sdk && !app.sdk) app.sdk = sdk;
else if (val("--nombre")) app.nombre = val("--nombre");
for (const [src, dst] of copias) { mkdirSync(dirname(dst), { recursive: true }); cpSync(src, dst, { recursive: true }); }
for (const [k, v] of cambios) app[k] = v;
writeFileSync(archivo, JSON.stringify(proyecto, null, 2) + "\n");

const { avisos } = registrarProyectos(dir);
console.log((nueva ? "Agregada" : "Completada") + ": " + pid + "/" + appId + (cambios.length ? "  ·  " + cambios.map(([k, v]) => k + " → " + v.inicio).join("  ·  ") : ""));
for (const v of avisos) console.log("  aviso · " + v);
