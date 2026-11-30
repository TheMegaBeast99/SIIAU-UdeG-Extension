// Se ejecuta en document_start en todos los frames de SIIAU: marca el tipo de
// página para que el tema aplique sin parpadeos (el resto lo hace content.js).
(() => {
  const url = window.location.href.toLowerCase();
  const raiz = document.documentElement;
  if (!raiz) return;

  if (url.includes("gupprincipal.encabezado")) raiz.classList.add("siiau-top");
  else if (url.includes("gupmenug.")) raiz.classList.add("siiau-menu");
  else if (url.includes("gupprincipal.contenido")) raiz.classList.add("siiau-home");
  else raiz.classList.add("siiau-legacy");

  // Páginas que la extensión rediseña por completo: se oculta el <body> hasta que el diseño nuevo esté listo,
  // para que no se vea un instante el diseño anterior. extras.js lo revela (y hay un seguro de 3 s).
  if (/sfpregw\.|sfpream\.|sgpregi\.agenda|slplive|sgpctag|sgpofer\.secciones|sgpcata\.catalogo|consultanss/.test(url) &&
      !raiz.classList.contains("siiau-top") && !raiz.classList.contains("siiau-menu")) {
    raiz.classList.add("sh-ocultar");
    setTimeout(() => raiz.classList.remove("sh-ocultar"), 3000);
  }

  // Vista adaptable: sin esta etiqueta los móviles dibujan la página como si fuera de escritorio
  try {
    if (!document.querySelector('meta[name="viewport"]')) {
      const meta = document.createElement("meta");
      meta.name = "viewport";
      meta.content = "width=device-width, initial-scale=1";
      (document.head || raiz).appendChild(meta);
    }
  } catch (e) {}

  // Modo compacto (ancho de la ventana principal <= 820px) para la barra superior y el menú
  const ANCHO_COMPACTO = 820;
  const marcarCompacto = () => {
    let ancho;
    try {
      ancho = window.top.innerWidth;
    } catch (e) {
      ancho = window.innerWidth;
    }
    const compacto = ancho > 0 && ancho <= ANCHO_COMPACTO;
    raiz.classList.toggle("siiau-compact-top", compacto && raiz.classList.contains("siiau-top"));
    raiz.classList.toggle("siiau-compact-menu", compacto && raiz.classList.contains("siiau-menu"));
  };
  marcarCompacto();
  window.addEventListener("resize", marcarCompacto);
})();
