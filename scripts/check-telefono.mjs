/* Regla 26: la app móvil dentro del teléfono se maqueta a 390 px, con la ventana baja o alta (DC-205).
   Mide innerWidth del iframe en headless, sin capturas. Uso: npm run check-telefono -- [--proyecto <id>] [--url <marco servido>].
   Playwright: PLAYWRIGHT=<carpeta del paquete>, el del proyecto o el global (npm i -g playwright). */
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname, resolve, relative, basename, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawn, execSync } from "node:child_process";

const marco = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const fallar = (m) => { console.error(m); process.exit(1); };
const TEL_W = 390;
const VENTANAS = [["baja", 1280, 700], ["alta", 1280, 1100]];

async function playwright() {
  const rutas = [];
  if (process.env.PLAYWRIGHT) rutas.push(pathToFileURL(join(resolve(process.env.PLAYWRIGHT), "index.mjs")).href);
  rutas.push("playwright");
  try { rutas.push(pathToFileURL(join(execSync("npm root -g", { encoding: "utf8" }).trim(), "playwright", "index.mjs")).href); } catch { /* sin npm global */ }
  for (const r of rutas) { try { const m = await import(r); const pw = m.chromium ? m : m.default; if (pw && pw.chromium) return pw; } catch { /* siguiente */ } }
  fallar("Falta playwright: «npm i -g playwright» o PLAYWRIGHT=<ruta a node_modules/playwright>.");
}

async function servir() {
  const dada = arg("url");
  if (dada) return { url: dada.replace(/\/?$/, "/"), parar() {} };
  const raiz = process.env.RAIZ ? resolve(marco, process.env.RAIZ) : basename(marco) === "marco" ? resolve(marco, "..") : marco;
  const sub = relative(raiz, marco).split(sep).join("/");
  const port = 8890 + Math.floor(Math.random() * 100);
  const p = spawn(process.execPath, [join(marco, "scripts/dev.mjs")], { env: { ...process.env, RAIZ: raiz, PORT: String(port) }, stdio: "ignore" });
  const url = "http://localhost:" + port + "/" + (sub ? sub + "/" : "");
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(url)).ok) return { url, parar: () => p.kill() }; } catch { /* aún no escucha */ }
    await new Promise((r) => setTimeout(r, 200));
  }
  p.kill(); fallar("No arrancó el servidor del marco en " + url);
}

/* El primer proyecto cuya app declara móvil (o el de --proyecto), con esa app. */
function objetivo() {
  const dir = join(marco, "proyectos"), pedido = arg("proyecto");
  const ids = readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(dir, d.name, "proyecto.json"))).map((d) => d.name);
  for (const id of pedido ? [pedido] : ids) {
    let j; try { j = JSON.parse(readFileSync(join(dir, id, "proyecto.json"), "utf8")); } catch { continue; }
    const app = (j.apps || []).find((a) => a.mobile);
    if (app) return { id, app: app.id };
  }
  fallar(pedido ? "El proyecto «" + pedido + "» no tiene una app con móvil." : "Ningún proyecto declara una app con móvil: nada que medir.");
}

const { id, app } = objetivo();
const pw = await playwright(), srv = await servir();
const nav = await pw.chromium.launch();
let malas = 0;
try {
  for (const [nombre, w, h] of VENTANAS) {
    const pg = await nav.newPage({ viewport: { width: w, height: h } });
    await pg.goto(srv.url + "proyecto/?p=" + encodeURIComponent(id) + "&app=" + encodeURIComponent(app) + "&plat=mobile", { waitUntil: "load" });
    await pg.waitForSelector(".phone .tel-vp iframe", { timeout: 10000 });
    await pg.waitForTimeout(400);
    const medida = await pg.evaluate(() => { const f = document.querySelector(".phone .tel-vp iframe"); try { return f.contentWindow.innerWidth; } catch { return null; } });
    const ok = medida === TEL_W;
    if (!ok) malas++;
    console.log((ok ? "ok    " : "FALLA ") + nombre + " " + w + "×" + h + " · innerWidth del móvil = " + medida + " (esperado " + TEL_W + ")");
    await pg.close();
  }
} finally { await nav.close(); srv.parar(); }
if (malas) fallar("check-telefono: " + malas + " ventana(s) maquetan la app móvil a un ancho distinto de " + TEL_W + " (regla 26).");
console.log("check-telefono: la app móvil se maqueta a " + TEL_W + " px en ventana baja y alta.");
