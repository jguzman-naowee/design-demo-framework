# Crear una demo: copia limpia del marco

El marco es una **plantilla**. Cada demo nueva es una **copia limpia** en su propia carpeta (`design-demo-<id>`), sin apps ni proyectos de otras demos. Cada copia es independiente y el marco original no se toca.

- Dentro de una copia hay uno o varios **proyectos** (`PROYECTOS.md`). Con uno solo se entra directo.
- La cabecera de la copia lleva el nombre de la demo y el cliente (`demo.json`).
- Lo que junta muchas demos es el catálogo `naowee-demos-hub`, no el marco.

## Etapa 0 · Armar el marco (una vez, antes de copiarlo)

Si el marco está incompleto, cada copia hereda el error.

1. Partir de este repo, que es la plantilla: el motor (`motor/motor.json → archivos`: `motor/`, `shared/`, `proyecto/`, `scripts/`, `docs/`, `RULES.md`…). Los cambios al motor se hacen solo aquí, con versión y CHANGELOG (`MOTOR.md`).
2. Las vistas leen solo `proyecto.json`: portada, Demo (web, móvil, ambos, Comparar, Ver como), Casos, Roles y Documentación.
3. Dejar un proyecto de muestra, `proyectos/ejemplo/`, con una app web y una móvil vacías. `new-demo` no lo copia (nunca copia `proyectos/`).
4. Verificar con el ejemplo:
   - la portada lista el proyecto y se entra; con uno solo se entra directo;
   - una app con una plataforma no muestra selector; con las dos, Web / Móvil / Ambos;
   - web con `375 · 768 · 1280 · Ajustar · Comparar`;
   - «Ver como» trae Público primero y conserva la ruta al cambiar de rol;
   - los casos corren paso a paso y muestran su `falta`;
   - objetivos táctiles ≥ 44 px, foco visible, `aria-live` en el paso (regla 7);
   - todo corre con `npm run dev`, sin servicios (regla 9).
5. `npm run check-sdk` en 0 errores (estilo estricto: tokens de foundations vía `motor/tokens.css` y clases `nwt-*`; ver `SDK.md`).
6. El marco queda **limpio**: sin demos reales. Cambios en rama; el commit se aprueba.

## Etapa 1 · Elegir qué demo se va a hacer

| Campo | Qué se responde |
|---|---|
| Nombre, cliente e id | Texto de la cabecera, cliente, e id en kebab-case |
| Fase | «Fase 1» |
| Apps | Por cada una: nombre y plataformas (web, móvil o ambas) |
| Roles | Id, etiqueta y qué puede cada uno |
| Casos | Los primeros, por app |
| Documentación | Sí o no; si sí, las pestañas |
| Origen de cada app | Build nuevo a copiar, o repo existente (ver abajo) |

**Una demo o dos:** si web y móvil comparten roles, casos y ciclo de entrega, es un proyecto con dos plataformas. Si no, son dos proyectos (`PROYECTOS.md`, «Conectado o desconectado»).

## Etapa 2 · Copiar con `new-demo`

```bash
npm run new-demo -- <id> --nombre "Texto" --sdk <original|react|stencil> [--cliente "X"] [--fase "Fase 1"] \
  [--proyecto <id-del-proyecto>] [--en <carpeta>] \
  [--web <app>=<carpeta-del-build>]... [--mobile <app>=<carpeta-del-build>]...
```

| Flag | Qué hace |
|---|---|
| `<id>` | Kebab-case. Nombra la carpeta (`design-demo-<id>`) y el proyecto. |
| `--nombre` | Nombre de la demo y del proyecto. Por defecto, el `id`. |
| `--cliente` | Va a `demo.json` y a la `etiqueta` del proyecto. |
| `--fase` | Fase del proyecto. |
| `--proyecto` | Id del proyecto si no es el de la demo. |
| `--en` | Carpeta destino. Por defecto `../design-demo-<id>`; no puede estar dentro del marco. |
| `--web`, `--mobile` | `<app>=<carpeta>`: copia ese build (debe tener `index.html`) a `proyectos/<proyecto>/<plataforma>/<app>/` y declara la app. Se repite por app. |
| `--sobre` | Instala el marco sobre un repo existente: ver «Sobre una demo existente». |

**Qué copia:** exactamente las rutas de `motor/motor.json → archivos` (el motor), más `.gitignore`, `.nojekyll` y `LICENSE` si existen.

**Qué no copia:** nada de `contenido` (`demo.json`, `proyectos/`, `web/apps/`, `mobile/apps/`, `README.md`), ni `.git`, `node_modules` o `.DS_Store`. Deja vacíos los índices `web/apps/index.js` y `mobile/apps/index.js`.

**Qué crea:** `demo.json` (`nombre`, `cliente`, `iniciales`) y `proyectos/<proyecto>/proyecto.json` con `$schema`, `motor` (el contrato vigente), `roles: []`, `docs.fases: []` y las apps declaradas (su `nombre` es el id: se edita). Corre `registrar`, hace `git init` local y avisa de rutas rotas.

**Qué nunca hace:** `git push`, `git commit`, crear repo remoto ni publicar Pages. Se niega si el destino ya existe.

Ejemplo:

```bash
npm run new-demo -- mi-demo --nombre "Mi demo" --cliente "Cliente" --fase "Fase 1" --sdk stencil \
  --web app-1=../build-app-1/dist --mobile app-2=../build-app-2/dist
cd ../design-demo-mi-demo && npm run dev     # http://localhost:8770/
```


**`--sdk` es obligatorio (regla 24):** con qué sigue la demo. `original` = la app sigue como viene (lo normal al
adaptar), `react` = `sdk-react-components`, `stencil` = `sdk-stencil-components`. **Lo nuevo va en `stencil`**
salvo que haya una razón escrita para otra cosa. Queda en `demo.json → sdk` y en cada app; `new-app` lo hereda
de `demo.json` si no se pasa.

## Agregar a una copia que ya existe

Dentro de la copia, sin volver a `new-demo`:

```bash
npm run new-proyecto -- <id> --nombre "Texto" [--fase "Fase 1"] [--etiqueta "Cliente"]
npm run new-app -- <proyecto> <app> [--nombre "X"] [--web <build> | --web-inicio <ruta>] [--mobile <build> | --mobile-inicio <ruta>] [--sdk <original|react|stencil>]
```

- `new-proyecto` crea `proyectos/<id>/proyecto.json` con `$schema` y `motor`. No pisa uno existente.
- `new-app` agrega la app o completa la plataforma que le falta. `--web`/`--mobile` copian un build (con `index.html`) a `proyectos/<p>/<plataforma>/<app>/`; `--web-inicio`/`--mobile-inicio` solo apuntan, con ruta relativa a `proyectos/<p>/`. Nunca pisa una plataforma ya declarada.
- Ambos corren `registrar` al final. `new-app` no es `nueva-app` (flujo anterior, apps sueltas en `web/apps/`).

## Mantener el motor al día

La copia no edita su motor: lo recibe de la plantilla. `npm run estado` dice si está atrás; `npm run update-motor -- --dry-run` muestra qué cambia y `npm run update-motor` lo aplica (solo rutas del motor, sin commit). Detalle en `MOTOR.md`.

## Etapa 3 · Montar las apps

1. Ajustar cada app para correr dentro del marco: base relativa, hash routing, sin API ni service worker (`MONTAR-DEMO-MOBILE.md` §2).
2. En `proyecto.json`: roles, lo que cada plataforma consume y las diferencias (contrato en `PROYECTOS.md`).
3. Un archivo de casos por app: `casos/<app>.js` (regla 2).
4. Si hay documentación, declarar sus fases y pestañas en `docs.fases[]`.
5. `npm run registrar` y revisar los avisos.

## Etapa 4 · Cerrar la copia

- [ ] `proyecto.json` completo: roles, apps, casos y docs.
- [ ] Cada caso declara su `falta`.
- [ ] Datos ficticios; nada hardcodeado a un tenant.
- [ ] Las verificaciones de la etapa 0 pasan con la demo real.
- [ ] `npm run registrar` sin avisos.
- [ ] `npm run check-sdk` en 0 errores y motor al día (`npm run estado`).
- [ ] Commit local con aprobación; push, PR y Pages solo cuando se pidan.
- [ ] Agregar la demo al array `DEMOS` de `naowee-demos-hub` (otro repo: otra aprobación).

## Sobre una demo existente

Si la demo ya está hecha en su repo, no se copia: el marco se instala en `<repo>/marco/` con `new-demo --sobre` y el proyecto apunta a las pantallas del repo, sin tocar la app. Paso a paso, requisitos y problemas frecuentes: **`ADAPTAR-DEMO.md`**.

## Qué cambia respecto al flujo anterior

| Antes | Ahora |
|---|---|
| Un marco con todas las demos adentro | Una copia limpia del marco por demo |
| `npm run nueva-app` | `npm run new-demo`, y en una copia `new-proyecto` / `new-app` (`nueva-app` sigue como flujo anterior) |
| `shared/marco.*`, `shared/runner.js` | `motor/marco.*`, `motor/runner.js` |
| Copia sin versión | Motor versionado; `update-motor` lo trae de la plantilla |
| `web/apps/<id>/` y `mobile/apps/<id>/` | `proyectos/<id>/web/<app>/` y `proyectos/<id>/mobile/<app>/` |
| `app.json` por app | `proyecto.json` por proyecto |
| `casos.js` por app | `casos/<app>.js` |
