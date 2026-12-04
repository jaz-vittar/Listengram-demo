/* =========================================================
   EXPLORAR: buscador + filtros por género, tipo y orden
   Lee parámetros de la URL: ?q=texto&genero=Pop&tipo=cancion&orden=rating
   ========================================================= */
(() => {
  const $ = (id) => document.getElementById(id);
  const grilla = $("grilla-explorar");
  const buscador = $("buscador-explorar");
  const RECOMENDADOS_VISIBLES = 16;

  // Acepta también "Canción", "Álbum", "Artista" en la URL
  const tipoURL = (LG.param("tipo") || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const estado = {
    q: LG.param("q") || "",
    genero: LG.param("genero") || "",
    tipo: ["cancion", "album", "artista"].includes(tipoURL) ? tipoURL : "",
    orden: LG.param("orden") || "",
  };

  // Géneros del menú
  document.querySelector('[data-filtro="genero"]').innerHTML =
    `<li><button type="button" class="dropdown-item" data-valor="">Todos</button></li>` +
    LG_DATA.generos.map((g) => `<li><button type="button" class="dropdown-item" data-valor="${g}">${g}</button></li>`).join("");

  // Todos los elementos del catálogo en un mismo formato
  const generosDe = (item) => {
    const a = item.artistaId ? LG.artista(item.artistaId) : null;
    return [...new Set([item.genero, ...(a ? a.generos : [])])].slice(0, 2);
  };
  const items = [
    ...LG_DATA.canciones.map((c) => ({
      tipo: "cancion", id: c.id, nombre: c.titulo, sub: LG.nombreArtista(c), generos: generosDe(c),
      rating: c.rating, popularidad: c.popularidad, img: c.img, url: LG.pagina("cancion.html?id=" + c.id),
    })),
    ...LG_DATA.albumes.map((a) => ({
      tipo: "album", id: a.id, nombre: a.titulo, sub: LG.nombreArtista(a), generos: generosDe(a),
      rating: a.rating, popularidad: a.popularidad, img: a.img, url: LG.pagina("album.html?id=" + a.id),
    })),
    ...LG_DATA.artistas.map((a) => ({
      tipo: "artista", id: a.id, nombre: a.nombre, sub: a.pais, generos: a.generos.slice(0, 2),
      rating: a.rating, popularidad: Math.round(a.seguidores / 34000), img: a.img, url: LG.pagina("artista.html?id=" + a.id),
    })),
  ];

  // Selección "Recomendado para vos" (cuando no hay búsqueda ni filtros)
  const RECOMENDADOS = [
    "cancion:die-for-you", "album:after-hours", "cancion:i-wanna-be-yours", "cancion:bad-guy", "album:am",
    "cancion:blinding-lights", "album:when-we-all-fall-asleep", "cancion:as-it-was", "cancion:levitating", "album:short-n-sweet",
    "cancion:starboy-song", "cancion:eoo", "album:un-verano-sin-ti", "cancion:someday", "cancion:espresso",
    "album:harrys-house",
  ];

  const ETIQUETA_TIPO = { cancion: "Canción", album: "Álbum", artista: "Artista" };
  const normalizar = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const hayFiltros = () => estado.q.trim() || estado.genero || estado.tipo || estado.orden;

  function filtrar() {
    if (!hayFiltros()) {
      const elegidos = RECOMENDADOS.map((k) => items.find((it) => `${it.tipo}:${it.id}` === k)).filter(Boolean);
      const resto = items.filter((it) => !elegidos.includes(it)).sort((a, b) => b.popularidad - a.popularidad);
      return elegidos.concat(resto);
    }
    const q = normalizar(estado.q.trim());
    const lista = items.filter((it) => {
      if (estado.tipo && it.tipo !== estado.tipo) return false;
      if (estado.genero && !it.generos.includes(estado.genero)) return false;
      if (q && !normalizar(`${it.nombre} ${it.sub} ${it.generos.join(" ")}`).includes(q)) return false;
      return true;
    });
    const ordenes = {
      popularidad: (a, b) => b.popularidad - a.popularidad,
      rating: (a, b) => b.rating - a.rating || b.popularidad - a.popularidad,
      az: (a, b) => a.nombre.localeCompare(b.nombre, "es"),
      za: (a, b) => b.nombre.localeCompare(a.nombre, "es"),
    };
    return lista.sort(ordenes[estado.orden] || ordenes.popularidad);
  }

  const tarjeta = (it) => `<a class="tarjeta-explorar ${it.tipo === "artista" ? "es-artista" : ""}" href="${it.url}">
      <span class="tarjeta-explorar-img">
        <img src="${LG.img(it.img)}" alt="" loading="lazy" />
        <span class="lg-badge">${ETIQUETA_TIPO[it.tipo]}</span>
      </span>
      <h3>${LG.escapar(it.nombre)}</h3>
      <p>${LG.escapar(it.sub)}</p>
      ${LGT.rating(it.rating)}
      <span class="tarjeta-explorar-tags">${it.generos.map((g) => `<span>${g}</span>`).join("")}</span>
    </a>`;

  function pintar() {
    const lista = filtrar();
    // Sin filtros se muestran los 16 recomendados; con filtros, todos los resultados
    grilla.innerHTML = (hayFiltros() ? lista : lista.slice(0, RECOMENDADOS_VISIBLES)).map(tarjeta).join("");
    $("sin-resultados").classList.toggle("d-none", lista.length > 0);

    if (hayFiltros()) {
      $("titulo-resultados").textContent = estado.q.trim() ? `Resultados para "${estado.q.trim()}"` : "Resultados";
      $("subtitulo-resultados").textContent = `${lista.length} resultado${lista.length === 1 ? "" : "s"}`;
    } else {
      $("titulo-resultados").textContent = "Recomendado para vos";
      $("subtitulo-resultados").textContent = "Seleccionado en base a tus puntuaciones y escuchas recientes";
    }
    actualizarEtiquetas();

    // La URL queda sincronizada (se puede compartir o volver atrás)
    const params = new URLSearchParams();
    Object.entries(estado).forEach(([k, v]) => v && params.set(k, v));
    history.replaceState(null, "", location.pathname + (params.toString() ? "?" + params : "") + location.hash);
  }

  function actualizarEtiquetas() {
    const nombres = { genero: "Género", tipo: "Tipo", orden: "Ordenar" };
    document.querySelectorAll(".menu-filtro[data-filtro]").forEach((menu) => {
      const filtro = menu.dataset.filtro;
      const boton = menu.parentElement.querySelector(".btn-filtro");
      let elegido = null;
      menu.querySelectorAll("[data-valor]").forEach((op) => {
        const activo = op.dataset.valor === estado[filtro] && op.dataset.valor !== "";
        op.classList.toggle("active", activo);
        if (activo) elegido = op.textContent;
      });
      boton.querySelector("[data-etiqueta]").textContent = elegido || nombres[filtro];
      boton.classList.toggle("activo", !!elegido);
    });
  }

  document.querySelectorAll(".menu-filtro[data-filtro]").forEach((menu) => {
    menu.addEventListener("click", (e) => {
      const op = e.target.closest("[data-valor]");
      if (!op) return;
      estado[menu.dataset.filtro] = op.dataset.valor;
      pintar();
    });
  });

  buscador.value = estado.q;
  buscador.addEventListener("input", () => {
    estado.q = buscador.value;
    pintar();
  });
  $("form-explorar").addEventListener("submit", (e) => e.preventDefault());

  document.querySelector("[data-limpiar]").addEventListener("click", () => {
    Object.assign(estado, { q: "", genero: "", tipo: "", orden: "" });
    buscador.value = "";
    pintar();
  });

  // Playlists: se ven 4 y "Ver todas" muestra el resto
  const PLAYLISTS_VISIBLES = 4;
  const btnTodas = $("ver-todas-playlists");
  let todas = false;
  const pintarPlaylists = () => {
    const lista = todas ? LG_DATA.playlists : LG_DATA.playlists.slice(0, PLAYLISTS_VISIBLES);
    $("grilla-playlists").innerHTML = lista.map((p) => LGT.playlist(p, "explorar")).join("");
    $("grilla-playlists").querySelectorAll("[data-lista]").forEach(actualizarBotonLista);
    btnTodas.innerHTML = todas ? 'Ver menos <i class="bi bi-chevron-up"></i>' : 'Ver todas <i class="bi bi-chevron-right"></i>';
    btnTodas.setAttribute("aria-expanded", todas ? "true" : "false");
  };
  btnTodas.hidden = LG_DATA.playlists.length <= PLAYLISTS_VISIBLES;
  btnTodas.addEventListener("click", () => {
    todas = !todas;
    pintarPlaylists();
  });
  pintarPlaylists();

  pintar();
})();
