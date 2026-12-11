# Versiones navegables

> **Estado:** especificación propuesta (11-dic-2026). No hay código todavía. Las decisiones abiertas están al final; mientras no se tomen, vale lo marcado como *por defecto*.

## 1. Qué es

Cada versión cerrada del changelog de un proyecto queda **congelada completa** y se puede **recorrer** como si fuera la actual: pantallas, navegación, menú, roles, casos, datos y documentación tal como estaban el día en que se cerró.

- En **Cambios**, cada versión tiene "Recorrer esta versión".
- Mientras se recorre una versión pasada, un **banner** arriba dice cuál es y de qué fecha, con "Volver a la actual".
- En el Cambios de una versión pasada, un **interruptor** muestra u oculta lo que vino después (atenuado y marcado como posterior).
- Comparar dos versiones dice **qué archivos y qué pantallas cambiaron**, aunque nadie lo haya anotado.

Para quien mira la demo (cliente, equipo, revisión), sirve para mostrar la evolución de un flujo, recuperar cómo se veía algo que ya cambió y auditar decisiones: el cliente es el Estado y la trazabilidad pesa.

### Qué no es

- **No es un respaldo del repo**: eso ya lo es git. Es una vista navegable de lo que se mostró.
- **No es una demo viva**: una versión pasada no se arregla ni se actualiza. Si el motor tenía un bug, la versión lo conserva.
- **No permite editar**: en una versión pasada no se anotan cambios ni se cierra nada.

## 2. Principios

1. **La unidad es la versión de un proyecto**, no del marco entero: el changelog vive en `proyectos/<p>/proyecto.json → cambios`.
2. **Una versión es una receta, no una copia**: cada archivo se guarda una sola vez y la versión es la lista de "esta ruta usa esta pieza".
3. **Todo estático**: funciona en GitHub Pages sin servidor ni git. El enrutador es un service worker.
4. **Cero cambios en las demos**: las apps no saben que corren en una versión pasada. La demo ya usa rutas relativas, así que sirve bajo cualquier prefijo.
5. **El motor lo trae**: llega a cada demo por copia, como el resto del motor (`motor.json → archivos`).

## 3. Qué se congela

Para la versión `X.Y.Z` del proyecto `<p>`:

| Parte | Rutas | Por qué |
|---|---|---|
| Motor | `motor.json → archivos` (sin `scripts/` ni docs del marco) | Una demo vieja sobre el motor de hoy se ve distinta o se rompe. |
| Vendor | `motor/vendor/` | Stencil y foundations de ese momento. Es lo que más pesa, pero entra una vez por cada sincronización del SDK. |
| Proyecto | `proyectos/<p>/` completo (incluye `proyecto.json`, `docs/`, `casos/`) | La documentación viaja sola: `historias.json`, `flujos.json`, `vistas.json` y los `.html` de docs son parte de la foto. |
| Apps del proyecto | las de `web/apps/` y `mobile/apps/` que declara su `proyecto.json` | Las pantallas. |
| Raíz | `demo.json`, `index.html` | La portada y el registro de proyectos. |

**No se congela** lo externo: fuentes o recursos de CDN cargados por URL absoluta salen siempre en su versión de hoy. Si algo de eso importa, va al vendor.

**Se congela el árbol de trabajo, no el commit**: lo que se veía al cerrar es lo que se guarda. El manifiesto anota también el commit de HEAD y si había cambios sin commitear.

## 4. Las piezas

```
v/
  sw.js                         ← enrutador (service worker), alcance v/
  _/objetos/a3/f9c2e1…          ← cada archivo, una vez, nombrado por su huella (sha-256)
  _/<p>/indice.json             ← versiones navegables del proyecto
  _/<p>/X.Y.Z.json              ← manifiesto de la versión
404.html                        ← cargador: si la ruta es v/…, registra el enrutador y recarga
```

### Manifiesto `v/_/<p>/X.Y.Z.json`

```json
{
  "proyecto": "ejemplo",
  "version": "1.3.0",
  "fecha": "2026-12-11",
  "commit": "5330d29",
  "sucio": false,
  "motor": "1.21.3",
  "foundations": "4.7.0",
  "inicio": "proyecto/index.html?p=ejemplo",
  "archivos": { "motor/marco.js": "a3f9c2e1…", "proyectos/ejemplo/proyecto.json": "7b10…" }
}
```

### Índice `v/_/<p>/indice.json`

Lista de `{ version, fecha, commit, motor }`, de la más nueva a la más vieja. Es lo único que lee Cambios para ofrecer "Recorrer esta versión".

### Por qué el enrutador vive en `v/`

Un service worker no puede atender rutas fuera de la carpeta donde está, y Pages no deja poner la cabecera que lo permitiría. Si vive en `v/sw.js`, su alcance es justo `v/` y la versión actual queda fuera de su alcance.

## 5. Una visita a una versión pasada

1. En Cambios, "Recorrer esta versión" abre `v/<p>/X.Y.Z/` + el `inicio` del manifiesto.
2. **Primera vez en ese navegador**: la ruta no existe como archivo, Pages devuelve `404.html`. El cargador ve que la ruta empieza por `v/`, registra `v/sw.js` y recarga. Pasa una sola vez por navegador; los enlaces directos y los recargues funcionan igual.
3. Con el enrutador activo, cada pedido `v/<p>/X.Y.Z/<ruta>` se resuelve con el manifiesto y se responde con `v/_/objetos/<huella>`. Las piezas se cachean: no cambian nunca.
4. A cada HTML el enrutador le inyecta un script corto (`v/_/version.js`, también versionado) que:
   - pinta el banner de la versión;
   - aísla el almacenamiento (§6);
   - marca el modo solo lectura (oculta las acciones de escritura del panel).
5. Una ruta que no está en el manifiesto devuelve 404 de la versión, nunca el archivo actual. Mezclar épocas es peor que fallar.

## 6. Aislamiento del almacenamiento

Todas las versiones comparten dominio, y por lo tanto `localStorage` y `sessionStorage`. Hoy el reinicio del marco (triple Esc) hace `localStorage.clear()` y también vacía el `sessionStorage`: dentro de una versión pasada, **borraría el estado de la actual**. Además, cada app escribe sus propias claves y no las controlamos.

El script inyectado envuelve ambos almacenamientos antes de que cargue nada más:

- `getItem` / `setItem` / `removeItem` agregan el prefijo `v:<p>@X.Y.Z:`;
- `clear()` borra solo las claves con ese prefijo;
- `key()` y `length` solo ven las claves de la versión.

Las apps y el motor no se tocan.

## 7. Cambios en el tiempo

- La versión pasada lee **su propio** `proyecto.json`, así que su Cambios termina en ella sin hacer nada.
- El interruptor **"Mostrar lo posterior"** lee además el `proyecto.json` actual (fuera de `v/`, con la misma ruta relativa a la raíz del sitio) y agrega las versiones nuevas, atenuadas, con la marca "posterior".
- El interruptor recuerda su estado dentro de la versión (con el almacenamiento aislado).

## 8. Comparar versiones

Dos manifiestos se comparan sin leer git: misma ruta y distinta huella significa que el archivo cambió.

- **"Qué cambió de X a Y"**: archivos agregados, quitados y modificados, agrupados por app y, gracias a `vistas.json`, **por pantalla**.
- **Marca en el menú**: en una versión pasada, las vistas que cambiaron después llevan un aviso ("cambió en v1.4").
- **Cambios sin anotar**: al cerrar, si cambió un archivo de una app y ningún pendiente del changelog nombra esa app o esa pantalla (`--app`, `--donde`, `--ver`), se avisa antes de cerrar. Así una navegación que cambió sin anotarse no pasa desapercibida.

## 9. De dónde salen las piezas

| Momento | Qué pasa |
|---|---|
| `npm run cambio -- <p> cerrar` | Después de escribir la versión en `proyecto.json`: congela (§3), agrega al almacén las piezas nuevas, escribe el manifiesto y actualiza el índice. |
| `npm run versiones -- <p> reconstruir` | Una sola vez, para las versiones cerradas antes de esto: busca el último commit de cada fecha (o el anotado en `commits`) y arma el manifiesto desde `git show`. |
| `npm run versiones -- <p> comparar A B` | El diff de §8 en la terminal. |
| `npm run versiones -- <p> jubilar X.Y.Z` | Saca la versión del índice, borra su manifiesto y las piezas que nadie más usa. |
| `npm run versiones -- verificar` | Comprueba que cada huella de cada manifiesto existe en el almacén y coincide con su contenido. |

## 10. Peso

Medido sobre los 44 commits del repo (11-dic-2026):

| | Por versión | 20 versiones |
|---|---|---|
| Copia completa | ~8,6 MB | ~172 MB |
| Almacén sin repetir | mediana ~86 KB | ~11–20 MB en total |

El salto grande es el vendor (~8 MB), solo cuando cambia foundations o Stencil. El límite de un sitio de Pages es 1 GB.

## 11. Riesgos

| Riesgo | Cómo se cubre |
|---|---|
| Un service worker viejo sirve un `sw.js` viejo | `sw.js` es motor y lleva versión; se registra con `updateViaCache: "none"`. Las piezas nunca cambian, así que el caché nunca queda viejo. |
| Navegador sin service worker (modo privado de algunos navegadores) | El cargador avisa "Este navegador no permite recorrer versiones" en vez de fallar callado. |
| Pedido fuera del manifiesto que cae en la versión actual | El enrutador responde 404 dentro de `v/`; nunca deja pasar a la actual. |
| Almacén con una pieza perdida | `versiones verificar`, y `cerrar` falla si no pudo escribir todas las piezas. |
| Recurso externo que cambió | Documentado en §3; se resuelve trayéndolo al vendor. |
| Dos proyectos comparten una app | El manifiesto es por proyecto; la pieza se comparte en el almacén sin costo. |

## 12. Plan de implementación

Cada etapa termina en algo verificable y en su propio commit (con el sí de Jorge). Las etapas 1 y 2 no tienen parte visual; la 3 pasa antes por un mockup en `.design/versiones/`.

### Etapa 1 · Almacén y manifiestos

- `scripts/versiones.mjs`: `congelar(p)`, `comparar`, `verificar`. Huella sha-256 de cada archivo, escritura en `v/_/objetos/` solo si no existe.
- `cambio.mjs → cerrar`: llama a `congelar` después de `guardar()`.
- `package.json`: script `versiones`.
- **Se verifica**: cerrar dos versiones de `ejemplo` con un cambio chico entre ellas; el almacén crece solo lo que cambió; `comparar` lista exactamente esos archivos; `verificar` pasa.

### Etapa 2 · Enrutador y aislamiento

- `v/sw.js`: resuelve `v/<p>/X.Y.Z/<ruta>` con el manifiesto, cachea piezas, inyecta `version.js` en los HTML, 404 propio.
- `404.html`: cargador (registra y recarga solo si la ruta es `v/…`).
- `v/_/version.js`: envoltorio de almacenamiento y modo solo lectura (todavía sin banner).
- `scripts/dev.mjs`: devolver `404.html` para rutas faltantes, igual que Pages, y respetar el prefijo `/<repo>/`.
- **Se verifica (lectura de código + Jorge)**: abrir `v/ejemplo/0.1.0/` muestra la versión vieja; un triple Esc ahí no toca el estado de la actual; un enlace directo en una pestaña nueva funciona.

### Etapa 3 · Banner y Cambios

- Mockup en `.design/versiones/`: banner, botón "Recorrer esta versión", interruptor "Mostrar lo posterior". Componentes Stencil reales.
- Con el sí: banner en `version.js`, botón e interruptor en `proyecto/proyecto.js` (vista Cambios), estilos en `marco.css` solo con tokens.
- **Se verifica**: Jorge recorre una versión pasada y alterna el interruptor.

### Etapa 4 · Comparar y cambios sin anotar

- Vista "Qué cambió de X a Y" en Cambios, agrupada por app y pantalla (`vistas.json`).
- Marca "cambió en vN" en el menú de una versión pasada.
- Aviso en `cerrar` de archivos cambiados sin entrada que los nombre.

### Etapa 5 · Versiones anteriores

- `versiones reconstruir` desde git para lo ya cerrado.
- Las que no tengan commit identificable quedan fuera del índice, con aviso.

### Cierre

- `motor.json`: agregar `v/sw.js`, `v/_/version.js` y `404.html` a `archivos`, y `v/_/` a `contenido` (el almacén es de cada demo).
- Versión del motor: **minor** (función nueva compatible, el contrato de `proyecto.json` no cambia). Entrada en `motor/CHANGELOG.md`.
- `docs/MOTOR.md` y `docs/PROYECTOS.md`: enlazar este documento.

## 13. Decisiones abiertas

| Decisión | Opciones | Por defecto |
|---|---|---|
| Dónde vive el almacén | En el repo (crece ~86 KB por versión) · generado al publicar con Actions desde tags (el repo no crece; requiere workflow) | En el repo, hasta saber cómo se publica hoy |
| Alcance de la versión | Por proyecto · del marco entero | Por proyecto |
| Banner | Fijo · marquee con pausa y `prefers-reduced-motion` | Fijo |
| Etapa 4 | Ahora · después | Después de la 3 |
| Versiones viejas sin commit claro | Reconstruir por fecha · empezar desde la próxima | Reconstruir por fecha, con aviso |
