> Flujo anterior (apps sueltas). Para proyectos con varias apps, roles y documentación: `PROYECTOS.md` y `CREAR-DEMO.md`.

# Montar una demo web (escritorio)

Mismo marco que el móvil, pero a pantalla completa: el diseño ocupa el iframe y un botón flotante
**Configuraciones** (o ⌘/Ctrl+Shift+L) abre un panel lateral. Estándar tomado de una demo previa.

1. `npm run nueva-app -- <id> --web --desde <build> --nombre "Texto"` → `web/apps/<id>/`.
2. Ajustar la app igual que en móvil (base relativa, hash routing, sin API ni service worker): ver `MONTAR-DEMO-MOBILE.md` §2.
3. Declarar en `web/apps/<id>/app.json` lo que el panel ofrece. Abrir `http://localhost:8770/web/?app=<id>`.

```json
{ "nombre": "Mi demo", "inicio": "index.html",
  "rolParam": "rol", "escenarioParam": "hoy", "rolInicial": "admin",
  "roles": [{ "id": "admin", "etiqueta": "Administrador", "ini": "AD", "tag": "ETIQUETA", "desc": "Qué ve este rol" }],
  "escenarios": [{ "valor": "", "etiqueta": "Habitual" }, { "valor": "2026-10-05", "etiqueta": "Sin datos" }] }
```

Todo es opcional: sin `roles` ni `escenarios` el panel solo trae recargar (Mayús + clic: restablecer), compactar y abrir solo.

## Contrato con la app

- Recibe rol y escenario por query (`?rol=…&hoy=…`) y la ruta por hash. Cambiar de rol recarga con esa query.
- Para conservar la ruta al cambiar de rol: `parent.postMessage({ type: "demo-ruta", hash: location.hash }, "*")` en cada navegación.
- **Restablecer** (Mayús + clic en recargar) llama `window.DEMO.restablecer()` si existe; si no, limpia `localStorage`.
- La app puede abrir el panel con `parent.postMessage({ demo: "abrir-panel" }, "*")`.
- «Compactar» recorta el iframe al espacio libre en vez de desplazarlo, para revisar el layout con el panel abierto.
