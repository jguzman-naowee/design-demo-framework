# Changelog del motor

Versión en `motor/motor.json`. Patch: arreglo · minor: función nueva · major: cambia el contrato de `proyecto.json` (con migración en `registrar`).

## 1.2.0 · sin publicar

- **Documentación desde JSON** (fase 2 de `PLAN-DOCUMENTACION.md`): una pestaña puede ser `seccion` en vez de `url`. Secciones: **Historias** (agrupadas, filtro por rol, criterios, adjuntos, Jira y enlaces a vistas o pantallas), **Superficie** (catálogo `docs/vistas.json` con miniatura en vivo de cada vista y «Abrir en la demo») y **Roles**.
- Contrato aditivo (sigue `motor: 1`): `docs.vistas`, `pestanas[].seccion` y `pestanas[].fuente` (`url` deja de ser obligatoria si hay `seccion`); schema nuevo `motor/schema/docs/vistas.schema.json`; las historias suman `vistas[]` y `recorrido` (`false` oculta «Ver recorrido» en el panel).
- `registrar` avisa de pestañas sin `url` ni `seccion`, fuentes inexistentes y vistas con app, pantalla, rol o historia desconocidas.
- **Panel en pestañas**: contexto fijo arriba (rol con su perfil y la pantalla abierta) y Simular · Historias · Pantallas abajo. En Simular el orden es fijo (estado de la fase, Ver como, escenario, mapa); las opciones de simulación pueden traer `detalle` y se pintan como tarjetas. Con el panel abierto, un velo cubre la app y tocarlo lo cierra en cualquier modo.
- **Presentar** reemplaza a «Abrir solo»: la app llena la ventana en la misma página (`&modo=presentar`); «Abrir en pestaña nueva ↗» queda al pie del panel.
- Qué hace una copia: `npm run update-motor`; para aprovecharlo, declarar `docs.vistas` y las pestañas con `seccion`.

## 1.1.0 · sin publicar

- **Panel de la demo**: «Configuraciones» pasa a ser el único centralizador de configuración y contenido. Secciones, cada una solo si hay datos: Ver como · Pantallas · Historias · Simulación · Escenario · Casos · Datos.
- La columna de casos sale de la vista Demo: los casos y el runner viven en el panel. Con 1100 px o más el panel se acopla y empuja la app (sigue usable durante un caso); más angosto, se superpone.
- Contrato aditivo (sigue `motor: 1`): `apps[].pantallas[]`, `apps[].almacen`, `apps[].<plataforma>.marcoParam` y `docs.historias` (schema propio en `motor/schema/docs/historias.schema.json`). `registrar` avisa de pantallas repetidas, historias sin archivo, ids repetidos y pantallas desconocidas.
- Ganchos nuevos: el marco abre cada app con `?marco=1` (la app oculta su panel propio; «Abrir solo» no lo manda) y el protocolo de simulación `demo-sim` / `demo-sim-set` / `demo-sim-get`.
- «Restablecer» ya no hace `localStorage.clear()`: usa `DEMO.restablecer()`, si no el prefijo `almacen`, y nunca toca claves `marco*`.
- Qué hace una copia: `npm run update-motor`; para aprovecharlo, declarar `pantallas`, `docs.historias` y `almacen`, y que la app respete `?marco=1`.

## 1.0.0 · sin publicar

- Primera versión del motor: portada de proyectos, vistas Demo · Casos · Roles · Documentación, recorrido de casos, `new-demo` (copia limpia y `--sobre`), `registrar` y `dev` con `RAIZ`.
- Contrato versionado: cada `proyecto.json` lleva `"motor"` y `"$schema"` (`motor/schema/proyecto.schema.json`); `registrar` avisa si falta o quedó atrás.
- `new-demo` copia exactamente `motor.json → archivos` (más `.gitignore`, `.nojekyll`, `LICENSE`) y crea el contenido vacío.
- `new-proyecto` y `new-app`: agregan un proyecto o una app (con build copiado o solo apuntando) a una copia existente, sin pisar.
- `update-motor`: trae el motor de la plantilla a una copia (solo rutas del motor, con `--dry-run`, sin commit).
- `estado`: reporte de solo lectura (motor, foundations, check-sdk, avisos, pendientes, git); `--todas` lista las demos de `~/Naowee`.
- `cambio`: versión semver y changelog por proyecto en `proyecto.json → cambios` (pendientes con fecha, `cerrar` calcula la versión), vista **Cambios** e insignia de versión en la portada; `registrar` avisa si se editó a mano.
- Regla 24: `apps[].sdk` (`original` · `react` · `stencil`) obligatorio al crear: `new-demo --sdk` (queda en `demo.json`) y `new-app` (hereda); `registrar` avisa si falta.
- `cambio`: cada cambio lleva ID estable (`CH-001`) y admite `--detalle`, `--ver`, `--commit` y `--doc` (con `doc CH-xxx` que crea el .md de contexto); `enlazar` liga cambios y versiones a sus commits; genera `proyectos/<id>/CHANGELOG.md`; la vista **Cambios** muestra los enlaces. Campos opcionales: el contrato no cambia.
