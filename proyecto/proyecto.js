/* Vistas de un proyecto del marco (Demo, Casos, Roles, Documentación, Cambios).
   Todo sale de proyectos/<id>/proyecto.json; el estado vive en la URL (replaceState). */
(() => {
  "use strict";
  const M = window.Marco, esc = M.esc;
  const root = document.getElementById("root");
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [].slice.call((r || document).querySelectorAll(s));
  const Q = new URLSearchParams(location.search);
  const VISTAS = [["demo", "Demo"], ["casos", "Casos"], ["roles", "Roles"], ["docs", "Documentación"], ["cambios", "Cambios"]];
  const ANCHOS = [["375", "375"], ["768", "768"], ["1280", "1280"], ["fit", "Ajustar"], ["cmp", "Comparar"]];
  const PLAT = { web: "Web", mobile: "Móvil" };

  const P = M.PROYECTOS.find((x) => x.id === Q.get("p"));
  if (!P) {
    document.title = "Proyecto no encontrado · " + M.DEMO.nombre;
    root.innerHTML = M.header("../", "", "") + '<main class="vista">' + M.vacio("Proyecto no encontrado", "", M.boton("Ver proyectos", { href: "../" })) + "</main>";
    return;
  }

  const roles = P.roles || [], caps = P.capacidades || [], apps = P.apps || [];
  const base = new URL("../proyectos/" + encodeURIComponent(P.id) + "/", location.href);
  const platsApp = (a) => ["web", "mobile"].filter((k) => a && a[k]);
  const rolesDe = (a, k) => { const ids = a[k] && a[k].roles; return ids ? roles.filter((r) => ids.includes(r.id)) : roles; };
  const rolesApp = (a) => { const ids = new Set(); platsApp(a).forEach((k) => rolesDe(a, k).forEach((r) => ids.add(r.id))); return roles.filter((r) => ids.has(r.id)); };
  const lista = (v) => [].concat(v == null ? [] : v);

  /* ── Estado ── */
  const S = { v: "demo", app: "", plat: "", w: "fit", rol: "", esc: "", pant: "", f: Q.get("f") || "", d: Q.get("d") || "", caso: "", dev: Q.get("dev") === "1" };
  const hashes = { web: "", mobile: "" };
  const appActual = () => apps.find((a) => a.id === S.app) || null;
  const pantallasDe = (a) => (a && a.pantallas || []).filter((x) => !x.roles || x.roles.includes(S.rol));
  const pantallaActual = () => pantallasDe(appActual()).find((x) => x.id === S.pant) || null;
  const ver = () => ({ web: S.plat === "web" || S.plat === "ambos", mobile: S.plat === "mobile" || S.plat === "ambos" });

  function rolInicial(a) {
    const ps = platsApp(a), k = ps.includes(S.plat) ? S.plat : ps[0];
    const r = a.rolInicial || (k && a[k].rolInicial) || "";
    return rolesApp(a).some((x) => x.id === r) ? r : "";
  }
  /* Ajusta plataforma, ancho, rol y escenario a lo que la app declara. */
  function ajustarApp(url) {
    const a = appActual(), ps = platsApp(a);
    const pl = url ? Q.get("plat") : "";
    S.plat = ps.includes(pl) || (ps.length > 1 && pl === "ambos") ? pl : ps[0] || "";
    const w = url ? Q.get("w") : "";
    S.w = ANCHOS.some((x) => x[0] === w) ? w : "fit";
    if (S.plat === "ambos" && S.w === "cmp") S.w = "fit";
    const ini = rolInicial(a), ok = (r) => rolesApp(a).some((x) => x.id === r);
    const c = url ? (Q.has("rol") ? Q.get("rol") : ini) : (S.rol && ok(S.rol) ? S.rol : ini);
    S.rol = c === "" || ok(c) ? c : ini;
    const es = a.escenarios || [], e = url ? Q.get("esc") : "";
    S.esc = es.some((x) => x.valor === e) ? e : (es[0] ? es[0].valor : "");
    S.caso = url ? Q.get("caso") || "" : "";
    S.pant = url ? Q.get("pant") || "" : "";
    if (!pantallaActual()) S.pant = "";
    hashes.web = hashes.mobile = "";
    sim.grupos = []; sim.visto = false;
  }

  function sync() {
    const q = new URLSearchParams({ p: P.id }), a = appActual();
    if (S.v !== "demo") q.set("v", S.v);
    if (a) {
      q.set("app", a.id);
      if (platsApp(a).length > 1) q.set("plat", S.plat);
      if (ver().web && S.w !== "fit") q.set("w", S.w);
      if (S.rol || rolInicial(a)) q.set("rol", S.rol);
      if (S.esc) q.set("esc", S.esc);
      if (S.pant) q.set("pant", S.pant);
      if (S.caso) q.set("caso", S.caso);
    }
    if (S.f) q.set("f", S.f);
    if (S.d) q.set("d", S.d);
    if (S.dev) q.set("dev", "1");
    try { history.replaceState(null, "", "?" + q); } catch (e) { /* sin historial */ }
  }

  /* Sin esto, tras repintar el teclado pierde el control que tenía. */
  function conFoco(fn) {
    const el = document.activeElement, id = el && el.dataset && el.dataset.foco;
    fn();
    if (id) { const n = root.querySelector('[data-foco="' + id.replace(/"/g, '\\"') + '"]'); if (n) n.focus(); }
  }

  /* ── Estructura ── */
  const crumb = () => '<span class="crumb">' + M.migas([["Proyectos", "../index.html?todos"], [P.nombre]]) + (P.fase ? M.insignia(esc(P.fase), "neutral", { variante: "loud" }) : "") + "</span>";
  root.innerHTML = M.header("../", crumb(), M.pestanas("Vistas", VISTAS, "", "v")) +
    '<div class="nwt-subheader tool" id="tool" role="toolbar" aria-label="Demo" hidden></div><main class="vista" id="vista"></main>' +
    '<aside class="pnl" id="pnl" aria-label="Configuraciones"></aside>';
  const tool = $("#tool"), vista = $("#vista"), pnl = $("#pnl"), navVistas = $(".top .nwt-tabs");
  document.title = P.nombre + " · " + M.DEMO.nombre;

  function mostrar(v) {
    abrir(false);
    if (R) { R.state.token++; R = null; }
    S.v = v;
    M.activarPestana(navVistas, v, "v");
    M.indicadores(navVistas);
    tool.hidden = v !== "demo";
    vista.className = "vista" + (v === "demo" ? " demo" : "");
    vista.innerHTML = "";
    ({ demo: pintarDemo, casos: pintarCasos, roles: pintarRoles, docs: pintarDocs, cambios: pintarCambios })[v]();
    sync();
  }
  navVistas.addEventListener("click", (e) => { const b = e.target.closest("button[data-v]"); if (b && b.dataset.v !== S.v) mostrar(b.dataset.v); });

  /* ── Casos: se cargan con <script> porque cada archivo escribe el mismo global ── */
  const cache = new Map();
  let cola = Promise.resolve();
  function cargarCasos(a) {
    if (cache.has(a.id)) return cache.get(a.id);
    const marca = (arr) => (Array.isArray(arr) ? arr : []).map((c) => Object.assign({}, c, { app: a.id }));
    let pr;
    if (Array.isArray(a.casos)) pr = Promise.resolve(marca(a.casos));
    else if (typeof a.casos === "string") {
      pr = cola = cola.then(() => new Promise((ok) => {
        const s = document.createElement("script");
        try { s.src = new URL(a.casos, base).href; } catch (e) { return ok([]); }
        const fin = (bien) => { const r = bien ? marca(window.CASOS) : []; delete window.CASOS; s.remove(); ok(r); };
        s.onload = () => fin(true);
        s.onerror = () => fin(false);
        delete window.CASOS;
        document.head.appendChild(s);
      }));
    } else pr = Promise.resolve([]);
    cache.set(a.id, pr);
    return pr;
  }

  /* ── Superficies ── */
  function urlSup(k, o) {
    o = o || {};
    const a = appActual(), c = a[k];
    let u;
    try { u = new URL(o.rel != null ? o.rel : c.inicio, base); } catch (e) { return "about:blank"; }
    if (!/^https?:$/.test(u.protocol)) return "about:blank";
    const rp = c.rolParam || "rol", ep = c.escenarioParam || a.escenarioParam || "hoy";
    if (S.rol && rolesDe(a, k).some((r) => r.id === S.rol)) u.searchParams.set(rp, S.rol); else u.searchParams.delete(rp);
    if (S.esc) u.searchParams.set(ep, S.esc);
    const pa = o.rel == null ? pantallaActual() : null;
    if (pa) Object.keys(pa.query || {}).forEach((x) => u.searchParams.set(x, pa.query[x]));
    /* Con el marco, la app oculta su panel propio; «Abrir solo» la deja como viene. */
    if (!o.solo) u.searchParams.set(c.marcoParam || "marco", "1");
    if (!o.sinHash && (hashes[k] || (pa && pa.hash))) u.hash = hashes[k] || pa.hash;
    return u.href;
  }
  const frames = () => $$(".stage iframe", vista);
  const claveDe = (fr) => fr.closest("[data-surf]").dataset.surf;
  const primera = () => (ver().web ? "web" : ver().mobile ? "mobile" : "");
  const actualizarSolo = () => { const l = $("#solo"), k = primera(); if (l && k) l.href = urlSup(k, { solo: true }); };

  function recargar() {
    frames().forEach((fr) => {
      const u = urlSup(claveDe(fr));
      if (fr.src === u && u.indexOf("#") > -1) { try { fr.contentWindow.location.reload(); return; } catch (e) { /* otro origen */ } }
      fr.src = u;
    });
    actualizarSolo();
  }

  let sig = "";
  function escena(forzar) {
    const st = $("#stage"), a = appActual(), v = ver(), cmp = v.web && S.w === "cmp";
    if (!st) return;
    const s2 = S.plat + (cmp ? "c" : "");
    if (forzar || s2 !== sig) {
      sig = s2;
      reiniciarCaso();
      const nom = a.nombre || a.id, multi = v.web && (v.mobile || cmp);
      const ifr = (k, t) => '<iframe title="' + esc(nom + " · " + PLAT[k] + (t ? " " + t : "")) + '" src="' + esc(urlSup(k)) + '"></iframe>';
      const cap = (c, k) => (multi ? '<span class="cap">' + M.insignia(c, k === "web" ? "informative" : "secondary") + "</span>" : "");
      let h = "";
      if (v.web) h += '<div class="surf" data-surf="web">' + cap(cmp ? "Escritorio" : "Web", "web") + ifr("web") + "</div>";
      if (cmp) h += '<div class="surf" data-surf="web" data-sec style="width:375px">' + cap("375", "web") + ifr("web", "375") + "</div>";
      if (v.mobile) h += '<div class="phone"><div class="surf" data-surf="mobile">' + cap("Móvil", "mobile") + ifr("mobile") + "</div></div>";
      st.innerHTML = h || M.vacio("Sin pantallas");
      frames().forEach((fr) => fr.addEventListener("load", () => {
        try { fr.contentDocument.addEventListener("keydown", atajo); } catch (e) { /* otro origen */ }
        if (S.dev && R && target() && target().frame === fr) R.arm();
      }));
    }
    const w = $('[data-surf="web"]:not([data-sec])', st);
    if (w) { const fit = S.w === "fit" || S.w === "cmp"; w.classList.toggle("fill", fit); w.style.width = fit ? "" : S.w + "px"; }
    actualizarSolo();
  }

  /* ── Barra de la demo ── */
  const seg = (lbl, opts, cur, k) => M.segmento(lbl, opts.map((o) => [o[0], esc(o[1])]), cur, (o) => ({ "data-k": k, "data-v": o[0], "data-foco": k + ":" + o[0] }));
  /* «Ver como»: el chip es NwtTag; el <button> que lo envuelve da el objetivo de 44 px. */
  const chip = (v, html, on, extra) => '<button type="button" class="chip" data-k="rol" data-v="' + esc(v) + '" data-foco="rol:' + esc(v) + '" aria-pressed="' + on + '"' + (extra || "") +
    '><span class="nwt-tag' + (on ? " nwt-tag--active" : "") + (v === "" ? " pub" : "") + '" nwt-size="large">' + html + "</span></button>";

  function barra() {
    const a = appActual(), ps = platsApp(a);
    let h = "";
    if (apps.length > 1) h += M.selector("selApp", "App", apps.map((x) => [x.id, x.nombre || x.id]), a.id, "app");
    if (ps.length > 1) h += seg("Plataforma", [["web", "Web"], ["mobile", "Móvil"], ["ambos", "Ambos"]], S.plat, "plat");
    else if (ps.length) h += '<span class="fila">' + M.badges(ps) + "</span>";
    if (ver().web) h += seg("Ancho", ANCHOS.filter((x) => !(x[0] === "cmp" && S.plat === "ambos")), S.w, "w");
    h += '<div class="pills" role="group" aria-label="Ver como"><span class="lbl">Ver como</span>' + chip("", M.ICON.globe + "Público", S.rol === "") +
      rolesApp(a).map((r) => chip(r.id, esc(r.etiqueta), S.rol === r.id, ' title="' + esc(r.desc || "") + '"')).join("") + "</div>";
    const acc = M.boton("Abrir solo " + M.ICON.out, { href: "about:blank", variante: "quiet", attrs: { id: "solo", target: "_blank", rel: "noopener" } }) +
      M.boton(M.ICON.sliders + "Configuraciones", { attrs: { id: "cfg", "aria-expanded": "false", "aria-controls": "pnl" } });
    return '<div class="nwt-subheader__content"><div class="nwt-subheader__body">' + h + '</div><div class="nwt-subheader__actions">' + acc + "</div></div>";
  }
  const pintarBarra = () => { conFoco(() => { tool.innerHTML = barra(); }); M.indicadores(tool); actualizarSolo(); };

  tool.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-k]");
    if (b) {
      const k = b.dataset.k, v = b.dataset.v;
      if (k === "plat") { S.plat = v; if (v === "ambos" && S.w === "cmp") S.w = "fit"; pintarBarra(); escena(); }
      if (k === "w") { S.w = v; pintarBarra(); escena(); }
      if (k === "rol") { S.rol = v; if (!pantallaActual()) S.pant = ""; reiniciarCaso(); pintarBarra(); repintar("perfil", "pant", "hist"); recargar(); }
      sync();
    } else if (e.target.closest("#cfg")) abrir(true);
  });
  tool.addEventListener("change", (e) => { if (e.target.id === "selApp") cambiarApp(e.target.value); });

  function cambiarApp(id) {
    S.app = id;
    ajustarApp(false);
    if (R) { R.state.token++; R = null; }
    pintarDemo();
    sync();
  }

  /* ── Panel de la demo: el único centralizador de configuración y contenido ── */
  const sim = { grupos: [], visto: false };
  let hist = null;
  const SECC = ["perfil", "pant", "hist", "sim", "esc", "casos", "datos"];
  const grupo = (id, titulo, cuerpo) => '<section class="g" id="p-' + id + '" aria-label="' + esc(titulo) + '"><span class="lbl">' + esc(titulo) + "</span>" + cuerpo + "</section>";

  function pintarPanel() {
    const a = appActual();
    pnl.innerHTML = '<div class="h"><div><span class="lbl">Configuraciones</span><h2>' + esc(a.nombre || a.id) + "</h2></div>" + M.botonIcono(M.ICON.x, "Cerrar", { attrs: { id: "cerrar" } }) + "</div>" +
      SECC.map((s) => '<div data-secc="' + s + '"></div>').join("");
    SECC.forEach((s) => s !== "casos" && pintarSecc(s));
    cargarCasos(a).then((cs) => { if (S.v === "demo" && appActual() === a && !R) seccCasos(cs, a); });
  }
  /* Cada sección se repinta sola: así el runner de casos no se pierde al cambiar de rol o escenario. */
  function pintarSecc(s) {
    const el = $('[data-secc="' + s + '"]', pnl);
    if (!el) return;
    const h = ({ perfil: seccPerfil, pant: seccPant, hist: seccHist, sim: seccSim, esc: seccEsc, datos: seccDatos })[s]();
    conFoco(() => { el.innerHTML = h ? M.divisor() + h : ""; });
    M.indicadores(el);
  }
  const repintar = (...ss) => ss.forEach(pintarSecc);

  function seccPerfil() {
    const rs = rolesApp(appActual());
    if (!rs.length) return "";
    return grupo("perfil", "Ver como", '<div class="pills envuelve">' + chip("", M.ICON.globe + "Público", S.rol === "") + rs.map((r) => chip(r.id, esc(r.etiqueta), S.rol === r.id, ' title="' + esc(r.desc || "") + '"')).join("") + "</div>");
  }
  function seccPant() {
    const ps = pantallasDe(appActual());
    if (!ps.length) return "";
    return grupo("pant", "Pantallas", '<ul class="lista">' + ps.map((x) => '<li><button type="button" class="item" data-pant="' + esc(x.id) + '" aria-pressed="' + (x.id === S.pant) + '">' +
      (x.codigo ? M.insignia(esc(x.codigo), x.id === S.pant ? "primary" : "neutral", { variante: "loud", clase: "num" }) : "") + "<span>" + esc(x.titulo) + "</span></button></li>").join("") + "</ul>");
  }
  function textoHU(h) {
    const cqp = h.como || h.quiero || h.para ? [h.como && "Como " + h.como, h.quiero && "quiero " + h.quiero, h.para && "para " + h.para].filter(Boolean).join(", ") + "." : h.texto || "";
    const crit = (h.criterios || []).map((c) => "<li>" + esc(Array.isArray(c) ? "Dado " + c[0] + ", cuando " + c[1] + ", entonces " + c[2] : c) + "</li>").join("");
    const jira = h.jira ? (M.DEMO.jira ? '<a class="nwt-textlink" href="' + esc(M.DEMO.jira.replace(/\/?$/, "/") + h.jira) + '" target="_blank" rel="noopener">' + esc(h.jira) + " ↗</a>" : "<code>" + esc(h.jira) + "</code>") : "";
    const pant = (h.pantallas || []).map((id) => { const [ap, ps] = id.includes(":") ? id.split(":") : [S.app, id]; const app = apps.find((x) => x.id === ap), p = app && (app.pantallas || []).find((x) => x.id === ps);
      return p ? M.boton(esc(p.codigo || p.titulo), { variante: "quiet", attrs: { "data-ir": ap + ":" + ps, title: p.titulo } }) : ""; }).join("");
    return (cqp ? "<p>" + esc(cqp) + "</p>" : "") + (crit ? '<span class="lbl">Criterios</span><ul class="crit">' + crit + "</ul>" : "") +
      ((h.adjuntos || []).length ? '<p class="mu">Adjuntos: ' + h.adjuntos.map(esc).join(" · ") + "</p>" : "") + (jira ? "<p>" + jira + "</p>" : "") + (pant ? '<div class="acts">' + pant + "</div>" : "");
  }
  function seccHist() {
    if (!(P.docs && P.docs.historias)) return "";
    if (!hist) { cargarHist(); return grupo("hist", "Historias", '<p class="mu">Cargando…</p>'); }
    if (hist.error) return grupo("hist", "Historias", '<p class="mu">No se pudieron cargar.</p>');
    const hs = (hist.historias || []).filter((h) => !S.rol || !h.rol || h.rol === S.rol);
    if (!hs.length) return grupo("hist", "Historias", '<p class="mu">Sin historias para este rol.</p>');
    const gs = hist.grupos || [], tit = (id) => (gs.find((g) => g.id === id) || {}).titulo || "";
    let prev = null, h = "";
    hs.forEach((x) => {
      if (x.grupo !== prev && tit(x.grupo)) h += '<li class="sub mu">' + esc(tit(x.grupo)) + "</li>";
      prev = x.grupo;
      h += '<li><details class="hu"><summary>' + M.insignia(esc(x.id), "neutral", { variante: "quiet", clase: "num" }) + "<span>" + esc(x.titulo) + "</span></summary>" + textoHU(x) + "</details></li>";
    });
    return grupo("hist", "Historias · " + hs.length, '<ul class="lista">' + h + "</ul>");
  }
  function cargarHist() {
    if (hist) return;
    hist = { cargando: true, historias: [] };
    fetch(new URL(P.docs.historias, base)).then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j) => { hist = j; }).catch(() => { hist = { error: true }; }).then(() => repintar("hist"));
  }
  function seccSim() {
    if (!sim.visto) return "";
    if (!sim.grupos.length) return grupo("sim", "Simulación", '<p class="mu">Esta pantalla no tiene simulación.</p>');
    return grupo("sim", "Simulación", sim.grupos.map((g) => '<div class="ancho"><span class="mu">' + esc(g.etiqueta || g.id) + "</span>" +
      M.segmento(g.etiqueta || g.id, (g.opciones || []).map((o) => [o.valor, esc(o.etiqueta)]), g.valor, (o) => ({ "data-sim": g.id, "data-val": o[0], "data-foco": "sim:" + g.id + ":" + o[0] })) + "</div>").join(""));
  }
  function seccEsc() {
    const es = appActual().escenarios || [];
    if (!es.length) return "";
    return grupo("esc", "Escenario", M.segmento("Escenario", es.map((x) => [x.valor, esc(x.etiqueta)]), S.esc, (o) => ({ "data-esc": o[0], "data-foco": "esc:" + o[0] })));
  }
  const seccDatos = () => grupo("datos", "Datos", M.boton("Restablecer datos de la demo", { variante: "quiet", attrs: { id: "reset" } }) + '<span class="mu" id="okReset" role="status"></span>');

  const aFrames = (msg) => frames().forEach((fr) => { try { fr.contentWindow.postMessage(msg, "*"); } catch (e) { /* otro origen */ } });
  /* Sin «almacen» declarado se borra todo lo del iframe, menos lo que el marco guarda. */
  function restablecer(fr) {
    const w = fr.contentWindow, pre = appActual().almacen;
    if (w.DEMO && typeof w.DEMO.restablecer === "function") return w.DEMO.restablecer();
    [w.localStorage, w.sessionStorage].forEach((st) => { for (let i = st.length - 1; i >= 0; i--) { const k = st.key(i); if (pre ? k.indexOf(pre) === 0 : k.indexOf("marco") !== 0) st.removeItem(k); } });
  }
  function irPantalla(ap, id) {
    if (ap !== S.app) { S.app = ap; ajustarApp(false); S.pant = id; pintarDemo(); abrir(true); sync(); return; }
    S.pant = S.pant === id ? "" : id;
    hashes.web = hashes.mobile = "";
    reiniciarCaso(); repintar("pant"); recargar(); sync();
  }

  pnl.addEventListener("click", (e) => {
    if (e.target.closest("#cerrar")) return abrir(false);
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.k === "rol") { S.rol = b.dataset.v; if (!pantallaActual()) S.pant = ""; reiniciarCaso(); pintarBarra(); repintar("perfil", "pant", "hist"); recargar(); sync(); }
    else if (b.dataset.pant) irPantalla(S.app, b.dataset.pant);
    else if (b.dataset.ir) { const [ap, id] = b.dataset.ir.split(":"); S.pant = ""; irPantalla(ap, id); }
    else if (b.dataset.sim) { const g = sim.grupos.find((x) => x.id === b.dataset.sim); if (g) g.valor = b.dataset.val; aFrames({ type: "demo-sim-set", id: b.dataset.sim, valor: b.dataset.val }); repintar("sim"); }
    else if (b.dataset.esc) { S.esc = b.dataset.esc; reiniciarCaso(); repintar("esc"); recargar(); sync(); }
    else if (b.id === "reset") {
      frames().forEach((fr) => { try { restablecer(fr); } catch (x) { /* otro origen */ } });
      hashes.web = hashes.mobile = "";
      reiniciarCaso();
      recargar();
      $("#okReset").textContent = "Listo";
    }
  });
  let ultimoFoco = null;
  function abrir(on) {
    if (on && (S.v !== "demo" || !appActual())) return;
    if (pnl.classList.contains("open") === on) return;
    pnl.classList.toggle("open", on);
    document.body.classList.toggle("con-pnl", on);
    const cfg = $("#cfg");
    if (cfg) cfg.setAttribute("aria-expanded", String(on));
    if (on) { ultimoFoco = document.activeElement; $("#cerrar").focus(); aFrames({ type: "demo-sim-get" }); }
    else { const f = ultimoFoco && ultimoFoco.isConnected ? ultimoFoco : cfg; if (f) f.focus(); }
  }
  /* El marco es otro documento: el atajo también se engancha dentro de cada iframe. */
  function atajo(e) {
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.code === "KeyL") { e.preventDefault(); abrir(!pnl.classList.contains("open")); }
    else if (e.key === "Escape" && pnl.classList.contains("open")) abrir(false);
  }
  document.addEventListener("keydown", atajo);
  window.addEventListener("message", (e) => {
    const fr = frames().find((f) => f.contentWindow === e.source);
    if (!fr || !e.data) return;
    const s = fr.closest("[data-surf]");
    if (e.data.type === "demo-ruta" && !s.hasAttribute("data-sec")) { hashes[s.dataset.surf] = String(e.data.hash || "").slice(0, 500); actualizarSolo(); }
    if (e.data.type === "demo-sim" && !s.hasAttribute("data-sec")) {
      sim.visto = true;
      sim.grupos = (Array.isArray(e.data.grupos) ? e.data.grupos : []).filter((g) => g && g.id && Array.isArray(g.opciones)).slice(0, 12);
      repintar("sim");
    }
    if (e.data.demo === "abrir-panel") abrir(true);
  });

  /* ── Casos: sección del panel con el runner ── */
  let R = null, casosApp = [];
  const say = (h, add) => { const el = $("#say"); if (!el) return; if (h != null) el.innerHTML = h; if (add) el.insertAdjacentHTML("beforeend", add); };

  function superficieDe(caso) {
    const todas = $$('.surf[data-surf]:not([data-sec])', vista), want = lista(caso && caso.plataforma);
    return todas.find((s) => want.includes(s.dataset.surf)) || todas.find((s) => s.dataset.surf === "mobile") || todas[0];
  }
  function target() {
    const s = superficieDe(R && R.state.caso);
    return s ? { frame: $("iframe", s), wrap: s } : null;
  }
  function goto(st) {
    const T = target(), k = T.wrap.dataset.surf;
    hashes[k] = "";
    return new Promise((ok) => { T.frame.addEventListener("load", () => ok(), { once: true }); T.frame.src = urlSup(k, { rel: st.url, sinHash: true }); });
  }
  /* Desde about:blank el goto siempre es una navegación completa, nunca solo de #ancla. */
  function blanquear(fr) {
    return new Promise((ok) => {
      const t = setTimeout(ok, 400);
      fr.addEventListener("load", () => { clearTimeout(t); ok(); }, { once: true });
      fr.src = "about:blank";
    });
  }
  function paint(s) {
    $$(".case").forEach((b) => {
      const on = !!s.caso && b.dataset.caso === s.caso.id, num = $(".num", b);
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
      if (num) num.setAttribute("nwt-theme", on ? "primary" : "neutral");
    });
    const c = $("#cnt"), n = $("#sig");
    if (!c) return;
    c.textContent = s.i + " / " + s.n;
    n.disabled = !s.caso || s.busy || s.i >= s.n;
    const modo = $("#modo");
    M.activarSegmento(modo, (b) => b.dataset.modo === s.mode);
    M.indicadores(modo);
    $("#say").setAttribute("aria-busy", String(!!s.busy));
  }
  function repaint() {
    if (!R) return;
    const s = R.state;
    paint({ caso: s.caso, i: s.i, n: s.caso ? s.caso.steps.length : 0, busy: s.busy, mode: s.mode });
  }
  function reiniciarCaso() {
    S.caso = "";
    if (!R) return;
    const s = R.state;
    s.token++; s.busy = false; s.caso = null; s.i = 0;
    say("Elige un caso.");
    repaint();
  }

  async function elegirCaso(id) {
    const a = appActual(), c = casosApp.find((x) => x.id === id);
    if (!c || !R) return;
    const want = lista(c.plataforma).filter((k) => platsApp(a).includes(k));
    if (want.length && !want.some((k) => ver()[k])) { S.plat = want[0]; pintarBarra(); escena(); }
    S.caso = id;
    S.pant = ""; repintar("pant");
    const T = superficieDe(c);
    hashes[T.dataset.surf] = "";
    await blanquear($("iframe", T));
    if (S.caso !== id || !R) return;
    R.pick(c);
    sync();
  }

  function seccCasos(cs, a) {
    casosApp = cs;
    const el = $('[data-secc="casos"]', pnl);
    if (!cs.length || !el) return;
    const ps = platsApp(a);
    el.innerHTML = M.divisor() + grupo("casos", "Casos", '<ul class="cases">' + cs.map((c) => {
      const ks = lista(c.plataforma).filter((k) => ps.includes(k));
      return '<li><button type="button" class="case" data-caso="' + esc(c.id) + '" aria-pressed="false">' + M.insignia(esc(c.id), "neutral", { variante: "loud", clase: "num" }) +
        "<span>" + esc(c.titulo) + "</span>" + (ps.length > 1 && ks.length ? '<span class="fila">' + M.badges(ks) + "</span>" : "") + "</button></li>";
    }).join("") + '</ul><div class="say" id="say" role="status" aria-live="polite">Elige un caso.</div>' +
      '<div id="modo" class="ancho">' + M.segmento("Modo", [["paso", "Paso a paso"], ["auto", "Automático"]], "paso", (o) => ({ "data-modo": o[0] })) + "</div>" +
      '<div class="row">' + M.boton("↺ Reiniciar", { variante: "quiet", attrs: { id: "rei" } }) + '<span class="cnt" id="cnt">0 / 0</span>' + M.boton("Siguiente ▸", { disabled: true, attrs: { id: "sig" } }) + "</div>" +
      (S.dev ? '<div class="dev" aria-label="Modo dev"><b>Modo dev</b>' + M.boton("Elegir elemento", { variante: "quiet", attrs: { id: "pick", "aria-pressed": "false" } }) +
        '<textarea id="lineas" rows="4" aria-label="Líneas capturadas"></textarea>' + M.boton("Recargar app", { variante: "quiet", attrs: { id: "recarga" } }) + "</div>" : ""));
    M.indicadores(el);
    R = M.Runner({ target, goto, say, paint, dev: S.dev, onLine: (l) => { const t = $("#lineas"); if (t) t.value += l + "\n"; } });
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.caso) elegirCaso(b.dataset.caso);
      else if (b.dataset.modo) { R.mode(b.dataset.modo); repaint(); }
      else if (b.id === "rei") { if (R.state.caso) elegirCaso(R.state.caso.id); }
      else if (b.id === "sig") R.next();
      else if (b.id === "pick") {
        const on = b.getAttribute("aria-pressed") !== "true";
        b.setAttribute("aria-pressed", String(on));
        if (on) b.removeAttribute("nwt-variant"); else b.setAttribute("nwt-variant", "quiet");
        R.picker(on); if (on) R.arm();
      }
      else if (b.id === "recarga") recargar();
    });
    if (S.caso) { abrir(true); elegirCaso(S.caso); }
  }

  function pintarDemo() {
    const a = appActual();
    sig = "";
    if (R) { R.state.token++; R = null; }
    if (!a) { tool.innerHTML = ""; vista.innerHTML = M.vacio("Sin apps"); return; }
    tool.innerHTML = barra();
    M.indicadores(tool);
    vista.innerHTML = '<div class="stage" id="stage"></div>';
    const pedido = S.caso;
    escena(true);
    S.caso = pedido;
    pintarPanel();
  }

  /* ── Vista Casos ── */
  let sel = 0;
  function pintarCasos() {
    vista.innerHTML = '<div class="wrap"><h1>Casos</h1><p class="mu">Cargando…</p></div>';
    Promise.all(apps.map(cargarCasos)).then((arr) => {
      if (S.v !== "casos") return;
      const todos = [].concat.apply([], arr);
      if (!todos.length) { vista.innerHTML = M.vacio("Sin casos"); return; }
      const i0 = todos.findIndex((c) => c.app === S.app && c.id === S.caso);
      if (i0 > -1) sel = i0;
      if (sel >= todos.length) sel = 0;
      const nomApp = (id) => { const a = apps.find((x) => x.id === id); return a ? a.nombre || a.id : id; };
      const plats = (c) => { const a = apps.find((x) => x.id === c.app), ps = platsApp(a), ks = lista(c.plataforma).filter((k) => ps.includes(k)); return M.badges(ks.length ? ks : ps) || '<span class="mu">—</span>'; };
      const filas = todos.map((c, i) => '<tr class="clic' + (i === sel ? " sel" : "") + '" data-i="' + i + '"><th scope="row"><button type="button" class="lnk" aria-pressed="' + (i === sel) + '">' + esc(c.id) + " · " + esc(c.titulo) + "</button></th><td>" + esc(nomApp(c.app)) + "</td><td>" + plats(c) + '</td><td>' + (c.falta ? '<span class="cut" title="' + esc(c.falta) + '">' + esc(c.falta) + "</span>" : '<span class="mu">—</span>') + "</td></tr>").join("");
      vista.innerHTML = '<div class="wrap"><h1>Casos</h1><div class="split"><div class="main">' +
        M.tarjeta('<div class="tw"><table><thead><tr><th scope="col">Caso</th><th scope="col">App</th><th scope="col">Plataforma</th><th scope="col">Pendiente</th></tr></thead><tbody id="filas">' + filas + "</tbody></table></div>") +
        "</div>" + M.tarjeta("", { tag: "aside", attrs: { id: "detalle" }, attrsContenido: { id: "detalleIn", "aria-live": "polite" } }) + "</div></div>";
      const detalle = () => {
        const c = todos[sel];
        $("#detalleIn").innerHTML = "<h3>" + esc(c.titulo) + '</h3><span class="mu">' + esc(nomApp(c.app)) + '</span><ol class="pasos">' + (c.steps || []).filter((s) => s.body).map((s) => "<li>" + esc(s.body) + "</li>").join("") + "</ol>" +
          (c.falta ? M.pendiente(c.falta) : "") + '<div class="acts">' + M.boton("Correr en la demo", { attrs: { id: "correr" } }) + "</div>";
      };
      detalle();
      $("#filas").addEventListener("click", (e) => {
        const tr = e.target.closest("tr[data-i]");
        if (!tr) return;
        sel = +tr.dataset.i;
        $$("#filas tr").forEach((r) => { const on = r === tr; r.classList.toggle("sel", on); $("button", r).setAttribute("aria-pressed", String(on)); });
        detalle();
      });
      $("#detalle").addEventListener("click", (e) => {
        if (!e.target.closest("#correr")) return;
        const c = todos[sel];
        if (c.app !== S.app) { S.app = c.app; ajustarApp(false); }
        S.caso = c.id;
        mostrar("demo");
      });
    });
  }

  /* ── Vista Roles ── */
  function pintarRoles() {
    const pub = M.insignia(M.ICON.globe + "Público · sin rol", null, { variante: "loud", clase: "nwt-badge--off nwt-badge--bordered pub" });
    let h = '<div class="wrap"><h1>Roles</h1>';
    if (roles.length) {
      const ids = [];
      roles.forEach((r) => (r.puede || []).forEach((c) => { if (!ids.includes(c)) ids.push(c); }));
      const et = (id) => (caps.find((c) => c.id === id) || {}).etiqueta || id;
      h += M.tarjeta('<div class="tw"><table><thead><tr><th scope="col">Capacidad</th>' + roles.map((r) => '<th scope="col">' + esc(r.etiqueta) + "</th>").join("") + "</tr></thead><tbody>" +
        (ids.length ? ids.map((id) => '<tr><th scope="row">' + esc(et(id)) + "</th>" + roles.map((r) => ((r.puede || []).includes(id) ? "<td><b>Sí</b></td>" : '<td class="mu">No</td>')).join("") + "</tr>").join("") : '<tr><td colspan="' + (roles.length + 1) + '" class="mu">Sin capacidades</td></tr>') +
        "</tbody></table></div><div>" + pub + "</div>", { tag: "section", cabeza: "<h2>Capacidades</h2>" });
    } else h += "<div>" + pub + "</div>";
    const filas = [];
    apps.forEach((a) => {
      const ps = platsApp(a);
      if (!ps.length) filas.push("<tr><th scope=\"row\">" + esc(a.nombre || a.id) + '</th><td class="mu">—</td><td class="mu">—</td><td class="mu">—</td></tr>');
      ps.forEach((k) => {
        const rs = rolesDe(a, k), dif = a[k].diferencias || {};
        const d = rs.filter((r) => dif[r.id]).map((r) => "<div><b>" + esc(r.etiqueta) + "</b> " + esc(dif[r.id]) + "</div>").join("");
        filas.push('<tr><th scope="row">' + esc(a.nombre || a.id) + "</th><td>" + M.badges([k]) + "</td><td>" + (rs.length ? esc(rs.map((r) => r.etiqueta).join(", ")) : '<span class="mu">—</span>') + "</td><td>" + (d || '<span class="mu">Hereda</span>') + "</td></tr>");
      });
    });
    h += M.tarjeta('<div class="tw"><table><thead><tr><th scope="col">App</th><th scope="col">Plataforma</th><th scope="col">Roles</th><th scope="col">Diferencias</th></tr></thead><tbody>' +
      (filas.join("") || '<tr><td colspan="4" class="mu">Sin apps</td></tr>') + "</tbody></table></div>", { tag: "section", cabeza: "<h2>Apps</h2>" }) + "</div>";
    vista.innerHTML = h;
  }

  /* ── Vista Cambios: proyecto.json → cambios, lo escribe npm run cambio ── */
  function pintarCambios() {
    const c = P.cambios || {}, pend = c.pendiente || [], vs = c.versiones || [];
    if (!pend.length && !vs.length) { vista.innerHTML = M.vacio("Sin cambios", "Se anotan con <code>npm run cambio</code>"); return; }
    const TIPO = { rompe: ["Rompe", "negative"], nuevo: ["Nuevo", "positive"], ajuste: ["Ajuste", "informative"], arreglo: ["Arreglo", "caution"] };
    const app = (id) => { const a = apps.find((x) => x.id === id); return a ? a.nombre || a.id : id; };
    const enl = (href, txt) => '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + txt + "</a>";
    const sitio = (r) => (/^https?:/.test(r) ? r : new URL(r, base).href);
    const fila = (x) => { const t = TIPO[x.tipo] || [x.tipo, "neutral"];
      const links = (x.ver ? [enl(sitio(x.ver), "Abrir en la demo ↗")] : []).concat(x.doc ? [enl(sitio(x.doc), ".md de contexto")] : [],
        c.repo && (x.commits || []).length ? ["Código: " + x.commits.map((h) => enl(c.repo + "/commit/" + h, esc(h))).join(" · ")] : []);
      return "<li>" + M.insignia(esc(t[0]), t[1]) + '<span class="cuerpo"><span>' + (x.id ? "<code>" + esc(x.id) + "</code> " : "") + esc(x.texto) + (x.app ? ' <span class="mu">· ' + esc(app(x.app)) + "</span>" : "") + "</span>" +
        (x.detalle ? '<span class="detalle mu">' + esc(x.detalle) + "</span>" : "") + (links.length ? '<span class="enlaces">' + links.join(" · ") + "</span>" : "") + "</span></li>"; };
    const lista = (xs) => '<ul class="cambios">' + xs.map(fila).join("") + "</ul>";
    let h = '<div class="wrap"><h1 class="titulo">Cambios' + (vs[0] ? M.insignia("v" + esc(vs[0].version), "neutral", { variante: "loud" }) : "") + "</h1>";
    if (pend.length) h += M.tarjeta(lista(pend), { tag: "section", cabeza: '<h2 class="titulo">Sin publicar<span class="mu fecha">' + esc(pend[pend.length - 1].fecha || "") + "</span></h2>" });
    vs.forEach((v, i) => { const d = (vs[i + 1] || {}).hasta, rg = c.repo && v.hasta ? (d ? c.repo + "/compare/" + d + "..." + v.hasta : c.repo + "/commits/" + v.hasta) : "";
      h += M.tarjeta(lista(v.cambios || []), { tag: "section", cabeza: '<h2 class="titulo">v' + esc(v.version) + '<span class="mu fecha">' + esc(v.fecha) + (rg ? " · " + enl(rg, "Ver en GitHub ↗") : "") + "</span></h2>" }); });
    vista.innerHTML = h + "</div>";
  }

  /* ── Vista Documentación ── */
  function pintarDocs() {
    const fs = (P.docs && P.docs.fases) || [];
    if (!fs.length) { vista.innerHTML = M.vacio("Sin documentación"); return; }
    vista.className = "vista docs";
    const f = fs.find((x) => x.id === S.f) || fs.find((x) => x.actual) || fs[0], ts = f.pestanas || [];
    const t = ts.find((x) => x.id === S.d) || ts[0];
    let dest = "";
    if (t) {
      try {
        const u = new URL(t.url, base), i = String(t.id).indexOf("#");
        if (!u.hash && i > -1) u.hash = String(t.id).slice(i);
        if (/^https?:$/.test(u.protocol)) dest = u.href;
      } catch (e) { /* sin url válida */ }
    }
    const num = (x, i) => M.insignia(String(i + 1).padStart(2, "0"), x === t ? "primary" : "neutral", { size: "small", variante: x === t ? "loud" : "quiet", clase: "num" });
    vista.innerHTML = '<div class="doc"><div class="fase">' +
      (fs.length > 1 ? M.selector("selFase", "Fase", fs.map((x) => [x.id, x.nombre || x.id]), f.id, "fase") : "<b>" + esc(f.nombre || f.id) + "</b>") +
      (f.titulo ? '<span class="mu">' + esc(f.titulo) + "</span>" : "") + "</div>" + M.divisor(true) + '<div class="dt">' +
      M.pestanas("Documentación", ts.map((x, i) => [x.id, x.etiqueta || x.id, num(x, i)]), t ? t.id : "", "d") + "</div>" +
      M.boton("Abrir la demo →", { variante: "quiet", attrs: { id: "irDemo" } }) + "</div>" +
      (dest ? '<iframe class="docframe" title="' + esc((t && t.etiqueta) || "Documentación") + '" src="' + esc(dest) + '"></iframe>' : M.vacio("Sin pestañas"));
    M.indicadores(vista);
    $("#selFase") && $("#selFase").addEventListener("change", (e) => { S.f = e.target.value; S.d = ""; conFoco(pintarDocs); sync(); });
    $(".dt", vista).addEventListener("click", (e) => { const b = e.target.closest("button[data-d]"); if (b) { S.d = b.dataset.d; conFoco(pintarDocs); sync(); } });
    $("#irDemo").addEventListener("click", () => mostrar("demo"));
  }

  /* ── Arranque ── */
  if (apps.length) { S.app = (apps.find((a) => a.id === Q.get("app")) || apps[0]).id; ajustarApp(true); }
  mostrar(VISTAS.some((x) => x[0] === Q.get("v")) ? Q.get("v") : "demo");
})();
