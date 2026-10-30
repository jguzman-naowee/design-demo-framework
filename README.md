# design-layouts-demos

Marco reutilizable para demos de diseño de Naowee. La entrada (`index.html`) pide elegir **móvil** o **web**.

- `mobile/`: teléfono con el diseño en un iframe, panel de casos y recorrido guiado.
- `web/`: pendiente.
- `shared/`: estilos base y logo.
- `mobile/apps/<id>/`: una carpeta por demo (`app.json`, `casos.js` y la app). Vacío hasta que montes la primera.

- **Cómo montar una demo o migrar una app real:** `docs/MONTAR-DEMO-MOBILE.md`.
- **Reglas del marco:** `RULES.md`.
- **Correr en local:** `npm run dev` → http://localhost:8770 (móvil con `?dev=1` para el modo dev).
