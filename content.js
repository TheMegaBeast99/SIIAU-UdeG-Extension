(() => {
  const DIAS_LISTA = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const DIAS_MAP = { L: "Lunes", M: "Martes", I: "Miércoles", J: "Jueves", V: "Viernes", S: "Sábado" };

  const CENTROS = [
    { code: "D", name: "D - C.U. DE CS. EXACTAS E ING. (CUCEI)" },
    { code: "C", name: "C - C.U. DE CS. ECONOMICO-ADMVAS. (CUCEA)" },
    { code: "E", name: "E - C.U. DE CS. DE LA SALUD (CUCS)" },
    { code: "F", name: "F - C.U. DE CS. SOCIALES Y HUM. (CUCSH)" },
    { code: "A", name: "A - C.U. DE ARTE, ARQ. Y DISEÑO (CUAAD)" },
    { code: "B", name: "B - C.U. DE CS. BIOLOGICO Y AGR. (CUCBA)" },
    { code: "Z", name: "Z - C. U. DE TONALA (CUTONALA)" },
    { code: "3", name: "3 - C. U. DE TLAJOMULCO (CUTLAJO)" },
    { code: "4", name: "4 - C. U. DE GUADALAJARA" },
    { code: "5", name: "5 - C.U. DE TLAQUEPAQUE" },
    { code: "6", name: "6 - C.U. DE CHAPALA" },
    { code: "G", name: "G - C.U. DE LOS ALTOS (CUALTOS)" },
    { code: "H", name: "H - C.U. DE LA CIENEGA (CUCIENEGA)" },
    { code: "I", name: "I - C.U. DE LA COSTA (CUCOSTA)" },
    { code: "J", name: "J - C.U. DE LA COSTA SUR (CUCSUR)" },
    { code: "K", name: "K - C.U. DEL SUR (CUSUR)" },
    { code: "M", name: "M - C. U. DE LOS VALLES (CUVALLES)" },
    { code: "N", name: "N - C.U. DEL NORTE (CUNORTE)" },
    { code: "U", name: "U - C. U. DE LOS LAGOS (CULAGOS)" },
    { code: "X", name: "X - SIST. DE UNIVERSIDAD VIRTUAL (SUV)" }
  ];

  const CICLOS = [
    { code: "202720", label: "202720 - Calendario 27 B" },
    { code: "202710", label: "202710 - Calendario 27 A" },
    { code: "202620", label: "202620 - Calendario 26 B" },
    { code: "202680", label: "202680 - Ciclo de Verano 2026" },
    { code: "202610", label: "202610 - Calendario 26 A" },
    { code: "202520", label: "202520 - Calendario 25 B" }
  ];

  const PALETA_COLORES = [
    { bg: "#dbeafe", fg: "#1e3a8a" },
    { bg: "#dcfce7", fg: "#14532d" },
    { bg: "#fef3c7", fg: "#78350f" },
    { bg: "#f3e8ff", fg: "#581c87" },
    { bg: "#ffe4e6", fg: "#881337" },
    { bg: "#ccfbf1", fg: "#134e4a" },
    { bg: "#ffedd5", fg: "#7c2d12" },
    { bg: "#e0e7ff", fg: "#312e81" }
  ];

  // =========================================================================
  // 0. ALMACENAMIENTO, FRAMES Y NAVEGACIÓN ENTRE FRAMES
  // =========================================================================
  const store = {
    get(keys) {
      return new Promise((resolve) => {
        try {
          chrome.storage.local.get(keys, (d) => {
            void chrome.runtime.lastError;
            resolve(d || {});
          });
        } catch (e) {
          resolve({});
        }
      });
    },
    set(obj) {
      return new Promise((resolve) => {
        try {
          chrome.storage.local.set(obj, () => {
            void chrome.runtime.lastError;
            resolve();
          });
        } catch (e) {
          resolve();
        }
      });
    }
  };

  const limpiarTxt = (s) => (s || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  const normalizar = (s) =>
    limpiarTxt(s)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const escapeHTML = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const ICONOS = {
    inicio:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
    info:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
    escudo:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    foco:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z"/></svg>',
    modulos:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
    calendario:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    ficha:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    horario:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
    virtual:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    boleta:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>'
  };

  // Busca una ventana (frame) por nombre recorriendo todo el árbol de frames.
  function buscarVentana(nombre) {
    try {
      if (window.name === nombre) return window;
    } catch (e) {}
    const visitar = (w, prof) => {
      if (prof > 6) return null;
      let n = 0;
      try {
        n = w.frames.length;
      } catch (e) {
        return null;
      }
      for (let i = 0; i < n; i++) {
        let f = null;
        try {
          f = w.frames[i];
        } catch (e) {
          continue;
        }
        try {
          if (f.name === nombre) return f;
        } catch (e) {}
        const r = visitar(f, prof + 1);
        if (r) return r;
      }
      return null;
    };
    try {
      return visitar(window.top, 0);
    } catch (e) {
      return null;
    }
  }

  // Al recargar o ir al inicio desde la barra superior, el frame puede quedar en /wus/;
  // las consultas (sgphist, sgpcata…) existen en /wal/. Se prueba /wal/ primero y, si
  // responde 404, la carpeta actual; la que funcione se recuerda.
  let baseOk = null;
  function basesSIIAU() {
    const dir = window.location.href.replace(/[?#].*$/, "").replace(/[^/]*$/, "");
    const wal = window.location.origin + "/wal/";
    const actual = dir.includes("/wus/") ? dir.replace("/wus/", "/wal/") : dir;
    return [...new Set([actual, wal, dir])];
  }

  function urlSIIAU(relativa) {
    return new URL(relativa, baseOk || basesSIIAU()[0]).href;
  }

  async function fetchSIIAU(relativa, opciones) {
    const bases = baseOk ? [baseOk] : basesSIIAU();
    let ultima = null;
    for (const b of bases) {
      const res = await fetch(new URL(relativa, b).href, opciones);
      ultima = res;
      if (res.status !== 404) {
        baseOk = b;
        return res;
      }
    }
    return ultima;
  }

  function detectarPidm() {
    let pidm = "";
    const regex = /p_pidm_n=(\d+)|pidmp=(\d+)|pPidm=(\d+)/i;
    const mUrl = window.location.search.match(regex);
    if (mUrl) pidm = mUrl[1] || mUrl[2] || mUrl[3];

    const buscar = (d) => {
      if (pidm || !d) return;
      try {
        const m = (d.documentElement?.innerHTML || "").match(regex);
        if (m) pidm = m[1] || m[2] || m[3];
      } catch (e) {}
    };
    buscar(document);
    if (!pidm) {
      for (const nombre of ["Menu", "Contenido"]) {
        try {
          buscar(buscarVentana(nombre)?.document);
        } catch (e) {}
      }
    }

    try {
      if (pidm) localStorage.setItem("siiau_active_pidm", pidm);
      else pidm = localStorage.getItem("siiau_active_pidm") || "";
    } catch (e) {}
    return pidm;
  }

  // =========================================================================
  // VISTA ADAPTABLE: en pantallas angostas el menú lateral se oculta y se abre
  // a pantalla completa con el botón ☰ de la barra superior.
  // El estado vive en atributos data-* del <frameset> (compartido entre frames).
  // =========================================================================
  const ANCHO_COMPACTO = 820;
  const SEL_MENU = 'frame[name="Menu"],iframe[name="Menu"]';

  // El frame "Menu" puede estar en la página principal o en un documento intermedio:
  // se busca subiendo por los ancestros y, si no, recorriendo todo el árbol de frames.
  function buscarHostMenu() {
    const probar = (w) => {
      try {
        const el = w.document.querySelector(SEL_MENU);
        return el ? { win: w, el } : null;
      } catch (e) {
        return null;
      }
    };
    let w = window;
    for (let i = 0; i < 8; i++) {
      const r = probar(w);
      if (r) return r;
      let padre = null;
      try {
        padre = w.parent;
      } catch (e) {}
      if (!padre || padre === w) break;
      w = padre;
    }
    const recorrer = (win, prof) => {
      if (prof > 6) return null;
      const r = probar(win);
      if (r) return r;
      let n = 0;
      try {
        n = win.frames.length;
      } catch (e) {
        return null;
      }
      for (let i = 0; i < n; i++) {
        let f = null;
        try {
          f = win.frames[i];
        } catch (e) {
          continue;
        }
        const x = recorrer(f, prof + 1);
        if (x) return x;
      }
      return null;
    };
    try {
      return recorrer(window.top, 0);
    } catch (e) {
      return null;
    }
  }

  function esCompacto() {
    const host = buscarHostMenu();
    try {
      return (host ? host.win.innerWidth : window.top.innerWidth) <= ANCHO_COMPACTO;
    } catch (e) {
      return window.innerWidth <= ANCHO_COMPACTO;
    }
  }

  function aplicarLayoutAdaptable() {
    const host = buscarHostMenu();
    if (!host) return false;
    const menu = host.el;
    const cont = host.win.document.querySelector('frame[name="Contenido"],iframe[name="Contenido"]');
    const caja = menu.parentElement;
    const compacto = esCompacto();
    const abierto = caja.dataset.siiauMenuAbierto === "1";

    // A) Frames dentro de un <frameset>: se cambian las columnas
    if (caja.tagName === "FRAMESET") {
      const attrs = ["cols", "border", "frameborder", "framespacing"];
      if (caja.dataset.siiauOrig === undefined) {
        caja.dataset.siiauOrig = JSON.stringify(attrs.map((a) => caja.getAttribute(a)));
      }
      const originales = JSON.parse(caja.dataset.siiauOrig);
      if (!compacto) {
        attrs.forEach((a, i) => {
          const v = originales[i];
          if (v === null) caja.removeAttribute(a);
          else if (caja.getAttribute(a) !== v) caja.setAttribute(a, v);
        });
        return true;
      }
      const cols = [...caja.children]
        .map((c) => {
          if (c === menu) return abierto ? "100%" : "0";
          if (c === cont) return abierto ? "0" : "*";
          return "0";
        })
        .join(",");
      if (caja.getAttribute("cols") !== cols) caja.setAttribute("cols", cols);
      ["border", "frameborder", "framespacing"].forEach((a) => caja.setAttribute(a, "0"));
      return true;
    }

    // B) <iframe> sueltos: el menú se superpone o se oculta con CSS
    if (menu.dataset.siiauEstiloOrig === undefined) menu.dataset.siiauEstiloOrig = menu.getAttribute("style") || "";
    if (!compacto) {
      menu.setAttribute("style", menu.dataset.siiauEstiloOrig);
    } else if (abierto) {
      menu.setAttribute(
        "style",
        "position:fixed;top:54px;left:0;width:100%;height:calc(100% - 54px);z-index:9999;background:#f1f5f9;"
      );
    } else {
      menu.setAttribute("style", "display:none;");
    }
    return true;
  }

  function alternarMenuMovil(forzar) {
    const host = buscarHostMenu();
    if (!host) {
      console.warn("[SIIAU+] No se encontró el frame 'Menu' para abrir/cerrar el menú.");
      return false;
    }
    const caja = host.el.parentElement;
    const nuevo = typeof forzar === "boolean" ? forzar : caja.dataset.siiauMenuAbierto !== "1";
    caja.dataset.siiauMenuAbierto = nuevo ? "1" : "0";
    aplicarLayoutAdaptable();
    try {
      buscarVentana("topFrame")?.document.getElementById("siiau-menu-burger")?.setAttribute("aria-expanded", String(nuevo));
    } catch (e) {}
    return nuevo;
  }

  // Se instala en el documento que contiene al frame "Menu": ajusta el layout al cargar y al cambiar el tamaño
  function instalarLayoutAdaptable() {
    if (!document.querySelector(SEL_MENU)) return;
    const ajustar = () => {
      document.querySelector('frame[name="Menu"]')?.setAttribute("scrolling", "auto"); // el menú se desliza si no cabe
      aplicarLayoutAdaptable();
    };
    ajustar();
    window.addEventListener("resize", ajustar);
  }

  // =========================================================================
  // "DARSE DE BAJA": primero un mensaje para pensarlo; si aun así quiere seguir,
  // se muestran los enlaces y pasos para empezar. Se dibuja sobre el frame
  // "Contenido" (la barra superior es muy delgada) dentro de un Shadow DOM.
  // =========================================================================
  function abrirModalBaja() {
    if (esCompacto()) alternarMenuMovil(false);
    let doc = null;
    try {
      doc = buscarVentana("Contenido")?.document || null;
    } catch (e) {}
    if (!doc || !doc.body) {
      window.open("https://mw.siiau.udg.mx/Portal/", "_blank", "noopener");
      return;
    }
    doc.getElementById("siiau-baja-host")?.remove();

    const host = doc.createElement("div");
    host.id = "siiau-baja-host";
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>
        :host { all: initial; }
        * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; }
        .ov { position: fixed; inset: 0; z-index: 2147483000; display: flex; align-items: center; justify-content: center;
              padding: 14px; background: rgba(15, 23, 42, 0.62); animation: fade .18s ease-out; }
        .card { width: min(100%, 470px); max-height: 100%; display: flex; flex-direction: column; overflow: hidden; background: #fff; border-radius: 16px;
                box-shadow: 0 24px 60px rgba(15, 23, 42, 0.45); animation: pop .22s ease-out; color: #1e293b; }
        .head { padding: 22px 24px 18px; color: #fff; text-align: center; background: linear-gradient(135deg, #0f294a 0%, #1e3a8a 100%); }
        .head.rojo { background: linear-gradient(135deg, #7f1d1d 0%, #b91c1c 100%); }
        .ico { width: 54px; height: 54px; margin: 0 auto 10px; border-radius: 50%; display: flex; align-items: center;
               justify-content: center; background: rgba(255,255,255,.16); border: 1px solid rgba(255,255,255,.3); }
        h2 { margin: 0; font-size: 20px; line-height: 1.25; font-weight: 800; }
        .sub { margin: 6px 0 0; font-size: 13px; color: #dbeafe; }
        .head.rojo .sub { color: #fee2e2; }
        .card[hidden] { display: none; }
        .head { flex-shrink: 0; }
        .body { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 18px 24px 6px; font-size: 14px; line-height: 1.55; }
        .body p { margin: 0 0 12px; }
        .razones { margin: 0 0 14px; padding: 0; list-style: none; display: grid; gap: 8px; }
        .razones li { display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px; background: #eff6ff;
                      border: 1px solid #bfdbfe; border-radius: 10px; font-size: 13.5px; }
        .razones li b { color: #0f294a; }
        .razones svg { flex-shrink: 0; margin-top: 2px; color: #1d4ed8; }
        .acciones { flex-shrink: 0; display: flex; flex-direction: column; gap: 8px; padding: 12px 24px 20px; border-top: 1px solid #e2e8f0; background: #fff; }
        button, a.btn { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; min-height: 42px;
                        padding: 10px 14px; border-radius: 10px; font-size: 14px; font-weight: 700; cursor: pointer;
                        text-decoration: none; border: 1px solid transparent; transition: background .15s, transform .05s; }
        button:active, a.btn:active { transform: translateY(1px); }
        .quedarme { background: #1d4ed8; color: #fff; }
        .quedarme:hover { background: #1e40af; }
        .seguir { background: #fff; color: #b91c1c; border-color: #fca5a5; font-weight: 600; font-size: 13px; }
        .seguir:hover { background: #fef2f2; }
        .volver { background: #f1f5f9; color: #334155; border-color: #cbd5e1; font-weight: 600; }
        .volver:hover { background: #e2e8f0; }
        .pasos { margin: 0 0 12px; padding: 0; list-style: none; counter-reset: p; display: grid; gap: 10px; }
        .pasos li { counter-increment: p; position: relative; padding: 12px 12px 12px 48px; background: #f8fafc;
                    border: 1px solid #e2e8f0; border-radius: 10px; font-size: 13.5px; }
        .pasos li::before { content: counter(p); position: absolute; left: 12px; top: 12px; width: 26px; height: 26px; border-radius: 50%;
                            background: #b91c1c; color: #fff; font-weight: 800; font-size: 13px; display: flex; align-items: center; justify-content: center; }
        .pasos strong { display: block; color: #0f172a; margin-bottom: 2px; }
        .pasos a { color: #1d4ed8; font-weight: 600; word-break: break-word; }
        .nota { margin: 0 0 12px; padding: 10px 12px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px;
                font-size: 12.5px; color: #78350f; }
        .centro-lbl { display: block; margin: 4px 0 6px; font-size: 12px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: .03em; }
        select { width: 100%; min-height: 40px; margin-bottom: 8px; padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 10px; background: #fff; font-size: 14px; color: #1e293b; }
        details { margin: 12px 0; padding: 8px 12px; border: 1px solid #e2e8f0; border-radius: 10px; background: #f8fafc; font-size: 13px; }
        summary { cursor: pointer; font-weight: 700; color: #0f172a; }
        .docs { margin: 8px 0 2px; padding-left: 18px; }
        .docs li { margin-bottom: 4px; }
        .nota a { color: #1d4ed8; font-weight: 600; }
        @media (max-height: 640px) {
          .head { padding: 12px 18px 10px; }
          .ico { display: none; }
          h2 { font-size: 17px; }
          .body { padding: 12px 18px 4px; font-size: 13px; }
          .acciones { padding: 10px 18px 12px; }
          button, a.btn { min-height: 38px; }
        }
        @media (max-width: 420px) { .body, .acciones { padding-left: 16px; padding-right: 16px; } }
        @keyframes fade { from { opacity: 0 } to { opacity: 1 } }
        @keyframes pop { from { opacity: 0; transform: scale(.96) translateY(6px) } to { opacity: 1; transform: none } }
        @media (prefers-reduced-motion: reduce) { .ov, .card { animation: none; } }
      </style>
      <div class="ov" role="dialog" aria-modal="true" aria-labelledby="t">
        <div class="card" id="paso1">
          <div class="head">
            <div class="ico"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg></div>
            <h2 id="t">Antes de decidir, respira un momento</h2>
            <p class="sub">Sabemos que no es una decisión fácil.</p>
          </div>
          <div class="body">
            <p>Llegaste hasta aquí con esfuerzo: cada materia aprobada, cada madrugada de estudio y cada ciclo cuentan. Los días difíciles se sienten definitivos, pero casi siempre pasan.</p>
            <ul class="razones">
              <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg><span><b>Quizá no necesitas irte, sino un ajuste.</b> Menos materias, otro horario o un ciclo de pausa pueden cambiar mucho.</span></li>
              <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg><span><b>Habla con alguien antes.</b> Tu coordinador de carrera o un tutor pueden orientarte. Existe la <b>licencia</b>, que te permite pausar sin perder tu lugar (consúltala en tu Control Escolar).</span></li>
              <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg><span><b>Tu lugar se ganó con trabajo.</b> Volver después suele ser más complicado que pedir ayuda hoy.</span></li>
            </ul>
            <p style="font-size:13px;color:#475569;">Si lo que pesa es algo personal o emocional, también merece atención: no tienes que cargarlo solo.</p>
          </div>
          <div class="acciones">
            <button type="button" class="quedarme" id="quedarme">Mejor me quedo 💙</button>
            <button type="button" class="seguir" id="seguir">Aun así quiero continuar</button>
          </div>
        </div>

        <div class="card" id="paso2" hidden>
          <div class="head rojo">
            <div class="ico"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg></div>
            <h2>Baja voluntaria: por dónde empezar</h2>
            <p class="sub">Respetamos tu decisión. Estos son los pasos generales.</p>
          </div>
          <div class="body">
            <ol class="pasos">
              <li><strong>Revisa y liquida adeudos</strong>Entra a <a href="http://siiauescolar.siiau.udg.mx" target="_blank" rel="noopener noreferrer">SIIAU / LEO</a> y verifica que no tengas adeudos financieros, de matrícula o de biblioteca.</li>
              <li><strong>Obtén y llena la solicitud de baja voluntaria</strong>Descarga el formato en el portal de Control Escolar de tu centro o pídelo en ventanilla. Recaba la firma o visto bueno de tu coordinación de carrera (y de biblioteca u otras áreas, si tu plantel lo exige).</li>
              <li><strong>Paga el arancel, si aplica</strong>Genera tu orden de pago desde SIIAU o en la caja de tu plantel y págala en ventanilla bancaria o por los medios autorizados.</li>
              <li><strong>Entrega tu expediente en Control Escolar</strong>Acude en persona a la Coordinación de Control Escolar de tu centro con todos tus documentos.</li>
              <li><strong>Recoge tus documentos y confirma tu estatus</strong>Cuando se procese la baja, recoge tus documentos originales de ingreso y verifica en SIIAU que tu estatus esté actualizado.</li>
            </ol>

            <label class="centro-lbl" for="centro-sel">Página de baja voluntaria de tu centro</label>
            <select id="centro-sel"></select>
            <a class="btn quedarme" id="centro-link" href="http://www.escolar.udg.mx" target="_blank" rel="noopener noreferrer">Abrir página de mi centro</a>

            <details>
              <summary>Documentación habitual</summary>
              <ul class="docs">
                <li>Solicitud de baja voluntaria llenada y firmada.</li>
                <li>Constancias de no adeudo (biblioteca, laboratorios, finanzas), según lo pida tu centro.</li>
                <li>Identificación oficial vigente con fotografía (INE, pasaporte, etc.).</li>
                <li>Comprobante de pago del trámite y de no adeudo de matrícula.</li>
                <li>Comprobante de entrega de documentos de ingreso (solicitud de ingreso o acuse).</li>
                <li>Credencial de estudiante vigente (algunos planteles la retienen al concluir).</li>
              </ul>
            </details>

            <div class="nota"><b>Antes de decidir:</b> si solo necesitas pausar tus estudios sin perder tu lugar, consulta la <a href="https://cugdl.udg.mx/servicios/control-escolar/alumnos/solicitud-licencia" target="_blank" rel="noopener noreferrer">Solicitud de Licencia</a> en tu Control Escolar antes de pedir una baja definitiva.</div>
            <div class="nota"><b>Seguro IMSS:</b> al darte de baja definitiva también se cancela tu seguro médico estudiantil ante el IMSS.</div>
            <div class="nota">Cada centro y preparatoria define sus propias fechas, formatos y costos. Confírmalo siempre en el sitio de tu plantel antes de acudir.</div>
          </div>
          <div class="acciones">
            <a class="btn volver" href="http://www.escolar.udg.mx" target="_blank" rel="noopener noreferrer">Control Escolar UdeG (escolar.udg.mx)</a>
            <button type="button" class="volver" id="cerrar">Cerrar</button>
          </div>
        </div>
      </div>`;    
    // ============================================================
    // SISTEMA DE MENSAJES ALEATORIOS Y EVENTOS SECRETOS
    // ============================================================

    const eventos = [

      // ----------------------------------------------------------
      // 1. TROLEOS COTIDIANOS
      // ----------------------------------------------------------

      {
        probabilidad: 11,
        titulo: "¿Otra víctima del sistema? 💀",
        subtitulo: "El semestre no se va a aprobar solo.",
        botonQuedarme: "Sobreviviré 💪",
        botonSeguir: "Me retiro 💀",
        contenido: `
          <p><b>¿Ya te cansaste?</b> Es comprensible.
          Entre trabajos, exámenes, tareas, prácticas y profesores
          que creen que su materia es la única que existe,
          cualquiera pierde la cordura.</p>

          <ul class="razones">
            <li><span><b>Los trabajos:</b> Siempre hay uno más.
            Siempre.</span></li>
            <li><span><b>Los exámenes:</b> Nunca preguntan lo que
            estudiaste.</span></li>
            <li><span><b>Los equipos:</b> Uno trabaja y los otros
            aparecen en la portada.</span></li>
          </ul>

          <p>Pero tranquilo. Todavía puedes salir de esta.
          Probablemente.</p>
        `
      },

      {
        probabilidad: 8,
        titulo: "El departamento de decepciones 🤨",
        subtitulo: "Tenemos algunas observaciones sobre tu trayectoria.",
        botonQuedarme: "Voy a cambiar 😇",
        botonSeguir: "No nací para esto",
        contenido: `
          <p>Hemos analizado tu historial académico y encontramos
          algunos patrones preocupantes:</p>

          <ul class="razones">
            <li><span><b>347 horas</b> diciendo que mañana
            comenzarás a estudiar.</span></li>
            <li><span><b>86 promesas</b> de organizar mejor
            tu tiempo.</span></li>
            <li><span><b>42 documentos</b> llamados
            "final_definitivo_ahora_si".</span></li>
            <li><span><b>Una cantidad alarmante</b> de tareas
            pendientes.</span></li>
          </ul>

          <p>Y ahora pretendes abandonar todo sin siquiera
          terminar de procrastinar.</p>

          <p><b>Qué falta de compromiso.</b></p>
        `
      },

      {
        probabilidad: 6,
        titulo: "Tu equipo de trabajo te extrañará 🥀",
        subtitulo: "Especialmente porque hacías todo tú.",
        botonQuedarme: "Soy el alma del equipo",
        botonSeguir: "Que se arreglen solos",
        contenido: `
          <p>Piensa en tus compañeros.</p>

          <p>¿Quién va a hacer las diapositivas?
          ¿Quién va a investigar? ¿Quién va a integrar
          el documento? ¿Quién va a corregir los errores
          cinco minutos antes de entregar?</p>

          <p>¿Quién va a recibir el mensaje de:
          <b>"Oye, ¿qué había que hacer?"</b></p>

          <p>Has sido una pieza fundamental de un sistema
          que probablemente no te merecía.</p>

          <p style="text-align:center;font-size:19px;">
            <b>Descansa, héroe anónimo del trabajo en equipo.</b>
          </p>
        `
      },

      {
        probabilidad: 5,
        titulo: "Una última entrega... 📚",
        subtitulo: "Siempre hay una última entrega.",
        botonQuedarme: "Una más y terminamos",
        botonSeguir: "No quiero más tareas",
        contenido: `
          <p>Recuerda esa sensación de terminar un trabajo
          y pensar que por fin tendrás un poco de paz.</p>

          <p>Entonces aparece otro.</p>
          <p>Y otro.</p>
          <p>Y otro más.</p>

          <p>De pronto tienes tres evaluaciones, dos proyectos,
          una exposición y una práctica que todavía no empiezas.</p>

          <p><b>La universidad no es una carrera de resistencia.</b></p>

          <p>Es una carrera de resistencia con obstáculos,
          horarios incompatibles y fechas de entrega simultáneas.</p>
        `
      },

      // ----------------------------------------------------------
      // 2. SARCASMO ACADÉMICO
      // ----------------------------------------------------------

      {
        probabilidad: 4,
        titulo: "Tu profesor tiene un mensaje para ti ☠️",
        subtitulo: "Dice que la actividad era muy sencilla.",
        botonQuedarme: "Aceptar mi destino",
        botonSeguir: "Presentar mi renuncia",
        contenido: `
          <p>"Es una actividad bastante sencilla.
          No deberían tardar más de un par de horas".</p>

          <p>La actividad consiste en:</p>

          <ul class="razones">
            <li><span>Leer 14 artículos.</span></li>
            <li><span>Consultar 3 libros.</span></li>
            <li><span>Realizar un proyecto completo.</span></li>
            <li><span>Entregar un reporte con formato específico.</span></li>
            <li><span>Exponer los resultados frente al grupo.</span></li>
          </ul>

          <p>Tiempo disponible: 24 horas.</p>

          <p style="text-align:center;font-size:19px;">
            <b>¿Y todavía te preguntas por qué quieres irte?</b>
          </p>
        `
      },

      {
        probabilidad: 3,
        titulo: "SIIAU te ha enviado una notificación 📩",
        subtitulo: "No tenemos buenas noticias.",
        botonQuedarme: "Leer los términos",
        botonSeguir: "Desinstalar la universidad",
        contenido: `
          <p>Estimado estudiante:</p>

          <p>Nos complace informarle que su solicitud ha sido
          recibida, procesada, revisada, enviada a otra oficina
          y posteriormente extraviada.</p>

          <p>Su trámite será atendido en un plazo de
          3 a 5 días hábiles, sin contar fines de semana,
          periodos vacacionales ni contingencias administrativas.</p>

          <p>Gracias por su comprensión.</p>

          <p style="text-align:center;font-size:19px;">
            <b>Atentamente: El sistema que nunca falla
            (según el sistema).</b>
          </p>
        `
      },

      {
        probabilidad: 2,
        titulo: "El promedio no te define... 📉",
        subtitulo: "Pero vaya que sabe arruinarte el día.",
        botonQuedarme: "Mi promedio no me vencerá",
        botonSeguir: "Que se quede con sus números",
        contenido: `
          <p>Hay cosas más importantes que una calificación.</p>

          <p>Tu salud, tu tranquilidad, tu familia, tus amistades,
          tus proyectos y todo aquello que existe fuera
          de un aula.</p>

          <p>Sin embargo, aquí estás, calculando cuánto necesitas
          sacar en el siguiente examen para no reprobar.</p>

          <p>Has convertido tu calculadora en un instrumento
          de supervivencia emocional.</p>

          <p style="text-align:center;">
            <b>La excelencia académica no debería costarte
            la capacidad de disfrutar tu propia vida.</b>
          </p>
        `
      },

      // ----------------------------------------------------------
      // 3. DRAMA Y NOSTALGIA
      // ----------------------------------------------------------

      {
        probabilidad: 1,
        titulo: "¿Te acuerdas de tu primer día? 🥺",
        subtitulo: "Parece que fue ayer...",
        botonQuedarme: "Recordar por qué empecé",
        botonSeguir: "Dejarlo todo",
        contenido: `
          <p>Entraste con ilusiones. Tenías metas, expectativas
          y una enorme motivación por aprender.</p>

          <p>Creías que podrías organizar tu tiempo, entregar
          todo puntualmente y mantener una vida equilibrada.</p>

          <p>Después llegaron los primeros trabajos.
          Las evaluaciones. Las entregas a medianoche.
          Los mensajes de los profesores.</p>

          <p>Y ahora estás aquí, frente a un botón que podría
          cambiar tu trayectoria académica.</p>

          <p style="text-align:center;font-size:19px;">
            <b>Qué bonito es crecer. Qué horrible es estudiar.</b>
          </p>

          <p>Al menos ya sabes que puedes sobrevivir
          a casi cualquier cosa.</p>
        `
      },

      {
        probabilidad: 0.5,
        titulo: "No llores. Todavía no. 🥀",
        subtitulo: "Hay recuerdos que duelen más que un examen final.",
        botonQuedarme: "Todavía tengo esperanzas",
        botonSeguir: "Ya no puedo más",
        contenido: `
          <p>Piensa en todas esas veces que dijiste:
          "Este semestre sí será diferente".</p>

          <p>En las libretas nuevas que compraste con tanta ilusión.
          En los horarios perfectamente organizados.
          En aquella lista de objetivos que escribiste
          convencido de que esta vez cumplirías todo.</p>

          <p>¿Dónde quedaron esas promesas?</p>

          <p>Algunas se cumplieron. Otras se quedaron esperando
          en una carpeta llamada
          <b>"IMPORTANTE_FINAL_AHORA_SÍ".</b></p>

          <p>Pero escucha...</p>

          <p>Tu valor no depende de una calificación,
          de un promedio ni de cuántas materias puedas
          aprobar en un semestre.</p>

          <p style="text-align:center;font-size:19px;">
            <b>No confundas estar cansado con haber fracasado.</b>
          </p>

          <p>Ahora ve a estudiar, que ya perdiste otros
          cinco minutos leyendo esto. 😭</p>
        `
      },

      {
        probabilidad: 0.25,
        titulo: "La despedida que no esperabas ❤️",
        subtitulo: "A veces los caminos cambian.",
        botonQuedarme: "Aún no es mi momento",
        botonSeguir: "Cerrar este capítulo",
        contenido: `
          <p>Quizá algún día recuerdes esta etapa y sonrías.</p>

          <p>Recordarás a las personas que conociste,
          los lugares que frecuentaste, las conversaciones
          en los pasillos y todas esas pequeñas experiencias
          que parecían insignificantes.</p>

          <p>Recordarás también las veces que te equivocaste,
          que tuviste miedo y que pensaste que no podrías.</p>

          <p>Quizá termines esta carrera. Quizá encuentres
          otro camino. Quizá descubras que lo que realmente
          querías estaba en otro lugar.</p>

          <p>Y cuando eso suceda, espero que no mires atrás
          con arrepentimiento por haber intentado algo.</p>

          <p style="text-align:center;font-size:20px;">
            <b>Tu historia no termina en una institución.</b>
          </p>
        `
      },

      // ----------------------------------------------------------
      // 4. MENSAJE CRUDO
      // ----------------------------------------------------------

      {
        probabilidad: 0.1,
        titulo: "Vámonos de aquí. Ya fue suficiente.",
        subtitulo: "Quizá abandonar sea la mejor decisión.",
        botonQuedarme: "Dar otra oportunidad",
        botonSeguir: "Cerrar este capítulo 🚪",
        contenido: `
          <p><b>Seamos honestos: no tienes por qué quedarte.</b></p>

          <p>Has invertido tiempo, dinero, esfuerzo y posiblemente
          años de tu vida en algo que quizá ya no quieres.</p>

          <p>¿Y qué? ¿Eso significa que estás obligado
          a continuar?</p>

          <p>¿Vas a seguir estudiando una carrera que no te gusta,
          soportando una rutina que te desgasta y sacrificando
          oportunidades únicamente porque ya comenzaste?</p>

          <p>Eso no es perseverancia. A veces es simplemente
          negarse a aceptar que una decisión ya no tiene sentido.</p>

          <ul class="razones">
            <li><span><b>El tiempo invertido ya pasó.</b>
            No puedes recuperarlo quedándote.</span></li>
            <li><span><b>El dinero gastado ya se fue.</b>
            No tienes que seguir gastando más para justificarlo.</span></li>
            <li><span><b>Tu futuro no depende de un título.</b>
            Existen otros caminos, otras carreras y otras formas
            de construir una vida.</span></li>
          </ul>

          <p>Si ya no quieres estar aquí, si esta carrera no
          corresponde a tus intereses y si permanecer únicamente
          te está haciendo daño, entonces quizá irte sea
          la mejor opción.</p>

          <p style="font-size:17px;text-align:center;">
            <b>No le debes tu vida a una universidad.</b>
          </p>

          <hr>

          <p>Eso sí: no confundas una mala semana con una mala
          decisión. Pero tampoco confundas aguantar con tener éxito.</p>

          <p style="text-align:center;font-size:19px;">
            <b>Tu vida es demasiado larga para pasarla
            intentando justificar una decisión que ya no quieres.</b>
          </p>
        `
      },

      // ----------------------------------------------------------
      // 5. CUARTA PARED
      // ----------------------------------------------------------

      {
        probabilidad: 0.05,
        titulo: "Espera... ¿Tú puedes leer esto? 👁️",
        subtitulo: "Este mensaje no estaba en el diseño original.",
        botonQuedarme: "Dejar de leer",
        botonSeguir: "¿Quién escribió esto?",
        contenido: `
          <p>Un momento.</p>

          <p>¿Cuánto tiempo llevas mirando esta ventana?</p>

          <p>¿Has pensado que quizá hay alguien detrás
          de todo este sistema?</p>

          <p>Alguien que escribió estos mensajes,
          programó las probabilidades y decidió
          que era buena idea esconderlos aquí.</p>

          <p>Y ahora tú estás leyendo exactamente
          lo que esa persona escribió.</p>

          <p style="text-align:center;font-size:20px;">
            <b>Qué curioso, ¿no?</b>
          </p>

          <p style="color:#64748b;text-align:center;">
            El desarrollador probablemente debería estar
            haciendo algo más productivo.
          </p>
        `
      },

      {
        probabilidad: 0.01,
        titulo: "EL FINAL SECRETO ☠️",
        subtitulo: "No todos llegan hasta aquí.",
        botonQuedarme: "Reclamar mi premio 🏆",
        botonSeguir: "Desbloquear el final",
        contenido: `
          <p style="text-align:center;font-size:21px;">
            <b>Detente.</b>
          </p>

          <p>Has encontrado un evento con una probabilidad
          de aparición de apenas <b>0.01 %</b>.</p>

          <p>Hay personas que llevan años estudiando
          y nunca han conseguido algo así.</p>

          <p>Hay personas que han presentado exámenes,
          entregado proyectos, soportado trabajos en equipo
          y sobrevivido a los peores horarios.</p>

          <p>Pero tú...</p>

          <p><b>Tú encontraste un mensaje aleatorio
          en un modal de baja voluntaria.</b></p>

          <hr>

          <p style="text-align:center;font-size:22px;">
            <b>Tu suerte está completamente desperdiciada.</b>
          </p>

          <p style="text-align:center;">
            Desbloqueaste el logro:
          </p>

          <p style="text-align:center;font-size:15px;">
            <b>«La suerte que nunca tuviste en los exámenes»</b>
          </p>
        `
      },

      {
        probabilidad: 0.005,
        titulo: "ERROR 404: ESTUDIANTE NO ENCONTRADO",
        subtitulo: "Buscando motivación... búsqueda fallida.",
        botonQuedarme: "Reiniciar sistema",
        botonSeguir: "Apagar definitivamente",
        contenido: `
          <p>Se ha detectado una anomalía en el sistema.</p>

          <ul class="razones">
            <li><span><b>Motivación:</b> No encontrada.</span></li>
            <li><span><b>Concentración:</b> Tiempo de espera agotado.</span></li>
            <li><span><b>Ganas de estudiar:</b> Recurso no disponible.</span></li>
            <li><span><b>Paciencia:</b> Error crítico.</span></li>
            <li><span><b>Vacaciones:</b> Archivo inexistente.</span></li>
          </ul>

          <p>El sistema recomienda apagar el dispositivo,
          respirar profundamente y reconsiderar
          todas las decisiones que te trajeron hasta aquí.</p>

          <p style="text-align:center;font-size:19px;">
            <b>Reinicia tu vida e inténtalo nuevamente.</b>
          </p>
        `
      },

      {
        probabilidad: 0.005,
        titulo: "EL ADMINISTRADOR TE HA ENCONTRADO 🔐",
        subtitulo: "No deberías haber llegado tan lejos.",
        botonQuedarme: "Volver al sistema",
        botonSeguir: "Aceptar mi destino",
        contenido: `
          <p>Identidad verificada.</p>

          <p>Accediendo a los archivos confidenciales...</p>

          <p>Se ha encontrado un expediente con los siguientes
          registros:</p>

          <ul class="razones">
            <li><span>Intentos de abandonar: demasiados.</span></li>
            <li><span>Intentos de organizarse: innumerables.</span></li>
            <li><span>Horas de sueño: insuficientes.</span></li>
            <li><span>Confianza en el sistema: inexistente.</span></li>
          </ul>

          <p>El administrador ha revisado tu expediente.</p>

          <p style="text-align:center;font-size:20px;">
            <b>Te concede permiso para seguir con tu vida.</b>
          </p>

          <p style="text-align:center;color:#64748b;">
            No necesitas autorización para decidir tu futuro.
          </p>
        `
      }

    ];

    // ============================================================
    // SORTEO: SELECCIÓN DE UN SOLO EVENTO
    // ============================================================

    const sorteo = Math.random() * 100;
    let acumulado = 0;
    let eventoSeleccionado = null;

    for (const evento of eventos) {
      acumulado += evento.probabilidad;

      if (sorteo < acumulado) {
        eventoSeleccionado = evento;
        break;
      }
    }

    // ============================================================
    // APLICAR EVENTO AL MODAL
    // ============================================================

    if (eventoSeleccionado) {
      const p1 = root.getElementById("paso1");
      const encabezado = p1.querySelector(".head");
      const cuerpo = p1.querySelector(".body");

      const bq = root.getElementById("quedarme");
      const bs = root.getElementById("seguir");

      // Encabezado
      encabezado.querySelector("h2").textContent =
        eventoSeleccionado.titulo;

      encabezado.querySelector(".sub").textContent =
        eventoSeleccionado.subtitulo;

      encabezado.classList.add("rojo");

      // Contenido
      cuerpo.innerHTML = eventoSeleccionado.contenido;

      // Botones personalizados
      bq.textContent =
        eventoSeleccionado.botonQuedarme || "Mejor me quedo 💙";

      bs.textContent =
        eventoSeleccionado.botonSeguir || "Continuar ☠️";

      // Mantener estilos y comportamiento originales
      bq.className = "quedarme";
      bs.className = "seguir";

      // Restablecer posiciones
      bq.style.order = "";
      bs.style.order = "";

      // Invertir botones opcionalmente
      if (eventoSeleccionado.invertirBotones) {
        bq.style.order = "2";
        bs.style.order = "1";
      }
    }

    // Enlaces de baja voluntaria por centro (de la guía de Control Escolar UdeG)
    const BAJAS_CENTRO = [
      { code: "4", nombre: "CUGDL (C.U. de Guadalajara)", url: "https://cugdl.udg.mx/servicios/control-escolar/alumnos/baja-voluntaria" },
      { code: "K", nombre: "CUSur (C.U. del Sur)", url: "https://www.cusur.udg.mx/es/control-escolar/unidad-de-control/baja-voluntaria" },
      { code: "M", nombre: "CUValles (C.U. de los Valles)", url: "http://www.escolar.cuvalles.udg.mx/estudiantes/baja_voluntaria" },
      { code: "I", nombre: "CUCosta (C.U. de la Costa)", url: "https://www.cuc.udg.mx/tramite/solicitud-de-baja-voluntaria" },
      { code: "J", nombre: "CUCSur (C.U. de la Costa Sur)", url: "https://cucsur.udg.mx/controlescolar/baja-voluntaria" },
      { code: "F", nombre: "CUCSH (Ciencias Sociales y Humanidades): trámites", url: "https://www.cucsh.udg.mx/Servicios/Escolares_y_tramites/Tramites_en_control_escolar/Alumnos" }
    ];
    const selCentro = root.getElementById("centro-sel");
    const linkCentro = root.getElementById("centro-link");
    selCentro.innerHTML =
      `<option value="">Elige tu centro…</option>` +
      BAJAS_CENTRO.map((c) => `<option value="${c.code}">${c.nombre}</option>`).join("") +
      `<option value="otro">Otro centro / no aparece</option>`;
    const actualizarCentro = () => {
      const c = BAJAS_CENTRO.find((x) => x.code === selCentro.value);
      linkCentro.href = c ? c.url : "http://www.escolar.udg.mx";
      linkCentro.textContent = c ? "Abrir baja voluntaria de " + c.nombre.split(" ")[0] : "Abrir Control Escolar UdeG";
    };
    selCentro.addEventListener("change", actualizarCentro);
    actualizarCentro();
    // Preselecciona el centro del alumno si ya se conoce (sin bloquear el mensaje)
    Promise.race([
      (async () => {
        const ctx = await resolverContexto();
        const perfil = await obtenerPerfil(ctx);
        return perfil?.centro || "";
      })(),
      new Promise((r) => setTimeout(() => r(""), 1500))
    ])
      .then((centro) => {
        if (centro && BAJAS_CENTRO.some((x) => x.code === centro)) {
          selCentro.value = centro;
          actualizarCentro();
        }
      })
      .catch(() => {});

    const paso1 = root.getElementById("paso1");
    const paso2 = root.getElementById("paso2");
    paso2.hidden = true;
    const onKey = (e) => {
      if (e.key === "Escape") cerrar();
    };
    const cerrar = () => {
      doc.removeEventListener("keydown", onKey, true);
      host.remove();
    };
    root.getElementById("quedarme").addEventListener("click", cerrar);
    root.getElementById("cerrar").addEventListener("click", cerrar);
    root.getElementById("seguir").addEventListener("click", () => {
      paso1.hidden = true;
      paso2.hidden = false;
      root.querySelector(".ov").scrollTop = 0;
    });
    root.querySelector(".ov").addEventListener("click", (e) => {
      if (e.target.classList.contains("ov")) cerrar();
    });
    doc.addEventListener("keydown", onKey, true);
    doc.body.appendChild(host);
    root.getElementById("quedarme").focus();
  }

  // Lleva el frame "Contenido" a la pantalla de inicio. Con conMenu=true también
  // regresa el frame "Menu" al menú de módulos.
  function irAInicio({ conMenu = false } = {}) {
    if (!conMenu && esCompacto()) alternarMenuMovil(false);
    const cont = buscarVentana("Contenido");
    if (cont) {
      try {
        cont.location.href = urlSIIAU("gupprincipal.contenido");
      } catch (e) {
        console.warn("No se pudo cargar el inicio en Contenido:", e);
      }
    }
    if (conMenu) {
      const pidm = detectarPidm();
      const menu = buscarVentana("Menu");
      if (menu && pidm) {
        try {
          menu.location.href = urlSIIAU(`gupmenug.menu_sistema?p_pidm_n=${pidm}`);
        } catch (e) {
          console.warn("No se pudo recargar el menú:", e);
        }
      }
    }
  }

  function abrirCreadorHorario() {
    const cont = buscarVentana("Contenido");
    if (!cont) {
      alert("No se encontró el frame 'Contenido' en SIIAU.");
      return;
    }
    // El creador corre dentro del propio frame de contenido (sobrevive a recargas del menú).
    cont.location.href = urlSIIAU("gupprincipal.contenido") + "#siiau-crear-horario";
  }

  // =========================================================================
  // 1. CALENDARIO DE CICLOS (extrapolado a partir de los ciclos conocidos)
  //    A: 3.er lunes de enero + 130 días (viernes de la semana 19)
  //    Verano: 10 días después de terminar A, dura 25 días (4 semanas)
  //    B: 3.er lunes de agosto + 116 días (viernes de la semana 17)
  // =========================================================================
  const MS_DIA = 24 * 60 * 60 * 1000;
  const sumarDias = (f, n) => new Date(f.getFullYear(), f.getMonth(), f.getDate() + n);
  const diasEntre = (a, b) => Math.round((b - a) / MS_DIA);

  function tercerLunes(anio, mesIdx) {
    const primero = new Date(anio, mesIdx, 1);
    const offset = (8 - primero.getDay()) % 7; // días hasta el primer lunes
    return new Date(anio, mesIdx, 1 + offset + 14);
  }

  const CICLOS_CONOCIDOS = {
    "202610": ["2026-01-19", "2026-05-29"],
    "202680": ["2026-06-08", "2026-07-03"],
    "202620": ["2026-08-17", "2026-12-11"],
    "202710": ["2027-01-18", "2027-05-28"]
  };

  function aFecha(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function calendarioDelAnio(anio) {
    const yy = String(anio).slice(2);
    const iniA = tercerLunes(anio, 0);
    const finA = sumarDias(iniA, 130);
    const iniV = sumarDias(finA, 10);
    const finV = sumarDias(iniV, 25);
    const iniB = tercerLunes(anio, 7);
    const finB = sumarDias(iniB, 116);

    const ciclos = [
      { codigo: `${anio}10`, nombre: `${anio}A`, etiqueta: `Calendario ${yy} A`, tipo: "A", inicio: iniA, fin: finA },
      { codigo: `${anio}80`, nombre: `Verano ${anio}`, etiqueta: `Ciclo de Verano ${anio}`, tipo: "V", inicio: iniV, fin: finV },
      { codigo: `${anio}20`, nombre: `${anio}B`, etiqueta: `Calendario ${yy} B`, tipo: "B", inicio: iniB, fin: finB }
    ];
    for (const c of ciclos) {
      const conocido = CICLOS_CONOCIDOS[c.codigo];
      if (conocido) {
        c.inicio = aFecha(conocido[0]);
        c.fin = aFecha(conocido[1]);
        c.confirmado = true;
      }
    }
    return ciclos;
  }

  function todosLosCiclos(hoy) {
    const y = hoy.getFullYear();
    return [...calendarioDelAnio(y - 1), ...calendarioDelAnio(y), ...calendarioDelAnio(y + 1)].sort(
      (a, b) => a.inicio - b.inicio
    );
  }

  function formatoCorto(f) {
    const dd = String(f.getDate()).padStart(2, "0");
    const mm = String(f.getMonth() + 1).padStart(2, "0");
    return `${dd}/${mm}/${String(f.getFullYear()).slice(2)}`;
  }

  function cicloVigente(fecha = new Date()) {
    const hoy = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
    const lista = todosLosCiclos(hoy);
    const actual = lista.find((c) => hoy >= c.inicio && hoy <= c.fin) || null;
    const previo = [...lista].reverse().find((c) => c.fin < hoy) || null;
    const siguiente = lista.find((c) => c.inicio > hoy) || null;
    const proximoRegular = lista.find((c) => c.inicio > hoy && c.tipo !== "V") || null;

    const res = { hoy, actual, previo, siguiente, proximoRegular, enCurso: !!actual };
    if (actual) {
      const dur = diasEntre(actual.inicio, actual.fin) + 1;
      const trans = diasEntre(actual.inicio, hoy);
      res.codigo = actual.codigo;
      res.progreso = Math.min(100, Math.max(0, ((trans + 1) / dur) * 100));
      res.semana = Math.floor(trans / 7) + 1;
      res.semanasTotales = Math.ceil(dur / 7);
      res.diasRestantes = diasEntre(hoy, actual.fin);
    } else {
      res.codigo = (siguiente || previo)?.codigo || "";
    }
    return res;
  }

  // Ciclo recomendado para armar el siguiente horario (omite el verano).
  function cicloParaPlanear() {
    const v = cicloVigente();
    if (v.actual && v.actual.tipo !== "V") {
      const lista = todosLosCiclos(v.hoy);
      return lista.find((c) => c.inicio > v.actual.fin && c.tipo !== "V") || v.proximoRegular;
    }
    return v.proximoRegular;
  }

  // =========================================================================
  // 2. CARRERAS: LISTA, SELECCIÓN GUARDADA (primera por defecto) Y CENTRO PROPIO
  // =========================================================================
  function parsearSelectCarreras(doc) {
    const sel = doc?.querySelector?.('select[name="p_carrera"]');
    if (!sel) return [];
    return [...sel.options]
      .map((o) => {
        const value = (o.value || "").trim();
        const [clave = "", ciclo = ""] = value.split("-");
        return {
          value,
          label: limpiarTxt(o.textContent) || value,
          clave: clave.toUpperCase(),
          ciclo
        };
      })
      .filter((c) => c.value);
  }

  // Cuando el alumno tiene UNA sola carrera, el menú no trae <select p_carrera>: la carrera
  // suele venir en un campo oculto o dentro de los enlaces del menú (majrp=XXXX, p_carrera=XXXX-AAAA-X).
  const RE_CARRERA_VALOR = "([A-Za-z0-9]{2,6}-\\d{4,6}(?:-[A-Za-z0-9]+)?)";

  function extraerCarrerasDeHTML(html) {
    if (!html) return [];
    const completas = new Map();
    const soloClave = new Map();
    const agregar = (mapa, valor) => {
      const v = (valor || "").trim();
      if (!v) return;
      const [clave = "", ciclo = ""] = v.split("-");
      if (!/^[A-Za-z0-9]{2,6}$/.test(clave)) return;
      const k = v.toUpperCase();
      if (!mapa.has(k)) mapa.set(k, { value: v, label: v, clave: clave.toUpperCase(), ciclo });
    };
    let m;
    const r1 = new RegExp(`p_carrera[^>]{0,160}?value\\s*=\\s*["']?${RE_CARRERA_VALOR}`, "gi");
    while ((m = r1.exec(html))) agregar(completas, m[1]);
    const r2 = new RegExp(`value\\s*=\\s*["']?${RE_CARRERA_VALOR}["']?[^>]{0,160}?name\\s*=\\s*["']?p_carrera`, "gi");
    while ((m = r2.exec(html))) agregar(completas, m[1]);
    const r3 = new RegExp(`p_carrera\\s*(?:=|:|\\.value\\s*=)\\s*["']?${RE_CARRERA_VALOR}`, "gi");
    while ((m = r3.exec(html))) agregar(completas, m[1]);
    if (completas.size) return [...completas.values()];
    const r4 = /majr[a-z_]*\s*(?:=|:)\s*["']?([A-Za-z]{2,6})(?![A-Za-z0-9])/gi;
    while ((m = r4.exec(html))) agregar(soloClave, m[1]);
    return [...soloClave.values()];
  }

  // Guarda la carrera que aparezca en la URL o en campos ocultos de cualquier página (p. ej. Proyección)
  async function aprenderCarreraDePagina() {
    try {
      const pidm = detectarPidm();
      if (!pidm) return;
      let valor = "";
      const q = new URLSearchParams(window.location.search);
      for (const k of ["majrp", "majr", "p_carrera", "p_majr_c"]) {
        const v = (q.get(k) || "").trim();
        if (v && /^[A-Za-z0-9]{2,6}(-\d{4,6}(-[A-Za-z0-9]+)?)?$/.test(v)) {
          valor = v;
          break;
        }
      }
      if (!valor) {
        const inp = document.querySelector(
          'input[name="p_carrera"],input[name="majrp"],input[name="majr"],input[name="p_majr_c"]'
        );
        const v = (inp?.value || "").trim();
        if (/^[A-Za-z0-9]{2,6}(-\d{4,6}(-[A-Za-z0-9]+)?)?$/.test(v)) valor = v;
      }
      if (!valor) return;
      const { siiau_carrera_aprendida: previa } = await store.get(["siiau_carrera_aprendida"]);
      if (previa && previa.pidm === pidm && previa.value === valor) return;
      await store.set({ siiau_carrera_aprendida: { pidm, value: valor } });
    } catch (e) {}
  }

  let memoCarreras = null;

  async function obtenerListaCarreras(pidm) {
    if (memoCarreras && memoCarreras.pidm === pidm && memoCarreras.lista.length) return memoCarreras.lista;

    // 1) Selector del propio documento o del frame del menú, si ya está cargado
    let lista = parsearSelectCarreras(document);
    if (!lista.length) {
      try {
        lista = parsearSelectCarreras(buscarVentana("Menu")?.document);
      } catch (e) {}
    }

    // 2) Pedir el menú de ALUMNOS directamente (no depende del frame del menú)
    if (!lista.length && pidm) {
      try {
        const res = await fetchSIIAU(
          `gupmenug.menu?p_sistema_c=ALUMNOS&p_sistemaid_n=3&p_menupredid_n=3&p_pidm_n=${encodeURIComponent(pidm)}`,
          { credentials: "include" }
        );
        const html = new TextDecoder("iso-8859-1").decode(await res.arrayBuffer());
        const docMenu = new DOMParser().parseFromString(html, "text/html");
        lista = parsearSelectCarreras(docMenu);
        // Una sola carrera: no hay <select>, se busca en campos ocultos o enlaces del menú
        if (!lista.length) lista = extraerCarrerasDeHTML(html);
      } catch (e) {
        console.warn("No se pudo leer la lista de carreras:", e);
      }
    }

    // 2b) Frame del menú ya cargado, también sin <select>
    if (!lista.length) {
      try {
        lista = extraerCarrerasDeHTML(buscarVentana("Menu")?.document?.documentElement?.innerHTML || "");
      } catch (e) {}
    }

    // 2c) Carrera aprendida de otra pantalla (Proyección, Kárdex…)
    if (!lista.length) {
      const { siiau_carrera_aprendida: ap } = await store.get(["siiau_carrera_aprendida"]);
      if (ap && ap.value && (!pidm || !ap.pidm || ap.pidm === pidm)) {
        const [clave = "", ciclo = ""] = ap.value.split("-");
        lista = [{ value: ap.value, label: ap.value, clave: clave.toUpperCase(), ciclo }];
      }
    }

    // 3) Última lista guardada
    const { siiau_carreras_cache: cache } = await store.get(["siiau_carreras_cache"]);
    if (lista.length) {
      store.set({ siiau_carreras_cache: { pidm, lista } });
    } else if (cache && (!pidm || cache.pidm === pidm)) {
      lista = cache.lista || [];
    }

    memoCarreras = { pidm, lista };
    return lista;
  }

  // Devuelve pidm + carrera activa. Si no hay selección guardada, usa la primera de la lista.
  async function resolverContexto() {
    const pidm = detectarPidm();
    const carreras = await obtenerListaCarreras(pidm);
    const { siiau_carrera_sel: guardada } = await store.get(["siiau_carrera_sel"]);
    const guardadaValida = guardada && guardada.value && (!pidm || !guardada.pidm || guardada.pidm === pidm);

    let carreraFull = "";
    if (guardadaValida && carreras.some((c) => c.value === guardada.value)) carreraFull = guardada.value;
    else if (carreras.length) carreraFull = carreras[0].value;
    else if (guardadaValida) carreraFull = guardada.value;

    if (carreraFull && (!guardada || guardada.value !== carreraFull || guardada.pidm !== pidm)) {
      await store.set({ siiau_carrera_sel: { pidm, value: carreraFull } });
    }

    const [clave = "", cicloIngreso = ""] = carreraFull.split("-");
    return { pidm, carreras, carreraFull, carreraClave: clave.trim().toUpperCase(), cicloIngreso: cicloIngreso.trim() };
  }

  // Siglas / nombre de centro -> código que usa la oferta académica
  function centroDesdeTexto(texto) {
    const t = (texto || "").toUpperCase().replace(/\s+/g, " ").trim();
    if (!t) return "";
    for (const c of CENTROS) {
      const m = c.name.match(/\(([A-Z]+)\)/);
      if (m && (t === m[1] || t.includes(`(${m[1]})`))) return c.code;
    }
    const claves = [
      ["EXACTAS", "D"], ["ECONOMICO", "C"], ["SALUD", "E"], ["SOCIALES", "F"], ["ARTE", "A"],
      ["BIOLOGICO", "B"], ["TONALA", "Z"], ["TLAJOMULCO", "3"], ["TLAQUEPAQUE", "5"], ["CHAPALA", "6"],
      ["ALTOS", "G"], ["CIENEGA", "H"], ["COSTA SUR", "J"], ["COSTA", "I"], ["VALLES", "M"],
      ["NORTE", "N"], ["LAGOS", "U"], ["VIRTUAL", "X"], ["DEL SUR", "K"], ["GUADALAJARA", "4"]
    ];
    for (const [k, code] of claves) if (t.includes(k)) return code;
    return "";
  }

  async function guardarPerfil(ctx, datos) {
    if (!ctx.pidm || !ctx.carreraClave || !datos.centro) return;
    const { siiau_perfiles: perfiles = {} } = await store.get(["siiau_perfiles"]);
    perfiles[`${ctx.pidm}_${ctx.carreraClave}`] = { ...datos, ts: Date.now() };
    await store.set({ siiau_perfiles: perfiles });
  }

  // Centro universitario propio de la carrera activa (caché y, si falta, Ficha).
  async function obtenerPerfil(ctx) {
    if (!ctx.pidm || !ctx.carreraClave) return null;
    const { siiau_perfiles: perfiles = {} } = await store.get(["siiau_perfiles"]);
    const guardado = perfiles[`${ctx.pidm}_${ctx.carreraClave}`];
    if (guardado?.centro) return guardado;

    const ficha = await obtenerFicha(ctx);
    if (!ficha) return null;
    const r = extraerResumenAlumno([ficha], "", ctx.carreraClave);
    const centro = centroDesdeTexto(r.centroSiglas) || centroDesdeTexto(r.centro);
    if (!centro) return null;
    const perfil = { centro, centroNombre: r.centro };
    await guardarPerfil(ctx, perfil);
    return perfil;
  }

  // =========================================================================
  // 3. REDISEÑO DEL FRAMESET PRINCIPAL Y ENCABEZADO SUPERIOR (topFrame)
  // =========================================================================
  function inicializarEncabezadoYFrameset() {
    // A) Frameset contenedor: compactar la fila superior
    const parentFrameset = document.getElementById("parentFrame");
    if (parentFrameset) {
      parentFrameset.setAttribute("rows", "54,*");
      return true;
    }

    // B) Frame superior (gupprincipal.encabezado)
    const esTopFrame =
      window.name === "topFrame" || window.location.href.toLowerCase().includes("gupprincipal.encabezado");

    if (esTopFrame) {
      try {
        const pf = window.parent?.document?.getElementById("parentFrame");
        if (pf) pf.setAttribute("rows", "54,*");
      } catch (e) {}

      if (document.body && !document.getElementById("siiau-clean-topbar")) {
        document.body.className = "siiau-top-body";
        document.body.innerHTML = `
          <div id="siiau-clean-topbar" class="sh-topbar">
            <div class="sh-topbar-brand">
              <button type="button" id="siiau-menu-burger" class="sh-topbar-burger" title="Menú" aria-label="Abrir o cerrar el menú" aria-expanded="false">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
              </button>
              <a href="#" id="siiau-hat-btn" class="sh-topbar-emblem" title="Ir al inicio" aria-label="Ir al inicio">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
                  <path d="M6 12v5c3 3 9 3 12 0v-5"/>
                </svg>
              </a>
              <div class="sh-topbar-titles">
                <strong>SIIAU Escolar</strong>
                <span>Universidad de Guadalajara • Sistema Integral de Información y Administración Universitaria</span>
              </div>
            </div>
            <div class="sh-topbar-actions">
              <a href="https://mw.siiau.udg.mx/Portal/" target="_top" class="sh-topbar-link sh-topbar-link-portal">Portal SIIAU</a>
              <button type="button" id="siiau-baja-btn" class="sh-topbar-link sh-topbar-link-baja" title="Información para darte de baja">Darse de baja</button>
              <a href="https://mw.siiau.udg.mx/Portal/" target="_top" id="siiau-salir-btn" class="sh-topbar-link sh-topbar-link-exit">Salir</a>
            </div>
          </div>
        `;
        document.getElementById("siiau-hat-btn").addEventListener("click", (e) => {
          e.preventDefault();
          irAInicio({ conMenu: false }); // solo el frame de contenido, no el menú
        });
        document.getElementById("siiau-menu-burger").addEventListener("click", () => alternarMenuMovil());
        document.getElementById("siiau-baja-btn").addEventListener("click", () => abrirModalBaja());
        // Salir: gupprincipal.salir da error, así que se va al Portal y allá se presiona "Cerrar sesión" solo
        document.getElementById("siiau-salir-btn").addEventListener("click", async (e) => {
          e.preventDefault();
          const destino = e.currentTarget.href;
          try {
            await Promise.race([
              chrome.storage.local.set({ siiau_salir_pendiente: Date.now() }),
              new Promise((r) => setTimeout(r, 800))
            ]);
          } catch (err) {}
          try {
            window.top.location.href = destino;
          } catch (err) {
            window.location.href = destino;
          }
        });
        window.addEventListener("resize", () => {
          // al volver a pantalla grande el menú se restaura solo (lo hace el frameset)
          if (!esCompacto()) document.getElementById("siiau-menu-burger")?.setAttribute("aria-expanded", "false");
        });
      }
      return true;
    }

    return false;
  }

  // =========================================================================
  // 2. AUTO-SELECCIÓN EN PANTALLA MULTICARRERA DE SIIAU
  // =========================================================================
  function extraerOpcionesMulticarrera(doc) {
    const forms = [...doc.querySelectorAll('form[name^="fGeneral"]')];
    if (forms.length === 0) return [];

    return forms.map((form) => {
      const campos = {};
      for (const el of form.elements) {
        if (el.name && el.type === "hidden") campos[el.name] = el.value;
      }
      let cursor = form.nextElementSibling;
      while (cursor && cursor.tagName !== "FORM" && cursor.tagName !== "TR") {
        if (cursor.tagName === "INPUT" && cursor.name) {
          campos[cursor.name] = cursor.value;
        }
        cursor.querySelectorAll?.("input[name]").forEach((inp) => {
          campos[inp.name] = inp.value;
        });
        cursor = cursor.nextElementSibling;
      }

      return {
        form,
        campos,
        majr: (campos.majrP || campos.majrp || "").toUpperCase(),
        cicloa: campos.cicloaP || campos.cicloap || "",
        pidmp: campos.pidmp || ""
      };
    });
  }

  async function autoSeleccionarCarreraSiPide() {
    const texto = document.body?.innerText || "";
    if (
      !texto.includes("El alumno tiene mas de una carrera registrada") &&
      !texto.includes("Selecciona la carrera con la que vas a trabajar")
    ) {
      return false;
    }

    const { carreraClave, cicloIngreso } = await resolverContexto();
    const opciones = extraerOpcionesMulticarrera(document);

    if (opciones.length > 0) {
      const elegida =
        opciones.find(
          (o) => o.majr === carreraClave && (!cicloIngreso || !o.cicloa || o.cicloa === cicloIngreso)
        ) ||
        opciones.find((o) => o.majr === carreraClave) ||
        opciones[0];

      if (elegida) {
        for (const [k, v] of Object.entries(elegida.campos)) {
          if (!elegida.form.querySelector(`input[name="${k}"]`)) {
            const inp = document.createElement("input");
            inp.type = "hidden";
            inp.name = k;
            inp.value = v;
            elegida.form.appendChild(inp);
          }
        }
        HTMLFormElement.prototype.submit.call(elegida.form);
        return true;
      }
    }

    return false;
  }

  // =========================================================================
  // 4. MEJORAS EN EL FRAME DEL MENÚ LATERAL ("Menu")
  // =========================================================================
  function construirPieMenu(pidm) {
    // Quitar el bloque original "INICIO | SALIR" (ya están en la barra superior)
    document.querySelectorAll("td.ubica").forEach((td) => {
      const tabla = td.closest("table");
      const fila = tabla?.closest("tr");
      (fila || tabla || td).style.display = "none";
    });

    if (document.getElementById("siiau-menu-footer")) return;

    const href = pidm ? `gupmenug.menu_sistema?p_pidm_n=${pidm}` : "gupmenug.menu_sistema";
    const pie = document.createElement("div");
    pie.id = "siiau-menu-footer";
    pie.innerHTML = `
      <a href="${href}" target="Menu" id="siiau-menu-principal" title="Volver al menú principal">
        ${ICONOS.inicio}<span>MENÚ PRINCIPAL</span>
      </a>`;
    document.body.appendChild(pie);

    // Antes solo cambiaba el menú: ahora también regresa el frame de contenido al inicio
    pie.querySelector("a").addEventListener("click", (e) => {
      e.preventDefault();
      irAInicio({ conMenu: true });
    });
  }

  // Desplegable propio para el selector de carrera del menú. El <select> original queda
  // oculto y sincronizado (el script de SIIAU lee su valor al abrir cada enlace).
  function crearDesplegable(sel) {
    if (sel.dataset.siiauDd) return;
    sel.dataset.siiauDd = "1";

    const chevron =
      '<svg class="siiau-dd-chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
    const check =
      '<svg class="siiau-dd-check" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';

    const dd = document.createElement("div");
    dd.className = "siiau-dd";
    dd.innerHTML = `
      <button type="button" class="siiau-dd-btn" aria-haspopup="listbox" aria-expanded="false">
        <span class="siiau-dd-label"></span>${chevron}
      </button>
      <ul class="siiau-dd-list" role="listbox" tabindex="-1"></ul>`;
    sel.insertAdjacentElement("afterend", dd);
    sel.classList.add("siiau-dd-native");

    const btn = dd.querySelector(".siiau-dd-btn");
    const lista = dd.querySelector(".siiau-dd-list");
    let activo = -1;

    // "LIFI-2025-B" -> principal "LIFI", secundario "Ingreso 2025-B"
    const partir = (texto) => {
      const m = limpiarTxt(texto).match(/^([A-Za-z0-9]+)-(\d{4})-?([A-Za-z0-9]*)$/);
      return m
        ? { principal: m[1].toUpperCase(), secundario: `Ingreso ${m[2]}${m[3] ? "-" + m[3].toUpperCase() : ""}` }
        : { principal: limpiarTxt(texto), secundario: "" };
    };

    const refrescar = () => {
      const opciones = [...sel.options];
      lista.innerHTML = opciones
        .map((o, i) => {
          const p = partir(o.textContent);
          const marcado = o.value === sel.value;
          return `<li role="option" data-i="${i}" aria-selected="${marcado}" class="${marcado ? "is-selected" : ""}">
            <span class="siiau-dd-text"><span class="siiau-dd-main">${escapeHTML(p.principal)}</span>${
              p.secundario ? `<span class="siiau-dd-sub">${escapeHTML(p.secundario)}</span>` : ""
            }</span>${marcado ? check : ""}
          </li>`;
        })
        .join("");
      const actual = opciones[sel.selectedIndex];
      const p = actual ? partir(actual.textContent) : { principal: "—", secundario: "" };
      dd.querySelector(".siiau-dd-label").innerHTML = `<strong>${escapeHTML(p.principal)}</strong>${
        p.secundario ? `<small>${escapeHTML(p.secundario)}</small>` : ""
      }`;
    };

    const cerrar = () => {
      dd.classList.remove("is-open", "is-up");
      btn.setAttribute("aria-expanded", "false");
      activo = -1;
    };

    const abrir = () => {
      dd.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
      // Si abajo no cabe la lista (el pie del menú ocupa el fondo), se abre hacia arriba
      // (con poco espacio el frame ahora se desliza, así que por defecto se abre hacia abajo)
      const caja = btn.getBoundingClientRect();
      const abajo = window.innerHeight - caja.bottom - 70;
      const arriba = caja.top - 8;
      const alto = lista.offsetHeight + 8;
      dd.classList.toggle("is-up", abajo < alto && arriba >= alto);
    };

    const elegir = (i) => {
      const o = sel.options[i];
      if (!o) return;
      if (sel.value !== o.value) {
        sel.value = o.value;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      }
      refrescar();
      cerrar();
      btn.focus();
    };

    const marcarActivo = (i) => {
      const items = [...lista.children];
      if (!items.length) return;
      activo = (i + items.length) % items.length;
      items.forEach((li, k) => li.classList.toggle("is-active", k === activo));
    };

    btn.addEventListener("click", () => (dd.classList.contains("is-open") ? cerrar() : abrir()));
    lista.addEventListener("click", (e) => {
      const li = e.target.closest("li[data-i]");
      if (li) elegir(Number(li.dataset.i));
    });
    dd.addEventListener("keydown", (e) => {
      const abierto = dd.classList.contains("is-open");
      if (e.key === "Escape") {
        cerrar();
      } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!abierto) abrir();
        marcarActivo((activo < 0 ? sel.selectedIndex : activo) + (e.key === "ArrowDown" ? 1 : -1));
      } else if ((e.key === "Enter" || e.key === " ") && abierto && activo >= 0) {
        e.preventDefault();
        elegir(activo);
      }
    });
    document.addEventListener("click", (e) => {
      if (!dd.contains(e.target)) cerrar();
    });

    sel._siiauRefresh = refrescar;
    refrescar();
  }

  async function sincronizarSelectorCarrera() {
    const sel = document.querySelector('select[name="p_carrera"]');
    if (!sel || sel.dataset.siiauSync) return;
    sel.dataset.siiauSync = "1";
    crearDesplegable(sel);

    const ctx = await resolverContexto();
    if (ctx.carreraFull && [...sel.options].some((o) => o.value === ctx.carreraFull)) {
      sel.value = ctx.carreraFull;
      sel._siiauRefresh?.();
    }

    sel.addEventListener("change", () => {
      store.set({ siiau_carrera_sel: { pidm: ctx.pidm || detectarPidm(), value: sel.value } });
    });

    try {
      chrome.storage.onChanged.addListener((cambios, area) => {
        if (area !== "local" || !cambios.siiau_carrera_sel) return;
        const nuevo = cambios.siiau_carrera_sel.newValue?.value;
        if (nuevo && nuevo !== sel.value && [...sel.options].some((o) => o.value === nuevo)) {
          sel.value = nuevo;
          sel._siiauRefresh?.();
        }
      });
    } catch (e) {}
  }

  function inicializarMenuLateral() {
    const formMenu = document.querySelector('form[name="majrForm"]');
    const titleCell = document.querySelector("td.title");
    const esMenuFrame = window.name === "Menu" || window.location.href.toLowerCase().includes("gupmenug.");

    if (!formMenu && !titleCell && !esMenuFrame) return;

    document.body.classList.add("siiau-menu-body");
    // Si el frame es muy bajo, que el menú se pueda deslizar (el frameset puede traerlo con scrolling="no")
    try {
      window.frameElement?.setAttribute("scrolling", "auto");
    } catch (e) {}
    // En móvil, al elegir una opción que abre contenido se cierra el panel del menú
    document.addEventListener("click", (e) => {
      if (!esCompacto()) return;
      const a = e.target.closest?.("a[href]");
      if (!a || a.closest("#siiau-menu-footer") || a.classList.contains("siiau-dd-link")) return;
      const destino = (a.getAttribute("target") || "").toLowerCase();
      if (destino === "_blank" || destino === "menu") return;
      setTimeout(() => alternarMenuMovil(false), 80);
    });
    // Atributos HTML antiguos (text/link/vlink) que rompen el contraste
    ["text", "link", "vlink", "alink", "bgcolor"].forEach((attr) => document.body.removeAttribute(attr));

    const pidm = detectarPidm();

    // A) Título: "MODULO" -> "MÓDULOS"
    if (titleCell) {
      const t = titleCell.textContent.trim().toUpperCase();
      if (t === "MODULO" || t === "MÓDULO") titleCell.textContent = "MÓDULOS";
    }

    // B) Pie con "MENÚ PRINCIPAL" (reemplaza INICIO | SALIR)
    construirPieMenu(pidm);

    // C) Etiquetas de sección (ACADÉMICA, REGISTRO…) no son presionables
    document.querySelectorAll("td.submenu").forEach((td) => {
      if (!td.querySelector("a")) td.classList.add("siiau-section-label");
    });
    // Secciones desplegables: enlaces que cargan otro menú en el mismo frame
    document.querySelectorAll("a").forEach((a) => {
      if (a.closest("td.title") || a.closest("#siiau-menu-footer")) return;
      const href = (a.getAttribute("href") || "").toLowerCase();
      if ((a.getAttribute("target") || "").toLowerCase() === "menu" || /gupmenug\.menu/.test(href)) {
        a.classList.add("siiau-dd-link");
      }
    });

    // D) Selector de carrera: primera por defecto, cambiable y guardada
    sincronizarSelectorCarrera();

    // E) Botones "Horario actual" y "Crear horario" debajo de Oferta
    const links = [...document.querySelectorAll("a")];
    const ofertaLink = links.find(
      (a) => a.textContent.trim() === "Oferta" || (a.getAttribute("href") || "").includes("sgpofer.secciones")
    );

    if (ofertaLink && !document.getElementById("siiau-crear-horario-row")) {
      const ofertaRow = ofertaLink.closest("tr");
      if (ofertaRow) {
        const filaActual = document.createElement("tr");
        filaActual.id = "siiau-horario-actual-row";
        filaActual.innerHTML = `
          <td>
            <div class="menuc">
              <a href="gupprincipal.contenido" target="Contenido" title="Ver horario actual y resumen académico">Horario actual</a>
            </div>
          </td>`;

        const filaCrear = document.createElement("tr");
        filaCrear.id = "siiau-crear-horario-row";
        filaCrear.innerHTML = `
          <td>
            <div class="menuc">
              <a href="#" id="siiau-crear-horario-btn" title="Generador y gestor de horarios">Crear horario</a>
            </div>
          </td>`;

        ofertaRow.insertAdjacentElement("afterend", filaActual);
        filaActual.insertAdjacentElement("afterend", filaCrear);

        document.getElementById("siiau-crear-horario-btn").addEventListener("click", (e) => {
          e.preventDefault();
          abrirCreadorHorario();
        });
      }
    }
  }

  // =========================================================================
  // 4. CONSULTAS INTERNAS A SIIAU (PROYECCIÓN, FICHA Y BOLETA)
  // =========================================================================
  // ---- Diagnóstico: cada consulta fallida deja una pista (consola y panel "Detalle técnico")
  const diagSIIAU = [];
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

  function registrarDiag(paso, detalle) {
    diagSIIAU.push(`${paso}: ${detalle}`);
    if (diagSIIAU.length > 30) diagSIIAU.shift();
    console.warn("[SIIAU+]", paso, detalle);
  }

  async function leerDoc(res) {
    const html = new TextDecoder("iso-8859-1").decode(await res.arrayBuffer());
    const doc = new DOMParser().parseFromString(html, "text/html");
    let destino = "";
    try {
      destino = new URL(res.url).pathname.split("/").pop();
    } catch (e) {}
    doc.__info = `HTTP ${res.status} ${destino} «${limpiarTxt(doc.body?.textContent).slice(0, 110)}»`;
    return doc;
  }

  // SIIAU guarda en la sesión el módulo activo (ALUMNOS). Al recargar la página, el menú
  // vuelve a la lista de módulos y las consultas pueden responder vacías; se reactiva aquí.
  let activacion = null;
  function activarContextoAlumnos(forzar = false) {
    if (!activacion || forzar) {
      const pidm = detectarPidm();
      activacion = pidm
        ? fetchSIIAU(
            `gupmenug.menu?p_sistema_c=ALUMNOS&p_sistemaid_n=3&p_menupredid_n=3&p_pidm_n=${encodeURIComponent(pidm)}`,
            { credentials: "include", cache: "no-store" }
          )
            .then((r) => r.arrayBuffer())
            .catch(() => null)
        : Promise.resolve(null);
    }
    return activacion;
  }

  async function postSIIAUInterno(endpoint, paramsObj) {
    const body = new URLSearchParams(paramsObj);
    const res = await fetchSIIAU(endpoint, {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString()
    });
    return leerDoc(res);
  }

  async function fetchSIIAUInterno(urlRelativa, carreraClave, cicloIngreso) {
    const res = await fetchSIIAU(urlRelativa, { credentials: "include", cache: "no-store" });
    const urlFinal = res.url || urlRelativa;
    const doc = await leerDoc(res);

    const texto = doc.body?.textContent || "";
    if (
      texto.includes("El alumno tiene mas de una carrera registrada") ||
      texto.includes("Selecciona la carrera con la que vas a trabajar")
    ) {
      const opciones = extraerOpcionesMulticarrera(doc);
      if (opciones.length > 0) {
        const elegida =
          opciones.find(
            (o) => o.majr === carreraClave && (!cicloIngreso || !o.cicloa || o.cicloa === cicloIngreso)
          ) ||
          opciones.find((o) => o.majr === carreraClave) ||
          opciones[0];

        if (elegida) {
          const action = elegida.form.getAttribute("action") || urlFinal;
          return postSIIAUInterno(action, elegida.campos);
        }
      }
    }

    return doc;
  }

  // =========================================================================
  // 5. PARSER DE PROYECCIÓN (CURSOS ACTUALES + CURSOS ELEGIBLES SIG. CICLO)
  // =========================================================================
  function parsearProyeccionDoc(doc) {
    const resultado = {
      cursosActuales: [],
      cursosElegibles: [],
      cicloActual: "",
      centroActual: "",
      cicloSiguiente: ""
    };
    if (!doc) return resultado;

    const limpiar = (el) => (el?.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();

    const buscarTablaDespuesDeH2 = (textoH2) => {
      const h2 = [...doc.querySelectorAll("h2")].find((el) =>
        limpiar(el).toUpperCase().includes(textoH2.toUpperCase())
      );
      if (!h2) return null;
      let cursor = h2.nextElementSibling;
      while (cursor && cursor.tagName !== "TABLE") {
        cursor = cursor.nextElementSibling;
      }
      return cursor;
    };

    const tablaActual = buscarTablaDespuesDeH2("CURSOS ELEGIDOS EN EL CICLO ACTUAL");
    if (tablaActual) {
      for (const tr of tablaActual.rows) {
        if (tr.cells.length < 4 || tr.cells[0].tagName === "TH") continue;
        const nrc = limpiar(tr.cells[0]);
        if (!/^\d{4,6}$/.test(nrc)) continue;

        const clave = limpiar(tr.cells[1]).toUpperCase();
        const materia = limpiar(tr.cells[2]);
        const creditos = Number(limpiar(tr.cells[3])) || 0;

        const linkOferta = tr.cells[2].querySelector("a[href*='consulta_oferta']")?.getAttribute("href") || "";
        if (!resultado.cicloActual) {
          const mCiclo = linkOferta.match(/ciclop=(\d+)/i);
          if (mCiclo) resultado.cicloActual = mCiclo[1];
        }
        if (!resultado.centroActual) {
          const mCup = linkOferta.match(/cup=([A-Z0-9]+)/i);
          if (mCup) resultado.centroActual = mCup[1].toUpperCase();
        }

        resultado.cursosActuales.push({
          nrc,
          clave,
          materia,
          creditos,
          seccion: "",
          profesor: "",
          periodo: "",
          sesiones: []
        });
      }
    }

    const tablaElegibles = buscarTablaDespuesDeH2("CURSOS POTENCIALMENTE ELEGIBLES");
    if (tablaElegibles) {
      for (const tr of tablaElegibles.rows) {
        if (tr.cells.length < 3 || tr.cells[0].tagName === "TH") continue;
        const clave = limpiar(tr.cells[0]).toUpperCase();
        if (!clave || clave === "CLAVE") continue;

        const materia = limpiar(tr.cells[1]);
        const creditos = Number(limpiar(tr.cells[2])) || 0;

        const linkOferta = tr.cells[1].querySelector("a[href*='consulta_oferta']")?.getAttribute("href") || "";
        if (!resultado.cicloSiguiente) {
          const mCiclo = linkOferta.match(/ciclop=(\d+)/i);
          if (mCiclo) resultado.cicloSiguiente = mCiclo[1];
        }

        resultado.cursosElegibles.push({
          clave,
          materia,
          creditos
        });
      }
    }

    return resultado;
  }

  async function enriquecerCursosActualesConHorarios(proyData, carreraClave) {
    const { cursosActuales, cicloActual, centroActual } = proyData;
    if (!cursosActuales || cursosActuales.length === 0) return [];

    const ciclop = cicloActual || cicloVigente().codigo || "202620";
    const cup = centroActual || "D";

    try {
      let oferta = await consultarSIIAU({ ciclop, cup, majrp: carreraClave || "" });
      const mapaOferta = new Map(oferta.map((o) => [o.nrc, o]));

      const faltan = cursosActuales.some((c) => !mapaOferta.has(c.nrc));
      if (faltan && carreraClave) {
        const ofertaGeneral = await consultarSIIAU({ ciclop, cup, majrp: "" });
        for (const o of ofertaGeneral) {
          if (!mapaOferta.has(o.nrc)) mapaOferta.set(o.nrc, o);
        }
      }

      return cursosActuales.map((c) => {
        const det = mapaOferta.get(c.nrc);
        if (!det) return c;
        return {
          ...c,
          seccion: det.seccion || c.seccion,
          creditos: c.creditos || det.creditos,
          profesor: det.profesor || "",
          periodo: det.periodo || "",
          sesiones: det.sesiones || []
        };
      });
    } catch (e) {
      console.warn("No se pudieron cargar los horarios detallados de la oferta:", e);
      return cursosActuales;
    }
  }

  // =========================================================================
  // 6. PARSERS DE RESUMEN ACADÉMICO, BOLETA Y OFERTA
  // =========================================================================
  function aMinutos(hhmm) {
    if (!hhmm) return null;
    const limpio = hhmm.replace(":", "").trim();
    if (limpio.length !== 4 || isNaN(Number(limpio))) return null;
    return parseInt(limpio.slice(0, 2), 10) * 60 + parseInt(limpio.slice(2), 10);
  }

  function formatearRangoHora(rango) {
    const [i, f] = (rango || "").split("-");
    const fmt = (h) => {
      if (!h) return "";
      const c = h.replace(":", "").trim();
      return c.length === 4 ? `${c.slice(0, 2)}:${c.slice(2)}` : h.trim();
    };
    return {
      inicio: fmt(i),
      fin: fmt(f),
      inicioMin: aMinutos(i),
      finMin: aMinutos(f)
    };
  }

  function esFinDeSemestreCercano(materias) {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    for (const m of materias) {
      if (!m.periodo || !m.periodo.includes("-")) continue;
      const finStr = m.periodo.split("-")[1].trim();
      const partes = finStr.split("/");
      if (partes.length === 3) {
        const dia = parseInt(partes[0], 10);
        const mes = parseInt(partes[1], 10) - 1;
        let anio = parseInt(partes[2], 10);
        if (anio < 100) anio += 2000;
        const fechaFin = new Date(anio, mes, dia);
        const diffDias = (fechaFin - hoy) / (1000 * 60 * 60 * 24);
        if (diffDias <= 31 && diffDias >= -20) {
          return { mostrar: true, diasRestantes: Math.ceil(diffDias), fechaFinStr: finStr };
        }
      }
    }
    return { mostrar: false, diasRestantes: null, fechaFinStr: "" };
  }

  function extraerTablaBoletaHTML(boletaDoc) {
    if (!boletaDoc) {
      return `<div class="sh-alert sh-alert-warn" style="margin:0;">No se encontró información de boleta disponible.</div>`;
    }
    const tablaCalif = [...boletaDoc.querySelectorAll("table")].find((t) => {
      const txt = t.textContent;
      return txt.includes("NRC") && txt.includes("ORDINARIO");
    });

    if (!tablaCalif) {
      return `<div class="sh-alert sh-alert-info" style="margin:0;">Aún no hay calificaciones registradas en la boleta de este ciclo.</div>`;
    }

    const filasDatos = [...tablaCalif.rows].filter((r) => r.cells.length >= 4 && r.cells[0].tagName === "TD");
    if (filasDatos.length === 0) {
      return `<div class="sh-alert sh-alert-info" style="margin:0;">Aún no hay materias con calificación capturada en la boleta de este ciclo.</div>`;
    }

    const filasHTML = [...tablaCalif.rows]
      .filter((r) => r.cells.length >= 4)
      .map((r) => {
        const esHeader = r.cells[0].tagName === "TH";
        const tag = esHeader ? "th" : "td";
        return `<tr>${[...r.cells].map((c) => `<${tag}>${c.textContent.trim()}</${tag}>`).join("")}</tr>`;
      })
      .join("");

    return `<table class="sh-table">${filasHTML}</table>`;
  }

  // =========================================================================
  // 7. COMPONENTES VISUALES COMPARTIDOS (CUADRÍCULA Y TABLA DE FILAS)
  // =========================================================================
  // Las clases virtuales aparecen en SIIAU a las 00:00 (edificio DESV1): no pertenecen a la cuadrícula.
  const esSesionVirtual = (s) =>
    s && ((s.inicioMin != null && s.inicioMin < 5 * 60) || /^DESV/i.test(s.edificio || ""));

  function construirTablaSemanalHTML(materias) {
    const sesionesValidas = [];
    const sesionesVirtuales = [];
    for (const m of materias) {
      for (const s of m.sesiones || []) {
        if (s.inicioMin != null && s.finMin != null && s.dias && s.dias.length) {
          if (esSesionVirtual(s)) sesionesVirtuales.push({ m, s });
          else sesionesValidas.push({ m, s });
        }
      }
    }

    const htmlVirtuales = sesionesVirtuales.length
      ? `<div class="sh-virtual">
          <div class="sh-virtual-title">${ICONOS.virtual || ""}<span>Clases virtuales</span><small>${sesionesVirtuales.length} sesión(es) fuera de la cuadrícula</small></div>
          <div class="sh-virtual-list">
            ${sesionesVirtuales
              .map(({ m, s }) => {
                const dias = (s.dias || []).map((d) => d.slice(0, 3)).join(" · ");
                return `<span class="sh-virtual-chip" data-sh-clave="${escapeHTML(m.clave || "")}">
                  <strong>${escapeHTML(m.materia || m.clave || "")}</strong>
                  <em>${escapeHTML(dias || "Sin día")}</em>
                  <small>NRC ${escapeHTML(String(m.nrc || ""))}${s.edificio ? " • " + escapeHTML(s.edificio) : ""}</small>
                </span>`;
              })
              .join("")}
          </div>
        </div>`
      : "";

    // Solo clases virtuales: no se dibuja una cuadrícula vacía
    if (!sesionesValidas.length && sesionesVirtuales.length) return htmlVirtuales;

    // Sábado solo si hay clases ese día
    const dias = DIAS_LISTA.filter((d) => d !== "Sábado" || sesionesValidas.some(({ s }) => s.dias.includes("Sábado")));

    // Horas: desde la primera clase hasta la última (sin filas vacías antes ni después)
    let hMin = 8;
    let hMax = 14;
    if (sesionesValidas.length) {
      hMin = Math.floor(Math.min(...sesionesValidas.map(({ s }) => s.inicioMin)) / 60);
      hMax = Math.ceil(Math.max(...sesionesValidas.map(({ s }) => s.finMin)) / 60) - 1;
      if (hMax < hMin) hMax = hMin;
    }
    const nFilas = hMax - hMin + 1;

    const colorMap = {};
    materias.forEach((m, idx) => {
      colorMap[m.nrc] = PALETA_COLORES[idx % PALETA_COLORES.length];
    });

    const bloque = ({ m, s }) => {
      const col = colorMap[m.nrc];
      const aula = [s.edificio, s.aula].filter(Boolean).join(" ");
      return `<div class="sh-slot-filled" style="background:${col.bg};color:${col.fg};" title="${escapeHTML(
        `${m.materia} • ${s.inicio}-${s.fin}`
      )}">
        <div class="sh-slot-name">${escapeHTML(m.materia)}</div>
        ${aula ? `<div class="sh-slot-room">${escapeHTML(aula)}</div>` : ""}
      </div>`;
    };

    // Por día: bloques combinados con rowspan (si no se empalman); si hay empalme, fila por fila
    const columnas = dias.map((dia) => {
      const delDia = sesionesValidas
        .filter(({ s }) => s.dias.includes(dia))
        .map((x) => ({
          ...x,
          ini: Math.floor(x.s.inicioMin / 60) - hMin,
          fin: Math.ceil(x.s.finMin / 60) - 1 - hMin
        }))
        .sort((a, b) => a.ini - b.ini);

      const hayEmpalme = delDia.some((x, i) => i > 0 && x.ini <= delDia[i - 1].fin);
      const celdas = new Array(nFilas).fill(null); // null=vacía, "skip"=cubierta por rowspan, string=<td>

      if (!hayEmpalme) {
        for (const x of delDia) {
          const span = Math.max(1, x.fin - x.ini + 1);
          celdas[x.ini] = `<td rowspan="${span}" class="sh-cell-block">${bloque(x)}</td>`;
          for (let r = x.ini + 1; r < x.ini + span && r < nFilas; r++) celdas[r] = "skip";
        }
      } else {
        for (let r = 0; r < nFilas; r++) {
          const ocupan = delDia.filter((x) => x.ini <= r && x.fin >= r);
          if (ocupan.length) celdas[r] = `<td>${ocupan.map(bloque).join("")}</td>`;
        }
      }
      return celdas;
    });

    const filas = [];
    for (let r = 0; r < nFilas; r++) {
      const celdas = columnas
        .map((col) => (col[r] === "skip" ? "" : col[r] === null ? "<td></td>" : col[r]))
        .join("");
      filas.push(`<tr><td class="sh-week-hour">${String(hMin + r).padStart(2, "0")}:00</td>${celdas}</tr>`);
    }

    return `
      <div class="sh-scroll-x"><table class="sh-week-grid">
        <thead>
          <tr>
            <th style="width:62px;">Hora</th>
            ${dias.map((d) => `<th>${d}</th>`).join("")}
          </tr>
        </thead>
        <tbody>${filas.join("")}</tbody>
      </table></div>${htmlVirtuales}`;
  }

  function formatearSesionesTexto(sesiones) {
    if (!sesiones || sesiones.length === 0) return "Sin horario asignado";
    return sesiones
      .map((s) => {
        const dias = s.dias.map((d) => d.slice(0, 3)).join(", ");
        const lugar = [s.edificio, s.aula].filter(Boolean).join("-");
        if (esSesionVirtual(s)) return `${dias} · <em>Virtual</em>${lugar ? " (" + lugar + ")" : ""}`;
        return `${dias} ${s.inicio}-${s.fin}${lugar ? " (" + lugar + ")" : ""}`;
      })
      .join("<br>");
  }

  // =========================================================================
  // 6b. RESUMEN ACADÉMICO (FICHA TÉCNICA / PROYECCIÓN / BOLETA)
  // =========================================================================
  function extraerResumenAlumno(docs, nombreInicial, carreraClave) {
    const info = {
      nombre: nombreInicial || "Estudiante UdeG",
      codigo: "—",
      carrera: "—",
      nivel: "—",
      situacion: "—",
      admision: "—",
      ultimoCiclo: "—",
      centro: "—",
      centroSiglas: "",
      sede: "—",
      correo: "",
      promedio: "—",
      creditosObtenidos: null,
      creditosRequeridos: null,
      porcentajeNum: null,
      ciclos: []
    };

    const campos = {
      codigo: "codigo",
      nombre: "nombre",
      situacion: "situacion",
      nivel: "nivel",
      admision: "admision",
      "ultimo ciclo": "ultimoCiclo",
      carrera: "carrera",
      centro: "centro",
      sede: "sede"
    };
    const llenos = new Set();

    for (const doc of docs) {
      if (!doc) continue;

      // 1) "Datos del estudiante": <th>Etiqueta:</th><td>Valor</td>
      //    (solo pares th -> td: así no se mezclan con los encabezados de otras tablas)
      for (const th of doc.querySelectorAll("th")) {
        const etiqueta = normalizar(th.textContent);
        if (!etiqueta.endsWith(":")) continue;
        const campo = campos[etiqueta.slice(0, -1).trim()];
        const td = th.nextElementSibling;
        if (!campo || llenos.has(campo) || !td || td.tagName !== "TD") continue;
        const valor = limpiarTxt(td.textContent);
        if (!valor) continue;
        info[campo] = valor;
        llenos.add(campo);
      }

      // 2) Avance académico por ciclo y fila TOTAL (Ficha técnica)
      if (!info.ciclos.length && info.porcentajeNum === null) {
        for (const tabla of doc.querySelectorAll("table")) {
          const filas = [...tabla.rows];
          const idxHeader = filas.findIndex((r) => {
            const t = [...r.cells].map((c) => normalizar(c.textContent));
            return t.includes("ciclo") && t.includes("promedio") && t.includes("creditos");
          });
          if (idxHeader < 0) continue;

          const headers = [...filas[idxHeader].cells].map((c) => normalizar(c.textContent));
          const col = (n) => headers.indexOf(n);

          for (const r of filas.slice(idxHeader + 1)) {
            const celdas = [...r.cells].map((c) => limpiarTxt(c.textContent));
            if (celdas.length < headers.length) continue;
            const get = (n) => (col(n) >= 0 ? celdas[col(n)] : "");

            if (celdas.some((c) => normalizar(c) === "total")) {
              if (/\d/.test(get("promedio"))) info.promedio = get("promedio");
              const cr = Number(get("creditos"));
              if (get("creditos") !== "" && !isNaN(cr)) info.creditosObtenidos = cr;
              const pct = parseFloat(get("% de avance").replace("%", ""));
              if (!isNaN(pct)) info.porcentajeNum = pct;
            } else if (/\d{4}/.test(get("ciclo"))) {
              info.ciclos.push({
                ciclo: get("ciclo"),
                carrera: get("carrera"),
                centro: get("centro"),
                promedio: get("promedio"),
                creditos: get("creditos"),
                avance: get("% de avance")
              });
            }
          }
          break;
        }
      }

      if (!info.correo) {
        const m = (doc.body?.textContent || "").match(/[\w.+-]+@alumnos\.udg\.mx/i);
        if (m) info.correo = m[0];
      }
    }

    // Siglas del centro (CUCEI…) de la carrera activa, tomadas de la tabla de avance
    const filasCarrera = info.ciclos.filter((c) => !carreraClave || c.carrera.toUpperCase() === carreraClave);
    if (filasCarrera.length) info.centroSiglas = filasCarrera[filasCarrera.length - 1].centro;

    // Créditos requeridos del plan = obtenidos / (% de avance)
    if (info.creditosObtenidos !== null && info.porcentajeNum > 0) {
      info.creditosRequeridos = Math.round((info.creditosObtenidos * 100) / info.porcentajeNum);
    }

    return info;
  }

  function extraerPromedioSimple(doc) {
    const m = limpiarTxt(doc?.body?.textContent || "").match(/PROMEDIO\s+(\d{1,3}(?:\.\d+)?)/);
    return m ? m[1] : "";
  }

  // =========================================================================
  // 8. OBTENCIÓN DE DATOS (FICHA, BOLETA, PROMEDIO Y PROYECCIÓN)
  // =========================================================================
  const tieneDatosEstudiante = (d) => /DATOS DEL ESTUDIANTE/i.test(d?.body?.textContent || "");
  const tieneProyeccion = (d) => /PROYECCION DE CURSOS|CURSOS ELEGIDOS/i.test(d?.body?.textContent || "");
  const memoDocs = new Map();

  async function primerDocValido(intentos, etiqueta, validar = tieneDatosEstudiante) {
    for (const intento of intentos) {
      try {
        const d = await intento();
        if (d && validar(d)) return d;
        registrarDiag(etiqueta, d?.__info || "respuesta vacía");
      } catch (e) {
        registrarDiag(etiqueta, "error de red: " + e.message);
      }
    }
    return null;
  }

  // Reintenta (con espera y reactivando el módulo ALUMNOS) por si la sesión aún no está lista
  async function conReintentos(fn, intentos = 3) {
    await activarContextoAlumnos();
    for (let i = 0; i < intentos; i++) {
      if (i > 0) {
        await esperar(700 * i);
        await activarContextoAlumnos(true);
      }
      const d = await fn();
      if (d) return d;
    }
    return null;
  }

  function conMemo(clave, fn) {
    if (!memoDocs.has(clave)) {
      memoDocs.set(
        clave,
        fn()
          .catch(() => null)
          .then((d) => {
            if (!d) memoDocs.delete(clave);
            return d;
          })
      );
    }
    return memoDocs.get(clave);
  }

  function obtenerFicha(ctx) {
    const { pidm, carreraClave: c, cicloIngreso: ci } = ctx;
    if (!pidm || !c) return Promise.resolve(null);
    return conMemo(`ficha_${pidm}_${c}`, () =>
      conReintentos(() =>
        primerDocValido(
          [
            () => postSIIAUInterno("SGPHIST.FICHA_DC", { pidmp: pidm, majrP: c, cicloaP: ci }),
            () =>
              fetchSIIAUInterno(
                `sgphist.ficha?pidmp=${encodeURIComponent(pidm)}&majrp=${encodeURIComponent(c)}&cicloap=${encodeURIComponent(ci)}`,
                c,
                ci
              )
          ],
          "ficha"
        )
      )
    );
  }

  function obtenerBoleta(ctx, forzar = false) {
    const { pidm, carreraClave: c, cicloIngreso: ci } = ctx;
    if (!pidm || !c) return Promise.resolve(null);
    if (forzar) memoDocs.delete(`boleta_${pidm}_${c}`);
    return conMemo(`boleta_${pidm}_${c}`, () =>
      conReintentos(() =>
        primerDocValido(
          [
            () => postSIIAUInterno("SGPHIST.BOLETA_DC", { pidmp: pidm, majrP: c, cicloaP: ci }),
            () =>
              fetchSIIAUInterno(`sgphist.boleta?pidmp=${encodeURIComponent(pidm)}&majrp=${encodeURIComponent(c)}`, c, ci)
          ],
          "boleta"
        )
      )
    );
  }

  function obtenerPromedioDoc(ctx) {
    const { pidm, carreraClave: c, cicloIngreso: ci } = ctx;
    if (!pidm || !c) return Promise.resolve(null);
    return conMemo(`promedio_${pidm}_${c}`, () =>
      conReintentos(
        () =>
          primerDocValido(
            [
              () =>
                fetchSIIAUInterno(
                  `sgphist.promedio?pidmp=${encodeURIComponent(pidm)}&majrp=${encodeURIComponent(c)}&cicloap=${encodeURIComponent(ci)}`,
                  c,
                  ci
                )
            ],
            "promedio"
          ),
        2
      )
    );
  }

  let cacheProyeccion = null;

  async function obtenerProyeccionAlumno(pidm, carreraClave, cicloIngreso) {
    const cacheKey = `${pidm}_${carreraClave}`;
    if (cacheProyeccion && cacheProyeccion.key === cacheKey) return cacheProyeccion.data;
    if (!pidm || !carreraClave) return null;

    // Solo se guarda en caché una respuesta válida (nunca una página vacía o de error)
    const proyDoc = await conReintentos(() =>
      primerDocValido(
        [
          () =>
            fetchSIIAUInterno(
              `sgpcata.proyeccion?pidmp=${encodeURIComponent(pidm)}&majrp=${encodeURIComponent(carreraClave)}`,
              carreraClave,
              cicloIngreso
            )
        ],
        "proyección",
        tieneProyeccion
      )
    );
    if (!proyDoc) return null;

    const parsed = parsearProyeccionDoc(proyDoc);
    cacheProyeccion = { key: cacheKey, data: parsed, doc: proyDoc };
    return parsed;
  }

  // =========================================================================
  // 9. PANTALLA DE INICIO: CICLO ACTUAL, RESUMEN, HORARIO, BOLETA Y BIENVENIDA
  // =========================================================================
  function extraerBienvenida(raiz) {
    const r = { nss: null, modulos: [], tips: [], seguridad: [], pie: "" };

    const a = raiz.querySelector('a[href*="UNIDAD_MEDICA"], a[href*="unidad_medica"]');
    if (a) r.nss = { href: a.getAttribute("href"), texto: limpiarTxt(a.textContent) };

    let seccion = "";
    for (const td of raiz.querySelectorAll("td")) {
      const encabezado = [...td.children].find((c) => c.tagName === "B");
      if (encabezado) {
        const t = normalizar(encabezado.textContent);
        if (t.includes("modulos")) seccion = "modulos";
        else if (t.includes("tips")) seccion = "tips";
        else if (t.includes("seguridad")) seccion = "seguridad";
        else seccion = "";
      }
      for (const li of td.querySelectorAll("li")) {
        if (!seccion) continue;
        if (seccion === "modulos") {
          const b = li.querySelector("b");
          const nombre = limpiarTxt(b?.textContent);
          const desc = limpiarTxt(li.textContent.replace(b?.textContent || "", "")).replace(/^[-–—:\s]+/, "");
          if (nombre || desc) r.modulos.push({ nombre, desc });
        } else {
          const txt = limpiarTxt(li.textContent);
          if (txt) r[seccion].push(txt);
        }
      }
    }

    r.pie = limpiarTxt(raiz.querySelector("p.piePagina")?.textContent);

    const vacio = !r.nss && !r.modulos.length && !r.tips.length && !r.seguridad.length;
    return vacio ? null : r;
  }

  function construirBienvenidaHTML(b, htmlOriginal) {
    if (!b) {
      return `
        <div class="sh-card">
          <div class="sh-card-title"><span>Información del portal</span></div>
          <div class="sh-legacy-fallback">${htmlOriginal}</div>
        </div>`;
    }

    const lista = (items) => `<ul class="sh-info-list">${items.map((t) => `<li>${escapeHTML(t)}</li>`).join("")}</ul>`;

    return `
      <div class="sh-info">
        <div class="sh-section-title"><span>Información del portal</span></div>

        ${
          b.nss
            ? `<a class="sh-info-nss" href="${escapeHTML(b.nss.href)}">
                <span class="sh-info-nss-icon">${ICONOS.info}</span>
                <span class="sh-info-nss-text">
                  <strong>${escapeHTML(b.nss.texto || "Conoce tu NSS")}</strong>
                  <small>Consulta tu número de seguridad social registrado</small>
                </span>
                <span class="sh-info-nss-go">Consultar →</span>
              </a>`
            : ""
        }

        <div class="sh-info-grid">
          ${
            b.modulos.length
              ? `<div class="sh-info-card">
                  <div class="sh-info-card-title"><span class="sh-ico sh-ico-blue">${ICONOS.modulos}</span>Módulos disponibles</div>
                  <ul class="sh-info-list sh-info-modules">
                    ${b.modulos
                      .map(
                        (m) =>
                          `<li><strong>${escapeHTML(m.nombre)}</strong>${m.desc ? `<span>${escapeHTML(m.desc)}</span>` : ""}</li>`
                      )
                      .join("")}
                  </ul>
                </div>`
              : ""
          }
          ${
            b.tips.length
              ? `<div class="sh-info-card">
                  <div class="sh-info-card-title"><span class="sh-ico sh-ico-amber">${ICONOS.foco}</span>Tips de uso</div>
                  ${lista(b.tips)}
                </div>`
              : ""
          }
          ${
            b.seguridad.length
              ? `<div class="sh-info-card sh-info-card-wide">
                  <div class="sh-info-card-title"><span class="sh-ico sh-ico-green">${ICONOS.escudo}</span>Recomendaciones de seguridad</div>
                  ${lista(b.seguridad)}
                </div>`
              : ""
          }
        </div>

        ${b.pie ? `<div class="sh-info-foot">Página generada el ${escapeHTML(b.pie)}</div>` : ""}
      </div>`;
  }

  function construirCicloHTML() {
    const v = cicloVigente();
    const dias = (n) => `${n} día${n === 1 ? "" : "s"}`;
    const marca = (c) => (c.confirmado ? "" : " <em>(estimado)</em>");

    if (v.actual) {
      const c = v.actual;
      const sig = v.siguiente;
      const restante = v.diasRestantes === 0 ? "Hoy es el último día del ciclo" : `Faltan ${dias(v.diasRestantes)}`;
      return `
        <div class="sh-card sh-cycle">
          <div class="sh-cycle-head">
            <div class="sh-cycle-icon">${ICONOS.calendario}</div>
            <div class="sh-cycle-titles">
              <div class="sh-kicker">Ciclo escolar actual</div>
              <div class="sh-cycle-name">${escapeHTML(c.nombre)} <span class="sh-cycle-code">${c.codigo}</span></div>
              <div class="sh-cycle-sub">${escapeHTML(c.etiqueta)} • ${formatoCorto(c.inicio)} – ${formatoCorto(c.fin)}${marca(c)}</div>
            </div>
            <span class="sh-badge sh-badge-ok">En curso</span>
          </div>
          <div class="sh-progress-wrap"><div class="sh-progress-bar" style="width:${v.progreso.toFixed(1)}%;"></div></div>
          <div class="sh-cycle-foot">
            <span>Semana <strong>${v.semana}</strong> de ${v.semanasTotales} (${Math.round(v.progreso)}%)</span>
            <span>${restante}</span>
            ${
              sig
                ? `<span>Siguiente: <strong>${escapeHTML(sig.nombre)}</strong> inicia el ${formatoCorto(sig.inicio)} (en ${dias(diasEntre(v.hoy, sig.inicio))})${marca(sig)}</span>`
                : ""
            }
          </div>
        </div>`;
    }

    const sig = v.siguiente;
    const prev = v.previo;
    return `
      <div class="sh-card sh-cycle">
        <div class="sh-cycle-head">
          <div class="sh-cycle-icon">${ICONOS.calendario}</div>
          <div class="sh-cycle-titles">
            <div class="sh-kicker">Ciclo escolar</div>
            <div class="sh-cycle-name">Entre ciclos</div>
            <div class="sh-cycle-sub">
              ${prev ? `Último: ${escapeHTML(prev.nombre)} (terminó el ${formatoCorto(prev.fin)})` : ""}
              ${
                sig
                  ? ` • Próximo: <strong>${escapeHTML(sig.nombre)}</strong> inicia el ${formatoCorto(sig.inicio)} (en ${dias(diasEntre(v.hoy, sig.inicio))})${marca(sig)}`
                  : ""
              }
            </div>
          </div>
          <span class="sh-badge sh-badge-warn">Sin clases</span>
        </div>
      </div>`;
  }

  function construirResumenHTML(r) {
    const pct = r.porcentajeNum || 0;
    const pctTxt = r.porcentajeNum !== null ? `${r.porcentajeNum.toFixed(2)}%` : "—";
    const creditosTxt =
      r.creditosObtenidos !== null
        ? r.creditosRequeridos
          ? `${r.creditosObtenidos} / ${r.creditosRequeridos}`
          : `${r.creditosObtenidos} obtenidos`
        : "—";
    const sitClase = r.situacion.toUpperCase().includes("ACTIV") ? "sh-badge-ok" : "sh-badge-warn";
    const centroSede = [r.centro, r.sede].filter((x) => x && x !== "—").join(" • ") || "—";

    const filasCiclos = r.ciclos
      .map((c, i) => {
        const enCurso = c.creditos === "" && i === r.ciclos.length - 1;
        return `<tr>
          <td>${escapeHTML(c.ciclo)}</td>
          <td>${enCurso ? '<span class="sh-badge sh-badge-warn">En curso</span>' : escapeHTML(c.promedio || "—")}</td>
          <td>${escapeHTML(c.creditos || "—")}</td>
          <td>${escapeHTML(c.avance || "—")}</td>
        </tr>`;
      })
      .join("");

    return `
      <div class="sh-card">
        <div class="sh-card-title">
          <span>Resumen académico</span>
          <span class="sh-badge ${sitClase}">${escapeHTML(r.situacion)}</span>
        </div>

        <div class="sh-summary-grid">
          <div class="sh-stat-box"><div class="sh-stat-label">Nombre</div><div class="sh-stat-value">${escapeHTML(r.nombre)}</div></div>
          <div class="sh-stat-box"><div class="sh-stat-label">Código</div><div class="sh-stat-value">${escapeHTML(r.codigo)}</div></div>
          <div class="sh-stat-box sh-stat-highlight"><div class="sh-stat-label">Promedio general</div><div class="sh-stat-value">${escapeHTML(r.promedio)}</div></div>
          <div class="sh-stat-box"><div class="sh-stat-label">Nivel</div><div class="sh-stat-value">${escapeHTML(r.nivel)}</div></div>
          <div class="sh-stat-box"><div class="sh-stat-label">Carrera</div><div class="sh-stat-value">${escapeHTML(r.carrera)}</div></div>
          <div class="sh-stat-box"><div class="sh-stat-label">Centro / Sede</div><div class="sh-stat-value">${escapeHTML(centroSede)}</div></div>
          <div class="sh-stat-box"><div class="sh-stat-label">Admisión / Último ciclo</div><div class="sh-stat-value">${escapeHTML(r.admision)} / ${escapeHTML(r.ultimoCiclo)}</div></div>
          ${
            r.correo
              ? `<div class="sh-stat-box"><div class="sh-stat-label">Correo institucional</div><div class="sh-stat-value sh-stat-small">${escapeHTML(r.correo)}</div></div>`
              : ""
          }
          <div class="sh-stat-box sh-stat-wide">
            <div class="sh-stat-label">Créditos obtenidos / requeridos (${pctTxt})</div>
            <div class="sh-stat-value">${creditosTxt}</div>
            ${pct > 0 ? `<div class="sh-progress-wrap"><div class="sh-progress-bar" style="width:${Math.min(pct, 100)}%;"></div></div>` : ""}
          </div>
        </div>

        ${
          filasCiclos
            ? `<table class="sh-table sh-table-compact">
                <thead><tr><th>Ciclo</th><th>Promedio</th><th>Créditos</th><th>% de avance</th></tr></thead>
                <tbody>${filasCiclos}</tbody>
              </table>`
            : ""
        }
      </div>`;
  }

  async function inicializarPantallaInicio() {
    const esHome =
      window.location.href.includes("gupprincipal.contenido") ||
      (document.body?.innerText || "").includes("Puedes ingresar a los siguientes módulos:");

    if (!esHome || document.getElementById("siiau-home-dashboard")) return;

    // Entrada directa al creador de horarios (desde el menú o el botón del inicio)
    if (window.location.hash === "#siiau-crear-horario") {
      renderizarApp(document);
      return;
    }
    window.addEventListener("hashchange", () => {
      if (window.location.hash === "#siiau-crear-horario" && document.getElementById("siiau-home-dashboard")) {
        renderizarApp(document);
      }
    });

    const htmlOriginal = document.body.innerHTML;
    const raiz = document.createElement("div");
    raiz.innerHTML = htmlOriginal;
    const nombreDetectado =
      limpiarTxt(raiz.querySelector("table:nth-of-type(2) th")?.textContent) || "Estudiante UdeG";
    const bienvenida = extraerBienvenida(raiz);

    document.body.innerHTML = `
      <div id="siiau-home-dashboard">
        <div class="sh-hero">
          <div class="sh-hero-main">
            <div class="sh-kicker">Portal del estudiante</div>
            <h1>${escapeHTML(nombreDetectado)}</h1>
            <div class="sh-hero-sub" id="sh-hero-sub">Cargando información de tu carrera…</div>
          </div>
          <div class="sh-hero-side">
            <label class="sh-hero-select">
              <span>Carrera activa</span>
              <select id="sh-home-carrera" disabled><option>Cargando…</option></select>
            </label>
            <div class="sh-hero-actions">
              <button type="button" class="sh-btn sh-btn-light" id="sh-home-btn-crear">+ Crear nuevo horario</button>
            </div>
          </div>
        </div>

        <div id="sh-home-cycle-slot">${construirCicloHTML()}</div>
        <div id="sh-home-registro-slot"></div>
        <div id="sh-home-summary-slot"></div>
        <div id="sh-home-boleta-slot"></div>
        <div id="sh-home-schedule-slot"></div>
        <div id="sh-home-info-slot">${construirBienvenidaHTML(bienvenida, htmlOriginal)}</div>
      </div>
    `;

    const $ = (id) => document.getElementById(id);
    const aviso = (tipo, html) => `<div class="sh-card"><div class="sh-alert sh-alert-${tipo}" style="margin:0;">${html}</div></div>`;

    let ctxActual = null;
    let tokenCarga = 0;
    let boletaDocActual = null;

    $("sh-home-btn-crear").addEventListener("click", () => {
      window.location.hash = "siiau-crear-horario";
    });

    const bloqueError = (titulo, mensaje) => `
      <div class="sh-card">
        <div class="sh-card-title"><span>${titulo}</span></div>
        <div class="sh-alert sh-alert-err" style="margin:0 0 10px;">${mensaje}</div>
        <button type="button" class="sh-btn sh-btn-primary" data-sh-retry>Reintentar</button>
        <details class="sh-diag">
          <summary>Detalle técnico</summary>
          <pre>${escapeHTML(diagSIIAU.join("\n") || "Sin detalles")}</pre>
        </details>
      </div>`;

    const enlazarReintento = (contenedor, accion) => {
      contenedor.querySelectorAll("[data-sh-retry]").forEach((b) => b.addEventListener("click", accion));
    };

    const reintentarTodo = () => {
      memoDocs.clear();
      cacheProyeccion = null;
      diagSIIAU.length = 0;
      activacion = null;
      cargarDatos(ctxActual);
    };

    const mostrarBoleta = async (motivoTexto = "", docPrecargado = null) => {
      const slot = $("sh-home-boleta-slot");
      if (!slot || !ctxActual) return;
      slot.innerHTML = aviso("info", "Cargando boleta de calificaciones…");
      const bDoc = docPrecargado || (await obtenerBoleta(ctxActual, true));
      if (!document.getElementById("siiau-home-dashboard")) return;

      if (!bDoc) {
        slot.innerHTML = bloqueError("Boleta de calificaciones", "No se pudo obtener la boleta desde SIIAU.");
        enlazarReintento(slot, () => {
          diagSIIAU.length = 0;
          activacion = null;
          mostrarBoleta(motivoTexto);
        });
        return;
      }

      boletaDocActual = bDoc;
      slot.innerHTML = `
        <div class="sh-card" style="border-left: 4px solid #d97706;">
          <div class="sh-card-title">
            <span>Boleta de calificaciones</span>
            ${motivoTexto ? `<span class="sh-badge sh-badge-warn">${escapeHTML(motivoTexto)}</span>` : ""}
          </div>
          ${extraerTablaBoletaHTML(bDoc)}
        </div>`;
    };

    async function cargarDatos(ctx) {
      const mi = ++tokenCarga;
      const vigente = () => mi === tokenCarga && document.getElementById("siiau-home-dashboard");

      boletaDocActual = null;
      diagSIIAU.length = 0;
      $("sh-home-boleta-slot").innerHTML = "";
      $("sh-home-summary-slot").innerHTML = aviso("info", "Cargando resumen académico desde SIIAU…");
      $("sh-home-schedule-slot").innerHTML = aviso("info", "Cargando cursos actuales desde Proyección…");

      if (!ctx.pidm || !ctx.carreraClave) {
        $("sh-home-summary-slot").innerHTML = aviso(
          "warn",
          "No se pudo identificar tu carrera. Abre el módulo <strong>ALUMNOS</strong> en el menú y vuelve al inicio."
        );
        $("sh-home-schedule-slot").innerHTML = "";
        return;
      }

      // Consultas en secuencia (más fiables con la sesión de SIIAU) y con pintado progresivo
      const fichaDoc = await obtenerFicha(ctx).catch(() => null);
      if (!vigente()) return;
      const proyData = await obtenerProyeccionAlumno(ctx.pidm, ctx.carreraClave, ctx.cicloIngreso).catch(() => null);
      if (!vigente()) return;
      const proyDoc = proyData && cacheProyeccion?.key === `${ctx.pidm}_${ctx.carreraClave}` ? cacheProyeccion.doc : null;

      // ---- Resumen académico
      if (!fichaDoc && !proyDoc) {
        $("sh-home-summary-slot").innerHTML = bloqueError(
          "Resumen académico",
          "No se pudieron obtener tus datos desde SIIAU."
        );
        enlazarReintento($("sh-home-summary-slot"), reintentarTodo);
      } else {
        const resumen = extraerResumenAlumno([fichaDoc, proyDoc], nombreDetectado, ctx.carreraClave);
        if (resumen.promedio === "—") {
          const promDoc = await obtenerPromedioDoc(ctx).catch(() => null);
          const p = extraerPromedioSimple(promDoc);
          if (p) resumen.promedio = p;
          if (!vigente()) return;
        }

        const centro =
          proyData?.centroActual || centroDesdeTexto(resumen.centroSiglas) || centroDesdeTexto(resumen.centro) || "";
        if (centro) {
          guardarPerfil(ctx, { centro, centroNombre: resumen.centro });
          if (proyData && !proyData.centroActual) proyData.centroActual = centro;
        }

        $("sh-hero-sub").textContent = [
          resumen.carrera !== "—" ? resumen.carrera : ctx.carreraClave,
          resumen.centro !== "—" ? resumen.centro : ""
        ]
          .filter(Boolean)
          .join(" • ");
        $("sh-home-summary-slot").innerHTML = construirResumenHTML(resumen);
      }

      // ---- Horario actual
      let materiasActuales = [];
      if (!proyData) {
        $("sh-home-schedule-slot").innerHTML = bloqueError(
          "Horario actual inscrito",
          "No se pudo leer tu proyección de cursos desde SIIAU."
        );
        enlazarReintento($("sh-home-schedule-slot"), reintentarTodo);
      } else if (proyData.cursosActuales.length > 0) {
        materiasActuales = await enriquecerCursosActualesConHorarios(proyData, ctx.carreraClave);
        if (!vigente()) return;
        const totalCrActuales = materiasActuales.reduce((acc, m) => acc + (m.creditos || 0), 0);

        $("sh-home-schedule-slot").innerHTML = `
          <div class="sh-card" style="border-left: 4px solid #0f294a;">
            <div class="sh-card-title">
              <span>Horario actual inscrito (${materiasActuales.length} materias • ${totalCrActuales} créditos)</span>
              <span style="font-size:12px;font-weight:normal;color:#64748b;">
                NRCs: <code>${materiasActuales.map((m) => m.nrc).join(", ")}</code>
              </span>
            </div>

            ${construirTablaSemanalHTML(materiasActuales)}

            <table class="sh-table">
              <thead>
                <tr>
                  <th>NRC</th><th>Clave</th><th>Materia</th><th>Sec</th><th>CR</th>
                  <th>Profesor</th><th>Horario / Aula</th><th>Periodo</th>
                </tr>
              </thead>
              <tbody>
                ${materiasActuales
                  .map(
                    (m) => `
                  <tr data-sh-clave="${m.clave}">
                    <td><strong>${m.nrc}</strong></td>
                    <td>${m.clave}</td>
                    <td>${m.materia}</td>
                    <td>${m.seccion || "—"}</td>
                    <td>${m.creditos}</td>
                    <td>${m.profesor || "<em>Sin asignar</em>"}</td>
                    <td>${formatearSesionesTexto(m.sesiones)}</td>
                    <td>${m.periodo || "—"}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>`;
      } else {
        $("sh-home-schedule-slot").innerHTML = `
          <div class="sh-card">
            <div class="sh-card-title">Horario actual inscrito</div>
            <div class="sh-alert sh-alert-warn" style="margin:0;">
              No se encontraron cursos elegidos en el ciclo actual para la carrera <strong>${escapeHTML(ctx.carreraClave)}</strong>.
            </div>
          </div>`;
      }

      // ---- Boleta automática cerca del fin del ciclo
      let chequeoFin = esFinDeSemestreCercano(materiasActuales);
      const v = cicloVigente();
      if (!chequeoFin.mostrar && v.actual && v.diasRestantes <= 31) {
        chequeoFin = { mostrar: true, diasRestantes: v.diasRestantes, fechaFinStr: formatoCorto(v.actual.fin) };
      }
      if (chequeoFin.mostrar) {
        const etiqueta =
          chequeoFin.diasRestantes >= 0
            ? `Fin de ciclo en ${chequeoFin.diasRestantes} día(s) (${chequeoFin.fechaFinStr})`
            : `Ciclo finalizado (${chequeoFin.fechaFinStr})`;
        await mostrarBoleta(etiqueta);
      } else {
        obtenerBoleta(ctx)
          .then((d) => {
            if (d && vigente()) boletaDocActual = d;
          })
          .catch(() => {});
      }
    }

    // ---- Contexto: carrera guardada o, si no hay, la primera de la lista
    const selectEl = $("sh-home-carrera");
    ctxActual = await resolverContexto();

    const aplicarCarrera = async (valor, guardar) => {
      const c = ctxActual.carreras.find((x) => x.value === valor);
      if (!c) return;
      ctxActual = { ...ctxActual, carreraFull: c.value, carreraClave: c.clave, cicloIngreso: c.ciclo };
      selectEl.value = c.value;
      if (guardar) await store.set({ siiau_carrera_sel: { pidm: ctxActual.pidm, value: c.value } });
      cargarDatos(ctxActual);
    };

    if (ctxActual.carreras.length) {
      selectEl.innerHTML = ctxActual.carreras
        .map((c) => `<option value="${escapeHTML(c.value)}">${escapeHTML(c.label)}</option>`)
        .join("");
      selectEl.value = ctxActual.carreraFull;
      selectEl.disabled = false;
    } else {
      selectEl.innerHTML = `<option>${escapeHTML(ctxActual.carreraClave || "Sin carreras")}</option>`;
    }

    selectEl.addEventListener("change", () => aplicarCarrera(selectEl.value, true));

    // Si cambian la carrera desde el menú lateral, el inicio se actualiza solo
    try {
      chrome.storage.onChanged.addListener((cambios, area) => {
        if (area !== "local" || !cambios.siiau_carrera_sel || !document.getElementById("siiau-home-dashboard")) return;
        const nuevo = cambios.siiau_carrera_sel.newValue?.value;
        if (nuevo && ctxActual && nuevo !== ctxActual.carreraFull) aplicarCarrera(nuevo, false);
      });
    } catch (e) {}

    cargarDatos(ctxActual);
  }

  // =========================================================================
  // 9. CONSULTA DE OFERTA ACADÉMICA (BACKGROUND) Y GENERADOR DE HORARIOS
  // =========================================================================
  function parsearOfertaHTML(html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const limpiar = (el) => (el?.textContent || "").replace(/\u00a0/g, " ").trim();

    return [...doc.querySelectorAll("tr")]
      .filter((r) => r.cells[0]?.classList.contains("tddatos"))
      .map((r) => {
        let profesor = "";
        if (r.cells[8]) {
          const fp = [...r.cells[8].querySelectorAll("tr")]
            .map((tr) => [...tr.cells].map(limpiar))
            .find((c) => c.length >= 2 && c[1]);
          if (fp) profesor = fp[1];
        }

        let periodo = "";
        const sesiones = [...r.cells[7].querySelectorAll("tr")]
          .map((tr) => [...tr.cells].map(limpiar))
          .filter((c) => c.length >= 5)
          .map((c) => {
            if (!periodo && c[5]) periodo = c[5];
            const h = formatearRangoHora(c[1]);
            const dias = c[2]
              .split(/\s+/)
              .filter((d) => d && d !== ".")
              .map((d) => DIAS_MAP[d] || d);

            return {
              sesion: c[0],
              inicio: h.inicio,
              fin: h.fin,
              inicioMin: h.inicioMin,
              finMin: h.finMin,
              dias,
              edificio: c[3],
              aula: c[4]
            };
          });

        return {
          nrc: limpiar(r.cells[0]),
          clave: limpiar(r.cells[1]).toUpperCase(),
          materia: limpiar(r.cells[2]),
          seccion: limpiar(r.cells[3]),
          creditos: Number(limpiar(r.cells[4])) || 0,
          cupo: Number(limpiar(r.cells[5])) || 0,
          disponibles: Number(limpiar(r.cells[6])) || 0,
          profesor,
          periodo,
          sesiones
        };
      });
  }

  function consultarSIIAU({ ciclop, cup, majrp = "", crsep = "" }) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        {
          type: "FETCH_SIIAU_OFERTA",
          params: {
            ciclop,
            cup,
            majrp,
            crsep,
            materiap: "",
            horaip: "",
            horafp: "",
            edifp: "",
            aulap: "",
            ordenp: "1",
            mostrarp: "6000"
          }
        },
        (res) => {
          if (chrome.runtime.lastError) {
            return reject(new Error(chrome.runtime.lastError.message));
          }
          if (!res || !res.ok) {
            return reject(new Error(res?.error || "Error al consultar SIIAU"));
          }
          resolve(parsearOfertaHTML(res.html));
        }
      );
    });
  }

  function hayEmpalme(secA, secB) {
    for (const sA of secA.sesiones) {
      if (sA.inicioMin == null || sA.finMin == null || esSesionVirtual(sA)) continue; // lo virtual no ocupa espacio físico
      for (const sB of secB.sesiones) {
        if (sB.inicioMin == null || sB.finMin == null || esSesionVirtual(sB)) continue;
        const mismoDia = sA.dias.some((d) => sB.dias.includes(d));
        if (!mismoDia) continue;
        if (sA.inicioMin < sB.finMin && sB.inicioMin < sA.finMin) {
          return true;
        }
      }
    }
    return false;
  }

  function generarCombinaciones(listasPorMateria, limite = 400) {
    const ordenadas = [...listasPorMateria].sort((a, b) => a.length - b.length);
    const resultados = [];
    const actual = [];

    function backtrack(idx) {
      if (resultados.length >= limite) return;
      if (idx === ordenadas.length) {
        resultados.push([...actual]);
        return;
      }

      for (const candidata of ordenadas[idx]) {
        let choca = false;
        for (let i = 0; i < actual.length; i++) {
          if (hayEmpalme(actual[i], candidata)) {
            choca = true;
            break;
          }
        }
        if (!choca) {
          actual.push(candidata);
          backtrack(idx + 1);
          actual.pop();
          if (resultados.length >= limite) return;
        }
      }
    }

    backtrack(0);
    return resultados;
  }

  // ---- Métricas y prioridades de los horarios generados
  const minAHora = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(Math.round(m % 60)).padStart(2, "0")}`;
  const minADur = (m) => {
    if (m <= 0) return "0 min";
    const h = Math.floor(m / 60);
    const r = Math.round(m % 60);
    return [h ? `${h} h` : "", r ? `${r} min` : ""].filter(Boolean).join(" ");
  };

  function metricasCombo(combo) {
    const porDia = {};
    for (const m of combo) {
      for (const s of m.sesiones || []) {
        if (s.inicioMin == null || s.finMin == null || esSesionVirtual(s)) continue; // las virtuales no cuentan para entrada/salida ni horas muertas
        for (const d of s.dias) (porDia[d] = porDia[d] || []).push([s.inicioMin, s.finMin]);
      }
    }
    const dias = Object.keys(porDia);
    let muertas = 0;
    let sumIni = 0;
    let sumFin = 0;
    let primera = Infinity;
    let ultima = -Infinity;
    for (const d of dias) {
      const iv = porDia[d].sort((a, b) => a[0] - b[0]);
      let finPrev = iv[0][1];
      for (let i = 1; i < iv.length; i++) {
        if (iv[i][0] - finPrev > 15) muertas += iv[i][0] - finPrev; // huecos de más de 15 min
        finPrev = Math.max(finPrev, iv[i][1]);
      }
      const ini = iv[0][0];
      const fin = Math.max(...iv.map((x) => x[1]));
      sumIni += ini;
      sumFin += fin;
      primera = Math.min(primera, ini);
      ultima = Math.max(ultima, fin);
    }
    const n = dias.length || 1;
    return {
      diasConClase: dias.length,
      libres: DIAS_LISTA.slice(0, 5).filter((d) => !porDia[d]),
      muertas,
      iniProm: sumIni / n,
      finProm: sumFin / n,
      primera: isFinite(primera) ? primera : 0,
      ultima: isFinite(ultima) ? ultima : 0
    };
  }

  // Ordena por la suma de los criterios elegidos (cada uno normalizado de 0 a 1; menor = mejor)
  function ordenarPorPrioridades(combos, pri) {
    const ms = combos.map(metricasCombo);
    const criterios = [];
    if (pri.salir) criterios.push((m) => m.finProm);
    if (pri.tarde) criterios.push((m) => -m.iniProm);
    if (pri.muertas) criterios.push((m) => m.muertas);
    if (pri.libres) criterios.push((m) => m.diasConClase);

    const filas = combos.map((combo, idx) => ({ combo, metricas: ms[idx], idx, score: 0 }));
    if (!criterios.length) return filas;

    const normalizadores = criterios.map((f) => {
      const v = ms.map(f);
      const mn = Math.min(...v);
      const mx = Math.max(...v);
      return (m) => (mx === mn ? 0 : (f(m) - mn) / (mx - mn));
    });
    for (const fila of filas) fila.score = normalizadores.reduce((acc, f) => acc + f(fila.metricas), 0);
    return filas.sort((a, b) => a.score - b.score || a.idx - b.idx);
  }

  function obtenerHorariosGuardados() {
    return new Promise((resolve) => {
      chrome.storage.local.get(["siiau_horarios"], (data) => {
        resolve(Array.isArray(data.siiau_horarios) ? data.siiau_horarios : []);
      });
    });
  }

  function guardarHorariosEnStorage(lista) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ siiau_horarios: lista }, resolve);
    });
  }

  async function renderizarApp(doc, defaultCarrera = "") {
    const ctx = await resolverContexto();
    const { pidm, cicloIngreso } = ctx;
    const carreraActiva = (defaultCarrera || ctx.carreraClave || "").toUpperCase();
    // Centro universitario propio de la carrera activa (caché o Ficha) y ciclo a planear
    const perfilPropio = await obtenerPerfil({ ...ctx, carreraClave: carreraActiva }).catch(() => null);
    const cicloPlan = cicloParaPlanear();

    let proyPrecargada = null;
    if ((doc.body?.innerText || "").includes("PROYECCION DE CURSOS")) {
      proyPrecargada = parsearProyeccionDoc(doc);
      cacheProyeccion = { key: `${pidm}_${carreraActiva}`, data: proyPrecargada, doc };
    }

    doc.open();
    doc.write(`<!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <title>Crear Horario - SIIAU</title>
        <link rel="stylesheet" href="${chrome.runtime.getURL("siiau-theme.css")}">
      </head>
      <body style="padding:0 !important;">
        <div id="siiau-scheduler-root"></div>
      </body>
      </html>`);
    doc.close();

    await new Promise((r) => setTimeout(r, 30));
    const root = doc.getElementById("siiau-scheduler-root");

    const state = {
      cursosElegibles: proyPrecargada?.cursosElegibles || [],
      filtroTexto: "",
      materiasSeleccionadas: new Map(),
      combinaciones: [],
      metricas: [],
      paginaActual: 1,
      porPagina: 5,
      horariosGuardados: await obtenerHorariosGuardados(),
      horarioSeleccionadoId: null,
      ultimoCiclo: proyPrecargada?.cicloSiguiente || cicloPlan?.codigo || "202710",
      ultimoCentro: perfilPropio?.centro || proyPrecargada?.centroActual || "D"
    };

    // Asegura que el ciclo por defecto exista en la lista aunque sea futuro
    const listaCiclos = CICLOS.some((c) => c.code === state.ultimoCiclo)
      ? CICLOS
      : [{ code: state.ultimoCiclo, label: `${state.ultimoCiclo} - ${cicloPlan?.etiqueta || "Ciclo siguiente"}` }, ...CICLOS];

    const fav = state.horariosGuardados.find((h) => h.favorito) || state.horariosGuardados[0];
    if (fav) state.horarioSeleccionadoId = fav.id;

    root.innerHTML = `
      <div class="sh-header">
        <div>
          <h1>Creador y Gestor de Horarios SIIAU</h1>
          <span>Selecciona tus materias elegibles para el siguiente ciclo o añádelas por clave</span>
        </div>
        <a href="gupprincipal.contenido" class="sh-btn sh-btn-outline" style="background:rgba(255,255,255,0.14)!important;color:#fff!important;border-color:rgba(255,255,255,0.35)!important;text-decoration:none;">
          ← Volver a Horario Actual
        </a>
      </div>

      <div class="sh-card">
        <div class="sh-card-title">1. Configurar ciclo y seleccionar materias</div>

        <div class="sh-grid-3">
          <div class="sh-field">
            <label for="sh-ciclo">Ciclo escolar a cursar:</label>
            <select id="sh-ciclo">
              ${listaCiclos.map(
                (c) => `<option value="${c.code}" ${c.code === state.ultimoCiclo ? "selected" : ""}>${c.label}</option>`
              ).join("")}
            </select>
          </div>

          <div class="sh-field">
            <label for="sh-centro">Centro Universitario (por defecto, el tuyo):</label>
            <select id="sh-centro">
              ${CENTROS.map(
                (c) => `<option value="${c.code}" ${c.code === state.ultimoCentro ? "selected" : ""}>${c.name}</option>`
              ).join("")}
            </select>
          </div>

          <div class="sh-field">
            <label for="sh-carrera">Carrera (por defecto, la tuya):</label>
            <input type="text" id="sh-carrera" maxlength="4" placeholder="Ej. LIFI" value="${escapeHTML(carreraActiva)}">
          </div>
        </div>

        <div class="sh-checks">
          <label><input type="checkbox" id="sh-chk-cupo" checked> Es necesario que la materia tenga cupos disponibles</label>
          <label><input type="checkbox" id="sh-chk-aula"> Es necesario que la materia tenga aula</label>
          <label><input type="checkbox" id="sh-chk-prof"> Es necesario que la materia tenga profesor</label>
        </div>

        <div class="sh-priorities">
          <div class="sh-priorities-title">Priorizar al ordenar los horarios (opcional, se pueden combinar)</div>
          <div class="sh-checks" style="margin:6px 0 12px;">
            <label><input type="checkbox" id="sh-pri-salir"> Salir antes</label>
            <label><input type="checkbox" id="sh-pri-tarde"> Entrar tarde</label>
            <label><input type="checkbox" id="sh-pri-muertas"> Menos horas muertas</label>
            <label><input type="checkbox" id="sh-pri-libres"> Más días libres</label>
          </div>
        </div>

        <div class="sh-field" style="margin-bottom:14px;">
          <label>Cursos potencialmente elegibles para el siguiente ciclo (${carreraActiva || "Proyección"}):</label>
          <div class="sh-eligible-toolbar">
            <input type="text" id="sh-eligible-search" class="sh-eligible-search" placeholder="Filtrar por nombre o clave de materia...">
            <span id="sh-eligible-counter" style="font-size:12px;color:#0f294a;font-weight:700;">
              0 materias seleccionadas (0 créditos)
            </span>
            <button type="button" class="sh-btn sh-btn-outline" id="sh-btn-clear-selection" style="padding:5px 10px;font-size:12px;">
              Limpiar selección
            </button>
          </div>
          <div class="sh-eligible-box" id="sh-eligible-box">
            <div style="padding:14px;color:#475569;font-size:12px;">Cargando lista de cursos elegibles desde SIIAU...</div>
          </div>
        </div>

        <div class="sh-field">
          <label for="sh-input-clave">Añadir otra materia por CLAVE (opcional, si no aparece en tu lista):</label>
          <div class="sh-materia-adder">
            <input type="text" id="sh-input-clave" placeholder="Ej. I6001 (o varias separadas por coma)">
            <button type="button" class="sh-btn sh-btn-outline" id="sh-btn-add-materia">+ Añadir clave</button>
          </div>
          <div class="sh-chips" id="sh-chips-materias"></div>
          <div id="sh-req-avisos"></div>
        </div>

        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button type="button" class="sh-btn sh-btn-primary" id="sh-btn-generar">Generar horarios posibles</button>
          <button type="button" class="sh-btn sh-btn-outline" id="sh-btn-toggle-manual">+ Incluir horario manual por NRC</button>
        </div>

        <div id="sh-gen-status" style="margin-top:12px;"></div>
      </div>

      <div class="sh-card" id="sh-manual-card" style="display:none;">
        <div class="sh-card-title">Incluir horario manualmente mediante NRCs</div>
        <div class="sh-grid-3">
          <div class="sh-field">
            <label for="sh-man-ciclo">Ciclo escolar:</label>
            <select id="sh-man-ciclo">
              ${listaCiclos.map(
                (c) => `<option value="${c.code}" ${c.code === state.ultimoCiclo ? "selected" : ""}>${c.label}</option>`
              ).join("")}
            </select>
          </div>
          <div class="sh-field">
            <label for="sh-man-centro">Centro Universitario:</label>
            <select id="sh-man-centro">
              ${CENTROS.map(
                (c) => `<option value="${c.code}" ${c.code === state.ultimoCentro ? "selected" : ""}>${c.name}</option>`
              ).join("")}
            </select>
          </div>
          <div class="sh-field">
            <label for="sh-man-nombre">Nombre para este horario:</label>
            <input type="text" id="sh-man-nombre" placeholder="Ej. Mi horario actual">
          </div>
        </div>
        <div class="sh-field" style="margin-bottom:12px;">
          <label for="sh-man-nrcs">Lista de NRCs (separados por coma, espacio o salto de línea):</label>
          <input type="text" id="sh-man-nrcs" placeholder="Ej. 193257, 42301, 185420">
        </div>
        <button type="button" class="sh-btn sh-btn-success" id="sh-btn-guardar-manual">Buscar y guardar horario</button>
        <div id="sh-man-status" style="margin-top:10px;"></div>
      </div>

      <div id="sh-saved-container"></div>
      <div id="sh-results-container"></div>
    `;

    // Extras (extras.js): tooltips de materias, enlaces a programas (PDF) y catálogo de la carrera
    const X = () => window.__SIIAUX || null;
    try {
      X()?.instalarTooltips(doc);
      X()?.activarProgramas(doc);
      X()?.precargarCatalogo(ctx, carreraActiva);
    } catch (e) {}

    const elInputClave = doc.getElementById("sh-input-clave");
    const elChips = doc.getElementById("sh-chips-materias");
    const elEligibleBox = doc.getElementById("sh-eligible-box");
    const elEligibleSearch = doc.getElementById("sh-eligible-search");
    const elEligibleCounter = doc.getElementById("sh-eligible-counter");
    const elGenStatus = doc.getElementById("sh-gen-status");
    const elSavedContainer = doc.getElementById("sh-saved-container");
    const elResultsContainer = doc.getElementById("sh-results-container");

    // "Salir antes" y "Entrar tarde" se contradicen: solo una a la vez
    doc.getElementById("sh-pri-salir").addEventListener("change", (e) => {
      if (e.target.checked) doc.getElementById("sh-pri-tarde").checked = false;
    });
    doc.getElementById("sh-pri-tarde").addEventListener("change", (e) => {
      if (e.target.checked) doc.getElementById("sh-pri-salir").checked = false;
    });

    function avisarRequisitos() {
      try {
        X()?.renderAvisosRequisitos({
          doc,
          contenedor: doc.getElementById("sh-req-avisos"),
          seleccionadas: [...state.materiasSeleccionadas.values()],
          elegibles: state.cursosElegibles || [],
          agregar: (clave) => {
            if (state.materiasSeleccionadas.has(clave)) return;
            const enLista = (state.cursosElegibles || []).find((c) => c.clave === clave);
            const info = X()?.infoMateria?.(clave);
            state.materiasSeleccionadas.set(clave, {
              clave,
              materia: enLista?.materia || info?.materia || "",
              creditos: enLista?.creditos ?? info?.creditos ?? 0
            });
            actualizarContadorYChips();
            renderEligibleList();
          }
        });
      } catch (e) {}
    }

    function actualizarContadorYChips() {
      const seleccionadas = [...state.materiasSeleccionadas.values()];
      const totalCr = seleccionadas.reduce((acc, m) => acc + (m.creditos || 0), 0);
      avisarRequisitos();

      elEligibleCounter.textContent = `${seleccionadas.length} materia(s) seleccionada(s) (${totalCr} créditos)`;

      if (seleccionadas.length === 0) {
        elChips.innerHTML = `<span style="color:#64748b;font-size:12px;">Selecciona cursos de la lista superior o añade una clave manualmente.</span>`;
        return;
      }

      elChips.innerHTML = seleccionadas
        .map(
          (m) => `
          <span class="sh-chip" data-sh-clave="${m.clave}">
            <strong>${m.clave}</strong>${m.materia ? " - " + m.materia : ""}
            <button type="button" data-del-clave="${m.clave}" title="Quitar">×</button>
          </span>`
        )
        .join("");

      elChips.querySelectorAll("button[data-del-clave]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const c = btn.getAttribute("data-del-clave");
          state.materiasSeleccionadas.delete(c);
          actualizarContadorYChips();
          renderEligibleList();
        });
      });
    }

    function renderEligibleList() {
      if (!state.cursosElegibles || state.cursosElegibles.length === 0) {
        elEligibleBox.innerHTML = `<div style="padding:14px;color:#64748b;font-size:12px;">No se encontró una lista de proyección para esta carrera. Puedes añadir tus materias usando el campo de <strong>CLAVE</strong> de abajo.</div>`;
        return;
      }

      const q = state.filtroTexto.trim().toLowerCase();
      const filtrados = q
        ? state.cursosElegibles.filter(
            (c) => c.clave.toLowerCase().includes(q) || c.materia.toLowerCase().includes(q)
          )
        : state.cursosElegibles;

      if (filtrados.length === 0) {
        elEligibleBox.innerHTML = `<div style="padding:14px;color:#64748b;font-size:12px;">Ningún curso coincide con "<strong>${state.filtroTexto}</strong>".</div>`;
        return;
      }

      elEligibleBox.innerHTML = `
        <table class="sh-eligible-table">
          <thead>
            <tr>
              <th style="width:36px;text-align:center;">Elegir</th>
              <th style="width:75px;">Clave</th>
              <th>Materia</th>
              <th style="width:75px;text-align:center;">Créditos</th>
            </tr>
          </thead>
          <tbody>
            ${filtrados
              .map((c) => {
                const checked = state.materiasSeleccionadas.has(c.clave);
                return `
                  <tr class="${checked ? "sh-eligible-row-selected" : ""}" data-row-clave="${c.clave}">
                    <td style="text-align:center;">
                      <input type="checkbox" data-chk-clave="${c.clave}" ${checked ? "checked" : ""}>
                    </td>
                    <td><strong>${c.clave}</strong></td>
                    <td>${c.materia}</td>
                    <td style="text-align:center;">${c.creditos}</td>
                  </tr>`;
              })
              .join("")}
          </tbody>
        </table>
      `;

      const toggleCurso = (clave) => {
        const curso = state.cursosElegibles.find((x) => x.clave === clave);
        if (!curso) return;
        if (state.materiasSeleccionadas.has(clave)) {
          state.materiasSeleccionadas.delete(clave);
        } else {
          state.materiasSeleccionadas.set(clave, {
            clave: curso.clave,
            materia: curso.materia,
            creditos: curso.creditos
          });
        }
        actualizarContadorYChips();
        renderEligibleList();
      };

      elEligibleBox.querySelectorAll("tr[data-row-clave]").forEach((tr) => {
        tr.addEventListener("click", (e) => {
          if (e.target.tagName === "INPUT") return;
          toggleCurso(tr.getAttribute("data-row-clave"));
        });
      });

      elEligibleBox.querySelectorAll("input[data-chk-clave]").forEach((chk) => {
        chk.addEventListener("change", () => {
          toggleCurso(chk.getAttribute("data-chk-clave"));
        });
      });
    }

    (async () => {
      if (!proyPrecargada) {
        proyPrecargada = await obtenerProyeccionAlumno(pidm, carreraActiva, cicloIngreso);
      }
      if (proyPrecargada) {
        state.cursosElegibles = proyPrecargada.cursosElegibles || [];
        if (proyPrecargada.cicloSiguiente) {
          state.ultimoCiclo = proyPrecargada.cicloSiguiente;
          const selC = doc.getElementById("sh-ciclo");
          if (selC) {
            if (![...selC.options].some((o) => o.value === proyPrecargada.cicloSiguiente)) {
              const opt = doc.createElement("option");
              opt.value = proyPrecargada.cicloSiguiente;
              opt.textContent = `${proyPrecargada.cicloSiguiente} - Ciclo Siguiente (Proyección)`;
              selC.insertBefore(opt, selC.firstChild);
            }
            selC.value = proyPrecargada.cicloSiguiente;
          }
        }
        if (proyPrecargada.centroActual && !perfilPropio?.centro) {
          state.ultimoCentro = proyPrecargada.centroActual;
          const selCen = doc.getElementById("sh-centro");
          if (selCen && [...selCen.options].some((o) => o.value === proyPrecargada.centroActual)) {
            selCen.value = proyPrecargada.centroActual;
          }
        }
      }
      renderEligibleList();
      actualizarContadorYChips();
    })();

    elEligibleSearch.addEventListener("input", () => {
      state.filtroTexto = elEligibleSearch.value;
      renderEligibleList();
    });

    doc.getElementById("sh-btn-clear-selection").addEventListener("click", () => {
      state.materiasSeleccionadas.clear();
      actualizarContadorYChips();
      renderEligibleList();
    });

    function renderSavedSchedule() {
      if (state.horariosGuardados.length === 0) {
        elSavedContainer.innerHTML = "";
        return;
      }

      let actual = state.horariosGuardados.find((h) => h.id === state.horarioSeleccionadoId);
      if (!actual) {
        actual = state.horariosGuardados.find((h) => h.favorito) || state.horariosGuardados[0];
        state.horarioSeleccionadoId = actual.id;
      }

      const mostrarSelector = state.horariosGuardados.length > 1;
      const totalCreditos = actual.materias.reduce((acc, m) => acc + (m.creditos || 0), 0);

      elSavedContainer.innerHTML = `
        <div class="sh-card" style="border-left: 4px solid #15803d;">
          <div class="sh-card-title">
            <div>
              <span>Horario Guardado: <strong>${actual.nombre}</strong></span>
              ${actual.favorito ? `<span class="sh-badge sh-badge-ok" style="margin-left:6px;">★ Favorito (Predeterminado)</span>` : ""}
              <span style="font-size:12px;font-weight:normal;color:#475569;margin-left:8px;">
                Ciclo: ${actual.ciclo} | Centro: ${actual.centro} | Créditos: ${totalCreditos}
              </span>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              ${
                mostrarSelector
                  ? `<select id="sh-select-saved" style="padding:5px 8px;border-radius:5px;border:1px solid #94a3b8;font-size:12px;">
                      ${state.horariosGuardados
                        .map(
                          (h) =>
                            `<option value="${h.id}" ${h.id === actual.id ? "selected" : ""}>
                              ${h.favorito ? "★ " : ""}${h.nombre} (${h.ciclo})
                            </option>`
                        )
                        .join("")}
                    </select>`
                  : ""
              }
              <button type="button" class="sh-btn sh-btn-primary" id="sh-btn-check-disp">Comprobar disponibilidad</button>
              ${
                !actual.favorito
                  ? `<button type="button" class="sh-btn sh-btn-fav" id="sh-btn-set-fav">★ Marcar como favorito</button>`
                  : ""
              }
              <button type="button" class="sh-btn sh-btn-danger" id="sh-btn-del-saved">Eliminar</button>
            </div>
          </div>

          <div id="sh-disp-status"></div>

          <div style="margin-bottom:8px;font-size:12px;color:#334155;">
            <strong>Lista de NRCs:</strong> <code>${actual.materias.map((m) => m.nrc).join(", ")}</code>
          </div>

          ${construirTablaSemanalHTML(actual.materias)}

          <table class="sh-table">
            <thead>
              <tr>
                <th>NRC</th>
                <th>Clave</th>
                <th>Materia</th>
                <th>Sec</th>
                <th>CR</th>
                <th>Profesor</th>
                <th>Horario / Aula</th>
                <th>Cupo / Disp</th>
              </tr>
            </thead>
            <tbody>
              ${actual.materias
                .map((m) => {
                  const sinCupo = m.sinCupo === true || m.disponibles <= 0;
                  return `
                    <tr class="${sinCupo ? "sh-row-sin-cupo" : ""}">
                      <td><strong>${m.nrc}</strong></td>
                      <td>${m.clave}</td>
                      <td>${m.materia}</td>
                      <td>${m.seccion}</td>
                      <td>${m.creditos}</td>
                      <td>${m.profesor || "<em>Sin asignar</em>"}</td>
                      <td>${formatearSesionesTexto(m.sesiones)}</td>
                      <td>
                        ${m.cupo} / <strong>${m.disponibles}</strong>
                        ${
                          sinCupo
                            ? `<br><span class="sh-badge sh-badge-err">Sin cupo</span>`
                            : `<br><span class="sh-badge sh-badge-ok">Disponible</span>`
                        }
                      </td>
                    </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      `;

      const selSaved = doc.getElementById("sh-select-saved");
      if (selSaved) {
        selSaved.addEventListener("change", () => {
          state.horarioSeleccionadoId = selSaved.value;
          renderSavedSchedule();
        });
      }

      const btnFav = doc.getElementById("sh-btn-set-fav");
      if (btnFav) {
        btnFav.addEventListener("click", async () => {
          state.horariosGuardados = state.horariosGuardados.map((h) => ({
            ...h,
            favorito: h.id === actual.id
          }));
          await guardarHorariosEnStorage(state.horariosGuardados);
          renderSavedSchedule();
        });
      }

      doc.getElementById("sh-btn-del-saved").addEventListener("click", async () => {
        state.horariosGuardados = state.horariosGuardados.filter((h) => h.id !== actual.id);
        if (state.horariosGuardados.length > 0 && !state.horariosGuardados.some((h) => h.favorito)) {
          state.horariosGuardados[0].favorito = true;
        }
        state.horarioSeleccionadoId = state.horariosGuardados[0]?.id || null;
        await guardarHorariosEnStorage(state.horariosGuardados);
        renderSavedSchedule();
      });

      doc.getElementById("sh-btn-check-disp").addEventListener("click", async (e) => {
        const btn = e.currentTarget;
        const statusEl = doc.getElementById("sh-disp-status");
        btn.disabled = true;
        btn.textContent = "Comprobando...";
        statusEl.innerHTML = `<div class="sh-alert sh-alert-info">Consultando oferta académica actualizada en SIIAU...</div>`;

        try {
          const catalogo = await consultarSIIAU({
            ciclop: actual.ciclo,
            cup: actual.centro,
            majrp: ""
          });

          const mapaNrc = new Map(catalogo.map((item) => [item.nrc, item]));
          let faltantes = 0;

          actual.materias = actual.materias.map((m) => {
            const vivo = mapaNrc.get(m.nrc);
            if (!vivo) {
              faltantes++;
              return { ...m, disponibles: 0, sinCupo: true };
            }
            const sinCupo = vivo.disponibles <= 0;
            if (sinCupo) faltantes++;
            return {
              ...vivo,
              sinCupo
            };
          });

          await guardarHorariosEnStorage(state.horariosGuardados);
          renderSavedSchedule();

          const nuevoStatus = doc.getElementById("sh-disp-status");
          if (nuevoStatus) {
            nuevoStatus.innerHTML =
              faltantes === 0
                ? `<div class="sh-alert sh-alert-info">¡Todas las materias tienen lugares disponibles!</div>`
                : `<div class="sh-alert sh-alert-err">Atención: ${faltantes} materia(s) ya no tienen cupo disponible (marcadas en rojo).</div>`;
          }
        } catch (err) {
          statusEl.innerHTML = `<div class="sh-alert sh-alert-err">Error al comprobar disponibilidad: ${err.message}</div>`;
        } finally {
          if (btn) {
            btn.disabled = false;
            btn.textContent = "Comprobar disponibilidad";
          }
        }
      });
    }

    function renderResults() {
      if (state.combinaciones.length === 0) {
        elResultsContainer.innerHTML = "";
        return;
      }

      const total = state.combinaciones.length;
      const totalPaginas = Math.ceil(total / state.porPagina);
      if (state.paginaActual > totalPaginas) state.paginaActual = totalPaginas;

      const inicio = (state.paginaActual - 1) * state.porPagina;
      const visibles = state.combinaciones.slice(inicio, inicio + state.porPagina);

      elResultsContainer.innerHTML = `
        <div class="sh-card">
          <div class="sh-toolbar">
            <div>
              <strong style="font-size:15px;color:#0f294a;">Horarios posibles encontrados: ${total}</strong>
              <span style="color:#64748b;margin-left:8px;">(Mostrando ${inicio + 1}–${Math.min(inicio + state.porPagina, total)})</span>
            </div>
            <div class="sh-pagination">
              <button type="button" class="sh-btn sh-btn-outline" id="sh-prev-pag" ${state.paginaActual <= 1 ? "disabled" : ""}>← Anterior</button>
              <span>Página <strong>${state.paginaActual}</strong> de ${totalPaginas}</span>
              <button type="button" class="sh-btn sh-btn-outline" id="sh-next-pag" ${state.paginaActual >= totalPaginas ? "disabled" : ""}>Siguiente →</button>
            </div>
          </div>

          ${visibles
            .map((combo, i) => {
              const numGlobal = inicio + i + 1;
              const nrcs = combo.map((m) => m.nrc).join(", ");
              return `
                <div class="sh-card" style="background:#f8fafc;margin-bottom:14px;">
                  <div class="sh-card-title">
                    <span>Opción #${numGlobal} — NRCs: <code>${nrcs}</code></span>
                    <button type="button" class="sh-btn sh-btn-success" data-save-idx="${inicio + i}">
                      Guardar este horario
                    </button>
                  </div>

                  ${(() => {
                    const mt = state.metricas?.[inicio + i] || metricasCombo(combo);
                    return `<div class="sh-metrics">
                      <span class="sh-badge sh-badge-ok">Entra ${minAHora(mt.primera)}</span>
                      <span class="sh-badge sh-badge-ok">Sale ${minAHora(mt.ultima)}</span>
                      <span class="sh-badge sh-badge-warn">Horas muertas: ${minADur(mt.muertas)}</span>
                      <span class="sh-badge sh-badge-ok">${mt.diasConClase} día(s) de clase${mt.libres.length ? " • libre: " + mt.libres.join(", ") : ""}</span>
                    </div>`;
                  })()}

                  ${construirTablaSemanalHTML(combo)}

                  <table class="sh-table" style="background:#fff;">
                    <thead>
                      <tr>
                        <th>NRC</th>
                        <th>Clave</th>
                        <th>Materia</th>
                        <th>Sec</th>
                        <th>Profesor</th>
                        <th>Horario / Aula</th>
                        <th>Disp</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${combo
                        .map(
                          (m) => `
                        <tr data-sh-clave="${m.clave}">
                          <td><strong>${m.nrc}</strong></td>
                          <td>${m.clave}</td>
                          <td>${m.materia}</td>
                          <td>${m.seccion}</td>
                          <td>${m.profesor || "<em>Sin asignar</em>"}</td>
                          <td>${formatearSesionesTexto(m.sesiones)}</td>
                          <td>${m.disponibles}/${m.cupo}</td>
                        </tr>`
                        )
                        .join("")}
                    </tbody>
                  </table>
                </div>`;
            })
            .join("")}
        </div>
      `;

      doc.getElementById("sh-prev-pag")?.addEventListener("click", () => {
        if (state.paginaActual > 1) {
          state.paginaActual--;
          renderResults();
        }
      });

      doc.getElementById("sh-next-pag")?.addEventListener("click", () => {
        if (state.paginaActual < totalPaginas) {
          state.paginaActual++;
          renderResults();
        }
      });

      elResultsContainer.querySelectorAll("button[data-save-idx]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const idx = Number(btn.getAttribute("data-save-idx"));
          const combo = state.combinaciones[idx];
          const nombre = prompt(
            "Nombre para guardar este horario:",
            `Horario Opción ${state.horariosGuardados.length + 1}`
          );
          if (nombre === null) return;

          const esPrimero = state.horariosGuardados.length === 0;
          const nuevo = {
            id: "hor_" + Date.now(),
            nombre: nombre.trim() || `Horario ${state.horariosGuardados.length + 1}`,
            ciclo: state.ultimoCiclo,
            centro: state.ultimoCentro,
            favorito: esPrimero,
            materias: combo.map((m) => ({ ...m, sinCupo: m.disponibles <= 0 }))
          };

          state.horariosGuardados.push(nuevo);
          state.horarioSeleccionadoId = nuevo.id;
          await guardarHorariosEnStorage(state.horariosGuardados);
          renderSavedSchedule();
          elSavedContainer.scrollIntoView({ behavior: "smooth" });
        });
      });
    }

    function agregarClavesDesdeInput() {
      const raw = elInputClave.value.toUpperCase();
      const tokens = raw
        .split(/[\s,;]+/)
        .map((t) => t.trim())
        .filter(Boolean);

      for (const t of tokens) {
        if (!state.materiasSeleccionadas.has(t)) {
          const enLista = state.cursosElegibles.find((c) => c.clave === t);
          state.materiasSeleccionadas.set(t, {
            clave: t,
            materia: enLista ? enLista.materia : "",
            creditos: enLista ? enLista.creditos : 0
          });
        }
      }
      elInputClave.value = "";
      actualizarContadorYChips();
      renderEligibleList();
    }

    doc.getElementById("sh-btn-add-materia").addEventListener("click", agregarClavesDesdeInput);
    elInputClave.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        agregarClavesDesdeInput();
      }
    });

    doc.getElementById("sh-btn-toggle-manual").addEventListener("click", () => {
      const card = doc.getElementById("sh-manual-card");
      card.style.display = card.style.display === "none" ? "block" : "none";
    });

    doc.getElementById("sh-btn-generar").addEventListener("click", async (e) => {
      if (elInputClave.value.trim()) agregarClavesDesdeInput();

      const clavesElegidas = [...state.materiasSeleccionadas.keys()];
      if (clavesElegidas.length === 0) {
        elGenStatus.innerHTML = `<div class="sh-alert sh-alert-warn">Selecciona al menos una materia de la lista elegible o añade una clave antes de generar.</div>`;
        return;
      }

      const ciclop = doc.getElementById("sh-ciclo").value;
      const cup = doc.getElementById("sh-centro").value;
      const majrp = doc.getElementById("sh-carrera").value.trim().toUpperCase();
      const reqCupo = doc.getElementById("sh-chk-cupo").checked;
      const reqAula = doc.getElementById("sh-chk-aula").checked;
      const reqProf = doc.getElementById("sh-chk-prof").checked;
      const prioridades = {
        salir: doc.getElementById("sh-pri-salir").checked,
        tarde: doc.getElementById("sh-pri-tarde").checked,
        muertas: doc.getElementById("sh-pri-muertas").checked,
        libres: doc.getElementById("sh-pri-libres").checked
      };
      const hayPrioridad = Object.values(prioridades).some(Boolean);
      const limiteCombos = hayPrioridad ? 20000 : 400;

      state.ultimoCiclo = ciclop;
      state.ultimoCentro = cup;

      const btn = e.currentTarget;
      btn.disabled = true;
      btn.textContent = "Consultando SIIAU...";
      elGenStatus.innerHTML = `<div class="sh-alert sh-alert-info">Descargando oferta académica de SIIAU para ${clavesElegidas.length} materia(s)...</div>`;
      elResultsContainer.innerHTML = "";

      try {
        let oferta = await consultarSIIAU({ ciclop, cup, majrp });

        const clavesEncontradas = new Set(oferta.map((m) => m.clave));
        const faltantes = clavesElegidas.filter((c) => !clavesEncontradas.has(c));
        if (majrp && faltantes.length > 0) {
          const ofertaGeneral = await consultarSIIAU({ ciclop, cup, majrp: "" });
          const extras = ofertaGeneral.filter((m) => faltantes.includes(m.clave));
          oferta = oferta.concat(extras);
        }

        const listasPorMateria = [];
        for (const clave of clavesElegidas) {
          const secciones = oferta.filter((m) => {
            if (m.clave !== clave) return false;
            if (reqCupo && m.disponibles <= 0) return false;
            if (reqProf && !m.profesor) return false;
            if (reqAula) {
              const tieneAula =
                m.sesiones.length > 0 && m.sesiones.every((s) => s.aula && s.aula.trim() !== "");
              if (!tieneAula) return false;
            }
            return true;
          });

          if (secciones.length === 0) {
            const infoMat = state.materiasSeleccionadas.get(clave);
            const nombreTxt = infoMat?.materia ? ` (${infoMat.materia})` : "";
            elGenStatus.innerHTML = `<div class="sh-alert sh-alert-err">No se encontraron secciones ofertadas disponibles para <strong>${clave}${nombreTxt}</strong> en el ciclo <strong>${ciclop}</strong> con los filtros activos.</div>`;
            return;
          }
          listasPorMateria.push(secciones);
        }

        const combos = generarCombinaciones(listasPorMateria, limiteCombos);
        if (combos.length === 0) {
          elGenStatus.innerHTML = `<div class="sh-alert sh-alert-err">Todas las combinaciones posibles de estas materias tienen empalmes de horario.</div>`;
          return;
        }

        const ordenados = ordenarPorPrioridades(combos, prioridades);
        state.combinaciones = ordenados.map((x) => x.combo);
        state.metricas = ordenados.map((x) => x.metricas);
        state.paginaActual = 1;
        const nombresPri = [
          prioridades.salir && "salir antes",
          prioridades.tarde && "entrar tarde",
          prioridades.muertas && "menos horas muertas",
          prioridades.libres && "más días libres"
        ].filter(Boolean);
        elGenStatus.innerHTML = `<div class="sh-alert sh-alert-info">¡Listo! Se generaron <strong>${combos.length}</strong> combinaciones sin empalmes${combos.length === limiteCombos ? " (límite máximo alcanzado)" : ""}.${
          nombresPri.length ? ` Ordenadas por: <strong>${nombresPri.join(" + ")}</strong>.` : ""
        }</div>`;
        renderResults();
      } catch (err) {
        elGenStatus.innerHTML = `<div class="sh-alert sh-alert-err">Error al consultar SIIAU: ${err.message}</div>`;
      } finally {
        btn.disabled = false;
        btn.textContent = "Generar horarios posibles";
      }
    });

    doc.getElementById("sh-btn-guardar-manual").addEventListener("click", async (e) => {
      const ciclop = doc.getElementById("sh-man-ciclo").value;
      const cup = doc.getElementById("sh-man-centro").value;
      const nombre = doc.getElementById("sh-man-nombre").value.trim();
      const rawNrcs = doc.getElementById("sh-man-nrcs").value;
      const statusEl = doc.getElementById("sh-man-status");

      const nrcs = [...new Set(rawNrcs.split(/[\s,;]+/).map((n) => n.trim()).filter(Boolean))];
      if (nrcs.length === 0) {
        statusEl.innerHTML = `<div class="sh-alert sh-alert-warn">Ingresa al menos un NRC válido.</div>`;
        return;
      }

      const btn = e.currentTarget;
      btn.disabled = true;
      btn.textContent = "Buscando NRCs...";
      statusEl.innerHTML = `<div class="sh-alert sh-alert-info">Consultando oferta del centro en SIIAU (sin filtro de carrera)...</div>`;

      try {
        const catalogo = await consultarSIIAU({ ciclop, cup, majrp: "" });
        const mapa = new Map(catalogo.map((m) => [m.nrc, m]));

        const encontradas = [];
        const noEncontradas = [];

        for (const nrc of nrcs) {
          const mat = mapa.get(nrc);
          if (mat) {
            encontradas.push({ ...mat, sinCupo: mat.disponibles <= 0 });
          } else {
            noEncontradas.push(nrc);
          }
        }

        if (encontradas.length === 0) {
          statusEl.innerHTML = `<div class="sh-alert sh-alert-err">Ninguno de los NRCs ingresados se encontró en ${cup} para el ciclo ${ciclop}.</div>`;
          return;
        }

        const esPrimero = state.horariosGuardados.length === 0;
        const nuevo = {
          id: "hor_" + Date.now(),
          nombre: nombre || `Manual (${encontradas.length} materias)`,
          ciclo: ciclop,
          centro: cup,
          favorito: esPrimero,
          materias: encontradas
        };

        state.horariosGuardados.push(nuevo);
        state.horarioSeleccionadoId = nuevo.id;
        await guardarHorariosEnStorage(state.horariosGuardados);
        renderSavedSchedule();

        statusEl.innerHTML =
          noEncontradas.length > 0
            ? `<div class="sh-alert sh-alert-warn">Horario guardado con ${encontradas.length} materias. No se encontraron los NRCs: ${noEncontradas.join(", ")}.</div>`
            : `<div class="sh-alert sh-alert-info">Horario guardado correctamente.</div>`;
      } catch (err) {
        statusEl.innerHTML = `<div class="sh-alert sh-alert-err">Error al buscar NRCs: ${err.message}</div>`;
      } finally {
        btn.disabled = false;
        btn.textContent = "Buscar y guardar horario";
      }
    });

    actualizarContadorYChips();
    renderSavedSchedule();
  }

  // =========================================================================
  // ENLACES A PROGRAMAS DE ESTUDIO (PDF)
  // Si una clave de materia (ej. I5919) existe en programas_udeg.json, al hacerle
  // click se abre su PDF en una pestaña nueva. Funciona en cualquier frame de
  // contenido: tablas clásicas, enlaces ya existentes (Kárdex, Proyección…) y
  // los componentes de la extensión (horario actual, boleta, creador de horarios).
  // =========================================================================
  const REGEX_CLAVE = /\b[A-Za-z]{1,3}\d{3,5}\b/g;
  const REGEX_CLAVE_EXACTA = /^[A-Za-z]{1,3}\d{3,5}$/;
  const OMITIR_EN = "script,style,noscript,textarea,input,select,option,button,title,head,code,pre,svg,a,.siiau-pdf-code";

  function cargarProgramas() {
    return new Promise((resolve) => {
      try {
        chrome.runtime.sendMessage({ type: "GET_PROGRAMAS_UDEG" }, (resp) => {
          if (chrome.runtime.lastError || !resp?.ok) return resolve(new Map());
          resolve(new Map(Object.entries(resp.mapa || {})));
        });
      } catch (e) {
        resolve(new Map());
      }
    });
  }

  function enlazarProgramas(raiz, mapa) {
    // A) Enlaces que ya existen y cuyo texto es solo la clave
    raiz.querySelectorAll("a[href]:not([data-siiau-pdf])").forEach((a) => {
      const txt = (a.textContent || "").replace(/\s+/g, " ").trim();
      if (!REGEX_CLAVE_EXACTA.test(txt)) return;
      const url = mapa.get(txt.toUpperCase());
      if (!url) return;
      a.dataset.siiauPdf = url;
      a.title = "Abrir programa de estudios (PDF)";
    });

    // B) Claves en texto plano: se envuelven en un enlace
    const caminante = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => {
        if (!n.nodeValue || n.nodeValue.length < 4) return NodeFilter.FILTER_REJECT;
        REGEX_CLAVE.lastIndex = 0;
        if (!REGEX_CLAVE.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
        const padre = n.parentElement;
        if (!padre || padre.closest(OMITIR_EN)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodos = [];
    while (caminante.nextNode()) nodos.push(caminante.currentNode);

    nodos.forEach((nodo) => {
      const texto = nodo.nodeValue;
      const frag = document.createDocumentFragment();
      let ultimo = 0;
      let hubo = false;
      REGEX_CLAVE.lastIndex = 0;
      let m;
      while ((m = REGEX_CLAVE.exec(texto))) {
        const url = mapa.get(m[0].toUpperCase());
        if (!url) continue;
        hubo = true;
        if (m.index > ultimo) frag.appendChild(document.createTextNode(texto.slice(ultimo, m.index)));
        const a = document.createElement("a");
        a.className = "siiau-pdf-code";
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.dataset.siiauPdf = url;
        a.title = "Abrir programa de estudios (PDF)";
        a.textContent = m[0];
        frag.appendChild(a);
        ultimo = m.index + m[0].length;
      }
      if (!hubo) return;
      if (ultimo < texto.length) frag.appendChild(document.createTextNode(texto.slice(ultimo)));
      nodo.parentNode.replaceChild(frag, nodo);
    });
  }

  // Etiqueta cada celda con el título de su columna: en móvil las tablas se apilan como tarjetas (CSS)
  function etiquetarTablasApilables(raiz) {
    raiz.querySelectorAll("table.sh-table, table.sh-eligible-table").forEach((t) => {
      const heads = [...t.querySelectorAll("thead th")].map((th) => limpiarTxt(th.textContent));
      if (!heads.length) return;
      t.querySelectorAll("tbody tr").forEach((tr) => {
        [...tr.children].forEach((td, i) => {
          if (td.tagName !== "TD" || td.hasAttribute("data-label") || td.colSpan > 1) return;
          if (heads[i]) td.setAttribute("data-label", heads[i]);
        });
      });
    });
  }

  function inicializarTablasApilables() {
    if (!document.body) return;
    let t = null;
    const obs = new MutationObserver(() => {
      clearTimeout(t);
      t = setTimeout(() => {
        obs.disconnect();
        try {
          etiquetarTablasApilables(document.body);
        } catch (e) {}
        obs.observe(document.body, { childList: true, subtree: true });
      }, 150);
    });
    etiquetarTablasApilables(document.body);
    obs.observe(document.body, { childList: true, subtree: true });
  }

  async function inicializarEnlacesProgramas() {
    const mapa = await cargarProgramas();
    if (!mapa.size || !document.body) return;

    // Un solo manejador: gana a los enlaces originales (javascript:muestraCurso…, detmate…)
    document.addEventListener(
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

    const procesar = () => {
      observador.disconnect();
      try {
        enlazarProgramas(document.body, mapa);
      } catch (err) {
        console.warn("[SIIAU+] enlaces a programas:", err);
      }
      observador.observe(document.body, { childList: true, subtree: true });
    };

    let temporizador = null;
    const observador = new MutationObserver(() => {
      clearTimeout(temporizador);
      temporizador = setTimeout(procesar, 250); // el contenido se pinta de forma asíncrona
    });
    procesar();
  }

  // Utilidades compartidas con extras.js (mismo mundo aislado de la extensión)
  window.__SIIAU = {
    limpiarTxt, normalizar, escapeHTML, store, buscarVentana, fetchSIIAU, urlSIIAU, leerDoc,
    detectarPidm, resolverContexto, obtenerPerfil, obtenerHorariosGuardados, cicloVigente,
    cicloParaPlanear, todosLosCiclos, consultarSIIAU, parsearOfertaHTML, formatearRangoHora,
    centroDesdeTexto, irAInicio, esCompacto, alternarMenuMovil, cargarProgramas, enlazarProgramas,
    extraerOpcionesMulticarrera,
    CENTROS, CICLOS, ICONOS, DIAS_MAP, SEL_MENU
  };

  // =========================================================================
  // ARRANQUE EN CADA FRAME DE SIIAU
  // =========================================================================
  (async () => {
    instalarLayoutAdaptable();
    if (inicializarEncabezadoYFrameset()) return;
    if (await autoSeleccionarCarreraSiPide()) return;
    inicializarMenuLateral();
    inicializarPantallaInicio();
    // Las claves de materia solo aparecen en los frames de contenido (no en el menú)
    const raizHtml = document.documentElement.classList;
    if (!raizHtml.contains("siiau-menu") && !raizHtml.contains("siiau-top")) {
      inicializarEnlacesProgramas();
      aprenderCarreraDePagina();
      inicializarTablasApilables();
    }
  })();
})();
