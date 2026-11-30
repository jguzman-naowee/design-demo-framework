/* Agrega un proyecto vacío a esta copia: proyectos/<id>/proyecto.json. No pisa uno existente.
   Uso: npm run new-proyecto -- <id> --nombre "X" [--fase "Fase 1"] [--etiqueta "Cliente"] */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { registrarProyectos } from "./registrar.mjs";

const dir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const a = process.argv.slice(2);
const val = (f) => (a.includes(f) ? a[a.indexOf(f) + 1] : null);
const fail = (m) => { console.error(m); process.exit(1); };

const id = a[0] && !a[0].startsWith("--") ? a[0] : null;
if (!id || !/^[a-z0-9-]+$/.test(id) || !val("--nombre")) fail('Uso: npm run new-proyecto -- <id-en-kebab> --nombre "Texto" [--fase "Fase 1"] [--etiqueta "Cliente"]');
const pdir = join(dir, "proyectos", id);
if (existsSync(join(pdir, "proyecto.json"))) fail("Ya existe proyectos/" + id + "/proyecto.json: no se pisa.");

const motor = JSON.parse(readFileSync(join(dir, "motor", "motor.json"), "utf8"));
const proyecto = {
  $schema: "../../motor/schema/proyecto.schema.json",
  motor: motor.contrato,
  nombre: val("--nombre"),
  fase: val("--fase") || "",
  etiqueta: val("--etiqueta") || "",
  descripcion: "",
  roles: [],
  capacidades: [],
  apps: [],
  docs: { fases: [] }
};
mkdirSync(pdir, { recursive: true });
writeFileSync(join(pdir, "proyecto.json"), JSON.stringify(proyecto, null, 2) + "\n");

const { proyectos, avisos } = registrarProyectos(dir);
console.log("Listo: proyectos/" + id + "/proyecto.json  ·  proyectos: " + proyectos.map((p) => p.id).join(", "));
for (const v of avisos) console.log("  aviso · " + v);
console.log("Siguiente: npm run new-app -- " + id + " <app> --web <build> | --mobile <build>");
