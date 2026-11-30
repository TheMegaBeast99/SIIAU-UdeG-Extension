// Programas de estudio (PDF): se lee programas_udeg.json de la extensión
// ([{ "Codigo": "I5919", "PDF": "https://..." }, ...]) y se entrega como mapa { CLAVE: url }.
let programasCache = null;

async function cargarProgramas() {
  if (programasCache) return programasCache;
  const res = await fetch(chrome.runtime.getURL("programas_udeg.json"));
  const texto = (await res.text()).replace(/^\uFEFF/, "");
  const datos = JSON.parse(texto);
  const mapa = {};
  (Array.isArray(datos) ? datos : []).forEach((item) => {
    const codigo = String(item?.Codigo ?? "").trim().toUpperCase();
    const pdf = String(item?.PDF ?? "").trim();
    if (codigo && /^https?:\/\//i.test(pdf)) mapa[codigo] = pdf;
  });
  programasCache = mapa;
  return mapa;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "GET_PROGRAMAS_UDEG") {
    cargarProgramas()
      .then((mapa) => sendResponse({ ok: true, mapa }))
      .catch((err) => sendResponse({ ok: false, error: err.message }));
    return true;
  }

  if (message.type === "FETCH_SIIAU_OFERTA") {
    const formData = new URLSearchParams(message.params);

    fetch("http://consulta.siiau.udg.mx/wco/sspseca.consulta_oferta", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: formData.toString()
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buffer = await res.arrayBuffer();
        const html = new TextDecoder("iso-8859-1").decode(buffer);
        sendResponse({ ok: true, html });
      })
      .catch((err) => {
        sendResponse({ ok: false, error: err.message });
      });

    return true; // Mantiene el canal abierto para respuesta asíncrona
  }
});
