# Versiones navegables

> **Estado:** especificación lista para implementar (14-dic-2026). No hay código todavía. Corregida tras auditarla contra tres demos reales montadas con `--sobre` (inscripción numérica, acreditaciones, COC); lo que cambió está en §14.

## 1. Qué es

Cada versión cerrada del changelog de un proyecto queda **congelada completa** y se puede **recorrer** como si fuera la actual: pantallas, navegación, menú, roles, casos, datos y documentación tal como estaban al cerrarla.

- En **Cambios**, cada versión tiene "Recorrer esta versión".
- Mientras se recorre una versión pasada, un **banner** arriba dice cuál es y de qué fecha, con "Volver a la actual" y "Copiar enlace".
- En el Cambios de una versión pasada, un **interruptor** muestra u oculta lo que vino después (atenuado y marcado como posterior).
- Comparar dos versiones dice **qué archivos y qué pantallas cambiaron**, aunque nadie lo haya anotado.

Sirve para mostrar la evolución de un flujo, recuperar cómo se veía algo que ya cambió y auditar decisiones: el cliente es el Estado y la trazabilidad pesa.

### Qué no es

- **No es un respaldo del repo**: eso es git. Es una vista navegable de lo que se mostró.
- **No es una demo viva**: una versión pasada no se arregla ni se actualiza. Si tenía un bug, lo conserva.
- **No se edita**: el changelog solo se escribe por terminal (`npm run cambio`), y siempre sobre la versión actual.

## 2. Principios

1. **La unidad es la versión de un proyecto**: el changelog vive en `proyectos/<p>/proyecto.json → cambios`.
2. **Se congela el repo entero de la demo**, no una lista de carpetas: las apps reales viven fuera del marco y traen dependencias que el marco no conoce.
3. **Una versión es una receta, no una copia**: cada archivo se guarda una sola vez; la versión es la lista de "esta ruta usa esta pieza".
4. **Todo estático**: funciona en GitHub Pages publicado desde la rama, sin servidor, sin Actions y sin git. El enrutador es un service worker.
5. **Cero cambios en las demos y en el contrato**: las apps no saben que corren en una versión pasada y `proyecto.json` no gana campos.
6. **Todo vive dentro del marco** (`<marco>/v/`): nada se escribe en el repo de la demo fuera de esa carpeta.

## 3. Vocabulario de rutas

| Nombre | Qué es | Plantilla o copia limpia | Demo con `--sobre` |
|---|---|---|---|
| **raíz** | La raíz del repo git que contiene al marco | el marco mismo | `<repo>/` |
| **marco** | Donde está `motor/motor.json` | `""` | `marco/` |

Todas las rutas de un manifiesto son **relativas a la raíz**. La raíz se obtiene con `git rev-parse --show-toplevel` desde el marco; si el marco no está en un repo, la raíz es el marco.

## 4. Qué se congela

Para la versión `X.Y.Z` del proyecto `<p>`: **todos los archivos de la raíz que git conoce o conocería** (`git ls-files --cached --others --exclude-standard`), tal como están en disco al cerrar.

Se excluye:

| Ruta | Por qué |
|---|---|
| `<marco>/v/` | El propio almacén y el enrutador. |
| `<marco>/scripts/`, `<marco>/package.json` | Herramientas de terminal; el navegador no las pide. |
| `.github/`, `.claude/`, `node_modules/` y lo que ignore `.gitignore` | No se publica. |

Consecuencias:

- **La documentación viaja sola**: `historias.json`, `flujos.json`, `vistas.json` y los `.html` de docs son parte de la foto.
- **La portada y los demás proyectos también**: la versión de `<p>` contiene el repo completo de ese momento, así que ningún enlace interno queda roto.
- **Se congela el disco, no el commit**: lo que se veía al cerrar es lo que se guarda. El manifiesto anota el commit de HEAD y si había cambios sin commitear (`sucio`). Si `sucio` es verdadero, el almacén es la única copia de esa versión.

**No se puede congelar** (y `cerrar` lo avisa, sin frenar):

- **Apps con `proxy`**: son micro-frontends servidos por un dev server, sin archivos estáticos. En la versión pasada esa app no abre.
- **Recursos externos** por URL absoluta (COC carga Google Fonts): salen siempre en su versión de hoy. Si importa, se traen al repo.

## 5. Las piezas

```
<marco>/v/
  index.html                    ← entrada: instala el enrutador y redirige        (motor)
  sw.js                         ← enrutador (service worker), alcance <marco>/v/   (motor)
  version.js                    ← banner + aislamiento del estado                  (motor)
  _/objetos/a3/a3f9c2e1….js     ← cada archivo, una vez: huella sha-256 + extensión (contenido)
  _/<p>/indice.json             ← versiones navegables del proyecto                (contenido)
  _/<p>/X.Y.Z.json              ← manifiesto de la versión                         (contenido)
```

- **La extensión se conserva en el nombre de la pieza**: Pages decide el tipo y la compresión por extensión; sin ella serviría todo sin comprimir.
- **`version.js` es del motor actual, no de la foto**: el banner es del visor, no del contenido, y puede mejorar sin regenerar versiones.
- **El enrutador vive en `v/`** porque un service worker solo controla páginas de su carpeta hacia abajo, y Pages no deja ampliar ese alcance. Así la versión actual nunca queda bajo su control.

### Manifiesto `_/<p>/X.Y.Z.json`

```json
{
  "formato": 1,
  "proyecto": "inscripcion-numerica",
  "version": "0.10.1",
  "fecha": "2026-12-11",
  "commit": "36d0abe",
  "sucio": false,
  "motor": "1.23.0",
  "marco": "marco/",
  "inicio": "marco/proyecto/index.html?p=inscripcion-numerica",
  "avisos": ["app «x»: usa proxy, no se congeló"],
  "archivos": { "delegado.html": "a3f9c2e1….html", "marco/motor/marco.js": "7b10….js" }
}
```

Un manifiesto escrito no se modifica: solo se crea (`cerrar`, `reconstruir`) o se borra (`jubilar`).

### Índice `_/<p>/indice.json`

Lista de `{ version, fecha, commit, motor, sucio }`, de la más nueva a la más vieja. Es lo único que lee Cambios para ofrecer "Recorrer esta versión": una versión que no está en el índice no muestra el botón.

## 6. Direcciones

| Dirección | Qué es |
|---|---|
| `<marco>/v/index.html?p=<p>&v=<X.Y.Z>[&ir=<ruta>]` | **Entrada.** Es la que usa Cambios y la que copia "Copiar enlace". Es un archivo real: funciona en cualquier navegador sin nada instalado. |
| `<marco>/v/<p>/<X.Y.Z>/<ruta desde la raíz>` | **Dentro de la versión.** Solo existe con el enrutador activo. |

No se usa `404.html`: Pages solo lo lee en la raíz del sitio, que queda fuera del marco, y hay demos que ya tienen el suyo para otra cosa (acreditaciones). El costo: una dirección de "dentro de la versión" pegada en un navegador que nunca entró da 404. Por eso el banner ofrece "Copiar enlace", que copia la dirección de entrada con `ir=` apuntando a donde se está.

## 7. Una visita

1. En Cambios, "Recorrer esta versión" abre la entrada.
2. `v/index.html` registra `sw.js` (`updateViaCache: "none"`), espera a que esté activo y reemplaza la dirección por `v/<p>/<X.Y.Z>/` + `ir` (o el `inicio` del manifiesto). Si el navegador no permite service workers, muestra "Este navegador no permite recorrer versiones" con un enlace a la actual.
3. El enrutador atiende cada pedido de las páginas que controla:

| Pedido | Respuesta |
|---|---|
| `v/index.html`, `v/sw.js`, `v/version.js`, `v/_/…` | Pasa a la red: son archivos reales. |
| `v/<p>/<X.Y.Z>/<ruta>` que está en el manifiesto | La pieza, con el tipo según la extensión. Se guarda en caché: no cambia nunca. |
| Navegación a `v/<p>/<X.Y.Z>/<ruta>` sin extensión y fuera del manifiesto | El `index.html` de la carpeta más cercana hacia arriba que esté en el manifiesto. Es la misma regla de rutas internas que ya aplica `dev.mjs`; la necesitan apps como acreditaciones (`/parametrization`, `/delivery`). |
| Cualquier otra ruta bajo `v/<p>/<X.Y.Z>/` | 404. Nunca el archivo actual: mezclar épocas es peor que fallar. |
| Fuera de `v/` (otro origen, o el `proyecto.json` actual para §9) | Pasa a la red. |

4. A cada HTML de una versión, el enrutador le inserta `version.js` como **primer** script del `<head>`, con el proyecto y la versión como atributos. En todos los documentos aísla el estado (§8); solo en el documento de arriba pinta el banner.

## 8. Aislamiento del estado

Todas las versiones comparten dominio con la actual, y por lo tanto el almacenamiento. Sin aislar pasan dos cosas: el reinicio dentro de una versión pasada borra el estado de la actual, y —peor— datos guardados con la forma de una versión vieja los lee la app de hoy.

`version.js` reemplaza, antes de que cargue nada más, con el prefijo `v:<p>@<X.Y.Z>:`:

| Qué | Cómo | Por qué hace falta |
|---|---|---|
| `localStorage`, `sessionStorage` | Un `Proxy` por cada uno: `getItem`/`setItem`/`removeItem` prefijan; `clear()`, `key()`, `length`, `in` y el acceso por propiedad solo ven las claves de la versión. | El motor recorre `length`/`key()` al reiniciar; acreditaciones usa `in sessionStorage`. |
| Eventos `storage` | Un escucha en captura, registrado primero, detiene el evento nativo. Si la clave es de esta versión, emite otro igual con la clave sin prefijo; si no, lo descarta. | Dos demos sincronizan sus marcos (web y móvil) con estos eventos: 9 escuchas. Sin esto, dejan de sincronizar o reaccionan a la versión actual. |
| `document.cookie` | Prefija el nombre al escribir y filtra al leer. | Acreditaciones usa cookies. |

**No se aísla** `indexedDB`, la Cache API ni `BroadcastChannel`: ninguna demo los usa hoy. `versiones verificar` avisa si una versión congelada los nombra.

La lógica del envoltorio es una función pura (`aislar(almacen, prefijo)`), para probarla en Node sin navegador.

## 9. Cambios en el tiempo

- La versión pasada lee **su propio** `proyecto.json`, así que su Cambios termina en ella sin hacer nada.
- El interruptor **"Mostrar lo posterior"** pide además el `proyecto.json` actual (`<marco>/proyectos/<p>/proyecto.json`, fuera de `v/`) y agrega las versiones nuevas, atenuadas y marcadas "posterior". Su estado se recuerda dentro de la versión.
- El botón y el interruptor los pinta `version.js` sobre la vista Cambios, no el motor congelado: así también aparecen en versiones cerradas antes de que existieran.

## 10. Comparar versiones

Dos manifiestos se comparan sin git: misma ruta y distinta pieza significa que el archivo cambió.

- **"Qué cambió de X a Y"**: archivos agregados, quitados y modificados, agrupados por app y, con `vistas.json`, por pantalla.
- **Marca en el menú**: en una versión pasada, las vistas que cambiaron después llevan un aviso ("cambió en v1.4").
- **Cambios sin anotar**: al cerrar, si cambió un archivo de una app y ningún pendiente nombra esa app o esa pantalla (`--app`, `--donde`, `--ver`), se avisa antes de cerrar.

## 11. Comandos

| Comando | Qué hace |
|---|---|
| `npm run cambio -- <p> cerrar` | Como hoy, y después congela: agrega las piezas nuevas, escribe el manifiesto y actualiza el índice. Si congelar falla, la versión queda cerrada y se avisa cómo reintentar. |
| `npm run versiones -- <p> congelar` | Congela la versión actual si no tiene manifiesto (el reintento de lo anterior). |
| `npm run versiones -- <p> reconstruir` | Para lo cerrado antes de esto: por cada versión toma el commit más reciente entre los anotados en sus cambios (`commits`) y arma el manifiesto con `git ls-tree` + `git cat-file`. Una versión sin commits anotados queda fuera y se lista. **No se adivina por fecha**: hay demos con nueve versiones cerradas el mismo día. |
| `npm run versiones -- <p> comparar A B` | El diff de §10 en la terminal. |
| `npm run versiones -- <p> jubilar X.Y.Z` | Saca la versión del índice, borra su manifiesto y las piezas que ningún otro manifiesto usa. |
| `npm run versiones -- verificar` | Cada pieza de cada manifiesto existe y su contenido da su huella; avisa de piezas huérfanas y de almacenamientos no aislados (§8). |

## 12. Peso

Simulado sobre inscripción numérica (12 versiones recuperables, 14-dic-2026):

| | Peso |
|---|---|
| Demo actual | 27 MB |
| 12 copias completas | 177 MB |
| **Almacén sin repetir** | **31,6 MB** (877 piezas) |

- Una versión típica suma **220–860 KB**. Los saltos (8–14 MB) son fuentes e imágenes que entran una vez.
- **El historial de git casi no crece**: git ya guarda cada contenido una sola vez, y una pieza es el mismo contenido que un archivo ya commiteado. Crece la carpeta de trabajo y el sitio publicado (≈ el doble de la demo; el límite de Pages es 1 GB).

## 13. Riesgos

| Riesgo | Cómo se cubre |
|---|---|
| Queda instalado un enrutador viejo | `sw.js` se registra con `updateViaCache: "none"` y toma control al activarse. Las piezas no cambian, así que su caché nunca queda vieja. |
| El formato del manifiesto cambia | Campo `formato`; el enrutador rechaza con mensaje claro uno que no entiende. |
| Una app guarda estado de una forma que el envoltorio no cubre | Pruebas en Node de `aislar` con los patrones encontrados en las demos; `verificar` avisa de los no cubiertos. |
| Se pierde una pieza | `verificar`; `congelar` falla entero si no pudo escribir todas. |
| Un pedido se escapa a la versión actual | Regla de 404 de §7. |
| `update-motor` pisa el almacén de una copia | `v/_/` va en `contenido` de `motor.json`; `update-motor` nunca toca contenido. |
| Enlace de "dentro de la versión" compartido a mano | "Copiar enlace" en el banner (§6). |

## 14. Qué cambió tras la auditoría

| Antes | Ahora | Por qué |
|---|---|---|
| Se congelaban el motor y `web/apps`, `mobile/apps` | El repo entero de la demo | Las apps reales están fuera del marco (`../../../delegado.html`, `shared/`, `vendor/`). |
| Entrada por `404.html` | Entrada por `v/index.html` | Pages lo lee solo en la raíz del sitio; acreditaciones ya tiene uno. |
| Envoltorio de `localStorage`/`sessionStorage` | Más eventos `storage`, `in`, y cookies | Así guardan y sincronizan las demos reales. |
| Fuera del manifiesto, siempre 404 | Respaldo al `index.html` más cercano para rutas internas | Apps con rutas por dirección. |
| Piezas sin extensión | Con extensión | Compresión y tipo en Pages. |
| Reconstruir por fecha | Por commits anotados | Varias versiones el mismo día. |
| ~86 KB por versión | 220–860 KB | Medido en una demo real. |
| "Solo lectura" en el panel | Se quita | En el navegador no hay nada que escriba el changelog. |

## 15. Plan de implementación

Se desarrolla en la plantilla y se prueba en una copia real con `update-motor` (propuesta: **inscripción numérica**, que tiene 15 versiones). Cada etapa cierra en algo comprobable y en su commit, con el sí de Jorge. Nadie abre el navegador salvo Jorge: lo que no se puede probar en Node se le deja indicado (dirección y qué mirar).

### Etapa 1 · Almacén y manifiestos

- `scripts/versiones.mjs`: `raiz()`, `listar()` (§4), `congelar`, `comparar`, `verificar`, `jubilar`.
- `scripts/cambio.mjs → cerrar`: llama a `congelar` después de `guardar()`; avisos de `proxy` y recursos externos.
- `package.json`: script `versiones`.
- **Prueba (Node):** en una copia temporal de `ejemplo`, cerrar dos versiones con un cambio chico entre ellas → el almacén crece solo en lo que cambió, `comparar` lista esos archivos, `verificar` pasa, `jubilar` no borra piezas compartidas.

### Etapa 2 · Enrutador y aislamiento

- `v/index.html`, `v/sw.js`, `v/version.js` (aislamiento, sin banner todavía).
- `scripts/dev.mjs`: con `RAIZ`, `v` se resuelve dentro del marco como las demás carpetas propias.
- `motor.json`: los tres archivos a `archivos`; `v/_/` a `contenido`.
- **Prueba (Node):** `aislar` contra un almacenamiento falso (prefijo, `clear`, `key`/`length`, `in`, evento retraducido, cookies); la función de resolución del enrutador (manifiesto, respaldo de rutas internas, 404) como función pura.
- **Para Jorge:** abrir la entrada de una versión de `ejemplo`; cambiar un estado y reiniciar dentro de la versión; volver a la actual y comprobar que su estado sigue.

### Etapa 3 · Banner y Cambios

- Mockup en `.design/versiones/` con componentes Stencil reales: banner, "Recorrer esta versión", "Mostrar lo posterior". Antes: ideas ordenadas y el sí (`ordenar-antes-de-disenar`).
- Con el mockup aprobado: banner en `version.js`; botón e interruptor sobre la vista Cambios; estilos en `marco.css` solo con tokens.
- **Para Jorge:** recorrer una versión pasada, alternar el interruptor, copiar el enlace y abrirlo en una ventana privada.

### Etapa 4 · Versiones anteriores

- `versiones reconstruir`.
- **Prueba:** en inscripción numérica se recuperan 12 de 15; las 3 sin commit se listan y no muestran botón.

### Etapa 5 · Comparar y cambios sin anotar

- Vista "Qué cambió de X a Y" en Cambios, por app y pantalla.
- Marca "cambió en vN" en el menú de una versión pasada.
- Aviso en `cerrar` de archivos cambiados sin entrada que los nombre.

### Cierre de cada etapa

- Versión del motor: **minor** en la etapa 2 (primera función visible), parche o minor en las demás según la tabla de `MOTOR.md`. El contrato de `proyecto.json` no cambia.
- Entrada en `motor/CHANGELOG.md`.
- Al terminar la etapa 3: enlazar este documento desde `MOTOR.md` y `PROYECTOS.md`.

## 16. Decisiones

| Decisión | Tomada |
|---|---|
| Dónde vive el almacén | En el repo, dentro de `<marco>/v/_/`. Ninguna demo publica con Actions. |
| Alcance | Por proyecto; la foto es del repo entero. |
| Versiones viejas | Por commits anotados; las que no tienen quedan fuera. |
| Comparar versiones | Etapa 5, después de lo visible. |

Queda **una abierta**, y se resuelve en el mockup de la etapa 3: banner fijo (por defecto) o marquee. Un texto en movimiento continuo tiene que poder pausarse y respetar `prefers-reduced-motion` (WCAG 2.2.2).
