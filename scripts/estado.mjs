/* Estado de una copia del marco en pocas líneas: motor, foundations, SDK, proyectos, pendientes y git.
   Solo lectura. Uso: npm run estado [-- --todas] */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { base, plantillaDe, esMisma, leerMotor, cmpVer, git, correrCheckSdk, registrarEn } from "./update-motor.mjs";

const leerJson = (f) => { try { return JSON.parse(readFileSync(f, "utf8")); } catch { return null; } };
const versionDe = (x) => (x == null ? null : typeof x === "string" ? x : x.version || x.foundations?.version || null);

function foundations(dir, motor) {
  const snap = versionDe(leerJson(join(dir, "motor", "vendor", "foundations", "index.json"))) || versionDe(motor?.foundations);
  const candidatos = [process.env.FOUNDATIONS, join(dir, "..", "sdk-frontend-foundations"), join(homedir(), "Naowee", "sdk-frontend-foundations")].filter(Boolean);
  const clon = candidatos.map((c) => resolve(c)).find((c) => existsSync(join(c, "package.json")));
  return { snapshot: snap, local: clon ? leerJson(join(clon, "package.json"))?.version || null : null, clon: clon || null };
}

function pendientesDoc(dir) {
  const f = join(dir, "docs", "PROYECTOS.md");
  if (!existsSync(f)) return [];
  const t = readFileSync(f, "utf8").split("\n");
  const i = t.findIndex((l) => /^## Pendiente/.test(l));
  if (i < 0) return [];
  const out = [];
  for (const l of t.slice(i + 1)) { if (/^## /.test(l)) break; if (/^[-*] /.test(l)) out.push(l.slice(2).trim()); }
  return out;
}

/* Los casos son JS que llena window.CASOS: se evalúan aislados, sin acceso al proceso. */
function casosConFalta(dir, proyectos) {
  const out = [], errores = [];
  for (const p of proyectos) for (const a of p.apps || []) {
    let casos = Array.isArray(a.casos) ? a.casos : null;
    if (typeof a.casos === "string") {
      const f = join(dir, "proyectos", p.id, a.casos);
      if (!existsSync(f)) continue;
      const ctx = { window: {} };
      try { vm.runInNewContext(readFileSync(f, "utf8"), ctx, { filename: f, timeout: 1000 }); casos = ctx.window.CASOS || []; } catch (e) { errores.push(p.id + "/" + a.id + ": " + e.message); continue; }
    }
    for (const c of casos || []) if (c && String(c.falta || "").trim()) out.push(p.id + "/" + a.id + "#" + c.id);
  }
  return { out, errores };
}

function estadoGit(dir) {
  if (git(dir, ["rev-parse", "--is-inside-work-tree"]) !== "true") return null;
  const rama = git(dir, ["branch", "--show-current"]) || "(HEAD suelto)";
  const sucios = (git(dir, ["status", "--porcelain"]) || "").split("\n").filter(Boolean).length;
  const upstream = git(dir, ["rev-parse", "--abbrev-ref", "@{u}"]);
  const sinSubir = upstream ? Number(git(dir, ["rev-list", "--count", "@{u}..HEAD"]) || 0) : null;
  return { rama, sucios, upstream, sinSubir };
}

export function demosDe(raiz = join(homedir(), "Naowee")) {
  const out = [];
  if (!existsSync(raiz)) return out;
  for (const d of readdirSync(raiz, { withFileTypes: true }).filter((x) => x.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    for (const sub of ["", "marco"]) {
      const dir = join(raiz, d.name, sub);
      const m = existsSync(join(dir, "motor", "motor.json")) ? leerMotor(dir) : null;
      if (m) out.push({ nombre: sub ? d.name + "/marco" : d.name, dir, version: m.version });
    }
  }
  return out;
}

export async function estado(dir = base, { todas = false } = {}) {
  const motor = leerMotor(dir);
  const plantilla = plantillaDe();
  const esPlantilla = esMisma(dir, plantilla);
  const mp = esPlantilla ? motor : leerMotor(plantilla);
  const reg = (await registrarEn(dir, false)) || { proyectos: [], avisos: ["registrar.mjs no disponible"] };
  const casos = casosConFalta(dir, reg.proyectos);
  const e = {
    dir,
    motor: { version: motor?.version || null, contrato: motor?.contrato || null, plantilla: mp ? { dir: plantilla, version: mp.version } : null, esPlantilla },
    foundations: foundations(dir, motor),
    sdk: await correrCheckSdk(dir),
    registrar: { proyectos: reg.proyectos.map((p) => p.id), avisos: reg.avisos },
    pendientes: { doc: pendientesDoc(dir), casos: casos.out, erroresCasos: casos.errores },
    git: estadoGit(dir)
  };
  if (todas && mp) e.demos = demosDe().map((d) => ({ ...d, atras: cmpVer(d.version, mp.version) < 0, esPlantilla: esMisma(d.dir, plantilla) }));
  e.hacer = queHacer(e);
  return e;
}

function queHacer(e) {
  const h = [];
  const { motor: m, foundations: f, sdk, git: g } = e;
  if (!m.esPlantilla && m.plantilla && m.version && cmpVer(m.version, m.plantilla.version) < 0) h.push("npm run update-motor");
  if (f.local && f.snapshot !== f.local) h.push(m.esPlantilla ? "npm run sync-foundations" : "foundations se sincroniza en la plantilla; aquí llega con update-motor");
  if (sdk && !sdk.error && sdk.errores) h.push("npm run check-sdk");
  if (e.registrar.avisos.length) h.push("revisar proyecto.json y npm run registrar");
  if (g && g.sucios) h.push("commitear (" + g.sucios + " archivo" + (g.sucios === 1 ? "" : "s") + " sin commit)");
  if (g && g.sinSubir) h.push("subir " + g.sinSubir + " commit(s) cuando quieras");
  for (const d of e.demos || []) if (d.atras && !d.esPlantilla) h.push("cd " + d.dir + " && npm run update-motor");
  return h;
}

export function imprimir(e) {
  const l = [];
  const { motor: m, foundations: f, sdk, registrar: r, pendientes: p, git: g } = e;
  if (!m.version) l.push("motor:        sin motor/motor.json (copia anterior al motor)");
  else if (m.esPlantilla) l.push("motor:        v" + m.version + " · contrato v" + m.contrato + " · esta es la plantilla");
  else if (!m.plantilla) l.push("motor:        v" + m.version + " · no encuentro la plantilla (PLANTILLA=<carpeta>)");
  else {
    const c = cmpVer(m.version, m.plantilla.version);
    l.push("motor:        v" + m.version + " · plantilla v" + m.plantilla.version + (c < 0 ? " · atrás" : c > 0 ? " · delante" : " · al día"));
  }
  l.push("foundations:  " + (f.snapshot ? "snapshot v" + f.snapshot : "sin snapshot") + " · " + (f.local ? "clon local v" + f.local : "sin clon local") + (f.local && f.snapshot === f.local ? " · al día" : ""));
  l.push("check-sdk:    " + (!sdk ? "aún no existe" : sdk.error ? "no corrió (" + sdk.error + ")" : sdk.errores + " error(es) · " + sdk.avisos + " aviso(s)"));
  l.push("proyectos:    " + (r.proyectos.join(", ") || "(ninguno)") + " · " + r.avisos.length + " aviso(s)" + (r.avisos.length ? ": " + r.avisos.slice(0, 3).join(" | ") + (r.avisos.length > 3 ? " | …" : "") : ""));
  l.push("pendientes:   " + p.doc.length + " en PROYECTOS.md · " + p.casos.length + " caso(s) con falta" + (p.casos.length ? " (" + p.casos.slice(0, 4).join(", ") + (p.casos.length > 4 ? ", …" : "") + ")" : "") + (p.erroresCasos.length ? " · " + p.erroresCasos.length + " archivo(s) de casos no cargan" : ""));
  l.push("git:          " + (!g ? "no es repo git" : g.rama + " · " + g.sucios + " sin commit · " + (g.upstream ? g.sinSubir + " sin subir a " + g.upstream : "sin upstream")));
  for (const d of e.demos || []) l.push("  " + (d.atras ? "atrás  " : "al día ") + "v" + d.version + "  " + d.nombre + (d.esPlantilla ? " (plantilla)" : ""));
  l.push("Qué hacer:    " + (e.hacer.length ? e.hacer.join(" · ") : "nada"));
  return l.join("\n");
}

if (process.argv[1] && esMisma(process.argv[1], fileURLToPath(import.meta.url))) {
  console.log(imprimir(await estado(base, { todas: process.argv.includes("--todas") })));
}
