# Reglas por tema y verificación

Las reglas viven completas en [Reglas del marco](#/d/reglas); acá solo se agrupan y se dice **quién las hace cumplir**. La numeración no cambia: otros documentos y skills citan «regla 24» o «regla 21».

Tres formas de cumplimiento:

- **Script:** un comando lo comprueba y avisa o falla.
- **Marco:** el propio marco lo impone al pintar, sin que nadie lo configure.
- **Revisión:** lo comprueba quien cierra la demo, con el checklist del final.

## La capa de guía · casos y recorrido

| Regla | Tema | Cumplimiento |
|---|---|---|
| 1 | La capa no toca el diseño | Revisión. En adaptaciones, `new-demo --sobre` solo escribe en `<repo>/marco/` |
| 2 | Casos como datos, uno por app | Script: `registrar` avisa si `casos` apunta a un archivo que no existe |
| 3 | Cada caso arranca desde el inicio | Revisión |
| 4 | Nada hardcodeado: se busca por selector | Marco: el runner falla con mensaje claro si el selector no existe |
| 5 | Paso a paso por defecto, «Reiniciar» siempre | Marco |
| 6 | Cada caso declara su `falta` | Revisión; `estado` cuenta los casos con `falta` |
| 7 | Accesible: 44 px, foco, `aria-live`, movimiento reducido | Revisión |
| 8 | Sin pantalla de inicio propia | Revisión |
| 9 | Estático, sin servicios | Revisión |

## El modelo · demo, proyectos, apps, plataformas

| Regla | Tema | Cumplimiento |
|---|---|---|
| 10 | Demo → proyectos → apps → plataformas | Marco |
| 11 | `proyecto.json` es la única fuente | Script: `registrar` valida nombre, apps, rutas y JSON |
| 12 | Selector de plataforma solo con más de una | Marco |
| 13 | Web con responsive; móvil en marco de teléfono | Marco |
| 14 | Roles definidos una vez; Público siempre visible | Marco |
| 15 | Conectado o desconectado | Revisión: es una decisión de modelado |
| 16 | La documentación es otra capa | Marco |

## Ciclo de vida · crear, adaptar, versionar

| Regla | Tema | Cumplimiento |
|---|---|---|
| 17 | Cada demo nueva es una copia limpia | Script: `new-demo` se niega si el destino existe y nunca hace push ni commit |
| 19 | Adaptar es aditivo | Script: `new-demo --sobre` solo crea `<repo>/marco/`. Mismo origen y http: Revisión |
| 20 | El motor manda y no se edita en las copias | Script: `update-motor` reemplaza las rutas del motor; `estado` avisa si la copia está atrás |
| 22 | Cada `proyecto.json` declara su contrato | Script: `registrar` avisa si falta `motor` o quedó atrás |
| 23 | Versión semver y changelog por proyecto | Script: `cambio` los escribe; `registrar` avisa si se editaron a mano con valores inválidos |
| 24 | Cada demo y app declaran su SDK | Script: `new-demo` exige `--sdk`; `registrar` avisa de la app sin `sdk` |

## Interfaz y estilo

| Regla | Tema | Cumplimiento |
|---|---|---|
| 18 | Barra de una línea, sin copys largos | Marco la maqueta; los copys: Revisión |
| 21 | Solo foundations y clases `nwt-*` | Script: `check-sdk` (0 errores). No escanea `guia/`: se revisa a mano |
| 25 | El panel de la demo es el único centralizador | Marco; que la app oculte su panel con `?marco=1`: Revisión |

## Checklist de cierre de una copia

Es el que usa la skill `montar-demo`. Lo que no es de script se comprueba a ojo.

| Verificar | Cómo |
|---|---|
| `registrar` sin avisos | `npm run registrar` |
| `check-sdk` en 0 errores | `npm run check-sdk` |
| Motor al día | `npm run estado` → `motor: … al día` |
| Las vistas abren | Portada, Demo, Casos, Roles, Documentación, Cambios |
| Versión inicial | `npm run cambio -- <id> nuevo "…"` y `cerrar` → v0.1.0 |
| SDK decidido | Cada app con `sdk`; `registrar` sin «falta sdk» |
| Selector de plataforma correcto | Solo con web y móvil; insignia fija si no |
| Público visible | Aparece en «Ver como» aunque no esté en `roles` |
| Barra de una línea | Sin saltos a 1280 ni a 768 |
| Casos con `falta` | Cada caso la declara; el paso fallido da mensaje claro |
| Docs con fases | Las pestañas abren y `actual` está marcada |
| Datos y tenant | Datos ficticios; nada hardcodeado a un tenant |
| Accesibilidad | Objetivos ≥ 44 px, foco visible, `aria-live` en el paso |
