/* =========================================================
   CONCIERTOS: próximos, de tus artistas favoritos y según
   tu ubicación. El buscador filtra las tres filas.
   ========================================================= */
(() => {
  const $ = (id) => document.getElementById(id);
  const PAISES = { Argentina: "AR", Brasil: "BR", Chile: "CL", Colombia: "CO", España: "ES", México: "MX", Perú: "PE", Uruguay: "UY" };
  const ordenados = [...LG_DATA.conciertos].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const buscador = $("buscador-conciertos");
  buscador.value = LG.param("q") || "";

  const normalizar = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const coincide = (c) => {
    const q = normalizar(buscador.value.trim());
    if (!q) return true;
    const a = LG.artista(c.artistaId);
    return normalizar(`${a ? a.nombre : ""} ${c.ciudad} ${c.lugar} ${c.pais}`).includes(q);
  };

  const pintarFila = (id, lista, vacio, corta = false) => {
    const filtrada = lista.filter(coincide);
    $(id).innerHTML = filtrada.length
      ? filtrada.map((c) => LGT.concierto(c, corta)).join("")
      : `<p class="fila-vacia">${buscador.value.trim() ? "No hay conciertos que coincidan con tu búsqueda." : vacio}</p>`;
    // "Ver todos" solo tiene sentido si hay más de una fila de tarjetas
    const boton = document.querySelector(`[data-expandir="${id}"]`);
    if (boton) boton.hidden = filtrada.length < 2;
  };

  function pintar() {
    pintarFila("fila-proximos", ordenados, "No hay conciertos próximos.");

    const seguidos = LG.leer("lg_seguidos", []);
    pintarFila(
      "fila-favoritos",
      ordenados.filter((c) => seguidos.includes(c.artistaId)),
      `Todavía no seguís artistas con conciertos. <a href="./explorar.html?tipo=artista">Descubrí artistas</a>`,
      true
    );

    const pais = LG.leer("lg_pais", "Argentina");
    const codigo = PAISES[pais];
    $("texto-ubicacion").innerHTML = `<i class="bi bi-geo-alt"></i> ${LG.escapar(pais)} · <a href="./pagconfiguracion.html">Cambiar</a>`;
    pintarFila(
      "fila-ubicacion",
      ordenados.filter((c) => c.pais === codigo),
      `No hay conciertos anunciados en ${LG.escapar(pais)} por ahora.`,
      true
    );
    document.querySelectorAll("main [data-lista]").forEach(actualizarBotonLista);
  }

  buscador.addEventListener("input", pintar);
  $("form-conciertos").addEventListener("submit", (e) => e.preventDefault());

  // Si deja de seguir a un artista desde otra parte, se actualiza la fila
  document.addEventListener("lg:lista", (e) => e.detail.lista === "seguidos" && pintar());

  // "Ver todos": la fila pasa de deslizarse a mostrarse completa
  document.querySelectorAll("[data-expandir]").forEach((b) =>
    b.addEventListener("click", () => {
      const fila = $(b.dataset.expandir);
      const abierta = fila.classList.toggle("expandida");
      b.setAttribute("aria-expanded", abierta);
      b.querySelector("span").textContent = abierta ? "Ver menos" : "Ver todos";
      b.querySelector(".bi").className = abierta ? "bi bi-chevron-up" : "bi bi-chevron-right";
    })
  );

  pintar();
})();
