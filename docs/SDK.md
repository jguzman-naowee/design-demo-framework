# El motor y sdk-frontend-foundations

El motor (`motor/`, `index.html`, `proyecto/`) se ve **solo** con `sdk-frontend-foundations`. No está hecho con el SDK de React: usa su CSS (`styles.css` + `components.css`), sus clases `nwt-*` y sus tokens `--naotech-*`.

Orden de carga en cada página:

1. `motor/vendor/foundations/styles.css`
2. `motor/vendor/foundations/components.css`
3. `motor/tokens.css`
4. `motor/marco.css`

`shared/base.css` queda solo para el marco anterior (`web/`, `mobile/`).

- **Tema:** el de foundations en `body` (primario `default`, naranja). Los badges cambian de tema con `nwt-theme`. Para modo oscuro, `body[app-theme="dark"]`.
- **Tipografía:** Google Sans (`-naotech-sdk-google-sans`), elegida en `motor.json → fuente` entre las de foundations (`fonts/<nombre>.scss`). Sin ese campo, la que foundations trae por defecto (Inter). Iconos con `-naotech-icons`.
- **`motor/tokens.css` es el traductor:**
  - Es el único archivo con valores, y todos son `var(--naotech-…)`.
  - Se declara en `body` porque foundations declara ahí las rampas del tema.
  - `marco.css` usa esos alias o `--naotech-*` directos. No tiene colores, radios, sombras ni familias literales.

## Pieza ↔ SDK

| Pieza del marco | Clase / token del SDK | Estado |
|---|---|---|
| Botones (Entrar, Configuraciones, Siguiente…) | `nwt-button` + `__content`, `nwt-variant` quiet/mute | usa |
| Cerrar del drawer | `nwt-icon-button` mute | usa (`--naotech-icon-button-dimension: 44px`) |
| Insignias Web (informative) / Móvil (secondary), fase, nº de caso, «Público · sin rol» | `nwt-badge` quiet/loud, `--off --bordered` | usa (Público: borde punteado propio) |
| Tarjetas de portada, Casos y Roles | `nwt-card` quiet + `__body/__header/__content/__footer` | usa |
| Migas | `nwt-breadcrumb` | usa (`--naotech-breadcrumb-height: 44px`) |
| Separadores | `nwt-divider` | usa |
| Pestañas de vistas y de documentación | `nwt-tabs` + `__indicator` (ubicado por JS) | usa |
| Segmentados (plataforma, ancho, modo, escenario, filtro) | `nwt-tag-group` + `__pill` (ubicada por JS) | usa (`::after` lleva el objetivo de 36 a 44 px) |
| «Ver como» | `nwt-tag` / `--active` dentro de un `<button>` de 44 px | usa |
| Selector de app y de fase | `nwt-select` en `nwt-input-box` | usa (el foco lo marca `marco.js`, como React) |
| Cabecera | `nwt-toolbar` + `nwt-avatar` loud | usa |
| Barra de la demo | `nwt-subheader` | usa |
| «Pendiente» | `nwt-alert` warning, `--visible` | usa |
| Versión y tipo de cambio (vista Cambios, tarjeta) | `nwt-badge` neutral loud / positive · informative · caution · negative | usa |
| Vacíos | `nwt-empty-state` | usa |
| Enlaces sueltos | `nwt-textlink` | usa |
| Colores, radios, sombras, pesos, foco | `--naotech-primary-*`, `app-color-*`, `radius-*`, `shadow-*`, `font-weight-*`, `focus-ring-*` | traduce (`tokens.css`) |
| Marco de teléfono, escenario `.stage/.surf` | — | propio: no existe en el SDK |
| Foco y cursor del recorrido | — | propio: superpuesto al iframe |
| Panel de la demo (drawer acoplable) | `--naotech-z-drawer` | propio: el SDK no trae drawer |
| Listas del panel (pantallas, historias desplegables) | `nwt-badge` para el código | propio: no hay lista seleccionable ni acordeón en foundations |
| Lista y texto de casos, lista de cambios, tablas | — | propio: `nwt-datatable` exige su estructura de organismo |
| Área de texto del modo dev | — | propio: no hay token monoespaciado, usa la familia del SDK |

## Sincronizar

```bash
npm run sync-foundations                               # ../sdk-frontend-foundations
FOUNDATIONS=/ruta/al/clon npm run sync-foundations     # otro origen
```

Sin red ni npm: foundations tiene que estar construido (`dist/`). El comando:

- Copia a `motor/vendor/foundations/`:
  - `styles.css`, con los `@font-face` de la fuente por defecto y de iconos anexados con rutas relativas;
  - `components.css`;
  - los archivos de esas dos fuentes.
- Genera `index.json` = `{ version, tokens, clases, hooks }`. Los `hooks` son variables que los componentes leen con fallback, como `--naotech-toolbar-height`.
- Escribe `foundations` en `motor/motor.json`.

## Verificar

```bash
npm run check-sdk
```

Sale con código 1 si hay errores. Revisa `motor/**` (menos `vendor/` y `tokens.css`), `index.html` y `proyecto/**`.

**Errores:**
- colores literales: hex, `rgb()`, `hsl()` o nombres;
- `border-radius`, `box-shadow`, `font-family` o `font` con valor literal;
- un `--naotech-*` que no esté en el snapshot, o el prefijo viejo `--naowee-`;
- una clase `nwt-*` inexistente;
- en `tokens.css`, cualquier definición que no sea `var(--naotech-…)`.

**Avisos:**
- falta el snapshot;
- `motor.json.foundations` no coincide con `index.json.version`.

Úsalo también desde código: `import { checkSdk } from "./scripts/check-sdk.mjs"` → `{ errores, avisos }`.
