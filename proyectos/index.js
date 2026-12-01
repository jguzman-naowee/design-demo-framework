/* Generado por scripts/registrar.mjs: no editar a mano. */
window.DEMO = {
  "nombre": "Marco de demos",
  "cliente": "Naowee",
  "iniciales": "MD",
  "sdk": "stencil"
};
window.PROYECTOS = [
  {
    "id": "digitacion",
    "motor": 1,
    "nombre": "Digitación · Juego limpio",
    "fase": "",
    "etiqueta": "JIN",
    "descripcion": "Anotar el partido en curso y corregir resultados.",
    "roles": [
      {
        "id": "digitador",
        "etiqueta": "Digitador",
        "ini": "DI",
        "desc": "Anota el partido en curso. Si ya está finalizado, solo lo ve."
      },
      {
        "id": "coordinador",
        "etiqueta": "Coordinador",
        "ini": "CO",
        "desc": "Además de anotar, puede corregir el resultado de un partido finalizado."
      }
    ],
    "apps": [
      {
        "id": "digitacion",
        "nombre": "Digitación · Juego limpio",
        "sdk": "react",
        "rolInicial": "coordinador",
        "escenarioParam": "deporte",
        "escenarios": [
          {
            "valor": "futbol",
            "etiqueta": "Fútbol"
          },
          {
            "valor": "futbol-sala",
            "etiqueta": "Fútbol sala"
          },
          {
            "valor": "futbol-salon",
            "etiqueta": "Fútbol de salón"
          },
          {
            "valor": "baloncesto",
            "etiqueta": "Baloncesto"
          },
          {
            "valor": "baloncesto-3x3",
            "etiqueta": "Baloncesto 3x3"
          },
          {
            "valor": "balonmano",
            "etiqueta": "Balonmano"
          },
          {
            "valor": "voleibol",
            "etiqueta": "Voleibol"
          }
        ],
        "web": {
          "inicio": "../../web/apps/digitacion/index.html",
          "rolParam": "rol"
        }
      }
    ],
    "docs": {
      "fases": []
    },
    "cambios": {
      "pendiente": [],
      "versiones": [
        {
          "version": "0.1.0",
          "fecha": "2026-11-30",
          "cambios": [
            {
              "tipo": "nuevo",
              "texto": "Digitación del partido en curso y corrección de resultados, montada en el marco",
              "app": "digitacion"
            }
          ]
        }
      ]
    }
  },
  {
    "id": "ejemplo",
    "motor": 1,
    "nombre": "Proyecto de ejemplo",
    "fase": "Fase 1",
    "etiqueta": "Plantilla",
    "descripcion": "Fixture del marco: dos apps vacías.",
    "roles": [
      {
        "id": "rol-1",
        "etiqueta": "Rol 1",
        "ini": "R1",
        "desc": "Descripción del rol",
        "puede": [
          "ver",
          "editar"
        ]
      },
      {
        "id": "rol-2",
        "etiqueta": "Rol 2",
        "ini": "R2",
        "desc": "Descripción del rol",
        "puede": [
          "ver"
        ]
      }
    ],
    "capacidades": [
      {
        "id": "ver",
        "etiqueta": "Ver"
      },
      {
        "id": "editar",
        "etiqueta": "Editar"
      }
    ],
    "apps": [
      {
        "id": "app-1",
        "nombre": "App 1",
        "sdk": "stencil",
        "escenarioParam": "hoy",
        "escenarios": [
          {
            "valor": "vacio",
            "etiqueta": "Sin datos"
          }
        ],
        "casos": "casos/app-1.js",
        "almacen": "ejemplo-",
        "pantallas": [
          {
            "id": "inicio",
            "codigo": "P1",
            "titulo": "Inicio",
            "hash": "#/"
          },
          {
            "id": "segunda",
            "codigo": "P2",
            "titulo": "Segunda pantalla",
            "roles": [
              "rol-1"
            ],
            "hash": "#/segunda"
          }
        ],
        "web": {
          "inicio": "web/app-1/index.html",
          "roles": [
            "rol-1",
            "rol-2"
          ],
          "diferencias": {
            "rol-2": "Solo lectura en web"
          }
        },
        "mobile": {
          "inicio": "mobile/app-1/index.html",
          "roles": [
            "rol-1"
          ]
        }
      },
      {
        "id": "app-2",
        "nombre": "App 2",
        "sdk": "stencil",
        "web": {
          "inicio": "web/app-2/index.html"
        }
      }
    ],
    "docs": {
      "historias": "docs/historias.json",
      "fases": [
        {
          "id": "f1",
          "nombre": "Fase 1",
          "actual": true,
          "titulo": "Entrega",
          "pestanas": [
            {
              "id": "uno",
              "etiqueta": "Pestaña 1",
              "url": "docs/uno.html"
            },
            {
              "id": "dos",
              "etiqueta": "Pestaña 2",
              "url": "docs/dos.html"
            },
            {
              "id": "historias",
              "etiqueta": "Historias",
              "seccion": "historias"
            },
            {
              "id": "superficie",
              "etiqueta": "Superficie",
              "seccion": "superficie"
            },
            {
              "id": "flujos",
              "etiqueta": "Flujos",
              "seccion": "flujos",
              "fuente": "docs/flujos.json"
            }
          ]
        }
      ],
      "vistas": "docs/vistas.json"
    },
    "cambios": {
      "pendiente": [],
      "versiones": [
        {
          "version": "0.1.0",
          "fecha": "2026-11-30",
          "cambios": [
            {
              "tipo": "nuevo",
              "texto": "Proyecto plantilla con dos apps, casos y documentación por fases"
            }
          ]
        }
      ]
    }
  }
];
