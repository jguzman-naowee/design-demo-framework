# Cómo funciona por dentro

Resumen verificado contra `scripts/`, `motor/` y `proyecto/`. Si algo de acá contradice al código, manda el código.

## 1 · Dos capas

El marco se parte en **motor** (código compartido, con versión) y **contenido** (lo de cada demo). La fuente de esa partición es `motor/motor.json → archivos` y `→ contenido`. `new-demo` copia exactamente `archivos`; `update-motor` reemplaza solo esas rutas y nunca toca `contenido`. Por eso una carpeta que no está en ninguna de las dos listas (como `guia/`) vive solo en la plantilla.

## 2 · De JSON a pantalla

```
proyectos/<id>/proyecto.json   +   demo.json
            │   npm run registrar   (también al arrancar npm run dev)
            ▼
proyectos/index.js             window.DEMO y window.PROYECTOS (generado: no se edita)
            │
            ├── index.html     portada de proyectos
            └── proyecto/      las vistas de un proyecto
                    └── ambas usan motor/marco.js (window.Marco) para pintar
```

- `registrar` lee cada `proyecto.json`, arma el índice y **avisa sin frenar** de lo que está roto: contrato ausente o atrás, app sin `sdk`, rutas de `inicio` o `casos` que no existen, JSON inválido.
- La portada y las vistas no leen nada más del proyecto (regla 11).
- Con un proyecto, `index.html` redirige a `proyecto/?p=<id>`.

## 3 · La vista de un proyecto

Tiene **dos vistas**: **Documentación** y **Demo**. Casos, Roles y Cambios son pestañas fijas dentro de Documentación; un enlace antiguo `?v=casos` se redirige ahí.

**Demo.** Una barra de una sola línea: app · plataforma · responsive · Ver como · Presentar · Configuraciones. La app se muestra en un `iframe` del **mismo origen**. Su URL sale del `inicio` de la plataforma más los parámetros que el marco le suma:

| Parámetro hacia la app | Para qué | Cómo se llama |
|---|---|---|
| rol | «Ver como» | `rol` por defecto; cambia con `rolParam` |
| escenario | Variante de datos | `hoy` por defecto; cambia con `escenarioParam` |
| `marco=1` | Que la app oculte su panel propio (regla 25) | cambia con `marcoParam` |

Anchos de la web: `375 · 768 · 1280 · Full HD · Ajustar · Comparar`.

**Configuraciones** es el panel de la demo y el único centralizador (regla 25): Ver como, Pantallas, Historias, Simulación, Escenario, Casos y Datos. Cada sección aparece solo si el proyecto aporta datos. Atajo ⌘/Ctrl+Shift+L.

**Documentación.** Fases y pestañas salen de `docs.fases[]`. Una pestaña es una página (`url`) o una **sección** que el marco pinta desde JSON (`historias`, `superficie`, `flujos`, …). Roles es fija en toda fase.

## 4 · El estado vive en la URL

La vista del proyecto guarda lo que se ve en la URL (con `replaceState`), así cualquier pantalla se comparte con un enlace.

| Parámetro | Valores | Qué fija |
|---|---|---|
| `p` | id del proyecto | Proyecto |
| `v` | `docs` · `demo` | Vista |
| `d` | id de pestaña | Pestaña abierta de Documentación |
| `f` | id de fase | Fase de Documentación |
| `app` | id de app | App |
| `plat` | `web` · `mobile` · `ambos` | Plataforma |
| `w` | `375` · `768` · `1280` · `1920` · `fit` · `cmp` | Ancho |
| `rol` | id de rol | «Ver como» |
| `esc` | valor de escenario | Escenario |
| `pant` | id de pantalla | Pantalla elegida en el panel |
| `caso` | id de caso | Caso seleccionado |
| `modo` | `presentar` | La app llena la ventana |
| `dev` | `1` | Modo dev de casos: muestra el selector de lo que se pulsa |

En la portada, `?todos` fuerza la lista aunque haya un solo proyecto.

## 5 · Los casos

`casos/<app>.js` declara `window.CASOS`. `motor/runner.js` los recorre **sobre el iframe**: busca cada elemento por selector, lo resalta y lo pulsa. Por eso se exige **mismo origen y http** (nunca `file://`). Un paso cuyo selector no existe falla con mensaje claro (regla 4), y cada caso declara su `falta` (regla 6). Formato completo en la sección «Casos» del [Contrato](#/d/proyectos).

## 6 · El estilo

El marco se ve **solo** con `sdk-frontend-foundations`. Orden de carga en cada página:

1. `motor/vendor/foundations/styles.css`
2. `motor/vendor/foundations/components.css`
3. `motor/tokens.css` (el traductor: único archivo con valores, todos `var(--naotech-…)`)
4. `motor/marco.css` (solo layout)

`npm run check-sdk` falla si aparece un color, radio, sombra o fuente literal, un token que no existe o una clase `nwt-*` inventada. Esta guía sigue la misma regla. Más en [Estilo estricto](#/d/sdk).

## 7 · Cómo llega un cambio al motor

Todo va en una dirección: **foundations → motor → cada demo**.

1. `sync-foundations` (en la plantilla) copia lo que el motor usa a `motor/vendor/foundations/`.
2. Se sube la versión en `motor/motor.json` y se escribe su entrada en `motor/CHANGELOG.md`. Sin subir la versión, ninguna copia lo recibe.
3. En cada copia, `update-motor` trae las rutas del motor.

Detalle en [El motor y sus versiones](#/d/motor).

## 8 · Servidor local

`npm run dev` sirve la carpeta en `:8770`, como estático. Responde también bajo el prefijo de Pages (`/<repo>/`), así que las URLs locales son las de Pages. Si una app declara `proxy`, enruta la carpeta de su `inicio` a ese dev server para mantener el mismo origen. `RAIZ=<carpeta>` sirve otra raíz (el repo que contiene al marco).
