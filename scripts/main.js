/* =========================================================
   LISTENGRAM - FUNCIONES COMUNES A TODAS LAS PÁGINAS
   - Rutas (index vs /pages)
   - Guardado simulado en localStorage
   - Sesión simulada (login / logout)
   - Botones de "me gusta", "seguir", "escuchar luego", etc.
   - Chat del navbar
   - Notificaciones (toasts)
   ========================================================= */

const LG = (() => {
  const enPages = /\/pages\//.test(location.pathname);
  const BASE = enPages ? "../" : "./";
  const PAGES = enPages ? "./" : "./pages/";

  /* ---------- Rutas ---------- */
  const img = (ruta) => BASE + "assets/img/" + ruta;
  const pagina = (nombre) => PAGES + nombre;

  /* ---------- Almacenamiento ---------- */
  const leer = (clave, defecto) => {
    try {
      const valor = localStorage.getItem(clave);
      return valor ? JSON.parse(valor) : defecto;
    } catch (e) {
      return defecto;
    }
  };
  const guardar = (clave, valor) => {
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch (e) {
      /* sin almacenamiento: no se guarda */
    }
  };

  // Listas simples de ids: likes, watchlist, seguidos, asistencias, favoritos...
  const enLista = (lista, id) => leer("lg_" + lista, []).includes(id);
  const alternarLista = (lista, id) => {
    const items = leer("lg_" + lista, []);
    const pos = items.indexOf(id);
    if (pos === -1) items.push(id);
    else items.splice(pos, 1);
    guardar("lg_" + lista, items);
    return pos === -1; // true = quedó agregado
  };

  /* ---------- Búsquedas en los datos ---------- */
  const D = typeof LG_DATA !== "undefined" ? LG_DATA : {};
  const buscar = (coleccion, id) =>
    (D[coleccion] || []).find((item) => item.id === id);
  const artista = (id) => buscar("artistas", id);
  const album = (id) => buscar("albumes", id);
  const cancion = (id) => buscar("canciones", id);
  const concierto = (id) => buscar("conciertos", id);
  const usuario = (id) =>
    buscar("usuarios", id) || {
      id,
      nombre: id,
      avatar: "user.png",
    };
  const nombreArtista = (item) => {
    if (!item) return "";
    if (item.artistaId && artista(item.artistaId)) {
      return artista(item.artistaId).nombre;
    }
    return item.artista || "Artista desconocido";
  };

  /* ---------- Parámetros de URL ---------- */
  const param = (nombre) => new URLSearchParams(location.search).get(nombre);

  /* ---------- Formatos ---------- */
  const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
  const fecha = (iso) => {
    const [a, m, d] = iso.split("-").map(Number);
    return `${d} ${MESES[m - 1]} ${a}`;
  };
  const numero = (n) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(".0", "") + "M";
    if (n >= 1000) return (n / 1000).toFixed(1).replace(".0", "") + "K";
    return String(n);
  };
  const escapar = (texto) =>
    String(texto).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[c]);

  // Devuelve las estrellas (Bootstrap Icons) para un rating de 0 a 5
  const estrellas = (rating) => {
    let html = "";
    for (let i = 1; i <= 5; i++) {
      if (rating >= i) html += '<i class="bi bi-star-fill"></i>';
      else if (rating >= i - 0.5) html += '<i class="bi bi-star-half"></i>';
      else html += '<i class="bi bi-star"></i>';
    }
    return html;
  };

  /* ---------- Toasts ---------- */
  const toast = (mensaje, icono = "bi-check-circle") => {
    let zona = document.getElementById("lg-toasts");
    if (!zona) {
      zona = document.createElement("div");
      zona.id = "lg-toasts";
      zona.className = "toast-container position-fixed bottom-0 end-0 p-3";
      document.body.appendChild(zona);
    }
    const el = document.createElement("div");
    el.className = "toast lg-toast align-items-center border-0";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.innerHTML = `<div class="d-flex"><div class="toast-body"><i class="bi ${icono} me-2"></i>${mensaje}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button></div>`;
    zona.appendChild(el);
    if (window.bootstrap) {
      const t = new bootstrap.Toast(el, { delay: 2600 });
      el.addEventListener("hidden.bs.toast", () => el.remove());
      t.show();
    }
  };

  /* ---------- Puntuaciones del usuario (1 a 5) ---------- */
  // Se guardan como { "cancion:espresso": 4, "album:am": 5 }
  const puntuacion = (clave) => leer("lg_puntuaciones", {})[clave] || 0;
  const puntuar = (clave, valor) => {
    const todas = leer("lg_puntuaciones", {});
    todas[clave] = valor;
    guardar("lg_puntuaciones", todas);
  };

  /* ---------- Actividad propia (se muestra en Actividad) ---------- */
  const registrarActividad = (item) => {
    const lista = leer("lg_actividad", []);
    lista.unshift({ ...item, cuando: Date.now() });
    guardar("lg_actividad", lista.slice(0, 30));
  };
  const hace = (ms) => {
    const min = Math.round((Date.now() - ms) / 60000);
    if (min < 1) return "recién";
    if (min < 60) return `hace ${min} min`;
    const h = Math.round(min / 60);
    if (h < 24) return `hace ${h} h`;
    const d = Math.round(h / 24);
    return d === 1 ? "ayer" : `hace ${d} días`;
  };

  /* ---------- Sesión simulada ---------- */
  const sesion = () => leer("lg_sesion", null);
  const iniciarSesion = (datos) => {
    guardar("lg_sesion", datos);
    document.documentElement.classList.add("logueado");
  };
  const cerrarSesion = () => {
    localStorage.removeItem("lg_sesion");
    document.documentElement.classList.remove("logueado");
  };

  return {
    BASE, PAGES, img, pagina, leer, guardar, enLista, alternarLista,
    artista, album, cancion, concierto, usuario, nombreArtista,
    param, fecha, numero, escapar, estrellas, toast,
    puntuacion, puntuar, registrarActividad, hace,
    sesion, iniciarSesion, cerrarSesion,
  };
})();

// Artistas seguidos por defecto (para que "Tus artistas favoritos" tenga contenido)
if (localStorage.getItem("lg_seguidos") === null) {
  LG.guardar("lg_seguidos", ["the-weeknd", "arctic-monkeys", "billie-eilish"]);
}

/* =========================================================
   TARJETAS REUTILIZABLES (inicio, explorar y conciertos)
   ========================================================= */
const LGT = {
  // Estrellas de solo lectura + número
  rating(valor, extra = "") {
    return `<div class="lg-rating"><span class="lg-estrellas">${LG.estrellas(valor)}</span><span>${extra || valor.toFixed(1)}</span></div>`;
  },

  // Estrellas que el usuario puede tocar para puntuar
  puntuable(clave, nombre) {
    const v = LG.puntuacion(clave);
    return `<div class="lg-puntuar" data-puntuar="${clave}" data-nombre="${LG.escapar(nombre)}" role="radiogroup" aria-label="Puntuar ${LG.escapar(nombre)}">
      ${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-valor="${n}" aria-label="${n} estrella${n > 1 ? "s" : ""}"><i class="bi ${n <= v ? "bi-star-fill" : "bi-star"}"></i></button>`).join("")}
    </div>`;
  },

  cancion(c) {
    return `<a class="tarjeta-mini" href="${LG.pagina("cancion.html?id=" + c.id)}">
      <img src="${LG.img(c.img)}" alt="Portada de ${LG.escapar(c.titulo)}" loading="lazy" />
      <h3>${LG.escapar(c.titulo)}</h3>
      <p>${LG.escapar(LG.nombreArtista(c))}</p>
      ${LGT.rating(c.rating, c.votos)}
    </a>`;
  },

  album(a) {
    return `<a class="tarjeta-mini" href="${LG.pagina("album.html?id=" + a.id)}">
      <img src="${LG.img(a.img)}" alt="Portada de ${LG.escapar(a.titulo)}" loading="lazy" />
      <h3>${LG.escapar(a.titulo)}</h3>
      <p>${LG.escapar(LG.nombreArtista(a))} · ${a.anio}</p>
      ${LGT.rating(a.rating)}
    </a>`;
  },

  // variante "inicio": con estrellas | "explorar": con etiqueta, autor y botón
  playlist(p, variante = "inicio") {
    const autor = p.autor === "Listengram" ? "Listengram" : p.autor;
    if (variante === "explorar") {
      return `<article class="tarjeta-playlist explorar">
        <button type="button" class="tarjeta-playlist-img" data-playlist="${p.id}" aria-label="Ver playlist ${LG.escapar(p.nombre)}">
          <img src="${LG.img(p.img)}" alt="" loading="lazy" />
          <span class="lg-badge">${p.etiqueta}</span>
        </button>
        <div class="tarjeta-cuerpo">
          <h3>${LG.escapar(p.nombre)}</h3>
          <p>por ${LG.escapar(autor)} · ${p.total} canciones</p>
          <button type="button" class="btn-tarjeta" data-playlist="${p.id}">Escuchar playlist</button>
        </div>
      </article>`;
    }
    return `<button type="button" class="tarjeta-playlist" data-playlist="${p.id}">
      <img src="${LG.img(p.img)}" alt="" loading="lazy" />
      <span class="tarjeta-cuerpo">
        <span class="titulo">${LG.escapar(p.nombre)}</span>
        <span class="sub">${p.total} canciones</span>
        ${LGT.rating(p.rating)}
      </span>
    </button>`;
  },

  recomendado(c, razon) {
    return `<article class="tarjeta-recomendado">
      <a href="${LG.pagina("cancion.html?id=" + c.id)}" class="tarjeta-recomendado-img">
        <img src="${LG.img(c.img)}" alt="Portada de ${LG.escapar(c.titulo)}" loading="lazy" />
      </a>
      <button type="button" class="btn-corazon" data-lista="likes" data-id="${c.id}" data-nombre="${LG.escapar(c.titulo)}"
        data-msg-on="Agregaste «${LG.escapar(c.titulo)}» a tus me gusta" aria-label="Me gusta">
        <i class="bi bi-heart"></i>
      </button>
      <div class="tarjeta-cuerpo">
        <h3><a href="${LG.pagina("cancion.html?id=" + c.id)}">${LG.escapar(c.titulo)}</a></h3>
        <p>${LG.escapar(LG.nombreArtista(c))}</p>
        <p class="razon">${razon}</p>
        ${LGT.puntuable("cancion:" + c.id, c.titulo)}
      </div>
    </article>`;
  },

  concierto(c, corta = false) {
    const a = LG.artista(c.artistaId);
    const nombre = a ? a.nombre : "Artista";
    const fecha = corta ? LG.fecha(c.fecha).replace(/ \d{4}$/, "") : LG.fecha(c.fecha);
    return `<article class="tarjeta-concierto">
      <a href="${LG.pagina("concierto.html?id=" + c.id)}" class="tarjeta-concierto-img">
        <img src="${LG.img(c.img)}" alt="Concierto de ${LG.escapar(nombre)}" loading="lazy" />
        <span class="lg-badge">Próximo</span>
      </a>
      <div class="tarjeta-cuerpo">
        <h3><a href="${LG.pagina("concierto.html?id=" + c.id)}">${LG.escapar(nombre)}</a></h3>
        <p><i class="bi bi-geo-alt"></i>${LG.escapar(c.ciudad)}, ${c.pais}</p>
        <p><i class="bi bi-calendar3"></i>${fecha}</p>
        <button type="button" class="btn-tarjeta" data-lista="asistencias" data-id="${c.id}" data-nombre="${LG.escapar(nombre)}"
          data-on="Te interesa" data-off="Me interesa"
          data-msg-on="Guardamos el concierto de ${LG.escapar(nombre)} en tus intereses">
          <i class="bi bi-person-raised-hand"></i><span data-texto>Me interesa</span>
        </button>
      </div>
    </article>`;
  },
};

/* ---------------------------------------------------------
   MODAL DE PLAYLIST: cualquier botón con data-playlist="id"
   --------------------------------------------------------- */
function abrirPlaylist(id) {
  const p = (LG_DATA.playlists || []).find((x) => x.id === id);
  if (!p || !window.bootstrap) return;
  let modal = document.getElementById("modal-playlist");
  if (!modal) {
    modal = document.createElement("div");
    modal.className = "modal fade lg-modal";
    modal.id = "modal-playlist";
    modal.tabIndex = -1;
    modal.setAttribute("aria-hidden", "true");
    modal.innerHTML = `<div class="modal-dialog modal-dialog-centered modal-dialog-scrollable"><div class="modal-content"></div></div>`;
    document.body.appendChild(modal);
  }
  const canciones = p.canciones.map(LG.cancion).filter(Boolean);
  modal.querySelector(".modal-content").innerHTML = `
    <div class="playlist-cabecera">
      <img src="${LG.img(p.img)}" alt="" />
      <div>
        <span class="lg-badge">${p.etiqueta}</span>
        <h2 class="modal-title h4 mt-2">${LG.escapar(p.nombre)}</h2>
        <p>por ${LG.escapar(p.autor)} · ${p.total} canciones</p>
        ${LGT.rating(p.rating)}
      </div>
      <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Cerrar"></button>
    </div>
    <div class="modal-body">
      <ol class="playlist-lista">
        ${canciones.map((c, i) => `<li>
          <span class="num">${i + 1}</span>
          <img src="${LG.img(c.img)}" alt="" />
          <a href="${LG.pagina("cancion.html?id=" + c.id)}"><strong>${LG.escapar(c.titulo)}</strong><small>${LG.escapar(LG.nombreArtista(c))}</small></a>
          <span class="dur">${c.duracion}</span>
        </li>`).join("")}
      </ol>
      ${p.total > canciones.length ? `<p class="lg-subtitulo small text-center mb-0">y ${p.total - canciones.length} canciones más</p>` : ""}
    </div>
    <div class="modal-footer">
      <button type="button" class="lg-btn-outline" data-lista="playlists" data-id="${p.id}" data-nombre="${LG.escapar(p.nombre)}"
        data-on="Guardada" data-off="Guardar playlist" data-msg-on="Guardaste la playlist «${LG.escapar(p.nombre)}»">
        <span data-texto>Guardar playlist</span></button>
    </div>`;
  modal.querySelectorAll("[data-lista]").forEach(actualizarBotonLista);
  bootstrap.Modal.getOrCreateInstance(modal).show();
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-playlist]");
  if (btn) {
    e.preventDefault();
    abrirPlaylist(btn.dataset.playlist);
  }
});

/* ---------------------------------------------------------
   ESTRELLAS PARA PUNTUAR (data-puntuar="tipo:id")
   --------------------------------------------------------- */
document.addEventListener("click", (e) => {
  const b = e.target.closest(".lg-puntuar button");
  if (!b) return;
  const caja = b.closest(".lg-puntuar");
  const valor = Number(b.dataset.valor);
  LG.puntuar(caja.dataset.puntuar, valor);
  document.querySelectorAll(`.lg-puntuar[data-puntuar="${caja.dataset.puntuar}"] button`).forEach((x) => {
    x.querySelector("i").className = "bi " + (Number(x.dataset.valor) <= valor ? "bi-star-fill" : "bi-star");
  });
  const [tipo, id] = caja.dataset.puntuar.split(":");
  LG.registrarActividad({ tipo: "puntuacion", titulo: `Puntuaste "${caja.dataset.nombre}"`, valor, link: `${tipo}.html?id=${id}` });
  LG.toast(`Puntuaste «${LG.escapar(caja.dataset.nombre)}» con ${valor} estrella${valor > 1 ? "s" : ""}`, "bi-star-fill");
});
document.addEventListener("mouseover", (e) => {
  const b = e.target.closest(".lg-puntuar button");
  if (!b) return;
  const n = Number(b.dataset.valor);
  b.parentElement.querySelectorAll("button").forEach((x) => x.classList.toggle("hover", Number(x.dataset.valor) <= n));
});
document.addEventListener("mouseout", (e) => {
  const caja = e.target.closest(".lg-puntuar");
  if (caja && !caja.contains(e.relatedTarget)) caja.querySelectorAll("button").forEach((x) => x.classList.remove("hover"));
});

/* =========================================================
   COMPORTAMIENTO GLOBAL
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  marcarLinkActivo();
  mostrarUsuarioEnNavbar();
  iniciarBotonesDeLista();
  iniciarBuscador();
  iniciarChat();
  cerrarMenuMovilAlNavegar();
});

/* Marca en el navbar la página actual (las de detalle marcan su sección) */
function marcarLinkActivo() {
  const secciones = { "artista.html": "explorar.html", "album.html": "explorar.html", "cancion.html": "explorar.html", "concierto.html": "conciertos.html" };
  let actual = location.pathname.split("/").pop() || "index.html";
  actual = secciones[actual] || actual;
  document.querySelectorAll("header .navbar-nav .nav-link").forEach((link) => {
    const destino = (link.getAttribute("href") || "").split("/").pop();
    if (destino === actual) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });
}

/* Muestra el nombre del usuario logueado y maneja "Cerrar sesión" */
function mostrarUsuarioEnNavbar() {
  const s = LG.sesion();
  document.querySelectorAll("[data-nombre-usuario]").forEach((el) => {
    el.textContent = s ? "@" + s.usuario : "";
  });
  document.querySelectorAll("[data-logout]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      LG.cerrarSesion();
      LG.toast("Cerraste sesión. ¡Hasta pronto!", "bi-box-arrow-right");
      setTimeout(() => (location.href = LG.BASE + "index.html"), 700);
    });
  });
}

/* ---------------------------------------------------------
   BOTONES DE LISTA
   Un botón con data-lista="likes|watchlist|seguidos|asistencias|favoritos"
   y data-id="..." se activa/desactiva y queda guardado.
   Opcionales: data-on / data-off (texto), data-msg-on / data-msg-off.
   Los corazones .btn-favorito de las tarjetas también funcionan.
   --------------------------------------------------------- */
function iniciarBotonesDeLista() {
  // Los corazones de las tarjetas del inicio no tienen id: se usa el título
  document.querySelectorAll(".btn-favorito").forEach((btn) => {
    if (!btn.dataset.lista) btn.dataset.lista = "likes";
    if (!btn.dataset.id) {
      const tarjeta = btn.closest("[class^='card-'], [class*=' card-']");
      const titulo = tarjeta ? tarjeta.querySelector("h3") : null;
      btn.dataset.id = titulo ? titulo.textContent.trim() : "item";
    }
    btn.setAttribute("aria-label", "Me gusta");
    btn.type = "button";
  });

  document.querySelectorAll("[data-lista]").forEach(actualizarBotonLista);

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-lista]");
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const activo = LG.alternarLista(btn.dataset.lista, btn.dataset.id);
    // Actualiza todos los botones que apuntan al mismo elemento
    document
      .querySelectorAll(`[data-lista="${btn.dataset.lista}"]`)
      .forEach((b) => b.dataset.id === btn.dataset.id && actualizarBotonLista(b));
    const msg = activo ? btn.dataset.msgOn : btn.dataset.msgOff;
    if (msg) LG.toast(msg, activo ? "bi-check-circle" : "bi-x-circle");
    // Queda registrado en la página Actividad
    const textos = {
      likes: (n) => `Le diste me gusta a "${n}"`,
      seguidos: (n) => `Empezaste a seguir a ${n}`,
      asistencias: (n) => `Te interesa el concierto de ${n}`,
      watchlist: (n) => `Guardaste "${n}" para escuchar luego`,
      playlists: (n) => `Guardaste la playlist "${n}"`,
    };
    if (activo && btn.dataset.nombre && textos[btn.dataset.lista]) {
      LG.registrarActividad({ tipo: btn.dataset.lista, titulo: textos[btn.dataset.lista](btn.dataset.nombre) });
    }
    document.dispatchEvent(new CustomEvent("lg:lista", { detail: { lista: btn.dataset.lista, id: btn.dataset.id, activo } }));
  }, true);
}

function actualizarBotonLista(btn) {
  const activo = LG.enLista(btn.dataset.lista, btn.dataset.id);
  btn.classList.toggle("activo", activo);
  btn.setAttribute("aria-pressed", activo ? "true" : "false");
  const icono = btn.querySelector(".bi-heart, .bi-heart-fill");
  if (icono) {
    icono.classList.toggle("bi-heart", !activo);
    icono.classList.toggle("bi-heart-fill", activo);
  }
  const marcador = btn.querySelector(".bi-bookmark, .bi-bookmark-fill");
  if (marcador) {
    marcador.classList.toggle("bi-bookmark", !activo);
    marcador.classList.toggle("bi-bookmark-fill", activo);
  }
  if (btn.dataset.on && btn.dataset.off) {
    const texto = btn.querySelector("[data-texto]") || btn;
    texto.textContent = activo ? btn.dataset.on : btn.dataset.off;
  }
}

/* ---------------------------------------------------------
   BUSCADOR DEL NAVBAR: la lupa despliega el campo "Buscar..."
   --------------------------------------------------------- */
function iniciarBuscador() {
  const header = document.querySelector("header");
  const btn = document.querySelector(".btn-buscar");
  const form = document.querySelector(".buscador-nav");
  if (!header || !btn || !form) return;
  const input = form.querySelector("input");
  const abrir = (si) => {
    header.classList.toggle("buscando", si);
    btn.setAttribute("aria-expanded", si ? "true" : "false");
    if (si) setTimeout(() => input.focus(), 50);
  };
  btn.addEventListener("click", () => {
    // Con el buscador abierto y texto escrito, la lupa busca
    if (header.classList.contains("buscando") && input.value.trim()) form.requestSubmit();
    else abrir(!header.classList.contains("buscando"));
  });
  form.addEventListener("submit", (e) => {
    if (!input.value.trim()) {
      e.preventDefault();
      input.focus();
    }
  });
  input.addEventListener("keydown", (e) => e.key === "Escape" && abrir(false));
  document.addEventListener("click", (e) => {
    if (header.classList.contains("buscando") && !form.contains(e.target) && !btn.contains(e.target) && !input.value) abrir(false);
  });
}

/* ---------------------------------------------------------
   MENSAJES: panel lateral derecho (simulado)
   --------------------------------------------------------- */
function iniciarChat() {
  const panel = document.getElementById("panel-mensajes");
  if (!panel) return;

  const conversaciones = [
    {
      id: "bad", tipo: "concierto", titulo: "Concierto Bad Bunny Buenos Aires", img: "proxconciertos/badbunny-proxconcierto.jpg",
      estado: "En línea", musica: true,
      mensajes: [
        ["recibido", "¡Ya tengo las entradas! 🎉", "10:30"],
        ["enviado", "Yo también! Vamos en el campo", "10:32"],
        ["recibido", "¿Alguien sabe el acceso para el campo?", "10:45"],
      ],
      respuestas: ["Por la puerta 4, la de Av. Figueroa Alcorta 🙌", "¡Nos vemos ahí!", "Hay que llegar temprano, eh"],
    },
    {
      id: "franco", tipo: "amigo", titulo: "Franco", img: "avatar/photo-1500648767791-00dcc994a43e.avif", estado: "En línea",
      mensajes: [
        ["recibido", "Che escuchaste el nuevo de AM?", "09:12"],
        ["enviado", "Todavía no! Esta noche lo escucho", "09:20"],
        ["recibido", "Mirrorball es una locura 🪩", "09:21"],
      ],
      respuestas: ["Después contame qué te pareció 🎧", "Jajaja sí", "Te paso la playlist que armé"],
    },
    {
      id: "capitos", tipo: "grupo", titulo: "Los mas capitos", img: "avatar/photo-1438761681033-6461ffad8d80.avif", estado: "En línea",
      mensajes: [
        ["recibido", "¿Armamos playlist para el viaje?", "Ayer"],
        ["recibido", "505 forever 🎸", "Ayer"],
      ],
      respuestas: ["Sumen temas a la playlist!", "505 siempre 🖤", "Yo pongo los de The Strokes"],
    },
  ];

  // Mensajes enviados por el usuario (quedan guardados)
  const guardados = LG.leer("lg_chat", {});
  conversaciones.forEach((c) => (c.mensajes = c.mensajes.concat(guardados[c.id] || [])));

  const lista = panel.querySelector(".mensajes-conversaciones");
  const cabecera = panel.querySelector(".chat-cabecera");
  const zona = panel.querySelector(".chat-mensajes");
  const form = panel.querySelector(".chat-escribir");
  const input = form.querySelector("input");
  let actual = conversaciones[0];
  let filtro = "todos";

  const pintarLista = () => {
    lista.innerHTML = conversaciones
      .filter((c) => filtro === "todos" || c.tipo === filtro)
      .map((c) => {
        const ultimo = c.mensajes[c.mensajes.length - 1];
        return `<button type="button" class="conversacion ${c === actual ? "activa" : ""}" data-chat="${c.id}">
          <span class="conversacion-avatar"><img src="${LG.img(c.img)}" alt="" /><span class="en-linea"></span></span>
          <span class="conversacion-texto">
            <strong>${LG.escapar(c.titulo)}</strong>
            <small>${LG.escapar(ultimo ? ultimo[1] : "")}</small>
          </span>
          ${c.musica ? '<span class="conversacion-icono"><i class="bi bi-music-note-beamed"></i></span>' : ""}
        </button>`;
      })
      .join("") || '<p class="mensajes-vacio">No hay conversaciones en esta categoría.</p>';
  };

  const pintarChat = () => {
    cabecera.querySelector("img").src = LG.img(actual.img);
    cabecera.querySelector("h3").textContent = actual.titulo;
    cabecera.querySelector("span").textContent = actual.estado;
    zona.innerHTML = actual.mensajes
      .map(([tipo, texto, hora]) => `<div class="mensaje ${tipo}"><p>${LG.escapar(texto)}</p><span>${hora}</span></div>`)
      .join("");
    zona.scrollTop = zona.scrollHeight;
  };

  lista.addEventListener("click", (e) => {
    const b = e.target.closest("[data-chat]");
    if (!b) return;
    actual = conversaciones.find((c) => c.id === b.dataset.chat);
    pintarLista();
    pintarChat();
    panel.classList.add("viendo-chat"); // en celulares pasa a la conversación
  });
  panel.querySelector(".btn-volver-chat").addEventListener("click", () => panel.classList.remove("viendo-chat"));

  panel.querySelectorAll(".mensajes-filtros button").forEach((f) =>
    f.addEventListener("click", () => {
      panel.querySelectorAll(".mensajes-filtros button").forEach((x) => {
        x.classList.toggle("activo", x === f);
        x.setAttribute("aria-pressed", x === f ? "true" : "false");
      });
      filtro = f.dataset.filtro;
      pintarLista();
    })
  );

  const horaActual = () => {
    const d = new Date();
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const texto = input.value.trim();
    if (!texto) return;
    const conv = actual;
    const nuevo = ["enviado", texto, horaActual()];
    conv.mensajes.push(nuevo);
    const g = LG.leer("lg_chat", {});
    (g[conv.id] = g[conv.id] || []).push(nuevo);
    LG.guardar("lg_chat", g);
    input.value = "";
    pintarChat();
    pintarLista();
    // Respuesta simulada
    setTimeout(() => {
      const r = ["recibido", conv.respuestas[Math.floor(Math.random() * conv.respuestas.length)], horaActual()];
      conv.mensajes.push(r);
      if (conv === actual) pintarChat();
      pintarLista();
    }, 1400);
  });

  // Contador de mensajes sin leer: se borra al abrir el panel
  const badge = document.querySelector(".badge-mensajes");
  if (badge && LG.leer("lg_chat_leido", false)) badge.hidden = true;
  panel.addEventListener("shown.bs.offcanvas", () => {
    if (badge) badge.hidden = true;
    LG.guardar("lg_chat_leido", true);
    if (window.innerWidth >= 768) input.focus();
  });
  panel.addEventListener("hidden.bs.offcanvas", () => panel.classList.remove("viendo-chat"));

  pintarLista();
  pintarChat();
}

/* ---------------------------------------------------------
   RESEÑAS (artista, álbum y canción)
   montarResenas(contenedor, "album", "after-hours", "comentario")
   Muestra reseñas simuladas + las del usuario, y un formulario
   validado para puntuar (1 a 5 estrellas) y escribir.
   --------------------------------------------------------- */
function montarResenas(contenedor, tipo, id, palabra = "reseña") {
  if (!contenedor) return;
  const clave = `lg_resenas_${tipo}_${id}`;
  // Reseñas de ejemplo: se eligen según el id para que varíen entre páginas
  const semilla = [...id].reduce((s, c) => s + c.charCodeAt(0), 0);
  const base = LG_DATA.resenasBase.filter((_, i) => (i + semilla) % 4 !== 0);

  const pintar = () => {
    const propias = LG.leer(clave, []);
    const todas = [...propias, ...base];
    const promedio = todas.reduce((s, r) => s + r.rating, 0) / todas.length;
    contenedor.innerHTML = `
      <div class="lg-resenas">
        <div class="lg-resenas-resumen lg-card p-3 mb-3">
          <span class="lg-resenas-promedio">${promedio.toFixed(1)}</span>
          <span class="lg-estrellas">${LG.estrellas(promedio)}</span>
          <span class="lg-subtitulo">${todas.length} ${palabra}s</span>
        </div>
        <form class="lg-card p-3 mb-4 lg-form-resena" novalidate>
          <label class="lg-label d-block">Tu calificación</label>
          <div class="lg-selector-estrellas mb-2" role="radiogroup" aria-label="Calificación">
            ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="estrella" data-valor="${n}" aria-label="${n} estrella${n > 1 ? "s" : ""}"><i class="bi bi-star"></i></button>`).join("")}
          </div>
          <div class="invalid-feedback d-block mb-2 texto-error-estrellas" hidden>Elegí entre 1 y 5 estrellas.</div>
          <label class="lg-label d-block" for="texto-${clave}">Escribí tu ${palabra}</label>
          <textarea id="texto-${clave}" class="form-control lg-input" rows="3" minlength="10" maxlength="400" required placeholder="¿Qué te pareció?"></textarea>
          <div class="invalid-feedback">Tu ${palabra} debe tener al menos 10 caracteres.</div>
          <div class="text-end mt-3"><button type="submit" class="lg-btn">Publicar ${palabra}</button></div>
        </form>
        <div class="lg-resenas-lista">
          ${todas.map((r) => {
            const u = LG.usuario(r.usuarioId);
            return `<article class="lg-resena">
              <img src="${LG.img(u.avatar)}" alt="" class="lg-resena-avatar" />
              <div>
                <div class="d-flex flex-wrap align-items-center gap-2">
                  <strong>@${LG.escapar(u.id)}</strong>
                  <span class="lg-estrellas">${LG.estrellas(r.rating)}</span>
                  ${r.fecha ? `<span class="lg-subtitulo small">${r.fecha}</span>` : ""}
                </div>
                <p class="mb-0">${LG.escapar(r.texto)}</p>
              </div>
            </article>`;
          }).join("")}
        </div>
      </div>`;

    const form = contenedor.querySelector("form");
    const botones = form.querySelectorAll(".estrella");
    let valor = 0;
    const marcar = (n) =>
      botones.forEach((b) => {
        const i = b.querySelector("i");
        i.className = Number(b.dataset.valor) <= n ? "bi bi-star-fill" : "bi bi-star";
      });
    botones.forEach((b) => {
      b.addEventListener("click", () => {
        valor = Number(b.dataset.valor);
        marcar(valor);
        form.querySelector(".texto-error-estrellas").hidden = true;
      });
      b.addEventListener("mouseenter", () => marcar(Number(b.dataset.valor)));
      b.addEventListener("mouseleave", () => marcar(valor));
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const texto = form.querySelector("textarea");
      const okTexto = texto.value.trim().length >= 10;
      texto.classList.toggle("is-invalid", !okTexto);
      form.querySelector(".texto-error-estrellas").hidden = valor > 0;
      if (!okTexto || !valor) return;
      const s = LG.sesion();
      const lista = LG.leer(clave, []);
      lista.unshift({ usuarioId: s ? s.usuario : "invitado", rating: valor, texto: texto.value.trim(), fecha: "Recién" });
      LG.guardar(clave, lista);
      LG.toast(`¡Gracias! Ya publicamos tu ${palabra}.`);
      pintar();
    });
  };
  pintar();
}

/* ---------------------------------------------------------
   GRÁFICOS SIMPLES (HTML + CSS, sin librerías)
   Los estilos están en styles/estadisticas.css
   --------------------------------------------------------- */
// datos: [{ etiqueta: "Lun", valor: 3.5 }, ...]
function graficoBarras(contenedor, datos, unidad = "h", destacarMax = true) {
  if (!contenedor) return;
  const max = Math.max(...datos.map((d) => d.valor)) || 1;
  const iMax = datos.findIndex((d) => d.valor === max);
  contenedor.innerHTML = datos
    .map((d, i) => {
      const alto = Math.max(2, (d.valor / max) * 100);
      const texto = `${d.etiqueta}: ${d.valor.toLocaleString("es-AR")} ${unidad}`;
      return `<div class="columna">
          <span class="tooltip-barra">${texto}</span>
          <span class="valor ${destacarMax && i === iMax ? "siempre" : ""}">${d.valor.toLocaleString("es-AR")}</span>
          <div class="barra ${destacarMax && i === iMax ? "destacada" : ""}" style="height:${alto}%" tabindex="0" aria-label="${texto}"></div>
        </div>`;
    })
    .join("");
  // Etiquetas del eje X debajo del gráfico
  let eje = contenedor.nextElementSibling;
  if (!eje || !eje.classList.contains("etiquetas-eje")) {
    eje = document.createElement("div");
    eje.className = "etiquetas-eje";
    contenedor.after(eje);
  }
  eje.innerHTML = datos.map((d) => `<span>${d.etiqueta}</span>`).join("");
}

// datos: [{ etiqueta: "Pop", valor: 38 }, ...] en porcentaje
function graficoHorizontal(contenedor, datos, sufijo = "%") {
  if (!contenedor) return;
  const max = Math.max(...datos.map((d) => d.valor)) || 1;
  contenedor.innerHTML = datos
    .map(
      (d) => `<div class="fila-h" title="${d.etiqueta}: ${d.valor}${sufijo}">
          <span>${d.etiqueta}</span>
          <div class="pista"><div class="relleno" style="width:${(d.valor / max) * 100}%"></div></div>
          <span class="porcentaje">${d.valor.toLocaleString("es-AR")}${sufijo}</span>
        </div>`
    )
    .join("");
}

function tablaDatos(tabla, datos, encabezado = "Valor") {
  if (!tabla) return;
  tabla.innerHTML =
    `<thead><tr><th scope="col">Período</th><th scope="col">${encabezado}</th></tr></thead><tbody>` +
    datos.map((d) => `<tr><td>${d.etiqueta}</td><td>${d.valor.toLocaleString("es-AR")}</td></tr>`).join("") +
    "</tbody>";
}

/* En celulares, el menú hamburguesa se cierra al tocar un enlace */
function cerrarMenuMovilAlNavegar() {
  const menu = document.getElementById("navbarSupportedContent");
  if (!menu || !window.bootstrap) return;
  menu.querySelectorAll(".nav-link").forEach((link) =>
    link.addEventListener("click", () => {
      if (menu.classList.contains("show")) bootstrap.Collapse.getOrCreateInstance(menu).hide();
    })
  );
}
