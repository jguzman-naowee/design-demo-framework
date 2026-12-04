# Adaptar una demo que ya existe

Monta el marco **sobre** una demo hecha, en su propio repo, sin editar la app. El marco se instala en `<repo>/marco/` y su `proyecto.json` apunta a las pantallas del repo. Para una demo nueva: `CREAR-DEMO.md`. Contrato de `proyecto.json`: `PROYECTOS.md`.

## 1. Diagnóstico: qué necesita la app

| Requisito | Si no se cumple |
|---|---|
| Se abre desde un servidor http, **mismo origen** que el marco | Sin eso el recorrido de casos no puede pulsar ni resaltar. |
| No bloquea ser embebida (sin `X-Frame-Options` ni `frame-ancestors` restrictivo) | El iframe sale en blanco. Ver «Problemas frecuentes». |
| Cada pantalla tiene URL propia, de preferencia con hash (`#/ruta`) | No se puede apuntar una app a una pantalla. |
| Acepta `?rol=<id>` y `?hoy=<valor>` | «Ver como» y escenarios no cambian nada; el resto funciona. |
| Datos fijos, sin servicios (regla 9) | El caso depende de algo que la demo no controla. |

Los dos primeros son obligatorios; el resto, deseable. Si la demo se abría con doble clic (`file://`), ahora hay que servirla.

## 2. Instalar el marco con `--sobre`

Desde el repo del marco:

```bash
npm run new-demo -- <id> --sobre <ruta-al-repo> --nombre "Texto" --sdk <original|react|stencil> [--cliente "X"] \
  [--fase "Fase 1"] [--proyecto <id>] \
  [--web <app>=<ruta-dentro-del-repo>]... [--mobile <app>=<ruta-dentro-del-repo>]...
```

- Crea `<repo>/marco/` con el marco, `demo.json` y `proyectos/<id>/proyecto.json`.
- No toca ningún archivo del repo fuera de `marco/`. No hace `git init`, commit ni push.
- Cada `--web` / `--mobile` declara una app con `inicio: "../../../<ruta>"` (sube de `marco/proyectos/<id>/` a la raíz del repo).
- Valida que exista la ruta **sin** el `#…`; el hash se conserva en el `inicio`.
- Se niega si `<repo>/marco/` ya existe.

## 3. Ajustar `proyecto.json`

El script deja `roles: []`, `docs.fases: []` y el `nombre` de cada app igual a su id. Completar en `<repo>/marco/proyectos/<id>/proyecto.json`:

- `apps[].nombre`, y por plataforma `rolParam` / `escenarioParam` si la app no usa `rol` / `hoy`.
- `roles[]` y, por plataforma, `roles[]` con los ids que consume.
- `apps[].casos` (`casos/<app>.js`), `docs.fases[]` y `diferencias` solo donde cambie algo.
- `inicio` puede llevar hash: `"../../../svn/index.html#/ruta"`.
- Un micro-frontend con dev server: `proxy` (ver «Problemas frecuentes»).

Después, `npm run registrar` avisa de rutas rotas.

## 4. Ganchos opcionales en la app

Todos son opcionales. Sin ellos el marco funciona con menos comodidad.

| Gancho | Para qué |
|---|---|
| `parent.postMessage({ type: "demo-ruta", hash: location.hash }, "*")` en cada navegación | Conservar la ruta al cambiar de rol. |
| `window.DEMO.restablecer()` | «Restablecer datos» del panel. Sin él, se borran las claves con el prefijo `apps[].almacen` (o todo menos `marco*`). |
| Ocultar el panel propio si llega `?marco=1` | Que el panel del marco sea el único (regla 25). «Abrir en pestaña nueva» no manda el parámetro: la app sola sigue con su panel. |
| `parent.postMessage({ type: "demo-sim", grupos: [{ id, etiqueta, valor, opciones: [{ valor, etiqueta }] }] }, "*")` | Controles de simulación de la pantalla en el panel. El marco responde `{ type: "demo-sim-set", id, valor }` y pide el estado con `{ type: "demo-sim-get" }`; una pantalla sin simulación manda `grupos: []`. |
| `parent.postMessage({ demo: "abrir-panel" }, "*")` | Que la app abra Configuraciones. |

## 5. Correr

```bash
cd <repo>/marco && RAIZ=.. npm run dev
# http://localhost:8770/   (también /marco/)
```

`RAIZ=..` sirve el repo entero (la app y el marco en el mismo origen); `/` es el home de la demo (el marco, sin `/marco` en la URL); en Pages, que es estático, el marco queda en `/marco/` y un `index.html` en la raíz puede redirigir a él.

## 6. GitHub Pages

Publicar el repo completo, no solo `marco/`: la app y el marco deben salir del mismo origen. Con `RAIZ` el origen es local; en Pages es el del sitio. Pages sirve bajo `/<repo>/`: una app que use rutas absolutas (un export de Next, p. ej.) se construye con ese prefijo, y `npm run dev` lo acepta igual, así que se prueba en local con la misma URL. La app sigue abriéndose sola en su ruta de siempre. Publicar es otra aprobación (`ship-gate`).

## 7. Qué NO hacer

- No editar la app para encajar en el marco (regla 1): la adaptación es aditiva.
- No mover ni renombrar las pantallas del repo.
- No tocar nada fuera de `marco/`.
- No probar casos desde `file://`.
- No copiar la app dentro del marco: se apunta a ella con `inicio`.

## 8. Problemas frecuentes

| Síntoma | Causa y arreglo |
|---|---|
| El iframe sale en blanco | La app o su servidor manda `X-Frame-Options` o `Content-Security-Policy: frame-ancestors`. Quitarlo en el entorno de la demo. «Abrir en pestaña nueva ↗» (pie del panel) abre la app sin marco. |
| Los casos no pulsan nada | Origen distinto o `file://`. Servir todo con `RAIZ=..` o Pages. |
| `registrar` avisa «no existe …» | La ruta de `inicio` no resuelve desde `proyectos/<id>/`. Contar los `../`. |
| El hash se pierde al cambiar de rol | Falta el gancho `demo-ruta`. |
| «Ver como» no cambia nada | La app no lee `?rol=`; declarar `rolParam` si usa otro nombre. |
| Micro-frontend federado | No corre solo: arrancarlo con su arnés y declarar `proxy` en la plataforma; `npm run dev` enruta la carpeta del `inicio` a ese dev server (mismo origen). |
| `RAIZ debe contener al marco` | `RAIZ` no es la carpeta que contiene a `marco/`. |

## 9. Ejemplo trabajado: IVC SVN

**Ejemplo, sin probar.** Repo `design-demo-ivc-svn`, que no se modifica. Superficies: IVC web en `suid/app.html` (roles por `?rol=profesional|coordinador|director`, ruta `#/control-acceso/infractores`); SVN en `svn/index.html` (`#/compra` móvil, `#/puerta` móvil + tablet + consola, `#/policia` tablet y escritorio); documentación en `docs/index.html`, visor con 9 pestañas (`trabajos`, `hu`, `roles`, `superficie`, `flujos`, `datos`, `arquitectura`, `anexos`, `responsive`), cada una en `docs/<x>.html`.

Instalar (desde el marco):

```bash
npm run new-demo -- ivc-svn --sobre <ruta>/design-demo-ivc-svn \
  --nombre "IVC SVN" --cliente "Ministerio del Deporte" --sdk original \
  --web ivc=suid/app.html --mobile compra=svn/index.html#/compra
```

`proyectos/ivc-svn/proyecto.json` completado (resumen):

```json
{
  "nombre": "IVC SVN", "fase": "Fase 1", "etiqueta": "Ministerio del Deporte",
  "roles": [
    { "id": "profesional", "etiqueta": "Profesional", "ini": "PR" },
    { "id": "coordinador", "etiqueta": "Coordinador", "ini": "CO" },
    { "id": "director", "etiqueta": "Director", "ini": "DI" }
  ],
  "apps": [
    { "id": "ivc", "nombre": "IVC · Control de acceso",
      "web": { "inicio": "../../../suid/app.html#/control-acceso/infractores",
               "roles": ["profesional", "coordinador", "director"] } },
    { "id": "compra", "nombre": "SVN · Compra",
      "mobile": { "inicio": "../../../svn/index.html#/compra" } }
  ],
  "docs": { "fases": [
    { "id": "f1", "nombre": "Fase 1", "actual": true,
      "pestanas": [
        { "id": "trabajos", "etiqueta": "Trabajos", "url": "../../../docs/trabajos.html" },
        { "id": "hu", "etiqueta": "Historias de usuario", "url": "../../../docs/hu.html" }
      ] }
  ] }
}
```

Las demás pestañas (`roles`, `superficie`, `flujos`, `datos`, `arquitectura`, `anexos`, `responsive`) siguen el mismo patrón. `#/puerta` y `#/policia` se agregan como apps con sus plataformas. Correr: `cd <repo>/marco && RAIZ=.. npm run dev` → `http://localhost:8770/marco/`.
