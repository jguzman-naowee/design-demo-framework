/* Guía del marco: catálogo y lector de .md. Lee catalogo.json y ../motor/motor.json.
   No depende de ningún proyecto ni de proyectos/index.js. */
(() => {
  "use strict";
  const M = window.Marco, esc = M.esc, root = document.getElementById("root");
  const BASE = new URL("./", location.href);
  const TEMA = { vigente: "positive", "en curso": "caution", anterior: "neutral" };
  const ESTADOS = [["todos", "Todos"], ["vigente", "Vigente"], ["en curso", "En curso"], ["anterior", "Anterior"]];
  const textos = new Map();
  let CAT = null, MOTOR = null, filtro = "todos", consulta = "", temporizador = 0;

  const traer = (u, tipo) => fetch(u, { cache: "no-store" }).then((r) => (r.ok ? r[tipo]() : Promise.reject(new Error(String(u) + " · " + r.status))));
  const texto = (d) => {
    if (!textos.has(d.id)) textos.set(d.id, traer(new URL(d.archivo, BASE), "text"));
    return textos.get(d.id);
  };
  const grupoDe = (id) => CAT.grupos.find((g) => g.id === id) || { id, titulo: id, desc: "" };
  const docDe = (id) => CAT.docs.find((d) => d.id === id);
  const rutaRepo = (d) => (d.archivo.startsWith("../") ? d.archivo.replace(/^(\.\.\/)+/, "") : "guia/" + d.archivo);

  /* true = viaja a cada copia (motor.json → archivos); false = solo plantilla; null = no se sabe. */
  const viaja = (d) => {
    const p = rutaRepo(d);
    if (!MOTOR || !Array.isArray(MOTOR.archivos)) return null;
    return MOTOR.archivos.some((a) => a === p || (a.endsWith("/") && p.startsWith(a)));
  };
  const porNombre = (t) => {
    const n = t.replace(/^(\.\.?\/)+/, "");
    if (!/\.md$/.test(n)) return null;
    return CAT.docs.find((d) => rutaRepo(d) === n) || (!n.includes("/") ? CAT.docs.find((d) => rutaRepo(d).split("/").pop() === n) : null) || null;
  };

  const badgeEstado = (d) => M.insignia(esc(d.estado.charAt(0).toUpperCase() + d.estado.slice(1)), TEMA[d.estado] || "neutral");
  const badgeViaja = (d) => {
    const v = viaja(d);
    if (v == null || d.tipo === "html") return "";
    return v ? M.insignia("Viaja a cada copia", "informative") : M.insignia("Solo plantilla", "neutral");
  };

  const cabecera = () =>
    '<header class="nwt-toolbar top"><div class="nwt-toolbar__content"><div class="nwt-toolbar__body"><a class="brand" href="#/">' +
    '<span class="nwt-avatar" nwt-size="small" nwt-variant="loud"><span class="nwt-avatar__content"><span>GM</span></span></span>' +
    '<span class="brand-txt"><span>' + esc(CAT.titulo) + '</span><span class="cli">Naowee' + (MOTOR && MOTOR.version ? " · motor v" + esc(MOTOR.version) : "") + "</span></span></a></div>" +
    '<img class="logo-nao" src="../motor/img/naowee-logo.svg" alt="Naowee" width="106" height="20"></div></header>';

  const lateral = (actual) =>
    '<details class="lat" open><summary>Contenido</summary><nav aria-label="Catálogo">' +
    CAT.grupos.map((g) => {
      const ds = CAT.docs.filter((d) => d.grupo === g.id);
      return ds.length ? '<h2 class="lat-g">' + esc(g.titulo) + "</h2><ul>" + ds.map((d) =>
        '<li><a href="#/d/' + esc(d.id) + '"' + (d.id === actual ? ' aria-current="page"' : "") + ">" + esc(d.titulo) + "</a></li>").join("") + "</ul>" : "";
    }).join("") + "</nav></details>";

  const marco = (actual, cuerpo) => {
    root.innerHTML = cabecera() + '<main class="vista" id="vista" tabindex="-1"><div class="guia">' + lateral(actual) + '<div class="guia-main">' + cuerpo + "</div></div></main>";
    const det = root.querySelector(".lat"), ancho = matchMedia("(min-width: 900px)");
    const ajustar = () => { det.open = ancho.matches; };
    ajustar();
    ancho.addEventListener("change", ajustar);
  };

  /* ── Inicio ── */
  const tarjeta = (d) =>
    '<article class="nwt-card gc" nwt-variant="quiet" nwt-size="large"><div class="nwt-card__body">' +
    '<div class="nwt-card__header"><h3 class="titulo"><a class="gc-enlace" href="#/d/' + esc(d.id) + '">' + esc(d.titulo) + "</a></h3></div>" +
    '<div class="nwt-card__content"><p class="mu">' + esc(d.resumen) + "</p></div>" +
    '<div class="nwt-card__footer"><span class="fila">' + badgeEstado(d) + badgeViaja(d) + "</span></div></div></article>";

  const pintarLista = async () => {
    const dst = document.getElementById("lista");
    if (!dst) return;
    const q = consulta.trim().toLowerCase();
    const ds = CAT.docs.filter((d) => filtro === "todos" || d.estado === filtro);
    if (!q) {
      dst.innerHTML = CAT.grupos.map((g) => {
        const l = ds.filter((d) => d.grupo === g.id);
        return l.length ? '<section class="gg"><h2>' + esc(g.titulo) + '</h2><p class="mu">' + esc(g.desc || "") + '</p><div class="grid">' + l.map(tarjeta).join("") + "</div></section>" : "";
      }).join("") || M.vacio("Sin documentos", "Ningún documento tiene ese estado.");
      return;
    }
    const mio = ++temporizador;
    const cuerpos = await Promise.all(ds.map((d) => (d.tipo === "html" ? "" : texto(d).catch(() => ""))));
    if (mio !== temporizador) return;
    const res = [];
    ds.forEach((d, i) => {
      const enTitulo = (d.titulo + " " + d.resumen).toLowerCase().includes(q);
      const linea = String(cuerpos[i]).split("\n").find((l) => l.toLowerCase().includes(q));
      if (enTitulo || linea) res.push({ d, linea });
    });
    const resaltar = (s) => esc(s).replace(new RegExp(esc(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), (m) => "<mark>" + m + "</mark>");
    dst.innerHTML = res.length
      ? '<ul class="res">' + res.map((r) => '<li><a href="#/d/' + esc(r.d.id) + '">' + resaltar(r.d.titulo) + '</a> <span class="mu">· ' + esc(grupoDe(r.d.grupo).titulo) + "</span>" +
        (r.linea ? '<p class="mu">' + resaltar(r.linea.trim().slice(0, 180)) + "</p>" : "") + "</li>").join("") + "</ul>"
      : M.vacio("Sin resultados", "Nada coincide con «" + esc(consulta) + "».");
  };

  const inicio = () => {
    document.title = CAT.titulo;
    marco("", '<div class="gh"><h1>' + esc(CAT.titulo) + '</h1><p class="mu">' + esc(CAT.descripcion || "") + "</p></div>" +
      '<div class="gb"><div class="nwt-searchbox" nwt-size="large"><div class="nwt-input-box"><div class="nwt-input-box__content"><div class="nwt-input-box__control"><div class="nwt-searchbox__container">' +
      '<input class="nwt-searchbox__input" id="q" type="search" placeholder="Buscar en toda la guía" aria-label="Buscar en toda la guía" autocomplete="off" value="' + esc(consulta) + '">' +
      '</div></div></div></div></div><div id="estados" class="filtro">' + M.segmento("Filtrar por estado", ESTADOS, filtro, (o) => ({ "data-e": o[0] })) + "</div></div>" +
      '<div id="lista" aria-live="polite"></div>');
    const q = document.getElementById("q"), est = document.getElementById("estados");
    q.addEventListener("input", () => { consulta = q.value; clearTimeout(inicio.t); inicio.t = setTimeout(pintarLista, 150); });
    est.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-e]");
      if (!b) return;
      filtro = b.dataset.e;
      M.activarSegmento(est, (x) => x.dataset.e === filtro);
      M.indicadores(est);
      pintarLista();
    });
    M.indicadores(est);
    pintarLista();
  };

  /* ── Lector ── */
  const procesar = (md, d) => {
    const t = document.createElement("template");
    t.innerHTML = window.marked.parse(md, { gfm: true });
    t.content.querySelectorAll("table").forEach((tb) => {
      const w = document.createElement("div");
      w.className = "tabla";
      tb.replaceWith(w);
      w.appendChild(tb);
    });
    t.content.querySelectorAll("a[href]").forEach((a) => {
      const h = a.getAttribute("href"), doc = /\.md(#.*)?$/.test(h) ? porNombre(h.replace(/#.*$/, "").split("/").slice(-1)[0]) : null;
      if (doc) a.setAttribute("href", "#/d/" + doc.id);
      else if (/^https?:/.test(h)) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    });
    /* Un nombre de archivo .md citado entre comillas de código se vuelve enlace a su página. */
    t.content.querySelectorAll("code").forEach((c) => {
      if (c.closest("pre") || c.closest("a")) return;
      const hit = porNombre(c.textContent.trim());
      if (!hit || hit.id === d.id) return;
      const a = document.createElement("a");
      a.href = "#/d/" + hit.id;
      c.replaceWith(a);
      a.appendChild(c);
    });
    return t.innerHTML;
  };

  const vecinos = (d) => {
    const i = CAT.docs.indexOf(d), a = CAT.docs[i - 1], s = CAT.docs[i + 1];
    const enl = (x, lado) => (x ? '<a class="vec vec--' + lado + '" href="#/d/' + esc(x.id) + '"><span class="mu">' + (lado === "ant" ? "Anterior" : "Siguiente") + "</span><span>" + esc(x.titulo) + "</span></a>" : "<span></span>");
    return '<nav class="vecinos" aria-label="Otras páginas">' + enl(a, "ant") + enl(s, "sig") + "</nav>";
  };

  const leer = async (d) => {
    document.title = d.titulo + " · " + CAT.titulo;
    const g = grupoDe(d.grupo);
    const encabezado = M.migas([["Guía", "#/"], [d.titulo, "#/d/" + d.id]]) +
      '<p class="fila meta">' + M.insignia(esc(g.titulo), "secondary") + badgeEstado(d) + badgeViaja(d) + '<span class="mu">Fuente: <code>' + esc(rutaRepo(d)) + "</code></span></p>";
    if (d.tipo === "html") {
      marco(d.id, encabezado + '<article class="prosa"><h1>' + esc(d.titulo) + "</h1><p>" + esc(d.resumen) + "</p>" +
        M.boton("Abrir página ↗", { href: d.archivo, attrs: { target: "_blank", rel: "noopener" } }) + "</article>" + vecinos(d));
      return;
    }
    marco(d.id, encabezado + '<article class="prosa" id="art" aria-busy="true"></article>' + vecinos(d));
    try {
      const html = procesar(await texto(d), d);
      const art = document.getElementById("art");
      if (art) { art.innerHTML = html; art.removeAttribute("aria-busy"); }
    } catch (e) {
      const art = document.getElementById("art");
      if (art) art.innerHTML = M.vacio("No se pudo leer el documento", "<code>" + esc(d.archivo) + "</code> no respondió.");
    }
  };

  const ruta = () => {
    const m = /^#\/d\/([^/]+)/.exec(location.hash), d = m && docDe(decodeURIComponent(m[1]));
    if (d) leer(d); else if (m) { marco("", M.vacio("Página no encontrada", "No hay un documento con ese id. Vuelve al <a href=\"#/\">inicio</a>.")); } else inicio();
    window.scrollTo(0, 0);
    const v = document.getElementById("vista");
    if (v) v.scrollTop = 0;
  };

  Promise.all([traer(new URL("catalogo.json", BASE), "json"), traer(new URL("../motor/motor.json", BASE), "json").catch(() => null)])
    .then(([c, mo]) => { CAT = c; MOTOR = mo; addEventListener("hashchange", ruta); ruta(); })
    .catch(() => {
      root.innerHTML = '<main class="vista">' + M.vacio("No se pudo abrir la guía", "Sírvela por http (<code>npm run dev</code>) y abre <code>/guia/</code>. No funciona desde <code>file://</code>.") + "</main>";
    });
})();
