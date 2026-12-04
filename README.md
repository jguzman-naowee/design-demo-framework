# design-demo-framework

Marco reutilizable para demos de diseño de Naowee. La entrada (`index.html`) es la **portada de proyectos**; con un solo proyecto se entra directo (`?todos` fuerza la portada). Modelo: demo → proyectos → apps → plataformas (web / móvil).

El código se divide en **motor** (compartido y versionado en `motor/motor.json`, llega a cada demo con `update-motor`) y **contenido** (lo propio de la demo). Ver `docs/MOTOR.md`.

```
index.html      portada de proyectos            demo.json     nombre y cliente de la demo
proyecto/       vista del proyecto              proyectos/    <id>/proyecto.json, apps, casos, docs
motor/          marco.*, runner.js, motor.json, CHANGELOG.md, schema/
shared/         base.css, logos                 scripts/      dev, estado, registrar, new-*, update-motor…
web/  mobile/   marco anterior: demos sueltas (apps/<id>/app.json)
```

- **Correr:** `npm run dev` → http://localhost:8770 (imprime la URL de cada app; acepta el prefijo de Pages `/<repo>/`; `RAIZ=<carpeta>` sirve otra carpeta; casos con `?dev=1`).
- **Registrar:** `npm run registrar` regenera `proyectos/index.js` y los índices de `web/` y `mobile/`; avisa de rutas rotas.
- **Crear una demo:** `npm run new-demo -- <id> --nombre "Texto" --sdk stencil` (copia limpia; no hace push ni commit).
- **Agregar a una copia:** `npm run new-proyecto -- <id> --nombre "X"` · `npm run new-app -- <proyecto> <app> --web <build>`.
- **Estado:** `npm run estado` (solo lectura; `-- --todas` lista las demos de `~/Naowee`).
- **Motor:** `npm run update-motor -- --dry-run` en una copia; en la plantilla, `npm run sync-foundations` y `npm run check-sdk` (0 errores).

## Docs

- `docs/PROYECTOS.md`: modelo y contrato de `proyecto.json`.
- `docs/CREAR-DEMO.md`: crear una demo con `new-demo`.
- `docs/ADAPTAR-DEMO.md`: montar el marco sobre una demo que ya existe.
- `docs/MOTOR.md`: motor vs contenido, versiones y cómo se actualiza.
- `docs/SDK.md`: estilo estricto con foundations y clases `nwt-*`.
- `docs/MONTAR-DEMO-WEB.md` · `docs/MONTAR-DEMO-MOBILE.md`: flujo anterior (apps sueltas).
- `RULES.md`: reglas del marco.
