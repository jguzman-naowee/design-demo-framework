window.CASOS = [
  { id: "1", titulo: "Caso de ejemplo", plataforma: ["web", "mobile"], falta: "Lo que aún no hace",
    steps: [
      { t: "goto", body: "Empezamos en el inicio." },
      { t: "click", sel: "#ir", body: "Pulsa el enlace." },
      { t: "note", sel: "#rol", body: "Se ve el rol elegido." }
    ] }
];
