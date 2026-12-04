# Qué es y cómo empezar

El marco es una **plantilla** para armar demos de diseño de Naowee. Cada demo es una **copia limpia** del marco; lo que se muestra sale de archivos JSON, no de pantallas escritas a mano.

## El modelo

```
Demo             una copia del marco (demo.json: nombre y cliente)
└─ Proyecto      lo que se entrega (proyectos/<id>/proyecto.json)
   └─ App        una superficie del proyecto
      └─ Plataforma   web, móvil o ambas
```

- Con **un solo proyecto** no hay portada: se entra directo (`?todos` fuerza la portada).
- **Web** siempre trae responsive. **Móvil** va en un marco de teléfono y es un diseño propio, no la web encogida.
- **Público** es «sin rol» y siempre aparece en «Ver como».
- Todo sale de `proyecto.json`. Crecer es agregar datos, no código del marco.

El detalle de cada campo está en [Contrato de proyecto.json](#/d/proyectos).

## Qué hay en las carpetas

| Carpeta o archivo | Qué es | Capa |
|---|---|---|
| `motor/` | `marco.js`, `marco.css`, `runner.js`, `tokens.css`, schemas, `motor.json`, `CHANGELOG.md` | motor |
| `index.html`, `proyecto/` | La portada y la vista del proyecto | motor |
| `scripts/` | Todos los comandos (`npm run …`) | motor |
| `docs/`, `RULES.md` | Documentación y reglas | motor |
| `shared/`, `web/`, `mobile/` | Estilos del marco anterior y sus índices | motor |
| `demo.json` | Nombre, cliente y SDK de la demo | contenido |
| `proyectos/<id>/` | `proyecto.json`, las apps, `casos/<app>.js`, `docs/` | contenido |
| `guia/` | Esta guía. Solo vive en la plantilla | — |

**Motor** es lo compartido y versionado: llega a cada copia con `update-motor` y no se edita en una copia. **Contenido** es lo propio de cada demo. La lista oficial está en `motor/motor.json`; si esta tabla y el JSON no coinciden, vale el JSON. Más en [El motor y sus versiones](#/d/motor).

## Primeros pasos

No hay dependencias que instalar (solo Playwright, y solo para `npm run capturas`).

```bash
cd ~/Naowee/design-demo-framework
npm run dev          # http://localhost:8770 — imprime la URL del marco y de cada app
npm run estado       # solo lectura: motor, foundations, proyectos, pendientes y git
```

Para una demo nueva:

```bash
npm run new-demo -- mi-demo --nombre "Mi demo" --cliente "Cliente" --sdk stencil
cd ../design-demo-mi-demo && npm run dev
```

`--sdk` es obligatorio (regla 24): `original` (la app sigue como viene), `react` o `stencil`. Lo nuevo va en `stencil`.

## Qué quiero hacer

| Quiero… | Leer |
|---|---|
| Crear una demo desde cero | [Crear una demo](#/d/crear-demo) |
| Mostrar una demo que ya existe en su repo, sin tocarla | [Adaptar una demo](#/d/adaptar-demo) |
| Agregar un proyecto o una app a una copia | [Comandos](#/d/comandos) |
| Entender un campo de `proyecto.json` | [Contrato](#/d/proyectos) |
| Escribir casos de recorrido | Sección «Casos» del [Contrato](#/d/proyectos) |
| Anotar qué cambió en la demo | Sección «Versión y cambios» del [Contrato](#/d/proyectos) |
| Traer el motor nuevo a una copia | [El motor y sus versiones](#/d/motor) |
| Saber qué se exige antes de cerrar | [Reglas por tema](#/d/reglas-por-tema) |
| Entender cómo se arma por dentro | [Cómo funciona](#/d/como-funciona) |

## Lo que el marco nunca hace

- No edita la app que muestra (regla 1; adaptar es aditivo).
- No usa servicios: los datos son una foto fija (regla 9).
- No hace `git push`, `gh pr` ni publica Pages. Esas acciones las pide cada persona en el momento.
