(() => {
  // Si regalos.js tiene un error (ej. falta una coma), avisar en vez de dejar la página vacía
  if (!window.CONFIG || !Array.isArray(window.REGALOS)) {
    const caja = document.getElementById("calendario");
    if (caja) {
      caja.style.display = "block";
      caja.innerHTML = '<div style="background:#fff;color:#a11;padding:18px;border-radius:12px;font-weight:600;line-height:1.5">' +
        "⚠️ Hay un error en <b>regalos.js</b> y no se pueden mostrar las puertas.<br>" +
        "Revisa lo último que cambiaste: casi siempre es una <b>coma que falta</b> al final de una línea, " +
        "o unas comillas <b>\"</b> sin cerrar.</div>";
    }
    return;
  }
  const CONFIG = window.CONFIG;
  const PERSONAJES = window.PERSONAJES || {};
  const REGALOS = [...window.REGALOS].sort((a, b) => a.dia - b.dia);
  const CLAVE = "adviento-" + CONFIG.anio;
  const CLAVE_PRUEBA = CLAVE + "-prueba";
  const PRUEBA = !!CONFIG.modoPrueba;
  const params = new URLSearchParams(location.search);
  const FUENTE_EMOJI = `"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  const CUERPO = `Quicksand, system-ui, sans-serif`;

  /* ---------- Guardado (en el navegador) ---------- */
  function leer(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
  function escribir(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  function borrar(k) { try { localStorage.removeItem(k); } catch {} }

  // estado[dia] = { abierto: ISO, descargas: [ISO...], respuesta: "" }
  let estado = leer(CLAVE) || {};
  const guardar = () => escribir(CLAVE, estado);
  const info = (dia) => (estado[dia] ||= {});

  // Ajustes del modo prueba: { fecha: "AAAA-MM-DD" | null, sinGuardar: bool }
  let prueba = (PRUEBA && leer(CLAVE_PRUEBA)) || {};
  const guardarPrueba = () => escribir(CLAVE_PRUEBA, prueba);
  if (PRUEBA && params.get("fecha")) { prueba.fecha = params.get("fecha"); guardarPrueba(); }
  if (PRUEBA && params.has("reset")) { estado = {}; borrar(CLAVE); }

  /* ---------- Fechas ---------- */
  function hoy() {
    const f = PRUEBA && prueba.fecha;
    if (f && /^\d{4}-\d{2}-\d{2}$/.test(f)) {
      const [y, m, d] = f.split("-").map(Number);
      return new Date(y, m - 1, d, 12);
    }
    return new Date();
  }
  const fechaDelDia = (dia) => new Date(CONFIG.anio, 11, dia); // 11 = diciembre
  const disponible = (dia) => hoy() >= fechaDelDia(dia);
  const esHoy = (dia) => {
    const h = hoy();
    return h.getFullYear() === CONFIG.anio && h.getMonth() === 11 && h.getDate() === dia;
  };
  const fmtFecha = (d) => new Date(d).toLocaleString("es-ES", {
    day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
  const fmtCorta = (d) => d.toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  /* ---------- Utilidades DOM ---------- */
  function el(tag, clase, texto) {
    const n = document.createElement(tag);
    if (clase) n.className = clase;
    if (texto != null) n.textContent = texto;
    return n;
  }
  let avisoTimer;
  function aviso(msg) {
    const a = document.getElementById("aviso");
    a.textContent = msg;
    a.classList.add("visible");
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => a.classList.remove("visible"), 2800);
  }

  /* ---------- Personajes y temas ---------- */
  const TEMA_BASE = {
    nombre: "", emoji: "🎁", frase: "",
    c1: "#c0392b", c2: "#0e2a20", acento: "#e8b64c",
    papel: "#fff6e5", tinta: "#3a2a1e", titulo: "#8e1f17",
    fuente: "Pacifico", particulas: ["❄️", "✨"],
  };
  const personaje = (r) => ({ ...TEMA_BASE, ...(PERSONAJES[r.personaje] || {}) });

  function aplicarTema(nodo, p) {
    const s = nodo.style;
    s.setProperty("--c1", p.c1);
    s.setProperty("--c2", p.c2);
    s.setProperty("--acento", p.acento);
    s.setProperty("--papel", p.papel);
    s.setProperty("--tinta", p.tinta);
    s.setProperty("--titulo", p.titulo);
    s.setProperty("--fuente", `"${p.fuente}", cursive`);
  }

  // <img> que se borra sola si la foto no existe (queda el emoji de respaldo)
  function imagenPersonaje(p, clase) {
    if (!p.imagen) return null;
    const img = el("img", clase);
    img.src = p.imagen;
    img.alt = "";
    img.onerror = () => img.remove();
    return img;
  }

  function cargarImagen(src) {
    return new Promise((res) => {
      if (!src) return res(null);
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => res(null);
      i.src = src;
    });
  }

  /* ---------- Orden "desordenado" pero fijo de las puertas ---------- */
  function ordenPuertas(lista) {
    const arr = [...lista];
    let s = CONFIG.anio * 7919;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* ---------- Calendario ---------- */
  function pintarCalendario() {
    const cont = document.getElementById("calendario");
    cont.innerHTML = "";
    for (const r of ordenPuertas(REGALOS)) {
      const p = personaje(r);
      const abierta = !!estado[r.dia]?.abierto;
      const libre = disponible(r.dia);
      const b = el("button", "puerta");
      aplicarTema(b, p);
      b.classList.add(abierta ? "abierta" : libre ? "disponible" : "bloqueada");
      if (esHoy(r.dia)) b.classList.add("hoy");
      b.setAttribute("aria-label", `Día ${r.dia}, ${p.nombre}` + (abierta ? ` (abierto: ${r.titulo})` : libre ? "" : " (bloqueado)"));

      const interior = el("span", "interior");
      interior.append(el("span", "i-emoji", r.emoji || "🎁"), el("small", null, "Día " + r.dia));

      const hoja = el("span", "hoja");
      hoja.append(el("span", "p-deco", p.particulas[0] || ""));
      hoja.append(el("span", "p-emoji", p.emoji));
      const foto = imagenPersonaje(p, "p-img");
      if (foto) hoja.append(foto);
      hoja.append(el("span", "num", r.dia));
      if (!libre) hoja.append(el("span", "candado", "🔒"));
      b.append(interior, hoja);

      b.addEventListener("click", () => clicPuerta(r, b));
      cont.append(b);
    }
    pintarEstado();
  }

  function clicPuerta(r, boton) {
    if (!disponible(r.dia)) {
      boton.classList.remove("sacudir");
      void boton.offsetWidth;
      boton.classList.add("sacudir");
      const faltan = Math.ceil((fechaDelDia(r.dia) - hoy()) / 86400000);
      aviso(`Aún no 🙈 Se abre el ${r.dia} de diciembre (faltan ${faltan} día${faltan === 1 ? "" : "s"})`);
      return;
    }
    if (estado[r.dia]?.abierto) return abrirModal(r);
    // Primera vez que lo abre: el personaje habla (se inicia ya, dentro del toque, para que el celular lo permita)
    if (vozActiva) hablar(r);
    if (!(PRUEBA && prueba.sinGuardar)) {
      info(r.dia).abierto = new Date().toISOString();
      guardar();
    }
    boton.classList.add("abriendo");
    setTimeout(() => { pintarCalendario(); abrirModal(r); }, 650);
  }

  function pintarEstado() {
    const abiertos = REGALOS.filter((r) => estado[r.dia]?.abierto).length;
    const pendientes = REGALOS.filter((r) => disponible(r.dia) && !estado[r.dia]?.abierto).length;
    const h = hoy();
    let txt;
    if (h < fechaDelDia(1)) {
      const faltan = Math.ceil((fechaDelDia(1) - h) / 86400000);
      txt = `Faltan ${faltan} día${faltan === 1 ? "" : "s"} para la primera puerta ✨`;
    } else if (pendientes > 0) {
      txt = `Tienes ${pendientes} regalo${pendientes === 1 ? "" : "s"} por abrir 🎁`;
    } else if (abiertos === REGALOS.length) {
      txt = "¡Abriste todos! Feliz Navidad ❤️";
    } else {
      txt = "Ya abriste el de hoy. Vuelve mañana 💫";
    }
    document.getElementById("estado").textContent = txt;

    // "Hoy te visita…"
    const visita = document.getElementById("visita");
    visita.innerHTML = "";
    const rHoy = REGALOS.find((r) => esHoy(r.dia));
    if (rHoy) {
      const p = personaje(rHoy);
      aplicarTema(visita, p);
      const av = el("span", "v-avatar", p.emoji);
      const foto = imagenPersonaje(p);
      if (foto) av.append(foto);
      visita.append(av, el("span", null, `Hoy te visita `), el("strong", null, p.nombre));
      visita.hidden = false;
    } else {
      visita.hidden = true;
    }

    pintarLista(abiertos);

    let pie = `${abiertos} de ${REGALOS.length} abiertos`;
    if (PRUEBA && prueba.fecha) pie += ` · 🧪 simulando ${fmtCorta(hoy())}`;
    if (PRUEBA && prueba.sinGuardar) pie += " · vista previa (no guarda)";
    document.getElementById("pie").textContent = pie;
  }

  /* ---------- Lista "Tus regalos" (progreso) ---------- */
  function pintarLista(abiertos) {
    const sec = document.getElementById("mis-regalos");
    const ul = document.getElementById("lista-regalos");
    ul.innerHTML = "";
    sec.hidden = abiertos === 0;
    document.getElementById("contador").textContent = `${abiertos}/${REGALOS.length}`;
    document.getElementById("barra").style.width = (abiertos / REGALOS.length) * 100 + "%";
    for (const r of REGALOS) {
      const d = estado[r.dia];
      if (!d?.abierto) continue;
      const p = personaje(r);
      const li = el("li");
      const b = el("button", "item-regalo");
      aplicarTema(b, p);
      const av = el("span", "item-avatar", p.emoji);
      const foto = imagenPersonaje(p);
      if (foto) av.append(foto);
      const txt = el("span", "item-texto");
      txt.append(el("strong", null, r.titulo), el("small", null, `Día ${r.dia} · ${p.nombre}`));
      const descargas = d.descargas?.length;
      const est = el("span", "item-estado" + (descargas ? " ok" : ""), descargas ? "✓ Descargado" : "⬇️ Pendiente");
      b.append(av, txt, est);
      b.addEventListener("click", () => abrirModal(r));
      li.append(b);
      ul.append(li);
    }
  }

  /* ---------- Modal del regalo ---------- */
  const modal = document.getElementById("modal");
  modal.addEventListener("click", (e) => { if (e.target.closest("[data-cerrar]")) cerrarModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) cerrarModal(); });
  function cerrarModal() { modal.hidden = true; callar(); }

  // Pequeño adorno en la esquina de la ventana según el marco
  const SELLOS = {
    elegante: (p) => p.particulas[0] || "✦",
    sombras: (p) => p.particulas[0] || "💋",
    burbujas: "🫧",
    veloz: "💎",
    tecno: "⚙️",
    terror: "● REC",
    bosque: "🍂",
    comic: "¡WOW!",
    flores: "🌹",
    talisman: "仙",
    pirata: "🧭",
  };

  /* ---------- Voz: suena la grabación del personaje (solo audios) ---------- */
  const CLAVE_VOZ = CLAVE + "-voz";
  let vozActiva = leer(CLAVE_VOZ) !== false;
  let vozHablando = false;
  let audioActual = null;

  const archivoAudio = (r) => r.audio || personaje(r).audio || null;
  const puedeHablar = (r) => !!archivoAudio(r);

  function marcarHablando(on) {
    vozHablando = on;
    document.querySelector("#modal .t-avatar")?.classList.toggle("hablando", on);
    const b = document.getElementById("btn-voz");
    if (b) b.textContent = on ? "⏹️ Detener" : `🔊 ${b.dataset.etiqueta}`;
    if (!on) actualizarEscena(-1);
  }

  function callar() {
    cancelAnimationFrame(sincroEscena);
    if (audioActual) { audioActual.pause(); audioActual = null; }
    marcarHablando(false);
  }

  // Conversaciones: ilumina al personaje que habla y su línea de texto
  let sincroEscena = 0;
  let conversacionActual = null;
  function lineaEn(conv, t) {
    let k = -1;
    conv.forEach((l, i) => { if (t >= l.desde) k = i; });
    return k;
  }
  function actualizarEscena(k) {
    const escena = document.querySelector("#modal .t-escena");
    if (!escena) return;
    const conv = conversacionActual || [];
    const quien = k >= 0 ? conv[k]?.personaje : null;
    escena.classList.toggle("en-vivo", k >= 0);
    escena.querySelectorAll(".escena-p").forEach((n) => n.classList.toggle("activo", n.dataset.personaje === quien));
    escena.querySelectorAll(".escena-linea").forEach((n, i) => {
      const activa = i === k;
      if (activa && !n.classList.contains("activo")) n.scrollIntoView({ block: "nearest", behavior: "smooth" });
      n.classList.toggle("activo", activa);
      n.classList.toggle("dicha", k >= 0 && i < k);
    });
  }

  // Sin audio → el personaje no dice nada
  function hablar(r, desde = 0) {
    callar();
    const archivo = archivoAudio(r);
    if (!archivo) return;
    const a = new Audio(encodeURI(archivo));
    audioActual = a;
    conversacionActual = r.conversacion || null;
    marcarHablando(true);
    const fin = () => { if (audioActual === a) { audioActual = null; cancelAnimationFrame(sincroEscena); marcarHablando(false); } };
    a.onended = fin;
    a.onerror = () => { console.warn("No se pudo cargar el audio:", archivo); fin(); };
    if (desde) a.currentTime = desde;
    a.play().catch((e) => { console.warn("El navegador no dejó reproducir el audio:", e.name); fin(); });
    if (r.conversacion) {
      const paso = () => {
        if (audioActual !== a) return;
        actualizarEscena(lineaEn(r.conversacion, a.currentTime));
        sincroEscena = requestAnimationFrame(paso);
      };
      sincroEscena = requestAnimationFrame(paso);
    }
  }

  function pintarBotonVoz() {
    const b = document.getElementById("toggle-voz");
    b.textContent = vozActiva ? "🔊" : "🔇";
    b.title = vozActiva ? "Voz activada: los personajes hablan al abrir" : "Voz desactivada";
    b.setAttribute("aria-label", b.title);
  }
  document.getElementById("toggle-voz").addEventListener("click", () => {
    vozActiva = !vozActiva;
    escribir(CLAVE_VOZ, vozActiva);
    if (!vozActiva) callar();
    pintarBotonVoz();
    aviso(vozActiva ? "🔊 Los personajes hablarán al abrir su regalo" : "🔇 Voz desactivada");
  });

  function lluviaTema(p) {
    const cont = document.getElementById("modal-particulas");
    cont.innerHTML = "";
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lista = p.particulas.length ? p.particulas : ["✨"];
    for (let i = 0; i < 22; i++) {
      const s = el("span", "particula", lista[i % lista.length]);
      s.style.left = Math.random() * 100 + "%";
      s.style.fontSize = 14 + Math.random() * 22 + "px";
      s.style.animationDuration = 6 + Math.random() * 8 + "s";
      s.style.animationDelay = -Math.random() * 12 + "s";
      cont.append(s);
    }
  }

  /* ---------- Escena de conversación (varios personajes) ---------- */
  const elenco = (r) => [...new Set(r.conversacion.map((l) => l.personaje))].map((k) => [k, { ...TEMA_BASE, ...(PERSONAJES[k] || {}) }]);
  const nombreCorto = (p) => p.corto || p.nombre;
  function listaNombres(nombres) {
    return nombres.length > 1 ? nombres.slice(0, -1).join(", ") + " y " + nombres[nombres.length - 1] : nombres[0] || "";
  }

  function crearEscena(r) {
    const escena = el("div", "t-escena");
    const fotos = el("div", "escena-fotos");
    for (const [k, p] of elenco(r)) {
      const caja = el("div", "escena-p");
      caja.dataset.personaje = k;
      aplicarTema(caja, p);
      const av = el("div", "escena-avatar", p.emoji);
      const foto = imagenPersonaje(p);
      if (foto) av.append(foto);
      caja.append(av, el("span", "escena-nombre", nombreCorto(p)));
      fotos.append(caja);
    }
    escena.append(fotos);

    if (puedeHablar(r)) {
      const etiqueta = "Escuchar la conversación";
      const bVoz = el("button", "t-voz", vozHablando ? "⏹️ Detener" : `🔊 ${etiqueta}`);
      bVoz.id = "btn-voz";
      bVoz.dataset.etiqueta = etiqueta;
      bVoz.addEventListener("click", () => (vozHablando ? callar() : hablar(r)));
      escena.append(bVoz);
    }

    const texto = el("ol", "escena-texto");
    r.conversacion.forEach((l) => {
      const p = { ...TEMA_BASE, ...(PERSONAJES[l.personaje] || {}) };
      const li = el("li", "escena-linea");
      aplicarTema(li, p);
      const quien = el("strong", null, nombreCorto(p));
      if (l.nota) quien.append(el("em", null, ` (${l.nota})`));
      li.append(quien, el("span", null, l.texto));
      li.title = "Escuchar desde aquí";
      li.addEventListener("click", () => hablar(r, l.desde));
      texto.append(li);
    });
    escena.append(texto);
    return escena;
  }

  function abrirModal(r) {
    const datos = info(r.dia);
    const p = personaje(r);
    aplicarTema(modal, p);
    lluviaTema(p);

    const caja = document.getElementById("modal-contenido");
    caja.innerHTML = "";

    const t = el("div", "tarjeta " + (r.tipo === "ticket" ? "ticket" : "cupon"));
    if (p.marco) t.classList.add("marco-" + p.marco);
    if (p.fondo) t.style.setProperty("--fondo-img", `url("${p.fondo}")`);
    const sello = SELLOS[p.marco];
    if (sello) t.append(el("span", "t-sello", typeof sello === "function" ? sello(p) : sello));
    t.append(el("span", "t-etiqueta", (r.tipo === "ticket" ? "TICKET" : "CUPÓN") + " · DÍA " + r.dia));

    if (r.conversacion?.length) {
      t.append(crearEscena(r));
    } else if (p.nombre) {
      const pres = el("div", "t-personaje");
      const avatar = el("div", "t-avatar");
      avatar.append(el("span", null, p.emoji));
      const foto = imagenPersonaje(p);
      if (foto) avatar.append(foto);
      avatar.append(el("span", "t-avatar-regalo", r.emoji || "🎁"));
      if (vozHablando) avatar.classList.add("hablando");
      const textos = el("div");
      textos.append(el("strong", null, `${p.nombre} te trae:`));
      if (p.frase) textos.append(el("em", null, `“${p.frase}”`));
      if (puedeHablar(r)) {
        const etiqueta = `Escuchar a ${p.corto || p.nombre.split(" ")[0]}`;
        const bVoz = el("button", "t-voz", vozHablando ? "⏹️ Detener" : `🔊 ${etiqueta}`);
        bVoz.id = "btn-voz";
        bVoz.dataset.etiqueta = etiqueta;
        bVoz.addEventListener("click", () => (vozHablando ? callar() : hablar(r)));
        textos.append(bVoz);
      }
      pres.append(avatar, textos);
      t.append(pres);
    } else {
      t.append(el("div", "t-emoji", r.emoji || "🎁"));
    }

    t.append(el("h2", null, r.titulo), el("p", null, r.descripcion || ""));

    if (r.campo) {
      const c = el("div", "t-campo");
      const id = "campo-" + r.dia;
      const lab = el("label", null, r.campo);
      lab.htmlFor = id;
      const input = el("input");
      input.id = id;
      input.placeholder = "Escribe aquí…";
      input.value = datos.respuesta || "";
      input.addEventListener("input", () => { datos.respuesta = input.value; guardar(); });
      c.append(lab, input);
      t.append(c);
    }
    if (r.condiciones) t.append(el("p", "t-condiciones", r.condiciones));
    t.append(el("hr", "t-separador"));
    t.append(el("div", "t-pie", `Para: ${CONFIG.para} · De: ${CONFIG.de}\nNº ${codigo(r)}`));

    const acciones = el("div", "acciones");
    const bDesc = el("button", "boton", "⬇️ Descargar");
    bDesc.addEventListener("click", () => descargar(r, false));
    acciones.append(bDesc);
    if (navigator.canShare && navigator.canShare({ files: [new File([""], "x.png", { type: "image/png" })] })) {
      const bComp = el("button", "boton secundario", "📤 Enviar");
      bComp.addEventListener("click", () => descargar(r, true));
      acciones.append(bComp);
    }

    const nota = el("p", "descargado");
    nota.id = "nota-descarga";
    pintarNota(nota, datos);

    caja.append(t, acciones, nota);
    modal.hidden = false;
    if (r.conversacion && vozHablando && audioActual) actualizarEscena(lineaEn(r.conversacion, audioActual.currentTime));
    caja.parentElement.scrollTop = 0;
  }

  function pintarNota(nota, datos) {
    const d = datos.descargas || [];
    nota.textContent = d.length ? `Último descargado: ${fmtFecha(d[d.length - 1])}` : "";
  }

  const codigo = (r) => `ADV-${CONFIG.anio}-${String(r.dia).padStart(2, "0")}`;

  /* ---------- Generar la imagen del ticket ---------- */
  function lineas(ctx, texto, maxW) {
    const out = [];
    for (const parrafo of String(texto).split("\n")) {
      let linea = "";
      for (const palabra of parrafo.split(" ")) {
        const prueba = linea ? linea + " " + palabra : palabra;
        if (ctx.measureText(prueba).width > maxW && linea) { out.push(linea); linea = palabra; }
        else linea = prueba;
      }
      out.push(linea);
    }
    return out;
  }

  function redondeado(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function dibujarCubriendo(ctx, img, x, y, w, h) {
    const s = Math.max(w / img.width, h / img.height);
    const iw = img.width * s, ih = img.height * s;
    ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
  }

  /* ---------- Marcos temáticos del ticket ---------- */
  function formaTarjeta(ctx, marco, x, y, w, h) {
    if (marco === "tecno") { // esquinas cortadas
      const c = 56;
      ctx.beginPath();
      ctx.moveTo(x + c, y); ctx.lineTo(x + w - c, y); ctx.lineTo(x + w, y + c);
      ctx.lineTo(x + w, y + h - c); ctx.lineTo(x + w - c, y + h); ctx.lineTo(x + c, y + h);
      ctx.lineTo(x, y + h - c); ctx.lineTo(x, y + c); ctx.closePath();
    } else {
      redondeado(ctx, x, y, w, h, marco === "comic" ? 14 : marco === "talisman" ? 8 : 36);
    }
  }

  function emojiEn(ctx, e, px, py, tam, rot = 0, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(px, py); ctx.rotate(rot);
    ctx.font = `${tam}px ${FUENTE_EMOJI}`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(e, 0, 0);
    ctx.restore();
  }

  function estallido(ctx, cx, cy, rExt, rInt, puntas, color) {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < puntas * 2; i++) {
      const rr = i % 2 ? rInt : rExt, a = (Math.PI * i) / puntas;
      ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = "#111"; ctx.stroke();
    ctx.restore();
  }

  function aleatorio(semilla) {
    let s = semilla;
    return () => ((s = (s * 16807) % 2147483647) / 2147483647);
  }

  // Se dibuja DENTRO de la tarjeta, detrás del texto
  function marcoFondo(ctx, p, x, y, w, h) {
    const rnd = aleatorio(4242);
    ctx.save();
    switch (p.marco) {
      case "sombras": { // viñeta oscura + destellos
        const g = ctx.createRadialGradient(x + w / 2, y + h / 2, h * 0.2, x + w / 2, y + h / 2, h * 0.75);
        g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, p.c1 + "88");
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = p.acento;
        for (let i = 0; i < 60; i++) {
          ctx.globalAlpha = 0.2 + rnd() * 0.5;
          ctx.beginPath(); ctx.arc(x + rnd() * w, y + rnd() * h, 1 + rnd() * 2.5, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }
      case "burbujas": { // franjas de pasta de dientes + burbujas
        const bandas = [p.c1, "#ffffff", p.c2];
        bandas.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(x, y + 26 + i * 16, w, 16); });
        for (let i = 0; i < 26; i++) {
          const bx = x + rnd() * w, by = y + 120 + rnd() * (h - 160), br = 10 + rnd() * 38;
          ctx.globalAlpha = 0.18;
          ctx.fillStyle = p.c2; ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 0.5;
          ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(bx - br * 0.35, by - br * 0.35, br * 0.25, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }
      case "veloz": { // líneas de velocidad rojas en diagonal
        ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-0.35);
        for (let i = 0; i < 34; i++) {
          const ly = (rnd() - 0.5) * h * 1.3, lx = (rnd() - 0.5) * w * 1.4, lw = 120 + rnd() * 380;
          ctx.globalAlpha = 0.12 + rnd() * 0.3;
          ctx.fillStyle = i % 3 ? p.c1 : p.acento;
          ctx.fillRect(lx, ly, lw, 3 + rnd() * 7);
        }
        break;
      }
      case "tecno": { // rejilla + franja de peligro abajo
        ctx.strokeStyle = p.acento; ctx.globalAlpha = 0.07; ctx.lineWidth = 2;
        for (let gx = x; gx < x + w; gx += 44) { ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke(); }
        for (let gy = y; gy < y + h; gy += 44) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke(); }
        ctx.globalAlpha = 0.9;
        const fy = y + h - 34;
        ctx.save(); ctx.beginPath(); ctx.rect(x, fy, w, 34); ctx.clip();
        for (let sx = x - 40; sx < x + w + 40; sx += 40) {
          ctx.fillStyle = (sx / 40) % 2 ? p.c1 : p.acento;
          ctx.beginPath(); ctx.moveTo(sx, fy + 34); ctx.lineTo(sx + 20, fy); ctx.lineTo(sx + 40, fy); ctx.lineTo(sx + 20, fy + 34); ctx.fill();
        }
        ctx.restore();
        break;
      }
      case "terror": { // estática
        for (let i = 0; i < 2500; i++) {
          ctx.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.25)";
          ctx.fillRect(x + rnd() * w, y + rnd() * h, 2 + rnd() * 3, 2);
        }
        break;
      }
      case "comic": { // puntos de trama
        ctx.fillStyle = p.c1; ctx.globalAlpha = 0.13;
        for (let py = y; py < y + h; py += 26)
          for (let px = x + ((py / 26) % 2) * 13; px < x + w; px += 26) {
            ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
          }
        break;
      }
      case "talisman": { // franjas laterales de talismán
        for (const sx of [x, x + w - 40]) {
          ctx.fillStyle = p.c1; ctx.fillRect(sx, y, 40, h);
          ctx.fillStyle = p.acento; ctx.fillRect(sx + (sx === x ? 44 : -8), y, 4, h);
        }
        break;
      }
      case "pirata": { // pergamino quemado
        const g = ctx.createRadialGradient(x + w / 2, y + h / 2, h * 0.3, x + w / 2, y + h / 2, h * 0.72);
        g.addColorStop(0, "rgba(120,70,20,0)"); g.addColorStop(1, "rgba(90,45,10,.55)");
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
        for (let i = 0; i < 400; i++) {
          ctx.fillStyle = `rgba(110,70,30,${0.05 + rnd() * 0.12})`;
          ctx.beginPath(); ctx.arc(x + rnd() * w, y + rnd() * h, rnd() * 3, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }
      case "bosque": {
        const g = ctx.createLinearGradient(0, y, 0, y + h);
        g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(60,90,40,.18)");
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
        break;
      }
    }
    ctx.restore();
  }

  // Se dibuja ENCIMA de todo (bordes, sellos, adornos)
  function marcoFrente(ctx, p, x, y, w, h) {
    ctx.save();
    const sello = (cx, cy, contenido, fondo, fuente) => {
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, 52, 0, Math.PI * 2);
      ctx.fillStyle = fondo; ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = p.acento; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2);
      ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
      if (fuente) {
        ctx.save(); ctx.fillStyle = "#fff"; ctx.font = fuente; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(contenido, cx, cy + 4); ctx.restore();
      } else emojiEn(ctx, contenido, cx, cy + 3, 46);
    };
    switch (p.marco) {
      case "elegante": { // doble filete dorado + esquinas + sello de lacre
        ctx.strokeStyle = p.acento;
        ctx.lineWidth = 3; redondeado(ctx, x + 22, y + 40, w - 44, h - 62, 20); ctx.stroke();
        ctx.lineWidth = 1.5; redondeado(ctx, x + 34, y + 52, w - 68, h - 86, 14); ctx.stroke();
        for (const [cx, cy] of [[x + 34, y + 52], [x + w - 34, y + 52], [x + 34, y + h - 34], [x + w - 34, y + h - 34]]) {
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI / 4);
          ctx.fillStyle = p.acento; ctx.fillRect(-10, -10, 20, 20);
          ctx.restore();
        }
        sello(x + w - 100, y + 120, p.particulas[0] || "✦", p.c1);
        break;
      }
      case "sombras": {
        ctx.shadowColor = p.acento; ctx.shadowBlur = 30;
        ctx.lineWidth = 5; ctx.strokeStyle = p.acento;
        redondeado(ctx, x + 14, y + 14, w - 28, h - 28, 28); ctx.stroke();
        emojiEn(ctx, p.particulas[0] || "💋", x + w - 90, y + 110, 70, 0.3);
        break;
      }
      case "veloz": { // borde rojo, anillos dorados y Chaos Emerald
        ctx.lineWidth = 6; ctx.strokeStyle = p.c1;
        redondeado(ctx, x + 16, y + 16, w - 32, h - 32, 28); ctx.stroke();
        ctx.lineWidth = 10; ctx.strokeStyle = p.acento;
        for (const [cx, cy, rr] of [[x + 90, y + 120, 34], [x + 70, y + 200, 22], [x + w - 80, y + h - 70, 30]]) {
          ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
        }
        emojiEn(ctx, "💎", x + w - 100, y + 120, 76, 0.2);
        break;
      }
      case "burbujas":
        emojiEn(ctx, "✨", x + 80, y + 140, 60, -0.2);
        emojiEn(ctx, "🫧", x + w - 90, y + 150, 70, 0.2);
        break;
      case "tecno": { // tornillos en las esquinas
        ctx.strokeStyle = p.acento; ctx.lineWidth = 3;
        formaTarjeta(ctx, "tecno", x + 16, y + 16, w - 32, h - 32); ctx.stroke();
        for (const [cx, cy] of [[x + 70, y + 70], [x + w - 70, y + 70], [x + 70, y + h - 80], [x + w - 70, y + h - 80]]) {
          ctx.fillStyle = p.acento; ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = p.c2; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(cx - 8, cy - 8); ctx.lineTo(cx + 8, cy + 8); ctx.stroke();
        }
        break;
      }
      case "terror": { // líneas de TV + "cámara de seguridad"
        ctx.fillStyle = "rgba(0,0,0,.16)";
        for (let ly = y; ly < y + h; ly += 6) ctx.fillRect(x, ly, w, 2);
        ctx.font = `700 30px "Courier New", monospace`;
        ctx.textAlign = "left"; ctx.fillStyle = "#e5e5e5";
        ctx.fillText("CAM 2B", x + 44, y + 92);
        ctx.textAlign = "right"; ctx.fillStyle = "#ff2b2b";
        ctx.fillText("● REC", x + w - 44, y + 92);
        // esquinas de visor
        ctx.strokeStyle = "#e5e5e5"; ctx.lineWidth = 4;
        const L = 40, m = 30;
        for (const [cx, cy, dx, dy] of [[x + m, y + m + 20, 1, 1], [x + w - m, y + m + 20, -1, 1], [x + m, y + h - m, 1, -1], [x + w - m, y + h - m, -1, -1]]) {
          ctx.beginPath(); ctx.moveTo(cx, cy + dy * L); ctx.lineTo(cx, cy); ctx.lineTo(cx + dx * L, cy); ctx.stroke();
        }
        break;
      }
      case "bosque": { // marco de madera + hojas
        ctx.lineWidth = 18; ctx.strokeStyle = p.c1;
        redondeado(ctx, x + 9, y + 9, w - 18, h - 18, 30); ctx.stroke();
        ctx.lineWidth = 3; ctx.strokeStyle = "rgba(0,0,0,.25)";
        redondeado(ctx, x + 20, y + 20, w - 40, h - 40, 24); ctx.stroke();
        emojiEn(ctx, "🍂", x + 40, y + 40, 80, -0.4);
        emojiEn(ctx, "🌿", x + w - 40, y + 44, 80, 0.5);
        emojiEn(ctx, "🍃", x + 44, y + h - 40, 74, 0.3);
        emojiEn(ctx, "🍂", x + w - 44, y + h - 40, 74, 2.4);
        break;
      }
      case "comic": {
        ctx.lineWidth = 8; ctx.strokeStyle = "#111";
        formaTarjeta(ctx, "comic", x, y, w, h); ctx.stroke();
        ctx.save(); ctx.translate(x + w - 120, y + 120); ctx.rotate(0.2);
        estallido(ctx, 0, 0, 80, 52, 12, p.c1);
        ctx.fillStyle = "#fff"; ctx.font = `44px Bangers, cursive`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("¡WOW!", 0, 2);
        ctx.restore();
        break;
      }
      case "flores": {
        ctx.strokeStyle = p.acento; ctx.lineWidth = 3;
        redondeado(ctx, x + 24, y + 40, w - 48, h - 64, 30); ctx.stroke();
        emojiEn(ctx, "🌹", x + 46, y + 56, 96, -0.5);
        emojiEn(ctx, "🌹", x + w - 46, y + 56, 96, 0.5);
        emojiEn(ctx, "🌸", x + 52, y + h - 50, 76, 0.2);
        emojiEn(ctx, "🌸", x + w - 52, y + h - 50, 76, -0.2);
        break;
      }
      case "talisman": { // sello rojo con caracter
        ctx.save(); ctx.translate(x + w - 130, y + 130); ctx.rotate(-0.12);
        ctx.fillStyle = "#b3202a"; redondeado(ctx, -54, -54, 108, 108, 12); ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; redondeado(ctx, -44, -44, 88, 88, 8); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.font = `72px "Ma Shan Zheng", serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("仙", 0, 6);
        ctx.restore();
        break;
      }
      case "pirata": { // cuerda + brújula
        ctx.setLineDash([18, 10]); ctx.lineWidth = 9; ctx.strokeStyle = "#8a6a3a";
        redondeado(ctx, x + 22, y + 40, w - 44, h - 62, 24); ctx.stroke();
        ctx.setLineDash([]);
        emojiEn(ctx, "🧭", x + w - 100, y + 120, 80, 0.15);
        emojiEn(ctx, "⚓", x + 96, y + 120, 64, -0.2);
        break;
      }
    }
    ctx.restore();
  }

  async function crearImagen(r, fechaDescarga) {
    const datos = info(r.dia);
    const esTicket = r.tipo === "ticket";
    const p = personaje(r);
    const TIT = `"${p.fuente}", cursive`;
    try {
      await Promise.all([
        document.fonts.load(`60px ${TIT}`, r.titulo),
        document.fonts.load(`48px Pacifico`),
        document.fonts.load(`700 36px Quicksand`),
        document.fonts.load(`600 36px Quicksand`),
        document.fonts.load(`44px Bangers`, "¡WOW!"),
        document.fonts.load(`72px "Ma Shan Zheng"`, "仙"),
      ]);
    } catch {}
    const [avatar, fondo] = await Promise.all([cargarImagen(p.imagen), cargarImagen(p.fondo)]);
    // Conversación: se dibujan todos los personajes que participan
    const grupo = r.conversacion?.length ? elenco(r).map(([, q]) => q) : null;
    const fotosGrupo = grupo ? await Promise.all(grupo.map((q) => cargarImagen(q.imagen))) : [];

    // Primera pasada para medir cuánto texto hay; si no cabe, la imagen crece.
    const fin = dibujar(document.createElement("canvas").getContext("2d"), 1350);
    const H = Math.max(1350, Math.ceil(fin + 380));
    const cv = document.createElement("canvas");
    cv.width = 1080; cv.height = H;
    dibujar(cv.getContext("2d"), H);
    return new Promise((res) => cv.toBlob(res, "image/png"));

    function dibujar(ctx, H) {
      const W = 1080, M = 90;

      // Fondo con los colores del personaje
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, p.c1); g.addColorStop(0.65, p.c2); g.addColorStop(1, p.c2);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      // Partículas del tema
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      let s = r.dia * 9973;
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 46; i++) {
        const px = rnd() * W, py = rnd() * H, tam = 30 + rnd() * 50;
        ctx.save();
        ctx.translate(px, py); ctx.rotate((rnd() - 0.5) * 1.2);
        ctx.font = `${tam}px ${FUENTE_EMOJI}`;
        ctx.fillText(p.particulas[i % p.particulas.length] || "✨", 0, 0);
        ctx.restore();
      }
      ctx.restore();

      // Tarjeta (la forma depende del marco del personaje)
      const x = 70, y = 120, w = W - 140, h = H - 230;
      const forma = () => formaTarjeta(ctx, p.marco, x, y, w, h);
      if (p.marco === "comic") { // sombra sólida de cómic
        ctx.save(); ctx.translate(16, 16); forma(); ctx.fillStyle = "#111"; ctx.fill(); ctx.restore();
      }
      ctx.fillStyle = p.papel;
      forma(); ctx.fill();
      ctx.save(); forma(); ctx.clip();
      if (fondo) { ctx.save(); ctx.globalAlpha = 0.16; dibujarCubriendo(ctx, fondo, x, y, w, h); ctx.restore(); }
      marcoFondo(ctx, p, x, y, w, h);
      if (esTicket) { ctx.fillStyle = p.c1; ctx.fillRect(x, y, w, 26); }
      ctx.restore();
      if (esTicket) {
        ctx.lineWidth = 4; ctx.strokeStyle = p.acento;
        forma(); ctx.stroke();
      } else {
        ctx.setLineDash([22, 14]); ctx.lineWidth = 6; ctx.strokeStyle = p.acento;
        redondeado(ctx, x + 24, y + 24, w - 48, h - 48, 22); ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      let cy = y + 110;

      // Etiqueta
      ctx.font = `700 34px ${CUERPO}`;
      const etiqueta = `${esTicket ? "TICKET" : "CUPÓN"} · DÍA ${r.dia}`;
      const ew = ctx.measureText(etiqueta).width + 60;
      ctx.fillStyle = p.c1; redondeado(ctx, W / 2 - ew / 2, cy - 44, ew, 62, 31); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.fillText(etiqueta, W / 2, cy);
      cy += 50;

      if (grupo) {
        // Fila con todos los personajes de la conversación
        const n = grupo.length, R = Math.min(90, (w - 2 * M) / n / 2 - 12);
        const paso = (w - 2 * M) / n, ay = cy + R + 10;
        grupo.forEach((q, i) => {
          const ax = x + M + paso * (i + 0.5);
          ctx.save();
          ctx.beginPath(); ctx.arc(ax, ay, R, 0, Math.PI * 2); ctx.closePath();
          const ga = ctx.createLinearGradient(ax - R, ay - R, ax + R, ay + R);
          ga.addColorStop(0, q.c1); ga.addColorStop(1, q.c2);
          ctx.fillStyle = ga; ctx.fill(); ctx.clip();
          if (fotosGrupo[i]) dibujarCubriendo(ctx, fotosGrupo[i], ax - R, ay - R, 2 * R, 2 * R);
          else { ctx.font = `${Math.round(R)}px ${FUENTE_EMOJI}`; ctx.textBaseline = "middle"; ctx.fillText(q.emoji, ax, ay + 4); ctx.textBaseline = "alphabetic"; }
          ctx.restore();
          ctx.lineWidth = 7; ctx.strokeStyle = q.acento;
          ctx.beginPath(); ctx.arc(ax, ay, R, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = p.tinta; ctx.font = `700 26px ${CUERPO}`;
          ctx.fillText(nombreCorto(q), ax, ay + R + 38);
        });
        cy = ay + R + 104;
        ctx.fillStyle = p.tinta;
        ctx.font = `700 36px ${CUERPO}`;
        for (const l of lineas(ctx, `${listaNombres(grupo.map(nombreCorto))} te traen:`, w - 2 * M)) {
          ctx.fillText(l, W / 2, cy); cy += 46;
        }
        cy += 54;
      } else if (p.nombre) {
        // Avatar del personaje
        if (p.marco === "comic") cy += 36; // espacio para el estallido
        const R = 110, ax = W / 2, ay = cy + R;
        if (p.marco === "comic") estallido(ctx, ax, ay, R + 40, R + 12, 16, p.acento);
        ctx.save();
        ctx.beginPath(); ctx.arc(ax, ay, R, 0, Math.PI * 2); ctx.closePath();
        const ga = ctx.createLinearGradient(ax - R, ay - R, ax + R, ay + R);
        ga.addColorStop(0, p.c1); ga.addColorStop(1, p.c2);
        ctx.fillStyle = ga; ctx.fill();
        ctx.clip();
        if (avatar) dibujarCubriendo(ctx, avatar, ax - R, ay - R, 2 * R, 2 * R);
        else {
          ctx.font = `110px ${FUENTE_EMOJI}`;
          ctx.textBaseline = "middle";
          ctx.fillText(p.emoji, ax, ay + 6);
          ctx.textBaseline = "alphabetic";
        }
        ctx.restore();
        ctx.lineWidth = 9; ctx.strokeStyle = p.acento;
        ctx.beginPath(); ctx.arc(ax, ay, R, 0, Math.PI * 2); ctx.stroke();
        // Emoji del regalo en la esquina
        const bx = ax + R * 0.75, by = ay + R * 0.75;
        ctx.fillStyle = p.papel;
        ctx.beginPath(); ctx.arc(bx, by, 46, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 4; ctx.stroke();
        ctx.font = `54px ${FUENTE_EMOJI}`;
        ctx.textBaseline = "middle";
        ctx.fillText(r.emoji || "🎁", bx, by + 4);
        ctx.textBaseline = "alphabetic";
        cy = ay + R + 64;

        ctx.fillStyle = p.tinta;
        ctx.font = `700 36px ${CUERPO}`;
        ctx.fillText(`${p.nombre} te trae:`, W / 2, cy);
        cy += 100;
      } else {
        cy += 100;
        ctx.font = `140px ${FUENTE_EMOJI}`;
        ctx.fillText(r.emoji || "🎁", W / 2, cy);
        cy += 120;
      }

      // Título con la fuente del personaje
      ctx.font = `72px ${TIT}`;
      for (const l of lineas(ctx, r.titulo, w - 2 * M)) {
        if (p.marco === "terror") { // efecto de interferencia
          ctx.fillStyle = "rgba(255,0,40,.65)"; ctx.fillText(l, W / 2 - 5, cy);
          ctx.fillStyle = "rgba(0,230,255,.55)"; ctx.fillText(l, W / 2 + 5, cy + 2);
        }
        if (p.marco === "comic") { ctx.fillStyle = "#111"; ctx.fillText(l, W / 2 + 4, cy + 4); }
        ctx.fillStyle = p.titulo;
        ctx.fillText(l, W / 2, cy); cy += 92;
      }
      cy += 10;

      // Descripción
      ctx.fillStyle = p.tinta;
      ctx.font = `600 38px ${CUERPO}`;
      for (const l of lineas(ctx, r.descripcion || "", w - 2 * M)) { ctx.fillText(l, W / 2, cy); cy += 54; }

      // Respuesta de ella
      if (r.campo && datos.respuesta?.trim()) {
        cy += 24;
        ctx.font = `700 32px ${CUERPO}`;
        ctx.fillStyle = p.titulo;
        ctx.fillText(r.campo, W / 2, cy); cy += 66;
        ctx.font = `58px ${TIT}`;
        ctx.fillStyle = p.tinta;
        for (const l of lineas(ctx, datos.respuesta.trim(), w - 2 * M)) { ctx.fillText(l, W / 2, cy); cy += 74; }
      }

      // Condiciones
      if (r.condiciones) {
        cy += 14;
        ctx.save();
        ctx.globalAlpha = 0.7;
        ctx.font = `italic 30px ${CUERPO}`;
        ctx.fillStyle = p.tinta;
        for (const l of lineas(ctx, r.condiciones, w - 2 * M)) { ctx.fillText(l, W / 2, cy); cy += 42; }
        ctx.restore();
      }
      const finTexto = cy;

      // Pie (anclado abajo)
      const pieY = y + h - 190;
      if (esTicket) {
        ctx.fillStyle = p.c2;
        ctx.beginPath(); ctx.arc(x, pieY - 30, 34, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + w, pieY - 30, 34, 0, Math.PI * 2); ctx.fill();
      }
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.setLineDash([16, 12]); ctx.lineWidth = 4; ctx.strokeStyle = p.tinta;
      ctx.beginPath(); ctx.moveTo(x + 50, pieY - 30); ctx.lineTo(x + w - 50, pieY - 30); ctx.stroke();
      ctx.restore();

      ctx.fillStyle = p.tinta;
      ctx.font = `700 32px ${CUERPO}`;
      ctx.fillText(`Para: ${CONFIG.para}  ·  De: ${CONFIG.de}`, W / 2, pieY + 30);
      ctx.font = `600 30px ${CUERPO}`;
      ctx.fillText(`Descargado el ${fmtFecha(fechaDescarga)}`, W / 2, pieY + 80);
      ctx.save();
      ctx.globalAlpha = 0.6;
      ctx.font = `600 26px ${CUERPO}`;
      ctx.fillText(`Nº ${codigo(r)}`, W / 2, pieY + 122);
      ctx.restore();

      marcoFrente(ctx, p, x, y, w, h);

      // Marca superior
      ctx.fillStyle = p.acento;
      ctx.font = `48px Pacifico, cursive`;
      ctx.fillText("Calendario de Adviento", W / 2, 84);
      return finTexto;
    }
  }

  async function descargar(r, compartir) {
    const ahora = new Date();
    const blob = await crearImagen(r, ahora);
    if (!blob) return aviso("No se pudo crear la imagen 😕");
    const nombre = `${r.tipo}-dia-${String(r.dia).padStart(2, "0")}-${iso(ahora)}.png`;

    if (compartir) {
      const file = new File([blob], nombre, { type: "image/png" });
      try {
        await navigator.share({ files: [file], title: r.titulo, text: `Quiero canjear: ${r.titulo} 💝` });
      } catch (e) {
        if (e.name === "AbortError") return;
        return aviso("No se pudo compartir, prueba con Descargar");
      }
    } else {
      const url = URL.createObjectURL(blob);
      const a = el("a");
      a.href = url; a.download = nombre;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }

    if (!(PRUEBA && prueba.sinGuardar)) {
      const datos = info(r.dia);
      (datos.descargas ||= []).push(ahora.toISOString());
      guardar();
      pintarNota(document.getElementById("nota-descarga"), datos);
      pintarEstado();
    }
    aviso(compartir ? "¡Enviado! 💌" : "¡Descargado! Ahora envíamelo 💌");
  }

  /* ---------- Panel de prueba (solo con modoPrueba: true) ---------- */
  function panelPrueba() {
    if (!PRUEBA) return;
    const btn = el("button", "prueba-btn", "🧪");
    btn.setAttribute("aria-label", "Abrir panel de prueba");
    const panel = el("div", "prueba-panel");
    panel.hidden = true;

    panel.append(el("strong", null, "🧪 Modo prueba"));
    panel.append(el("p", "prueba-ayuda", "Solo para ti. Antes de enviarle el enlace pon modoPrueba: false en regalos.js."));

    const lab = el("label", null, "Simular que hoy es:");
    const fecha = el("input");
    fecha.type = "date";
    fecha.value = iso(hoy());
    lab.append(fecha);
    panel.append(lab);

    const fila = el("div", "prueba-fila");
    const bTodo = el("button", null, "🔓 Desbloquear todo");
    const bReal = el("button", null, "📅 Fecha real");
    fila.append(bTodo, bReal);
    panel.append(fila);

    const labSG = el("label", "prueba-check");
    const sg = el("input");
    sg.type = "checkbox";
    sg.checked = !!prueba.sinGuardar;
    labSG.append(sg, el("span", null, "Vista previa: abrir sin marcar como abierto"));
    panel.append(labSG);

    const bReset = el("button", "prueba-peligro", "🗑️ Reiniciar (cerrar todas las puertas)");
    panel.append(bReset);

    const aplicar = (f) => {
      prueba.fecha = f;
      guardarPrueba();
      fecha.value = iso(hoy());
      pintarCalendario();
    };
    fecha.addEventListener("change", () => fecha.value && aplicar(fecha.value));
    bTodo.addEventListener("click", () => { aplicar(`${CONFIG.anio}-12-25`); aviso("Todo desbloqueado 🔓"); });
    bReal.addEventListener("click", () => { aplicar(null); aviso("Usando la fecha real 📅"); });
    sg.addEventListener("change", () => { prueba.sinGuardar = sg.checked; guardarPrueba(); pintarEstado(); });
    // Confirmación en el propio botón (algunos navegadores bloquean confirm())
    const textoReset = bReset.textContent;
    let resetTimer = null;
    const desarmar = () => {
      clearTimeout(resetTimer);
      resetTimer = null;
      bReset.textContent = textoReset;
      bReset.classList.remove("armado");
    };
    bReset.addEventListener("click", () => {
      if (!resetTimer) {
        bReset.textContent = "⚠️ ¿Seguro? Toca otra vez para borrar todo";
        bReset.classList.add("armado");
        resetTimer = setTimeout(desarmar, 4000);
        return;
      }
      desarmar();
      estado = {};
      borrar(CLAVE);
      cerrarModal();
      pintarCalendario();
      aviso("Calendario reiniciado ✨ Todas las puertas están cerradas");
    });
    btn.addEventListener("click", () => { panel.hidden = !panel.hidden; });

    document.body.append(btn, panel);
  }

  /* ---------- Nieve ---------- */
  function nieve() {
    const n = document.getElementById("nieve");
    for (let i = 0; i < 40; i++) {
      const c = el("span", "copo", i % 3 ? "•" : "❄");
      c.style.left = Math.random() * 100 + "vw";
      c.style.fontSize = 8 + Math.random() * 14 + "px";
      c.style.animationDuration = 7 + Math.random() * 10 + "s";
      c.style.animationDelay = -Math.random() * 15 + "s";
      n.append(c);
    }
  }

  /* ---------- Inicio ---------- */
  document.getElementById("para").textContent = `Para ${CONFIG.para} ❤️`;
  nieve();
  pintarBotonVoz();
  panelPrueba();
  pintarCalendario();
})();
