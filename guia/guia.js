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

  const marco = (actual, cuerpo, o) => {
    o = o || {};
    const antes = root.querySelector(".col-lat"), st = antes ? antes.scrollTop : 0;
    root.innerHTML = cabecera() + '<main class="vista guia sin-toc" id="vista"><aside class="col col-lat">' + lateral(actual) + '</aside>' +
      '<div class="col col-main' + (o.ancho ? " col-main--ancho" : "") + '" id="cont" tabindex="-1">' + cuerpo + '</div><aside class="col col-toc" id="toc" aria-label="En esta página"></aside></main>';
    const lat = root.querySelector(".col-lat"), det = root.querySelector(".lat"), ancho = matchMedia("(min-width: 900px)");
    const ajustar = () => { det.open = ancho.matches; };
    ajustar();
    ancho.addEventListener("change", ajustar);
    lat.scrollTop = st;
    const act = lat.querySelector('[aria-current="page"]');
    if (act && ancho.matches) act.scrollIntoView({ block: "nearest" });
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
      '<div id="lista" aria-live="polite"></div>', { ancho: true });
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
    /* Las casillas de una lista de tareas se vuelven marcables y su texto es la etiqueta. */
    t.content.querySelectorAll('li > input[type="checkbox"]').forEach((c, i) => {
      const li = c.parentElement, lb = document.createElement("label"), tx = document.createElement("span");
      c.removeAttribute("disabled");
      c.dataset.i = String(i);
      [].slice.call(li.childNodes).forEach((n) => { if (n !== c) tx.appendChild(n); });
      lb.appendChild(c);
      lb.appendChild(tx);
      li.appendChild(lb);
      li.classList.add("tarea");
    });
    return t.content;
  };

  /* Parte el documento en portada (título y primer párrafo) y secciones (una por «##»). */
  const estructurar = (frag, d) => {
    const ns = [].slice.call(frag.childNodes).filter((n) => n.nodeType === 1);
    const i1 = ns.findIndex((n) => n.nodeName === "H1");
    const titulo = i1 >= 0 ? ns[i1].textContent.trim() : d.titulo;
    const secs = [];
    let cur = { t: "", nodos: i1 > 0 ? ns.slice(0, i1) : [] };
    const resto = i1 >= 0 ? ns.slice(i1 + 1) : ns;
    const lead = resto.length && resto[0].nodeName === "P" ? resto.shift() : null;
    resto.forEach((n) => {
      if (n.nodeName === "H2") { if (cur.t || cur.nodos.length) secs.push(cur); cur = { t: n.textContent.trim(), nodos: [] }; } else cur.nodos.push(n);
    });
    if (cur.t || cur.nodos.length) secs.push(cur);
    return { titulo, lead, secs };
  };

  const montar = (ST) => {
    const art = document.createElement("article");
    art.className = "prosa";
    art.id = "art";
    ST.secs.forEach((s, k) => {
      const sec = document.createElement("section"), cuerpo = document.createElement("div");
      sec.className = "sec" + (s.t ? "" : " sec--sinh");
      sec.id = "s" + k;
      if (s.t) { const h = document.createElement("h2"); h.textContent = s.t; sec.appendChild(h); }
      cuerpo.className = "sec-b";
      s.nodos.forEach((n) => cuerpo.appendChild(n));
      sec.appendChild(cuerpo);
      art.appendChild(sec);
    });
    art.querySelectorAll("h3").forEach((h, j) => { h.id = "h" + j; });
    return art;
  };

  /* «En esta página»: títulos de sección y, si no son muchos, los «###». Marca el que se está leyendo. */
  const indice = (art, d) => {
    const toc = document.getElementById("toc"), cont = document.getElementById("cont"), vista = document.getElementById("vista");
    const hs = [].slice.call(art.querySelectorAll(".sec > h2, h3"));
    const h3s = hs.filter((h) => h.nodeName === "H3").length, lista = hs.filter((h) => h.nodeName === "H2" || h3s <= 20);
    if (!toc || lista.length < 2) return;
    vista.classList.remove("sin-toc");
    toc.innerHTML = '<div class="toc"><p class="toc-t">En esta página</p><ul>' + lista.map((h) => {
      const id = h.nodeName === "H2" ? h.parentNode.id : h.id;
      return '<li class="' + (h.nodeName === "H3" ? "n2" : "n1") + '"><a href="#/d/' + esc(d.id) + '" data-ir="' + id + '">' + esc(h.textContent) + "</a></li>";
    }).join("") + "</ul></div>";
    const ancla = (a) => document.getElementById(a.dataset.ir), reducir = matchMedia("(prefers-reduced-motion: reduce)").matches;
    toc.addEventListener("click", (e) => {
      const a = e.target.closest("a[data-ir]");
      if (!a) return;
      e.preventDefault();
      ancla(a).scrollIntoView({ block: "start", behavior: reducir ? "auto" : "smooth" });
    });
    const enlaces = [].slice.call(toc.querySelectorAll("a[data-ir]"));
    let raf = 0;
    const calcular = () => {
      raf = 0;
      const tope = cont.getBoundingClientRect().top + 96;
      let act = enlaces[0];
      enlaces.forEach((a) => { if (ancla(a).getBoundingClientRect().top <= tope) act = a; });
      enlaces.forEach((a) => { if (a === act) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    };
    cont.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(calcular); }, { passive: true });
    calcular();
  };

  /* Marcas por documento, solo en este navegador. El almacenamiento puede faltar: no es obligatorio. */
  const clave = (d) => "guia:marcas:" + d.id;
  const leerMarcas = (d) => { try { return JSON.parse(localStorage.getItem(clave(d)) || "[]"); } catch (e) { return []; } };
  const guardarMarcas = (d, l) => { try { localStorage.setItem(clave(d), JSON.stringify(l)); } catch (e) { /* sin almacenamiento */ } };
  const activarMarcas = (art, d) => {
    const cs = [].slice.call(art.querySelectorAll('input[type="checkbox"][data-i]'));
    if (!cs.length) return;
    const barra = document.createElement("div");
    barra.className = "prog";
    art.parentNode.insertBefore(barra, art);
    const pintar = () => {
      const n = cs.filter((c) => c.checked).length;
      barra.innerHTML = '<span aria-live="polite"><b>' + n + "</b> de " + cs.length + " marcados</span>" + M.boton("Reiniciar", { variante: "quiet", attrs: { "data-reiniciar": "1" } });
    };
    const ya = new Set(leerMarcas(d));
    cs.forEach((c) => { c.checked = ya.has(c.dataset.i); });
    art.addEventListener("change", (e) => { if (e.target.matches('input[data-i]')) { guardarMarcas(d, cs.filter((c) => c.checked).map((c) => c.dataset.i)); pintar(); } });
    barra.addEventListener("click", (e) => { if (e.target.closest("[data-reiniciar]")) { cs.forEach((c) => { c.checked = false; }); guardarMarcas(d, []); pintar(); } });
    pintar();
  };

  const vecinos = (d) => {
    const i = CAT.docs.indexOf(d), a = CAT.docs[i - 1], s = CAT.docs[i + 1];
    const enl = (x, lado) => (x ? '<a class="vec vec--' + lado + '" href="#/d/' + esc(x.id) + '"><span class="mu">' + (lado === "ant" ? "Anterior" : "Siguiente") + "</span><span>" + esc(x.titulo) + "</span></a>" : "<span></span>");
    return '<nav class="vecinos" aria-label="Otras páginas">' + enl(a, "ant") + enl(s, "sig") + "</nav>";
  };

  const leer = async (d) => {
    document.title = d.titulo + " · " + CAT.titulo;
    const g = grupoDe(d.grupo), migas = M.migas([["Guía", "#/"], [d.titulo, "#/d/" + d.id]]);
    const meta = '<p class="fila meta">' + M.insignia(esc(g.titulo), "secondary") + badgeEstado(d) + badgeViaja(d) + '<span class="mu">Fuente: <code>' + esc(rutaRepo(d)) + "</code></span></p>";
    const hero = (titulo, lead, extra) => '<header class="hero">' + meta + "<h1>" + esc(titulo) + "</h1>" + (lead || "") + (extra || "") + "</header>";
    if (d.tipo === "html") {
      marco(d.id, migas + hero(d.titulo, '<p class="lead">' + esc(d.resumen) + "</p>", '<p class="cuenta">' + M.boton("Abrir página ↗", { href: d.archivo, attrs: { target: "_blank", rel: "noopener" } }) + "</p>") + vecinos(d));
      return;
    }
    marco(d.id, migas + '<div id="hero"></div><div id="art" aria-busy="true"></div>' + vecinos(d));
    try {
      const ST = estructurar(procesar(await texto(d), d), d), art = montar(ST), ph = document.getElementById("art");
      if (!ph) return;
      const n = ST.secs.filter((s) => s.t).length;
      document.getElementById("hero").outerHTML = hero(ST.titulo || d.titulo, ST.lead ? '<p class="lead">' + ST.lead.innerHTML + "</p>" : "", n > 1 ? '<p class="cuenta">' + n + " secciones</p>" : "");
      ph.replaceWith(art);
      activarMarcas(art, d);
      indice(art, d);
    } catch (e) {
      const ph = document.getElementById("art");
      if (ph) ph.innerHTML = M.vacio("No se pudo leer el documento", "<code>" + esc(d.archivo) + "</code> no respondió.");
    }
  };

  const ruta = () => {
    const m = /^#\/d\/([^/]+)/.exec(location.hash), d = m && docDe(decodeURIComponent(m[1]));
    if (d) leer(d); else if (m) { marco("", M.vacio("Página no encontrada", "No hay un documento con ese id. Vuelve al <a href=\"#/\">inicio</a>.")); } else inicio();
  };

  Promise.all([traer(new URL("catalogo.json", BASE), "json"), traer(new URL("../motor/motor.json", BASE), "json").catch(() => null)])
    .then(([c, mo]) => { CAT = c; MOTOR = mo; addEventListener("hashchange", ruta); ruta(); })
    .catch(() => {
      root.innerHTML = '<main class="vista">' + M.vacio("No se pudo abrir la guía", "Sírvela por http (<code>npm run dev</code>) y abre <code>/guia/</code>. No funciona desde <code>file://</code>.") + "</main>";
    });
})();
