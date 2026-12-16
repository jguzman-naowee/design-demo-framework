# Proyectos, apps y plataformas

Modelo de cada demo: **demo → proyectos → apps → plataformas**. Reglas en `RULES.md` (10 a 25). El motor (código compartido y versionado) está en `MOTOR.md`. Crear una demo: `CREAR-DEMO.md`. Montar sobre una que ya existe: `ADAPTAR-DEMO.md`.

## El modelo

```
Demo (copia limpia del marco)          demo.json: nombre, cliente
└─ Proyecto                            proyectos/<id>/proyecto.json
   ├─ Roles                            una sola fuente
   ├─ Apps
   │   └─ [app]                        declara web, mobile o ambas
   ├─ Casos                            un archivo por app
   └─ Documentación                    fases y pestañas
```

- **Demo:** una copia del marco. Su cabecera lleva el nombre de la demo y el cliente (`demo.json`).
- **Proyecto:** lo que se entrega. Deriva de la demo. Con uno solo se entra directo, sin portada (regla 8); `?todos` fuerza la portada.
- **App:** una superficie del proyecto. Las plataformas son de la app, no del proyecto.
- **Plataforma:** `web` o `mobile`.

Un proyecto tiene cinco vistas, que siempre existen (con estado vacío si faltan datos): **Demo**, **Casos**, **Roles**, **Documentación** y **Cambios**. Se abre con `proyecto/?p=<id>` (`&v=docs` abre Documentación).

## `demo.json`

Raíz de la copia. Lo escribe `new-demo`; sin archivo, la cabecera dice «Demo».

| Campo | Para qué |
|---|---|
| `nombre` | Texto de la marca en la cabecera. |
| `cliente` | Etiqueta junto a la marca. |
| `iniciales?` | Logo de 2 letras; por defecto, las iniciales del nombre. |
| `icono?` | Ruta (desde la raíz del marco) a la imagen de la demo. Se pinta como icono tipo app con bisel (`.brand-app`) y manda sobre `logo` e `iniciales`. Dentro de un proyecto la cabecera deja solo el icono. |
| `portada?` | `"siempre"` muestra la portada de proyectos al entrar aunque haya uno solo; sin el campo se entra directo (regla 8). |
| `sdk` | SDK con el que sigue la demo (regla 24); `new-app` lo hereda. Lo escribe `new-demo --sdk`. |

## `proyecto.json`

Es la única fuente del proyecto. El marco no lee nada más.

```json
{
  "$schema": "../../motor/schema/proyecto.schema.json", "motor": 1,
  "nombre": "Proyecto", "fase": "Fase 1", "etiqueta": "Cliente",
  "roles": [{ "id": "rol-1", "etiqueta": "Rol 1", "ini": "R1", "puede": ["cap-1"] }],
  "capacidades": [{ "id": "cap-1", "etiqueta": "Capacidad 1" }],
  "apps": [
    { "id": "app-1", "nombre": "App 1", "casos": "casos/app-1.js",
      "web":    { "inicio": "web/app-1/index.html", "roles": ["rol-1"] },
      "mobile": { "inicio": "mobile/app-1/index.html" } }
  ],
  "docs": { "fases": [
    { "id": "f1", "nombre": "Fase 1", "actual": true,
      "pestanas": [{ "id": "p-1", "etiqueta": "Pestaña 1", "url": "docs/p-1.html" }] }
  ] }
}
```

`inicio`, `casos` y las `url` de documentación son relativos a `proyectos/<id>/`. El `inicio` puede subir con `../` para apuntar a pantallas fuera del marco (ver `ADAPTAR-DEMO.md`) y llevar `#/ruta`.

### Contrato

| Campo | Req. | Para qué |
|---|---|---|
| `motor` | sí | Versión del contrato (`motor/motor.json → contrato`, un entero). La escriben `new-demo` y `new-proyecto`. |
| `$schema` | no | `../../motor/schema/proyecto.schema.json`: el editor valida y autocompleta. |
| `nombre` | sí | Título del proyecto. |
| `fase` | no | Píldora en la tarjeta. |
| `etiqueta` | no | Cliente o vertical. |
| `orden` | no | Entero: lugar en la portada (1 primero). Sin él, el proyecto va después de los que lo traen, por nombre de carpeta. |
| `descripcion` | no | Texto corto de la tarjeta. |
| `roles[]` | no | Catálogo único. Cada uno: `id`, `etiqueta`, `ini?` (iniciales), `desc?`, `puede?` (ids de `capacidades`). |
| `capacidades[]` | no | Catálogo de lo que un rol puede: `id`, `etiqueta`, `grupo?`, `aplica?` (ids de roles; a los demás la matriz les pone «No aplica»). La pestaña Roles muestra todas, también las que ningún rol tiene: ✓ verde Sí, ✗ rojo No, guion gris No aplica. |
| `apps[].id` | sí | Kebab-case, único en el proyecto. |
| `apps[].nombre` | no | Texto en el selector de app. |
| `apps[].estado` | no | Estado en la portada (catálogo `Marco.ESTADOS`). `revision`: «En revisión de producto + QA», previa en grises y píldora que late. |
| `apps[].sdk` | **sí** (regla 24) | `original` (como viene) · `react` · `stencil`. Lo nuevo, `stencil`. `registrar` avisa si falta. |
| `apps[].rolInicial` | no | Rol con el que abre la app. Sin él, **Público**. |
| `apps[].escenarioParam` | no | Parámetro de query del escenario. Por defecto `hoy`. |
| `apps[].escenarioInicial` | no | `valor` del escenario con el que abre la app (`?esc=` manda). Sin él, o si no está en la lista, abre el primero. |
| `apps[].escenarios[]` | no | Opciones del drawer: `valor`, `etiqueta`. |
| `apps[].casos` | no | `"casos/<app>.js"` o el arreglo de casos inline. |
| `apps[].pantallas[]` | no | Lo que el panel lista para saltar: `id`, `titulo`, `codigo?`, `roles?` (solo con esos roles), `hash?`, `query?` (se suman al `inicio`). |
| `apps[].almacen` | no | Prefijo de las claves de `localStorage`/`sessionStorage` de la app: «Restablecer» borra solo esas. |
| `apps[].web` | una de las dos | Plataforma web. Ver abajo. |
| `apps[].mobile` | una de las dos | Plataforma móvil: mismos campos que `web`. |
| `docs.historias` | no | Ruta a `docs/historias.json` (formato de `PLAN-DOCUMENTACION.md`, schema `motor/schema/docs/historias.schema.json`). La lista el panel, filtrada por rol. |
| `docs.vistas` | no | Ruta a `docs/vistas.json`, el catálogo de vistas (schema `motor/schema/docs/vistas.schema.json`). Lo pinta la sección Superficie; las historias lo citan con `vistas[]`. |
| `docs.fases[]` | no | `id`, `nombre`, `actual?`, `titulo?`, `pestanas[]`: cada una con `id`, `etiqueta` y **`url`** (una página del proyecto) **o `seccion`** (`para` · `historias` · `superficie` · `flujos` · `datos` · `tecnica` · `anexos` · `responsive`, que pinta el marco desde JSON; Casos, Roles y Cambios son pestañas fijas) con `fuente?` (por defecto `docs.historias` o `docs.vistas`; `flujos` la exige) y `grupos?` (solo esos grupos de la fuente: así cada fase muestra lo suyo sin partir archivos). Opcionales: `final` (a la derecha, después de las fijas), `comunes` (`false` solo lo de la fase, `"solo"` solo lo común) y `junta[]` (otras secciones que la pestaña absorbe: apiladas debajo o, con `como: "lente"`, alternando en un selector; `casos` junto a `historias` va dentro de cada historia). |

Campos de `web` y `mobile`:

| Campo | Req. | Para qué |
|---|---|---|
| `inicio` | sí | Pantalla de entrada. |
| `rolParam` | no | Query del rol. Por defecto `rol`. |
| `escenarioParam` | no | Query del escenario. Por defecto `hoy`. |
| `rolInicial` | no | Rol con el que abre esa plataforma. |
| `roles[]` | no | Ids de roles que la plataforma consume. |
| `proxy` | no | URL de un dev server; `npm run dev` le enruta la carpeta del `inicio`. |
| `marcoParam` | no | Query que el marco suma con valor `1` para que la app oculte su panel propio. Por defecto `marco`. |
| `diferencias` | no | `{ "<rol>": "texto" }`: solo lo que cambia entre plataformas. |

El schema `motor/schema/proyecto.schema.json` es la versión formal de estas tablas. `npm run registrar` avisa (sin frenar) de: falta `motor` o contrato atrás, falta `nombre`, app sin `id` o repetida, app sin `web` ni `mobile`, falta `inicio`, ruta de `inicio` o de `casos` que no existe (con `proxy` no se comprueba el `inicio`), `cambios` editado a mano con tipo, app o versiones inválidas, JSON inválido.

## Versión y cambios

Cada proyecto lleva su versión y su changelog en `proyecto.json → cambios`. Lo escribe `npm run cambio`; no se edita a mano. La vista **Cambios** lo muestra y la tarjeta de la portada lleva la versión.

| Tipo | Sube | Cuándo |
|---|---|---|
| `rompe` | mayor | Cambia o quita un flujo que ya se mostró. |
| `nuevo` | menor | Pantalla, flujo, app, caso o rol nuevo. |
| `ajuste` | parche | Cambio visible de algo que ya existía. |
| `arreglo` | parche | Algo que estaba mal. |

```bash
npm run cambio -- <proyecto>                              # versión y pendientes
npm run cambio -- <proyecto> nuevo "texto" [opciones]     # anota en «Sin publicar», con ID y fecha
npm run cambio -- <proyecto> doc CH-040                   # crea el .md de contexto de ese cambio
npm run cambio -- <proyecto> enlazar CH-040 <hash>        # liga el cambio a su(s) commit(s)
npm run cambio -- <proyecto> enlazar 0.2.0 <hash>         # último commit de la versión (rango en GitHub)
npm run cambio -- <proyecto> quitar <n|CH-040>            # borra un pendiente
npm run cambio -- <proyecto> cerrar [--version X.Y.Z]     # corta la versión (empieza en 0.1.0)
```

Opciones al anotar (todas opcionales): `--app <id>` · `--detalle "una frase que amplía el texto"` · `--ver <ruta>` (dónde se ve; relativa a `proyectos/<id>/`, como `inicio`) · `--doc <ruta.md>` (debe existir) · `--commit h1,h2`.

Cada cambio recibe un **ID estable** (`CH-001`, único en el proyecto) para citarlo en Jira, Slack o commits. Los anteriores a los IDs se numeran la primera vez que se escribe. `npm run cambio` también deja `proyectos/<id>/CHANGELOG.md`, legible en el repo, y guarda `cambios.repo` (del remoto `origin`) para enlazar commits desde la vista.

**Cuándo lleva `.md` de contexto:** cuando el cambio `rompe` un flujo, se aparta de la especificación o deja una decisión abierta con el cliente. Un ajuste menor no lo necesita. `doc CH-xxx` lo crea en `cambios/CH-xxx-<slug>.md` con ocho secciones (qué pasaba, por qué afectaba, cómo entra, diferencia con la especificación, front, back, preguntas abiertas, cómo se probó); se borran las que no apliquen.

Como el commit se hace después de anotar, el orden es: anotar → commit → `enlazar`. `cerrar` calcula la versión mínima según los tipos pendientes; `--version` solo sube más (p. ej. `1.0.0` al entregar). Se anota lo que ve quien recorre la demo, no los intentos descartados ni los cambios del motor (esos van a `motor/CHANGELOG.md`). En Claude, `/cambio-demo` lo sintetiza desde el diff.

## Plataformas

- **Selector Web / Móvil / Ambos solo si la app declara las dos.** «Ambos» solo entre las disponibles. Con una sola, insignia fija: nunca opciones tachadas.
- **Web siempre con responsive:** `375 · 768 · 1280 · Ajustar · Comparar`. **Comparar** pone el escritorio junto a 375.
- **Móvil en marco de teléfono**, como diseño propio y no la web encogida.

## Roles

Se definen **una vez**, en el proyecto. Cada plataforma declara cuáles consume y solo anota lo que cambia (`diferencias`).

- **Público = sin rol.** Siempre existe y siempre sale primero en «Ver como» (píldora punteada con icono de planeta). No manda parámetro de rol.
- «Ver como» se pinta siempre; sin roles declarados queda solo Público.
- La vista Roles sale de la misma fuente.

## Barra de la demo

Una sola línea bajo el navbar: **app · plataforma · responsive · Ver como · Presentar · Configuraciones**.

| Control | Hace |
|---|---|
| Presentar | La app llena la ventana en la misma página (`&modo=presentar`). Un control flotante abre Configuraciones o sale; Esc sale. «Abrir en pestaña nueva ↗», al pie del panel, abre la app sin marco. |
| Configuraciones | El **panel de la demo** (ver abajo). Atajo ⌘/Ctrl+Shift+L; Esc cierra. |

La interfaz no lleva copys largos (regla 18).

## Panel de la demo

«Configuraciones» es el único centralizador de configuración y contenido (regla 25). Cada sección aparece solo si hay datos:

| Sección | Sale de |
|---|---|
| Ver como | `roles` (la misma fuente que la barra; Público primero). Con el panel acoplado, la barra oculta su «Ver como». |
| Pantallas | `apps[].pantallas[]`; la elegida queda en la URL (`pant`) y se conserva al cambiar de rol. |
| Historias | `docs.historias`, filtradas por el rol activo (Público ve todas); cada una enlaza a sus pantallas. |
| Simulación | Lo que la app publica con `demo-sim` (ver `ADAPTAR-DEMO.md` §4). Sin mensajes, no aparece. |
| Escenario | `apps[].escenarios[]`. |
| Casos | `apps[].casos`, con el recorrido (paso a paso, automático, reiniciar). |
| Datos | Restablecer: `DEMO.restablecer()`, si no el prefijo `almacen`; nunca borra claves `marco*`. |

Con 1100 px o más el panel se acopla a la derecha y empuja la app; más angosto, se superpone.

## Casos

Un archivo por app, `casos/<app>.js`. Siguen las reglas 2 a 6.

```js
window.CASOS = [
  { id: "1", titulo: "Caso 1", plataforma: "web",
    steps: [
      { t: "goto", body: "Empezamos en el inicio." },
      { t: "click", sel: "a.card", body: "Abrimos la tarjeta." }
    ], falta: "" }
];
```

- `t`: `goto` (con `url` opcional), `click` o `note` (resalta sin pulsar).
- `sel` puede entrar a un iframe interno del mismo origen con `>>`: `iframe[name="maqueta"] >> #n2 .cell`. El runner espera a que cargue (hasta 5 s) y ubica el resaltado sumando la posición de cada iframe.
- `abrir` (en `note` o `click`): selector que se pulsa **solo si `sel` todavía no está**, con alternativas `a || b` (un panel lateral, un menú, una pestaña).
- `plataforma`: `"web"` o `"mobile"`. Sin ella, vale para la plataforma elegida.
- `grupo` (opcional): la sección `casos` de una fase con `grupos` muestra solo los suyos.
- `rol` (opcional): id del rol con que corre; «Correr en la demo» lo pone en «Ver como». Sin él, si la app tiene un solo rol, vale ese.
- `hu` (opcional): ids de las historias que recorre; en Casos son enlaces a su historia.
- `flujo` (opcional): id del flujo que recorre; en Casos abre la pestaña de Flujos que lo contiene.
- `resumen` (opcional): una línea con lo que demuestra; sale en la lista y en el detalle.
- Con `?dev=1` el modo dev da el selector de lo que se pulsa. Los pasos se prueban en un iframe del mismo origen, **por http** (no `file://`).

## Documentación

Otra capa: la app no sabe que existe. Las pestañas y fases salen de `docs.fases[]`, `actual` marca la fase que abre por defecto. Una pestaña es una página del proyecto (`url`) o una **sección** que el marco pinta desde JSON (`seccion`). **Roles es siempre fija**: sale en cada fase con la matriz de capacidades y las apps por plataforma, y no se declara ni se absorbe con `junta`; `registrar` avisa si un proyecto lo intenta. Sin `docs`, la vista muestra su estado vacío.

| Sección | Fuente | Qué pinta el marco |
|---|---|---|
| `historias` | `docs.historias` | Todas las historias, agrupadas y filtrables por rol, con criterios, adjuntos, Jira y botones a sus vistas o pantallas (abren la vista Demo con app, rol y pantalla). La misma fuente del panel. |
| `superficie` | `docs.vistas` | El catálogo agrupado: una tarjeta por vista con su previa (ver «Previas y capturas»), app · plataforma · rol, para qué, contiene, acciones, estados, sus HU y «Abrir en la demo». |
| `flujos` | `fuente` (`docs/flujos*.json`, schema `motor/schema/docs/flujos.schema.json`) + `docs.vistas` | Lienzo con zoom y arrastre: un carril por rol, cada nodo es una vista del catálogo con su previa (1440×900), flechas de acción y de variante, cruces entre carriles en «Todos», lentes Producto (`d`, HU) y Técnica (`tec`, query). Clic: abre esa vista, con su variante, en la Demo. `previewQuery` se suma solo a las miniaturas. |

**Previas y capturas.** Superficie, Flujos y Responsive muestran la captura de cada vista si existe en `proyectos/<id>/capturas/` (la genera `npm run capturas`, con Playwright; `--faltantes` solo completa lo que falta). Sin captura, la vista carga en vivo: de a una, nunca mientras se hace scroll o se arrastra, y la que se aleja se descarga, porque los iframes comparten hilo con el marco. Responsive trae «Ver en vivo» por fila, o sin miniaturas con `previas: false` en su fuente; un clic en Flujos o «Abrir en la demo» abre la vista real. La clave de la captura es la URL de la previa (con `previewQuery`) más su tamaño: si la vista cambia de query, vuelve a en vivo hasta regenerar. La captura muestra el estado inicial de la demo y se regenera cuando cambian las pantallas.

Una vista del catálogo se declara con `app`, `plataforma?`, `rol?`, `pantalla?` (reusa la `query` y el `hash` de `apps[].pantallas`), `query?` y `ruta?`; con eso el marco arma la URL exacta. `registrar` avisa de fuentes que no existen, secciones desconocidas, y vistas con app, pantalla, rol o historia que no existen.

## Conectado, una plataforma o desconectado

| Caso | Cómo se modela | Qué se ve |
|---|---|---|
| **Conectado** | Una app con `web` y `mobile`. | Selector Web / Móvil / Ambos. |
| **Una plataforma** | La app declara solo una. | Insignia fija. |
| **Desconectado** | Dos proyectos, cada uno con sus roles y documentación. | Dos tarjetas en la portada. |

Web y móvil son el mismo proyecto mientras compartan roles, casos y ciclo de entrega. Cuando dejan de compartirlos se separan, sin vínculo ni datos compartidos; para agruparlos comparten `etiqueta`.

## Carpetas

```
index.html               portada de proyectos (entra directo con uno solo)
demo.json                nombre y cliente de la demo (lo escribe new-demo)
proyecto/                la vista del proyecto
proyectos/
├─ index.js              lo genera npm run registrar
└─ <id>/
   ├─ proyecto.json
   ├─ web/<app>/  mobile/<app>/
   ├─ casos/<app>.js
   └─ docs/
motor/                   marco.js, marco.css, runner.js, motor.json, CHANGELOG.md, schema/
shared/                  base.css, logos
web/  mobile/            marco anterior (demos sueltas, siguen funcionando)
scripts/                 dev, estado, registrar, cambio, new-demo, new-proyecto, new-app, update-motor, nueva-app
```

**Marco anterior intacto:** `web/` y `mobile/` (con `apps/<id>/app.json`) siguen funcionando y la portada trae un enlace discreto «Demos sueltas». Un proyecto puede apuntar a una de esas apps con `inicio: "../../web/apps/<id>/index.html"`, sin mover nada: esa es la migración.

## Scripts

| Comando | Hace |
|---|---|
| `npm run dev` | Servidor en `:8770`; al arrancar imprime la URL del marco y de cada app. Acepta el prefijo de Pages (`/<repo>/`), así que las URLs locales son las de Pages. `RAIZ=<carpeta>` sirve otra carpeta (p. ej. el repo que contiene al marco). Las apps con `proxy` se enrutan a su dev server. |
| `npm run registrar` | Regenera `proyectos/index.js` y los índices del marco anterior; avisa de rutas rotas. |
| `npm run cambio` | Anota cambios del proyecto y corta su versión (ver «Versión y cambios»). |
| `npm run new-demo` | Crea una demo (ver `CREAR-DEMO.md`). |
| `npm run new-proyecto` | Agrega un proyecto vacío a una copia (ver `CREAR-DEMO.md`). |
| `npm run new-app` | Agrega o completa una app en un proyecto (ver `CREAR-DEMO.md`). |
| `npm run update-motor` · `npm run estado` | Traer el motor nuevo y ver el estado de la copia (ver `MOTOR.md`). |
| `npm run nueva-app` | Flujo anterior (no confundir con `new-app`): una app suelta en `web/apps/` o `mobile/apps/`. |

## Cómo crece

| Para agregar | Se toca | No se toca |
|---|---|---|
| Un proyecto | Una carpeta `proyectos/<id>/` con su `proyecto.json` | El marco ni los otros proyectos |
| Una app | Una entrada en `apps[]` | Las otras apps ni los roles |
| Una plataforma | Una clave bajo la app | Las otras plataformas |
| Una fase | Una entrada en `docs.fases[]` | La fase anterior |
| Un rol | El catálogo y la lista de la plataforma que lo usa | Las pantallas |

Después de editar `proyecto.json`: `npm run registrar` (`npm run dev` lo hace al arrancar). Muchas demos las junta el catálogo `naowee-demos-hub`, no el marco.

## Pendiente

- Mover las apps del marco anterior (`web/apps/`, `mobile/apps/`) a `proyectos/<id>/` una vez probado el modelo; hoy ningún proyecto de la plantilla las usa.
- Qué rutas ve cada rol: al cambiar de rol se conserva la ruta (hash) siempre; el JSON todavía no declara permisos por ruta.
- «Comparar» no se combina con «Ambos» (serían tres superficies).
- Validar en `registrar` los campos de `roles` y `capacidades` (las pestañas de `docs.fases` y el catálogo de vistas ya se validan).
- Secciones del plan que faltan: Para qué existe, Flujos, Datos, Base técnica, Anexos y Responsive (`PLAN-DOCUMENTACION.md`).
