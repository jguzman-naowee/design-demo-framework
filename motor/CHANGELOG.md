# Changelog del motor

Versión en `motor/motor.json`. Patch: arreglo · minor: función nueva · major: cambia el contrato de `proyecto.json` (con migración en `registrar`).

## 1.4.4 · sin publicar

- Casos por fase: la sección `casos` con `grupos` muestra solo los casos con ese `grupo` (un caso sin `grupo` sale en todas).

## 1.4.3 · sin publicar

- Roles: una historia sin `rol` (de varios roles) cuenta en las tarjetas de todos los roles que pueden algo en la fase.

## 1.4.2 · sin publicar

- Con un caso elegido el panel no pone velo: la app se ve mientras corre el caso y tocarla no cierra el panel.

## 1.4.1 · sin publicar

- Paso con `abrir`: se pulsa solo si el objetivo no está todavía (alternativas `a || b`), para no cerrar un panel que ya estaba abierto.

## 1.4.0 · sin publicar

- **Casos dentro de iframes internos**: un `sel` con `>>` entra a un iframe del mismo origen (`iframe[name="maqueta"] >> #n2 .cell`); el runner espera a que cargue y ubica el resaltado y el cursor sumando la posición de cada iframe. Sirve para apps que montan su maqueta en un iframe propio.

## 1.3.0 · sin publicar

- **Secciones del modelo IVC SVN** (fase 4 del plan): **Para qué existe** (`trabajos.json`: trabajo de fondo y JTBD con cuándo, quiero, para y «lo hacemos bien si»), **Roles** rehecha (tarjeta por rol con lo que puede, sus historias y «Ver la demo como…»; matriz rol × acción con `origen`), **Datos** (`datos.json`: entidades, campos, obligatoriedad y reglas), **Base técnica** (`tecnica.json`: alcance, decisiones y por confirmar), **Anexos** (`anexos.json`), **Responsive** (`responsive.json`: cada vista en vivo a 375, 768 y 1280 px más hallazgos), y **Cambios** y **Casos** como sección. Una sección declarada reemplaza a la pestaña fija del mismo nombre.
- Qué hace una copia: `npm run update-motor`; para aprovecharlo, declarar en cada fase las pestañas `para`, `datos`, `tecnica`, `anexos` y `responsive` con su `fuente`, y `capacidades[].desc`/`.origen`.

## 1.2.0 · sin publicar

- **Documentación desde JSON** (fase 2 de `PLAN-DOCUMENTACION.md`): una pestaña puede ser `seccion` en vez de `url`. Secciones: **Historias** (agrupadas, filtro por rol, criterios, adjuntos, Jira y enlaces a vistas o pantallas), **Superficie** (catálogo `docs/vistas.json` con miniatura en vivo de cada vista y «Abrir en la demo») y **Roles**.
- **Flujos** (fase 1 del plan, modo Vistas): lienzo con un carril por rol y cada nodo como vista en vivo del catálogo, con variantes por `query`, flechas de acción y de rama, cruces entre carriles, lentes Producto y Técnica, zoom y arrastre. Clic abre la vista con su variante en la Demo. Schema `motor/schema/docs/flujos.schema.json`.
- `pestanas[].grupos`: una pestaña muestra solo esos grupos de la fuente, para partir la documentación por fase sin partir los archivos.
- `capacidades[].grupo`: la matriz de Roles agrupa las filas, y la sección `roles` de una fase muestra solo las de sus grupos. Los encabezados de tabla dejan de ir en mayúsculas.
- Contrato aditivo (sigue `motor: 1`): `docs.vistas`, `pestanas[].seccion`, `pestanas[].fuente` y `pestanas[].grupos` (`url` deja de ser obligatoria si hay `seccion`); schema nuevo `motor/schema/docs/vistas.schema.json`; las historias suman `vistas[]` y `recorrido` (`false` oculta «Ver recorrido» en el panel).
- `registrar` avisa de pestañas sin `url` ni `seccion`, fuentes inexistentes, vistas con app, pantalla, rol o historia desconocidas, y nodos de flujo con carril, vista o padre desconocidos.
- **Panel en pestañas**: contexto fijo arriba (rol con su perfil y la pantalla abierta) y Simular · Historias · Pantallas abajo. En Simular el orden es fijo (estado de la fase, Ver como, escenario, mapa); las opciones de simulación pueden traer `detalle` y se pintan como tarjetas. Con el panel abierto, un velo cubre la app y tocarlo lo cierra en cualquier modo.
- **Presentar** reemplaza a «Abrir solo»: la app llena la ventana en la misma página (`&modo=presentar`); «Abrir en pestaña nueva ↗» queda al pie del panel.
- Del trabajo en la copia de inscripción numérica (DC-083 a DC-100): título del panel en dos líneas, «Ver como» pegado al rol, vista previa en vivo y entrada por rol en la tarjeta de la portada, Documentación antes que Demo, barras sin radio. Los archivos del motor se piden con `?v=<versión del motor>` para no servir caché vieja tras `update-motor`.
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
