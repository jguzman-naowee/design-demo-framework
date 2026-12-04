# El motor

El marco se divide en dos partes:

- **Motor:** el código compartido. Tiene versión, vive en la plantilla (`~/Naowee/design-demo-framework`) y llega a las demos por copia.
- **Contenido:** lo propio de cada demo. El motor nunca lo toca.

Las dos listas están en `motor/motor.json`, que es la única fuente. Si esta tabla y el JSON no coinciden, vale el JSON.

| | Rutas |
|---|---|
| **Motor** (`archivos`) | `motor/`, `index.html`, `proyecto/`, `scripts/`, `package.json`, `RULES.md`, `docs/PROYECTOS.md`, `docs/CREAR-DEMO.md`, `docs/ADAPTAR-DEMO.md`, `docs/MOTOR.md`, `docs/SDK.md`, `docs/MONTAR-DEMO-WEB.md`, `docs/MONTAR-DEMO-MOBILE.md`, `shared/`, `web/index.html`, `web/web.js`, `web/web.css`, `mobile/index.html`, `mobile/mobile.js`, `mobile/mobile.css` |
| **Contenido** (`contenido`) | `demo.json`, `proyectos/`, `web/apps/`, `mobile/apps/`, `README.md` |

`motor.json` guarda además:

| Campo | Qué es |
|---|---|
| `version` | Versión del motor, en semver. |
| `contrato` | Versión del contrato de `proyecto.json`. Es un entero. |
| `foundations` | Versión de `sdk-frontend-foundations` copiada en `motor/vendor/foundations/`. La escribe `sync-foundations`. |
| `fuente` | Fuente de foundations que usa el marco (`google-sans`, `inter`, `poppins`, `sora`: un `fonts/<nombre>.scss`). Opcional: sin ella, la que foundations trae por defecto. La lee `sync-foundations`. |

**Estricto.** Una demo se ve solo con el motor y foundations. El único archivo con valores es `motor/tokens.css`, que traduce foundations y escribe todo como `var(--naotech-*)`. Donde el SDK ya tiene una clase `nwt-*`, se usa esa clase. Lo que no existe en el SDK se declara en `docs/SDK.md`. Ninguna demo trae estilos ni componentes propios fuera de ese traductor.

## Versionado

La versión está en `motor/motor.json → version`. Cada versión lleva su entrada en `motor/CHANGELOG.md`.

| Tipo | Cuándo | Qué más se toca |
|---|---|---|
| **patch** `1.0.x` | Arreglo, sin cambio visible en el contrato. | CHANGELOG. |
| **minor** `1.x.0` | Función nueva compatible. | CHANGELOG. |
| **major** `x.0.0` | Cambia el contrato de `proyecto.json`. | `contrato` + 1 en `motor.json`, el schema, la migración en `registrar` y `docs/PROYECTOS.md`. |

- Cada `proyecto.json` declara `"motor": <contrato>`, que es el entero del contrato y no la semver. Cuando falta o se quedó atrás, `registrar` lo avisa.
- El título de cada entrada del CHANGELOG sigue la forma `## X.Y.Z · …`. Sin ese formato, `update-motor` no la muestra.
- **Un cambio sin subir la versión no llega a las copias.** `update-motor` compara solo las versiones: si son iguales, no hace nada.
- Jorge aprueba cada versión.

## Los tres flujos

Todo va en una dirección: **foundations → motor → cada demo**. Nunca al revés.

### 1 · foundations → motor (en la plantilla)

```bash
cd ~/Naowee/design-demo-framework
npm run sync-foundations      # de ../sdk-frontend-foundations (o FOUNDATIONS=<ruta>) a motor/vendor/foundations/
npm run check-sdk             # tiene que dar 0 errores
```

`sync-foundations` copia solo lo que el motor usa: `styles.css`, `components.css`, la fuente de `motor.json → fuente` (o la del tema) y la de iconos. Escribe además `fuente.css`, solo con la tipografía, para `web/` y `mobile/`, que no cargan `styles.css`. También escribe `index.json`, con los tokens y las clases que existen, y anota `foundations` en `motor.json`. No usa red ni npm. Si foundations no está construido, avisa que hay que correr su `npm run build`. Si `check-sdk` encuentra errores (un token que ya no existe, una clase `nwt-*` que cambió de nombre), se corrigen en `motor/tokens.css` o en `motor/marco.css` antes de seguir.

### 2 · Publicar una versión del motor (en la plantilla)

1. Subir `version` en `motor/motor.json` según la tabla de versionado. Si es major, también `contrato`.
2. Escribir la entrada `## X.Y.Z · <fecha o «sin publicar»>` en `motor/CHANGELOG.md`: qué cambió y qué tiene que hacer una copia.
3. `npm run check-sdk` en 0 errores y `npm run registrar` sin avisos. `registrar` también iguala el `?v=` de las páginas a la versión nueva; ese cambio va en el mismo commit.
4. Jorge aprueba. El commit se prepara y se espera el sí (`ship-gate`).

### 3 · motor → demo (en cada copia)

```bash
cd ~/Naowee/design-demo-<id>
npm run update-motor -- --dry-run     # muestra el CHANGELOG entre versiones y la lista de archivos
npm run update-motor                  # reemplaza solo las rutas de «archivos»
```

- Copia lo que la plantilla tiene en disco, incluida la rama activa y lo que no está commiteado. Se corre solo cuando la plantilla está en el commit aprobado y no tiene cambios del motor sin commit.
- La plantilla sale de `--desde <carpeta>`. Si no se pasa, de `PLANTILLA=<carpeta>`, y si tampoco existe, de `~/Naowee/design-demo-framework`.
- Solo reemplaza las rutas de `archivos`. `contenido` nunca se toca. Si una ruta que la versión anterior declaraba como motor ya no aparece en la nueva, la borra.
- No corre en la plantilla. Tampoco baja de versión: si la copia va adelante de la plantilla, no hace nada.
- Si hay cambios sin commit en rutas del motor, se detiene. Con `--forzar` los pisa, así que se usa solo si Jorge lo pide.
- Al final corre `registrar` y `check-sdk`, y avisa cuando el contrato subió. No hace commit.
- Para una demo adaptada (`<repo>/marco/`), se corre desde `<repo>/marco/`.

## `npm run estado`

Es un reporte de solo lectura y no cambia nada. `npm run estado -- --todas`, desde la plantilla, agrega la lista de demos de `~/Naowee/*` y `~/Naowee/*/marco` con su versión.

| Línea | Qué dice | Qué hacer |
|---|---|---|
| `motor:` | La versión de esta copia frente a la plantilla: `al día`, `atrás` o `delante`. En la plantilla dice `esta es la plantilla`. | Si dice `atrás`: `update-motor`. Si dice `delante`: primero revisar en qué rama está la plantilla y si está atrás. Después, si alguien editó el motor en la copia. No revertir nada sin el sí de Jorge. |
| `foundations:` | La versión del snapshot frente al clon local de `sdk-frontend-foundations`. | En la plantilla: flujo 1. En una copia: no se sincroniza ahí. Se espera la versión nueva del motor y se corre `update-motor`. |
| `check-sdk:` | La cantidad de errores y avisos. | Los errores se arreglan antes de cerrar. |
| `proyectos:` | Los proyectos y los avisos de `registrar`, entre ellos `motor` ausente o un contrato atrás. | Corregir `proyecto.json` y `npm run registrar`. |
| `pendientes:` | Los puntos de «Pendiente» en `PROYECTOS.md` y los casos con `falta`. | Sirve para saber qué falta, no para bloquear. |
| `git:` | La rama, los archivos sin commit y los commits sin subir. | Es solo un recordatorio. El commit y el push pasan por `ship-gate`. |
| `Qué hacer:` | Los comandos sugeridos, en orden. | Se leen como propuesta, no como orden. |

## Contribuir un cambio al motor

1. **Siempre en la plantilla**, en una rama. Nunca dentro de una copia.
2. Valores solo desde foundations, a través de `motor/tokens.css`. Clases `nwt-*` donde existan. Lo que no exista en el SDK se declara en `docs/SDK.md`.
3. `npm run check-sdk` en 0 errores y `npm run registrar` sin avisos.
4. Subir la versión y escribir el CHANGELOG (flujo 2).
5. Jorge aprueba la versión y el commit. El push y el PR solo cuando él los pida.
6. Después, en cada demo: `update-motor` (flujo 3).

## Qué no hacer

- **Cambiar el motor sin subir la versión.** Ninguna copia lo recibe.
- **Editar `motor/` u otra ruta de `archivos` dentro de una copia.** El próximo `update-motor` lo pisa o se detiene. Si una demo necesita algo, se cambia la plantilla.
- **Correr `sync-foundations` en una copia.** El snapshot llega con el motor.
- **Valores literales** (colores, radios, sombras, fuentes) en el CSS del marco, o tokens `--naowee-*`.
- **Clases inventadas** que imiten una `nwt-*` que ya existe, o estilos propios de la demo fuera de `tokens.css`.
- **Usar `--forzar` sin preguntar.** Borra trabajo sin commit.
