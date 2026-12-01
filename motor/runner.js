/* Recorrido guiado de casos sobre cualquier iframe del mismo origen (reglas 2 a 6).
   Marco.Runner({ target, goto, say, paint, dev, onLine }): target() da { frame, wrap }; goto(step) carga la pantalla inicial. */
(() => {
  "use strict";
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => window.Marco.esc(s);

  window.Marco.Runner = (cfg) => {
    const S = { caso: null, i: 0, mode: "paso", token: 0, busy: false, pick: false };

    const fx = (T) => {
      let spot = T.wrap.querySelector(".spot"), cur = T.wrap.querySelector(".cursor");
      if (!spot) { spot = document.createElement("div"); spot.className = "spot"; spot.hidden = true; T.wrap.appendChild(spot); }
      if (!cur) { cur = document.createElement("div"); cur.className = "cursor"; cur.hidden = true; T.wrap.appendChild(cur); }
      return { spot, cur };
    };
    const hideFx = () => document.querySelectorAll(".spot,.cursor").forEach((n) => { n.hidden = true; });

    /* Coordenadas del elemento dentro del iframe a coordenadas del contenedor (el iframe puede ir escalado). */
    const rectOf = (T, el) => {
      const r = el.getBoundingClientRect(), f = T.frame.getBoundingClientRect(), k = f.width / T.frame.offsetWidth || 1, s = T.wrap.getBoundingClientRect();
      /* Con «>>» el elemento vive en un iframe interno: se suma dónde está cada iframe dentro del anterior. */
      let ox = 0, oy = 0;
      (el.__cadena || []).forEach((fr) => { const q = fr.getBoundingClientRect(); ox += q.left + fr.clientLeft; oy += q.top + fr.clientTop; });
      return { x: f.left - s.left + (r.left + ox) * k, y: f.top - s.top + (r.top + oy) * k, w: r.width * k, h: r.height * k };
    };
    /* «iframe[name=x] >> .sel» entra a un iframe del mismo origen; espera un poco porque el interno carga después. */
    const buscar = (T, sel) => {
      const ps = String(sel).split(/\s*>>\s*/), cadena = [];
      let d = T.frame.contentDocument;
      for (let i = 0; i < ps.length - 1; i++) { const fr = d && d.querySelector(ps[i]); if (!fr) return null; cadena.push(fr); d = fr.contentDocument; }
      const el = d && d.querySelector(ps[ps.length - 1]);
      if (el) el.__cadena = cadena;
      return el;
    };
    const find = async (T, sel) => {
      for (let t = 0; t < 25; t++) { const el = buscar(T, sel); if (el) return el; await sleep(200); }
      throw new Error("No se encontró «" + sel + "» en la pantalla.");
    };
    const focus = async (T, el) => {
      el.scrollIntoView({ block: "center", behavior: RM ? "auto" : "smooth" });
      await sleep(RM ? 0 : 350);
      const r = rectOf(T, el), p = 6, { spot } = fx(T);
      Object.assign(spot.style, { left: r.x - p + "px", top: r.y - p + "px", width: r.w + 2 * p + "px", height: r.h + 2 * p + "px" });
      spot.hidden = false;
      return r;
    };
    const armed = (T) => { if (cfg.dev) armPicker(T.frame); };
    const waitLoad = (T, ms) => new Promise((ok) => { T.frame.onload = () => { armed(T); ok(); }; if (ms) setTimeout(ok, ms); });

    async function runStep(st) {
      cfg.say(esc(st.body || ""));
      const T = cfg.target();
      if (st.t === "goto") { hideFx(); const w = waitLoad(T); await cfg.goto(st); await w; return; }
      /* abrir: «a || b», se pulsa la primera que exista solo si el objetivo todavía no está (un panel, una pestaña). */
      if (st.abrir && !buscar(T, st.sel)) {
        const alt = String(st.abrir).split("||").map((x) => x.trim()).map((x) => buscar(T, x)).find(Boolean);
        if (alt) { alt.click(); for (let t = 0; t < 15 && !buscar(T, st.sel); t++) await sleep(150); }
      }
      const el = await find(T, st.sel), r = await focus(T, el);
      if (st.t === "click") {
        const { cur } = fx(T);
        cur.hidden = false;
        cur.style.transform = "translate(" + (r.x + r.w / 2) + "px," + (r.y + r.h / 2) + "px)";
        await sleep(RM ? 0 : 650);
        cur.classList.add("press"); await sleep(RM ? 0 : 300); cur.classList.remove("press");
        const nav = waitLoad(T, 1200);
        el.click(); await nav; hideFx();
      }
    }

    const paint = () => cfg.paint({ caso: S.caso, i: S.i, n: S.caso ? S.caso.steps.length : 0, busy: S.busy, mode: S.mode });

    async function next() {
      if (!S.caso || S.busy || S.i >= S.caso.steps.length) return;
      const my = S.token; S.busy = true; paint();
      try { await runStep(S.caso.steps[S.i]); S.i++; }
      catch (e) { cfg.say('<b class="err">' + esc(e.message) + "</b>"); hideFx(); }
      S.busy = false; paint();
      const fin = S.i >= S.caso.steps.length;
      if (fin) setTimeout(hideFx, RM ? 0 : 1200);
      if (fin && S.caso.falta) cfg.say(null, window.Marco.pendiente(S.caso.falta));
      if (S.mode === "auto" && my === S.token && !fin) { await sleep(RM ? 0 : 1400); if (my === S.token) next(); }
    }

    function pick(caso) {
      S.token++; S.busy = false; S.i = 0; hideFx();
      S.caso = caso;
      cfg.say("Pulsa «Siguiente» para empezar.");
      paint();
      if (S.mode === "auto") next();
    }

    /* ── Modo dev: elegir un elemento y obtener su selector ── */
    function selectorOf(el) {
      const d = el.ownerDocument, uniq = (s) => { try { return d.querySelectorAll(s).length === 1; } catch (e) { return false; } };
      const attr = (n) => el.getAttribute(n) && "[" + n + '="' + el.getAttribute(n).replace(/"/g, '\\"') + '"]';
      if (el.id && uniq("#" + CSS.escape(el.id))) return "#" + CSS.escape(el.id);
      for (const n of ["data-testid", "aria-label", "name"]) { const s = attr(n); if (s && uniq(el.tagName.toLowerCase() + s)) return el.tagName.toLowerCase() + s; }
      const parts = [];
      for (let n = el; n && n.nodeType === 1 && n !== d.body && parts.length < 5; n = n.parentElement) {
        const cls = [].filter.call(n.classList, (c) => !/^(is-|has-|active|hover|focus)/.test(c)).slice(0, 2).map((c) => "." + CSS.escape(c)).join("");
        const sib = n.parentElement && [].filter.call(n.parentElement.children, (x) => x.tagName === n.tagName);
        parts.unshift(n.tagName.toLowerCase() + cls + (sib && sib.length > 1 && !cls ? ":nth-of-type(" + (sib.indexOf(n) + 1) + ")" : ""));
        if (uniq(parts.join(" > "))) break;
      }
      return parts.join(" > ");
    }
    let lastHover = null;
    function armPicker(frame) {
      const d = frame.contentDocument; if (!d || d.__mcArmed) return; d.__mcArmed = true;
      /* El iframe no carga foundations: el color se resuelve aquí y entra ya calculado. */
      const err = getComputedStyle(document.body).getPropertyValue("--err").trim();
      const st = d.createElement("style"); st.textContent = ".__mc-pick{outline:2px dashed " + err + "!important;outline-offset:2px}"; d.head.appendChild(st);
      d.addEventListener("mouseover", (e) => { if (!S.pick) return; if (lastHover) lastHover.classList.remove("__mc-pick"); lastHover = e.target; e.target.classList.add("__mc-pick"); }, true);
      d.addEventListener("click", (e) => {
        if (!S.pick) return;
        e.preventDefault(); e.stopPropagation();
        if (lastHover) lastHover.classList.remove("__mc-pick");
        const line = '{ t: "click", sel: ' + JSON.stringify(selectorOf(e.target)) + ', body: "" },';
        if (cfg.onLine) cfg.onLine(line);
        navigator.clipboard.writeText(line).catch(() => { /* sin permiso: queda en el cuadro */ });
      }, true);
    }

    return {
      pick, next, state: S,
      restart: () => S.caso && pick(S.caso),
      mode: (m) => { S.mode = m; if (m === "auto") next(); },
      picker: (on) => { S.pick = on; },
      arm: () => { const T = cfg.target(); if (T && cfg.dev) armPicker(T.frame); }
    };
  };
})();
