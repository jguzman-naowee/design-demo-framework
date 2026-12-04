# Plan · Documentación generada por el marco

Estado: **en curso**. Fases 1 y 2 (Flujos, Historias, Superficie y el catálogo de vistas) hechas en el motor 1.2.0 (2026-12-01); Flujos solo en modo Vistas (sin carriles de lógica ni «Recorrer»); el resto sigue como propuesta. Fecha: 2026-11-30. Toca el motor y el contrato: hay que coordinarlo con
quien lleva el ciclo de vida del motor antes de implementar.

> Demo A y demo B son dos demos previas con formatos de datos distintos; sus nombres reales no se citan acá.

## Qué se busca

Que cada demo arme su documentación con secciones numeradas (las 9 de una demo previa como punto de partida), y que el marco la **pinte
desde datos**: lo que ya sabe lo genera solo, y lo que es decisión de producto se escribe una vez en JSON y el
marco lo presenta igual en todas las demos.

La pieza que la hace potente es un **catálogo de vistas**, declarado una sola vez. Historias, superficie, flujos,
responsive, casos y cambios apuntan a esas vistas. El resultado es un grafo de trazabilidad:

```
HU-01 ──► flujo «Registro individual» ──► nodo «Diligencia B» ──► vista registrar (en vivo, con rol y escenario)
                                                                     ├─ responsive 375 · 768 · 1280
                                                                     ├─ caso «Registrar un infractor» (si hay selectores)
                                                                     └─ cambios que la tocaron
```

Desde cualquier punto se llega a los demás: desde una HU, a sus flujos y vistas; desde una vista, a las HU que la
piden y a cómo se ve en cada ancho.

> Corrección a lo que dije antes: Superficie **no** se autogenera de `apps × plataformas`. El marco solo conoce el
> `inicio` de cada app, no sus pantallas. Lo que se genera es la presentación; la lista de vistas se declara en el
> catálogo.

## Tipos de sección (las 9 de una demo previa como base)

| # | Sección | Fuente | Qué hace el marco | Quién escribe |
|---|---|---|---|---|
| 01 | Para qué existe | `docs/trabajos.json` (JTBD) | Pinta y enlaza cada trabajo a sus HU y flujos | Producto |
| 02 | Historias | `docs/historias.json` | Pinta, filtra por rol y enlaza a vistas y flujos | Producto, o importadas de Jira (ver abajo) |
| 03 | Roles | `proyecto.json → roles, capacidades` | **Todo** (ya existe como vista) | — |
| 04 | Superficie | `docs/vistas.json` (catálogo) | Agrupa, miniatura en vivo de cada vista, roles, HU | Producto: qué vistas hay y para qué |
| 05 | Flujos | `docs/flujos.json` + catálogo | Mapa con lógica y vistas en vivo; «Recorrer» | Producto: pasos, reglas, errores |
| 06 | Datos | `docs/datos.json` | Pinta campos, obligatoriedad y catálogos | Producto / dev |
| 07 | Base técnica | `docs/tecnica.json` | Pinta alcance, decisiones y piezas | Dev |
| 08 | Anexos | `docs/anexos.json` (+ archivos) | Lista y abre | Quien tenga el insumo |
| 09 | Responsive | catálogo + `docs/responsive.json` | Capturas a 375 · 768 · 1280 por vista (script) | Hallazgos y decisiones: diseño |

Las secciones 03, 04, 05 y 09 son las que más ganan: hoy se escriben a mano y aquí salen del catálogo.

## Contrato (aditivo: sigue siendo `motor: 1`)

Todo es opcional. `proyecto.json` sigue siendo la única entrada (regla 11); los JSON de documentación son
**archivos referenciados**, como `casos`, y la vista los carga al abrirse. No se incrustan en `proyectos/index.js`,
porque la portada lo carga para todos los proyectos y las fuentes de la demo A pesan 40–60 KB cada una.

```json
"docs": {
  "vistas": "docs/vistas.json",
  "fases": [
    { "id": "f1", "nombre": "Fase 1", "actual": true, "pestanas": [
      { "id": "flujos", "etiqueta": "Flujos", "seccion": "flujos", "fuente": "docs/flujos.json" },
      { "id": "acta",   "etiqueta": "Acta",   "url": "docs/acta.html" }
    ] }
  ]
}
```

- Una pestaña con `url` funciona como hoy (compatibilidad total).
- Una pestaña con `seccion` la pinta el marco desde `fuente`.
- Las fases se quedan: la fase 2 tendrá otros flujos y otras HU.
- `registrar` avisa si una `fuente` no existe y si un flujo o una HU apunta a una vista que no está en el catálogo.
- El schema (`motor/schema/proyecto.schema.json`) suma `docs.vistas`, `pestanas[].seccion` y `pestanas[].fuente`;
  cada fuente tiene su propio schema en `motor/schema/docs/`.

### Catálogo de vistas · `docs/vistas.json`

```json
{
  "grupos": [{ "id": "gestion", "titulo": "Gestión" }],
  "vistas": {
    "registrar": {
      "grupo": "gestion", "titulo": "Registrar infractor",
      "app": "app-1", "plataforma": "web", "rol": "profesional",
      "ruta": "#/control-acceso/infractores/nuevo", "query": { "v": "archivo:errores" },
      "para": "…", "contiene": ["…"], "acciones": ["…"], "estados": ["…"], "hu": ["HU-01"]
    }
  }
}
```

`query` es un paso directo de parámetros (la demo B maneja sus pantallas con `?p=` y `?v=hoy:…`, no
solo con rol y escenario). Con `app` + `plataforma` + `rol` + `escenario` + `ruta` + `query` el marco arma la
URL exacta, igual que hoy en la vista Demo.

### Historias · `docs/historias.json` (con o sin Jira)

Un solo formato, venga de donde venga. **El id es local** (`HU-01`); Jira es un dato opcional, nunca el id.

```json
{
  "origen": { "fuente": "jira | documento | manual", "detalle": "HU-00.0 v01 · aprobada por …", "sincronizado": "2026-11-30" },
  "grupos": [{ "id": "parametrizacion", "titulo": "Parametrización de cupos" }],
  "historias": [{
    "id": "HU-01", "grupo": "parametrizacion", "rol": "admin", "titulo": "…",
    "como": "…", "quiero": "…", "para": "…",
    "texto": "…",
    "criterios": [["dado …", "cuando …", "entonces …"], "o un criterio en texto libre"],
    "jira": "ABC-1", "adjuntos": ["Anexo_V1.xlsx"], "vistas": ["a1", "a3"]
  }]
}
```

- **Sin Jira:** se escribe a mano o desde un documento (`origen.fuente: "documento"`). Nada se rompe ni se ve a medias.
- **Dos salidas, una fuente:** desde el motor 1.1.0 el panel de la demo ya lista `docs.historias` filtradas por rol; la sección Historias de Documentación las pintará desde el mismo archivo.
- **Con Jira:** el skill `jira` **importa una foto** al mismo JSON y anota `sincronizado`. La página nunca llama a
  Jira en vivo (regla 9: estático). Reimportar respeta lo escrito a mano (`vistas`, agrupación).
- `como/quiero/para` **o** `texto`; criterios en tripleta Gherkin **o** en texto. Cubre los dos formatos reales:
  la demo A (estructurado, tripletas) y la demo B (historia en una línea, criterios en texto, adjuntos).
- La URL base de Jira va en `demo.json → jira`, no en el motor (hoy la demo A la tiene fija en `entrega.js`: eso es
  hardcodear un tenant). Sin `jira` configurado, la clave se muestra como texto, sin enlace.

### Flujos · `docs/flujos.json` (lógica + vistas)

Junta las dos mitades que ya existen: la **lógica** de la demo A (carriles, nodos tipados, aristas con etiqueta,
camino feliz, errores, vacíos, reglas) y las **vistas en vivo** de la demo B (cada nodo es una
pantalla real, con variantes y ramas).

```json
{
  "estados": { "registro": { "titulo": "Estado del registro", "rutas": [["Recibido", "Validado"]] } },
  "flujos": [{
    "id": "registro-individual", "titulo": "Registro individual", "roles": ["profesional", "coordinador"], "hu": ["HU-01"],
    "carriles": [{ "id": "usuario", "titulo": "Profesional o coordinador" }, { "id": "sistema", "titulo": "Sistema" }],
    "nodos": [
      { "id": "n1", "tipo": "inicio",   "carril": "usuario", "t": "Pulsa «Registrar infractores»", "vista": "gestion" },
      { "id": "n3", "tipo": "decision", "carril": "usuario", "t": "¿Era menor en la fecha de los hechos?" },
      { "id": "n7", "tipo": "error",    "carril": "sistema", "t": "Marca el error junto al campo", "vista": "registrar-errores" }
    ],
    "aristas": [
      { "de": "n1", "a": "n2", "tipo": "accion", "et": "Registrar", "sel": "[data-accion=registrar]" },
      { "de": "n3", "a": "n4", "et": "Sí" }
    ],
    "pasos": ["…"], "errores": ["…"], "vacios": ["…"], "reglas": ["…"], "tec": "…"
  }]
}
```

- Tipos de nodo: `inicio · paso · decision · error · estado · vista`. `vista` es **opcional**: un nodo del
  sistema puede no tener pantalla.
- Un nodo con `vista` muestra la miniatura en vivo; al hacer clic, la abre en la vista Demo con su rol, escenario y ruta.
- **«Recorrer» solo donde se puede**: si las aristas del camino tienen `sel`, el marco arma el caso y lo corre con
  el motor de casos actual (reglas 3 y 4: navegación real, `goto` solo al inicio). Sin `sel`, el nodo solo abre la
  vista. No se promete que todo flujo se recorra.
- Modos del mapa: **Lógica** (carriles), **Vistas** (lienzo con miniaturas) y **Ambos** (cada nodo con su miniatura).
- Las miniaturas cargan solo cuando se ven y con un tope a la vez, como en la demo B.

### Comprobación contra datos reales

| Dato de origen | Dónde queda | ¿Se pierde algo? |
|---|---|---|
| Demo A `grafo.carriles` `[["Profesional…", 0, 1]]` | `carriles[]` (el rango de filas lo calcula el marco) | No |
| Demo A `grafo.nodos` `["n3","decision",0,2,"¿…?"]` | `nodos[]` con `tipo`, `carril`, `t`; la posición la calcula el marco | No (la posición fija pasa a ser opcional: `pos`) |
| Demo A `aristas` `["n3","n4","Sí"]` | `aristas[]` con `et` | No |
| Demo A `pasos/errores/vacios/reglas/origen/ruta` | iguales; `origen` → `hu` | No |
| Demo A `estados.*.rutas` | `estados` | No |
| Demo B `p`, `v` | vista del catálogo con `query: { p, v }` | No |
| Demo B `de`, `rel: 'accion'`, `et` | `aristas[]` con `tipo: "accion"` | No |
| Demo B `principal`, `aparte` | `nodos[].camino: "principal" \| "aparte"` | No |
| Demo B `hu`, `d`, `tec` | `hu`, `d`, `tec` en el nodo | No |

## Qué sigue siendo trabajo humano

- Escribir qué hace cada vista, los pasos, reglas y errores, los JTBD, los datos y la base técnica.
- En Responsive, las capturas son automáticas (un script al documentar, como `medir-responsive.mjs` de la demo A,
  nunca en vivo); los hallazgos y las decisiones los escribe diseño.
- Poner `sel` en las aristas que se quieran recorrer.

## Fases de implementación

1. **Catálogo de vistas + Flujos** (el mayor valor; ya hay dos prototipos de los que partir).
2. **Superficie e Historias** sobre el catálogo, con el import de Jira en el skill `jira` y el enlace configurable.
3. **Responsive**: script de capturas por vista y ancho + hallazgos.
4. **Para qué existe, Datos, Base técnica, Anexos**: plantillas de presentación.
5. **Traducir al migrar**: toda demo que entra al marco traduce sus datos (no su app) al formato del marco.
   Importadores por origen conocido (`npm run importar -- <origen> <ruta>`); para formatos desconocidos,
   traducción guiada por el skill `montar-demo`, validada por el schema y los avisos de `registrar`. Mientras no
   se traduce, la sección sigue como pestaña con `url`.
6. **Migrar la demo A** como prueba: sus `docs/model/*.json` pasan al formato nuevo y se borran los `gen-*.py`.

Todo se pinta en el navegador desde JSON, como ya hace `proyecto/proyecto.js`, sin generadores en Python. Mapa y
SVG solo con tokens (`check-sdk` en 0). Es una versión **menor** del motor (función nueva, contrato intacto).

## Decisiones (Jorge, 2026-11-30)

1. **Secciones libres por demo.** El motor ofrece un catálogo de tipos de sección (las 9 de una demo previa más Cambios);
   cada proyecto elige cuáles usa, su orden y su etiqueta en `docs.fases[].pestanas[]`. `new-demo` arranca con las
   9 de una demo previa como punto de partida, que se pueden quitar, reordenar o renombrar. La numeración sale del orden declarado.
2. **Las secciones declaradas se ven siempre.** Si una no tiene fuente todavía, muestra «Sin X» en vez de ocultarse.
3. **Los casos salen de los flujos** cuando sus aristas tienen `sel`; `casos/<app>.js` queda para lo que no es un flujo.
