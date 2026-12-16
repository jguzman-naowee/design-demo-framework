/* Utilidades del marco. Lee window.DEMO y window.PROYECTOS (los genera scripts/registrar.mjs).
   El markup de cada pieza es el de sdk-frontend-foundations (clases nwt-*); ver docs/SDK.md. */
(() => {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const svg = (inner, cls) => '<svg' + (cls ? ' class="' + cls + '"' : "") + ' viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + "</svg>";
  const ICON = {
    chev: svg('<path d="M6 9l6 6 6-6"/>'),
    copy: svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>'),
    down: svg('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'),
    chevI: svg('<path d="M15 6l-6 6 6 6"/>'),
    chevD: svg('<path d="M9 6l6 6-6 6"/>'),
    globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>'),
    sliders: svg('<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="9" cy="7" r="2.2"/><circle cx="15" cy="17" r="2.2"/>'),
    out: svg('<path d="M7 17 17 7M8 7h9v9"/>'),
    x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7"/>'),
    guion: svg('<path d="M7 12h10"/>'),
    calendario: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>'),
    "calendario-reloj": svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/><circle cx="12" cy="15.5" r="2.5"/><path d="M12 14.6v1.1l.8.5"/>'),
    "calendario-dia": svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/><circle cx="12" cy="15.5" r="1.6" fill="currentColor"/>'),
    "calendario-check": svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M9.5 15.5l1.8 1.8 3.4-3.6"/>')
  };
  const DEMO = Object.assign({ nombre: "Demo", cliente: "" }, window.DEMO);
  const ini = DEMO.iniciales || String(DEMO.nombre).split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const attrs = (o) => Object.keys(o || {}).filter((k) => o[k] != null && o[k] !== false).map((k) => " " + k + (o[k] === true ? "" : '="' + esc(o[k]) + '"')).join("");

  /* NwtButton: variante "" (loud), "quiet" o "mute"; con href sale <a>. Tamaño por defecto (48 px). */
  const boton = (html, o) => {
    o = o || {};
    const a = Object.assign({ class: "nwt-button" + (o.clase ? " " + o.clase : ""), "nwt-variant": o.variante || null }, o.attrs);
    const dentro = '<span class="nwt-button__content">' + html + "</span>";
    if (o.href != null) return "<a" + attrs(Object.assign(a, { href: o.href })) + ">" + dentro + "</a>";
    return '<button type="button"' + attrs(Object.assign(a, { disabled: !!o.disabled })) + ">" + dentro + "</button>";
  };
  /* NwtIconButton (solo icono). La etiqueta va en aria-label. */
  const botonIcono = (icono, etiqueta, o) =>
    '<span class="nwt-icon-button" nwt-variant="' + ((o && o.variante) || "mute") + '"><button type="button" class="nwt-icon-button__content"' + attrs(Object.assign({ "aria-label": etiqueta }, o && o.attrs)) + ">" + icono + "</button></span>";
  /* NwtBadge: tema del SDK (informative, caution, neutral, primary…) y variante quiet por defecto. */
  const insignia = (html, tema, o) => {
    o = o || {};
    return '<span class="nwt-badge' + (o.clase ? " " + o.clase : "") + '" nwt-size="' + (o.size || "medium") + '"' + (tema ? ' nwt-theme="' + tema + '"' : "") +
      (o.variante === "loud" ? "" : ' nwt-variant="' + (o.variante || "quiet") + '"') + '><span class="nwt-badge__content"><span class="nwt-badge__label">' + html + "</span></span></span>";
  };
  /* NwtTagGroup: segmentado de texto. opts = [[valor, etiqueta]]; la píldora la ubica Marco.indicadores(). */
  const segmento = (etiqueta, opts, actual, extra) =>
    '<div class="nwt-tag-group" nwt-size="large"><div class="nwt-tag-group__track" role="group" aria-label="' + esc(etiqueta) + '"><span class="nwt-tag-group__pill" aria-hidden="true"></span>' +
    opts.map((o) => {
      const on = String(actual) === String(o[0]);
      return '<button type="button" class="nwt-tag-group__tag' + (on ? " nwt-tag-group__tag--active" : "") + '" aria-pressed="' + on + '"' + attrs(extra ? extra(o) : null) + ">" + o[1] + "</button>";
    }).join("") + "</div></div>";
  const activarSegmento = (raiz, prueba) => [].forEach.call(raiz.querySelectorAll(".nwt-tag-group__tag"), (b) => {
    const on = !!prueba(b);
    b.classList.toggle("nwt-tag-group__tag--active", on);
    b.setAttribute("aria-pressed", String(on));
  });
  /* NwtSelect dentro de NwtInputBox. El foco lo marca el listener de abajo, como hace el SDK en React. */
  const selector = (id, etiqueta, opts, actual, foco) =>
    '<div class="nwt-select" nwt-size="large"><div class="nwt-input-box"><div class="nwt-input-box__content"><div class="nwt-input-box__control"><div class="nwt-select__content">' +
    '<select class="nwt-select__input" id="' + id + '" aria-label="' + esc(etiqueta) + '"' + (foco ? ' data-foco="' + esc(foco) + '"' : "") + ">" +
    opts.map((o) => '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(actual) ? " selected" : "") + ">" + esc(o[1]) + "</option>").join("") +
    '</select><span class="nwt-select__chevron" aria-hidden="true">' + ICON.chev + "</span></div></div></div></div></div>";
  /* NwtDropdown de una opción: lista emergente del SDK en vez del <select> nativo. Avisa con «change» en la raíz; el valor va en data-valor. */
  const menu = (id, etiqueta, opts, actual, foco) => {
    const cur = opts.find((o) => String(o[0]) === String(actual)) || opts[0] || ["", ""];
    return '<div class="nwt-dropdown mnu" id="' + id + '" nwt-size="large" data-valor="' + esc(cur[0]) + '"><div class="nwt-input-box"><div class="nwt-input-box__content"><div class="nwt-input-box__control">' +
      '<button type="button" class="nwt-dropdown__content mnu-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="' + esc(etiqueta) + ": " + esc(cur[1]) + '"' + (foco ? ' data-foco="' + esc(foco) + '"' : "") + '><span class="mnu-tx">' + esc(cur[1]) + '</span><span class="mnu-chev" aria-hidden="true">' + ICON.chev + "</span></button></div></div></div>" +
      '<div class="nwt-dropdown__list nwt-dropdown__list--bottom" hidden><ul class="nwt-dropdown__options" role="listbox" aria-label="' + esc(etiqueta) + '">' +
      opts.map((o) => '<li class="nwt-dropdown__option" role="option" tabindex="-1" data-v="' + esc(o[0]) + '" aria-selected="' + (o === cur) + '"><span>' + esc(o[1]) + "</span></li>").join("") + "</ul></div></div>";
  };
  const menuAbrir = (m, on) => {
    const l = m.querySelector(".nwt-dropdown__list"), b = m.querySelector(".mnu-btn");
    l.hidden = !on; b.setAttribute("aria-expanded", String(on)); b.classList.toggle("abierto", on);
    if (on) (l.querySelector('[aria-selected="true"]') || l.querySelector("li")).focus();
  };
  const menuElegir = (m, li) => { m.dataset.valor = li.dataset.v; menuAbrir(m, false); m.querySelector(".mnu-btn").focus(); m.dispatchEvent(new Event("change", { bubbles: true })); };
  document.addEventListener("click", (e) => {
    const m = e.target.closest && e.target.closest(".mnu");
    document.querySelectorAll(".mnu").forEach((x) => { if (x !== m) menuAbrir(x, false); });
    if (!m) return;
    const li = e.target.closest("li[data-v]");
    if (li) menuElegir(m, li);
    else if (e.target.closest(".mnu-btn")) menuAbrir(m, m.querySelector(".nwt-dropdown__list").hidden);
  });
  document.addEventListener("keydown", (e) => {
    const m = e.target.closest && e.target.closest(".mnu");
    if (!m) return;
    const lis = [...m.querySelectorAll("li")], i = lis.indexOf(e.target), abierto = !m.querySelector(".nwt-dropdown__list").hidden;
    if (e.key === "Escape" && abierto) { e.preventDefault(); e.stopPropagation(); menuAbrir(m, false); m.querySelector(".mnu-btn").focus(); }
    else if (e.key === "Tab" && abierto) menuAbrir(m, false);
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!abierto) menuAbrir(m, true); else lis[Math.max(0, Math.min(lis.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))].focus(); }
    else if ((e.key === "Enter" || e.key === " ") && i >= 0) { e.preventDefault(); menuElegir(m, lis[i]); }
  });
  /* NwtTabs. items = [[id, etiqueta, htmlExtra]]; el activo lleva la clase del SDK y aria-current. */
  const pestanas = (etiqueta, items, actual, dato) =>
    '<nav class="nwt-tabs" aria-label="' + esc(etiqueta) + '"><div class="nwt-tabs__list"><div class="nwt-tabs__divider"></div>' +
    items.map((x) => {
      const on = x[0] === actual;
      return '<button type="button" class="nwt-tabs__tab nwt-tabs__tab--auto' + (on ? " nwt-tabs__tab--active" : "") + '" data-' + dato + '="' + esc(x[0]) + '" data-foco="' + dato + ":" + esc(x[0]) + '"' + (on ? ' aria-current="page"' : "") +
        '><span class="nwt-tabs__label">' + (x[2] || "") + '<span class="nwt-tabs__label-text">' + esc(x[1]) + "</span></span></button>";
    }).join("") + '<div class="nwt-tabs__indicator"></div></div></nav>';
  const activarPestana = (nav, valor, dato) => [].forEach.call(nav.querySelectorAll(".nwt-tabs__tab"), (b) => {
    const on = b.dataset[dato] === valor;
    b.classList.toggle("nwt-tabs__tab--active", on);
    if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  });
  /* NwtEmptyState. */
  const vacio = (titulo, desc, accion) =>
    '<div class="nwt-empty-state"><div class="nwt-empty-state__container"><div class="nwt-empty-state__content"><h2 class="nwt-empty-state__title">' + esc(titulo) + "</h2>" +
    (desc ? '<p class="nwt-empty-state__description">' + desc + "</p>" : "") + (accion || "") + "</div></div></div>";
  /* NwtAlert en tema warning: lo que un caso aún no hace (regla 6). */
  const pendiente = (texto, etiqueta) => '<div class="nwt-alert nwt-alert--visible falta" nwt-theme="warning"><div class="nwt-alert__content"><span class="nwt-alert__label"><b>' + esc(etiqueta || "Pendiente") + ':</b> ' + esc(texto) + "</span></div></div>";
  /* NwtCard; variante quiet (borde, sin sombra). */
  const tarjeta = (contenido, o) => {
    o = o || {};
    const tag = o.tag || "div";
    return "<" + tag + ' class="nwt-card' + (o.clase ? " " + o.clase : "") + '" nwt-variant="quiet" nwt-size="' + (o.size || "large") + '"' + attrs(o.attrs) + '><div class="nwt-card__body">' +
      (o.cabeza ? '<div class="nwt-card__header">' + o.cabeza + "</div>" : "") + '<div class="nwt-card__content"' + attrs(o.attrsContenido) + ">" + contenido + "</div>" +
      (o.pie ? '<div class="nwt-card__footer">' + o.pie + "</div>" : "") + "</div></" + tag + ">";
  };
  const divisor = (vertical) => '<div class="nwt-divider ' + (vertical ? "nwt-divider--vertical" : "nwt-divider--horizontal") + '" role="separator" aria-orientation="' + (vertical ? "vertical" : "horizontal") + '"></div>';
  /* NwtBreadcrumb: items = [[etiqueta, href]]; el último es el actual. */
  const migas = (items) => '<nav class="nwt-breadcrumb" aria-label="Ruta"><ol class="nwt-breadcrumb__list">' + items.map((x, i) =>
    '<li class="nwt-breadcrumb__item">' + (i < items.length - 1 ? '<a class="nwt-breadcrumb__link" href="' + esc(x[1]) + '">' + esc(x[0]) + "</a>" : '<span class="nwt-breadcrumb__text nwt-breadcrumb__text--active" aria-current="page">' + esc(x[0]) + "</span>") + "</li>").join("") + "</ol></nav>";

  /* Píldora del NwtTagGroup e indicador del NwtTabs: el SDK los ubica con JS (left/width). */
  const indicadores = (raiz) => {
    [].forEach.call((raiz || document).querySelectorAll(".nwt-tag-group__track, .nwt-tabs__list"), (t) => {
      const ind = t.querySelector(".nwt-tag-group__pill, .nwt-tabs__indicator");
      const on = t.querySelector(".nwt-tag-group__tag--active, .nwt-tabs__tab--active");
      if (!ind) return;
      ind.hidden = !on;
      if (on) { ind.style.left = on.offsetLeft + "px"; ind.style.width = on.offsetWidth + "px"; }
    });
  };
  addEventListener("resize", () => indicadores());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => indicadores());
  const marcarFoco = (e, on) => { const b = e.target.closest && e.target.closest(".nwt-input-box"); if (b) b.classList.toggle("nwt-input-box--focused", on); };
  document.addEventListener("focusin", (e) => marcarFoco(e, true));
  document.addEventListener("focusout", (e) => marcarFoco(e, false));
  /* Toda la caja del NwtSelect abre la lista, como el chevron en React (objetivo de 48 px). */
  document.addEventListener("click", (e) => {
    const c = e.target.closest && e.target.closest(".nwt-select .nwt-input-box__control"), s = c && c.querySelector("select");
    if (!s || e.target === s) return;
    s.focus();
    try { s.showPicker(); } catch (x) { /* navegador sin showPicker: queda enfocado */ }
  });

  /* Cabecera: nombre del demo y cliente (NwtToolbar). Lo de abajo (proyectos) deriva de él. */
  /* o.antes va antes de la marca (volver) y o.acciones antes del logo de Naowee (Configuraciones). */
  const header = (raiz, medio, tabs, o) =>
    '<header class="nwt-toolbar top' + ((o && o.compacta) ? " top--compacta" : "") + '"><div class="nwt-toolbar__content"><div class="nwt-toolbar__body">' + ((o && o.antes) || "") + '<a class="brand" href="' + raiz + 'index.html?todos" aria-label="' + esc(DEMO.nombre + (DEMO.cliente ? " · " + DEMO.cliente : "")) + '">' +
    (DEMO.icono ? '<span class="brand-app"><img src="' + raiz + esc(DEMO.icono) + '" alt="" width="30" height="30"></span>'
      : DEMO.logo ?'<img class="logo-demo" src="' + raiz + esc(DEMO.logo) + '" alt="' + esc(DEMO.cliente || DEMO.nombre) + '" height="40">'
      : '<span class="nwt-avatar" nwt-size="small" nwt-variant="loud"><span class="nwt-avatar__content"><span>' + esc(ini) + "</span></span></span>") +
    '<span class="brand-txt"><span>' + esc(DEMO.nombre) + "</span>" + (DEMO.cliente ? '<span class="cli">' + esc(DEMO.cliente) + "</span>" : "") + "</span></a>" +
    (medio ? divisor(true) + medio : "") + "</div>" +
    (tabs ? '<div class="nwt-toolbar__actions">' + tabs + "</div>" : "") + ((o && o.acciones) ? '<div class="top-acc">' + o.acciones + "</div>" : "") +
    '<img class="logo-nao" src="' + raiz + 'motor/img/naowee-logo.svg" alt="Naowee" width="106" height="20">' + "</div></header>";

  /* Barras del teléfono (las del visor móvil): estado con isla arriba e indicador de inicio abajo. La app no sabe que existen. */
  const TEL = {
    sup: '<span class="tel-sbar" aria-hidden="true"><span>9:30</span><span class="tel-isla"></span><span class="tel-ind">' +
      '<svg viewBox="0 0 18 12" width="18" height="12"><path d="M1 9h2.4v2H1zM5.2 6.5h2.4V11H5.2zM9.4 4h2.4v7H9.4zM13.6 1h2.4v10h-2.4z" fill="currentColor"/></svg>' +
      '<svg viewBox="0 0 16 12" width="16" height="12"><path d="M8 11.2 5.6 8.6a3.4 3.4 0 0 1 4.8 0L8 11.2zM3.7 6.3a6.1 6.1 0 0 1 8.6 0l-1.2 1.3a4.3 4.3 0 0 0-6.2 0L3.7 6.3zM1.3 3.8a9.5 9.5 0 0 1 13.4 0l-1.2 1.3a7.7 7.7 0 0 0-11 0L1.3 3.8z" fill="currentColor"/></svg>' +
      '<svg viewBox="0 0 26 12" width="26" height="12"><rect x=".6" y=".6" width="21.8" height="10.8" rx="3" fill="none" stroke="currentColor" opacity=".45"/><rect x="2.2" y="2.2" width="16" height="7.6" rx="1.6" fill="currentColor"/></svg></span></span>',
    inf: '<span class="tel-hbar" aria-hidden="true"><span></span></span>'
  };

  /* La barra de estado flota sobre la app. A la app le dice su alto con --marco-zona-superior y el color de hora e iconos sigue al fondo
     que queda debajo (o a data-barra-estado="claro"|"oscuro" en su <html> o <body>, que manda si existe). */
  function barraEstado(fr) {
    const caja = fr.parentElement && fr.parentElement.classList.contains("tel-vp") ? fr.parentElement.parentElement : null;
    const barra = caja && caja.querySelector(".tel-sbar");
    if (!barra) return;
    try {
      const doc = fr.contentDocument, raiz = doc.documentElement, vista = doc.defaultView;
      const oscuroPorFondo = () => {
        for (let n = doc.elementFromPoint(Math.floor(vista.innerWidth / 2), 2); n; n = n.parentElement) {
          const c = vista.getComputedStyle(n).backgroundColor;
          const m = c.match(/rgba?\(([^)]+)\)/) || c.match(/color\(srgb ([^)]+)\)/);
          if (!m) continue;
          const [r, g, b, a = 1] = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number);
          const k = c.startsWith("color(") ? 255 : 1;
          if (a > 0.5) return (0.2126 * r + 0.7152 * g + 0.0722 * b) * k < 140;
        }
        return false;
      };
      const leer = () => {
        const z = parseFloat(fr.style.zoom) || 1; // la barra se mide fuera del zoom; la app la necesita en sus px
        raiz.style.setProperty("--marco-zona-superior", Math.round(barra.offsetHeight / z) + "px");
        const inf = caja.querySelector(".tel-hbar");
        if (inf) raiz.style.setProperty("--marco-zona-inferior", Math.round(inf.offsetHeight / z) + "px");
        const v = raiz.getAttribute("data-barra-estado") || (doc.body && doc.body.getAttribute("data-barra-estado"));
        caja.dataset.estado = v === "claro" || (v !== "oscuro" && oscuroPorFondo()) ? "claro" : "oscuro";
      };
      leer();
      const mo = new MutationObserver(leer), op = { attributes: true, attributeFilter: ["data-barra-estado", "class", "style"] };
      mo.observe(raiz, op);
      if (doc.body) mo.observe(doc.body, op);
      vista.addEventListener("scroll", leer, { passive: true });
      vista.addEventListener("hashchange", () => setTimeout(leer, 150));
      new ResizeObserver(leer).observe(caja);
      new MutationObserver(leer).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    } catch (e) { /* otro origen */ }
  }
  document.addEventListener("load", (e) => { if (e.target.tagName === "IFRAME") barraEstado(e.target); }, true);

  const plataformas = (p) => ["web", "mobile"].filter((k) => (p.apps || []).some((a) => a[k]));
  const insigniaPlat = (k) => (k === "web" ? insignia("Web", "informative") : insignia("Móvil", "secondary"));
  /* Estados de una app (apps[].estado): el catálogo vive aquí para que todas las demos digan lo mismo. */
  const ESTADOS = { revision: { etiqueta: "En revisión de producto + QA", gris: true } };
  const badges = (ks) => (ks.length ? '<span class="fila">' + ks.map(insigniaPlat).join("") + "</span>" : "");

  window.Marco = { esc, ESTADOS, ICON, TEL, DEMO, PROYECTOS: window.PROYECTOS || [], header, plataformas, badges, boton, botonIcono, insignia, segmento, activarSegmento, selector, menu, pestanas, activarPestana, vacio, pendiente, tarjeta, divisor, migas, indicadores };
})();
