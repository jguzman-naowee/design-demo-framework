# Changelog del motor

Versión en `motor/motor.json`. Patch: arreglo · minor: función nueva · major: cambia el contrato de `proyecto.json` (con migración en `registrar`).

## 1.26.0 · sin publicar

- Roles: la matriz de capacidades cambia «Sí/No» por íconos (✓ verde, ✗ rojo, guion gris para «No aplica») con cebra por grupo, y muestra también las capacidades que ningún rol tiene. Campo opcional `capacidades[].aplica`. Pedido de la demo del Comité Olímpico.
- Casos: el detalle recupera sus estilos (llevaba dos atributos `class` y el segundo se perdía), con pasos numerados y más aire; «Con pendiente» pasa a «Muestra parcial», con su explicación arriba, y el aviso del detalle dice «Lo que la demo no muestra».

## 1.25.0 · sin publicar

- Full page view: la web llena la ventana aunque haya un «Ancho» fijo (1280, Full HD); antes quedaba centrada con el ancho y el zoom del escenario chico. Pedido de la demo del Comité Olímpico.
- Casos: la vista se reordena para entenderse sin abrir cada caso. Lista agrupada por rol (o por app si los casos no traen rol), con filtros de Rol y App, y en cada caso su resumen, app, número de pasos, plataforma y si tiene pendiente. El detalle fijo a la derecha dice qué recorre paso a paso (Abre · Pulsa · Mira), enlaza a sus historias y a su flujo, y el botón dice con qué rol corre.
- Casos: campos opcionales `rol`, `hu`, `flujo` y `resumen` (ver `docs/PROYECTOS.md` › Casos). «Correr en la demo» pone el rol del caso en «Ver como», también desde los recorridos de Historias. Pedido de la demo del Comité Olímpico.

## 1.24.2 · sin publicar

- Cambios: «Abrir en la demo» abre el cambio dentro del marco (app, plataforma y ruta, con el teléfono), no la app suelta en otra pestaña. Cmd/Ctrl-clic sigue abriéndola aparte; si `ver` no es el inicio de una app, queda como antes. Pedido de Juegos Nacionales.

## 1.24.1 · sin publicar

- Visor: con «Tamaño real» activo, el botón cambia a «Ajustar» para volver al teléfono escalado.

## 1.24.0 · sin publicar

- Teléfono: la app móvil se maqueta a **375 × 812** (antes 390 × 844) y se escala para entrar en la ventana; igual en la portada, en la documentación y en el visor `mobile/`. Regla 26 y `check-telefono` pasan a 375.
- Visor: botón «Tamaño real» junto a «Full page view». Muestra el teléfono a 1:1 (con scroll si no cabe), para juzgar tamaños de letra; se recuerda en la URL con `real=1`. Pedido de Juegos Nacionales: escalado, 14 px se veían como 11.
- Barras del teléfono: `--marco-zona-superior` e `--marco-zona-inferior` llegan a la app en sus px, descontando el zoom; antes quedaban cortas con el teléfono achicado.

## 1.23.0 · sin publicar

- Portada: las apps pueden declarar `estado` en `proyecto.json` (catálogo en `Marco.ESTADOS`). El primero es `revision`: la previa de la tarjeta pasa a grises y lleva la píldora «En revisión de producto + QA», que late (quieta con reducir movimiento). DC-340 de Juegos Nacionales.

## 1.22.2 · sin publicar

- Panel: se quita el botón «Mapa de flujos del rol» (DC-333 de Juegos Nacionales). El mapa sigue en Documentación › Flujos.

## 1.22.1 · sin publicar

- Flujos: un nodo sin plataforma (solo ruta) sigue al resto del flujo y ya no lo devuelve a escritorio; el flujo es móvil si tiene vistas móviles y ninguna web.

## 1.22.0 · sin publicar

- Documentación: una vista con `plataforma: "mobile"` se previsualiza a tamaño de teléfono (390 × 844, el ancho del marco) en Superficie y en Flujos, y no estirada a 1280 × 800 o 1440 × 900. Superficie la muestra en tarjeta vertical; un flujo de solo vistas móviles usa nodos verticales de 220 px. `npm run capturas` toma esos mismos tamaños: una copia hace `update-motor` y vuelve a correr las capturas.

## 1.21.4 · sin publicar

- Demo: «Abrir en pestaña nueva» abre el marco en Full page view (`?modo=presentar`), con la ruta, el rol y el escenario del momento, y ya no la app suelta (DC-331 de Juegos Nacionales). La app suelta sigue en los enlaces de Anexos.

## 1.21.3 · sin publicar

- dev.mjs: una ruta interna de una app (`/web|mobile/apps/<app>/…`, sin extensión y que no existe) sirve el `index.html` de la app, como el `404.html` de Pages. Recargar el iframe en una ruta profunda ya no da 404. Lo traía una copia (Acreditaciones, `bd27c70`) y `update-motor` lo pisó.

## 1.21.2 · sin publicar

- Roles: cada columna de la matriz de capacidades lleva el avatar del rol, el mismo del panel, sobre su nombre (DC-021).

## 1.21.1 · sin publicar

- Panel: el de Configuraciones mide 480 px (antes 360), en una sola variable `--pnl-w` que usan el panel y el corrimiento de la demo (DC-016 de Acreditaciones).
- Panel: «Ver como» muestra todos los roles al expandirse, sin el tope de alto de foundations ni scroll interno (DC-018).
- Portada: la lista «Entrar como» es alta, sin scroll interno (DC-020).
- Portada: el filtro por plataforma solo sale si los proyectos cubren más de una. Una copia solo necesita `update-motor`.

## 1.21.0 · sin publicar

- Portada: `demo.json → portada: "siempre"` muestra la portada de proyectos al entrar por la raíz aunque haya un solo proyecto visible; sin el campo sigue la regla 8 (entrar directo). Una copia hace `update-motor`, agrega el campo y corre `registrar`.

## 1.20.4 · sin publicar

- Panel: el botón de recarga ahora recarga la app donde está, sin moverla de pantalla; con Mayús + clic además borra los datos guardados, como hacía antes.
- Panel: «Inicio» lleva la app a su inicio con recarga completa, aunque solo cambie el `#`.
- Demo: dónde quedó cada app (ruta, `?` y `#`, sin los parámetros del marco) va en la URL del marco (`ruta-web`, `ruta-mobile`), así que recargar el navegador vuelve a la misma pantalla, en web y en móvil, naveguen por `#` o por rutas (`pushState`). Cambiar de rol o escenario también conserva la pantalla. Para apps del mismo origen el marco la lee solo; las de otro origen siguen avisando con `demo-ruta`. Una copia solo necesita `update-motor`.

## 1.20.3 · sin publicar

- Panel: «Escenario» con más de tres opciones es una lista de botones de radio (`role="radiogroup"`, flechas para moverse y elegir) y conserva el icono; antes era una lista de botones con `aria-pressed` (DC-256, DC-258 de Juegos Nacionales).
- Panel: con un solo rol, el perfil es una etiqueta fija (sin chevron, sin menú) en vez de un desplegable; con varios queda igual (DC-259).
- Portada: el teléfono de la previa móvil usa los mismos radios y color de chasis que el del visor, con variables compartidas `--tel-r` y `--tel-r-pant` (DC-257). Una copia solo necesita `update-motor`.
- Panel: con un solo rol, el perfil es un banner de texto fijo, sin borde, fondo ni sombra (DC-001 de Juegos Nacionales).
- Esquema y panel: `apps[].escenarioInicial` (opcional) fija el escenario con el que abre la app; `?esc=` sigue mandando y, sin el campo, abre el primero. Así la lista del panel puede ir en orden cronológico sin cambiar el escenario de arranque (DC-002).

## 1.20.2 · sin publicar

- Portada: con varios roles, «Entrar» vuelve a ser un solo botón que abre «Entrar como» con todos los roles; ya no entra por defecto con el primero (el botón dividido de 1.18.0 hacía que Admin fuera el rol por defecto). Con un solo rol sigue el botón normal. Una copia solo necesita `update-motor`.

## 1.20.1 · sin publicar

- Demo: con la ventana baja el teléfono se dibujaba más chico y la app móvil se maquetaba a ~300 px en vez de 390, así que splash, login y todo se veían ~20 % más grandes que la app sola. Ahora la app se maqueta siempre a 390 px y se escala al tamaño del teléfono (DC-205 de demo-coc). Regla 26 y `npm run check-telefono`, que mide `innerWidth` del iframe móvil en ventana baja y alta.
- Cabecera: `demo.json → icono` pinta la marca como icono tipo app con bisel (DC-196), y dentro de un proyecto la cabecera deja solo el icono (DC-201). Vienen de demo-coc; sin `icono` todo queda como antes.
- Qué tiene que hacer una copia: solo `update-motor`.

## 1.20.0 · sin publicar

- Panel: la pestaña «Pantallas» se llama «Vistas» y sus elementos van numerados (DC-230, DC-231 de Juegos Nacionales).
- Demo: Full page view ya no llena el ancho de la ventana con el celular ni con un ancho fijo: conservan el del dispositivo elegido (celular: 390 px), centrados. Solo «Ajustar» ocupa toda la ventana (DC-232).

## 1.19.2 · sin publicar

- Demo: el indicador de inicio del teléfono flota sobre la app en vez de ocupar su propia franja blanca. Le dice a la app su alto con `--marco-zona-inferior` y la barra de pestañas de la app se extiende bajo él, con su mismo fondo (DC-186 de Juegos Nacionales).

## 1.19.1 · sin publicar

- Demo: una línea clara de 1 px aparecía a la derecha de la app dentro del teléfono cuando el ancho no era entero; el iframe ahora desborda 1 px bajo el recorte del chasis (DC-143).

## 1.19.0 · sin publicar

- Demo: la barra de estado del teléfono flota transparente sobre la app en vez de ocupar su propia franja. Le dice a la app su alto con `--marco-zona-superior` (la app ya lo recoge) y el color de la hora y los iconos sigue al fondo que queda debajo; `data-barra-estado="claro"|"oscuro"` en el `<html>` o `<body>` de la app manda si existe. Reemplaza el `--tel-fondo` de 1.16.3 (DC-105 de Juegos Nacionales).

## 1.18.0 · sin publicar

- Demo: junto a «Viendo como <rol>» hay un chevrón que abre un menú para cambiar de rol sin ir al panel (solo si hay más de una opción; Esc, clic afuera o elegir lo cierran; las flechas mueven el foco) (DC-187).
- Demo: en Full page view un Esc suelto ya no sale; hacen falta tres seguidos con menos de 800 ms entre cada uno. Si la app usó el Esc, no cuenta (DC-188).
- Portada: con más de un rol, «Entrar» pasa a botón dividido: el cuerpo entra con el primer rol y el chevrón abre «Otros roles» con los demás. Con un solo rol sigue el botón normal (DC-172). Viene de una copia; la plantilla lo lleva sin el rol en el texto del botón. Una copia solo necesita `update-motor`.

## 1.17.2 · sin publicar

- Demo: con la ventana más baja el teléfono se dibuja más chico, pero las barras tenían medidas fijas y la isla tapaba la hora y los iconos. Ahora la barra de estado, la isla y el indicador de inicio miden en proporción al ancho del teléfono (unidades de contenedor sobre 390 px). Una copia solo necesita `update-motor`.

## 1.17.1 · sin publicar

- Portada: `proyecto.json → orden` (entero) fija el lugar de cada tarjeta; sin él, el proyecto va después, por nombre de carpeta, como hasta ahora. Opcional y sin cambio de contrato. Viene de una copia que lo había hecho dentro de su motor como 1.17.0; por eso la plantilla salta a 1.17.1, para que esa copia reciba también 1.16.2 y 1.16.3. Qué tiene que hacer una copia: solo `update-motor`, y después `orden` en los `proyecto.json` que quiera ordenar.

## 1.16.3 · sin publicar

- Demo: la barra de estado del teléfono respeta lo que pide la app. Con `data-barra-estado="claro"` en su `<html>` o `<body>` (se observa y puede cambiar por pantalla), la hora y los iconos pasan a blanco; sin él, oscuros. La barra toma el fondo del `<body>` (o `<html>`) de la app para verse continua con ella; con iconos claros y sin fondo legible, usa el chasis. Funciona en el visor y en la previa de la portada. Qué tiene que hacer una copia: solo `update-motor`; una app que antes pintaba su propia barra la quita (el marco ya la trae) y, si tiene portada oscura, declara `data-barra-estado="claro"` y fondo en `<body>`.

## 1.16.2 · sin publicar

- Demo: el teléfono de la vista del proyecto lleva las barras del visor móvil (estado con isla arriba, indicador de inicio abajo) y la app ocupa el alto entre ellas, como en un teléfono real. Al presentar se ocultan. Las barras viven en `Marco.TEL` y la portada usa las mismas. Una copia solo necesita `update-motor`.

## 1.16.1 · sin publicar

- Portada: la previa de una app móvil va dentro del mismo teléfono del visor (isla, barra de estado e indicador de inicio), entero y escalado al alto de la tarjeta. Una copia solo necesita `update-motor`.

## 1.16.0 · sin publicar

- Portada: deja de agrupar por fase. Es una sola fila de proyectos y las flechas van a la derecha del filtro, solo cuando hay más de los que caben. La fase queda dentro de cada proyecto y de su documentación.
- Portada: la previa tiene alto fijo (200 px), así una tarjeta estirada no crece hacia abajo y en escritorio caben hasta 4 proyectos sin scroll vertical (medido a 1440×900 y 1280×800). Una copia solo necesita `update-motor`.

## 1.15.4 · sin publicar

- Portada: cuando el contenido pasaba del alto de la ventana no se podía bajar. El `#root` de `index.html` rompía el layout de alto fijo (cabecera + vista con scroll); ahora usa `display:contents`, como `proyecto/index.html`, y la vista scrollea con la cabecera fija arriba. Una copia solo necesita `update-motor`.

## 1.15.3 · sin publicar

- Portada: con uno o dos proyectos la tarjeta ya no se estira a media página o a todo el ancho; la fila nunca tiene menos de 3 columnas en escritorio. La previa de una app móvil se escala al alto de la tarjeta, así se ve la pantalla entera del teléfono. Una copia solo necesita `update-motor`.

## 1.15.2 · sin publicar

- Portada: con menos proyectos que columnas, las tarjetas se estiran y ocupan el ancho disponible en vez de dejar un hueco a la derecha. Los avatares de rol pasan de 26 a 34 px. Una copia solo necesita `update-motor`.

## 1.15.1 · sin publicar

- Portada más compacta: la página usa hasta 1440 px y las columnas se cuentan (4, 3, 2 o 1 según el ancho), así que las tarjetas que se ven entran completas y no queda una cortada en el borde. Tarjeta en tamaño medium, apps, versión y roles en una sola línea, «Entrar» en medium y «Docs pendientes» en una línea. Las flechas se apagan en los extremos de la fila. Una copia solo necesita `update-motor`.

## 1.15.0 · sin publicar

- Portada: los proyectos van en una fila por fase con scroll horizontal (flechas solo si hay más de los que caben), en tarjetas de ancho fijo con la previa en 16:10. Con muchos proyectos la página crece a lo ancho y no se desarma.
- Portada: un solo botón «Entrar». Con un rol entra directo; con varios abre «Entrar como» sobre la tarjeta, con cada rol y su app. Antes salía un botón por rol con el nombre adentro, que no cabía y desalineaba los pies.
- Portada: la tarjeta muestra los roles como avatares («4 roles»), y la documentación pasa a enlace o a «Documentación pendiente» en texto, en vez de un botón deshabilitado. Una copia solo necesita `update-motor`.
- Accesibilidad: pestañas de la barra, botones de icono de la barra, migas y documento llegan a 44 px de área de clic sin cambiar su dibujo (subido desde una copia, donde se había hecho dentro del motor).

## 1.14.2 · sin publicar

- Caché: el `?v=` de `index.html` y `proyecto/index.html` estaba fijo (1.4.4 y 1.8.0), así que en Pages un navegador seguía sirviendo el motor viejo tras `update-motor`. Ahora `npm run registrar` lo iguala a `motor.json → version` en todos los archivos de esas páginas, incluidos los de foundations, que no lo llevaban. `update-motor`, `new-demo` y `npm run dev` ya lo corren, así que una copia queda sellada sola. Qué tiene que hacer una copia: solo `update-motor`.

## 1.14.1 · sin publicar

- La plantilla no cita proyectos reales: `RULES.md`, los docs y los comentarios del motor usan nombres genéricos (el ejemplo trabajado de `ADAPTAR-DEMO.md` ahora es una demo ficticia). Sin cambio de contrato ni de comportamiento; una copia solo necesita `update-motor` para recibir los textos.
- La plantilla deja de traer una app y un proyecto reales del marco anterior (`web/apps/`, `proyectos/`). Es contenido: las copias no se tocan.

## 1.14.0 · sin publicar

- Servidor local: en una demo adaptada (`RAIZ=..`), `/` es el home de la demo y sirve el marco directo, sin `/marco` en la URL; `/marco/` sigue respondiendo. Las carpetas `motor`, `proyecto`, `proyectos`, `web` y `mobile` también responden desde la raíz, salvo que el repo tenga una propia con ese nombre. Una copia solo necesita `update-motor`.
- Servidor local: al arrancar imprime la URL raíz. GitHub Pages sigue sirviendo bajo `/marco/`; para entrar desde la raíz del sitio, el repo puede dejar un `index.html` que redirija a `marco/`.

## 1.13.4 · sin publicar

- Servidor local: `npm run dev` acepta el prefijo de Pages (`/<repo>/`, del remoto `origin` o del nombre de la carpeta) y lo quita, así que las URLs locales son las mismas que en Pages y una foto exportada con ese prefijo se ve con estilos sin `RAIZ`. Sin prefijo sigue respondiendo igual.
- Servidor local: al arrancar imprime la URL del marco y la de cada app de cada proyecto (Web / Móvil).

## 1.13.3 · sin publicar

- Portada: el título sale de `demo.json → titulo` (o del nombre de la demo) en vez de un texto fijo heredado de otra demo.
- Portada: un proyecto solo móvil muestra su app en la previa de la tarjeta, en una columna de teléfono, en vez del recuadro «Vista previa».
- Demo: «Reproducir» cierra el panel de Configuraciones Demo para que el caso se vea completo.

## 1.13.2 · sin publicar

- Roles: sin roles declarados, la pestaña ya no queda solo con la tabla de Apps; añade la tarjeta «Público» con las vistas del catálogo por grupo y lo que se hace en cada una.

## 1.13.1 · sin publicar

- Flujos: el selector de flujo deja de ser el `<select>` nativo y pasa a una lista emergente del SDK (`Marco.menu`, `nwt-dropdown`), con la altura de los demás controles de la barra (36 px) y teclado (flechas, Enter, Esc).
- Documentación: bajo el nombre del proyecto en la cabecera sale la etiqueta de plataforma (Web / Móvil), como ya ocurría en la vista Demo.

## 1.13.0 · sin publicar

- Documentación: las pestañas con `"transversal": true` (no dependen de la fase) se separan con un divisor a su izquierda; las «final» ya no se reparten el ancho entre ellas.
- Un enlace con `caso=` (p. ej. al recargar con un caso elegido) abre la superficie en su primer paso, en modo paso a paso. Antes la dejaba en `about:blank` hasta pulsar «Reproducir» o «Paso a paso».
- Cambios: dentro de cada versión y de «Sin publicar» los cambios van del más reciente al más antiguo, en la vista y en el `CHANGELOG.md` que genera `npm run cambio`.
- Regla del marco: cualquier enlace a un `.md` (Changelog, Anexos, docs) se abre en el modal de lectura, no en pestaña nueva.
- **Roles es siempre fija**: sale en cada fase y ya no se declara como sección ni se absorbe con `junta`. Sale del enum del schema y `registrar` avisa si un proyecto lo declara. Se va «Roles de la fase» (por `grupos`) y la vista de tarjetas con historias (`secRoles`), que no tenía otro uso.
- Qué tiene que hacer una copia: tras `update-motor`, quitar `{ "seccion": "roles" }` de cada `junta` o pestaña (`registrar` lo lista). El contrato sigue en 1.

## 1.12.0 · sin publicar

- Tipografía: el marco pasa a Google Sans con la opción oficial de foundations (`fonts/google-sans`). `motor.json → fuente` elige la fuente y `sync-foundations` copia esa en vez de la del tema; sin el campo, sigue la de foundations (Inter).
- `motor/vendor/foundations/fuente.css` (nuevo): solo la tipografía. `web/` y `mobile/` lo cargan y `shared/base.css` usa `--naotech-sdk-font-family` en vez de pedir «Google Sans» por nombre sin cargarla.
- El snapshot crece unos 6 MB: foundations solo trae Google Sans en `.ttf` (4 pesos de ~2 MB) y deja de traer Inter.

## 1.11.0 · sin publicar

- Previas (Superficie, Flujos, Responsive): si existe `proyectos/<id>/capturas/capturas.json`, cada caja muestra su captura y no carga la demo. `npm run capturas` (nuevo, con Playwright) las genera a partir de `window.MarcoCapturas.lista()` (con `--faltantes` solo captura lo que falta), así el script y el marco calculan la misma clave (URL relativa al marco + tamaño). Una vista sin captura, o cuya query cambió, vuelve a en vivo.
- En vivo: los iframes del mismo origen comparten hilo con el marco, así que ahora cargan de a uno, solo cuando no hay scroll, rueda ni arrastre en los últimos 250 ms, empiezan por los más cercanos al centro y se descargan al alejarse (pantalla y media en las listas, una pantalla en el lienzo). Corrige que el tiempo límite de 8 s liberara el turno dos veces.
- Responsive: «Ver en vivo» por fila cuando hay capturas, y `previas: false` en la fuente deja cada vista con su nota y «Abrir en la demo», sin miniaturas. Responsive y Superficie aceptan `previewQuery` como Flujos (schemas `responsive` y `vistas`).
- CSS: `contain` en las cajas de previa y `will-change` en el lienzo solo mientras se arrastra.

## 1.10.0 · sin publicar

- Documentación: una pestaña puede **juntar** otras secciones con `junta: [{ seccion, fuente?, grupos?, etiqueta?, titulo?, sub?, comunes?, como? }]`. Por defecto se apilan debajo de la principal; con `como: "lente"` alternan con ella en un selector arriba (`lente` nombra la principal). Así se compacta la barra sin dejar de mostrar nada.
- Historias que juntan `casos`: cada historia trae su recorrido dentro (app, plataformas, pasos, pendiente y «▶ Correr en la demo»); los casos sin historia salen en «Otros recorridos». Misma unión por `id`/`hu` que el panel.
- Una sección fija (Casos, Roles, Cambios) absorbida en `junta` ya no sale como pestaña propia, y un enlace a ella (`?d=casos`, `?v=roles`) abre la pestaña que la junta, con su lente.
- `comunes` en la pestaña o en `junta`: `false` deja solo lo de la fase (sin lo que no trae grupo ni el alcance de Base técnica); `"solo"` deja solo lo común, para una pestaña del proyecto con `final`.
- Roles acepta `titulo` y `sub` desde `junta`, como las demás secciones. Contrato aditivo: sin `junta` todo se ve igual.
- Las pestañas `final` van sin número: son del proyecto, no de la secuencia de la fase.
- Documentación: la barra de pestañas ya no muestra scrollbar; si desborda, aparece a cada lado un solo botón que salta al inicio o al final, y se oculta (conservando el hueco) cuando ya se está en ese extremo. La pestaña activa queda visible. El scroll manual es continuo (sin snap) y la rueda vertical mueve la barra en proporción a su delta (DC-172, DC-175, DC-176).
- Anexos: los enlaces a `.md` abren un `<dialog>` con el markdown renderizado (títulos, listas, tablas, código, citas, enlaces; HTML escapado) y un enlace «Abrir en pestaña nueva» en el pie. Los `.html` del mismo sitio abren en el mismo modal dentro de un `<iframe>`; externos y descargas (.csv, .xlsx, .pdf, .zip) no cambian (DC-173). Íconos nuevos en `Marco.ICON`: `chevI`, `chevD`. El modal ocupa casi todo el alto y trae «Descargar», «Copiar todo» (markdown fuente o texto visible del iframe, con aviso «Copiado») y, en cada título h2/h3, un botón que copia esa sección; en los `.html` se inyecta en el iframe sin tocar el archivo (DC-178).

## 1.9.0 · sin publicar

- Para qué existe: bloque opcional `recorrido` en `trabajos.json` (`titulo`, `sub`, `url`, `alto`) que embebe una página debajo del mapa. La página recibe `?etapa=<id>&embed=1` y avisa con `postMessage` `{ marco: "etapa", etapa, ciclo }`: el mapa mueve «Estás aquí» a esa etapa y resalta el estado del ciclo, y `{ marco: "alto", alto }` ajusta el iframe sin barra de scroll. Opcional: los proyectos sin `recorrido` se ven igual.

## 1.8.0 · sin publicar

- Base técnica: bloque opcional `secciones` (texto, tabla y lista) entre el alcance y las decisiones, filtrado por fase como lo demás. Datos: cada entidad muestra su `id` y una línea «Se relaciona con» desde `relaciones`.

## 1.7.0 · sin publicar

- Cambios al modelo de una demo previa: cada cambio lleva `ambito` (demo · documentación), `donde` (dónde se ve) y `hu` (dónde quedó documentado), y la pestaña los agrupa así, con un resumen arriba y la fecha de cada uno. `npm run cambio` suma `--ambito`, `--donde`, `--hu` y el comando `regenerar`; al cerrar ya no se borra la fecha. Campos opcionales: los proyectos viejos se ven igual.

## 1.6.0 · sin publicar

- Panel: una sola forma de animar. Sin sección «Casos» en Simular ni «Ver recorrido»: en Historias cada historia es una tarjeta y al abrirla muestra solo «▶ Reproducir», «Paso a paso» y sus pasos, con el actual marcado. Un caso se une a su historia por id o por `hu` en el caso; los que no tienen historia salen en «Otros recorridos».

## 1.5.0 · sin publicar

- Para qué existe: bloque opcional `mapa` en `trabajos.json` con roles × etapas y el ciclo de vida de cada una. La etapa de la fase que se está viendo sale como «Estás aquí» y debajo se detalla qué ve y qué puede cada rol en cada estado.

## 1.4.5 · sin publicar

- Documentación: la barra ya no trae «Abrir la demo →» (sobraba junto a la pestaña Demo); la fase se lee como título (popover NwtDropdown, no select nativo) y su descripción como subtítulo pegado; los números de «Para qué existe» quedan centrados con el título aunque este ocupe dos líneas.
- Flujos: «Todos» es la primera opción del filtro de carril.
- Documentación: una pestaña con `"final": true` va al final, después de las fijas, y alineada a la derecha.
- Barra superior: Documentación, Demo y Configuraciones son botones compactos (ghost y secondary el activo) en vez de pestañas.
- Panel: sin la línea «Pantalla …» bajo el rol (sobraba con la pestaña Pantallas).
- Superficie: cada vista lleva una insignia de color con su rol sobre la miniatura, y el título ya no queda con interlineado de 36px.
- «Para qué existe» por fase: `trabajos.json` acepta `porGrupo` con `titulo`, `sub` y `fondo` propios de cada grupo de la pestaña.
- Panel: el velo cubre toda la pantalla y entra y sale con un desvanecido al ritmo del panel; los contadores de sus pestañas son cuadraditos parejos.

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

- **Secciones del modelo de una demo previa** (fase 4 del plan): **Para qué existe** (`trabajos.json`: trabajo de fondo y JTBD con cuándo, quiero, para y «lo hacemos bien si»), **Roles** rehecha (tarjeta por rol con lo que puede, sus historias y «Ver la demo como…»; matriz rol × acción con `origen`), **Datos** (`datos.json`: entidades, campos, obligatoriedad y reglas), **Base técnica** (`tecnica.json`: alcance, decisiones y por confirmar), **Anexos** (`anexos.json`), **Responsive** (`responsive.json`: cada vista en vivo a 375, 768 y 1280 px más hallazgos), y **Cambios** y **Casos** como sección. Una sección declarada reemplaza a la pestaña fija del mismo nombre.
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
- Del trabajo en una copia (DC-083 a DC-100): título del panel en dos líneas, «Ver como» pegado al rol, vista previa en vivo y entrada por rol en la tarjeta de la portada, Documentación antes que Demo, barras sin radio. Los archivos del motor se piden con `?v=<versión del motor>` para no servir caché vieja tras `update-motor`.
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
