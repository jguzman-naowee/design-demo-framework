#!/usr/bin/env node
// Copia de sdk-frontend-foundations solo lo que el motor usa: styles.css, components.css,
// la fuente elegida en motor.json → fuente (o la del tema por defecto) y la de iconos. Sin red ni npm.
// Uso: npm run sync-foundations   ·   FOUNDATIONS=<ruta> npm run sync-foundations
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ORIGEN = path.resolve(RAIZ, process.env.FOUNDATIONS || "../sdk-frontend-foundations");
const DEST = path.join(RAIZ, "motor/vendor/foundations");
const fallo = (m) => { console.error("sync-foundations: " + m); process.exit(1); };

const pkgRuta = path.join(ORIGEN, "package.json");
if (!fs.existsSync(pkgRuta)) fallo("no encuentro foundations en " + ORIGEN + " (usa FOUNDATIONS=<ruta>)");
const { version } = JSON.parse(fs.readFileSync(pkgRuta, "utf8"));
const leer = (rel) => {
  const f = path.join(ORIGEN, rel);
  if (!fs.existsSync(f)) fallo("falta " + rel + " en foundations (¿sin construir? corre su npm run build)");
  return fs.readFileSync(f, "utf8");
};
const styles = leer("dist/styles.css"), components = leer("dist/components.css");

// La familia por defecto sale de typographics: --naotech-sdk-font-family-base: -naotech-sdk-<nombre>.
const porDefecto = (styles.match(/--naotech-sdk-font-family-base:\s*-naotech-sdk-([a-z-]+)/) || [])[1];
if (!porDefecto) fallo("no encuentro --naotech-sdk-font-family-base en styles.css");
const mj = path.join(RAIZ, "motor/motor.json");
// motor.json → fuente elige otra de las fuentes de foundations (fonts/<nombre>.scss), como su import.
const base = JSON.parse(fs.readFileSync(mj, "utf8")).fuente || porDefecto;
const scssFuente = leer("fonts/" + base + ".scss");
const familia = (styles.match(/--naotech-sdk-font-family:\s*([^;]+);/) || [])[1];
if (!familia) fallo("no encuentro --naotech-sdk-font-family en styles.css");
const eleccion = ":root {\n  --naotech-sdk-font-family-base: -naotech-sdk-" + base + ";\n}";

// Los @font-face del .scss usan rutas del paquete npm; se reescriben a relativas a esta carpeta.
const caras = (scssFuente.match(/@font-face\s*{[^}]*}/g) || [])
  .map((b) => b.replace(/url\('@naowee-tech\/sdk-frontend-foundations\/fonts\/([^']+)'\)/g, "url('fonts/$1')"));
if (!caras.length) fallo("fonts/" + base + ".scss no trae @font-face");
const archivosFuente = [...new Set(caras.join("\n").match(/fonts\/[^')]+/g))];

const iconos = "fonts/icons/naotech-icons.woff";
const caraIconos = "@font-face {\n  font-family: -naotech-icons;\n  src: url('" + iconos + "') format('woff');\n  font-weight: normal;\n  font-style: normal;\n  font-display: block;\n}";

fs.rmSync(DEST, { recursive: true, force: true });
fs.mkdirSync(DEST, { recursive: true });
for (const rel of [...archivosFuente, iconos]) {
  const src = path.join(ORIGEN, rel);
  if (!fs.existsSync(src)) fallo("falta " + rel);
  fs.mkdirSync(path.dirname(path.join(DEST, rel)), { recursive: true });
  fs.copyFileSync(src, path.join(DEST, rel));
}
const cabecera = "/* sdk-frontend-foundations " + version + " · copiado por scripts/sync-foundations.mjs: no editar a mano */\n";
fs.writeFileSync(path.join(DEST, "styles.css"), cabecera + styles + "\n/* Fuentes (" + base + " e iconos) con rutas relativas */\n" + caras.join("\n") + "\n" + caraIconos + "\n" + (base !== porDefecto ? eleccion + "\n" : ""));
// fuente.css: solo la tipografía, para las páginas que no cargan styles.css (web/ y mobile/).
fs.writeFileSync(path.join(DEST, "fuente.css"), cabecera + caras.join("\n") + "\n:root {\n  --naotech-sdk-font-family-base: -naotech-sdk-" + base + ";\n  --naotech-sdk-font-family: " + familia.trim() + ";\n}\n");
fs.writeFileSync(path.join(DEST, "components.css"), cabecera + components);

const unicos = (re, txt) => [...new Set([...txt.matchAll(re)].map((m) => m[1]))].sort();
const tokens = unicos(/(--naotech-[a-z0-9-]+)\s*:/g, styles + "\n" + components);
const clases = unicos(/\.(nwt-[a-zA-Z0-9_-]+)/g, components);
// Hooks: variables que los componentes leen con fallback (var(--naotech-x, …)) y nadie declara.
const hooks = unicos(/var\(\s*(--naotech-[a-z0-9-]+)\s*,/g, components).filter((t) => !tokens.includes(t));
fs.writeFileSync(path.join(DEST, "index.json"), JSON.stringify({ version, tokens, clases, hooks }, null, 2) + "\n");

// Solo se toca el valor de "foundations": el resto del JSON queda byte a byte.
const txt = fs.readFileSync(mj, "utf8");
const nuevo = /"foundations"\s*:\s*(null|"[^"]*")/.test(txt)
  ? txt.replace(/("foundations"\s*:\s*)(null|"[^"]*")/, '$1"' + version + '"')
  : txt.replace(/{\s*\n/, (m) => m + '  "foundations": "' + version + '",\n');
if (nuevo !== txt) fs.writeFileSync(mj, nuevo);

console.log("foundations " + version + " → motor/vendor/foundations (" + tokens.length + " tokens, " + hooks.length + " hooks, " + clases.length + " clases, fuente " + base + (base !== porDefecto ? ", foundations trae " + porDefecto : "") + ")");
