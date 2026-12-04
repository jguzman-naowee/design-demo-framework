# Checklist de corrida

Para saber si algo se escapa o no está adaptado al marco. Córrelo **antes de cerrar una copia, al adaptar una app y al subir el motor**. Las marcas se guardan en este navegador y no viajan a ningún lado; «Reiniciar» las borra.

Cada punto dice qué correr o qué mirar y a qué regla responde (ver [Reglas por tema](#/d/reglas-por-tema)). Los tres primeros comandos cubren lo que un script puede ver; **todo lo demás es a mano**, y ahí es donde se escapan las cosas.

## 0 · Los tres comandos

```bash
npm run registrar     # sin avisos
npm run check-sdk     # 0 errores
npm run estado        # motor: … al día
```

- [ ] **`registrar` sin avisos.** Un aviso es algo roto o sin declarar: contrato, `sdk`, rutas de `inicio` o `casos`, JSON inválido (reglas 11, 22, 24).
- [ ] **`check-sdk` en 0 errores.** Revisa el motor del marco, **no tu app** ni `guia/` (regla 21).
- [ ] **`estado`: `motor: … al día`.** Si dice `atrás`, `update-motor` primero (regla 20). Revisa también `pendientes`.

## 1 · La app corre dentro del marco

- [ ] **Se abre por http y con el mismo origen que el marco.** `npm run dev`, o `RAIZ=.. npm run dev` en una adaptada. Nunca `file://` (regla 19).
- [ ] **No bloquea el iframe.** `curl -sI <url-de-la-app>` no muestra `X-Frame-Options` ni un `frame-ancestors` restrictivo en `Content-Security-Policy`.
- [ ] **Cada pantalla tiene URL propia,** de preferencia con hash (`#/ruta`).
- [ ] **Sin API ni service worker.** `grep -rn "serviceWorker\|XMLHttpRequest\|fetch(" <carpeta-de-la-app>` solo muestra datos locales (regla 9).
- [ ] **Datos congelados:** nada depende de un servicio que la demo no controla (regla 9).
- [ ] **Arranca en su primera pantalla útil,** sin splash ni pantalla de inicio propia (regla 8).
- [ ] **La app no se editó ni se movió.** En una adaptada, `git -C <repo> status --short` solo muestra `marco/` (reglas 1 y 19).

## 2 · Lo que la app ofrece al marco

- [ ] **`?rol=<id>` cambia lo que se ve.** Si usa otro nombre, está declarado en `rolParam`.
- [ ] **`?hoy=<valor>` cambia el escenario,** o `escenarioParam` apunta al parámetro que sí usa.
- [ ] **Con `?marco=1` oculta su panel propio;** el panel de la demo es el único (regla 25). Abierta sola, conserva el suyo.
- [ ] **Al cambiar de rol conserva la ruta:** la app manda `demo-ruta` en cada navegación.
- [ ] **«Restablecer datos» limpia de verdad:** `window.DEMO.restablecer()` o el prefijo `almacen` declarado en la app.
- [ ] **Si la pantalla tiene simulación,** la publica con `demo-sim`. Sin ella, el panel no muestra la sección.

## 3 · `proyecto.json`

- [ ] **`motor` con el contrato vigente y `$schema` presente** (regla 22).
- [ ] **Cada app declara `sdk`** y hay una razón escrita si no es `stencil` (regla 24).
- [ ] **Cada app declara `web`, `mobile` o ambas,** con `inicio` que existe (regla 11).
- [ ] **Los roles se definen una sola vez;** cada plataforma lista los que consume y solo anota `diferencias` donde algo cambia (regla 14).
- [ ] **«Público» no está en `roles`:** es implícito.
- [ ] **Pantallas con `id` único;** `almacen` declarado si la app usa `localStorage`.
- [ ] **Web y móvil comparten roles, casos y ciclo de entrega.** Si dejan de compartirlos, son dos proyectos (regla 15).

## 4 · Casos

- [ ] **Un `casos/<app>.js` por app** (regla 2).
- [ ] **Cada caso arranca con `goto`** y el resto navega con clics reales, sin atajos de URL (regla 3).
- [ ] **Cada selector existe.** Recórrelos con `?dev=1`; un paso roto debe dar un mensaje claro (regla 4).
- [ ] **Cada caso declara `falta`,** vacía si no falta nada (regla 6).
- [ ] **Paso a paso por defecto y «Reiniciar» siempre disponible** (regla 5).
- [ ] **Cada caso lleva `plataforma`** cuando la app tiene más de una.

## 5 · Plataformas y roles en pantalla

- [ ] **El selector Web / Móvil / Ambos solo aparece si la app declara las dos;** con una, insignia fija (regla 12).
- [ ] **Web con responsive completo:** 375 · 768 · 1280 · Full HD · Ajustar · Comparar. Mira que la app no se rompa a 375 y a 768 (regla 13).
- [ ] **Móvil en marco de teléfono,** como diseño propio y no la web encogida (regla 13).
- [ ] **«Ver como»:** Público sale primero y existe aunque el proyecto no tenga roles (regla 14).
- [ ] **La barra bajo el navbar es de una sola línea** a 1280 y a 768, sin copys largos (regla 18).
- [ ] **Configuraciones:** cada sección aparece solo si hay datos, y el atajo ⌘/Ctrl+Shift+L abre el panel.

## 6 · Estilo

- [ ] **El motor no se tocó en la copia.** `git status` no muestra cambios en las rutas de `motor.json → archivos` (regla 20).
- [ ] **La app migrada no usa tokens `--naowee-*`,** que mueren en silencio: `grep -rn -- '--naowee-' <carpeta-de-la-app>`.
- [ ] **Sin estilos ni componentes propios de la demo dentro del marco:** `marco.css` y `tokens.css` intactos (regla 21).

## 7 · Accesibilidad

- [ ] **Objetivos táctiles de al menos 44 px** (regla 7).
- [ ] **Foco visible:** Tab recorre toda la barra y el panel sin perderse.
- [ ] **`aria-live` en el texto del paso** y `prefers-reduced-motion` respetado.

## 8 · Documentación y versión

- [ ] **Las fases y pestañas abren,** `actual` marca la fase que abre y «Abrir la demo» funciona (regla 16).
- [ ] **Roles no está declarado como sección:** es fija y `registrar` avisa si se intenta.
- [ ] **Hay versión:** `npm run cambio -- <id>` muestra los pendientes y `cerrar` corta la primera, v0.1.0 (regla 23).
- [ ] **El changelog anota lo que ve quien recorre la demo,** no los intentos descartados ni los cambios del motor.
- [ ] **Las previas están generadas** si hay Superficie, Flujos o Responsive: `npm run capturas -- --faltantes`.

## 9 · Datos y tenant

- [ ] **Datos ficticios:** sin nombres, documentos, correos ni teléfonos reales de personas.
- [ ] **Nada hardcodeado a un tenant:** colores, copys y logos del cliente salen de configuración o de `demo.json`, no del código.

## 10 · Si tocaste la plantilla

- [ ] **Subiste la versión** en `motor/motor.json` y escribiste su entrada `## X.Y.Z` en el CHANGELOG. Sin eso, ninguna copia lo recibe (regla 20).
- [ ] **Si cambió el contrato** (versión mayor): `contrato` + 1, el schema, la migración en `registrar` y `PROYECTOS.md`.
- [ ] **Sin referencias a proyectos reales.** `grep -rIn -i -E "<nombre1>|<nombre2>" . --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=vendor` no devuelve nada.
- [ ] **Una copia nueva sale limpia:** `npm run new-demo -- prueba --nombre "Prueba" --sdk stencil --en <carpeta-temporal>` arranca y no trae contenido de otras demos.
- [ ] **El commit está aprobado;** push y PR solo cuando se pidan.

## Lo que más se escapa

| Síntoma | Causa probable | Revisar |
|---|---|---|
| El iframe sale en blanco | La app o su servidor manda `X-Frame-Options` o `frame-ancestors` | Sección 1 |
| Los casos no pulsan nada | Origen distinto o `file://` | Sección 1 |
| «Ver como» no cambia nada | La app no lee `?rol=` o usa otro nombre | Sección 2 |
| El hash se pierde al cambiar de rol | Falta el gancho `demo-ruta` | Sección 2 |
| Aparecen dos paneles | La app no oculta el suyo con `?marco=1` | Sección 2 |
| Una copia no recibe un cambio del motor | No se subió la versión | Sección 10 |
| `registrar` dice «no existe …» | Un `inicio` o `casos` con la ruta mal contada | Sección 3 |

Más síntomas y arreglos en [Adaptar una demo](#/d/adaptar-demo), sección «Problemas frecuentes».
