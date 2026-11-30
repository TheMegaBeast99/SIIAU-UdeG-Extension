// Funciones adicionales de la extensión: catálogo de materias, tooltips, avisos de requisitos,
// registro de materias (agenda, cuenta regresiva, autorrelleno), Oferta, menú desplegable
// y embellecimiento de varias páginas. Se ejecuta después de content.js (mismo mundo aislado).
(() => {
  const H = window.__SIIAU;
  if (!H) return;
  const { limpiarTxt, escapeHTML, normalizar, store, buscarVentana, fetchSIIAU, leerDoc, detectarPidm, resolverContexto } = H;

  const clasesRaiz = document.documentElement.classList;
  const esTop = clasesRaiz.contains("siiau-top");
  const esMenu = clasesRaiz.contains("siiau-menu");
  const X = (window.__SIIAUX = window.__SIIAUX || {});
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  const alListo = (fn) => (document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn, { once: true }) : fn());
  const urlActual = () => window.location.href.toLowerCase();
  const textoDoc = (d) => limpiarTxt(d?.body?.textContent || "");
  // early.js oculta las páginas que se rediseñan; aquí se revelan cuando el diseño nuevo ya está listo
  const revelar = () => clasesRaiz.remove("sh-ocultar");
  X.revelar = revelar;

  // =========================================================================
  // 1. CATÁLOGO DE MATERIAS DE LA CARRERA (sgpcata.catalogo)
  // =========================================================================
  const TIPOS_MATERIA = {
    C: "Curso",
    T: "Taller",
    L: "Laboratorio",
    S: "Seminario",
    P: "Prácticas",
    M: "Modular",
    CL: "Curso-laboratorio",
    CT: "Curso-taller"
  };
  const TTL_CATALOGO = 7 * 24 * 3600 * 1000;
  const catalogoGlobal = new Map(); // clave -> info (se va llenando con cada carrera cargada)
  const cargasCatalogo = new Map(); // "pidm_carrera" -> Promise<Map>

  const nombreTipo = (tipo) => {
    const letras = (tipo || "").toUpperCase().match(/[A-Z]/g) || [];
    if (!letras.length) return "";
    return letras.map((l) => TIPOS_MATERIA[l] || l).join(" + ");
  };

  const parsearRequisitos = (txt) => {
    const t = limpiarTxt(txt).toUpperCase();
    if (!t) return [];
    const salida = [];
    const reParejas = /\b([A-Z0-9]{2,5})\s+([A-Z]{1,2}\d{3,5})\b/g;
    let m;
    while ((m = reParejas.exec(t))) salida.push({ subj: m[1], clave: m[2] });
    if (!salida.length) {
      (t.match(/\b[A-Z]{1,2}\d{3,5}\b/g) || []).forEach((c) => salida.push({ subj: "", clave: c }));
    }
    return salida;
  };

  function parsearCatalogoDoc(doc) {
    const filas = [];
    [...(doc?.querySelectorAll("tr") || [])].forEach((tr) => {
      const celdas = [...tr.children].filter((c) => c.tagName === "TD");
      if (celdas.length < 13) return;
      const t = celdas.map((c) => limpiarTxt(c.textContent));
      const clave = (t[1] || "").toUpperCase();
      if (!/^[A-Z0-9]{3,7}$/.test(clave) || /^CLAVE$/i.test(clave)) return;
      filas.push({
        subj: (t[0] || "").toUpperCase(),
        clave,
        materia: t[2] || "",
        creditos: Number(t[3]) || 0,
        teo: Number(t[4]) || 0,
        pra: Number(t[5]) || 0,
        tipo: t[6] || "",
        nivel: t[7] || "",
        extra: (t[8] || "").toUpperCase(),
        prereq: parsearRequisitos(t[9]),
        coreq: parsearRequisitos(t[10]),
        area: t[11] || "",
        depto: t[12] || ""
      });
    });
    return filas;
  }

  const registrarEnGlobal = (filas) => filas.forEach((f) => catalogoGlobal.set(f.clave, f));
  const avisarCatalogoListo = () => document.dispatchEvent(new CustomEvent("siiau-catalogo-listo"));

  async function cargarCatalogo(ctx, carrera) {
    const clave = (carrera || ctx?.carreraClave || "").toUpperCase();
    const pidm = ctx?.pidm || detectarPidm();
    if (!pidm || !clave) return new Map();
    const key = `${pidm}_${clave}`;
    if (cargasCatalogo.has(key)) return cargasCatalogo.get(key);

    const promesa = (async () => {
      const { siiau_catalogo: cache = {} } = await store.get(["siiau_catalogo"]);
      const previo = cache[key];
      if (previo && Array.isArray(previo.filas) && previo.filas.length && Date.now() - previo.ts < TTL_CATALOGO) {
        registrarEnGlobal(previo.filas);
        return new Map(previo.filas.map((f) => [f.clave, f]));
      }

      const intentar = async () => {
        const res = await fetchSIIAU(`sgpcata.catalogo?pidmp=${encodeURIComponent(pidm)}&majrp=${encodeURIComponent(clave)}`, {
          credentials: "include"
        });
        return parsearCatalogoDoc(await leerDoc(res));
      };
      let filas = [];
      try {
        filas = await intentar();
        if (!filas.length) {
          // SIIAU recuerda el módulo activo en la sesión: se reactiva ALUMNOS y se reintenta una vez
          await fetchSIIAU(`gupmenug.menu?p_sistema_c=ALUMNOS&p_sistemaid_n=3&p_menupredid_n=3&p_pidm_n=${encodeURIComponent(pidm)}`, {
            credentials: "include",
            cache: "no-store"
          }).catch(() => null);
          filas = await intentar();
        }
      } catch (e) {
        console.warn("[SIIAU+] No se pudo leer el catálogo:", e);
      }

      if (filas.length) {
        cache[key] = { ts: Date.now(), filas };
        await store.set({ siiau_catalogo: cache });
        registrarEnGlobal(filas);
        return new Map(filas.map((f) => [f.clave, f]));
      }
      if (previo?.filas) {
        registrarEnGlobal(previo.filas);
        return new Map(previo.filas.map((f) => [f.clave, f]));
      }
      cargasCatalogo.delete(key); // permitir reintento más adelante
      return new Map();
    })();

    cargasCatalogo.set(key, promesa);
    promesa.then((m) => m.size && avisarCatalogoListo());
    return promesa;
  }

  X.precargarCatalogo = (ctx, carrera) => cargarCatalogo(ctx, carrera).catch(() => null);
  X.infoMateria = (clave) => catalogoGlobal.get(String(clave || "").toUpperCase()) || null;
  X.parsearCatalogoDoc = parsearCatalogoDoc;
  X.guardarCatalogoDePagina = async (doc) => {
    try {
      const filas = parsearCatalogoDoc(doc);
      if (!filas.length) return filas;
      registrarEnGlobal(filas);
      const ctx = await resolverContexto();
      const m = textoDoc(doc).match(/\(([A-Z0-9]{2,6})\)/);
      const carrera = (m?.[1] || ctx.carreraClave || "").toUpperCase();
      if (ctx.pidm && carrera) {
        const { siiau_catalogo: cache = {} } = await store.get(["siiau_catalogo"]);
        cache[`${ctx.pidm}_${carrera}`] = { ts: Date.now(), filas };
        await store.set({ siiau_catalogo: cache });
      }
      return filas;
    } catch (e) {
      return [];
    }
  };

  // Catálogo de la carrera activa (para tooltips en cualquier página de contenido)
  let catalogoActivoPromesa = null;
  function asegurarCatalogoActivo() {
    if (!catalogoActivoPromesa) {
      catalogoActivoPromesa = resolverContexto()
        .then((ctx) => cargarCatalogo(ctx))
        .catch(() => new Map());
    }
    return catalogoActivoPromesa;
  }

  // =========================================================================
  // 2. PROGRAMAS DE ESTUDIO (PDF) DISPONIBLES
  // =========================================================================
  let mapaProgramas = null;
  async function obtenerMapaProgramas() {
    if (mapaProgramas) return mapaProgramas;
    try {
      mapaProgramas = await H.cargarProgramas();
    } catch (e) {
      mapaProgramas = new Map();
    }
    return mapaProgramas;
  }

  // Reinstala los enlaces a programas en un documento que se reescribió (p. ej. el creador de horarios)
  X.activarProgramas = async (doc) => {
    const mapa = await obtenerMapaProgramas();
    if (!mapa.size || !doc?.body || doc.documentElement.dataset.shProg) return;
    doc.documentElement.dataset.shProg = "1";
    doc.addEventListener(
      "click",
      (e) => {
        if (e.button !== 0) return;
        const a = e.target.closest?.("a[data-siiau-pdf]");
        if (!a) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        window.open(a.dataset.siiauPdf, "_blank", "noopener,noreferrer");
      },
      true
    );
    let t = null;
    const obs = new MutationObserver(() => {
      clearTimeout(t);
      t = setTimeout(() => {
        obs.disconnect();
        try {
          H.enlazarProgramas(doc.body, mapa);
        } catch (e) {}
        obs.observe(doc.body, { childList: true, subtree: true });
      }, 200);
    });
    H.enlazarProgramas(doc.body, mapa);
    obs.observe(doc.body, { childList: true, subtree: true });
  };

  // =========================================================================
  // 3. TOOLTIPS DE MATERIAS (tipo, calificación, requisitos y programa)
  // =========================================================================
  function describirMateria(clave, nombreExtra) {
    const info = catalogoGlobal.get(clave);
    const tienePdf = mapaProgramas?.has(clave);
    const nombre = info?.materia || nombreExtra || "";
    let html = `<div class="sh-tip-head"><strong>${escapeHTML(clave)}</strong>${nombre ? `<span>${escapeHTML(nombre)}</span>` : ""}</div>`;

    if (!info) {
      html += `<div class="sh-tip-note">${
        catalogoGlobal.size
          ? "Esta materia no está en el catálogo de tu carrera, por eso no hay datos de tipo ni de calificación."
          : "Cargando datos de la materia…"
      }</div>`;
    } else {
      const numerica = info.extra === "SI";
      html += `<div class="sh-tip-rows">
        <div><b>Calificación</b><span class="sh-tip-pill ${numerica ? "is-num" : "is-acr"}">${
          numerica ? "Numérica" : info.extra === "NO" ? "Acreditado / No acreditado" : "No especificada"
        }</span></div>
        <div><b>Tipo</b><span>${escapeHTML(nombreTipo(info.tipo) || "—")}${info.tipo ? ` <em>(${escapeHTML(info.tipo)})</em>` : ""}</span></div>
        <div><b>Créditos</b><span>${info.creditos}${info.teo || info.pra ? ` · Teoría ${info.teo} h · Práctica ${info.pra} h` : ""}</span></div>
        <div><b>Extra</b><span>${info.extra === "SI" ? "Sí (calificación numérica)" : info.extra === "NO" ? "No" : "—"}</span></div>`;
      const lista = (arr) =>
        arr
          .map((r) => {
            const n = catalogoGlobal.get(r.clave)?.materia;
            return `${escapeHTML(r.clave)}${n ? ` · ${escapeHTML(n)}` : ""}`;
          })
          .join("<br>");
      if (info.prereq.length) html += `<div><b>Prerrequisitos</b><span>${lista(info.prereq)}</span></div>`;
      if (info.coreq.length) html += `<div><b>Correquisitos</b><span>${lista(info.coreq)}</span></div>`;
      if (!info.prereq.length && !info.coreq.length) html += `<div><b>Requisitos</b><span>Ninguno</span></div>`;
      html += `</div>`;
    }
    if (tienePdf) html += `<div class="sh-tip-foot">📄 Programa de estudios disponible: haz clic en la clave</div>`;
    return html;
  }

  X.instalarTooltips = (doc) => {
    if (!doc?.documentElement || doc.documentElement.dataset.shTip) return;
    doc.documentElement.dataset.shTip = "1";
    obtenerMapaProgramas();
    asegurarCatalogoActivo();

    const tip = doc.createElement("div");
    tip.className = "sh-tip";
    tip.setAttribute("role", "tooltip");
    tip.hidden = true;
    (doc.body || doc.documentElement).appendChild(tip);

    let actual = null;
    const ocultar = () => {
      tip.hidden = true;
      actual = null;
    };
    const posicionar = (x, y) => {
      const w = doc.defaultView.innerWidth;
      const h = doc.defaultView.innerHeight;
      const r = tip.getBoundingClientRect();
      let left = x + 16;
      let top = y + 18;
      if (left + r.width > w - 8) left = Math.max(8, x - r.width - 16);
      if (top + r.height > h - 8) top = Math.max(8, y - r.height - 14);
      tip.style.left = left + "px";
      tip.style.top = top + "px";
    };
    const claveDe = (el) =>
      (el.getAttribute("data-sh-clave") || el.getAttribute("data-row-clave") || el.getAttribute("data-chip-clave") || "")
        .trim()
        .toUpperCase();
    const mostrar = (el, x, y) => {
      const clave = claveDe(el);
      if (!clave) return;
      if (!tip.isConnected) (doc.body || doc.documentElement).appendChild(tip); // el inicio reescribe el <body>
      const extra = el.getAttribute("data-sh-nombre") || "";
      const rango = el.getAttribute("data-sh-rango");
      actual = el;
      tip.innerHTML = describirMateria(clave, extra) + (rango ? `<div class="sh-tip-time">🕘 ${escapeHTML(rango)}</div>` : "");
      tip.hidden = false;
      posicionar(x, y);
    };

    const SEL = "[data-sh-clave],[data-row-clave],[data-chip-clave]";
    doc.addEventListener("mouseover", (e) => {
      const el = e.target.closest?.(SEL);
      if (!el) return;
      if (el === actual) return;
      mostrar(el, e.clientX, e.clientY);
    });
    doc.addEventListener("mousemove", (e) => {
      if (!tip.hidden && actual) posicionar(e.clientX, e.clientY);
    });
    doc.addEventListener("mouseout", (e) => {
      if (!actual) return;
      const a = e.relatedTarget;
      if (!a || !actual.contains(a)) ocultar();
    });
    doc.addEventListener("scroll", ocultar, true);
    // Táctil: un toque muestra el tooltip; otro toque fuera lo oculta
    doc.addEventListener("click", (e) => {
      if (e.pointerType !== "touch") return;
      const el = e.target.closest?.(SEL);
      if (!el) return ocultar();
      if (el === actual) return;
      mostrar(el, e.clientX, e.clientY);
    });
    // Cuando termina de cargar el catálogo, refresca el contenido visible
    document.addEventListener("siiau-catalogo-listo", () => {
      if (actual && !tip.hidden) {
        const r = actual.getBoundingClientRect();
        mostrar(actual, r.left + 12, r.top + 12);
      }
    });
  };

  // =========================================================================
  // 4. AVISOS DE PRERREQUISITOS Y CORREQUISITOS (creador de horarios)
  // =========================================================================
  let ultimosArgsAvisos = null;

  X.renderAvisosRequisitos = (args) => {
    ultimosArgsAvisos = args;
    const { contenedor, seleccionadas, elegibles, agregar } = args;
    if (!contenedor) return;
    const claves = new Set(seleccionadas.map((s) => s.clave));
    const enElegibles = new Set((elegibles || []).map((c) => c.clave));

    const faltantes = new Map(); // clave requerida -> {tipo, deQuien:Set}
    const avisos = [];
    seleccionadas.forEach((sel) => {
      const info = catalogoGlobal.get(sel.clave);
      if (!info) return;
      const nombreSel = info.materia || sel.materia || sel.clave;
      info.coreq
        .filter((r) => !claves.has(r.clave))
        .forEach((r) => {
          avisos.push({ nivel: "warn", clave: r.clave, texto: `<strong>${escapeHTML(nombreSel)}</strong> (${escapeHTML(sel.clave)}) tiene como <b>correquisito</b>`, tipo: "correquisito" });
          faltantes.set(r.clave, faltantes.get(r.clave) || true);
        });
      // Si la materia viene de tu lista de elegibles, SIIAU ya considera cumplidos sus prerrequisitos
      if (!enElegibles.has(sel.clave)) {
        info.prereq
          .filter((r) => !claves.has(r.clave))
          .forEach((r) =>
            avisos.push({ nivel: "info", clave: r.clave, texto: `<strong>${escapeHTML(nombreSel)}</strong> (${escapeHTML(sel.clave)}) tiene como <b>prerrequisito</b>`, tipo: "prerrequisito" })
          );
      }
    });

    if (!avisos.length) {
      contenedor.innerHTML = "";
      return;
    }

    const nombreDe = (c) => catalogoGlobal.get(c)?.materia || "";
    const filas = avisos
      .map((a) => {
        const nom = nombreDe(a.clave);
        return `<li class="sh-req-item sh-req-${a.nivel}">
          <span>${a.texto}: <strong data-sh-clave="${escapeHTML(a.clave)}">${escapeHTML(a.clave)}</strong>${nom ? ` · ${escapeHTML(nom)}` : ""}${
            a.tipo === "prerrequisito" ? ` <em>(verifica que ya lo hayas acreditado)</em>` : ` <em>(debe cursarse al mismo tiempo o estar acreditado)</em>`
          }</span>
          <button type="button" class="sh-btn sh-btn-outline" data-req-add="${escapeHTML(a.clave)}">+ Agregar</button>
        </li>`;
      })
      .join("");

    const hayWarn = avisos.some((a) => a.nivel === "warn");
    contenedor.innerHTML = `
      <div class="sh-req ${hayWarn ? "is-warn" : "is-info"}">
        <div class="sh-req-title">${hayWarn ? "⚠️" : "ℹ️"} Revisa los requisitos de tu selección</div>
        <ul>${filas}</ul>
        ${[...new Set(avisos.map((a) => a.clave))].length > 1 ? `<button type="button" class="sh-btn sh-btn-primary" data-req-add-all="1" style="margin-top:8px;">+ Agregar todas las faltantes</button>` : ""}
      </div>`;

    contenedor.querySelectorAll("[data-req-add]").forEach((b) => b.addEventListener("click", () => agregar(b.getAttribute("data-req-add"))));
    contenedor.querySelector("[data-req-add-all]")?.addEventListener("click", () => {
      [...new Set(avisos.map((a) => a.clave))].forEach((c) => agregar(c));
    });
  };

  document.addEventListener("siiau-catalogo-listo", () => {
    if (ultimosArgsAvisos?.contenedor?.isConnected) X.renderAvisosRequisitos(ultimosArgsAvisos);
  });

  // Instalación inicial en páginas de contenido (home, oferta, catálogo, etc.)
  // (el resto de páginas con tooltips —Oferta, Catálogo, creador— lo instalan por su cuenta)
  const instalarEnPagina = () => {
    if (esTop || esMenu || !document.body) return;
    if (/gupprincipal\.contenido/.test(urlActual())) X.instalarTooltips(document);
  };
  alListo(() => setTimeout(instalarEnPagina, 400));

  // =========================================================================
  // 5. AGENDA DE REGISTRO: LECTURA, CUENTA REGRESIVA Y PANEL DEL INICIO
  // =========================================================================
  const pad2 = (n) => String(n).padStart(2, "0");
  const fmtFecha = (d) => `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${String(d.getFullYear()).slice(2)}`;
  const fmtHora = (d) => `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const fmtLargo = (d) => `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}, ${fmtHora(d)} h`;
  const DIAS_SEM = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
  const fmtDiaLargo = (d) => `${DIAS_SEM[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;

  function parseFechaHora(fecha, hora) {
    const m = String(fecha || "").match(/(\d{2})\/(\d{2})\/(\d{2,4})/);
    if (!m) return null;
    const anio = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
    const hh = String(hora || "0000").replace(/\D/g, "").padStart(4, "0");
    return new Date(anio, Number(m[2]) - 1, Number(m[1]), Number(hh.slice(0, 2)), Number(hh.slice(2, 4)), 0);
  }

  // Lee la tabla "AGENDA ACTUAL" (Registro / Registro Movilidad) o las filas de la Agenda
  function parsearAgenda(doc) {
    if (!doc?.body) return null;
    const txt = textoDoc(doc);
    const ciclo = (txt.match(/(?:CICLO|Ciclo:)\s*(\d{5,6}|\d{4}[A-Z])/i) || [])[1] || "";
    const centro = limpiarTxt((txt.match(/Centro:\s*(.+?)\s*(?:Ciclo:|Sede:|$)/i) || [])[1] || "");
    const ventanas = [];
    const re =
      /Inicia:?\s*(\d{2}\/\d{2}\/\d{2,4})(?:\s*DD\/MM\/AA)?\s*a las\s*(\d{3,4})\s*(?:hrs\.?)?\s*Termina:?\s*(\d{2}\/\d{2}\/\d{2,4})(?:\s*DD\/MM\/AA)?\s*a las\s*(\d{3,4})/gi;
    let m;
    while ((m = re.exec(txt))) {
      const inicio = parseFechaHora(m[1], m[2]);
      const fin = parseFechaHora(m[3], m[4]);
      if (inicio && fin) ventanas.push({ inicio, fin });
    }
    // Respaldo (Agenda): filas con dos fechas dd/mm/aa y sus horas
    if (!ventanas.length) {
      [...doc.querySelectorAll("tr")].forEach((tr) => {
        const t = limpiarTxt(tr.textContent);
        const fechas = t.match(/\d{2}\/\d{2}\/\d{2,4}/g);
        if (!fechas || fechas.length < 2) return;
        const horas = [...t.matchAll(/\b([01]?\d|2[0-3]):?([0-5]\d)\b/g)].map((x) => `${x[1].padStart(2, "0")}${x[2]}`);
        const inicio = parseFechaHora(fechas[0], horas[0] || "0000");
        const fin = parseFechaHora(fechas[1], horas[1] || "2359");
        if (inicio && fin && fin > inicio) ventanas.push({ inicio, fin });
      });
    }
    return ventanas.length ? { ciclo, centro, ventanas } : null;
  }

  function ventanaRelevante(ventanas, ahora = new Date()) {
    if (!ventanas?.length) return null;
    const activa = ventanas.find((v) => ahora >= v.inicio && ahora <= v.fin);
    if (activa) return activa;
    const proximas = ventanas.filter((v) => v.inicio > ahora).sort((a, b) => a.inicio - b.inicio);
    if (proximas.length) return proximas[0];
    return [...ventanas].sort((a, b) => b.fin - a.fin)[0];
  }

  const agendaAJSON = (a) =>
    a && { ciclo: a.ciclo, centro: a.centro, ventanas: a.ventanas.map((v) => ({ inicio: v.inicio.toISOString(), fin: v.fin.toISOString() })) };
  const agendaDeJSON = (j) =>
    j?.ventanas?.length
      ? { ciclo: j.ciclo, centro: j.centro, ventanas: j.ventanas.map((v) => ({ inicio: new Date(v.inicio), fin: new Date(v.fin) })) }
      : null;

  async function guardarAgenda(tipo, agenda) {
    try {
      const pidm = detectarPidm();
      if (!pidm || !agenda) return;
      const { siiau_agenda: todo = {} } = await store.get(["siiau_agenda"]);
      todo[pidm] = { ...(todo[pidm] || {}), [tipo]: agendaAJSON(agenda), ts: Date.now() };
      await store.set({ siiau_agenda: todo });
    } catch (e) {}
  }
  async function leerAgendaGuardada(tipo) {
    try {
      const pidm = detectarPidm();
      const { siiau_agenda: todo = {} } = await store.get(["siiau_agenda"]);
      return agendaDeJSON(todo[pidm]?.[tipo]);
    } catch (e) {
      return null;
    }
  }
  X.parsearAgenda = parsearAgenda;

  const ICONO_REG =
    '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/></svg>';

  function estadoVentana(v, ahora = new Date()) {
    if (ahora < v.inicio) return "espera";
    if (ahora <= v.fin) return "activo";
    return "terminado";
  }
  function cuentaRegresiva(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
  }
  const cajaReloj = (valor, etiqueta) => `<div class="sh-reg-box"><b data-k="${etiqueta}">${pad2(valor)}</b><small>${etiqueta}</small></div>`;

  // Tarjeta de agenda: encabezado con estado, centro, ciclo / inicia / termina y cuenta regresiva.
  // Estados: espera = azul, activo = verde con barra, terminado = azul marino con insignia roja.
  function panelRegistroHTML({ id, titulo, agenda, urlBoton, etiquetaBoton, mensaje = "" }) {
    return `
      <section class="sh-reg" id="${id}" data-estado="espera" data-mensaje="${escapeHTML(mensaje)}">
        <div class="sh-reg-head">
          <span class="sh-reg-title"><span class="sh-reg-dot"></span>${escapeHTML(titulo)}</span>
          <span class="sh-reg-badge" data-k="badge"></span>
        </div>
        ${agenda.centro ? `<div class="sh-reg-centro"><small>Centro</small><b>${escapeHTML(agenda.centro)}</b></div>` : ""}
        <div class="sh-reg-grid">
          <div class="sh-reg-cell"><small>Ciclo</small><b>${escapeHTML(agenda.ciclo || "—")}</b></div>
          <div class="sh-reg-cell"><small>Inicia</small><b data-k="ini"></b><em data-k="ini-h"></em></div>
          <div class="sh-reg-cell"><small>Termina</small><b data-k="fin"></b><em data-k="fin-h"></em></div>
          <div class="sh-reg-cell sh-reg-side">
            <div class="sh-reg-clock" data-k="reloj"></div>
            <div class="sh-reg-bar" data-k="barra"><i></i></div>
            <div class="sh-reg-actions" data-k="acciones">
              <a class="sh-btn sh-btn-primary" data-k="boton" href="${escapeHTML(urlBoton)}">${escapeHTML(etiquetaBoton)}</a>
            </div>
          </div>
        </div>
        <div class="sh-reg-foot" data-k="sub"></div>
      </section>`;
  }

  const ETIQUETA_ESTADO = { espera: "Próxima agenda", activo: "Agenda abierta", terminado: "Agenda finalizada" };

  // Actualiza una tarjeta cada segundo; devuelve false cuando ya no está en el documento
  function actualizarPanelRegistro(el, agenda, tituloEspera) {
    if (!el?.isConnected) return false;
    const ahora = new Date();
    const v = ventanaRelevante(agenda.ventanas, ahora);
    const estado = estadoVentana(v, ahora);
    const q = (k) => el.querySelector(`[data-k="${k}"]`);
    el.dataset.estado = estado;
    const mensaje = el.dataset.mensaje || "";

    const reloj = q("reloj");
    const sub = q("sub");
    const barra = q("barra");
    const boton = q("boton");
    q("badge").textContent = ETIQUETA_ESTADO[estado];
    q("ini").textContent = fmtDiaLargo(v.inicio);
    q("ini-h").textContent = `${fmtHora(v.inicio)} hrs`;
    q("fin").textContent = fmtDiaLargo(v.fin);
    q("fin-h").textContent = `${fmtHora(v.fin)} hrs`;

    if (estado === "espera") {
      const c = cuentaRegresiva(v.inicio - ahora);
      sub.textContent = mensaje || tituloEspera || "Falta poco para que se abra tu registro. Ten listos tus NRC.";
      reloj.innerHTML = cajaReloj(c.d, "días") + cajaReloj(c.h, "hrs") + cajaReloj(c.m, "min") + cajaReloj(c.s, "seg");
      barra.style.display = "none";
      boton.style.display = "none";
    } else if (estado === "activo") {
      const c = cuentaRegresiva(v.fin - ahora);
      sub.textContent = "Tu agenda está activa. Tiempo restante para registrarte.";
      reloj.innerHTML =
        (c.d ? cajaReloj(c.d, "días") : "") + cajaReloj(c.h, "hrs") + cajaReloj(c.m, "min") + cajaReloj(c.s, "seg");
      barra.style.display = "";
      barra.firstElementChild.style.width = `${Math.min(100, Math.max(0, ((ahora - v.inicio) / (v.fin - v.inicio)) * 100)).toFixed(1)}%`;
      boton.style.display = "";
    } else {
      sub.textContent = mensaje || `La agenda de registro terminó el ${fmtLargo(v.fin)}.`;
      reloj.innerHTML = "";
      barra.style.display = "none";
      boton.style.display = "none";
    }
    return true;
  }

  function iniciarTicker(paneles) {
    const tick = () => {
      let vivo = false;
      paneles.forEach((p) => {
        if (actualizarPanelRegistro(document.getElementById(p.id), p.agenda, p.espera)) vivo = true;
      });
      if (!vivo) clearInterval(intervalo);
    };
    const intervalo = setInterval(tick, 1000);
    tick();
  }

  // ---- Panel del inicio (Registro de materias / Registro de movilidad)
  let tokenPaneles = 0;
  async function traerAgendaRemota(rel) {
    try {
      const res = await fetchSIIAU(rel, { credentials: "include" });
      if (!res || !res.ok) return null;
      return parsearAgenda(await leerDoc(res));
    } catch (e) {
      return null;
    }
  }

  async function montarPanelesRegistro() {
    const slot = document.getElementById("sh-home-registro-slot");
    if (!slot) return;
    const token = ++tokenPaneles;
    const ctx = await resolverContexto();
    if (!ctx.pidm || !ctx.carreraClave) return (slot.innerHTML = "");
    const q = `pidmp=${encodeURIComponent(ctx.pidm)}&majrp=${encodeURIComponent(ctx.carreraClave)}`;
    const [A, R, M] = await Promise.all([
      traerAgendaRemota(`sgpregi.agenda?${q}`),
      traerAgendaRemota(`sfpregw.inicio?${q}`),
      traerAgendaRemota(`SFPREAM.INICIO?${q}`)
    ]);
    if (token !== tokenPaneles || !slot.isConnected) return;

    const hoy = new Date();
    const vigente = (a) => a && a.ventanas.some((v) => v.fin > new Date(hoy.getTime() - 2 * 24 * 3600 * 1000));
    let reg = A || R || null;
    let mov = M || null;
    if (reg) guardarAgenda("registro", reg);
    else {
      const g = await leerAgendaGuardada("registro"); // p. ej. cuando el registro ya está abierto y la página no muestra la tabla
      if (vigente(g)) reg = g;
    }
    if (mov) guardarAgenda("movilidad", mov);

    // Una agenda terminada hace más de un día ya no es útil en el inicio
    const reciente = (a) => a && a.ventanas.some((v) => v.fin.getTime() > Date.now() - 24 * 3600 * 1000);
    if (!reciente(reg)) reg = null;
    if (!reciente(mov)) mov = null;

    const paneles = [];
    if (reg) {
      paneles.push({
        id: "sh-reg-registro",
        agenda: reg,
        titulo: "Registro de materias",
        urlBoton: H.urlSIIAU(`sfpregw.inicio?${q}`),
        etiquetaBoton: "Ir a Registro"
      });
    }
    if (mov) {
      paneles.push({
        id: "sh-reg-movilidad",
        agenda: mov,
        titulo: "Registro de movilidad",
        urlBoton: H.urlSIIAU(`SFPREAM.INICIO?${q}`),
        etiquetaBoton: "Ir a Registro Movilidad",
        espera: "Se acerca la agenda de registro para estudiantes con movilidad."
      });
    }
    slot.innerHTML = paneles.map(panelRegistroHTML).join("");
    if (paneles.length) iniciarTicker(paneles);
  }

  // El inicio se dibuja de forma asíncrona: se espera su ranura y se vuelve a pintar al cambiar de carrera
  (() => {
    if (esTop || esMenu) return;
    let intentos = 0;
    const buscar = () => {
      if (document.getElementById("sh-home-registro-slot")) {
        montarPanelesRegistro();
        try {
          chrome.storage.onChanged.addListener((c, area) => {
            if (area === "local" && c.siiau_carrera_sel && document.getElementById("sh-home-registro-slot")) montarPanelesRegistro();
          });
        } catch (e) {}
        return;
      }
      if (++intentos < 40) setTimeout(buscar, 250);
    };
    alListo(() => setTimeout(buscar, 300));
  })();

  // =========================================================================
  // 6. PÁGINAS DE AGENDA Y REGISTRO: DISEÑO, RECARGA AUTOMÁTICA Y AUTORRELLENO
  // =========================================================================
  // Sustituye visualmente la página por una interfaz propia (el contenido original queda oculto en el DOM)
  function reconstruirPagina(html, extraClase = "") {
    document.body.classList.add("sh-page-rebuilt");
    document.getElementById("sh-page-ui")?.remove();
    const ui = document.createElement("div");
    ui.id = "sh-page-ui";
    ui.className = extraClase;
    ui.innerHTML = html;
    document.body.appendChild(ui);
    return ui;
  }

  const paresDatos = (doc) => {
    const pares = [];
    doc.querySelectorAll("tr").forEach((tr) => {
      const celdas = [...tr.children];
      celdas.forEach((c, i) => {
        const t = limpiarTxt(c.textContent);
        if (c.tagName === "TH" && /:$/.test(t) && celdas[i + 1]?.tagName === "TD") pares.push([t.replace(/:$/, ""), limpiarTxt(celdas[i + 1].textContent)]);
      });
    });
    return pares;
  };

  const esPaginaAgenda = () => /sgpregi\.agenda/.test(urlActual()) || /^Agenda para el registro/i.test(limpiarTxt(document.title));
  const esPaginaRegistro = () =>
    /sfpregw\.|sfpream\./.test(urlActual()) || (/^Registro de estudiantes/i.test(limpiarTxt(document.title)) && !esPaginaAgenda());

  function agendaPaginaDesdeStorageOLocal(tipo) {
    return Promise.resolve(parsearAgenda(document)).then((a) => a || leerAgendaGuardada(tipo));
  }

  // --- Autorrelleno de NRC (máx. 10) con el horario favorito
  function visible(el) {
    const r = el.getBoundingClientRect();
    // (no se mira "visibility": early.js oculta el <body> temporalmente mientras se rediseña la página)
    return r.width > 0 && r.height > 0 && getComputedStyle(el).display !== "none";
  }
  function encontrarCajasNRC() {
    const entradas = [...document.querySelectorAll("input")].filter(
      (i) => (!i.type || /^(text|number|tel)$/i.test(i.type)) && !i.disabled && !i.readOnly && visible(i)
    );
    const porNombre = entradas.filter((i) => /crn|nrc/i.test(`${i.name} ${i.id}`));
    if (porNombre.length >= 3) return porNombre;
    const porLargo = entradas.filter((i) => i.maxLength >= 4 && i.maxLength <= 7);
    if (porLargo.length >= 5) return porLargo;
    const grupos = {};
    entradas.forEach((i) => i.name && (grupos[i.name] = (grupos[i.name] || []).concat(i)));
    const mayor = Object.values(grupos).sort((a, b) => b.length - a.length)[0];
    return mayor && mayor.length >= 5 ? mayor : [];
  }
  async function favoritoParaRegistro() {
    const lista = await H.obtenerHorariosGuardados();
    const fav = lista.find((h) => h.favorito);
    if (!fav) return null;
    const nrcs = [...new Set((fav.materias || []).map((m) => String(m.nrc || "").trim()).filter((n) => /^\d{4,6}$/.test(n)))];
    return { fav, nrcs };
  }
  function rellenarCajas(cajas, nrcs, lote) {
    const ini = lote * 10;
    const grupo = nrcs.slice(ini, ini + 10);
    cajas.forEach((c) => {
      c.value = "";
    });
    grupo.forEach((n, i) => {
      if (!cajas[i]) return;
      cajas[i].value = n;
      cajas[i].dispatchEvent(new Event("input", { bubbles: true }));
      cajas[i].dispatchEvent(new Event("change", { bubbles: true }));
    });
    return grupo.length;
  }

  function banner(html, tono = "info") {
    let b = document.getElementById("sh-reg-banner");
    if (!b) {
      b = document.createElement("div");
      b.id = "sh-reg-banner";
      document.body.insertBefore(b, document.body.firstChild);
    }
    b.className = `sh-reg-banner is-${tono}`;
    b.innerHTML = html;
    return b;
  }

  async function ofrecerAutorrelleno(cajas) {
    const datos = await favoritoParaRegistro();
    if (!datos) {
      banner(`<strong>Sin horario favorito.</strong> Crea un horario y márcalo como favorito para rellenar tus NRC automáticamente.`, "warn");
      return;
    }
    const { fav, nrcs } = datos;
    const agenda = await leerAgendaGuardada("registro");
    const cicloAgenda = (agenda?.ciclo || "").trim();
    const distintoCiclo = cicloAgenda && fav.ciclo && cicloAgenda !== String(fav.ciclo).trim();
    const lotes = Math.max(1, Math.ceil(nrcs.length / 10));
    let lote = Number(sessionStorage.getItem("siiau_reg_lote") || 0);
    if (lote >= lotes) lote = 0;
    const hayEscrito = cajas.some((c) => c.value.trim());

    const pintar = (n, accion) => {
      const b = banner(
        `<div><strong>★ ${escapeHTML(fav.nombre || "Horario favorito")}</strong> · ciclo ${escapeHTML(String(fav.ciclo || "?"))} · ${nrcs.length} NRC
          ${n != null ? `<span class="sh-reg-ok">Se rellenaron ${n} (lote ${lote + 1} de ${lotes}). Revisa y presiona GUARDAR.</span>` : ""}
          ${distintoCiclo ? `<span class="sh-reg-warn">El favorito es del ciclo ${escapeHTML(String(fav.ciclo))} y la agenda es del ${escapeHTML(cicloAgenda)}.</span>` : ""}</div>
         <div class="sh-reg-banner-actions">
           <button type="button" class="sh-btn sh-btn-primary" data-a="llenar">${n != null ? "Rellenar de nuevo" : "Rellenar NRC"}</button>
           ${lotes > 1 ? `<button type="button" class="sh-btn sh-btn-outline" data-a="sig">Siguientes 10 (${((lote + 1) % lotes) * 10 + 1}–${Math.min(nrcs.length, ((lote + 1) % lotes) * 10 + 10)})</button>` : ""}
         </div>`,
        distintoCiclo ? "warn" : "ok"
      );
      b.querySelector('[data-a="llenar"]').onclick = () => pintar(rellenarCajas(cajas, nrcs, lote));
      b.querySelector('[data-a="sig"]')?.addEventListener("click", () => {
        lote = (lote + 1) % lotes;
        sessionStorage.setItem("siiau_reg_lote", String(lote));
        pintar(rellenarCajas(cajas, nrcs, lote));
      });
      if (accion) accion();
    };

    // Relleno automático solo si las cajas están vacías y el ciclo coincide (o no se conoce)
    if (!hayEscrito && !distintoCiclo) pintar(rellenarCajas(cajas, nrcs, lote));
    else pintar(null);
  }

  // --- Recarga cada 5 s mientras la agenda esté abierta y la página aún no permita registrarse
  function programarRecarga(agenda) {
    if (sessionStorage.getItem("siiau_reg_stop") === "1") return;
    let restante = 5;
    const pintar = () =>
      banner(
        `<div><strong>Tu agenda de registro está abierta.</strong> Reintentando cargar el formulario en <b>${restante}</b> s…</div>
         <div class="sh-reg-banner-actions"><button type="button" class="sh-btn sh-btn-outline" id="sh-reg-stop">Detener</button></div>`,
        "live"
      );
    pintar();
    const t = setInterval(() => {
      restante--;
      if (restante <= 0) {
        clearInterval(t);
        window.location.reload();
      } else pintar();
    }, 1000);
    document.addEventListener("click", (e) => {
      if (e.target?.id !== "sh-reg-stop") return;
      clearInterval(t);
      sessionStorage.setItem("siiau_reg_stop", "1");
      banner("Recarga automática detenida.", "info");
    });
  }

  async function inicializarPaginaRegistro() {
    const tipo = /sfpream\./.test(urlActual()) ? "movilidad" : "registro";
    const cajas = encontrarCajasNRC();
    const agendaLocal = parsearAgenda(document);
    if (agendaLocal) guardarAgenda(tipo, agendaLocal);
    const agenda = agendaLocal || (await leerAgendaGuardada(tipo));

    // Formulario de registro disponible (cajas blancas para los CRN)
    if (cajas.length >= 3) {
      if (tipo === "registro") ofrecerAutorrelleno(cajas);
      return;
    }

    // Página "tu agenda no te permite el registro": se rediseña con cuenta regresiva
    const noPermite = /no te permite el registro|fuera de hora|AGENDA ACTUAL/i.test(textoDoc(document));
    if (agendaLocal) {
      const titulo = limpiarTxt(document.querySelector("h1")?.textContent) || "Registro de estudiantes";
      const ayuda = limpiarTxt(
        [...document.querySelectorAll("font")].find((f) => /agenda que tu tienes/i.test(f.textContent))?.textContent || ""
      );
      const mensaje = limpiarTxt(document.querySelector("h3")?.textContent || "");
      const ui = reconstruirPagina(`
        <div class="sh-page-head">
          <div class="sh-page-kicker">SIIAU · Registro</div>
          <h1>${escapeHTML(titulo)}</h1>
        </div>
        ${panelRegistroHTML({
          id: "sh-reg-pagina",
          titulo: tipo === "movilidad" ? "Registro de movilidad" : "Registro de materias",
          agenda: agendaLocal,
          urlBoton: window.location.href,
          etiquetaBoton: "Actualizar",
          mensaje
        })}
        ${ayuda ? `<div class="sh-card sh-help"><b>Ayuda</b><p>${escapeHTML(ayuda.replace(/^AYUDA\s*/i, ""))}</p></div>` : ""}
        <div class="sh-hint">Cuando se abra tu agenda, esta página se recargará sola cada 5 segundos hasta mostrar el formulario.</div>
      `);
      iniciarTicker([{ id: "sh-reg-pagina", agenda: agendaLocal }]);
      // el botón "Actualizar" solo se muestra con agenda activa; se deja como recarga manual
      ui.querySelector("[data-k=boton]")?.addEventListener("click", (e) => {
        e.preventDefault();
        window.location.reload();
      });
    }

    if (noPermite && agenda) {
      const ahora = new Date();
      const v = ventanaRelevante(agenda.ventanas, ahora);
      if (v && estadoVentana(v, ahora) === "activo") programarRecarga(agenda);
      else if (v && v.inicio > ahora && v.inicio - ahora < 24 * 3600 * 1000) {
        // Falta poco: se vuelve a evaluar justo cuando abre la agenda
        setTimeout(() => window.location.reload(), Math.min(v.inicio - ahora + 1000, 2147483000));
      }
    }
  }

  // --- Agenda para el registro del estudiante
  async function inicializarPaginaAgenda() {
    const pares = Object.fromEntries(paresDatos(document));
    const agenda = parsearAgenda(document);
    if (agenda) guardarAgenda("registro", agenda);
    const ciclo = (textoDoc(document).match(/AGENDA PARA EL CICLO\s*(\S+)/i) || [])[1] || "";
    const chips = ["Código", "Situación", "Nivel", "Admisión", "Último ciclo"]
      .filter((k) => pares[k])
      .map((k) => `<div><small>${escapeHTML(k)}</small><b>${escapeHTML(pares[k])}</b></div>`)
      .join("");
    const q = `pidmp=${encodeURIComponent(detectarPidm())}&majrp=${encodeURIComponent((pares["Carrera"] || "").match(/\(([A-Z0-9]+)\)/)?.[1] || "")}`;
    reconstruirPagina(`
      <div class="sh-page-head">
        <div class="sh-page-kicker">SIIAU · Registro</div>
        <h1>Agenda para el registro</h1>
        <div class="sh-page-status">${pares["Nombre"] ? escapeHTML(pares["Nombre"]) : ""}</div>
      </div>
      <div class="sh-card">
        <div class="sh-info-grid">${chips}</div>
        ${pares["Carrera"] ? `<div class="sh-info-line"><small>Carrera</small><b>${escapeHTML(pares["Carrera"])}</b></div>` : ""}
        ${pares["Centro"] && !agenda?.centro ? `<div class="sh-info-line"><small>Centro</small><b>${escapeHTML(pares["Centro"])}</b></div>` : ""}
        ${pares["Sede"] ? `<div class="sh-info-line"><small>Sede</small><b>${escapeHTML(pares["Sede"])}</b></div>` : ""}
      </div>
      ${
        agenda
          ? panelRegistroHTML({
              id: "sh-reg-pagina",
              titulo: `Agenda para el ciclo ${ciclo || agenda.ciclo}`,
              agenda,
              urlBoton: H.urlSIIAU(`sfpregw.inicio?${q}`),
              etiquetaBoton: "Ir a Registro"
            })
          : `<div class="sh-card sh-empty">
              <div class="sh-empty-icon">${ICONO_REG}</div>
              <h3>Agenda del ciclo ${escapeHTML(ciclo)}</h3>
              <p>SIIAU todavía no publica fechas de registro para tu agenda. Cuando aparezcan, aquí verás la cuenta regresiva.</p>
            </div>`
      }
      <details class="sh-details"><summary>Ver tabla original de SIIAU</summary><div id="sh-original-copy"></div></details>
    `);
    // Copia de la tabla original dentro del <details> (por si SIIAU agrega columnas que no se interpretan)
    const copia = document.getElementById("sh-original-copy");
    [...document.body.children]
      .filter((n) => n.id !== "sh-page-ui" && /^(TABLE|CENTER)$/i.test(n.tagName))
      .slice(1)
      .forEach((n) => copia.appendChild(n.cloneNode(true)));
    if (agenda) iniciarTicker([{ id: "sh-reg-pagina", agenda }]);
  }

  alListo(() => {
    if (esTop || esMenu || !document.body) return;
    try {
      const tarea = esPaginaAgenda() ? inicializarPaginaAgenda() : esPaginaRegistro() ? inicializarPaginaRegistro() : null;
      Promise.resolve(tarea).catch((e) => console.warn("[SIIAU+] registro:", e)).finally(revelar);
    } catch (e) {
      console.warn("[SIIAU+] registro:", e);
      revelar();
    }
  });

  // =========================================================================
  // 7. MENÚ DESPLEGABLE (acordeón): cada sección carga sus opciones sin recargar el frame.
  //    Si una sección trae a su vez otras secciones, se convierten en acordeones anidados.
  //    El título del módulo (ALUMNOS) sigue recargando el frame, como antes.
  // =========================================================================
  const decodificarIso = async (res) => new DOMParser().parseFromString(new TextDecoder("iso-8859-1").decode(await res.arrayBuffer()), "text/html");
  const esHrefMenu = (href) => /gupmenug\.menu/i.test(href || "");

  // Replica revisaCarrera() del menú original: rellena majrp (y cicloap) con la carrera elegida
  function completarCarreraEnHref(a) {
    const href = a.getAttribute("href") || "";
    const i = href.lastIndexOf("majrp");
    if (i <= 0) return;
    const sel = document.querySelector('select[name="p_carrera"]');
    const v = sel?.value || "";
    if (!v) return;
    const carrera = v.slice(0, v.indexOf("-") < 0 ? v.length : v.indexOf("-"));
    const ciclo = v.indexOf("-") < 0 ? "" : v.slice(v.indexOf("-") + 1);
    a.setAttribute("href", href.slice(0, i - 1) + "&majrp=" + carrera + (href.includes("cicloap") && ciclo ? "&cicloap=" + ciclo : ""));
  }

  function leerOpcionesDeMenu(doc, urlBase, urlSeccion) {
    const salida = [];
    const absoluta = (h) => {
      try {
        return new URL(h, urlBase).href;
      } catch (e) {
        return h;
      }
    };
    doc.querySelectorAll("a[href]").forEach((a) => {
      if (a.closest("td.title") || a.closest("td.ubica")) return;
      const href = a.getAttribute("href") || "";
      if (!href || /^javascript:/i.test(href) || href === "#") return;
      const texto = limpiarTxt(a.textContent);
      if (!texto) return;
      const abs = absoluta(href);
      if (abs === urlSeccion) return;
      const td = a.closest("td");
      const alt = td?.querySelector("img[alt]")?.getAttribute("alt") || "";
      salida.push({
        tipo: esHrefMenu(href) && /^menu$/i.test(a.getAttribute("target") || "menu") ? "seccion" : "opcion",
        texto,
        href: abs,
        target: a.getAttribute("target") || "Contenido",
        alt: limpiarTxt(alt)
      });
    });
    return salida;
  }

  const abiertas = new Set(JSON.parse(sessionStorage.getItem("siiau_menu_abiertas") || "[]"));
  const guardarAbiertas = () => sessionStorage.setItem("siiau_menu_abiertas", JSON.stringify([...abiertas]));
  const urlRaizMenu = { valor: "" };

  function crearAcordeon(enlace, nivel) {
    if (enlace.dataset.shAcc) return;
    enlace.dataset.shAcc = "1";
    const claveSeccion = enlace.getAttribute("href");
    enlace.classList.add("siiau-dd-link", "siiau-acc-toggle");
    enlace.setAttribute("role", "button");
    enlace.setAttribute("aria-expanded", "false");

    const panel = document.createElement("div");
    panel.className = "siiau-acc";
    panel.innerHTML = `<div class="siiau-acc-inner"></div>`;
    enlace.insertAdjacentElement("afterend", panel);
    const inner = panel.firstElementChild;
    let cargado = false;
    let cargando = null;

    const pintarOpciones = (opciones) => {
      inner.innerHTML = "";
      if (!opciones.length) {
        inner.innerHTML = `<div class="siiau-acc-vacio">Sin opciones disponibles</div>`;
        return;
      }
      opciones.forEach((o) => {
        if (o.tipo === "seccion" && nivel < 3) {
          const sub = document.createElement("div");
          sub.className = "siiau-acc-sub";
          const a = document.createElement("a");
          a.href = o.href;
          a.target = "Menu";
          a.textContent = o.texto;
          a.title = o.alt || o.texto;
          sub.appendChild(a);
          inner.appendChild(sub);
          crearAcordeon(a, nivel + 1);
        } else {
          const cont = document.createElement("div");
          cont.className = "menuc";
          const a = document.createElement("a");
          a.href = o.href;
          a.target = o.target;
          a.textContent = o.texto;
          if (o.alt) a.title = o.alt;
          a.addEventListener("click", () => completarCarreraEnHref(a)); // antes de navegar
          cont.appendChild(a);
          inner.appendChild(cont);
        }
      });
    };

    const cargar = () => {
      if (cargado) return Promise.resolve();
      if (cargando) return cargando;
      inner.innerHTML = `<div class="siiau-acc-cargando"><i></i><i></i><i></i></div>`;
      cargando = fetch(enlace.href, { credentials: "include" })
        .then((r) => decodificarIso(r).then((doc) => ({ doc, url: r.url })))
        .then(({ doc, url }) => {
          pintarOpciones(leerOpcionesDeMenu(doc, url, enlace.href));
          cargado = true;
        })
        .catch(() => {
          inner.innerHTML = `<div class="siiau-acc-vacio">No se pudo cargar. <a href="${escapeHTML(enlace.href)}" target="Menu">Abrir en el menú</a></div>`;
          cargando = null;
        });
      return cargando;
    };

    const fijar = (abrir) => {
      enlace.setAttribute("aria-expanded", String(abrir));
      panel.classList.toggle("is-open", abrir);
      if (abrir) abiertas.add(claveSeccion);
      else abiertas.delete(claveSeccion);
      guardarAbiertas();
    };

    enlace.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      const abrir = enlace.getAttribute("aria-expanded") !== "true";
      fijar(abrir);
      if (abrir) cargar();
    });

    if (abiertas.has(claveSeccion)) {
      fijar(true);
      cargar();
    }
  }

  async function convertirMenuEnAcordeon() {
    if (!esMenu) return;
    for (let i = 0; i < 80; i++) {
      if (document.body?.classList.contains("siiau-menu-body") && document.querySelector("a.siiau-dd-link")) break;
      await esperar(100);
    }
    // Solo en menús de un módulo (el título es un enlace al menú raíz, p. ej. ALUMNOS)
    const titulo = document.querySelector('td.title a[href*="gupmenug.menu"]');
    if (!titulo) return;
    urlRaizMenu.valor = titulo.href;
    [...document.querySelectorAll("a.siiau-dd-link")]
      .filter((a) => !a.closest("td.title") && !a.closest("#siiau-menu-footer"))
      .forEach((a) => crearAcordeon(a, 0));
  }
  if (esMenu) alListo(() => convertirMenuEnAcordeon());

  // ---- Sin página intermedia de carrera ---------------------------------------------------------
  // Con más de una carrera, SIIAU responde a Boleta, Constancia, Créditos, Ficha, Kárdex y Promedio con
  // "El alumno tiene más de una carrera registrada" y hay que elegir. Aquí se hace esa elección antes de
  // navegar y se envía el formulario directamente al frame Contenido: nunca se ve la página intermedia.
  const REQUIERE_ELECCION = /sgphist\.|sgpinfo\./i;
  const esPaginaMulticarrera = (doc) => {
    const t = doc?.body?.textContent || "";
    return /El alumno tiene mas de una carrera registrada|Selecciona la carrera con la que vas a trabajar/i.test(t);
  };

  function enviarFormularioAContenido(form, campos, urlBase) {
    const f = document.createElement("form");
    f.method = (form.getAttribute("method") || "post").toLowerCase();
    f.action = new URL(form.getAttribute("action") || "", urlBase).href;
    f.target = "Contenido";
    f.style.display = "none";
    Object.entries(campos).forEach(([k, v]) => {
      const i = document.createElement("input");
      i.type = "hidden";
      i.name = k;
      i.value = v;
      f.appendChild(i);
    });
    document.body.appendChild(f);
    HTMLFormElement.prototype.submit.call(f);
    setTimeout(() => f.remove(), 2000);
  }

  function navegarAContenido(href) {
    try {
      buscarVentana("Contenido").location.href = href;
    } catch (e) {
      window.open(href, "Contenido");
    }
  }

  if (esMenu) {
    document.addEventListener(
      "click",
      async (e) => {
        if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
        const a = e.target.closest?.("a[href]");
        if (!a || !REQUIERE_ELECCION.test(a.getAttribute("href") || "")) return;
        if ((a.getAttribute("target") || "").toLowerCase() !== "contenido") return;
        const select = document.querySelector('select[name="p_carrera"]');
        if (!select || select.options.length < 2) return; // una sola carrera: nunca aparece la página intermedia

        e.preventDefault();
        e.stopImmediatePropagation();
        completarCarreraEnHref(a);
        const href = a.href;
        if (H.esCompacto()) H.alternarMenuMovil(false);
        a.classList.add("is-cargando");
        try {
          const res = await fetch(href, { credentials: "include" });
          const doc = await decodificarIso(res);
          if (esPaginaMulticarrera(doc)) {
            const [carrera = "", ciclo = ""] = (select.value || "").split("-");
            const opciones = H.extraerOpcionesMulticarrera(doc);
            const elegida =
              opciones.find((o) => o.majr === carrera.toUpperCase() && (!ciclo || !o.cicloa || o.cicloa === ciclo)) ||
              opciones.find((o) => o.majr === carrera.toUpperCase()) ||
              opciones[0];
            if (elegida) return enviarFormularioAContenido(elegida.form, elegida.campos, res.url || href);
          }
          navegarAContenido(href);
        } catch (err) {
          navegarAContenido(href);
        } finally {
          setTimeout(() => a.classList.remove("is-cargando"), 600);
        }
      },
      true
    );
  }

  // =========================================================================
  // 8. OFERTA ACADÉMICA: FORMULARIO NUEVO (el original queda oculto y se rellena al consultar)
  // =========================================================================
  const aMin = (hhmm) => {
    const m = String(hhmm || "").match(/^(\d{1,2}):(\d{2})$/);
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  };
  // Las clases empiezan en hora cerrada (07:00) y terminan 5 min antes de la hora (08:55)
  const redondearInicio = (min) => Math.min(23, Math.max(0, Math.round(min / 60))) * 60;
  const redondearFin = (min) => Math.min(23, Math.max(0, Math.round((min - 55) / 60))) * 60 + 55;
  const aHHMM = (min) => `${pad2(Math.floor(min / 60))}${pad2(min % 60)}`;
  const aReloj = (min) => `${pad2(Math.floor(min / 60))}:${pad2(min % 60)}`;

  const cacheOferta = new Map();
  async function materiasDeOferta(ciclop, cup, majrp) {
    const key = `${ciclop}|${cup}|${majrp}`;
    if (cacheOferta.has(key)) return cacheOferta.get(key);
    const p = H.consultarSIIAU({ ciclop, cup, majrp, crsep: "" })
      .then((secciones) => {
        const m = new Map();
        secciones.forEach((s) => {
          const e = m.get(s.clave) || { clave: s.clave, materia: s.materia, secciones: 0 };
          e.secciones++;
          m.set(s.clave, e);
        });
        return [...m.values()].sort((a, b) => a.materia.localeCompare(b.materia));
      })
      .catch((e) => {
        cacheOferta.delete(key);
        throw e;
      });
    cacheOferta.set(key, p);
    return p;
  }

  async function construirFormularioOferta(form) {
    const selCiclo = form.elements.ciclop;
    const selCentro = form.elements.cup;
    if (!selCiclo || !selCentro) return;

    const opcionesCiclo = [...selCiclo.options].map((o) => ({ v: o.value, t: limpiarTxt(o.textContent) }));
    const opcionesCentro = [...selCentro.options].map((o) => ({ v: o.value, t: limpiarTxt(o.textContent) }));
    const v = H.cicloVigente();
    const cicloDef = [v.siguiente?.codigo, v.proximoRegular?.codigo].find((c) => c && opcionesCiclo.some((o) => o.v === c)) || opcionesCiclo[0]?.v;
    const centroDef = selCentro.value;
    let carreraDef = "";
    const dias = [
      ["lup", "LU"],
      ["map", "MA"],
      ["mip", "MI"],
      ["jup", "JU"],
      ["vip", "VI"],
      ["sap", "SA"]
    ];

    const ui = reconstruirPagina(`
      <div class="sh-header">
        <div>
          <h1>Consulta de oferta académica</h1>
          <span>Por defecto se busca el ciclo siguiente, tu centro y tu carrera.</span>
        </div>
      </div>

      <div class="sh-card">
        <div class="sh-card-title">1. ¿Dónde buscar?</div>
        <div class="sh-grid-3">
          <div class="sh-field"><label for="of-ciclo">Ciclo</label>
            <select id="of-ciclo">${opcionesCiclo.map((o) => `<option value="${escapeHTML(o.v)}" ${o.v === cicloDef ? "selected" : ""}>${escapeHTML(o.t)}</option>`).join("")}</select></div>
          <div class="sh-field"><label for="of-centro">Centro universitario</label>
            <select id="of-centro">${opcionesCentro.map((o) => `<option value="${escapeHTML(o.v)}" ${o.v === centroDef ? "selected" : ""}>${escapeHTML(o.t)}</option>`).join("")}</select></div>
          <div class="sh-field"><label for="of-carrera">Carrera (clave)</label>
            <div class="sh-inline">
              <input type="text" id="of-carrera" maxlength="4" value="" placeholder="Todas">
              <button type="button" class="sh-btn sh-btn-outline" id="of-carrera-mia" title="Usar mi carrera">Mía</button>
              <button type="button" class="sh-btn sh-btn-outline" id="of-carrera-todas" title="Todas las carreras">Todas</button>
            </div></div>
        </div>
      </div>

      <div class="sh-card">
        <div class="sh-card-title">2. ¿Qué materia?</div>
        <div class="sh-field of-search">
          <label for="of-materia">Materia (escribe la clave o el nombre)</label>
          <div class="of-search-box">
            <span class="of-search-ico">${ICON_BUSCAR}</span>
            <input type="text" id="of-materia" autocomplete="off" placeholder="Ej. I5993 o ELECTROMAGNETISMO">
            <button type="button" class="of-clear" id="of-materia-x" title="Quitar" hidden>×</button>
            <ul class="of-suggest" id="of-suggest" hidden></ul>
          </div>
          <small id="of-materia-estado" class="of-hint"></small>
        </div>
      </div>

      <div class="sh-card">
        <div class="sh-card-title">3. Horario y días</div>
        <div class="of-horario">
          <div class="sh-field"><label for="of-hi">Hora de inicio</label>
            <input type="time" id="of-hi"></div>
          <div class="sh-field"><label for="of-hf">Hora de fin</label>
            <input type="time" id="of-hf"></div>
          <label class="of-check of-virtual"><input type="checkbox" id="of-virtual"> Solo clases virtuales <small>(edificio DESV1)</small></label>
        </div>
        <div class="of-hint" id="of-hora-hint">Las clases inician en hora cerrada (7:00) y terminan 5 minutos antes (8:55). Se redondea automáticamente.</div>
        <div class="of-dias" id="of-dias">
          ${dias.map(([n, t]) => `<button type="button" class="of-dia" data-n="${n}" aria-pressed="false">${t}</button>`).join("")}
        </div>
      </div>

      <div class="sh-card">
        <div class="sh-card-title">4. Opciones</div>
        <div class="sh-grid-3">
          <div class="sh-field"><label for="of-edif">Edificio</label><input type="text" id="of-edif" maxlength="5" placeholder="Ej. DEDX"></div>
          <div class="sh-field"><label for="of-aula">Aula</label><input type="text" id="of-aula" maxlength="5" placeholder="Ej. A101"></div>
          <div class="sh-field"><label for="of-orden">Ordenar por</label>
            <select id="of-orden"><option value="0">Materia</option><option value="1">Clave del curso</option><option value="2">NRC</option></select></div>
        </div>
        <div class="of-opciones">
          <label class="of-check"><input type="checkbox" id="of-cupo"> Solo secciones con lugares disponibles</label>
          <div class="sh-field of-paso"><label for="of-paso">Mostrar de … en … (máx. 2000)</label>
            <input type="number" id="of-paso" min="1" max="2000" step="1" value="200"></div>
        </div>
      </div>

      <div class="sh-card of-accion">
        <div class="of-resumen" id="of-resumen"></div>
        <div class="of-botones">
          <button type="button" class="sh-btn sh-btn-primary" id="of-buscar">Consultar oferta</button>
          <button type="button" class="sh-btn sh-btn-outline" id="of-reset">Restablecer</button>
        </div>
      </div>
    `);

    const $ = (id) => ui.querySelector("#" + id);
    const el = {
      ciclo: $("of-ciclo"), centro: $("of-centro"), carrera: $("of-carrera"), materia: $("of-materia"), sug: $("of-suggest"),
      estado: $("of-materia-estado"), x: $("of-materia-x"), hi: $("of-hi"), hf: $("of-hf"), virtual: $("of-virtual"),
      hint: $("of-hora-hint"), edif: $("of-edif"), aula: $("of-aula"), orden: $("of-orden"), cupo: $("of-cupo"), paso: $("of-paso"),
      resumen: $("of-resumen")
    };
    let materiaSel = null; // {clave, materia}

    // --- Horas: se redondean al soltar el campo
    const normalizarHoras = () => {
      const mi = aMin(el.hi.value);
      const mf = aMin(el.hf.value);
      if (mi != null) el.hi.value = aReloj(redondearInicio(mi));
      if (mf != null) el.hf.value = aReloj(redondearFin(mf));
    };
    el.hi.addEventListener("change", normalizarHoras);
    el.hf.addEventListener("change", normalizarHoras);
    el.virtual.addEventListener("change", () => {
      el.hi.disabled = el.hf.disabled = el.edif.disabled = el.virtual.checked;
      if (el.virtual.checked) el.edif.value = "DESV1";
      else if (el.edif.value === "DESV1") el.edif.value = "";
      resumen();
    });

    ui.querySelectorAll(".of-dia").forEach((b) =>
      b.addEventListener("click", () => {
        b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
        resumen();
      })
    );

    // --- Carrera
    $("of-carrera-mia").addEventListener("click", () => {
      el.carrera.value = carreraDef;
      cargarSugerencias(true);
      resumen();
    });
    $("of-carrera-todas").addEventListener("click", () => {
      el.carrera.value = "";
      cargarSugerencias(true);
      resumen();
    });
    el.carrera.addEventListener("input", () => (el.carrera.value = el.carrera.value.toUpperCase()));
    [el.ciclo, el.centro, el.carrera].forEach((e) => e.addEventListener("change", () => cargarSugerencias(true)));

    // --- Autocompletado de materia (clave o nombre) con las secciones del ciclo/centro/carrera
    let lista = [];
    let cargaToken = 0;
    let indice = -1;
    async function cargarSugerencias(forzar = false) {
      const token = ++cargaToken;
      el.estado.textContent = "Cargando materias disponibles…";
      try {
        const datos = await materiasDeOferta(el.ciclo.value, el.centro.value, el.carrera.value.trim().toUpperCase());
        if (token !== cargaToken) return;
        lista = datos;
        el.estado.textContent = `${datos.length} materia(s) disponibles en ese ciclo, centro y carrera.`;
        if (document.activeElement === el.materia) mostrarSugerencias();
      } catch (e) {
        if (token !== cargaToken) return;
        lista = [];
        el.estado.textContent = "No se pudo cargar la lista de materias (puedes escribir la clave o el nombre y consultar igual).";
      }
    }
    const mostrarSugerencias = () => {
      const q = normalizar(el.materia.value.trim());
      if (!q || materiaSel) return ocultarSug();
      const puntaje = (m) => {
        const c = normalizar(m.clave);
        const n = normalizar(m.materia);
        if (c === q) return 0;
        if (c.startsWith(q)) return 1;
        if (n.startsWith(q)) return 2;
        if (c.includes(q)) return 3;
        if (n.split(/\s+/).some((p) => p.startsWith(q))) return 4;
        if (n.includes(q)) return 5;
        return 99;
      };
      const res = lista
        .map((m) => ({ m, p: puntaje(m) }))
        .filter((x) => x.p < 99)
        .sort((a, b) => a.p - b.p || a.m.materia.localeCompare(b.m.materia))
        .slice(0, 8)
        .map((x) => x.m);
      if (!res.length) {
        el.sug.innerHTML = `<li class="of-sug-vacio">${lista.length ? "Sin coincidencias: se buscará el texto tal cual." : "Escribe y presiona Consultar."}</li>`;
        el.sug.hidden = false;
        indice = -1;
        return;
      }
      el.sug.innerHTML = res
        .map(
          (m, i) => `<li role="option" data-i="${i}" data-sh-clave="${escapeHTML(m.clave)}" data-sh-nombre="${escapeHTML(m.materia)}">
            <b>${escapeHTML(m.clave)}</b><span>${escapeHTML(m.materia)}</span><small>${m.secciones} secc.</small></li>`
        )
        .join("");
      el.sug._res = res;
      el.sug.hidden = false;
      indice = -1;
    };
    const ocultarSug = () => {
      el.sug.hidden = true;
      indice = -1;
    };
    const elegir = (m) => {
      materiaSel = m;
      el.materia.value = `${m.clave} · ${m.materia}`;
      el.x.hidden = false;
      ocultarSug();
      resumen();
    };
    el.materia.addEventListener("focus", () => {
      if (!lista.length) cargarSugerencias();
      else mostrarSugerencias();
    });
    el.materia.addEventListener("input", () => {
      if (materiaSel) materiaSel = null;
      el.x.hidden = !el.materia.value;
      mostrarSugerencias();
      resumen();
    });
    el.materia.addEventListener("keydown", (e) => {
      const items = [...el.sug.querySelectorAll("li[data-i]")];
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        if (!items.length) return;
        e.preventDefault();
        indice = (indice + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        items.forEach((li, i) => li.classList.toggle("is-active", i === indice));
        items[indice].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (indice >= 0 && el.sug._res?.[indice]) elegir(el.sug._res[indice]);
        else if (!el.sug.hidden && el.sug._res?.length === 1) elegir(el.sug._res[0]);
        else consultar();
      } else if (e.key === "Escape") ocultarSug();
    });
    el.sug.addEventListener("mousedown", (e) => {
      const li = e.target.closest("li[data-i]");
      if (li && el.sug._res?.[Number(li.dataset.i)]) {
        e.preventDefault();
        elegir(el.sug._res[Number(li.dataset.i)]);
      }
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest?.(".of-search-box")) ocultarSug();
    });
    el.x.addEventListener("click", () => {
      materiaSel = null;
      el.materia.value = "";
      el.x.hidden = true;
      el.materia.focus();
      resumen();
    });

    // --- Valores finales y resumen
    function valores() {
      const textoLibre = el.materia.value.trim().toUpperCase();
      let crsep = "";
      let materiap = "";
      if (materiaSel) crsep = materiaSel.clave;
      else if (/^[A-Z]{1,2}\d{3,5}$/.test(textoLibre)) crsep = textoLibre;
      else materiap = textoLibre;
      const mi = aMin(el.hi.value);
      const mf = aMin(el.hf.value);
      const virtual = el.virtual.checked;
      return {
        ciclop: el.ciclo.value,
        cup: el.centro.value,
        majrp: el.carrera.value.trim().toUpperCase(),
        crsep,
        materiap,
        horaip: !virtual && mi != null ? aHHMM(redondearInicio(mi)) : "",
        horafp: !virtual && mf != null ? aHHMM(redondearFin(mf)) : "",
        edifp: virtual ? "DESV1" : el.edif.value.trim().toUpperCase(),
        aulap: virtual ? "" : el.aula.value.trim().toUpperCase(),
        dias: [...ui.querySelectorAll(".of-dia[aria-pressed=true]")].map((b) => b.dataset.n),
        dispp: el.cupo.checked,
        ordenp: el.orden.value,
        mostrarp: Math.min(2000, Math.max(1, Math.round(Number(el.paso.value) || 200)))
      };
    }
    function resumen() {
      const val = valores();
      const chips = [
        `Ciclo ${val.ciclop}`,
        `Centro ${val.cup}`,
        val.majrp ? `Carrera ${val.majrp}` : "Todas las carreras",
        val.crsep ? `Clave ${val.crsep}` : val.materiap ? `Texto «${val.materiap}»` : "Cualquier materia",
        el.virtual.checked ? "Solo virtuales" : val.horaip || val.horafp ? `${val.horaip || "…"} – ${val.horafp || "…"}` : "Cualquier hora",
        val.dias.length ? val.dias.map((n) => dias.find((d) => d[0] === n)[1]).join(" ") : "Cualquier día",
        `${val.mostrarp} por página`
      ];
      el.resumen.innerHTML = `<small>Se buscará:</small>` + chips.map((c) => `<span class="of-chip">${escapeHTML(c)}</span>`).join("");
      const mi = aMin(el.hi.value);
      const mf = aMin(el.hf.value);
      el.hint.textContent =
        mi != null || mf != null
          ? `Se enviará ${val.horaip ? `inicio ${val.horaip}` : "sin hora de inicio"} y ${val.horafp ? `fin ${val.horafp}` : "sin hora de fin"}.`
          : "Las clases inician en hora cerrada (7:00) y terminan 5 minutos antes (8:55). Se redondea automáticamente.";
    }
    ui.addEventListener("input", resumen);
    ui.addEventListener("change", resumen);

    // --- Enviar: se rellena el formulario original de SIIAU y se consulta
    function consultar() {
      const val = valores();
      const f = form.elements;
      f.ciclop.value = val.ciclop;
      f.cup.value = val.cup;
      f.majrp.value = val.majrp;
      if (f.majrdescp) f.majrdescp.value = "";
      f.crsep.value = val.crsep;
      f.materiap.value = val.materiap;
      f.horaip.value = val.horaip;
      f.horafp.value = val.horafp;
      f.edifp.value = val.edifp;
      f.aulap.value = val.aulap;
      dias.forEach(([n]) => {
        if (f[n]) f[n].checked = val.dias.includes(n);
      });
      if (f.dispp) f.dispp.checked = val.dispp;
      [...form.querySelectorAll('input[name="ordenp"]')].forEach((r) => (r.checked = r.value === val.ordenp));
      const radios = [...form.querySelectorAll('input[name="mostrarp"]')];
      if (radios.length) {
        radios[0].value = String(val.mostrarp);
        radios.forEach((r, i) => (r.checked = i === 0));
      }
      $("of-buscar").disabled = true;
      $("of-buscar").textContent = "Consultando…";
      form.submit();
    }
    $("of-buscar").addEventListener("click", consultar);
    $("of-reset").addEventListener("click", () => window.location.reload());
    ui.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "checkbox" && e.target.id !== "of-materia") {
        e.preventDefault();
        consultar();
      }
    });

    resumen();
    X.instalarTooltips(document);

    // Tu centro y tu carrera se completan en segundo plano (si no los cambiaste tú) y entonces se cargan las sugerencias
    const tocado = { centro: false, carrera: false };
    el.centro.addEventListener("change", () => (tocado.centro = true));
    el.carrera.addEventListener("input", () => (tocado.carrera = true));
    $("of-carrera-mia").addEventListener("click", () => (tocado.carrera = true));
    $("of-carrera-todas").addEventListener("click", () => (tocado.carrera = true));
    (async () => {
      try {
        const ctx = await resolverContexto();
        carreraDef = (ctx.carreraClave || "").toUpperCase();
        if (!tocado.carrera && carreraDef) el.carrera.value = carreraDef;
        resumen();
        cargarSugerencias();
        let centroPropio = (await H.obtenerPerfil(ctx).catch(() => null))?.centro;
        if (!centroPropio) {
          const ag = await leerAgendaGuardada("registro"); // respaldo: el centro que aparece en la agenda
          centroPropio = ag?.centro ? H.centroDesdeTexto(ag.centro) : "";
        }
        const perfil = { centro: centroPropio };
        if (!tocado.centro && perfil.centro && opcionesCentro.some((o) => o.v === perfil.centro) && el.centro.value !== perfil.centro) {
          el.centro.value = perfil.centro;
          resumen();
          cargarSugerencias(true);
        }
      } catch (e) {
        cargarSugerencias();
      }
    })();
  }

  const ICON_BUSCAR =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>';

  // Resultados de la oferta: tooltips por materia y botón para volver a buscar
  function marcarResultadosOferta() {
    const filas = [...document.querySelectorAll("tr")].filter((r) => r.cells[0]?.classList.contains("tddatos"));
    if (!filas.length) return;
    filas.forEach((r) => {
      const clave = limpiarTxt(r.cells[1]?.textContent).toUpperCase();
      if (!clave) return;
      r.setAttribute("data-sh-clave", clave);
      r.setAttribute("data-sh-nombre", limpiarTxt(r.cells[2]?.textContent));
    });
    X.instalarTooltips(document);
    if (!document.getElementById("sh-oferta-volver")) {
      const barra = document.createElement("div");
      barra.id = "sh-oferta-volver";
      barra.innerHTML = `<button type="button" class="sh-btn sh-btn-outline">← Modificar búsqueda</button><span>${filas.length} sección(es) en esta página · pasa el cursor sobre una materia para ver su tipo y calificación</span>`;
      barra.querySelector("button").addEventListener("click", () => {
        history.length > 1 ? history.back() : window.location.reload();
      });
      document.body.insertBefore(barra, document.body.firstChild);
    }
  }

  alListo(() => {
    if (esTop || esMenu || !document.body) return;
    try {
      const form = document.querySelector('form[name="frm_consulta_oferta"]');
      if (form) construirFormularioOferta(form).catch((e) => console.warn("[SIIAU+] oferta:", e));
      else marcarResultadosOferta();
    } catch (e) {
      console.warn("[SIIAU+] oferta:", e);
    }
    revelar(); // la interfaz nueva se dibuja de forma síncrona al inicio de construirFormularioOferta
  });

  // =========================================================================
  // 9. EMBELLECIMIENTO: CATÁLOGO DE CURSOS, CONSULTA DE NSS Y CORREO OFFICE365
  // =========================================================================
  // --- Catálogo de cursos por carrera
  async function embellecerCatalogo() {
    const tabla = [...document.querySelectorAll("table")].find(
      (t) => t.rows[0] && /SUBJ/i.test(t.rows[0].textContent) && /PREREQ/i.test(t.rows[0].textContent)
    );
    if (!tabla) return;
    const filas = await X.guardarCatalogoDePagina(document);
    if (!filas.length) return;

    const wrap = document.createElement("div");
    wrap.className = "sh-catalogo";
    tabla.parentNode.insertBefore(wrap, tabla);
    wrap.appendChild(tabla);
    tabla.classList.add("sh-catalogo-tabla");

    const letras = [...new Set(filas.flatMap((f) => (f.tipo.toUpperCase().match(/[A-Z]/g) || [])))].sort();
    const barra = document.createElement("div");
    barra.className = "sh-catalogo-barra";
    barra.innerHTML = `
      <input type="text" id="cat-q" placeholder="Buscar por clave o nombre de materia…" autocomplete="off">
      <select id="cat-tipo"><option value="">Todos los tipos</option>${letras
        .map((l) => `<option value="${l}">${l} · ${escapeHTML(TIPOS_MATERIA[l] || l)}</option>`)
        .join("")}</select>
      <select id="cat-calif"><option value="">Cualquier calificación</option><option value="SI">Numérica (Extra: Sí)</option><option value="NO">Acreditado / No acreditado</option></select>
      <span id="cat-cuenta"></span>
      <div class="sh-catalogo-leyenda">${letras
        .map((l) => `<span><b>${l}</b> ${escapeHTML(TIPOS_MATERIA[l] || l)}</span>`)
        .join("")}<span><b>Extra Sí</b> calificación numérica</span><span><b>Extra No</b> acreditado / no acreditado</span></div>`;
    wrap.parentNode.insertBefore(barra, wrap);

    const porClave = new Map(filas.map((f) => [f.clave, f]));
    const trs = [...tabla.rows].filter((r) => r.cells.length >= 13 && porClave.has(limpiarTxt(r.cells[1].textContent).toUpperCase()));
    const chipsReq = (celda, arr) => {
      if (!arr.length) return;
      celda.innerHTML = arr
        .map((r) => `<button type="button" class="sh-req-chip" data-go="${escapeHTML(r.clave)}" data-sh-clave="${escapeHTML(r.clave)}">${escapeHTML(r.clave)}</button>`)
        .join(" ");
    };
    trs.forEach((tr) => {
      const clave = limpiarTxt(tr.cells[1].textContent).toUpperCase();
      const f = porClave.get(clave);
      tr.setAttribute("data-sh-clave", clave);
      tr.dataset.tipo = (f.tipo.toUpperCase().match(/[A-Z]/g) || []).join("");
      tr.dataset.extra = f.extra;
      tr.dataset.texto = normalizar(`${clave} ${f.materia}`);
      tr.cells[6].innerHTML = (f.tipo.toUpperCase().match(/[A-Z]/g) || [])
        .map((l) => `<span class="sh-tipo-badge" title="${escapeHTML(TIPOS_MATERIA[l] || l)}">${l}</span>`)
        .join("");
      tr.cells[8].innerHTML =
        f.extra === "SI"
          ? `<span class="sh-pill is-num" title="Calificación numérica">Numérica</span>`
          : `<span class="sh-pill is-acr" title="Acreditado / No acreditado">Acred.</span>`;
      chipsReq(tr.cells[9], f.prereq);
      chipsReq(tr.cells[10], f.coreq);
    });

    const $q = barra.querySelector("#cat-q");
    const $t = barra.querySelector("#cat-tipo");
    const $c = barra.querySelector("#cat-calif");
    const $n = barra.querySelector("#cat-cuenta");
    const filtrar = () => {
      const q = normalizar($q.value.trim());
      let n = 0;
      trs.forEach((tr) => {
        const ok =
          (!q || tr.dataset.texto.includes(q)) && (!$t.value || tr.dataset.tipo.includes($t.value)) && (!$c.value || tr.dataset.extra === $c.value);
        tr.hidden = !ok;
        if (ok) n++;
      });
      $n.textContent = `${n} de ${trs.length} materias`;
    };
    [$q, $t, $c].forEach((e) => e.addEventListener("input", filtrar));
    tabla.addEventListener("click", (e) => {
      const b = e.target.closest?.("[data-go]");
      if (!b) return;
      const objetivo = trs.find((tr) => tr.getAttribute("data-sh-clave") === b.dataset.go);
      if (!objetivo) return;
      $q.value = "";
      $t.value = $c.value = "";
      filtrar();
      objetivo.scrollIntoView({ behavior: "smooth", block: "center" });
      objetivo.classList.add("sh-row-flash");
      setTimeout(() => objetivo.classList.remove("sh-row-flash"), 1800);
    });
    filtrar();
    X.instalarTooltips(document);
  }

  // --- Consulta del Número de Seguro Social: pasos numerados
  function embellecerNSS() {
    const celda = document.querySelector("#tabCondiciones td");
    if (!celda) return;
    const titulo = limpiarTxt(document.querySelector("h1")?.textContent) || "Consulta tu número de seguro social";
    const lineas = celda.innerHTML
      .split(/<br\s*\/?>/i)
      .map((l) => l.replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim())
      .filter(Boolean);
    const plano = (h) => limpiarTxt(h.replace(/<[^>]+>/g, " "));
    const pasos = [];
    const contacto = [];
    let enContacto = false;
    lineas.forEach((l) => {
      const t = plano(l);
      if (!enContacto && !/^(\d+\.-|[A-F]\.\s)/.test(t) && /^(Si no conoces tu CURP|Nuestro domicilio|Pedro Moreno|Tel:|Correo electr[oó]nico\s+\S+@|https?:\/\/)/i.test(t)) enContacto = true;
      if (enContacto) return contacto.push(l);
      if (/^\d+\.-/.test(t)) pasos.push({ html: l.replace(/^\s*(?:<[^>]+>)*\s*\d+\.-\s*/, ""), sub: [], notas: [] });
      else if (/^[A-F]\.\s/.test(t) && pasos.length) pasos[pasos.length - 1].sub.push(l.replace(/^[A-F]\.\s*/, ""));
      else if (pasos.length) pasos[pasos.length - 1].notas.push(l);
    });
    if (pasos.length < 3) return; // formato distinto: se deja la página original
    const nss = reconstruirPagina(`
      <div class="sh-page-head sh-head-imss">
        <div class="sh-page-kicker">Servicios estudiantiles · IMSS</div>
        <h1>${escapeHTML(titulo.charAt(0) + titulo.slice(1).toLowerCase())}</h1>
        <div class="sh-page-status">Sigue estos pasos para concluir tu afiliación.</div>
      </div>
      <ol class="sh-steps">
        ${pasos
          .map(
            (p, i) => `<li>
              <span class="sh-step-n">${i + 1}</span>
              <div class="sh-step-body">
                <div class="sh-step-title">${p.html}</div>
                ${p.sub.length ? `<ul class="sh-step-sub">${p.sub.map((s) => `<li>${s}</li>`).join("")}</ul>` : ""}
                ${p.notas.length ? `<div class="sh-step-note">${p.notas.join("<br>")}</div>` : ""}
              </div>
            </li>`
          )
          .join("")}
      </ol>
      ${contacto.length ? `<div class="sh-card sh-contact"><div class="sh-card-title">Contacto</div><div class="sh-contact-body">${contacto.join("<br>")}</div></div>` : ""}
    `, "sh-nss");
    // El texto original trae colores de fondo y de letra propios (resaltados amarillos, letra blanca): se quitan
    nss.querySelectorAll("[style], [bgcolor], [color], [face], [size], [class*='resalt'], mark").forEach((el) => {
      ["style", "bgcolor", "color", "face", "size"].forEach((at) => el.removeAttribute(at));
    });
    document.querySelectorAll("#sh-page-ui a").forEach((a) => {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    });
  }

  // --- Correo Office365
  function embellecerOffice365() {
    const original = document.getElementById("divDatos") || document.body;
    const celdas = [...document.querySelectorAll("td")].map((t) => limpiarTxt(t.textContent));
    const login = (celdas.find((t) => /^Login:/i.test(t)) || "").replace(/^Login:\s*/i, "");
    const pass = (celdas.find((t) => /^Password:/i.test(t)) || "").replace(/^Password:\s*/i, "");
    const botonImprimir = document.querySelector('input[type="button"][onclick*="imprimirDiv"]');
    const mensajeOriginal = limpiarTxt(
      [...document.querySelectorAll("td")]
        .map((t) => limpiarTxt(t.textContent))
        .filter((t) => t.length > 40 && !/^Login|^Password|portal\.office|Por favor confirma|Este password/i.test(t))[0] || ""
    );
    const URL_SOLICITUD = "https://cgta.udg.mx/office365/solicitud-office-365";
    const ICON_MAIL =
      '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';

    const ui = reconstruirPagina(`
      <div class="sh-page-head sh-head-o365">
        <div class="sh-page-kicker">Correo institucional</div>
        <h1>Tu cuenta Office 365</h1>
        <div class="sh-page-status">Microsoft · Windows · Office, incluida con tu cuenta UdeG.</div>
      </div>

      ${
        login
          ? `<div class="sh-card sh-cred">
              <div class="sh-cred-ico">${ICON_MAIL}</div>
              <div class="sh-cred-main">
                <div class="sh-cred-row"><small>Usuario (login)</small>
                  <div><code id="o365-login">${escapeHTML(login)}</code><button type="button" class="sh-btn sh-btn-outline" data-copy="o365-login">Copiar</button></div></div>
                <div class="sh-cred-row"><small>Contraseña temporal</small>
                  <div><code id="o365-pass" data-valor="${escapeHTML(pass)}">••••••••••••</code>
                  <button type="button" class="sh-btn sh-btn-outline" id="o365-ver">Mostrar</button>
                  <button type="button" class="sh-btn sh-btn-outline" id="o365-copy-pass">Copiar</button></div></div>
                <p class="sh-cred-note">Esta contraseña es solo para <b>Office365</b> y es temporal: deberás cambiarla la primera vez que ingreses.</p>
              </div>
            </div>`
          : mensajeOriginal
            ? `<div class="sh-card"><p style="margin:0;line-height:1.55;">${escapeHTML(mensajeOriginal)}</p></div>`
            : ""
      }

      <div class="sh-actions-grid">
        <a class="sh-action is-primary" href="https://portal.office.com/" target="_blank" rel="noopener noreferrer">
          <b>Abrir Office 365</b><span>portal.office.com</span></a>
        <a class="sh-action is-accent" href="${URL_SOLICITUD}" target="_blank" rel="noopener noreferrer">
          <b>Solicitar o recuperar mi cuenta</b><span>cgta.udg.mx/office365/solicitud-office-365</span></a>
        <a class="sh-action" href="https://cgta.udg.mx/office365" target="_blank" rel="noopener noreferrer">
          <b>Ayuda e información</b><span>cgta.udg.mx/office365</span></a>
        ${botonImprimir ? `<button type="button" class="sh-action" id="o365-print"><b>Imprimir mis datos</b><span>Guarda una copia en papel o PDF</span></button>` : ""}
      </div>
      ${
        login
          ? `<div class="sh-hint">Confirma que guardaste esta información: una vez confirmada no volverá a mostrarse y no podrás recuperarla.</div>`
          : ""
      }
    `);

    ui.querySelectorAll("[data-copy]").forEach((b) =>
      b.addEventListener("click", () => {
        const txt = ui.querySelector("#" + b.dataset.copy).textContent;
        navigator.clipboard?.writeText(txt).then(() => {
          b.textContent = "¡Copiado!";
          setTimeout(() => (b.textContent = "Copiar"), 1500);
        });
      })
    );
    const passEl = ui.querySelector("#o365-pass");
    ui.querySelector("#o365-ver")?.addEventListener("click", (e) => {
      const oculto = passEl.textContent.startsWith("•");
      passEl.textContent = oculto ? passEl.dataset.valor : "••••••••••••";
      e.target.textContent = oculto ? "Ocultar" : "Mostrar";
    });
    ui.querySelector("#o365-copy-pass")?.addEventListener("click", (e) => {
      navigator.clipboard?.writeText(passEl.dataset.valor).then(() => {
        e.target.textContent = "¡Copiado!";
        setTimeout(() => (e.target.textContent = "Copiar"), 1500);
      });
    });
    ui.querySelector("#o365-print")?.addEventListener("click", () => botonImprimir.click());
    void original;
  }

  // Correo Google (Google Apps for Education)
  function embellecerCorreoGoogle() {
    const textos = [...document.querySelectorAll("td")].map((t) => limpiarTxt(t.textContent));
    const despuesDe = (rotulo) => {
      const i = textos.findIndex((t) => rotulo.test(t));
      return i >= 0 ? textos[i + 1] || "" : "";
    };
    const correo = textos.find((t) => /^[\w.+-]+@[\w.-]+\.\w+$/.test(t)) || "";
    const pass = despuesDe(/contrase(ñ|n)a temporal/i);
    const url = (document.querySelector('a[href*="gmail"]')?.getAttribute("href") || "https://mail.google.com").replace(/^http:\/\/gmail\.com\/?$/i, "https://mail.google.com/");
    const accesoTxt = despuesDe(/Esta cuenta te da acceso/i);
    const nota = (accesoTxt.match(/\(([^)]*)\)/) || [])[1] || "";
    const servicios = accesoTxt.replace(/\([^)]*\)/g, "").split(",").map((x) => limpiarTxt(x)).filter(Boolean);
    const aviso = textos.find((t) => /gener[oó] correctamente|ya cuentas|ya tienes|no es posible|error/i.test(t)) || "";
    if (!correo && !aviso) return false;

    const ICON_G =
      '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
    const ui = reconstruirPagina(`
      <div class="sh-page-head sh-head-google">
        <div class="sh-page-kicker">Correo institucional</div>
        <h1>Tu cuenta de Google</h1>
        <div class="sh-page-status">${escapeHTML(aviso || "Google Workspace for Education")}</div>
      </div>
      ${
        correo
          ? `<div class="sh-card sh-cred">
              <div class="sh-cred-ico">${ICON_G}</div>
              <div class="sh-cred-main">
                <div class="sh-cred-row"><small>Correo</small>
                  <div><code id="gg-correo">${escapeHTML(correo)}</code><button type="button" class="sh-btn sh-btn-outline" data-copy="gg-correo">Copiar</button></div></div>
                ${
                  pass
                    ? `<div class="sh-cred-row"><small>Contraseña temporal</small>
                        <div><code id="gg-pass" data-valor="${escapeHTML(pass)}">••••••••••••</code>
                        <button type="button" class="sh-btn sh-btn-outline" id="gg-ver">Mostrar</button>
                        <button type="button" class="sh-btn sh-btn-outline" id="gg-copy-pass">Copiar</button></div></div>`
                    : ""
                }
                <p class="sh-cred-note">La contraseña es temporal: cámbiala la primera vez que ingreses.</p>
              </div>
            </div>`
          : ""
      }
      ${
        servicios.length
          ? `<div class="sh-card"><div class="sh-card-title">Esta cuenta te da acceso a</div>
              <div class="sh-chip-row">${servicios.map((x) => `<span class="of-chip">${escapeHTML(x)}</span>`).join("")}</div>
              ${nota ? `<div class="sh-hint" style="margin:8px 0 0;">${escapeHTML(nota.charAt(0).toUpperCase() + nota.slice(1))}</div>` : ""}</div>`
          : ""
      }
      <div class="sh-actions-grid">
        <a class="sh-action is-primary" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer"><b>Abrir Gmail</b><span>${escapeHTML(url.replace(/^https?:\/\//, ""))}</span></a>
        <a class="sh-action" href="https://classroom.google.com/" target="_blank" rel="noopener noreferrer"><b>Google Classroom</b><span>classroom.google.com</span></a>
        <a class="sh-action" href="https://meet.google.com/" target="_blank" rel="noopener noreferrer"><b>Google Meet</b><span>meet.google.com</span></a>
        <a class="sh-action" href="https://drive.google.com/" target="_blank" rel="noopener noreferrer"><b>Google Drive</b><span>drive.google.com</span></a>
      </div>`);
    ui.querySelectorAll("[data-copy]").forEach((b) =>
      b.addEventListener("click", () => {
        navigator.clipboard?.writeText(ui.querySelector("#" + b.dataset.copy).textContent).then(() => {
          b.textContent = "¡Copiado!";
          setTimeout(() => (b.textContent = "Copiar"), 1500);
        });
      })
    );
    const passEl = ui.querySelector("#gg-pass");
    ui.querySelector("#gg-ver")?.addEventListener("click", (e) => {
      const oculto = passEl.textContent.startsWith("•");
      passEl.textContent = oculto ? passEl.dataset.valor : "••••••••••••";
      e.target.textContent = oculto ? "Ocultar" : "Mostrar";
    });
    ui.querySelector("#gg-copy-pass")?.addEventListener("click", (e) => {
      navigator.clipboard?.writeText(passEl.dataset.valor).then(() => {
        e.target.textContent = "¡Copiado!";
        setTimeout(() => (e.target.textContent = "Copiar"), 1500);
      });
    });
    return true;
  }

  alListo(() => {
    if (esTop || esMenu || !document.body) return;
    try {
      const titulo = limpiarTxt(document.title);
      const txt = textoDoc(document);
      if (/CATALOGO DE CURSOS POR CARRERA/i.test(txt) && /SUBJ/.test(document.body.textContent)) embellecerCatalogo();
      else if (document.getElementById("tabCondiciones") && /Seguro Social/i.test(txt)) embellecerNSS();
      else if (/sgpctag/.test(urlActual()) || /Google Apps for Education/i.test(txt)) embellecerCorreoGoogle();
      // Office365: solo con señales propias de esa página (otras páginas con #divDatos, como Prerregistro, no deben confundirse)
      else if (/slplive/.test(urlActual()) || /Office365/i.test(titulo) || /DATOS DE TU CUENTA Office365/i.test(txt)) embellecerOffice365();
    } catch (e) {
      console.warn("[SIIAU+] embellecer:", e);
    }
    revelar();
  });
})();

// ---------------------------------------------------------------------------
// Oculta el botón "Cambio NIP" (por ahora no funciona) en cualquier frame de SIIAU
// ---------------------------------------------------------------------------
(() => {
  const TEXTO_NIP = /\bcambi(?:o|ar)\s+(?:de\s+|del\s+|tu\s+|su\s+)?n\.?\s?i\.?\s?p\b/i;
  const HREF_NIP = /cambio[_\-.]?nip|cambionip|cambia[_\-.]?nip|nip[_\-.]?cambio/i;
  const CANDIDATOS = 'a, button, input[type="button"], input[type="submit"], input[type="image"], area';

  const barrer = () => {
    document.querySelectorAll(CANDIDATOS).forEach((el) => {
      if (el.classList.contains("sh-oculto-nip")) return;
      const txt = (el.textContent || el.value || el.alt || el.title || "").replace(/\s+/g, " ").trim();
      const href = el.getAttribute("href") || el.getAttribute("onclick") || "";
      if (!((txt.length <= 40 && TEXTO_NIP.test(txt)) || HREF_NIP.test(href))) return;
      el.classList.add("sh-oculto-nip");
      // Si el botón es lo único de su fila / elemento de lista, se oculta también el contenedor
      const cont = el.closest("tr, li");
      if (cont && cont.querySelectorAll(CANDIDATOS).length === 1) cont.classList.add("sh-oculto-nip");
    });
  };

  const iniciar = () => {
    barrer();
    let t = null;
    new MutationObserver(() => {
      clearTimeout(t);
      t = setTimeout(barrer, 120);
    }).observe(document.documentElement, { childList: true, subtree: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar, { once: true });
  else iniciar();
})();

// ---------------------------------------------------------------------------
// Portal SIIAU: si se llegó desde el botón "Salir", presiona "Cerrar sesión." automáticamente
// ---------------------------------------------------------------------------
(() => {
  if (window.top !== window) return;
  if (!/(^|\.)mw\.siiau\.udg\.mx$/i.test(location.hostname) || !/^\/portal/i.test(location.pathname)) return;
  const VIGENCIA_MS = 60 * 1000;
  const iniciar = async () => {
    let t = 0;
    try {
      t = (await chrome.storage.local.get("siiau_salir_pendiente")).siiau_salir_pendiente || 0;
    } catch (err) {}
    if (!t || Date.now() - t > VIGENCIA_MS) {
      if (t) chrome.storage.local.remove("siiau_salir_pendiente");
      return;
    }
    const buscar = () =>
      [...document.querySelectorAll("a")].find((a) => /^\s*Cerrar sesi[oó]n\.?\s*$/i.test(a.textContent || ""));
    let intentos = 0;
    const reloj = setInterval(() => {
      const enlace = buscar();
      if (enlace && document.readyState === "complete") {
        clearInterval(reloj);
        chrome.storage.local.remove("siiau_salir_pendiente"); // se borra antes de pulsar para no repetir
        setTimeout(() => enlace.click(), 400); // margen para que PrimeFaces termine de cargar
      } else if (++intentos > 50) {
        clearInterval(reloj); // ~15 s sin encontrar el enlace: se abandona
        chrome.storage.local.remove("siiau_salir_pendiente");
      }
    }, 300);
  };
  iniciar();
})();

