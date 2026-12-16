/* Vistas de un proyecto del marco (Demo, Casos, Roles, Documentación, Cambios).
   Todo sale de proyectos/<id>/proyecto.json; el estado vive en la URL (replaceState). */
(() => {
  "use strict";
  const M = window.Marco, esc = M.esc;
  const root = document.getElementById("root");
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [].slice.call((r || document).querySelectorAll(s));
  const Q = new URLSearchParams(location.search);
  /* Documentación primero y Demo después, junto a Configuraciones Demo (DC-092). */
  const VISTAS = [["docs", "Documentación"], ["demo", "Demo"]];
  /* Casos, Roles y Cambios viven como pestañas fijas de Documentación (DC-036, DC-037). */
  const DOC_FIJAS = [["casos", "Casos"], ["roles", "Roles"], ["cambios", "Cambios"]];
  const ANCHOS = [["375", "375"], ["768", "768"], ["1280", "1280"], ["1920", "Full HD"], ["fit", "Ajustar"], ["cmp", "Comparar"]];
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
  const S = { v: "demo", app: "", plat: "", w: "fit", rol: "", esc: "", pant: "", f: Q.get("f") || "", d: Q.get("d") || "", caso: "", dev: Q.get("dev") === "1", real: Q.get("real") === "1", modo: Q.get("modo") === "presentar" ? "presentar" : "", lentes: {} };
  if (["casos", "roles", "cambios"].includes(Q.get("v"))) { S.d = Q.get("v"); Q.set("v", "docs"); }
  const hashes = { web: "", mobile: "" };
  const rutaDe = (v) => (v ? String(v).replace(/^#?/, "#").slice(0, 500) : "");
  /* Dónde quedó cada app (ruta relativa al proyecto, con ? y #): F5 y recargar vuelven ahí. */
  const rutas = { web: "", mobile: "" };
  const olvidar = () => { hashes.web = hashes.mobile = rutas.web = rutas.mobile = ""; };
  const leerRuta = (k) => { const v = String(Q.get("ruta-" + k) || "").slice(0, 1000);
    if (v.charAt(0) === "#") hashes[k] = rutaDe(v); else rutas[k] = v; };
  const appActual = () => apps.find((a) => a.id === S.app) || null;
  const pantallasDe = (a) => (a && a.pantallas || []).filter((x) => !x.roles || x.roles.includes(S.rol));
  const pantallaActual = () => pantallasDe(appActual()).find((x) => x.id === S.pant) || null;
  const ver = () => ({ web: S.plat === "web" || S.plat === "ambos", mobile: S.plat === "mobile" || S.plat === "ambos" });

  function rolInicial(a) {
    const ps = platsApp(a), k = ps.includes(S.plat) ? S.plat : ps[0];
    const r = a.rolInicial || (k && a[k].rolInicial) || "", rs = rolesApp(a);
    // Sin «Público» implícito: si la app no declara un rol válido, entra con el primero.
    return rs.some((x) => x.id === r) ? r : (rs[0] ? rs[0].id : "");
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
    S.rol = ok(c) ? c : ini;
    const es = a.escenarios || [], e = url ? Q.get("esc") : "";
    const ini0 = es.some((x) => x.valor === a.escenarioInicial) ? a.escenarioInicial : (es[0] ? es[0].valor : "");
    S.esc = es.some((x) => x.valor === e) ? e : ini0; // ?esc= manda; luego escenarioInicial; luego el primero
    S.caso = url ? Q.get("caso") || "" : "";
    S.pant = url ? Q.get("pant") || "" : "";
    if (!pantallaActual()) S.pant = "";
    olvidar(); if (url) { leerRuta("web"); leerRuta("mobile"); }
    sim.grupos = []; sim.visto = false;
  }

  function sync() {
    const q = new URLSearchParams({ p: P.id }), a = appActual();
    if (S.v !== "demo") q.set("v", S.v);
    if (a) {
      q.set("app", a.id);
      if (platsApp(a).length > 1) q.set("plat", S.plat);
      if (ver().web && S.w !== "fit") q.set("w", S.w);
      if (ver().mobile && S.real) q.set("real", "1");
      if (S.rol || rolInicial(a)) q.set("rol", S.rol);
      if (S.esc) q.set("esc", S.esc);
      if (S.pant) q.set("pant", S.pant);
      if (S.caso) q.set("caso", S.caso);
      /* La ruta de cada app va en la URL: recargar el navegador vuelve a la misma pantalla. */
      if (S.v === "demo" && !S.caso) ["web", "mobile"].forEach((k) => { const v = rutas[k] || (hashes[k].length > 1 ? hashes[k] : ""); if (ver()[k] && v) q.set("ruta-" + k, v); });
    }
    if (S.f) q.set("f", S.f);
    if (S.d) q.set("d", S.d);
    if (S.dev) q.set("dev", "1");
    if (S.modo && S.v === "demo") q.set("modo", S.modo);
    try { history.replaceState(null, "", "?" + q); } catch (e) { /* sin historial */ }
  }

  /* Sin esto, tras repintar el teclado pierde el control que tenía. */
  function conFoco(fn) {
    const el = document.activeElement, id = el && el.dataset && el.dataset.foco;
    fn();
    if (id) { const n = root.querySelector('[data-foco="' + id.replace(/"/g, '\\"') + '"]'); if (n) n.focus(); }
  }

  /* ── Estructura ── */
  /* Volver a los proyectos con un botón de ícono en lugar de la miga «Proyectos ›» (DC-050, DC-051). */
  const IC_ATRAS = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
  const IC_PRESENTAR = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  const IC_SALIR = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
  const atras = '<span class="nwt-icon-button atras" nwt-variant="mute"><a class="nwt-icon-button__content" href="../index.html?todos" aria-label="Volver a proyectos" title="Volver a proyectos">' + IC_ATRAS + "</a></span>";
  const crumb = () => '<span class="crumb">' + M.migas([[P.nombre]]) + '<span class="crumb-plat" id="platHdr"></span></span>';
  root.innerHTML = M.header("../", crumb(), M.pestanas("Vistas", VISTAS, "", "v"), { antes: atras, compacta: true,
    acciones: "" }) +
    '<div class="nwt-subheader tool" id="tool" role="toolbar" aria-label="Demo" hidden></div><main class="vista" id="vista"></main>' +
    '<aside class="pnl" id="pnl" aria-label="Configuraciones"></aside>';
  const tool = $("#tool"), vista = $("#vista"), pnl = $("#pnl"), navVistas = $(".top .nwt-tabs");
  document.title = P.nombre + " · " + M.DEMO.nombre;

  /* Configuraciones solo se muestra donde hay algo que configurar. */
  function cfgDisponible() { const b = $("#cfg"); if (b) b.hidden = !(S.v === "demo" ? appActual() : $("iframe.docframe", vista)); }
  function mostrar(v) {
    abrir(false);
    if (R) { R.state.token++; R = null; }
    S.v = v;
    if (v !== "demo") presentar(false, true);
    M.activarPestana(navVistas, v, "v");
    M.indicadores(navVistas);
    tool.hidden = v !== "demo";
    platHdr();
    vista.className = "vista" + (v === "demo" ? " demo" : "");
    vista.innerHTML = "";
    ({ demo: pintarDemo, docs: pintarDocs })[v]();
    cfgDisponible();
    sync();
  }
  /* Configuraciones es una opción más de la navegación; abre el panel en vez de cambiar de vista (DC-066). */
  $(".nwt-tabs__indicator", navVistas).insertAdjacentHTML("beforebegin", '<button type="button" class="nwt-tabs__tab nwt-tabs__tab--auto tab-cfg" id="cfg" aria-expanded="false" aria-controls="pnl">' +
    '<span class="nwt-tabs__label">' + M.ICON.sliders + '<span class="nwt-tabs__label-text">Configuraciones Demo</span></span></button>');
  $("#cfg").addEventListener("click", () => abrir(!pnl.classList.contains("open")));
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
    const r = o.rel == null && rutas[k] ? rutas[k] : "";
    try { u = new URL(o.rel != null ? o.rel : r || c.inicio, base); } catch (e) { return "about:blank"; }
    if (r && u.origin !== base.origin) { rutas[k] = ""; return urlSup(k, o); }
    if (!/^https?:$/.test(u.protocol)) return "about:blank";
    const rp = c.rolParam || "rol", ep = c.escenarioParam || a.escenarioParam || "hoy";
    if (S.rol && rolesDe(a, k).some((r) => r.id === S.rol)) u.searchParams.set(rp, S.rol); else u.searchParams.delete(rp);
    if (S.esc) u.searchParams.set(ep, S.esc);
    const pa = o.rel == null && !r ? pantallaActual() : null;
    if (pa) Object.keys(pa.query || {}).forEach((x) => u.searchParams.set(x, pa.query[x]));
    if (o.rel == null && S.qx) Object.keys(S.qx).forEach((x) => u.searchParams.set(x, S.qx[x]));
    /* Con el marco, la app oculta su panel propio; «Abrir en pestaña nueva» la deja como viene. */
    if (!o.solo) u.searchParams.set(c.marcoParam || "marco", "1");
    if (!o.sinHash && !r && (hashes[k] || (pa && pa.hash))) u.hash = hashes[k] || pa.hash;
    return u.href;
  }
  const frames = () => $$(".stage iframe, iframe.docframe", vista);
  const claveDe = (fr) => fr.closest("[data-surf]").dataset.surf;
  const primera = () => (ver().web ? "web" : ver().mobile ? "mobile" : "");
  /* «Abrir en pestaña nueva» abre este mismo marco en Full page view (DC-331), con la ruta, el rol y el escenario de ahora. */
  const actualizarSolo = () => { const l = $("#solo"); if (!l || !primera()) return; const u = new URL(location.href); u.searchParams.set("modo", "presentar"); l.href = u.href; };

  /* Recarga cada app donde está; con «nueva», va a su URL del marco y fuerza la recarga aunque solo cambie el #. */
  function recargarAqui(nueva) {
    frames().forEach((fr) => {
      const u = nueva ? urlSup(claveDe(fr)) : "";
      try {
        const w = fr.contentWindow;
        if (!nueva) return w.location.reload();
        if (w.location.href.split("#")[0] === u.split("#")[0] && u.indexOf("#") > -1) { w.location.replace(u); return w.location.reload(); }
      } catch (e) { /* otro origen */ }
      fr.src = u || urlSup(claveDe(fr));
    });
    actualizarSolo();
  }
  function recargar() {
    frames().forEach((fr) => {
      const u = urlSup(claveDe(fr));
      if (fr.src === u && u.indexOf("#") > -1) { try { fr.contentWindow.location.reload(); return; } catch (e) { /* otro origen */ } }
      fr.src = u;
    });
    actualizarSolo();
  }

  /* Un ancho fijo que no cabe (p. ej. Full HD) se escala para entrar entero en el escenario (DC-072). */
  function escalar() {
    const st = $("#stage"), w = st && $('[data-surf="web"]:not([data-sec])', st);
    if (!w) return;
    const fijo = !(S.w === "fit" || S.w === "cmp"), disp = st.clientWidth - 32, z = fijo && +S.w > disp ? disp / +S.w : 1;
    w.style.zoom = z === 1 ? "" : String(z);
    w.style.height = z === 1 ? "" : Math.round((st.clientHeight - 32) / z) + "px";
    w.title = z === 1 ? "" : "Escalado al " + Math.round(z * 100) + " %";
  }
  addEventListener("resize", escalar);
  /* DC-205: el teléfono se achica con la ventana, pero la app se maqueta a 375 × 812 y se escala (zoom); nunca al revés. */
  const TEL_W = 375;
  const escalarTel = (vp) => { const fr = vp.querySelector("iframe"), z = vp.clientWidth / TEL_W; if (!fr || !z) return;
    fr.style.width = TEL_W + "px"; fr.style.height = vp.clientHeight / z + "px"; fr.style.zoom = String(z); };
  const telRO = window.ResizeObserver ? new ResizeObserver((es) => es.forEach((e) => escalarTel(e.target))) : null;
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
      if (v.mobile) h += '<div class="phone"><div class="surf" data-surf="mobile">' + cap("Móvil", "mobile") + M.TEL.sup + '<div class="tel-vp">' + ifr("mobile") + "</div>" + M.TEL.inf + "</div></div>";
      st.innerHTML = h || M.vacio("Sin pantallas");
      $$(".phone .tel-vp", st).forEach((vp) => { escalarTel(vp); if (telRO) telRO.observe(vp); });
      frames().forEach((fr) => fr.addEventListener("load", () => {
        try { fr.contentDocument.addEventListener("keydown", atajo); } catch (e) { /* otro origen */ }
        if (S.dev && R && target() && target().frame === fr) R.arm();
      }));
    }
    st.classList.toggle("stage--real", S.real && v.mobile);
    const w = $('[data-surf="web"]:not([data-sec])', st);
    if (w) { const fit = S.w === "fit" || S.w === "cmp"; w.classList.toggle("fill", fit); w.style.width = fit ? "" : S.w + "px"; escalar(); }
    actualizarSolo();
  }

  /* ── Barra de la demo ── */
  const seg = (lbl, opts, cur, k) => M.segmento(lbl, opts.map((o) => [o[0], esc(o[1])]), cur, (o) => ({ "data-k": k, "data-v": o[0], "data-foco": k + ":" + o[0] }));

  function barra() {
    const a = appActual(), ps = platsApp(a);
    let h = "";
    if (ps.length > 1) h += seg("Plataforma", [["web", "Web"], ["mobile", "Móvil"], ["ambos", "Ambos"]], S.plat, "plat");
    // «Comparar» deja de ser un ancho: es un botón junto a Presentar (DC-079).
    if (ver().web) h += seg("Ancho", ANCHOS.filter((x) => x[0] !== "cmp"), S.w === "cmp" ? "" : S.w, "w");
    const IC_CMP = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="13" height="12" rx="1.5"/><rect x="17" y="8" width="5" height="11" rx="1"/><path d="M6 21h5"/></svg>';
    const cmpOn = S.w === "cmp", cmpOk = ver().web && S.plat !== "ambos";
    /* Enlaces de texto con ícono, no botones, para tenerlos juntos (DC-094); «Full page view» (DC-095). */
    const IC_REAL = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/></svg>';
    const IC_AJUSTAR = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
    // En tamaño real el mismo botón ofrece volver a ajustar el teléfono a la ventana.
    const real = !ver().mobile ? "" : S.real
      ? '<button type="button" class="acc-l" id="real" title="Ajustar el teléfono al alto de la ventana">' + IC_AJUSTAR + "Ajustar</button>"
      : '<button type="button" class="acc-l" id="real" title="Ver el teléfono a 1:1, 375 × 812 px, para juzgar tamaños de letra">' + IC_REAL + "Tamaño real</button>";
    const acc = real + (cmpOk ? '<button type="button" class="acc-l" id="comparar" aria-pressed="' + cmpOn + '" title="Ver escritorio y 375 px lado a lado">' + IC_CMP + "Comparar</button>" : "") +
      '<button type="button" class="acc-l" id="presentar" title="Llenar la ventana con la app (Esc tres veces para volver)">' + IC_PRESENTAR + "Full page view</button>";
    /* Plegador a la izquierda; plegada, solo asoma una franja con un botón de 16 px para volver a abrirla (DC-059). */
    const ICP = (d) => '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
    const plegar = M.botonIcono(ICP("M6 15l6-6 6 6"), "Ocultar la barra de la demo", { attrs: { id: "plegar", title: "Ocultar la barra de la demo" } });
    return '<button type="button" class="tool-abrir" id="desplegar" aria-label="Mostrar la barra de la demo" title="Mostrar la barra de la demo">' + ICP("M6 9l6 6 6-6") + "</button>" +
      '<div class="nwt-subheader__content"><div class="nwt-subheader__body">' + plegar + h + "</div>" + '<div class="nwt-subheader__actions">' + acc + "</div></div>";
  }
  /* Con qué rol se está viendo la demo: en la cabecera, a la derecha de la plataforma (DC-068, DC-080). */
  /* DC-187: un chevrón junto al rol abre un menú para cambiarlo sin ir al panel. */
  const viendo = () => {
    const r = roles.find((x) => x.id === S.rol);
    if (!r) return "";
    const ops = opcionesRol(), cur = S.app + "|" + S.rol;
    const menu = ops.length > 1 ? '<button type="button" class="viendo-chev" id="viendoBtn" aria-haspopup="menu" aria-expanded="false" aria-label="Cambiar de rol">' + M.ICON.chev + "</button>" +
      '<div class="nwt-button-dropdown__menu viendo-menu" id="viendoMenu" role="menu" hidden>' +
      ops.map((o) => '<button type="button" class="nwt-button-dropdown__option" role="menuitemradio" aria-checked="' + (o.v === cur) + '" data-viendo="' + esc(o.v) + '">' + esc(o.t) + "</button>").join("") + "</div>" : "";
    return '<span class="viendo"><span aria-live="polite">Viendo como <b>' + esc(r.etiqueta) + "</b></span>" + menu + "</span>";
  };
  const viendoAbrir = (on) => {
    const b = document.getElementById("viendoBtn"), m = document.getElementById("viendoMenu");
    if (!b || !m) return;
    m.hidden = !on; b.setAttribute("aria-expanded", String(on));
    if (on) (m.querySelector('[aria-checked="true"]') || m.querySelector("button")).focus();
  };
  document.addEventListener("click", (e) => {
    if (e.target.closest("#viendoBtn")) return viendoAbrir(document.getElementById("viendoMenu").hidden);
    const op = e.target.closest("[data-viendo]");
    if (op) { viendoAbrir(false); return elegirRol(op.dataset.viendo); }
    if (!e.target.closest("#viendoMenu")) viendoAbrir(false);
  });
  document.addEventListener("keydown", (e) => {
    const m = document.getElementById("viendoMenu");
    if (!m || m.hidden || !m.contains(document.activeElement)) return;
    const ops = Array.from(m.querySelectorAll("button")), i = ops.indexOf(document.activeElement);
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); viendoAbrir(false); document.getElementById("viendoBtn").focus(); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); ops[(i + (e.key === "ArrowDown" ? 1 : -1) + ops.length) % ops.length].focus(); }
  });
  const pintarBarra = () => { conFoco(() => { tool.innerHTML = barra(); }); M.indicadores(tool); actualizarSolo(); platHdr(); };
  const platHdr = () => { const el = $("#platHdr"), a = appActual(); if (el) el.innerHTML = S.v === "demo" ? (a ? M.badges(platsApp(a)) + viendo() : "") : M.badges(M.plataformas(P)); };

  tool.addEventListener("click", (e) => {
    if (e.target.closest("#plegar")) { tool.classList.add("plegada"); $("#desplegar").focus(); return; }
    if (e.target.closest("#desplegar")) { tool.classList.remove("plegada"); $("#plegar").focus(); return; }
    if (e.target.closest("#presentar")) return presentar(true);
    if (e.target.closest("#solo")) { actualizarSolo(); return; }
    if (e.target.closest("#real")) { S.real = !S.real; pintarBarra(); escena(); sync(); return; }
    if (e.target.closest("#comparar")) { S.w = S.w === "cmp" ? "fit" : "cmp"; pintarBarra(); escena(); sync(); return; }
    const b = e.target.closest("button[data-k]");
    if (b) {
      const k = b.dataset.k, v = b.dataset.v;
      if (k === "plat") { S.plat = v; if (v === "ambos" && S.w === "cmp") S.w = "fit"; pintarBarra(); escena(); }
      if (k === "w") { S.w = v; pintarBarra(); escena(); }
      if (k === "rol") { S.rol = v; if (!pantallaActual()) S.pant = ""; reiniciarCaso(); pintarBarra(); repintar("perfil", "tabs", "pant", "hist"); recargar(); }
      sync();
    }
  });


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
  /* Un solo panel: lo del marco más lo que traía el panel propio de la demo (DC-055). */
  /* Variante B: contexto fijo arriba y el resto en pestañas Simular · Historias · Pantallas. */
  /* Orden fijo en todos los roles: estado de la fase (Ventana) → perfil (Ver como) → escenario → mapa. */
  const SECC = ["perfil", "tabs", "sim", "vercomo", "esc", "mapa", "pant", "hist"];
  const TAB_DE = { sim: "sim", esc: "sim", mapa: "sim", pant: "pant", hist: "hist" };
  const grupo = (id, titulo, cuerpo) => '<section class="g" id="p-' + id + '" aria-label="' + esc(titulo) + '"><span class="lbl">' + esc(titulo) + "</span>" + cuerpo + "</section>";

  const ic = (d) => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";
  const IC_INICIO = ic('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>');
  const IC_RESET = ic('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>');
  const IC_MAPA = ic('<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="15" y="15" width="6" height="6" rx="1.5"/><path d="M6 9v6a3 3 0 0 0 3 3h6"/>');
  const IC_COMPACTAR = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h8M6 7l5 5-5 5M22 12h-8M18 7l-5 5 5 5"/></svg>';
  const IC_EMPUJAR = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12H8M13 6l-6 6 6 6M3 4v16"/></svg>';
  const modoBtn = () => { const cp = document.body.classList.contains("pnl-compacto"), t = cp ? "Empujar la demo en vez de angostarla" : "Angostar la demo en vez de empujarla";
    return M.botonIcono(cp ? IC_EMPUJAR : IC_COMPACTAR, t, { attrs: { id: "modoPnl", title: t, "aria-pressed": String(cp) } }); };
  function pintarPanel() {
    const a = appActual();
    /* Encabezado compacto con botones de ícono, como el panel de metodólogos (DC-044). */
    if (!S.tab) S.tab = "sim";
    const caja = (ss) => ss.map((s) => '<div data-secc="' + s + '"></div>').join("");
    pnl.innerHTML = '<div class="ctx"><div class="h"><span class="ttl">Configuraciones<span class="ttl-2">Demo</span></span><div class="acts">' +
      M.botonIcono(IC_INICIO, "Ir al inicio de la app", { attrs: { id: "inicio", title: "Ir al inicio de la app" } }) +
      M.botonIcono(IC_RESET, "Recargar la app donde está", { attrs: { id: "reset", title: "Recargar la app donde está (Mayús + clic: borra también los datos guardados)" } }) + modoBtn() +
      M.botonIcono(M.ICON.x, "Cerrar", { attrs: { id: "cerrar", title: "Cerrar" } }) + '</div></div><span class="ok-reset mu" id="okReset" role="status" aria-live="polite"></span>' +
      caja(["perfil", "vercomo"]) + "</div>" + caja(["tabs"]) +
      ["sim", "hist", "pant"].map((t) => '<div class="tabp" role="tabpanel" id="tp-' + t + '" aria-labelledby="tb-' + t + '"' + (S.tab === t ? "" : " hidden") + ">" +
        caja(SECC.filter((s) => TAB_DE[s] === t)) + "</div>").join("") +
      '<p class="pie"><a class="nwt-textlink" id="solo" href="about:blank" target="_blank" rel="noopener">Abrir en pestaña nueva ↗</a></p>';
    SECC.forEach(pintarSecc);
    actualizarSolo();
    cargarCasos(a).then((cs) => { if (S.v === "demo" && appActual() === a) iniciarCasos(cs); });
  }
  /* En Documentación el panel solo muestra los controles que publica la página abierta (DC-046). */
  function pintarPanelDoc() {
    pnl.innerHTML = '<div class="ctx"><div class="h"><span class="ttl">Configuraciones<span class="ttl-2">Demo</span></span><div class="acts">' + modoBtn() + M.botonIcono(M.ICON.x, "Cerrar", { attrs: { id: "cerrar", title: "Cerrar" } }) + "</div></div></div>" +
      '<div class="tabp"><div data-secc="sim"></div></div>';
    repintar("sim");
  }
  /* Cada sección se repinta sola: así el runner de casos no se pierde al cambiar de rol o escenario. */
  function pintarSecc(s) {
    const el = $('[data-secc="' + s + '"]', pnl);
    if (!el) return;
    const h = ({ perfil: seccPerfil, tabs: seccTabs, vercomo: seccVerComo, sim: seccSim, mapa: seccMapa, pant: seccPant, hist: seccHist, esc: seccEsc })[s]();
    conFoco(() => { el.innerHTML = h || ""; });
    M.indicadores(el);
  }
  const repintar = (...ss) => ss.forEach(pintarSecc);

  /* Selector de rol propio (no nativo), con la anatomía de NwtDropdown: avatar genérico, rol y quién lo ocupa (DC-048). */
  const IC_PERSONA = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4 20.5c0-4.4 3.6-7 8-7s8 2.6 8 7z"/></svg>';
  function opcionesRol() {
    const ops = [];
    apps.forEach((a) => { const rs = rolesApp(a); rs.forEach((r) => ops.push({ v: a.id + "|" + r.id, t: r.etiqueta + (rs.length > 1 && apps.length > 1 ? " · " + (a.nombre || a.id) : ""), s: r.quien || r.desc || "" })); });
    return ops;
  }
  const filaRol = (o) => '<span class="nwt-avatar rol-av" nwt-size="small"><span class="nwt-avatar__content">' + IC_PERSONA + '</span></span><span class="rol-tx"><b>' + esc(o.t) + "</b>" + (o.s ? "<small>" + esc(o.s) + "</small>" : "") + "</span>";
  function seccPerfil() {
    const ops = opcionesRol(), cur = ops.find((o) => o.v === S.app + "|" + S.rol) || ops[0];
    if (!ops.length) return "";
    const curTx = cur;
    // Con un solo rol no hay nada que elegir: etiqueta fija, sin chevron ni menú (DC-259).
    if (ops.length === 1) return sinTitulo("perfil", '<div class="rol-fijo" id="rolFijo" role="group" aria-label="Rol">' + filaRol(curTx) + "</div>");
    return sinTitulo("perfil", '<div class="nwt-dropdown rol-dd" nwt-size="large"><div class="nwt-input-box"><div class="nwt-input-box__content"><div class="nwt-input-box__control">' +
      '<button type="button" class="nwt-dropdown__content rol-btn" id="rolBtn" aria-haspopup="listbox" aria-expanded="false" aria-controls="rolLista" aria-label="Rol: ' + esc(curTx.t) + '" data-foco="rol">' + filaRol(curTx) +
      '<span class="rol-chev" aria-hidden="true">' + M.ICON.chev + "</span></button></div></div></div>" +
      '<div class="nwt-dropdown__list nwt-dropdown__list--bottom" id="rolLista" hidden><ul class="nwt-dropdown__options" role="listbox" aria-label="Rol">' +
      ops.map((o) => '<li class="nwt-dropdown__option rol-op" role="option" tabindex="-1" data-rolv="' + esc(o.v) + '" aria-selected="' + (o === cur) + '">' + filaRol(o) + "</li>").join("") + "</ul></div></div>");
  }
  function listaRol(on) {
    const l = $("#rolLista", pnl), b = $("#rolBtn", pnl);
    if (!l || !b) return;
    l.hidden = !on; b.setAttribute("aria-expanded", String(on));
    b.classList.toggle("abierto", on);
    if (on) ($('[aria-selected="true"]', l) || $("li", l)).focus();
  }
  const hayHist = () => !!(P.docs && P.docs.historias);
  const sinTitulo = (id, cuerpo) => '<section class="g" id="p-' + id + '">' + cuerpo + "</section>";
  const histRol = () => ((hist && hist.historias) || []).filter((h) => !S.rol || !h.rol || h.rol === S.rol);

  function seccTabs() {
    const np = pantallasDe(appActual()).length, nh = hayHist() ? (hist && !hist.cargando && !hist.error ? histRol().length : "") : null;
    const ts = [["sim", "Simular", null], nh !== null && ["hist", "Historias", nh], np && ["pant", "Vistas", np]].filter(Boolean);
    if (!ts.some((t) => t[0] === S.tab)) S.tab = "sim";
    return '<div class="ptabs" role="tablist" aria-label="Contenido del panel">' + ts.map((t) => '<button type="button" role="tab" id="tb-' + t[0] + '" aria-controls="tp-' + t[0] + '" aria-selected="' + (S.tab === t[0]) + '" tabindex="' + (S.tab === t[0] ? 0 : -1) + '" data-tab="' + t[0] + '" data-foco="tab:' + t[0] + '">' + t[1] +
      (t[2] !== null && t[2] !== "" ? '<span class="cnt">' + t[2] + "</span>" : "") + "</button>").join("") + "</div>";
  }
  function elegirTab(t) {
    S.tab = t;
    ["sim", "hist", "pant"].forEach((x) => { const p = $("#tp-" + x, pnl); if (p) p.hidden = x !== t; });
    repintar("tabs");
  }
  function seccPant() {
    const ps = pantallasDe(appActual());
    if (!ps.length) return "";
    return sinTitulo("pant", '<ul class="lista">' + ps.map((x, i) => '<li><button type="button" class="item" data-pant="' + esc(x.id) + '" aria-pressed="' + (x.id === S.pant) + '"><span class="n" aria-hidden="true">' + (i + 1) + "</span>" +
      (x.codigo ? M.insignia(esc(x.codigo), x.id === S.pant ? "primary" : "neutral", { variante: "loud", clase: "num" }) : "") + "<span>" + esc(x.titulo) + "</span></button></li>").join("") + "</ul>");
  }
  /* Los casos se reproducen desde su historia: mismo id, o la historia en «hu» del caso (una sola forma de animar). */
  const casosDeHU = (h) => casosApp.filter((c) => c.id === h.id || (c.hu || []).includes(h.id));
  function bloqueCaso(c) {
    const on = R && R.state.caso && R.state.caso.id === c.id;
    const paso = (st) => esc(st.body || (st.t === "goto" ? "Abre la pantalla." : "Resalta un elemento."));
    return '<div class="hu-caso" data-caso-b="' + esc(c.id) + '"><div class="hu-play">' +
      M.boton("▶ Reproducir", { attrs: { "data-play": c.id, "nwt-size": "small" } }) +
      M.boton("Paso a paso ▸", { variante: "quiet", attrs: { "data-paso": c.id, "nwt-size": "small" } }) +
      '<span class="cnt">' + (on ? R.state.i : 0) + " / " + c.steps.length + "</span></div>" +
      '<ol class="hu-pasos">' + c.steps.map((st, k) => '<li data-k="' + k + '">' + paso(st) + "</li>").join("") + "</ol>" +
      (on ? '<div class="say hu-say" id="say" role="status" aria-live="polite"></div>' : "") + "</div>";
  }
  function seccHist() {
    if (!hayHist()) return "";
    if (!hist || hist.cargando) { cargarHist(); return sinTitulo("hist", '<p class="mu">Cargando…</p>'); }
    if (hist.error) return sinTitulo("hist", '<p class="mu">No se pudieron cargar.</p>');
    const hs = histRol();
    if (!hs.length) return sinTitulo("hist", '<p class="mu">Sin historias para este rol.</p>');
    const gs = hist.grupos || [], tit = (id) => (gs.find((g) => g.id === id) || {}).titulo || "", usados = new Set();
    const tarjeta = (id, titulo, cs) => '<li><details class="hu"' + (S.huAb === id || cs.some((c) => R && R.state.caso && R.state.caso.id === c.id) ? " open" : "") + ' data-hu-ab="' + esc(id) + '"><summary>' + M.insignia(esc(id), "primary", { variante: "quiet", clase: "num" }) +
      '<span class="hu-t"><b>' + esc(titulo) + "</b>" + (cs.length ? "" : '<small class="mu">Sin recorrido todavía</small>') + "</span></summary>" + cs.map(bloqueCaso).join("") + "</details></li>";
    let prev = null, h = "";
    hs.forEach((x) => {
      if (x.grupo !== prev && tit(x.grupo)) h += '<li class="sub mu">' + esc(tit(x.grupo)) + "</li>";
      prev = x.grupo;
      const cs = casosDeHU(x); cs.forEach((c) => usados.add(c.id));
      h += tarjeta(x.id, x.titulo, cs);
    });
    const sueltos = casosApp.filter((c) => !usados.has(c.id));
    if (sueltos.length) h += '<li class="sub mu">Otros recorridos</li>' + sueltos.map((c) => tarjeta(c.id, c.titulo, [c])).join("");
    const dev = S.dev ? '<div class="dev" aria-label="Modo dev"><b>Modo dev</b>' + M.boton("Elegir elemento", { variante: "quiet", attrs: { id: "pick", "aria-pressed": "false" } }) +
      '<textarea id="lineas" rows="4" aria-label="Líneas capturadas"></textarea>' + M.boton("Recargar app", { variante: "quiet", attrs: { id: "recarga" } }) + "</div>" : "";
    return sinTitulo("hist", '<ul class="lista hu-lista">' + h + "</ul>" + dev);
  }
  function cargarHist() {
    if (hist) return;
    hist = { cargando: true, historias: [] };
    fetch(new URL(P.docs.historias, base)).then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j) => { hist = j; }).catch(() => { hist = { error: true }; }).then(() => repintar("hist", "tabs"));
  }
  const segSim = (g) => M.segmento(g.etiqueta || g.id, (g.opciones || []).map((o) => [o.valor, esc(o.etiqueta)]), g.valor, (o) => ({ "data-sim": g.id, "data-val": o[0], "data-foco": "sim:" + g.id + ":" + o[0] }));
  /* «Ver como» es el perfil dentro del rol (p. ej. Gestor o Auxiliar del delegado). */
  /* «Ver como» va pegado al rol y con su mismo selector, para leerse como parte de él (DC-098). */
  const IC_VC = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const filaVc = (t, s) => '<span class="nwt-avatar rol-av" nwt-size="small"><span class="nwt-avatar__content">' + IC_VC + '</span></span><span class="rol-tx"><b>' + esc(t) + "</b>" + (s ? "<small>" + esc(s) + "</small>" : "") + "</span>";
  function seccVerComo() {
    const g = sim.grupos.find((x) => x.id === "perfil");
    if (!g) return "";
    const os = g.opciones || [], cur = os.find((o) => o.valor === g.valor) || os[0];
    return sinTitulo("vercomo", '<div class="nwt-dropdown rol-dd vc-dd" nwt-size="large"><div class="nwt-input-box"><div class="nwt-input-box__content"><div class="nwt-input-box__control">' +
      '<button type="button" class="nwt-dropdown__content rol-btn" id="vcBtn" aria-haspopup="listbox" aria-expanded="false" aria-controls="vcLista" aria-label="Ver como: ' + esc(cur ? cur.etiqueta : "") + '" data-foco="vc">' + filaVc(cur ? cur.etiqueta : "", "Ver como") +
      '<span class="rol-chev" aria-hidden="true">' + M.ICON.chev + "</span></button></div></div></div>" +
      '<div class="nwt-dropdown__list nwt-dropdown__list--bottom" id="vcLista" hidden><ul class="nwt-dropdown__options" role="listbox" aria-label="Ver como">' +
      os.map((o) => '<li class="nwt-dropdown__option rol-op" role="option" tabindex="-1" data-vcv="' + esc(o.valor) + '" aria-selected="' + (o === cur) + '">' + filaVc(o.etiqueta, "") + "</li>").join("") + "</ul></div></div>");
  }
  function listaVc(on) {
    const l = $("#vcLista", pnl), b = $("#vcBtn", pnl);
    if (!l || !b) return;
    l.hidden = !on; b.setAttribute("aria-expanded", String(on)); b.classList.toggle("abierto", on);
    if (on) ($('[aria-selected="true"]', l) || $("li", l)).focus();
  }
  function elegirVc(v) {
    const g = sim.grupos.find((x) => x.id === "perfil"); if (g) g.valor = v;
    aFrames({ type: "demo-sim-set", id: "perfil", valor: v }); repintar("vercomo"); $("#vcBtn") && $("#vcBtn").focus();
  }
  /* El botón «Mapa de flujos del rol» ya no sale en el panel (DC-333 de Juegos Nacionales); el mapa sigue en Documentación › Flujos. */
  function seccMapa() { return ""; }
  /* Opciones con detalle van como tarjetas; sin detalle, segmento; más de tres, lista. */
  const bloque = (id, titulo, cuerpo) => '<section class="b" id="p-' + id + '" aria-label="' + esc(titulo) + '"><h3>' + esc(titulo) + "</h3>" + cuerpo + "</section>";
  function opcionesSim(g) {
    const os = g.opciones || [], at = (o) => 'data-sim="' + esc(g.id) + '" data-val="' + esc(o.valor) + '" data-foco="sim:' + esc(g.id) + ":" + esc(o.valor) + '" aria-pressed="' + (o.valor === g.valor) + '"';
    if (os.some((o) => o.detalle)) return '<div class="opts">' + os.map((o) => '<button type="button" class="opt" ' + at(o) + '><span class="dot" aria-hidden="true"></span><span class="ot"><b>' + esc(o.etiqueta) + "</b>" + (o.detalle ? "<small>" + esc(o.detalle) + "</small>" : "") + "</span></button>").join("") + "</div>";
    if (os.length > 3) return '<ul class="lista">' + os.map((o) => '<li><button type="button" class="item" ' + at(o) + "><span>" + esc(o.etiqueta) + "</span></button></li>").join("") + "</ul>";
    return segSim(g);
  }
  function seccSim() {
    const doc = S.v === "docs", gs = sim.grupos.filter((g) => g.id !== "perfil");
    const vacio = '<p class="mu">' + (doc ? "Esta página no tiene opciones." : "Esta pantalla no tiene estados para simular.") + "</p>";
    if (!sim.visto || !gs.length) return doc || sim.visto ? sinTitulo("sim", vacio) : "";
    const cuerpo = gs.map((g) => bloque("sim-" + g.id, g.etiqueta || g.id, g.accion ?
      M.boton(esc((g.opciones[0] || {}).etiqueta || g.id), { variante: "quiet", attrs: { "data-sim": g.id, "data-val": (g.opciones[0] || {}).valor || "", "data-foco": "sim:" + g.id } }) : opcionesSim(g))).join("");
    return sinTitulo("sim", cuerpo);
  }
  function seccEsc() {
    const es = appActual().escenarios || [];
    if (!es.length) return "";
    if (es.length > 3) {
      // Radiogroup con tabindex rotativo (solo el elegido entra con Tab; las flechas mueven, ver abajo).
      const on = (x) => String(S.esc) === String(x.valor), cur = Math.max(0, es.findIndex(on));
      return bloque("esc", "Escenario", '<div class="opts" role="radiogroup" aria-label="Escenario">' + es.map((x, i) => '<button type="button" class="opt opt--fila" role="radio" aria-checked="' + on(x) + '" tabindex="' + (i === cur ? 0 : -1) + '" data-esc="' + esc(x.valor) + '" data-foco="esc:' + esc(x.valor) + '"><span class="dot" aria-hidden="true"></span>' + (M.ICON[x.icono] ? '<span class="ico">' + M.ICON[x.icono] + "</span>" : "") + '<span class="ot"><b>' + esc(x.etiqueta) + "</b></span></button>").join("") + "</div>");
    }
    return bloque("esc", "Escenario", M.segmento("Escenario", es.map((x) => [x.valor, esc(x.etiqueta)]), S.esc, (o) => ({ "data-esc": o[0], "data-foco": "esc:" + o[0] })));
  }

  const aFrames = (msg) => frames().forEach((fr) => { try { fr.contentWindow.postMessage(msg, "*"); } catch (e) { /* otro origen */ } });
  /* Sin «almacen» declarado se borra todo lo del iframe, menos lo que el marco guarda. */
  function restablecer(fr) {
    const w = fr.contentWindow, pre = appActual().almacen;
    if (w.DEMO && typeof w.DEMO.restablecer === "function") return w.DEMO.restablecer();
    [w.localStorage, w.sessionStorage].forEach((st) => { for (let i = st.length - 1; i >= 0; i--) { const k = st.key(i); if (pre ? k.indexOf(pre) === 0 : k.indexOf("marco") !== 0) st.removeItem(k); } });
  }
  function irPantalla(ap, id) {
    S.qx = null;
    if (ap !== S.app) { S.app = ap; ajustarApp(false); S.pant = id; pintarDemo(); abrir(true); sync(); return; }
    S.pant = S.pant === id ? "" : id;
    olvidar();
    reiniciarCaso(); repintar("pant"); recargar(); sync();
  }

  function elegirRol(v) {
    S.qx = null;
    const [ap, r] = v.split("|");
    // Al cambiar de rol se conserva la vista (fase) en la que se estaba (DC-097).
    if (ap !== S.app) { const h = { web: hashes.web, mobile: hashes.mobile }; S.app = ap; ajustarApp(false); hashes.web = h.web; hashes.mobile = h.mobile; S.rol = r; if (R) { R.state.token++; R = null; } pintarDemo(); sync(); $("#rolBtn") && $("#rolBtn").focus(); return; }
    S.rol = r; if (!pantallaActual()) S.pant = ""; reiniciarCaso(); pintarBarra(); repintar("perfil", "tabs", "pant", "hist"); recargar(); sync();
    $("#rolBtn") && $("#rolBtn").focus();
  }
  /* Teclado del selector de rol: flechas recorren, Enter elige, Esc cierra solo la lista. */
  pnl.addEventListener("keydown", (e) => {
    const rl = $("#rolLista", pnl), vl = $("#vcLista", pnl), l = rl && !rl.hidden ? rl : vl && !vl.hidden ? vl : null;
    if (!l) return;
    const esRol = l === rl, cerrar = esRol ? listaRol : listaVc, ops = $$("li", l), i = ops.indexOf(document.activeElement);
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cerrar(false); $(esRol ? "#rolBtn" : "#vcBtn").focus(); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); ops[(i + (e.key === "ArrowDown" ? 1 : -1) + ops.length) % ops.length].focus(); }
    else if ((e.key === "Enter" || e.key === "Spacebar" || e.code === "Space") && i > -1) { e.preventDefault(); cerrar(false); esRol ? elegirRol(ops[i].dataset.rolv) : elegirVc(ops[i].dataset.vcv); }
  }, true);
  /* Flechas en el radiogroup de escenarios: mueven el foco y eligen, como un radio nativo. */
  pnl.addEventListener("keydown", (e) => {
    const r = e.target.closest('[role="radio"][data-esc]'), d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!r || !d) return;
    const rs = $$('[role="radio"][data-esc]', pnl), n = rs[(rs.indexOf(r) + d + rs.length) % rs.length];
    e.preventDefault(); n.focus(); n.click();
  });
  /* Flechas entre pestañas, como pide el patrón ARIA de tablist. */
  pnl.addEventListener("keydown", (e) => {
    const t = e.target.closest('[role="tab"]');
    if (!t || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    const ts = $$('[role="tab"]', pnl), n = ts[(ts.indexOf(t) + (e.key === "ArrowRight" ? 1 : -1) + ts.length) % ts.length];
    e.preventDefault(); elegirTab(n.dataset.tab); const f = $("#tb-" + n.dataset.tab, pnl); if (f) f.focus();
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".rol-dd")) { listaRol(false); listaVc(false); } });
  // La historia abierta sobrevive al repintado del panel.
  pnl.addEventListener("toggle", (e) => { const d = e.target; if (!d.dataset || !d.dataset.huAb) return; if (d.open) S.huAb = d.dataset.huAb; else if (S.huAb === d.dataset.huAb) S.huAb = ""; }, true);
  pnl.addEventListener("click", (e) => {
    if (e.target.closest("#cerrar")) return abrir(false);
    if (e.target.closest("#rolBtn")) { const l = $("#rolLista", pnl); listaVc(false); return listaRol(l && l.hidden); }
    if (e.target.closest("#vcBtn")) { const l = $("#vcLista", pnl); listaRol(false); return listaVc(l && l.hidden); }
    const vo = e.target.closest("[data-vcv]");
    if (vo) { listaVc(false); return elegirVc(vo.dataset.vcv); }
    const op = e.target.closest("[data-rolv]");
    if (op) { listaRol(false); return elegirRol(op.dataset.rolv); }
    // Empujar es el modo por defecto en cada carga; compactar es la opción (DC-047).
    if (e.target.closest("#modoPnl")) { document.body.classList.toggle("pnl-compacto");
      const w = $("#modoPnl").closest(".nwt-icon-button"); w.outerHTML = modoBtn(); $("#modoPnl").focus(); return; }
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.k === "rol") { S.rol = b.dataset.v; if (!pantallaActual()) S.pant = ""; reiniciarCaso(); pintarBarra(); repintar("perfil", "tabs", "pant", "hist"); recargar(); sync(); }
    else if (b.dataset.pant) irPantalla(S.app, b.dataset.pant);
    else if (b.dataset.ir) { const [ap, id] = b.dataset.ir.split(":"); S.pant = ""; irPantalla(ap, id); }
    else if (b.dataset.sim) { const g = sim.grupos.find((x) => x.id === b.dataset.sim); if (g) g.valor = b.dataset.val; aFrames({ type: "demo-sim-set", id: b.dataset.sim, valor: b.dataset.val }); repintar("perfil", "vercomo", "sim"); }
    else if (b.dataset.tab) elegirTab(b.dataset.tab);
    else if (b.dataset.play) { abrir(false); jugar(b.dataset.play, "auto"); }
    else if (b.dataset.paso) jugar(b.dataset.paso, "paso");
    else if (b.id === "pick" && R) { const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(on));
      if (on) b.removeAttribute("nwt-variant"); else b.setAttribute("nwt-variant", "quiet"); R.picker(on); if (on) R.arm(); }
    else if (b.id === "recarga") recargar();
    else if (b.id === "verMapa") { S.f = b.dataset.fase; S.d = "flujos"; S.fxC = S.rol; S.docHash = S.rol; mostrar("docs"); }
    else if (b.id === "inicio") { S.qx = null; S.pant = ""; olvidar(); reiniciarCaso(); repintar("pant"); recargarAqui(true); sync(); }
    else if (b.dataset.esc) { S.esc = b.dataset.esc; reiniciarCaso(); repintar("esc"); recargar(); sync(); }
    else if (b.id === "reset" && !e.shiftKey) { $("#okReset").textContent = ""; recargarAqui(false); }
    else if (b.id === "reset") {
      frames().forEach((fr) => { try { restablecer(fr); } catch (x) { /* otro origen */ } });
      olvidar();
      reiniciarCaso();
      recargar();
      sync();
      $("#okReset").textContent = "Datos de la demo reiniciados";
    }
  });
  let ultimoFoco = null;
  /* Con el panel abierto un velo cubre la app; tocarlo cierra el panel (DC-064, ahora en todos los modos). */
  const velo = document.createElement("div");
  velo.className = "pnl-velo"; velo.setAttribute("aria-hidden", "true");
  velo.addEventListener("click", () => abrir(false));
  root.appendChild(velo);
  function abrir(on) {
    if (on && !(S.v === "demo" ? appActual() : $("iframe.docframe", vista))) return;
    if (pnl.classList.contains("open") === on) return;
    pnl.classList.toggle("open", on);
    document.body.classList.toggle("con-pnl", on);
    const cfg = $("#cfg");
    if (cfg) cfg.setAttribute("aria-expanded", String(on));
    if (on) { ultimoFoco = document.activeElement; $("#cerrar").focus(); aFrames({ type: "demo-sim-get" }); }
    else { const f = ultimoFoco && ultimoFoco.isConnected ? ultimoFoco : cfg; if (f) f.focus(); }
  }
  /* Presentar: la app llena la ventana en la misma página; el panel sigue siendo el de Configuraciones. */
  const ctl = document.createElement("div");
  ctl.className = "presentar-ctl"; ctl.setAttribute("role", "toolbar"); ctl.setAttribute("aria-label", "Presentación"); ctl.hidden = true;
  const IC_ASA = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>';
  ctl.innerHTML = '<button type="button" class="asa" id="ctlAsa" aria-label="Mover el control: arrástrelo o use las flechas" title="Arrastre para moverlo">' + IC_ASA + "</button>" +
    M.botonIcono(M.ICON.sliders, "Configuraciones", { attrs: { id: "ctlCfg", title: "Configuraciones (⌘⇧L)" } }) +
    M.botonIcono(IC_SALIR, "Salir de la presentación", { attrs: { id: "ctlSalir", title: "Salir de la presentación (Esc tres veces)" } });
  root.appendChild(ctl);
  /* El control flota pegado a cualquier borde y se arrastra libremente; al soltarlo se imanta al borde más cercano (DC-063). */
  const POS_KEY = "marco-ctl-pos", MARGEN = 16;
  let pos = { borde: "abajo", t: 1 };
  try { const g = JSON.parse(localStorage.getItem(POS_KEY) || "null"); if (g && /^(arriba|abajo|izq|der)$/.test(g.borde)) pos = { borde: g.borde, t: Math.min(1, Math.max(0, +g.t || 0)) }; } catch (e) { /* sin almacenamiento */ }
  function ubicar() {
    if (ctl.hidden) return;
    const lado = pos.borde === "izq" || pos.borde === "der";
    ctl.classList.toggle("vertical", lado);
    const w = ctl.offsetWidth, h = ctl.offsetHeight, W = innerWidth, H = innerHeight;
    const x = lado ? (pos.borde === "izq" ? MARGEN : W - w - MARGEN) : MARGEN + pos.t * (W - w - 2 * MARGEN);
    const y = lado ? MARGEN + pos.t * (H - h - 2 * MARGEN) : (pos.borde === "arriba" ? MARGEN : H - h - MARGEN);
    Object.assign(ctl.style, { left: x + "px", top: y + "px", right: "auto", bottom: "auto" });
  }
  function imantar(x, y) {
    const w = ctl.offsetWidth, h = ctl.offsetHeight, W = innerWidth, H = innerHeight;
    const d = { izq: x, der: W - (x + w), arriba: y, abajo: H - (y + h) };
    pos.borde = Object.keys(d).reduce((a, b) => (d[b] < d[a] ? b : a));
    const lado = pos.borde === "izq" || pos.borde === "der";
    pos.t = lado ? (y - MARGEN) / Math.max(1, H - h - 2 * MARGEN) : (x - MARGEN) / Math.max(1, W - w - 2 * MARGEN);
    pos.t = Math.min(1, Math.max(0, pos.t));
    try { localStorage.setItem(POS_KEY, JSON.stringify(pos)); } catch (e) { /* sin almacenamiento */ }
    ubicar();
  }
  let arrastre = null;
  $("#ctlAsa", ctl).addEventListener("pointerdown", (e) => {
    const r = ctl.getBoundingClientRect();
    arrastre = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top };
    e.target.setPointerCapture(e.pointerId); ctl.classList.add("moviendo"); e.preventDefault();
  });
  $("#ctlAsa", ctl).addEventListener("pointermove", (e) => {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    const x = Math.min(innerWidth - ctl.offsetWidth, Math.max(0, e.clientX - arrastre.dx)), y = Math.min(innerHeight - ctl.offsetHeight, Math.max(0, e.clientY - arrastre.dy));
    Object.assign(ctl.style, { left: x + "px", top: y + "px" });
  });
  const soltar = (e) => { if (!arrastre || e.pointerId !== arrastre.id) return; arrastre = null; ctl.classList.remove("moviendo"); const r = ctl.getBoundingClientRect(); imantar(r.left, r.top); };
  $("#ctlAsa", ctl).addEventListener("pointerup", soltar);
  $("#ctlAsa", ctl).addEventListener("pointercancel", soltar);
  /* Teclado: las flechas llevan el control al borde de esa dirección. */
  $("#ctlAsa", ctl).addEventListener("keydown", (e) => {
    const b = { ArrowLeft: "izq", ArrowRight: "der", ArrowUp: "arriba", ArrowDown: "abajo" }[e.key];
    if (!b) return;
    e.preventDefault(); pos.borde = b; try { localStorage.setItem(POS_KEY, JSON.stringify(pos)); } catch (x) { /* sin almacenamiento */ } ubicar();
  });
  addEventListener("resize", ubicar);
  ctl.addEventListener("click", (e) => {
    if (e.target.closest("#ctlCfg")) abrir(!pnl.classList.contains("open"));
    else if (e.target.closest("#ctlSalir")) presentar(false);
  });
  function presentar(on, quieto) {
    S.modo = on && S.v === "demo" && appActual() ? "presentar" : "";
    document.body.classList.toggle("presentando", !!S.modo);
    ctl.hidden = !S.modo;
    ubicar();
    if (quieto) return;
    sync();
    const f = S.modo ? $("#ctlSalir") : $("#presentar");
    if (f) f.focus();
  }
  /* El marco es otro documento: el atajo también se engancha dentro de cada iframe. */
  /* DC-188: salir pide Esc tres veces seguidas; un Esc suelto en la app no rompe la presentación. */
  let escs = 0, escT = 0;
  function atajo(e) {
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.code === "KeyL") { e.preventDefault(); abrir(!pnl.classList.contains("open")); }
    else if (e.key === "Escape" && pnl.classList.contains("open")) abrir(false);
    // Si la app ya usó el Esc (cerrar su modal), no saca de la presentación.
    else if (e.key === "Escape" && S.modo && !e.defaultPrevented) {
      const t = Date.now(); escs = t - escT < 800 ? escs + 1 : 1; escT = t;
      if (escs >= 3) { escs = 0; presentar(false); }
    }
  }
  document.addEventListener("keydown", atajo);
  /* Las apps del mismo origen no avisan su ruta: se lee de su hash al cargar y al cambiar. */
  vista.addEventListener("load", (e) => {
    const fr = e.target, s = fr.tagName === "IFRAME" && fr.closest("[data-surf]");
    if (!s || s.hasAttribute("data-sec") || !s.dataset.surf) return;
    try {
      const w = fr.contentWindow, k = s.dataset.surf;
      if (w.location.href === "about:blank") return;
      const a = appActual(), c = a && a[k];
      const quitar = c ? [c.rolParam || "rol", c.escenarioParam || a.escenarioParam || "hoy", c.marcoParam || "marco"] : [];
      const leer = () => {
        const u = new URL(w.location.href);
        if (u.origin !== base.origin) return;
        quitar.forEach((x) => u.searchParams.delete(x));
        // Las apps suelen vivir fuera de proyectos/<id>/: ahí va la ruta absoluta, que urlSup resuelve igual.
        rutas[k] = u.href.indexOf(base.href) === 0 ? u.href.slice(base.href.length) : u.pathname + u.search + u.hash;
        hashes[k] = ""; actualizarSolo(); sync();
      };
      ["pushState", "replaceState"].forEach((m) => { const f = w.history[m];
        w.history[m] = function () { const v = f.apply(this, arguments); leer(); return v; }; });
      leer(); w.addEventListener("hashchange", leer); w.addEventListener("popstate", leer);
    } catch (x) { /* otro origen: avisa con demo-ruta */ }
  }, true);
  window.addEventListener("message", (e) => {
    const fr = frames().find((f) => f.contentWindow === e.source);
    if (!fr || !e.data) return;
    const s = fr.closest("[data-surf]") || fr;
    if (e.data.type === "demo-ruta" && s.dataset.surf && !s.hasAttribute("data-sec")) { hashes[s.dataset.surf] = String(e.data.hash || "").slice(0, 500); actualizarSolo(); sync(); }
    if (e.data.type === "demo-sim" && !s.hasAttribute("data-sec")) {
      sim.visto = true;
      sim.grupos = (Array.isArray(e.data.grupos) ? e.data.grupos : []).filter((g) => g && g.id && Array.isArray(g.opciones)).slice(0, 12);
      repintar("perfil", "vercomo", "sim");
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
    hashes[k] = rutas[k] = "";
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
  /* El paso que se está mostrando se marca en la lista de su historia. */
  function paint(s) {
    $$("[data-caso-b]", pnl).forEach((b) => {
      const on = !!s.caso && b.dataset.casoB === s.caso.id, lis = $$(".hu-pasos li", b);
      b.classList.toggle("on", on);
      lis.forEach((li) => { const k = +li.dataset.k, act = on && k === s.i - 1; li.classList.toggle("ya", on && k < s.i - 1); li.classList.toggle("act", act);
        if (act) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); });
      const c = $(".cnt", b); if (c) c.textContent = (on ? s.i : 0) + " / " + lis.length;
      const p = $("[data-paso]", b); if (p) p.disabled = on && (s.busy || s.i >= s.n);
    });
    const say = $("#say"); if (say) say.setAttribute("aria-busy", String(!!s.busy));
  }
  function repaint() {
    if (!R) return;
    const s = R.state;
    paint({ caso: s.caso, i: s.i, n: s.caso ? s.caso.steps.length : 0, busy: s.busy, mode: s.mode });
  }
  function reiniciarCaso() {
    S.caso = "";
    document.body.classList.remove("con-caso");
    if (!R) return;
    const s = R.state;
    s.token++; s.busy = false; s.caso = null; s.i = 0;
    repaint();
  }

  async function elegirCaso(id) {
    const a = appActual(), c = casosApp.find((x) => x.id === id);
    if (!c || !R) return;
    const want = lista(c.plataforma).filter((k) => platsApp(a).includes(k));
    if (want.length && !want.some((k) => ver()[k])) { S.plat = want[0]; pintarBarra(); escena(); }
    S.caso = id;
    /* Con un caso elegido la app tiene que verse y no cerrar el panel al tocarla: sin velo. */
    document.body.classList.add("con-caso");
    S.pant = ""; S.huAb = S.huAb || id; R.state.caso = c; repintar("pant", "hist");
    const T = superficieDe(c);
    hashes[T.dataset.surf] = rutas[T.dataset.surf] = "";
    await blanquear($("iframe", T));
    if (S.caso !== id || !R) return;
    R.pick(c);
    sync();
  }

  function iniciarCasos(cs) {
    casosApp = cs;
    if (!R) R = M.Runner({ target, goto, say, paint, dev: S.dev, onLine: (l) => { const t = $("#lineas"); if (t) t.value += l + "\n"; } });
    repintar("tabs", "hist"); repaint();
    /* Un enlace con caso= corre el primer paso: si no, la superficie queda en about:blank. */
    if (S.caso) { abrir(true); elegirTab("hist"); jugar(S.caso, "paso"); }
  }
  /* Reproducir corre solo; «Paso a paso» arranca el caso y cada toque avanza un paso. */
  async function jugar(id, modo) {
    if (!R) return;
    const s = R.state;
    if (modo === "paso" && s.caso && s.caso.id === id && s.i > 0) { if (!s.busy && s.i < s.caso.steps.length) R.next(); return; }
    s.mode = modo; S.huAb = id;
    await elegirCaso(id);
    if (modo === "paso" && R && R.state.caso && R.state.caso.id === id && !R.state.i) R.next();
  }

  function pintarDemo() {
    const a = appActual();
    sig = "";
    if (R) { R.state.token++; R = null; }
    if (!a) { tool.innerHTML = ""; vista.innerHTML = M.vacio("Sin apps"); return; }
    tool.innerHTML = barra();
    M.indicadores(tool);
    platHdr();
    vista.innerHTML = '<div class="stage" id="stage"></div>';
    const pedido = S.caso;
    escena(true);
    S.caso = pedido;
    pintarPanel();
  }

  /* ── Vista Casos ── */
  /* Agrupa por rol (o por app), filtra, enlaza a su HU y su flujo, y al correr pone el rol del caso. */
  let sel = 0;
  const TIPO_PASO = { goto: "Abre", click: "Pulsa", note: "Mira" };
  /* Pone el rol del caso en «Ver como» si la app lo tiene; si no, queda el actual. */
  function correrCaso(c) {
    if (c.app !== S.app) { S.app = c.app; ajustarApp(false); }
    if (c.rol && rolesApp(appActual()).some((r) => r.id === c.rol)) S.rol = c.rol;
    S.caso = c.id;
    mostrar("demo");
  }
  /* Abre la pestaña de Documentación que pinta esa sección; con flujo, la que lo contiene. */
  async function irDocDe(seccion, o) {
    const f = ((P.docs && P.docs.fases) || []).find((x) => x.id === S.f) || ((P.docs && P.docs.fases) || []).find((x) => x.actual) || ((P.docs && P.docs.fases) || [])[0];
    const ts = ((f && f.pestanas) || []).filter((t) => t.seccion === seccion);
    let t = ts[0];
    if (seccion === "flujos" && o.flujo) for (const x of ts) { const d = await cargarJSON(fuenteDe(x)).catch(() => null); if (d && (d.flujos || []).some((y) => y.id === o.flujo)) { t = x; break; } }
    if (!t) return;
    if (o.flujo) { S.fxF = o.flujo; S.fxC = ""; }
    if (o.hu) S.irHU = o.hu;
    S.d = t.id; conFoco(pintarDocs); sync();
  }
  function pintarCasos(destino, t) {
    const dst = destino || vista;
    dst.innerHTML = '<div class="wrap"><p class="mu">Cargando…</p></div>';
    Promise.all(apps.map(cargarCasos)).then((arr) => {
      if (!dst.isConnected || S.v !== "docs") return;
      const gs = t && t.grupos && t.grupos.length ? t.grupos : null;
      const todos = [].concat.apply([], arr).filter((c) => !gs || !c.grupo || gs.includes(c.grupo));
      if (!todos.length) { dst.innerHTML = M.vacio("Sin casos"); return; }
      const nomApp = (id) => { const a = apps.find((x) => x.id === id); return a ? a.nombre || a.id : id; };
      /* Rol del caso: el suyo; si su app tiene un solo rol, ese. */
      const rolDe = (c) => c.rol || ((r) => (r.length === 1 ? r[0].id : ""))(rolesApp(apps.find((a) => a.id === c.app)));
      const pasos = (c) => (c.steps || []).filter((s) => s.body);
      const plats = (c) => { const a = apps.find((x) => x.id === c.app), ps = platsApp(a), ks = lista(c.plataforma).filter((k) => ps.includes(k)); return M.badges(ks.length ? ks : ps); };
      const rsC = roles.filter((r) => todos.some((c) => rolDe(c) === r.id));
      const appsC = [...new Set(todos.map((c) => c.app))];
      if (S.cRol && !rsC.some((r) => r.id === S.cRol)) S.cRol = "";
      if (S.cApp && !appsC.includes(S.cApp)) S.cApp = "";
      const vis = todos.filter((c) => (!S.cRol || rolDe(c) === S.cRol) && (!S.cApp || c.app === S.cApp));
      const i0 = vis.findIndex((c) => c.app === S.app && c.id === S.caso);
      if (i0 > -1) sel = i0;
      if (sel >= vis.length) sel = 0;
      /* Bloques: por rol cuando los casos lo traen; si no, por app. */
      const porRol = rsC.length > 0;
      const claves = porRol ? rsC.map((r) => [r.id, r.etiqueta]).concat(vis.some((c) => !rolDe(c)) ? [["", "Sin rol"]] : []) : appsC.map((a) => [a, nomApp(a)]);
      const item = (c) => { const i = vis.indexOf(c), n = pasos(c).length;
        return '<li><button type="button" class="caso-it' + (i === sel ? " sel" : "") + '" data-i="' + i + '" aria-pressed="' + (i === sel) + '">' +
          '<span class="caso-it__cab">' + M.insignia(esc(c.id), "neutral", { variante: "quiet", clase: "num" }) + "<b>" + esc(c.titulo) + "</b></span>" +
          (c.resumen ? '<span class="caso-it__res">' + esc(c.resumen) + "</span>" : "") +
          '<span class="caso-it__meta">' + esc(nomApp(c.app)) + " · " + n + (n === 1 ? " paso" : " pasos") + (plats(c) || "") + (c.falta ? M.insignia("Muestra parcial", "warning", { variante: "quiet" }) : "") + "</span></button></li>"; };
      const bloques = claves.map(([k, et]) => { const xs = vis.filter((c) => (porRol ? rolDe(c) : c.app) === k); if (!xs.length) return "";
        return M.tarjeta('<ul class="caso-lista">' + xs.map(item).join("") + "</ul>", { tag: "section", cabeza: "<h2>" + esc(et) + ' <span class="mu">· ' + xs.length + "</span></h2>" }); }).join("") || M.vacio("Sin casos con estos filtros");
      const filtros = (rsC.length > 1 ? M.segmento("Rol", [["", "Todos"]].concat(rsC.map((r) => [r.id, esc(r.etiqueta)])), S.cRol || "", (x) => ({ "data-crol": x[0] })) : "") +
        (appsC.length > 1 ? M.segmento("App", [["", "Todas"]].concat(appsC.map((a) => [a, esc(nomApp(a))])), S.cApp || "", (x) => ({ "data-capp": x[0] })) : "");
      dst.innerHTML = '<div class="wrap sec-doc"><div class="sec-cab"><h1 class="titulo">Casos</h1><p class="mu">' + todos.length + (todos.length === 1 ? " recorrido guiado" : " recorridos guiados") +
        ": cada uno corre paso a paso en la demo con su rol." +
        (vis.some((c) => c.falta) ? " «Muestra parcial»: hay algo que la demo no puede enseñar; el detalle dice qué." : "") + "</p>" + (filtros ? '<div class="caso-filtros">' + filtros + "</div>" : "") + "</div>" +
        '<div class="split"><div class="main">' + bloques + "</div>" + (vis.length ? M.tarjeta("", { tag: "aside", clase: "caso-det", attrs: { id: "detalle" }, attrsContenido: { id: "detalleIn", "aria-live": "polite" } }) : "") + "</div></div>";
      M.indicadores(dst);
      const detalle = () => {
        const c = vis[sel]; if (!c) return;
        const r = rolDe(c), ps = pasos(c);
        const hus = lista(c.hu).map((h) => M.boton(esc(h), { variante: "quiet", attrs: { "data-hu": h, "nwt-size": "small" } })).join("");
        $("#detalleIn").innerHTML = '<div class="caso-det__cab">' + M.insignia(esc(c.id), "neutral", { variante: "quiet", clase: "num" }) + "<h3>" + esc(c.titulo) + "</h3></div>" +
          (c.resumen ? "<p>" + esc(c.resumen) + "</p>" : "") +
          '<p class="caso-det__meta">' + (r ? "<span><b>Rol</b> " + esc(nomRol(r)) + "</span>" : "") + "<span><b>App</b> " + esc(nomApp(c.app)) + "</span>" + (plats(c) || "") + "</p>" +
          "<h4>Qué recorre · " + ps.length + (ps.length === 1 ? " paso" : " pasos") + '</h4><ol class="pasos caso-pasos">' + ps.map((s) => '<li><span class="caso-paso__t">' + esc(TIPO_PASO[s.t] || "Paso") + "</span> " + esc(s.body) + "</li>").join("") + "</ol>" +
          (c.falta ? M.pendiente(c.falta, "Lo que la demo no muestra") : "") +
          (hus || c.flujo ? '<div class="caso-det__rel">' + (hus ? "<span><b>Historias</b>" + hus + "</span>" : "") + (c.flujo ? "<span><b>Flujo</b>" + M.boton("Ver el flujo", { variante: "quiet", attrs: { "data-flujo": c.flujo, "nwt-size": "small" } }) + "</span>" : "") + "</div>" : "") +
          '<div class="acts">' + M.boton("▶ Correr en la demo" + (r ? " como " + esc(nomRol(r)) : ""), { attrs: { id: "correr" } }) + "</div>";
      };
      detalle();
      dst.onclick = (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.dataset.crol != null) { S.cRol = b.dataset.crol; sel = 0; pintarCasos(destino, t); }
        else if (b.dataset.capp != null) { S.cApp = b.dataset.capp; sel = 0; pintarCasos(destino, t); }
        else if (b.dataset.i != null) {
          sel = +b.dataset.i;
          $$(".caso-it", dst).forEach((x) => { const on = x === b; x.classList.toggle("sel", on); x.setAttribute("aria-pressed", String(on)); });
          detalle();
          if (window.matchMedia("(max-width: 900px)").matches) $("#detalle").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
        }
        else if (b.id === "correr") correrCaso(vis[sel]);
        else if (b.dataset.hu) irDocDe("historias", { hu: b.dataset.hu });
        else if (b.dataset.flujo) irDocDe("flujos", { flujo: b.dataset.flujo });
      };
    });
  }

  /* ── Vista Roles ── */
  /* t.grupos (pestaña de una fase): solo las capacidades de esos grupos, sin la tabla de apps. */
  function pintarRoles(destino) {
    let h = '<div class="wrap">';
    if (roles.length) {
      /* También las capacidades que ningún rol tiene: un «No» o un «No aplica» documenta tanto como un «Sí». */
      let ids = caps.map((c) => c.id);
      roles.forEach((r) => (r.puede || []).forEach((c) => { if (!ids.includes(c)) ids.push(c); }));
      const cap = (id) => caps.find((c) => c.id === id) || {};
      /* Las filas siguen el orden de capacidades[] para que cada grupo quede junto. */
      if (caps.some((c) => c.grupo)) ids.sort((a, b) => caps.indexOf(cap(a)) - caps.indexOf(cap(b)));
      const et = (id) => cap(id).etiqueta || id;
      const celda = (r, id) => {
        const a = cap(id).aplica, si = (r.puede || []).includes(id);
        const [cls, ic, txt] = si ? ["si", "check", "Sí"] : a && !a.includes(r.id) ? ["na", "guion", "No aplica"] : ["no", "x", "No"];
        return '<td class="cap-c cap-c--' + cls + '"><span class="cap-ic" title="' + txt + '">' + M.ICON[ic] + '<span class="sr">' + txt + "</span></span></td>";
      };
      let par = 0; /* cebra por grupo: cada grupo arranca en claro */
      h += M.tarjeta('<div class="tw"><table><thead><tr><th scope="col">Capacidad</th>' + roles.map((r) => '<th scope="col"><span class="cap-rol"><span class="nwt-avatar rol-av" nwt-size="small"><span class="nwt-avatar__content">' + IC_PERSONA + "</span></span>" + esc(r.etiqueta) + "</span></th>").join("") + "</tr></thead><tbody>" +
        (ids.length ? ids.map((id, i) => (cap(id).grupo && cap(id).grupo !== (cap(ids[i - 1]) || {}).grupo ? (par = 0, '<tr class="sub"><th scope="rowgroup" colspan="' + (roles.length + 1) + '">' + esc(cap(id).grupo) + "</th></tr>") : "") + '<tr class="cap-f' + (par++ % 2 ? " cap-f--par" : "") + '"><th scope="row">' + esc(et(id)) + "</th>" + roles.map((r) => celda(r, id)).join("") + "</tr>").join("") : '<tr><td colspan="' + (roles.length + 1) + '" class="mu">Sin capacidades</td></tr>') +
        "</tbody></table></div>", { tag: "section", cabeza: "<h2>Capacidades</h2>" });
    }
    /* Sin roles todo se ve como Público: su alcance sale del catálogo de vistas (o de apps[].pantallas). */
    if (!roles.length) h += M.tarjeta('<p class="mu">Sin roles declarados, toda la demo se recorre como <b>Público</b>: no hay inicio de sesión ni perfiles.</p><div class="tw" id="rolPublico"></div>',
      { tag: "section", cabeza: "<h2>" + M.insignia("Público", "primary", { variante: "loud" }) + " Qué puede ver y hacer</h2>" });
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
    (destino || vista).innerHTML = h;
    const hueco = !roles.length && (destino || vista).querySelector("#rolPublico");
    if (hueco) alcancePublico(hueco);
  }
  async function alcancePublico(el) {
    const cat = P.docs && P.docs.vistas ? await cargarJSON(P.docs.vistas).catch(() => null) : null, vs = (cat && cat.vistas) || {};
    const gs = ((cat && cat.grupos) || []).map((g) => [g.titulo, Object.values(vs).filter((v) => v.grupo === g.id)]).filter((g) => g[1].length);
    if (!gs.length) {
      const n = apps.reduce((t, a) => t + (a.pantallas || []).length, 0);
      el.innerHTML = '<p class="mu">' + (n ? n + " pantallas declaradas en las apps." : "Sin vistas declaradas.") + "</p>"; return;
    }
    el.innerHTML = '<table><thead><tr><th scope="col">Grupo</th><th scope="col">Vistas</th><th scope="col">Qué hace</th></tr></thead><tbody>' + gs.map(([t, l]) =>
      '<tr><th scope="row">' + esc(t) + "</th><td>" + l.length + " · " + esc(l.map((v) => v.titulo).join(", ")) + "</td><td>" +
      esc([...new Set(l.flatMap((v) => v.acciones || []))].filter((x) => !/^(Ninguna|Lo mismo que)/i.test(x)).slice(0, 4).join(" · ") || "—") + "</td></tr>").join("") + "</tbody></table>";
  }

  /* ── Vista Cambios: proyecto.json → cambios, lo escribe npm run cambio ── */
  /* Cambios de la demo (no del marco): qué cambió, dónde se ve y dónde quedó documentado, separado en Demo y Documentación. */
  function pintarCambios(destino) {
    const vista = destino;
    const c = P.cambios || {}, pend = c.pendiente || [], vs = c.versiones || [];
    if (!pend.length && !vs.length) { vista.innerHTML = M.vacio("Sin cambios", "Se anotan con <code>npm run cambio</code>"); return; }
    const TIPO = { rompe: ["Rompe", "negative"], nuevo: ["Nuevo", "positive"], ajuste: ["Ajuste", "informative"], arreglo: ["Arreglo", "caution"] };
    const AMB = { demo: "Demo", documentacion: "Documentación" }, amb = (x) => (x.ambito === "documentacion" ? "documentacion" : "demo");
    const app = (id) => { const a = apps.find((x) => x.id === id); return a ? a.nombre || a.id : id; };
    const enl = (href, txt) => '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + txt + "</a>";
    const sitio = (r) => (/^https?:/.test(r) ? r : new URL(r, base).href);
    // «ver» apunta al inicio de una app: se abre en el marco (teléfono, rol, escenario), no suelta en otra pestaña.
    const dests = [], sinHash = (u) => { const v = new URL(u, base); return v.origin + v.pathname; };
    const aDemo = (ver, appId) => { const u = new URL(ver, base), q = Object.fromEntries(u.searchParams), cands = apps.filter((a) => !appId || a.id === appId).concat(appId ? apps : []);
      for (const a of cands) for (const k of platsApp(a)) if (a[k].inicio && sinHash(a[k].inicio) === sinHash(ver)) return { app: a.id, plataforma: k, ruta: u.hash, query: q };
      return null; };
    const codigo = (x) => { const cs = c.repo ? x.commits || [] : [], u = (h) => c.repo + "/commit/" + h;
      return !cs.length ? "" : cs.length === 1 ? enl(u(cs[0]), "Ver el código en GitHub ↗") : "Código en GitHub: " + cs.map((h, i) => enl(u(h), "parte " + (i + 1) + " ↗")).join(" · "); };
    const fila = (x) => { const t = TIPO[x.tipo] || [x.tipo, "neutral"];
      const d = x.ver && aDemo(x.ver, x.app), ir = d ? '<a href="' + esc(sitio(x.ver)) + '" data-cambio="' + (dests.push(d) - 1) + '">Abrir en la demo →</a>' : "";
      const links = [x.ver && (ir || enl(sitio(x.ver), "Abrir en la demo ↗")), x.doc && enl(sitio(x.doc), "Abrir .md de contexto ↗").replace("<a ", '<a data-md="' + esc((x.id ? x.id + " · " : "") + x.texto) + '" '), codigo(x)].filter(Boolean);
      return "<li>" + M.insignia(esc(t[0]), t[1]) + '<span class="cuerpo"><span class="tt">' + (x.id ? "<code>" + esc(x.id) + "</code> " : "") + esc(x.texto) + (x.app ? ' <span class="mu">· ' + esc(app(x.app)) + "</span>" : "") + "</span>" +
        (x.detalle ? '<span class="detalle mu">' + esc(x.detalle) + "</span>" : "") +
        (x.donde ? '<span class="donde"><b>Dónde:</b> ' + esc(x.donde) + "</span>" : "") +
        ((x.hu || []).length ? '<span class="donde"><b>Documentado en:</b> ' + x.hu.map((h) => M.insignia(esc(h), "primary", { variante: "quiet", clase: "num" })).join(" ") + "</span>" : "") +
        '<span class="enlaces mu">' + [x.fecha && esc(x.fecha)].concat(links).filter(Boolean).join(" · ") + "</span></span></li>"; };
    // Se anotan en orden de aparición; se muestran del más reciente al más antiguo.
    const grupos = (xs) => Object.keys(AMB).map((k) => { const l = xs.filter((x) => amb(x) === k).reverse();
      return l.length ? '<h3 class="cl-g">' + AMB[k] + ' <span class="mu">' + l.length + '</span></h3><ul class="cambios">' + l.map(fila).join("") + "</ul>" : ""; }).join("");
    const todos = pend.concat(...vs.map((v) => v.cambios || [])), nd = todos.filter((x) => amb(x) === "demo").length;
    let h = '<div class="wrap"><h1 class="titulo">Cambios' + (vs[0] ? M.insignia("v" + esc(vs[0].version), "neutral", { variante: "loud" }) : "") + "</h1>" +
      '<p class="mu cl-sub">' + esc(c.sub || "Qué cambió en la demo y en qué versión: pantallas, lógica y reglas, dónde se ve y dónde quedó documentado. Solo lo que quedó; lo probado y descartado no se anota.") + "</p>" +
      '<ul class="cl-rs"><li><b>' + vs.length + "</b>versiones</li><li><b>" + todos.length + "</b>cambios</li><li><b>" + nd + "</b>en la demo</li><li><b>" + (todos.length - nd) + "</b>en la documentación</li></ul>" +
      (c.nota ? '<p class="mu cl-sub">' + md(c.nota) + "</p>" : "");
    if (pend.length) h += M.tarjeta(grupos(pend), { tag: "section", cabeza: '<h2 class="titulo">Sin publicar<span class="mu fecha">' + pend.length + (pend.length === 1 ? " cambio" : " cambios") + "</span></h2>" });
    vs.forEach((v, i) => { const d = (vs[i + 1] || {}).hasta, rg = c.repo && v.hasta ? (d ? c.repo + "/compare/" + d + "..." + v.hasta : c.repo + "/commits/" + v.hasta) : "", n = (v.cambios || []).length;
      h += M.tarjeta(grupos(v.cambios || []), { tag: "section", cabeza: '<h2 class="titulo">v' + esc(v.version) + '<span class="mu fecha">' + esc(v.fecha) + " · " + n + (n === 1 ? " cambio" : " cambios") + (rg ? " · " + enl(rg, "Ver en GitHub ↗") : "") + "</span></h2>" }); });
    vista.innerHTML = h + "</div>";
    M.indicadores(vista);
    if (!vista.dataset.cambios) vista.dataset.cambios = "1", vista.addEventListener("click", (e) => { const a = e.target.closest("a[data-cambio]");
      if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); abrirEnDemo(vista.dests[+a.dataset.cambio]); } });
    vista.dests = dests;
  }

  /* ── Secciones de Documentación pintadas desde JSON (PLAN-DOCUMENTACION, fase 2) ── */
  const SECCIONES = ["para", "historias", "superficie", "flujos", "datos", "tecnica", "anexos", "responsive", "cambios", "casos"];
  const json = new Map();
  /* Las fuentes se cargan al abrir la sección, no en la portada: pueden pesar decenas de KB. */
  function cargarJSON(ruta) {
    if (!json.has(ruta)) json.set(ruta, fetch(new URL(ruta, base)).then((r) => (r.ok ? r.json() : Promise.reject(r.status))));
    return json.get(ruta);
  }
  const fuenteDe = (t) => t.fuente || (t.seccion === "historias" ? P.docs && P.docs.historias : t.seccion === "superficie" ? P.docs && P.docs.vistas : "");
  /* Una sección declarada reemplaza a la fija del mismo nombre (Casos, Cambios); Roles es siempre fija. */
  const absorbe = (p) => [p.seccion, p.id].concat((p.junta || []).map((j) => j.seccion));
  const fijasDe = (ps) => DOC_FIJAS.filter((x) => x[0] === "roles" || !ps.some((p) => absorbe(p).includes(x[0])));
  const nomRol = (id) => (roles.find((r) => r.id === id) || {}).etiqueta || id;
  const nomApp = (id) => { const a = apps.find((x) => x.id === id); return a ? a.nombre || a.id : id; };

  /* Lleva a la vista Demo con la app, el rol y la pantalla de una vista del catálogo o de una pantalla. */
  function abrirEnDemo(o) {
    if (o.app && apps.some((a) => a.id === o.app) && o.app !== S.app) { S.app = o.app; ajustarApp(false); }
    if (o.plataforma && platsApp(appActual()).includes(o.plataforma)) S.plat = o.plataforma;
    if (o.rol && rolesApp(appActual()).some((r) => r.id === o.rol)) S.rol = o.rol;
    S.pant = o.pantalla && pantallasDe(appActual()).some((x) => x.id === o.pantalla) ? o.pantalla : "";
    olvidar(); hashes.web = hashes.mobile = o.ruta ? String(o.ruta).replace(/^#?/, "#") : "";
    /* La variante (query propia del nodo o la vista) acompaña a la pantalla hasta que se cambie de pantalla. */
    S.qx = o.query && Object.keys(o.query).length ? o.query : null;
    mostrar("demo"); sync();
  }
  /* URL de una vista para su miniatura: inicio de la app + rol + pantalla (query/hash) + query y ruta propias. */
  function urlVista(v) {
    const a = apps.find((x) => x.id === v.app);
    if (!a) return "";
    const k = v.plataforma && a[v.plataforma] ? v.plataforma : platsApp(a)[0], c = a[k];
    if (!c) return "";
    let u;
    try { u = new URL(c.inicio, base); } catch (e) { return ""; }
    if (!/^https?:$/.test(u.protocol)) return "";
    if (v.rol) u.searchParams.set(c.rolParam || "rol", v.rol);
    const pa = v.pantalla ? (a.pantallas || []).find((x) => x.id === v.pantalla) : null;
    if (pa) Object.keys(pa.query || {}).forEach((x) => u.searchParams.set(x, pa.query[x]));
    Object.keys(v.query || {}).forEach((x) => u.searchParams.set(x, v.query[x]));
    u.searchParams.set(c.marcoParam || "marco", "1");
    const h = v.ruta || (pa && pa.hash);
    if (h) u.hash = String(h).replace(/^#?/, "#");
    return u.href;
  }
  /* Previa de una vista: su URL más la query de miniatura de la fuente (previewQuery). */
  const srcVista = (v, q) => (v && v.app ? urlVista(q ? Object.assign({}, v, { query: Object.assign({}, v.query, q) }) : v) : "");
  const vistaNodo = (vs, n) => { const v = vs[n.vista] || {}; return Object.assign({}, v, { query: Object.assign({}, v.query, n.query), ruta: n.ruta || v.ruta }); };

  /* «junta»: la pestaña absorbe otras secciones, apiladas debajo o como lente que alterna con la principal.
     Los casos junto a historias no se apilan: van dentro de cada historia. */
  const conCasos = (t) => t.seccion === "historias" && (t.junta || []).some((j) => j.seccion === "casos");
  const idJ = (j) => j.id || j.seccion;
  function pintarSeccion(t, dst) {
    const js = (t.junta || []).filter((j) => SECCIONES.includes(j.seccion) && !(conCasos(t) && j.seccion === "casos"));
    if (!js.length) return pintarUna(t, dst);
    const lentes = js.filter((j) => j.como === "lente"), pilas = js.filter((j) => j.como !== "lente");
    const sub = (j) => Object.assign({}, t, { fuente: "", junta: null, titulo: "", sub: "", comunes: undefined }, j, { grupos: j.grupos || t.grupos, junto: true });
    const ops = [["", esc(t.lente || t.etiqueta || t.seccion)]].concat(lentes.map((j) => [idJ(j), esc(j.etiqueta || j.seccion)]));
    if (!ops.some((o) => o[0] === S.lentes[t.id])) S.lentes[t.id] = "";
    dst.innerHTML = (lentes.length ? '<div class="wrap lente-bar"><div class="ancho">' + M.segmento("Ver", ops, S.lentes[t.id], (o) => ({ "data-lente": o[0] })) + "</div></div>" : "") +
      '<div class="junta-0"></div>' + pilas.map((j, i) => '<div class="junta-i" data-i="' + i + '"></div>').join("");
    const main = $(".junta-0", dst), bar = $(".lente-bar", dst);
    const lente = () => { const J = lentes.find((j) => idJ(j) === S.lentes[t.id]); pintarUna(J ? sub(J) : t, main); };
    lente();
    pilas.forEach((j, i) => pintarUna(sub(j), $('.junta-i[data-i="' + i + '"]', dst)));
    if (bar) { M.indicadores(bar); bar.onclick = (e) => { const b = e.target.closest("[data-lente]"); if (!b) return; S.lentes[t.id] = b.dataset.lente; M.activarSegmento(bar, (x) => x.dataset.lente === S.lentes[t.id]); M.indicadores(bar); lente(); }; }
  }
  function pintarUna(t, dst) {
    if (t.seccion === "cambios") return pintarCambios(dst);
    if (t.seccion === "casos") return pintarCasos(dst, t);
    const ruta = fuenteDe(t), nombre = (t.etiqueta || t.seccion).toLowerCase();
    if (!ruta) { dst.innerHTML = M.vacio("Sin " + nombre, "Falta la fuente en <code>proyecto.json</code>"); return; }
    dst.innerHTML = '<div class="wrap"><p class="mu">Cargando…</p></div>';
    const extra = P.docs.vistas ? cargarJSON(P.docs.vistas).catch(() => null) : Promise.resolve(null);
    const cz = conCasos(t) ? Promise.all(apps.map(cargarCasos)).then((a) => [].concat.apply([], a)) : Promise.resolve(null);
    Promise.all([cargarJSON(ruta), extra, cz]).then(([d, cat, cs]) => {
      if (!dst.isConnected) return;
      const o = filtrar(d, t);
      if (t.junto && t.titulo) o.titulo = t.titulo;
      if (t.junto && t.sub) o.sub = t.sub;
      ({ para: secPara, historias: secHistorias, superficie: secSuperficie, flujos: secFlujos, datos: secDatos, tecnica: secTecnica, anexos: secAnexos, responsive: secResponsive })[t.seccion](o, dst, cat, t, cs);
    }).catch(() => { if (dst.isConnected) dst.innerHTML = M.vacio("Sin " + nombre, "No se pudo leer <code>" + esc(ruta) + "</code>"); });
  }

  /* «grupos» en la pestaña deja ver solo esa parte de la fuente (p. ej. una fase), sin partir los archivos. */
  /* «comunes»: false deja solo lo de la fase (sin lo que no trae grupo ni el alcance); "solo", solo lo común. */
  function filtrar(d, t) {
    const solo = t.comunes === "solo", sinComunes = t.comunes === false;
    if ((!t.grupos || !t.grupos.length) && !solo) return d;
    const gs = solo ? [""] : t.grupos, ok = (g) => gs.includes(g || ""), o = Object.assign({}, d);
    /* «porGrupo» cambia título, subtítulo y fondo según la fase de la pestaña. */
    const pg = d.porGrupo && gs.map((g) => d.porGrupo[g]).find(Boolean);
    if (pg) ["titulo", "sub", "fondo"].forEach((k) => { if (pg[k]) o[k] = pg[k]; });
    if (d.grupos) o.grupos = d.grupos.filter((g) => ok(g.id));
    if (d.historias) o.historias = d.historias.filter((h) => ok(h.grupo));
    if (d.vistas && Object.values(d.vistas).every((v) => v && typeof v === "object")) o.vistas = Object.fromEntries(Object.entries(d.vistas).filter(([, v]) => ok(v.grupo)));
    ["trabajos", "entidades", "hallazgos", "decisiones", "abiertos", "secciones"].forEach((k) => { if (Array.isArray(d[k])) o[k] = d[k].filter((x) => (x.grupo ? ok(x.grupo) : !sinComunes)); });
    if (sinComunes) delete o.alcance;
    if (d.grupos && d.grupos.some((g) => g.items)) o.grupos = d.grupos.filter((g) => !g.fase || ok(g.fase));
    return o;
  }
  /* Historias: una sola fuente con el panel; aquí completas, agrupadas y filtradas por rol. */
  /* Recorrido de un caso dentro de su historia: lo que antes era la pestaña Casos (app, plataforma, pasos, pendiente). */
  function recorridoCaso(c) {
    const a = apps.find((x) => x.id === c.app), ps = platsApp(a), ks = lista(c.plataforma).filter((k) => ps.includes(k)), pasos = (c.steps || []).filter((s) => s.body);
    return '<div class="hu-rec"><div class="hu-rec__cab"><span class="hu-rec__t"><b>Recorrido</b> ' + esc(c.titulo) + '</span><span class="mu">' + esc(a ? a.nombre || a.id : c.app) + " · " + pasos.length + (pasos.length === 1 ? " paso" : " pasos") + "</span>" +
      (M.badges(ks.length ? ks : ps) || "") + M.boton("▶ Correr en la demo", { variante: "quiet", attrs: { "data-correr": c.app + "|" + c.id, "nwt-size": "small" } }) + "</div>" +
      (pasos.length ? "<details><summary>Ver los pasos</summary><ol class=\"pasos\">" + pasos.map((s) => "<li>" + esc(s.body) + "</li>").join("") + "</ol></details>" : "") +
      (c.falta ? M.pendiente(c.falta, "Lo que la demo no muestra") : "") + "</div>";
  }
  function secHistorias(d, dst, cat, t, cs) {
    const hs = d.historias || [], gs = d.grupos || [], vs = (cat && cat.vistas) || {};
    if (!hs.length) { dst.innerHTML = M.vacio("Sin historias"); return; }
    const rs = roles.filter((r) => hs.some((h) => h.rol === r.id));
    if (S.hRol && !rs.some((r) => r.id === S.hRol)) S.hRol = "";
    if (S.irHU) S.hRol = ""; /* llegar a una HU desde Casos: sin filtro que la esconda */
    const vis = hs.filter((h) => !S.hRol || !h.rol || h.rol === S.hRol);
    const gT = t && t.grupos && t.grupos.length ? t.grupos : null;
    const casos = cs ? cs.filter((c) => !gT || !c.grupo || gT.includes(c.grupo)) : [];
    const casosDe = (h) => casos.filter((c) => c.id === h.id || (c.hu || []).includes(h.id));
    const deRol = (c) => !S.hRol || rolesApp(apps.find((a) => a.id === c.app)).some((r) => r.id === S.hRol);
    const sueltos = casos.filter((c) => !hs.some((h) => casosDe(h).includes(c)) && deRol(c));
    const crit = (c) => "<li>" + esc(Array.isArray(c) ? "Dado " + c[0] + ", cuando " + c[1] + ", entonces " + c[2] : c) + "</li>";
    const jira = (k) => (M.DEMO.jira ? '<a class="nwt-textlink" href="' + esc(M.DEMO.jira.replace(/\/?$/, "/") + k) + '" target="_blank" rel="noopener">' + esc(k) + " ↗</a>" : "<code>" + esc(k) + "</code>");
    const ir = (h) => (h.vistas || []).filter((id) => vs[id]).map((id) => M.boton(esc(vs[id].titulo || id), { variante: "quiet", attrs: { "data-vista": id, "nwt-size": "small" } })).concat((h.pantallas || []).map((id) => {
      const [ap, ps] = id.includes(":") ? id.split(":") : [(apps.find((a) => (a.pantallas || []).some((x) => x.id === id)) || {}).id, id];
      const a = apps.find((x) => x.id === ap), p = a && (a.pantallas || []).find((x) => x.id === ps);
      return p ? M.boton(esc((p.codigo ? p.codigo + " · " : "") + p.titulo), { variante: "quiet", attrs: { "data-ir": ap + ":" + ps + ":" + (h.rol || ""), "nwt-size": "small" } }) : "";
    })).join("");
    const art = (h) => '<article class="hu-doc" id="hu-' + esc(h.id) + '"><header>' + M.insignia(esc(h.id), "primary", { variante: "quiet", clase: "num" }) + "<h3>" + esc(h.titulo) + "</h3>" +
      (h.rol ? '<span class="mu">' + esc(nomRol(h.rol)) + "</span>" : "") + "</header>" +
      (h.como || h.quiero || h.para ? "<p>" + esc([h.como && "Como " + h.como, h.quiero && "quiero " + h.quiero, h.para && "para " + h.para].filter(Boolean).join(", ")) + ".</p>" : h.texto ? "<p>" + esc(h.texto) + "</p>" : "") +
      ((h.criterios || []).length ? '<h4>Criterios de aceptación</h4><ul>' + h.criterios.map(crit).join("") + "</ul>" : "") +
      ((h.adjuntos || []).length ? '<p class="mu">Adjuntos: ' + h.adjuntos.map(esc).join(" · ") + "</p>" : "") +
      (h.jira || ir(h) ? '<div class="acts">' + (h.jira ? jira(h.jira) : "") + ir(h) + "</div>" : "") + casosDe(h).map(recorridoCaso).join("") + "</article>";
    const orden = gs.map((g) => g.id).concat([...new Set(vis.map((h) => h.grupo || ""))].filter((g) => !gs.some((x) => x.id === g)));
    const bloques = orden.map((g) => { const xs = vis.filter((h) => (h.grupo || "") === g); if (!xs.length) return "";
      const tit = (gs.find((x) => x.id === g) || {}).titulo || (g ? g : "Sin grupo");
      return M.tarjeta(xs.map(art).join(""), { tag: "section", cabeza: "<h2>" + esc(tit) + ' <span class="mu">· ' + xs.length + "</span></h2>" }); }).join("") +
      (sueltos.length ? M.tarjeta(sueltos.map((c) => '<article class="hu-doc"><header>' + M.insignia(esc(c.id), "neutral", { variante: "quiet", clase: "num" }) + "<h3>" + esc(c.titulo) + "</h3></header>" + recorridoCaso(c) + "</article>").join(""),
        { tag: "section", cabeza: '<h2>Otros recorridos <span class="mu">· ' + sueltos.length + '</span></h2><p class="mu">Casos de la demo que no cuelgan de una historia.</p>' }) : "");
    const o = d.origen || {}, nr = casos.length;
    dst.innerHTML = '<div class="wrap sec-doc"><div class="sec-cab"><h1 class="titulo">Historias de usuario</h1>' +
      (o.detalle || o.sincronizado || nr ? '<p class="mu">' + esc(o.detalle || "") + (o.sincronizado ? " · Al " + esc(o.sincronizado) : "") + (nr ? (o.detalle || o.sincronizado ? " · " : "") + nr + (nr === 1 ? " recorrido" : " recorridos") + " para correr en la demo" : "") + "</p>" : "") +
      (rs.length > 1 ? '<div class="ancho">' + M.segmento("Rol", [["", "Todos"]].concat(rs.map((r) => [r.id, esc(r.etiqueta)])), S.hRol || "", (x) => ({ "data-hrol": x[0] })) + "</div>" : "") +
      "</div>" + bloques + "</div>";
    M.indicadores(dst);
    if (S.irHU) { const el = document.getElementById("hu-" + S.irHU); S.irHU = ""; if (el) { el.setAttribute("tabindex", "-1"); el.scrollIntoView({ block: "start" }); el.focus({ preventScroll: true }); } }
    dst.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.hrol != null) { S.hRol = b.dataset.hrol; secHistorias(d, dst, cat, t, cs); }
      else if (b.dataset.correr) { const [ap, id] = b.dataset.correr.split("|"); const c = casos.find((x) => x.app === ap && x.id === id) || { app: ap, id }; correrCaso(c); }
      else if (b.dataset.vista) abrirEnDemo(vs[b.dataset.vista]);
      else if (b.dataset.ir) { const [ap, ps, r] = b.dataset.ir.split(":"); abrirEnDemo({ app: ap, pantalla: ps, rol: r }); }
    };
  }

  /* ── Previas de Superficie, Flujos y Responsive: la captura si existe; si no, la vista en vivo ── */
  /* Un iframe del mismo origen comparte hilo con el marco: se carga de a uno, nunca durante un gesto, y el lejano se descarga. */
  const VIVO = { activas: 1, quieto: 250, espera: 8000 };
  let gestoHasta = 0;
  const gesto = () => { gestoHasta = performance.now() + VIVO.quieto; };
  ["wheel", "scroll", "touchmove"].forEach((ev) => addEventListener(ev, gesto, { capture: true, passive: true }));
  addEventListener("pointermove", (e) => { if (e.buttons) gesto(); }, { capture: true, passive: true });
  const ocioso = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 500 }) : (f) => setTimeout(f, 60);
  /* montar(caja) arma el iframe a su medida; prioridad(caja) ordena la cola (menor, antes). */
  function enVivo(montar, prioridad, alCargar) {
    let cola = [], t = 0;
    const cargando = new Map();
    const tick = () => {
      clearTimeout(t); t = 0;
      const falta = gestoHasta - performance.now();
      if (falta > 0) { t = setTimeout(tick, falta + 30); return; }
      cola = cola.filter((m) => m.isConnected && !$("iframe", m));
      if (prioridad) cola.sort((a, b) => prioridad(a) - prioridad(b));
      while (cargando.size < VIVO.activas && cola.length) {
        const m = cola.shift(), fr = montar(m);
        const fin = () => { if (cargando.get(m) !== fin) return; cargando.delete(m); m.classList.add("prev-ok"); if (alCargar) alCargar(m); ocioso(() => { if (!t) tick(); }); };
        cargando.set(m, fin);
        fr.tabIndex = -1; fr.setAttribute("aria-hidden", "true");
        fr.addEventListener("load", fin, { once: true }); setTimeout(fin, VIVO.espera);
        fr.src = m.dataset.src; m.appendChild(fr);
      }
    };
    return {
      pedir(m) { if (!$("iframe", m) && !cola.includes(m)) cola.push(m); if (!t) tick(); },
      dejar(m) { cola = cola.filter((x) => x !== m); },
      soltar(m) { cola = cola.filter((x) => x !== m); const fr = $("iframe", m); if (!fr) return; const fin = cargando.get(m); if (fin) fin(); fr.remove(); m.classList.remove("prev-ok"); }
    };
  }
  /* Capturas: las escribe `npm run capturas` en proyectos/<id>/capturas/. Clave: URL relativa al marco + tamaño. */
  const marcoUrl = new URL("../", location.href);
  function relMarco(href) {
    const a = new URL(href);
    if (a.origin !== marcoUrl.origin) return a.href;
    const x = a.pathname.split("/"), y = marcoUrl.pathname.split("/").slice(0, -1);
    let i = 0;
    while (i < x.length - 1 && i < y.length && x[i] === y[i]) i++;
    return "../".repeat(y.length - i) + x.slice(i).join("/") + a.search + a.hash;
  }
  const claveCap = (src, w, h) => relMarco(src) + " @" + w + "x" + h;
  const capturas = () => cargarJSON("capturas/capturas.json").catch(() => null);
  /* Pone la captura en la caja; si no hay, devuelve false, y si la imagen falla pasa a «faltar». */
  function conCaptura(cap, m, faltar) {
    const it = cap && cap.items && m.dataset.src && cap.items[claveCap(m.dataset.src, m.dataset.w, m.dataset.h)];
    if (!it) return false;
    const im = new Image();
    im.className = "prev-img"; im.alt = ""; im.decoding = "async"; im.loading = "lazy";
    im.onerror = () => { im.remove(); m.classList.remove("prev-cap"); faltar(m); };
    im.src = new URL("capturas/" + it.img, base).href;
    m.prepend(im); m.classList.add("prev-cap");
    return true;
  }
  /* Cajas en una lista con scroll: se piden a media pantalla y se sueltan a pantalla y media. */
  function previasLista(dst, cajas, montar) {
    const raiz = dst.closest(".docfija");
    const medio = () => { const r = raiz ? raiz.getBoundingClientRect() : { top: 0, height: innerHeight }; return r.top + r.height / 2; };
    const L = enVivo(montar, (m) => { const r = m.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - medio()); });
    const cerca = new IntersectionObserver((es) => es.forEach((x) => (x.isIntersecting ? L.pedir(x.target) : L.dejar(x.target))), { root: raiz, rootMargin: "50% 0px" });
    const lejos = new IntersectionObserver((es) => es.forEach((x) => { if (!x.isIntersecting) L.soltar(x.target); }), { root: raiz, rootMargin: "150% 0px" });
    const vivo = (m) => { $$(".prev-img", m).forEach((x) => x.remove()); m.classList.remove("prev-cap"); cerca.observe(m); lejos.observe(m); };
    const listo = capturas().then((cap) => {
      if (dst.isConnected) cajas.forEach((m) => { if (!m.dataset.src) m.classList.add("sin"); else if (!conCaptura(cap, m, vivo)) vivo(m); });
      return cap;
    });
    return { vivo, listo };
  }

  /* Superficie: el catálogo de vistas, agrupado, con miniatura de cada una. */
  const MINI = { ancho: 1280, alto: 800 };
  /* Una vista móvil se previsualiza a tamaño de teléfono, el ancho del marco (TEL_W). */
  const TEL_PREV = { ancho: TEL_W, alto: 812 };
  const esMovil = (v) => !!v && v.plataforma === "mobile";
  const tamMini = (v) => (esMovil(v) ? TEL_PREV : MINI);
  /* Un color de insignia por rol para que se distinga de quién es cada vista (DC-155). */
  const TEMAS_ROL = ["informative", "positive", "secondary", "caution", "primary", "warning"];
  function secSuperficie(d, dst) {
    const vs = d.vistas || {}, ids = Object.keys(vs), gs = d.grupos || [];
    if (!ids.length) { dst.innerHTML = M.vacio("Sin vistas", "Se declaran en <code>docs/vistas.json</code>"); return; }
    const lista = (t, xs) => ((xs || []).length ? "<h4>" + t + "</h4><ul>" + xs.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" : "");
    const card = (id) => { const v = vs[id], a = apps.find((x) => x.id === v.app), p = v.pantalla && a && (a.pantallas || []).find((x) => x.id === v.pantalla);
      const ri = roles.findIndex((r) => r.id === v.rol), rb = v.rol ? '<span class="sup-rol">' + M.insignia(esc(nomRol(v.rol)), TEMAS_ROL[ri % TEMAS_ROL.length] || "neutral", { variante: "loud" }) + "</span>" : "";
      const meta = [nomApp(v.app) !== (v.rol && nomRol(v.rol)) ? nomApp(v.app) : "", v.plataforma].filter(Boolean);
      const tm = tamMini(v);
      return '<article class="sup-v' + (esMovil(v) ? " sup-v--movil" : "") + '" id="v-' + esc(id) + '"><div class="sup-mini" data-src="' + esc(srcVista(v, d.previewQuery)) + '" data-w="' + tm.ancho + '" data-h="' + tm.alto + '">' + rb + '</div><div class="sup-tx"><header>' +
        (p && p.codigo ? M.insignia(esc(p.codigo), "neutral", { variante: "loud", clase: "num" }) : "") + "<h3>" + esc(v.titulo || id) + "</h3></header>" +
        (meta.length ? '<p class="mu">' + meta.map(esc).join(" · ") + "</p>" : "") +
        (v.para ? "<p>" + esc(v.para) + "</p>" : "") + lista("Contiene", v.contiene) + lista("Acciones", v.acciones) + lista("Estados", v.estados) +
        ((v.hu || []).length ? '<p class="hus">' + v.hu.map((h) => M.insignia(esc(h), "primary", { variante: "quiet", clase: "num" })).join("") + "</p>" : "") +
        '<div class="acts">' + M.boton("Abrir en la demo →", { variante: "quiet", attrs: { "data-vista": id, "nwt-size": "small" } }) + "</div></div></article>"; };
    const orden = gs.map((g) => g.id).concat([...new Set(ids.map((i) => vs[i].grupo || ""))].filter((g) => !gs.some((x) => x.id === g)));
    dst.innerHTML = '<div class="wrap sec-doc"><div class="sec-cab"><h1 class="titulo">Superficie</h1><p class="mu">' + ids.length + " vistas. Cada miniatura muestra la app tal como se ve en la demo.</p></div>" +
      orden.map((g) => { const xs = ids.filter((i) => (vs[i].grupo || "") === g); if (!xs.length) return "";
        return '<section class="sup-g"><h2>' + esc((gs.find((x) => x.id === g) || {}).titulo || g || "Sin grupo") + ' <span class="mu">· ' + xs.length + '</span></h2><div class="sup-grid' + (xs.every((i) => esMovil(vs[i])) ? " sup-grid--movil" : "") + '">' + xs.map(card).join("") + "</div></section>"; }).join("") + "</div>";
    M.indicadores(dst);
    dst.onclick = (e) => { const b = e.target.closest("button[data-vista]"); if (b) abrirEnDemo(vs[b.dataset.vista]); };
    miniaturas(dst);
  }
  function miniaturas(dst) {
    const cajas = $$(".sup-mini", dst);
    const escala = (m) => m.style.setProperty("--k", String(m.clientWidth / +m.dataset.w));
    previasLista(dst, cajas, (m) => { escala(m); const fr = document.createElement("iframe"); fr.title = "Miniatura"; fr.width = m.dataset.w; fr.height = m.dataset.h; return fr; });
    const rs = new ResizeObserver(() => cajas.forEach(escala));
    cajas.forEach((m) => rs.observe(m));
  }

  /* Flujos: lienzo con las vistas (miniaturas), ramas y cruces entre carriles (PLAN-DOCUMENTACION, fase 1). */
/* Un flujo de solo vistas móviles usa nodos verticales a tamaño de teléfono. */
  function geoFx(movil) {
    const g = movil ? { W: 220, SHOT: 476, ANCHO: TEL_PREV.ancho, ALTO: TEL_PREV.alto } : { W: 340, SHOT: 212.5, ANCHO: 1440, ALTO: 900 };
    g.H = 38 + 22 + g.SHOT + 96; g.SX = g.W + 130; g.SY = g.H + 80; g.MIDY = 38 + 22 + g.SHOT / 2;
    return g;
  }
  /* Un nodo sin plataforma (solo ruta) sigue al resto del flujo. */
  const flujoMovil = (f, vs) => { const ps = (f.nodos || []).map((n) => vistaNodo(vs, n).plataforma); return ps.includes("mobile") && !ps.includes("web"); };
  function secFlujos(d, dst, cat) {
    const fl = d.flujos || [], vs = (cat && cat.vistas) || {};
    if (!fl.length) { dst.innerHTML = M.vacio("Sin flujos"); return; }
    if (!fl.some((f) => f.id === S.fxF)) S.fxF = fl[0].id;
    const f = fl.find((x) => x.id === S.fxF), cs = f.carriles || [], movil = flujoMovil(f, (cat && cat.vistas) || {}), FX = geoFx(movil);
    if (S.fxC !== "todos" && !cs.some((c) => c.id === S.fxC)) S.fxC = cs.length > 1 ? "todos" : (cs[0] || {}).id;
    if (S.fxL !== "tecnica") S.fxL = "producto";
    const barra = '<div class="fx-barra">' + (fl.length > 1 ? M.menu("fxFlujo", "Flujo", fl.map((x) => [x.id, x.titulo || x.id]), f.id, "fxf") : "") +
      (cs.length > 1 ? M.segmento("Carril", [["todos", "Todos"]].concat(cs.map((c) => [c.id, esc(c.titulo || c.id)])), S.fxC, (x) => ({ "data-fxc": x[0] })) : "") +
      /* Lente y zoom juntos a la derecha: son controles del lienzo (DC-186). */
      '<div class="fx-der">' + M.segmento("Lente", [["producto", "Producto"], ["tecnica", "Técnica"]], S.fxL, (x) => ({ "data-fxl": x[0] })) +
      '<div class="fx-zoom" role="group" aria-label="Zoom"><button type="button" data-z="-1" aria-label="Alejar">−</button><output>100%</output><button type="button" data-z="1" aria-label="Acercar">+</button><button type="button" class="fx-fit" data-z="0">Ajustar</button></div></div></div>';
    dst.innerHTML = '<div class="fx-sec' + (movil ? " fx-sec--movil" : "") + '">' + barra + '<div class="fx-vp" tabindex="-1" aria-label="Lienzo del flujo"><div class="fx-world"></div></div>' +
      '<p class="fx-st mu" role="status"></p><p class="fx-ayuda mu">Arrastra para moverte · ⌘/Ctrl + rueda para zoom · clic en una vista para abrirla en la demo</p></div>';
    M.indicadores(dst);
    const vp = $(".fx-vp", dst), world = $(".fx-world", dst), st = $(".fx-st", dst), zv = $(".fx-zoom output", dst);
    const T = { s: 1, x: 40, y: 40 };
    let nodos = [], cap = null, capListo = false;
    const dnDe = new Map();
    const L = enVivo((m) => { const fr = document.createElement("iframe"); fr.title = m.dataset.t || "Vista"; fr.width = FX.ANCHO; fr.height = FX.ALTO; return fr; },
      (m) => { const dn = dnDe.get(m), cx = (dn.x + FX.W / 2) * T.s + T.x - vp.clientWidth / 2, cy = (dn.y + FX.H / 2) * T.s + T.y - vp.clientHeight / 2; return cx * cx + cy * cy; },
      () => estado());

    const vistaDe = (n) => vistaNodo(vs, n);
    const cod = (n) => { const v = vs[n.vista] || {}, a = apps.find((x) => x.id === v.app), p = v.pantalla && a && (a.pantallas || []).find((x) => x.id === v.pantalla); return (p && p.codigo) || (v.titulo || n.vista || "").slice(0, 3).toUpperCase(); };

    /* Columnas fijas: «principal» abre columna; «aparte» abre otra junto a su padre; el resto se apila. En «Todos», solo camino y casos. */
    function layout(c, y0, compacto, alias) {
      let lista = (f.nodos || []).filter((n) => n.carril === c.id);
      const by0 = {}, cols = [], colDe = {}, extra = {};
      lista.forEach((n) => { by0[n.id] = n; });
      if (compacto) {
        const vis = (n) => n.camino === "principal" || n.camino === "aparte";
        lista.forEach((n) => { let a = n; while (a && !vis(a)) a = by0[a.de]; a = a || n; alias[c.id + ":" + n.id] = c.id + ":" + a.id; if (a !== n) extra[a.id] = (extra[a.id] || 0) + 1; });
        lista = lista.filter(vis);
      }
      lista.forEach((n) => { if (n.camino === "principal" || !colDe[n.de] && !by0[n.de]) { const k = { key: n.id, items: [n], ini: 0 }; cols.push(k); colDe[n.id] = k; } });
      lista.forEach((n) => {
        if (colDe[n.id]) return;
        const pc = colDe[n.de]; let k = pc;
        if (!pc) return;
        if (n.camino === "aparte") { k = cols.find((x) => x.key === pc.key + "+"); if (!k) { k = { key: pc.key + "+", items: [], ini: 1 }; cols.splice(cols.indexOf(pc) + 1, 0, k); } }
        k.items.push(n); colDe[n.id] = k;
      });
      const out = []; let filas = 0;
      cols.forEach((k, ci) => k.items.forEach((n, ri) => { const r = ri + k.ini; filas = Math.max(filas, r + 1);
        out.push({ gid: c.id + ":" + n.id, c, n, ci, x: ci * FX.SX, y: y0 + r * FX.SY, extra: extra[n.id] || 0 }); }));
      return { nodos: out, alto: filas * FX.SY };
    }
    function info(dn) {
      const n = dn.n;
      if (S.fxL === "tecnica") { const v = vistaDe(n), q = Object.keys(v.query || {}).map((k) => k + "=" + v.query[k]).concat(v.ruta ? [v.ruta] : []);
        return '<div class="nd-info nd-tec"><code>' + esc(q.join(" · ") || n.vista || "") + "</code><p>" + esc(n.tec || "") + "</p></div>"; }
      const tag = n.camino === "principal" ? "" : '<span class="nd-tag">' + (n.camino === "aparte" ? "Caso" : "Variante") + "</span>";
      const hu = (n.hu || []).map((h) => "<span>" + esc(h) + "</span>").join(""), mas = dn.extra ? '<span class="nd-more">+' + dn.extra + (dn.extra === 1 ? " variante" : " variantes") + "</span>" : "";
      return '<div class="nd-info"><p>' + tag + esc(n.d || "") + "</p>" + (hu || mas ? '<div class="nd-hu">' + mas + hu + "</div>" : "") + "</div>";
    }
    function nodoHtml(dn) {
      const n = dn.n, k = cod(n);
      return '<button type="button" class="nd' + (n.camino === "principal" ? "" : " nd--var") + '" data-gid="' + esc(dn.gid) + '" style="left:' + dn.x + "px;top:" + dn.y + 'px" aria-label="' + esc(dn.num + ". " + n.t + " (" + (dn.c.titulo || dn.c.id) + "): abrir en la demo") + '">' +
        '<span class="nd-lbl">' + esc(n.t) + '</span><span class="nd-num" aria-hidden="true">' + dn.num + "</span>" +
        '<span class="nd-win"><span class="nd-bar"><i></i><i></i><i></i><span>' + esc([dn.c.titulo || dn.c.id, k].concat(n.query ? Object.values(n.query) : []).join(" · ")) + "</span></span>" +
        '<span class="nd-shot"><span class="nd-ph"><b>' + esc(k) + "</b>" + esc(n.t) + "</span></span></span>" + info(dn) + "</button>";
    }
    function construir() {
      const todos = S.fxC === "todos", lista = todos ? cs : cs.filter((c) => c.id === S.fxC), alias = {}, lanes = [];
      let y = 0; nodos = [];
      lista.forEach((c) => { if (todos) { lanes.push({ c, y }); y += 110; } const L = layout(c, y, todos, alias); nodos = nodos.concat(L.nodos); y += L.alto + (todos ? 110 : 0); });
      nodos.forEach((dn, i) => { dn.num = i + 1; });
      const by = {}; nodos.forEach((dn) => { by[dn.gid] = dn; });
      const ar = [];
      nodos.forEach((dn) => { if (!dn.n.de) return; const a = by[dn.c.id + ":" + dn.n.de]; if (a) ar.push({ a, b: dn, k: dn.n.camino === "principal" || dn.n.rel === "accion" ? "accion" : "rama", et: dn.n.et }); });
      if (todos) (f.cruces || []).forEach((c, i) => { const a = by[alias[c.de] || c.de], b = by[alias[c.a] || c.a]; if (a && b) ar.push({ a, b, k: "rol", et: c.et, i }); });
      let maxX = 0, maxY = 0; nodos.forEach((dn) => { maxX = Math.max(maxX, dn.x + FX.W); maxY = Math.max(maxY, dn.y + FX.H); });
      const paths = [], lbls = [];
      ar.forEach((e) => { const a = e.a, b = e.b, ay = a.y + FX.MIDY, by2 = b.y + FX.MIDY; let p, lx, ly;
        if (e.k === "rol") { const off = 44 + (e.i % 3) * 14, gy = b.y - 40 - (e.i % 2) * 10, sx = a.x - off, tx = b.x - off;
          p = "M" + a.x + " " + ay + "H" + sx + "V" + gy + "H" + tx + "V" + by2 + "H" + (b.x - 2); lx = Math.abs(tx - sx) < 160 ? tx + 90 : (sx + tx) / 2; ly = gy; }
        else if (a.ci === b.ci) p = "M" + a.x + " " + ay + "H" + (a.x - 24) + "V" + by2 + "H" + (b.x - 2);
        else { p = ay === by2 ? "M" + (a.x + FX.W) + " " + ay + "H" + (b.x - 2) : "M" + (a.x + FX.W) + " " + ay + "H" + (b.x - 26) + "V" + by2 + "H" + (b.x - 2); lx = b.x - 65; ly = by2 - 22; }
        paths.push('<path class="' + e.k + '" d="' + p + '" marker-end="url(#fxm-' + e.k + ')"/>');
        if (e.et && lx != null) lbls.push('<span class="fx-elbl ' + e.k + '" style="left:' + lx + "px;top:" + ly + 'px">' + esc(e.et) + "</span>"); });
      const mk = (k) => '<marker id="fxm-' + k + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="' + k + '" d="M0 0L10 5L0 10z"/></marker>';
      world.innerHTML = '<svg class="fx-edges" width="' + (maxX + 20) + '" height="' + (maxY + 20) + '"><defs>' + mk("accion") + mk("rama") + mk("rol") + "</defs>" + paths.join("") + "</svg>" +
        lanes.map((l) => '<div class="fx-lane" style="top:' + l.y + 'px">' + esc(l.c.titulo || l.c.id) + " <span>" + (f.nodos || []).filter((n) => n.carril === l.c.id).length + " vistas · las variantes están en su carril</span></div>").join("") +
        nodos.map(nodoHtml).join("") + lbls.join("");
      world.style.width = maxX + "px"; world.style.height = maxY + "px";
      nodos.forEach((dn) => {
        dn.el = world.querySelector('[data-gid="' + CSS.escape(dn.gid) + '"]'); dn.shot = $(".nd-shot", dn.el);
        Object.assign(dn.shot.dataset, { src: srcVista(vistaDe(dn.n), d.previewQuery), w: FX.ANCHO, h: FX.ALTO, t: dn.n.t || "" }); dnDe.set(dn.shot, dn);
      });
      ajustar(true);
      capturas().then((c) => {
        cap = c; capListo = true;
        if (!dst.isConnected) return;
        nodos.forEach((dn) => { dn.cap = conCaptura(cap, dn.shot, () => { dn.cap = false; visibles(); }); });
        visibles();
      });
    }
    const estado = () => {
      const n = nodos.length, c = nodos.filter((dn) => dn.cap).length, v = nodos.filter((dn) => dn.shot.classList.contains("prev-ok")).length;
      st.textContent = (c ? c + " de " + n + " vistas en captura" + (cap && cap.fecha ? " del " + cap.fecha : "") + (c < n ? " · " + v + " en vivo" : "") : v + " de " + n + " vistas cargadas") +
        (T.s < .28 && c < n ? " · acerca para ver más" : "");
    };
    /* Cerca (200 px) se pide; a más de una pantalla se descarga; alejado el zoom, no se pide nada nuevo. */
    function visibles() {
      if (!dst.isConnected || !capListo) return;
      const w = vp.clientWidth, h = vp.clientHeight, m = 200, lejos = T.s < .28;
      nodos.forEach((dn) => {
        if (dn.cap || !dn.shot.dataset.src) return;
        const x = dn.x * T.s + T.x, y = dn.y * T.s + T.y, x2 = x + FX.W * T.s, y2 = y + FX.H * T.s;
        if (x2 < -w || x > 2 * w || y2 < -h || y > 2 * h) L.soltar(dn.shot);
        else if (!lejos && x2 > -m && x < w + m && y2 > -m && y < h + m) L.pedir(dn.shot);
        else L.dejar(dn.shot);
      });
      estado();
    }
    let vt = null;
    function aplicar() {
      world.style.transform = "translate(" + T.x + "px," + T.y + "px) scale(" + T.s + ")";
      const g = 40 * T.s; vp.style.backgroundSize = g + "px " + g + "px"; vp.style.backgroundPosition = T.x + "px " + T.y + "px";
      zv.textContent = Math.round(T.s * 100) + "%"; clearTimeout(vt); vt = setTimeout(visibles, 160);
    }
    function zoomEn(k, cx, cy) { const s = Math.min(1.6, Math.max(.08, T.s * k)); k = s / T.s; T.x = cx - (cx - T.x) * k; T.y = cy - (cy - T.y) * k; T.s = s; aplicar(); }
    /* Al entrar se ajusta al ancho para que se distingan las vistas; «Ajustar» muestra el mapa completo. */
    function ajustar(alAncho) {
      const w = parseFloat(world.style.width) || 1, h = parseFloat(world.style.height) || 1, pad = 60;
      let s = Math.min(1, (vp.clientWidth - pad * 2) / w, alAncho === true ? .6 : (vp.clientHeight - pad * 2) / h);
      if (alAncho === true) s = Math.max(s, .3);
      T.s = Math.max(.08, s); T.x = Math.max(pad, (vp.clientWidth - w * T.s) / 2); T.y = pad; aplicar();
    }
    let drag = null, movio = false;
    vp.addEventListener("pointerdown", (e) => { if (e.button > 0) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, tx: T.x, ty: T.y }; movio = false; });
    vp.addEventListener("pointermove", (e) => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!movio && Math.abs(dx) + Math.abs(dy) < 5) return;
      if (!movio) { movio = true; vp.classList.add("is-pan"); try { vp.setPointerCapture(e.pointerId); } catch (x) { /* sin captura */ } }
      T.x = drag.tx + dx; T.y = drag.ty + dy; aplicar(); });
    const fin = (e) => { if (drag && e.pointerId === drag.id) { drag = null; vp.classList.remove("is-pan"); } };
    vp.addEventListener("pointerup", fin); vp.addEventListener("pointercancel", fin);
    vp.addEventListener("wheel", (e) => { e.preventDefault(); const r = vp.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) zoomEn(Math.exp(-e.deltaY * .01), e.clientX - r.left, e.clientY - r.top); else { T.x -= e.deltaX; T.y -= e.deltaY; aplicar(); } }, { passive: false });
    vp.addEventListener("scroll", () => { vp.scrollTop = vp.scrollLeft = 0; });
    /* Con Tab el lienzo sigue al foco. */
    world.addEventListener("focusin", (e) => { const a = e.target.closest(".nd"), dn = a && nodos.find((x) => x.el === a); if (!dn) return;
      const x = dn.x * T.s + T.x, y = dn.y * T.s + T.y;
      if (x < 0 || y < 0 || x + FX.W * T.s > vp.clientWidth || y + FX.H * T.s > vp.clientHeight) { T.x = vp.clientWidth / 2 - (dn.x + FX.W / 2) * T.s; T.y = vp.clientHeight / 2 - (dn.y + FX.H / 2) * T.s; aplicar(); } });
    dst.onclick = (e) => {
      const z = e.target.closest("[data-z]"), b = e.target.closest("button");
      if (z) { const k = +z.dataset.z; return k ? zoomEn(k > 0 ? 1.25 : .8, vp.clientWidth / 2, vp.clientHeight / 2) : ajustar(); }
      if (!b) return;
      if (b.dataset.fxc) { S.fxC = b.dataset.fxc; secFlujos(d, dst, cat); }
      else if (b.dataset.fxl) { S.fxL = b.dataset.fxl; M.activarSegmento($("[data-fxl]", dst).closest(".nwt-tag-group"), (x) => x.dataset.fxl === S.fxL); M.indicadores(dst); nodos.forEach((dn) => { $(".nd-info", dn.el).outerHTML = info(dn); }); }
      else if (b.dataset.gid) { if (movio) { movio = false; return; } const dn = nodos.find((x) => x.gid === b.dataset.gid); if (dn) abrirEnDemo(vistaDe(dn.n)); }
    };
    const sel = $("#fxFlujo", dst); if (sel) sel.addEventListener("change", () => { S.fxF = sel.dataset.valor; S.fxC = ""; secFlujos(d, dst, cat); });
    construir();
  }

  /* ── Secciones de la fase 4 del plan: Para qué existe, Datos, Base técnica, Anexos, Responsive (modelo de una demo previa) ── */
  const md = (x) => esc(x).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>");
  const cab = (tit, sub) => '<div class="sec-cab"><h1 class="titulo">' + esc(tit) + "</h1>" + (sub ? '<p class="mu">' + md(sub) + "</p>" : "") + "</div>";
  const chipsHU = (xs) => ((xs || []).length ? '<p class="hus">' + xs.map((h) => M.insignia(esc(h), "primary", { variante: "quiet", clase: "num" })).join("") + "</p>" : "");
  const botonesVistas = (ids, vs) => (ids || []).filter((id) => vs[id]).map((id) => M.boton(esc(vs[id].titulo || id) + " →", { variante: "quiet", attrs: { "data-vista": id, "nwt-size": "small" } })).join("");
  const irVistas = (dst, vs) => { dst.onclick = (e) => { const b = e.target.closest("button[data-vista]"); if (b && vs[b.dataset.vista]) abrirEnDemo(vs[b.dataset.vista]); }; };

  /* Para qué existe: el trabajo de fondo y los trabajos (JTBD), cada uno con cuándo, quiero, para y cómo sabremos que está bien. */
  /* Mapa: roles × etapas con su ciclo de vida; la etapa cuyo «grupo» filtra la pestaña sale como «Estás aquí». */
  /* «o» viene del recorrido embebido: { etapa, ciclo } mueve «Estás aquí» y marca el estado del ciclo. */
  function mapaHtml(m, t, o) {
    const rs = m.roles || [], es = m.etapas || [], gs = (t && t.grupos) || [];
    if (!rs.length || !es.length) return "";
    const oi = o && o.etapa ? es.findIndex((e) => e.id === o.etapa) : -1;
    const aqui = oi > -1 ? oi : es.findIndex((e) => e.grupo && gs.includes(e.grupo)), cur = es[aqui], cic = oi > -1 ? o.ciclo : "";
    const on = (e, c) => (e === cur && c.id === cic ? ' class="is-on"' : "");
    const pos = (i) => (es[i].fuera ? " is-fuera" : aqui < 0 ? "" : i === aqui ? " is-aqui" : i < aqui ? " is-antes" : " is-despues");
    const chips = (e) => ((e.ciclo || []).length ? '<span class="mapa-ciclo">' + e.ciclo.map((c) => "<span" + on(e, c) + ">" + esc(c.etiqueta) + "</span>").join('<i aria-hidden="true">→</i>') + "</span>" : "");
    const cab = es.map((e, i) => '<th scope="col" class="mapa-e' + pos(i) + '"' + (i === aqui ? ' aria-current="step"' : "") + ">" +
      (i === aqui ? '<span class="mapa-pin' + (oi > -1 ? " is-nuevo" : "") + '">Estás aquí</span>' : e.fuera ? '<span class="mapa-pin mapa-pin--off">Fuera de la demo</span>' : "") +
      '<b><span class="mapa-n">' + (i + 1) + "</span>" + esc(e.etiqueta) + "</b>" + (e.cuando ? '<small>' + esc(e.cuando) + "</small>" : "") + chips(e) + "</th>").join("");
    const filas = rs.map((r) => '<tr><th scope="row">' + esc(r.etiqueta) + "</th>" + es.map((e, i) => '<td class="mapa-e' + pos(i) + '">' + md(((e.hace || {})[r.id]) || "—") + "</td>").join("") + "</tr>").join("");
    let det = "";
    if (cur && (cur.ciclo || []).length && cur.detalle) {
      det = '<h3 class="mapa-h3">Ciclo de vida de ' + esc(cur.etiqueta) + ": qué ve y qué puede cada rol</h3>" +
        '<div class="tw"><table class="mapa-det"><thead><tr><th scope="col">Rol</th>' + cur.ciclo.map((c) => '<th scope="col"' + on(cur, c) + ">" + esc(c.etiqueta) + (c.nota ? "<small>" + esc(c.nota) + "</small>" : "") + "</th>").join("") + "</tr></thead><tbody>" +
        rs.map((r) => '<tr><th scope="row">' + esc(r.etiqueta) + "</th>" + cur.ciclo.map((c) => "<td" + on(cur, c) + ">" + md(((cur.detalle[r.id] || {})[c.id]) || "—") + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
    }
    const donde = cur ? '<p class="mapa-donde">Estás viendo <b>' + esc(cur.etiqueta) + "</b>" + (cur.cuando ? " · " + esc(cur.cuando) : "") + " · etapa " + (aqui + 1) + " de " + es.length + "." + "</p>" : "";
    return M.tarjeta(donde + '<div class="tw"><table class="mapa"><thead><tr><th scope="col"><span class="sr">Rol</span></th>' + cab + "</tr></thead><tbody>" + filas + "</tbody></table></div>" + det,
      { tag: "section", cabeza: "<h2>" + esc(m.titulo || "Mapa del proyecto") + "</h2>" + (m.sub ? '<p class="mu">' + esc(m.sub) + "</p>" : "") });
  }
  /* Recorrido: página embebida que avisa por postMessage { marco: "etapa", etapa, ciclo } y { marco: "alto", alto }. */
  const REC = { frame: null, pintar: null };
  window.addEventListener("message", (e) => {
    const x = e.data;
    if (!REC.frame || !x || typeof x !== "object" || e.source !== REC.frame.contentWindow) return;
    if (x.marco === "alto" && +x.alto > 0) REC.frame.style.height = Math.ceil(+x.alto) + "px";
    else if (x.marco === "etapa" && REC.pintar) REC.pintar({ etapa: String(x.etapa || ""), ciclo: String(x.ciclo || "") });
  });
  function recorridoHtml(r, m, t) {
    const gs = (t && t.grupos) || [], et = ((m && m.etapas) || []).find((e) => e.grupo && gs.includes(e.grupo));
    let src = "", full = "";
    try {
      const u = new URL(r.url, base);
      if (!/^https?:$/.test(u.protocol)) return "";
      if (et) u.searchParams.set("etapa", et.id);
      full = u.href; u.searchParams.set("embed", "1"); src = u.href;
    } catch (e) { return ""; }
    return M.tarjeta('<iframe class="rec-frame" title="' + esc(r.titulo || "Recorrido") + '" src="' + esc(src) + '" style="height:' + (+r.alto || 720) + 'px"></iframe>' +
      '<p class="rec-link"><a class="nwt-textlink" href="' + esc(full) + '" target="_blank" rel="noopener">Abrir la explicación completa ↗</a></p>',
    { tag: "section", cabeza: "<h2>" + esc(r.titulo || "Recorrido") + "</h2>" + (r.sub ? '<p class="mu">' + md(r.sub) + "</p>" : "") });
  }
  function secPara(d, dst, cat, t) {
    const vs = (cat && cat.vistas) || {}, f = d.fondo, ts = d.trabajos || [];
    if (!f && !ts.length && !d.mapa) { dst.innerHTML = M.vacio("Sin trabajos"); return; }
    dst.innerHTML = '<div class="wrap sec-doc">' + cab(d.titulo || "Para qué existe", d.sub) +
      (f ? M.tarjeta("<p>" + md(f.texto || "") + "</p>" + (f.fuente ? '<p class="mu">De: ' + esc(f.fuente) + "</p>" : ""), { tag: "section", cabeza: "<h2>" + esc(f.titulo || "El trabajo de fondo") + "</h2>" }) : "") +
      (d.mapa ? '<div class="mapa-w">' + mapaHtml(d.mapa, t) + "</div>" : "") +
      (d.recorrido && d.recorrido.url ? recorridoHtml(d.recorrido, d.mapa, t) : "") +
      (ts.length ? '<h2 class="sec-h2">' + ts.length + (ts.length === 1 ? " trabajo" : " trabajos") + ' que debe hacer bien</h2><ol class="jtbd">' + ts.map((x) => '<li class="jtbd-t"><h3>' + esc(x.titulo) + "</h3><dl>" +
        (x.cuando ? "<dt>Cuando</dt><dd>" + md(x.cuando) + "</dd>" : "") + (x.quiero ? "<dt>Quiero</dt><dd>" + md(x.quiero) + "</dd>" : "") + (x.para ? "<dt>Para</dt><dd>" + md(x.para) + "</dd>" : "") +
        (x.bien ? "<dt>Lo hacemos bien si</dt><dd>" + md(x.bien) + "</dd>" : "") + "</dl>" + chipsHU(x.hu) +
        (x.vistas && x.vistas.length ? '<div class="acts">' + botonesVistas(x.vistas, vs) + "</div>" : "") + (x.fuente ? '<p class="mu">De: ' + esc(x.fuente) + "</p>" : "") + "</li>").join("") + "</ol>" : "") + "</div>";
    M.indicadores(dst); irVistas(dst, vs);
    const mw = $(".mapa-w", dst);
    REC.frame = $(".rec-frame", dst);
    REC.pintar = mw ? (o) => { mw.innerHTML = mapaHtml(d.mapa, t, o); M.indicadores(mw); } : null;
  }

  /* Datos: entidades con sus campos, obligatoriedad y catálogos. */
  function secDatos(d, dst) {
    const es = d.entidades || [];
    if (!es.length) { dst.innerHTML = M.vacio("Sin datos"); return; }
    const OB = { req: ["Obligatorio", "negative"], opc: ["Opcional", "neutral"], auto: ["Automático", "informative"] };
    dst.innerHTML = '<div class="wrap sec-doc">' + cab(d.titulo || "Datos", d.sub) + es.map((x) => M.tarjeta((x.desc ? "<p>" + md(x.desc) + "</p>" : "") +
      '<div class="tw"><table><thead><tr><th scope="col">Campo</th><th scope="col">Tipo</th><th scope="col">Obligatoriedad</th><th scope="col">Reglas y catálogo</th></tr></thead><tbody>' +
      (x.campos || []).map((c) => { const o = OB[c.obligatorio] || [c.obligatorio || "—", "neutral"];
        return '<tr><th scope="row">' + esc(c.nombre) + "</th><td>" + esc(c.tipo || "—") + "</td><td>" + M.insignia(esc(o[0]), o[1], { size: "small" }) + "</td><td>" + md(c.reglas || c.desc || "—") + "</td></tr>"; }).join("") +
      "</tbody></table></div>" + ((x.relaciones || []).length ? '<p class="rel"><b>Se relaciona con</b> ' + x.relaciones.map(md).join(" · ") + "</p>" : "") + chipsHU(x.hu),
      { tag: "section", cabeza: "<h2>" + (x.id ? "<code>" + esc(x.id) + "</code> " : "") + esc(x.titulo) + "</h2>" })).join("") + "</div>";
    M.indicadores(dst);
  }

  /* Base técnica: alcance, decisiones con su porqué y lo que sigue abierto. */
  function secTecnica(d, dst) {
    const a = d.alcance || {}, ds = d.decisiones || [], ab = d.abiertos || [], ss = d.secciones || [];
    const lista = (xs) => '<ul class="crit">' + xs.map((x) => "<li>" + md(x) + "</li>").join("") + "</ul>";
    /* Secciones libres (arquitectura, almacenamiento, reglas, API…): texto, tabla y lista, en ese orden. */
    const tabla = (t) => '<div class="tw"><table><thead><tr>' + t.cols.map((c) => '<th scope="col">' + esc(c) + "</th>").join("") + "</tr></thead><tbody>" +
      t.filas.map((f) => "<tr>" + f.map((c, i) => (i ? "<td>" + md(String(c)) + "</td>" : '<th scope="row">' + md(String(c)) + "</th>")).join("") + "</tr>").join("") + "</tbody></table></div>";
    const seccion = (x) => M.tarjeta((x.texto ? "<p>" + md(x.texto) + "</p>" : "") + (x.tabla ? tabla(x.tabla) : "") + (x.lista ? lista(x.lista) : "") + (x.fuente ? '<p class="mu">De: ' + esc(x.fuente) + "</p>" : ""),
      { tag: "section", cabeza: "<h2>" + esc(x.titulo) + "</h2>" });
    dst.innerHTML = '<div class="wrap sec-doc">' + cab(d.titulo || "Base técnica", d.sub) +
      ((a.entra || a.no_entra) ? '<div class="dos">' + (a.entra ? M.tarjeta(lista(a.entra), { tag: "section", cabeza: "<h2>Entra</h2>" }) : "") + (a.no_entra ? M.tarjeta(lista(a.no_entra), { tag: "section", cabeza: "<h2>No entra</h2>" }) : "") + "</div>" : "") +
      ss.map(seccion).join("") +
      (ds.length ? M.tarjeta('<ol class="dec">' + ds.map((x) => "<li><h3>" + (x.id ? "<code>" + esc(x.id) + "</code> " : "") + esc(x.titulo) + "</h3><p>" + md(x.texto || "") + "</p>" + (x.fuente ? '<p class="mu">De: ' + esc(x.fuente) + "</p>" : "") + "</li>").join("") + "</ol>", { tag: "section", cabeza: "<h2>Decisiones</h2>" }) : "") +
      (ab.length ? M.tarjeta('<ul class="crit">' + ab.map((x) => "<li><b>" + esc(x.titulo) + ".</b> " + md(x.texto || "") + "</li>").join("") + "</ul>", { tag: "section", cabeza: "<h2>Por confirmar</h2>" }) : "") + "</div>";
    M.indicadores(dst);
  }

  /* Anexos: insumos y enlaces, agrupados. */
  /* Abren en modal los .md y los .html del propio sitio; externos y descargas siguen como estaban. */
  const enModal = (h) => { try { const u = new URL(h, location.href); return /\.md$/i.test(u.pathname) || (u.origin === location.origin && /\.html?$/i.test(u.pathname)); } catch (e) { return false; } };
  function secAnexos(d, dst) {
    const gs = d.grupos || [];
    if (!gs.length) { dst.innerHTML = M.vacio("Sin anexos"); return; }
    const sitio = (r) => (/^https?:/.test(r) ? r : new URL(r, base).href);
    dst.innerHTML = '<div class="wrap sec-doc">' + cab(d.titulo || "Anexos", d.sub) + gs.map((g) => M.tarjeta((g.sub ? '<p class="mu">' + md(g.sub) + "</p>" : "") +
      '<ul class="anx">' + (g.items || []).map((x) => "<li>" + (x.url ? '<a class="nwt-textlink" href="' + esc(sitio(x.url)) + '" target="_blank" rel="noopener"' + (enModal(sitio(x.url)) ? ' data-md="' + esc(x.titulo) + '"' : "") + ">" + esc(x.titulo) + " ↗</a>" : "<b>" + esc(x.titulo) + "</b>") +
        (x.desc ? '<span class="mu">' + md(x.desc) + "</span>" : "") + "</li>").join("") + "</ul>", { tag: "section", cabeza: "<h2>" + esc(g.titulo) + "</h2>" })).join("") + "</div>";
    M.indicadores(dst);
    dst.addEventListener("click", (e) => {
      const a = e.target.closest("a[data-md]");
      if (a && !(e.metaKey || e.ctrlKey || e.shiftKey)) { e.preventDefault(); modalMd(a); }
    });
  }

  /* Inline del anexo: escapa primero, así el .md nunca inyecta HTML; solo enlaces http(s) o relativos. */
  function mdEnLinea(x, url) {
    return x.split(/(`[^`]+`)/).map((t, i) => {
      if (i % 2) return "<code>" + esc(t.slice(1, -1)) + "</code>";
      return esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[^*\w])\*([^*\s](?:[^*]*[^*\s])?)\*(?![*\w])/g, "$1<i>$2</i>")
        .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, tx, h) => {
          try { const u = new URL(h.replace(/&amp;/g, "&"), url); return /^https?:$/.test(u.protocol) ? '<a class="nwt-textlink" href="' + esc(u.href) + '" target="_blank" rel="noopener">' + tx + "</a>" : m; } catch (er) { return m; }
        });
    }).join("");
  }
  function mdBloques(txt, url, hs) {
    const L = txt.replace(/\r/g, "").split("\n"), o = [], en = (x) => mdEnLinea(x, url), fila = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
    const li = /^\s*([-*]|\d+\.)\s+/;
    for (let i = 0; i < L.length;) {
      const l = L[i];
      if (/^\s*$/.test(l)) { i++; continue; }
      let m;
      if (/^```/.test(l)) { const b = []; for (i++; i < L.length && !/^```/.test(L[i]); i++) b.push(L[i]); i++; o.push("<pre><code>" + esc(b.join("\n")) + "</code></pre>"); }
      else if ((m = /^(#{1,4})\s+(.*)$/.exec(l))) { hs && hs.push({ n: m[1].length, l: i }); o.push("<h" + m[1].length + ">" + en(m[2]) + "</h" + m[1].length + ">"); i++; }
      else if (/^\s*([-*_])\1{2,}\s*$/.test(l)) { o.push("<hr>"); i++; }
      else if (/^>/.test(l)) { const b = []; for (; i < L.length && /^>/.test(L[i]); i++) b.push(L[i].replace(/^>\s?/, "")); o.push("<blockquote>" + en(b.join(" ")) + "</blockquote>"); }
      else if (/^\s*\|/.test(l) && /^\s*\|?\s*:?-+/.test(L[i + 1] || "")) {
        const h = fila(l), b = []; for (i += 2; i < L.length && /^\s*\|/.test(L[i]); i++) b.push(fila(L[i]));
        o.push('<div class="md-tabla"><table><thead><tr>' + h.map((c) => "<th>" + en(c) + "</th>").join("") + "</tr></thead><tbody>" + b.map((r) => "<tr>" + r.map((c) => "<td>" + en(c) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>");
      }
      else if (li.test(l)) {
        const ol = /^\s*\d+\./.test(l), b = []; for (; i < L.length && li.test(L[i]); i++) b.push(L[i].replace(li, ""));
        o.push((ol ? "<ol>" : "<ul>") + b.map((x) => "<li>" + en(x) + "</li>").join("") + (ol ? "</ol>" : "</ul>"));
      }
      else { const b = []; for (; i < L.length && !/^\s*$/.test(L[i]) && !/^(```|#{1,4}\s|>|\s*\|)/.test(L[i]) && !li.test(L[i]); i++) b.push(L[i].trim()); o.push("<p>" + en(b.join(" ")) + "</p>"); }
    }
    return o.join("");
  }
  /* Copia al portapapeles con el aviso en el pie; sin permiso del navegador cae a execCommand. */
  function copiarTexto(txt, dlg, ok) {
    const av = $(".md-modal__aviso", dlg), dir = (m) => { av.textContent = m; clearTimeout(av._t); av._t = setTimeout(() => { av.textContent = ""; }, 2200); };
    const viejo = () => { const ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0"; dlg.appendChild(ta); ta.select(); let r = false; try { r = document.execCommand("copy"); } catch (e) { /* sin permiso */ } ta.remove(); return r; };
    const fin = (r) => dir(r ? ok || "Copiado" : "No se pudo copiar");
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => fin(true), () => fin(viejo())); else fin(viejo());
  }
  const iconoCopiar = (t) => '<button type="button" class="cp-sec" aria-label="Copiar la sección «' + esc(t) + '»" title="Copiar sección">' + M.ICON.copy + "</button>";
  /* Los .md de Anexos y los .html del sitio abren en un <dialog> nativo; el enlace queda como alternativa en pestaña nueva. */
  /* Regla del marco (DC-184): todo enlace a un .md se abre en el modal, en cualquier vista. */
  document.addEventListener("click", (e) => {
    const a = e.defaultPrevented ? null : e.target.closest("a[href]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    try { if (!/\.md$/i.test(new URL(a.getAttribute("href"), location.href).pathname)) return; } catch (err) { return; }
    e.preventDefault(); modalMd(a);
  });
  function modalMd(a) {
    const url = new URL(a.getAttribute("href"), location.href).href, titulo = a.dataset.md || a.textContent.replace(/[↗→]/g, "").trim(), html = /\.html?$/i.test(new URL(url).pathname);
    const dlg = document.createElement("dialog");
    dlg.className = "md-modal";
    dlg.setAttribute("aria-labelledby", "mdTit");
    dlg.innerHTML = '<header class="md-modal__cab"><h2 id="mdTit">' + esc(titulo) + "</h2>" + M.botonIcono(M.ICON.x, "Cerrar", { attrs: { "data-cerrar": "" } }) + "</header>" +
      '<div class="md-modal__cuerpo md-doc" tabindex="0"><p class="mu">Cargando…</p></div>' +
      '<footer class="md-modal__pie"><div class="md-modal__acc">' +
      M.boton(M.ICON.down + " Descargar", { variante: "quiet", href: url, attrs: { download: true, "nwt-size": "small" } }) +
      M.boton(M.ICON.copy + " Copiar todo", { variante: "quiet", attrs: { "data-copiar": "", "nwt-size": "small" } }) +
      '<span class="md-modal__aviso mu" role="status" aria-live="polite"></span></div>' +
      '<a class="nwt-textlink" href="' + esc(url) + '" target="_blank" rel="noopener">Abrir en pestaña nueva ↗</a></footer>';
    document.body.appendChild(dlg);
    const cu = $(".md-modal__cuerpo", dlg);
    let todo = () => "", sec = () => "";
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg || e.target.closest("[data-cerrar]")) dlg.close();
      else if (e.target.closest("[data-copiar]")) copiarTexto(todo(), dlg);
      else { const b = e.target.closest(".cp-sec"); if (b) copiarTexto(sec(b), dlg, "Sección copiada"); }
    });
    dlg.addEventListener("close", () => { dlg.remove(); a.isConnected && a.focus(); });
    dlg.showModal();
    if (html) {
      cu.classList.add("md-modal__cuerpo--marco");
      cu.innerHTML = '<iframe title="' + esc(titulo) + '" src="' + esc(url) + '"></iframe>';
      const fr = $("iframe", cu);
      todo = () => { try { return fr.contentDocument.body.innerText; } catch (e) { return ""; } };
      /* Botones de sección dentro del iframe (mismo origen), con estilos inline: no se toca el archivo del anexo. */
      fr.addEventListener("load", () => {
        try {
          const d = fr.contentDocument, rs = getComputedStyle(document.documentElement), st = d.createElement("style");
          ["--line", "--ink", "--card", "--mut", "--r-sm"].forEach((v) => d.documentElement.style.setProperty(v, rs.getPropertyValue(v)));
          st.textContent = ".cp-sec{margin-left:8px;padding:2px 4px;border:1px solid var(--line);border-radius:var(--r-sm);background:var(--card);color:var(--mut);cursor:pointer;vertical-align:middle;line-height:0;opacity:0}" +
            "h2:hover>.cp-sec,h3:hover>.cp-sec,.cp-sec:focus-visible{opacity:1}.cp-sec:focus-visible{outline:2px solid var(--ink);outline-offset:2px}@media print{.cp-sec{display:none}}";
          d.head.appendChild(st);
          $$("h2, h3", d.body).forEach((h) => h.insertAdjacentHTML("beforeend", iconoCopiar(h.textContent.trim())));
          d.addEventListener("click", (e) => { const b = e.target.closest(".cp-sec"); if (b) copiarTexto(sec(b), dlg, "Sección copiada"); });
          sec = (b) => {
            const h = b.parentElement, n = +h.tagName[1], hs = [].slice.call(d.body.querySelectorAll("h1,h2,h3,h4,h5,h6")), sig = hs.slice(hs.indexOf(h) + 1).find((x) => +x.tagName[1] <= n);
            const r = d.createRange(), tmp = d.createElement("div");
            r.setStartBefore(h); sig ? r.setEndBefore(sig) : r.setEndAfter(d.body.lastChild);
            /* innerText de una copia fuera de pantalla: conserva los saltos de línea sin depender de la selección. */
            tmp.style.cssText = "position:fixed;left:-9999px;top:0;width:" + d.body.clientWidth + "px";
            tmp.appendChild(r.cloneContents()); d.body.appendChild(tmp); const t = tmp.innerText.trim(); tmp.remove(); return t;
          };
        } catch (e) { /* otro origen: sin botones de sección */ }
      });
      return;
    }
    let fuente = [];
    todo = () => fuente.join("\n");
    fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then((t) => {
        const hs = []; fuente = t.replace(/\r/g, "").split("\n");
        cu.innerHTML = mdBloques(t, url, hs);
        $$("h1, h2, h3, h4", cu).forEach((h, k) => { h.dataset.k = k; if (h.tagName === "H2" || h.tagName === "H3") h.insertAdjacentHTML("beforeend", iconoCopiar(h.textContent)); });
        sec = (b) => { const k = +b.parentElement.dataset.k, sig = hs.slice(k + 1).find((x) => x.n <= hs[k].n); return fuente.slice(hs[k].l, sig ? sig.l : fuente.length).join("\n").trim(); };
      })
      .catch(() => { cu.innerHTML = '<p class="mu">No se pudo cargar el documento. Use «Abrir en pestaña nueva».</p>'; });
  }

  /* Responsive: cada vista a los anchos declarados, con su nota y los hallazgos. k y alto = .rsp-mini en marco.css. */
  const RSP = { k: .22, alto: 260, anchos: [375, 768, 1280] };
  RSP.h = Math.round(RSP.alto / RSP.k);
  function secResponsive(d, dst, cat, t) {
    const gs = t && t.grupos, vs = (cat && cat.vistas) || {}, ids = Object.keys(d.vistas || {}).filter((id) => vs[id] && (!gs || gs.includes(vs[id].grupo))), an = d.anchos || RSP.anchos, hz = d.hallazgos || [];
    const TIPO = { rompe: ["Rompe", "negative"], variante: ["Variante", "informative"], ajuste: ["Ajuste", "caution"] };
    /* previas: false deja cada vista con su nota y «Abrir en la demo», sin miniaturas. */
    const conPrevias = d.previas !== false;
    const fila = (id) => '<section class="rsp-v"><header><h3>' + esc(vs[id].titulo || id) + '</h3><span class="mu">' + md(d.vistas[id] || "") + "</span>" +
      '<span class="rsp-acc">' + (conPrevias ? M.boton("Ver en vivo", { variante: "quiet", attrs: { "data-vivo": "", "nwt-size": "small", hidden: true } }) : "") +
      M.boton("Abrir en la demo →", { variante: "quiet", attrs: { "data-vista": id, "nwt-size": "small" } }) + "</span></header>" +
      (conPrevias ? '<div class="rsp-anchos">' + an.map((w) => '<figure style="--w:' + w + '"><div class="rsp-mini" data-src="' + esc(srcVista(vs[id], d.previewQuery)) + '" data-w="' + w + '" data-h="' + RSP.h + '"></div><figcaption class="mu">' + w + " px</figcaption></figure>").join("") + "</div>" : "") + "</section>";
    dst.innerHTML = '<div class="wrap sec-doc">' + cab(d.titulo || "Responsive", (d.sub || "") + (d.fecha ? " Medido el " + d.fecha + "." : "")) +
      (hz.length ? M.tarjeta('<ul class="cambios">' + hz.map((h) => { const t2 = TIPO[h.tipo] || [h.tipo, "neutral"];
        return "<li>" + M.insignia(esc(t2[0]), t2[1]) + '<span class="cuerpo"><span>' + (h.id ? "<code>" + esc(h.id) + "</code> " : "") + esc(h.titulo) + (h.estado ? ' <span class="mu">· ' + esc(h.estado) + "</span>" : "") + "</span>" + (h.que ? '<span class="detalle mu">' + md(h.que) + "</span>" : "") + "</span></li>"; }).join("") + "</ul>", { tag: "section", cabeza: "<h2>Hallazgos</h2>" }) : "") +
      (ids.length ? ids.map(fila).join("") : M.vacio("Sin vistas medidas")) + "</div>";
    M.indicadores(dst); irVistas(dst, vs);
    if (!conPrevias) return;
    /* En vivo, al ancho real de cada dispositivo reducido a su caja. */
    const pv = previasLista(dst, $$(".rsp-mini", dst), (m) => {
      const w = +m.dataset.w, k = m.clientWidth / w, fr = document.createElement("iframe");
      fr.title = "Vista a " + w + " px"; fr.width = w; fr.height = Math.round(m.clientHeight / k); fr.style.transform = "scale(" + k + ")";
      return fr;
    });
    pv.listo.then(() => $$(".rsp-v", dst).forEach((s) => { const b = $("[data-vivo]", s); if (b) b.hidden = !$(".prev-cap", s); }));
    const ir = dst.onclick;
    dst.onclick = (e) => {
      const b = e.target.closest("[data-vivo]");
      if (!b) return ir(e);
      $$(".rsp-mini.prev-cap", b.closest(".rsp-v")).forEach(pv.vivo); b.hidden = true;
    };
  }

  /* Para `npm run capturas`: todas las previas del proyecto con su clave, sin pintar nada. */
  window.MarcoCapturas = {
    async lista() {
      const cat = P.docs && P.docs.vistas ? await cargarJSON(P.docs.vistas).catch(() => null) : null, vs = (cat && cat.vistas) || {};
      const out = new Map(), add = (src, w, h) => { if (src) out.set(claveCap(src, w, h), { clave: claveCap(src, w, h), src, w, h }); };
      const ts = [];
      ((P.docs && P.docs.fases) || []).forEach((f) => (f.pestanas || []).forEach((t) => ts.push(t, ...(t.junta || []))));
      for (const t of ts) {
        const ruta = ["flujos", "responsive", "superficie"].includes(t.seccion) && fuenteDe(t), d = ruta && (await cargarJSON(ruta).catch(() => null));
        if (!d) continue;
        if (t.seccion === "flujos") (d.flujos || []).forEach((f) => { const g = geoFx(flujoMovil(f, vs)); (f.nodos || []).forEach((n) => add(srcVista(vistaNodo(vs, n), d.previewQuery), g.ANCHO, g.ALTO)); });
        else if (t.seccion === "responsive") { if (d.previas !== false) Object.keys(d.vistas || {}).forEach((id) => (d.anchos || RSP.anchos).forEach((w) => add(srcVista(vs[id], d.previewQuery), w, RSP.h))); }
        else Object.values(d.vistas || {}).forEach((v) => { const tm = tamMini(v); add(srcVista(v, d.previewQuery), tm.ancho, tm.alto); });
      }
      return [...out.values()];
    }
  };

  /* Fase como popover NwtDropdown y no select nativo (DC-152): título compacto con su lista. */
  function faseDD(fs, f) {
    return '<div class="nwt-dropdown fase-dd"><button type="button" class="fase-btn" id="faseBtn" aria-haspopup="listbox" aria-expanded="false" aria-controls="faseLista" data-foco="fase">' +
      "<span>" + esc(f.nombre || f.id) + '</span><span class="fase-chev" aria-hidden="true">' + M.ICON.chev + "</span></button>" +
      '<div class="nwt-dropdown__list nwt-dropdown__list--bottom" id="faseLista" hidden><ul class="nwt-dropdown__options" role="listbox" aria-label="Fase">' +
      fs.map((x) => '<li class="nwt-dropdown__option" role="option" tabindex="-1" data-fasev="' + esc(x.id) + '" aria-selected="' + (x === f) + '"><span class="fase-op"><b>' + esc(x.nombre || x.id) + "</b>" + (x.titulo ? '<span class="mu">' + esc(x.titulo) + "</span>" : "") + "</span></li>").join("") + "</ul></div></div>";
  }
  function faseEventos() {
    const b = $("#faseBtn"), l = $("#faseLista");
    if (!b || !l) return;
    const ops = () => Array.from(l.querySelectorAll("[data-fasev]"));
    const abrirL = (on) => { l.hidden = !on; b.setAttribute("aria-expanded", String(on)); b.classList.toggle("abierto", on); if (on) (l.querySelector('[aria-selected="true"]') || ops()[0]).focus(); };
    const elegir = (v) => { abrirL(false); if (v && v !== S.f) { S.f = v; S.d = ""; conFoco(pintarDocs); sync(); } b.isConnected && b.focus(); };
    b.addEventListener("click", () => abrirL(l.hidden));
    b.addEventListener("keydown", (e) => { if (e.key === "ArrowDown") { e.preventDefault(); abrirL(true); } });
    l.addEventListener("click", (e) => { const o = e.target.closest("[data-fasev]"); if (o) elegir(o.dataset.fasev); });
    l.addEventListener("keydown", (e) => {
      const os = ops(), i = os.indexOf(document.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); os[(i + (e.key === "ArrowDown" ? 1 : -1) + os.length) % os.length].focus(); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (i > -1) elegir(os[i].dataset.fasev); }
      else if (e.key === "Escape" || e.key === "Tab") { abrirL(false); if (e.key === "Escape") b.focus(); }
    });
    document.addEventListener("click", function fuera(e) { if (!b.isConnected) return document.removeEventListener("click", fuera); if (!e.target.closest(".fase-dd")) abrirL(false); });
  }

  /* ── Vista Documentación ── */
  /* Pestañas con desborde (DC-172): sin barra de scroll, con saltos al extremo y por pasos. */
  const dtNav = (lado) => '<div class="dt-nav" data-lado="' + lado + '" hidden>' + (lado === "i"
    ? M.botonIcono(M.ICON.chevI, "Ir al inicio de las pestañas", { attrs: { "data-nav": "inicio", "nwt-size": "small" } })
    : M.botonIcono(M.ICON.chevD, "Ir al final de las pestañas", { attrs: { "data-nav": "final", "nwt-size": "small" } })) + "</div>";
  function controlesTabs() {
    const w = $(".dt-w", vista), dt = $(".dt", vista);
    if (!w || !dt) return;
    const act = $("[aria-selected='true'], .nwt-tabs__tab--active", dt);
    if (act) act.scrollIntoView({ inline: "nearest", block: "nearest" });
    const max = () => dt.scrollWidth - dt.clientWidth;
    const pinta = () => {
      const des = max() > 1;
      $$(".dt-nav", w).forEach((n) => { n.hidden = !des; n.classList.toggle("dt-nav--off", n.dataset.lado === "i" ? dt.scrollLeft <= 1 : dt.scrollLeft >= max() - 1); });
    };
    const ir = (x) => dt.scrollTo({ left: x, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    w.addEventListener("click", (e) => {
      const b = e.target.closest("[data-nav]"); if (!b) return;
      const k = b.dataset.nav;
      ir(k === "inicio" ? 0 : max());
    });
    /* Rueda vertical → horizontal, proporcional a deltaY y sin suavizado: el gesto manda (DC-176). */
    dt.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || max() <= 1) return;
      const f = e.deltaMode === 1 ? 16 : 1, x = dt.scrollLeft, n = Math.max(0, Math.min(max(), x + e.deltaY * f));
      if (n !== x) { e.preventDefault(); dt.scrollLeft = n; }
    }, { passive: false });
    dt.addEventListener("scroll", pinta, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(pinta).observe(dt);
    pinta();
  }

  function pintarDocs() {
    const fs = (P.docs && P.docs.fases) || [];
    vista.className = "vista docs";
    const f = fs.find((x) => x.id === S.f) || fs.find((x) => x.actual) || fs[0] || { id: "", nombre: "Documentación" };
    /* Una pestaña con «final» va después de las fijas y alineada a la derecha (DC-163). */
    const ps = f.pestanas || [], ts = ps.filter((x) => !x.final).concat(fijasDe(ps).map((x) => ({ id: x[0], etiqueta: x[1], fija: true })), ps.filter((x) => x.final));
    /* Un enlace a una sección absorbida (p. ej. ?d=casos) abre la pestaña que la junta, con su lente si la tiene. */
    const host = !ts.some((x) => x.id === S.d) && ts.find((x) => (x.junta || []).some((j) => idJ(j) === S.d));
    if (host) { const j = host.junta.find((x) => idJ(x) === S.d); if (j.como === "lente") S.lentes[host.id] = idJ(j); S.d = host.id; }
    const t = ts.find((x) => x.id === S.d) || ts[0];
    let dest = "";
    const sec = t && SECCIONES.includes(t.seccion);
    if (t && !t.fija && !sec) {
      try {
        const u = new URL(t.url, base), i = String(t.id).indexOf("#");
        if (!u.hash && i > -1) u.hash = String(t.id).slice(i);
        if (S.docHash && t.id === "flujos") { u.hash = S.docHash; S.docHash = ""; }
        if (/^https?:$/.test(u.protocol)) dest = u.href;
      } catch (e) { /* sin url válida */ }
    }
    const num = (x, i) => M.insignia(String(i + 1).padStart(2, "0"), x === t ? "primary" : "neutral", { size: "small", variante: x === t ? "loud" : "quiet", clase: "num" });
    vista.innerHTML = '<div class="doc nwt-subheader"><div class="fase">' +
      (fs.length > 1 ? faseDD(fs, f) : "<b>" + esc(f.nombre || f.id) + "</b>") +
      (f.titulo ? '<span class="fase__s">' + esc(f.titulo) + "</span>" : "") + "</div>" + M.divisor(true) + '<div class="dt-w">' + dtNav("i") + '<div class="dt">' +
      /* Las «final» son del proyecto, no de la secuencia de la fase: van sin número. */
      M.pestanas("Documentación", ts.map((x, i) => [x.id, x.etiqueta || x.id, x.final ? "" : num(x, i)]), t ? t.id : "", "d") + "</div>" + dtNav("d") + "</div></div>" +
      (t && (t.fija || sec) ? '<div class="docfija" id="docFija"></div>' : dest ? '<iframe class="docframe" title="' + esc((t && t.etiqueta) || "Documentación") + '" src="' + esc(dest) + '"></iframe>' : M.vacio("Sin pestañas"));
    if (t && t.fija) { S.d = t.id; ({ casos: pintarCasos, roles: pintarRoles, cambios: pintarCambios })[t.id]($("#docFija")); }
    else if (sec) { S.d = t.id; pintarSeccion(t, $("#docFija")); }
    ts.filter((x) => x.final).forEach((x) => { const bt = $('.dt button[data-d="' + x.id + '"]', vista); if (bt) bt.classList.add("tab-final"); });
    /* «transversal»: no depende de la fase; la primera lleva un divisor a su izquierda (DC-188). */
    ts.filter((x) => x.transversal).forEach((x, i) => { const bt = $('.dt button[data-d="' + x.id + '"]', vista); if (bt) bt.classList.add("tab-transv", ...(i ? [] : ["tab-transv--1"])); });
    M.indicadores(vista);
    faseEventos();
    controlesTabs();
    $(".dt", vista).addEventListener("click", (e) => { const b = e.target.closest("button[data-d]"); if (b) { S.d = b.dataset.d; conFoco(pintarDocs); sync(); } });
    sim.grupos = []; sim.visto = false;
    if (t && !t.fija && !sec) pintarPanelDoc(); else abrir(false);
    cfgDisponible();
  }

  /* ── Arranque ── */
  try { localStorage.removeItem("marco-pnl-compacto"); } catch (e) { /* sin almacenamiento */ }
  if (apps.length) { S.app = (apps.find((a) => a.id === Q.get("app")) || apps[0]).id; ajustarApp(true); }
  mostrar(VISTAS.some((x) => x[0] === Q.get("v")) ? Q.get("v") : "demo");
  if (S.modo) presentar(true, true);
})();
