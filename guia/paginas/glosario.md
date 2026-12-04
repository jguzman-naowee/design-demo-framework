# Glosario

| Término | Qué es |
|---|---|
| **Demo** | Una copia limpia del marco. Su cabecera sale de `demo.json` (nombre y cliente). |
| **Proyecto** | Lo que se entrega dentro de una demo: `proyectos/<id>/proyecto.json`. |
| **App** | Una superficie de un proyecto. Declara `web`, `mobile` o ambas. |
| **Plataforma** | `web` o `mobile`. Es de la app, no del proyecto. |
| **Plantilla** | Este repo (`design-demo-framework`): de donde se copian las demos y se publica el motor. |
| **Copia** | Una demo ya creada con `new-demo`, en su propia carpeta. |
| **Motor** | El código compartido y versionado (`motor/motor.json → archivos`). No se edita en una copia. |
| **Contenido** | Lo propio de cada demo (`motor/motor.json → contenido`). El motor nunca lo toca. |
| **Contrato** | Versión de la forma de `proyecto.json`: un entero en `motor.json → contrato`. Cada proyecto declara el suyo en `"motor"`. |
| **Foundations** | `sdk-frontend-foundations`: el SCSS con tokens `--naotech-*` y clases `nwt-*` que el marco usa. |
| **Snapshot** | La copia de foundations en `motor/vendor/foundations/`, que escribe `sync-foundations`. |
| **Estilo estricto** | El marco no define valores propios: traduce tokens en `tokens.css` y usa clases `nwt-*`. Lo verifica `check-sdk`. |
| **SDK de la app** | `original` (como viene), `react` (`sdk-react-components`) o `stencil` (`sdk-stencil-components`). Lo nuevo va en `stencil`. |
| **Rol** | Perfil con el que se recorre la app. Se define una vez, en el proyecto. |
| **Público** | «Sin rol». Siempre existe y siempre sale primero en «Ver como». |
| **Capacidad** | Lo que un rol puede hacer (`capacidades[]`). Alimenta la matriz de Roles. |
| **Escenario** | Variante de datos que la app recibe por `?hoy=` (o el parámetro que declare). |
| **Pantalla** | Un destino de la app que el panel lista para saltar (`apps[].pantallas[]`). |
| **Caso** | Un recorrido guiado: pasos `goto`, `click` o `note` sobre la app real. |
| **`falta`** | Lo que un caso aún no hace. Se muestra como «Pendiente» al terminar. |
| **Runner** | `motor/runner.js`: ejecuta los casos sobre el iframe de la app. |
| **Fase** | Agrupación de la documentación (`docs.fases[]`). `actual` marca la que abre. |
| **Pestaña** | Una entrada de una fase: una página (`url`) o una sección que pinta el marco (`seccion`). |
| **Sección** | Documentación que el marco pinta desde JSON: `historias`, `superficie`, `flujos`… |
| **Vista (del catálogo)** | Una pantalla declarada en `docs/vistas.json` con app, plataforma, rol y ruta. No es «vista» del proyecto. |
| **Vista (del proyecto)** | Documentación o Demo. Casos, Roles y Cambios son pestañas fijas de Documentación. |
| **HU** | Historia de usuario, en `docs/historias.json`. El id es local (`HU-01`); Jira es un dato opcional. |
| **Configuraciones** | El panel de la demo: único centralizador de perfil, pantallas, historias, simulación, escenario, casos y datos. |
| **Presentar** | Modo en que la app llena la ventana (`modo=presentar`). |
| **Previa / captura** | Miniatura de una vista en Superficie, Flujos y Responsive. Si hay captura en `proyectos/<id>/capturas/` se usa; si no, carga en vivo. |
| **Adaptar** | Instalar el marco en `<repo>/marco/` sobre una demo ya hecha (`new-demo --sobre`), sin editar la app. |
| **Marco anterior** | `web/` y `mobile/` con `apps/<id>/app.json`: demos sueltas que siguen funcionando. |
| **`registrar`** | Comando que genera `proyectos/index.js` y avisa de lo roto. |
| **`ship-gate`** | Regla de trabajo: nada sale del computador sin que se pida en ese momento. |
