#!/usr/bin/env node
// Verifica que el motor use solo sdk-frontend-foundations: sin colores, radios, sombras ni
// familias literales; solo tokens y clases nwt-* que existan en motor/vendor/foundations/index.json.
// Uso: npm run check-sdk (sale con 1 si hay errores)  ·  import { checkSdk } from "./check-sdk.mjs"
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NOMBRES = ("aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse " +
  "chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta " +
  "darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet " +
  "deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green " +
  "greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan " +
  "lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey " +
  "lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen " +
  "mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive " +
  "olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple " +
  "rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow " +
  "springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen").split(" ");
const RE_NOMBRE = new RegExp("(?<![\\w-])(" + NOMBRES.join("|") + ")(?![\\w-])", "i");
const PROP_COLOR = /^(color|background(-color|-image)?|border(-(top|right|bottom|left|block|inline))?(-color)?|outline(-color)?|fill|stroke|box-shadow|text-shadow|caret-color|accent-color|text-decoration(-color)?|column-rule(-color)?|--.*)$/i;
const PROP_LITERAL = /^(border(-(top|bottom|start|end)-(left|right|start|end))?-radius|box-shadow|font-family|font)$/i;
const PERMITIDOS = /^(0|none|transparent|inherit|initial|unset|currentcolor)$/i;
const HEX = "#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\\w-])";
const ATRIBUTOS = /^nwt-(theme|size|variant|color|pref)(-|$)/;

// Los comentarios se vuelven espacios para no mover los números de línea.
const blanco = (m) => m.replace(/[^\n]/g, " ");
const sinComentarios = (txt, tipo) => {
  if (tipo === "css") return txt.replace(/\/\*[\s\S]*?\*\//g, blanco);
  if (tipo === "html") txt = txt.replace(/<!--[\s\S]*?-->/g, blanco);
  return txt.replace(/\/\*[\s\S]*?\*\//g, blanco).replace(/(^|[^:\\"'])\/\/[^\n]*/g, (m, a) => a + blanco(m.slice(a.length)));
};
const linea = (txt, i) => txt.slice(0, i).split("\n").length;
const sinVar = (v) => { let s = v, a; do { a = s; s = s.replace(/var\([^()]*\)/g, ""); } while (s !== a); return s; };

function archivos(dir) {
  const fuera = [path.join(dir, "motor/vendor"), path.join(dir, "motor/tokens.css")];
  const lista = [];
  const recorrer = (d, re) => {
    if (!fs.existsSync(d)) return;
    for (const n of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, n.name);
      if (fuera.some((x) => f === x || f.startsWith(x + path.sep))) continue;
      if (n.isDirectory()) recorrer(f, re); else if (re.test(n.name)) lista.push(f);
    }
  };
  recorrer(path.join(dir, "motor"), /\.(css|js)$/);
  recorrer(path.join(dir, "proyecto"), /\.(css|js|html)$/);
  if (fs.existsSync(path.join(dir, "index.html"))) lista.push(path.join(dir, "index.html"));
  return lista;
}

export function checkSdk(dir = RAIZ) {
  const errores = [], avisos = [];
  const idxRuta = path.join(dir, "motor/vendor/foundations/index.json");
  let idx = null;
  if (fs.existsSync(idxRuta)) idx = JSON.parse(fs.readFileSync(idxRuta, "utf8"));
  else avisos.push("No existe motor/vendor/foundations/index.json: corre npm run sync-foundations (no se validan tokens ni clases).");
  try {
    const mj = JSON.parse(fs.readFileSync(path.join(dir, "motor/motor.json"), "utf8"));
    if (idx && mj.foundations !== idx.version) avisos.push("motor.json.foundations (" + mj.foundations + ") no coincide con el snapshot (" + idx.version + ").");
  } catch (e) { avisos.push("No se pudo leer motor/motor.json."); }
  const tokens = new Set(idx ? idx.tokens : []), hooks = new Set(idx ? idx.hooks || [] : []), clases = new Set(idx ? idx.clases : []);

  const nombres = (rel, txt) => {
    for (const m of txt.matchAll(/--naowee-[a-z0-9-]*/g)) errores.push(rel + ":" + linea(txt, m.index) + " usa el prefijo viejo " + m[0]);
    if (!idx) return;
    // Un hook (lo leen los componentes con fallback) se puede declarar o leer con fallback, nunca leer pelado.
    for (const m of txt.matchAll(/--naotech-[a-z0-9-]+(?=(\s*[:,])?)/g)) {
      if (tokens.has(m[0]) || (hooks.has(m[0]) && m[1])) continue;
      errores.push(rel + ":" + linea(txt, m.index) + (hooks.has(m[0]) ? " hook sin declarar ni fallback (resuelve vacío): " : " token inexistente en foundations " + idx.version + ": ") + m[0]);
    }
    for (const m of txt.matchAll(/(?<![\w-])nwt-[a-zA-Z0-9_-]+/g)) {
      const c = m[0].replace(/-+$/, "");
      if (!ATRIBUTOS.test(c) && !clases.has(c)) errores.push(rel + ":" + linea(txt, m.index) + " clase inexistente en foundations " + idx.version + ": " + c);
    }
  };

  for (const f of archivos(dir)) {
    const rel = path.relative(dir, f), ext = path.extname(f).slice(1);
    const txt = sinComentarios(fs.readFileSync(f, "utf8"), ext);
    const mal = (i, msg) => errores.push(rel + ":" + linea(txt, i) + " " + msg);
    nombres(rel, txt);
    for (const m of txt.matchAll(/(?<![\w-])(rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/gi)) mal(m.index, "color literal " + m[0] + "…)");
    // En JS/HTML un #hex cuenta tras «:», espacio, coma o paréntesis (no ids ni &#39;); en CSS, en los valores.
    if (ext !== "css") for (const m of txt.matchAll(new RegExp("(?<=[:\\s,(])" + HEX, "gi"))) mal(m.index, "color literal " + m[0]);
    const reDecl = ext === "css" ? /([-\w]+)\s*:\s*([^;{}]+)(?=[;}])/g : /([-\w]+)\s*:\s*([^;{}"'<>]+)(?=[;}"'])/g;
    for (const m of txt.matchAll(reDecl)) {
      const prop = m[1], val = m[2].trim(), limpio = sinVar(val).replace(/!important/i, "").trim();
      if (ext === "css" && new RegExp(HEX, "i").test(val)) mal(m.index, prop + " con color literal: " + val);
      if (PROP_COLOR.test(prop) && RE_NOMBRE.test(limpio)) mal(m.index, prop + " con color por nombre: " + val);
      if (PROP_LITERAL.test(prop) && !/var\(/.test(val) && !PERMITIDOS.test(limpio)) mal(m.index, prop + " con valor literal: " + val);
    }
  }

  // El traductor solo puede definir alias a foundations.
  const tc = path.join(dir, "motor/tokens.css");
  if (fs.existsSync(tc)) {
    const txt = sinComentarios(fs.readFileSync(tc, "utf8"), "css");
    nombres("motor/tokens.css", txt);
    for (const m of txt.matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)) {
      const v = m[2].trim();
      if (!/^var\(--naotech-[a-z0-9-]+\)$/.test(v) && !PERMITIDOS.test(v)) errores.push("motor/tokens.css:" + linea(txt, m.index) + " " + m[1] + " debe ser var(--naotech-…), no «" + v + "»");
    }
  } else errores.push("Falta motor/tokens.css.");
  return { errores, avisos };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { errores, avisos } = checkSdk(process.env.RAIZ ? path.resolve(process.env.RAIZ) : RAIZ);
  avisos.forEach((a) => console.log("aviso: " + a));
  errores.forEach((e) => console.log("error: " + e));
  console.log(errores.length ? errores.length + " error(es)" : "check-sdk: 0 errores" + (avisos.length ? ", " + avisos.length + " aviso(s)" : ""));
  process.exit(errores.length ? 1 : 0);
}
