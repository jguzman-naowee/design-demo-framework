# Reglas del layout de demos

Heredadas de una capa Demo anterior.

## La capa de guía

1. **La capa no toca el diseño.** El diseño vive en la carpeta de la app (hoy `web/apps/<id>/` y `mobile/apps/<id>/`) y no sabe que lo guían.
2. **Casos como datos** (`casos.js`): `id`, `titulo`, `steps`, `falta`, más `plataforma` cuando la app tiene varias. Un archivo por app. Sin lógica de recorrido en el caso.
3. **Cada caso arranca desde el inicio** y usa la navegación real, no atajos de URL (`goto` solo para el primer paso).
4. **Nada hardcodeado**: lo que se pulsa se busca en pantalla por selector; si no existe, el paso falla con mensaje claro.
5. **Paso a paso por defecto**; «Automático» es opcional. «Reiniciar» siempre disponible.
6. **Cada caso declara lo que aún no hace** (`falta`, «Pendiente»). Se muestra al terminar.
7. **Accesible**: objetivos táctiles ≥ 44px, foco visible, `aria-live` en el texto del paso, `prefers-reduced-motion` respetado.
8. **Sin pantalla de inicio propia.** La entrada del repo es la portada de proyectos; la app arranca en su primera pantalla útil. Con un solo proyecto se entra directo, salvo que `demo.json` diga `"portada": "siempre"`.
9. **Estático**: sin servicios; los datos son una foto congelada.

## Proyectos, apps y plataformas

Modelo: **demo → proyectos → apps → plataformas**. Detalle en `docs/PROYECTOS.md`.

10. **Demo → proyectos → apps → plataformas.** La demo es una copia del marco (cabecera con nombre y cliente, `demo.json`). Los proyectos derivan de ella; cada proyecto agrupa apps y cada app declara `web`, `mobile` o ambas. Con un solo proyecto no hay portada: se entra directo.
11. **`proyecto.json` es la única fuente.** Nombre, fase, roles, apps, casos y documentación salen de ahí. Crecer es agregar datos, no pantallas ni código del marco.
12. **El selector de plataforma solo existe con más de una.** Web / Móvil / Ambos aparece cuando la app declara las dos, y «Ambos» solo entre las disponibles. Con una sola, insignia fija: nunca opciones tachadas o deshabilitadas.
13. **Web siempre con responsive** (`375 · 768 · 1280 · Ajustar · Comparar`; Comparar pone el escritorio junto a 375). Móvil va en marco de teléfono y es un diseño propio, no la web encogida.
14. **Los roles se definen una vez, en el proyecto.** Cada plataforma declara los que consume y solo anota lo que cambia. **Público = sin rol y siempre visible**: sale primero en «Ver como», no manda parámetro de rol y existe aunque el proyecto no tenga roles.
15. **Conectado o desconectado.** Web y móvil son el mismo proyecto mientras compartan roles, casos y ciclo de entrega. Si dejan de compartirlos son dos proyectos independientes, cada uno su propia tarjeta en la portada, sin vínculo; para agruparlos comparten `etiqueta`.
16. **La documentación es otra capa.** Sus fases y pestañas las declara el proyecto; la app no sabe que existe.
17. **Cada demo nueva es una copia limpia del marco.** `new-demo` copia el marco sin apps ni proyectos de otras demos y deja un `proyecto.json` esqueleto. Nunca hace push, commit ni crea repo remoto. Pasos en `docs/CREAR-DEMO.md`.
18. **La barra bajo el navbar es de una sola línea** (app · plataforma · responsive · Ver como · Presentar · Configuraciones) y la interfaz no lleva copys largos.
19. **Adaptar es aditivo.** Sobre una demo existente el marco vive en `<repo>/marco/` (`new-demo --sobre`), apunta a las pantallas con `inicio` y **nunca edita la app** (regla 1). Exige mismo origen y servidor http: el recorrido de casos no corre en `file://`. Pasos en `docs/ADAPTAR-DEMO.md`.
20. **El motor manda y no se edita en las copias.** Las rutas de `motor/motor.json → archivos` se cambian solo en la plantilla, con versión y CHANGELOG, y llegan a cada demo con `update-motor`. Ver `docs/MOTOR.md`.
21. **El marco no define valores propios: traduce foundations** (`motor/tokens.css`) y usa clases `nwt-*` donde existan; lo que no existe en el SDK se declara en `docs/SDK.md`; `npm run check-sdk` en 0 errores antes de cerrar.
22. **Cada `proyecto.json` declara su versión de contrato** (`"motor": <contrato>`, más `$schema`); `registrar` avisa si falta o quedó atrás.
23. **Cada proyecto tiene versión semver y changelog** en `proyecto.json → cambios`, escritos solo con `npm run cambio`: mayor rompe un flujo ya mostrado, menor agrega, parche ajusta o arregla. Se anota lo que ve quien recorre la demo, nunca los descartes.
24. **Cada demo decide con qué SDK sigue, y queda escrito.** Al crearla (`new-demo --sdk`) y en cada app (`apps[].sdk`): `original` (sigue como viene), `react` (`sdk-react-components`) o `stencil` (`sdk-stencil-components`). **Lo nuevo va en `stencil`**; otra elección necesita una razón. Sin esa decisión no se crea la demo ni la app, y `registrar` avisa de las que no la tienen. Esto es de las apps: el motor del marco usa solo foundations (regla 21).
25. **El panel de la demo es el único centralizador.** «Configuraciones» reúne perfil, pantallas, historias, simulación, escenario, casos y datos, cada sección solo si el proyecto la declara. Dentro del marco la app no trae panel propio: lo oculta con `?marco=1`. Detalle en `docs/PROYECTOS.md` («Panel de la demo»).
26. **Toda superficie que simula un dispositivo maqueta la app a su ancho lógico (móvil 375 × 812) y escala el marco, nunca al revés.** El marco puede achicarse; el viewport de la app, no. `npm run check-telefono` mide `innerWidth` del iframe móvil con la ventana baja y alta.
