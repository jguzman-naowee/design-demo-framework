# Comandos

Salen de `package.json` y del encabezado de cada `scripts/*.mjs`. Si una opción de otro documento no aparece acá, manda el script.

Ninguno hace `git push`, `gh pr` ni publica Pages. `new-demo`, `new-proyecto`, `new-app`, `update-motor` y `cambio` **escriben archivos**; ninguno hace commit.

## Día a día

| Comando | Hace | Opciones |
|---|---|---|
| `npm run dev` | Servidor estático en `:8770`. Imprime la URL del marco y de cada app. | `PORT=<n>` · `RAIZ=<carpeta>` sirve otra raíz |
| `npm run registrar` | Regenera `proyectos/index.js` y los índices del marco anterior. Avisa de rutas rotas, contrato atrás y apps sin `sdk`. | — |
| `npm run estado` | Reporte de solo lectura: motor, foundations, `check-sdk`, proyectos, pendientes y git. | `-- --todas` (en la plantilla) lista las demos de `~/Naowee` |
| `npm run check-sdk` | Verifica el estilo estricto. Sale con 1 si hay errores. | — |

## Crear y agregar

| Comando | Hace | Opciones |
|---|---|---|
| `npm run new-demo -- <id>` | Copia limpia del marco. Se niega si el destino existe. | `--nombre` · `--cliente` · `--fase` · `--proyecto` · `--en <carpeta>` · `--sdk <original\|react\|stencil>` (obligatorio) · `--web app=<build>` · `--mobile app=<build>` · `--sobre <repo>` |
| `npm run new-proyecto -- <id>` | Agrega un proyecto vacío a una copia. No pisa uno existente. | `--nombre` · `--fase` · `--etiqueta` |
| `npm run new-app -- <proyecto> <app>` | Agrega una app o completa la plataforma que le falta. Hereda el `sdk` de `demo.json`. | `--nombre` · `--web <build>` o `--web-inicio <ruta>` · `--mobile <build>` o `--mobile-inicio <ruta>` · `--sdk` |
| `npm run nueva-app -- <id>` | **Flujo anterior**: una app suelta en `web/apps/` o `mobile/apps/`. No confundir con `new-app`. | `--web` · `--desde <build>` · `--nombre` |

`new-demo --sobre <repo>` instala el marco en `<repo>/marco/` y no toca nada más del repo. Pasos en [Adaptar una demo](#/d/adaptar-demo).

## Versión y cambios de un proyecto

`npm run cambio -- <proyecto> …` escribe en `proyecto.json → cambios` y deja `proyectos/<id>/CHANGELOG.md`. No se edita a mano.

| Forma | Hace |
|---|---|
| `cambio -- <proyecto>` | Muestra la versión y los pendientes. |
| `… rompe\|nuevo\|ajuste\|arreglo "texto"` | Anota el cambio en «Sin publicar» con ID `CH-nnn` y fecha. Sube mayor, menor o parche. |
| `… doc CH-040` | Crea el `.md` de contexto de ese cambio. |
| `… enlazar CH-040 <hash>` · `enlazar 0.2.0 <hash>` | Liga un cambio o una versión a su commit. |
| `… quitar <n\|CH-040>` | Borra un pendiente. |
| `… cerrar [--version X.Y.Z]` | Corta la versión. La primera es 0.1.0; `--version` solo puede subir más. |

Opciones al anotar: `--app` · `--ambito demo|documentacion` · `--detalle` · `--donde "Menú › Pantalla"` · `--hu HU-1,HU-2` · `--ver <ruta>` · `--doc <ruta.md>` · `--commit h1,h2`.

El orden es: anotar → commit → `enlazar`. En Claude, `/cambio-demo` lo sintetiza desde el diff.

## Mantener el motor

| Comando | Dónde | Hace |
|---|---|---|
| `npm run update-motor` | En una copia | Reemplaza solo las rutas de `motor.json → archivos`. No hace commit. `-- --dry-run` muestra el CHANGELOG entre versiones y la lista. `-- --desde <plantilla>` o `PLANTILLA=<carpeta>` elige el origen. `-- --forzar` pisa cambios sin commit: solo si se pide. |
| `npm run sync-foundations` | En la plantilla | Copia de `../sdk-frontend-foundations` (ya construido) a `motor/vendor/foundations/`. `FOUNDATIONS=<ruta>` cambia el origen. No usa red. |

No corre `update-motor` en la plantilla ni `sync-foundations` en una copia. Detalle en [El motor y sus versiones](#/d/motor).

## Capturas de las previas

`npm run capturas -- [--proyecto <id>] [--faltantes] [--url <marco servido>] [--escala 0.5]` genera las capturas de Superficie, Flujos y Responsive en `proyectos/<id>/capturas/`. Necesita Playwright (`PLAYWRIGHT=<carpeta del paquete>`, el del proyecto o el global). Sin `--url`, levanta su propio servidor.

## Antes de cerrar una copia

```bash
npm run registrar     # sin avisos
npm run check-sdk     # 0 errores
npm run estado        # motor: … al día
```

La lista completa de cierre está en [Reglas por tema](#/d/reglas-por-tema).
