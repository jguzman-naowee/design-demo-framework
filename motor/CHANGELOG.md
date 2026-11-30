# Changelog del motor

Versión en `motor/motor.json`. Patch: arreglo · minor: función nueva · major: cambia el contrato de `proyecto.json` (con migración en `registrar`).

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
