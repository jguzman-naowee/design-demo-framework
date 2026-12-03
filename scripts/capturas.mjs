/* Capturas de las previas (Superficie, Flujos, Responsive) en proyectos/<id>/capturas/: la documentación no carga la demo en vivo.
   Uso: npm run capturas -- [--proyecto <id>] [--faltantes] [--url <marco servido>] [--escala 0.5]. Sin --url levanta dev.mjs.
   Playwright: PLAYWRIGHT=<carpeta del paquete>, el del proyecto o el global (npm i -g playwright). */
import { mkdirSync, writeFileSync, readdirSync, readFileSync, unlinkSync, existsSync } from "node:fs";
import { join, dirname, resolve, relative, basename, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawn, execSync } from "node:child_process";
import { createHash } from "node:crypto";

const marco = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const fallar = (m) => { console.error(m); process.exit(1); };

async function playwright() {
  const rutas = [];
  if (process.env.PLAYWRIGHT) rutas.push(pathToFileURL(join(resolve(process.env.PLAYWRIGHT), "index.mjs")).href);
  rutas.push("playwright");
  try { rutas.push(pathToFileURL(join(execSync("npm root -g", { encoding: "utf8" }).trim(), "playwright", "index.mjs")).href); } catch { /* sin npm global */ }
  for (const r of rutas) { try { const m = await import(r); const pw = m.chromium ? m : m.default; if (pw && pw.chromium) return pw; } catch { /* siguiente */ } }
  fallar("Falta playwright: «npm i -g playwright» o PLAYWRIGHT=<ruta a node_modules/playwright>.");
}

/* Sirve el marco con dev.mjs en un puerto libre; en un repo adaptado (<repo>/marco/) sirve el repo entero. */
async function servir() {
  const dada = arg("url");
  if (dada) return { url: dada.replace(/\/?$/, "/"), parar() {} };
  const raiz = process.env.RAIZ ? resolve(marco, process.env.RAIZ) : basename(marco) === "marco" ? resolve(marco, "..") : marco;
  const sub = relative(raiz, marco).split(sep).join("/");
  const port = 8790 + Math.floor(Math.random() * 100);
  const p = spawn(process.execPath, [join(marco, "scripts/dev.mjs")], { env: { ...process.env, RAIZ: raiz, PORT: String(port) }, stdio: "ignore" });
  const url = "http://localhost:" + port + "/" + (sub ? sub + "/" : "");
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(url)).ok) return { url, parar: () => p.kill() }; } catch { /* aún no escucha */ }
    await new Promise((r) => setTimeout(r, 200));
  }
  p.kill(); fallar("No arrancó el servidor del marco en " + url);
}

const proyectos = () => readdirSync(join(marco, "proyectos"), { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(marco, "proyectos", d.name, "proyecto.json"))).map((d) => d.name);

const pw = await playwright();
const srv = await servir();
const escala = +arg("escala", "0.5");
const solo = arg("proyecto"), faltantes = process.argv.includes("--faltantes");
const ids = solo ? [solo] : proyectos();
const navegador = await pw.chromium.launch();
try {
  for (const id of ids) {
    const pg = await navegador.newPage();
    await pg.goto(srv.url + "proyecto/?p=" + encodeURIComponent(id) + "&v=docs", { waitUntil: "domcontentloaded" });
    await pg.waitForFunction(() => window.MarcoCapturas, null, { timeout: 20000 }).catch(() => { throw new Error(id + ": el motor no expone MarcoCapturas (¿motor viejo?)."); });
    const lista = await pg.evaluate(() => window.MarcoCapturas.lista());
    await pg.close();
    if (!lista.length) { console.log(id + " · sin previas"); continue; }

    const dir = join(marco, "proyectos", id, "capturas");
    mkdirSync(dir, { recursive: true });
    const previo = join(dir, "capturas.json"), viejo = faltantes && existsSync(previo) ? JSON.parse(readFileSync(previo, "utf8")) : null;
    const items = {};
    /* --faltantes conserva las que siguen en la lista y existen; el resto se captura. */
    if (viejo) lista.forEach((it) => { const v = viejo.items && viejo.items[it.clave]; if (v && existsSync(join(dir, v.img))) items[it.clave] = v; });
    const pendientes = lista.filter((it) => !items[it.clave]);
    let hechas = 0, fallas = 0;
    /* Un contexto por tamaño, sin almacenamiento previo: la captura muestra el estado inicial de la demo. */
    const tomar = async (it) => {
      const ctx = await navegador.newContext({ viewport: { width: it.w, height: it.h }, deviceScaleFactor: escala });
      const p = await ctx.newPage(), img = createHash("sha1").update(it.clave).digest("hex").slice(0, 12) + ".jpg";
      /* Un reintento: con varias páginas a la vez, a veces la red no queda quieta a tiempo. */
      for (let intento = 1; intento <= 2; intento++) {
        try {
          await p.goto(it.src, { waitUntil: "networkidle", timeout: 45000 });
          await p.waitForTimeout(400);
          await p.screenshot({ path: join(dir, img), type: "jpeg", quality: 72, animations: "disabled" });
          items[it.clave] = { img }; hechas++; break;
        } catch (e) {
          if (intento === 2) { fallas++; console.log("\n  falla · " + it.clave + " · " + String(e.message || e).split("\n")[0]); }
        }
      }
      await ctx.close();
      process.stdout.write("\r" + id + " · " + (hechas + fallas) + "/" + pendientes.length);
    };
    const cola = pendientes.slice();
    await Promise.all(Array.from({ length: 3 }, async () => { while (cola.length) await tomar(cola.shift()); }));

    const usadas = new Set(Object.values(items).map((x) => x.img));
    readdirSync(dir).filter((f) => f.endsWith(".jpg") && !usadas.has(f)).forEach((f) => unlinkSync(join(dir, f)));
    const orden = Object.fromEntries(Object.keys(items).sort().map((k) => [k, items[k]]));
    const fecha = viejo && viejo.fecha && Object.keys(items).length > hechas ? viejo.fecha : new Date().toISOString().slice(0, 10);   // la más vieja que quede
    writeFileSync(previo, JSON.stringify({ fecha, escala, items: orden }, null, 2) + "\n");
    console.log("\r" + id + " · " + hechas + " nuevas · " + Object.keys(orden).length + "/" + lista.length + " con captura" + (fallas ? " · " + fallas + " fallaron (quedan en vivo)" : "") + " → " + relative(process.cwd(), dir));
  }
} catch (e) {
  console.error("\n" + (e.message || e)); process.exitCode = 1;
} finally {
  await navegador.close();
  srv.parar();
}
