/* =========================================================
   PERFIL DE USUARIO: todos los botones funcionan
   - Seguir / Mensaje (abre el panel de mensajes desde el HTML)
   - "más" lleva a la pestaña correspondiente
   - Cargar actividad anterior
   - Ordenar por (Música y Reviews)
   - Me gusta / Comentar en reseñas
   - Agregar canción a la watchlist / quitar de likes
   ========================================================= */
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = LG.escapar;

  // Descripción guardada desde Configuración
  const perfil = LG.leer("lg_perfil", null);
  if (perfil && perfil.descripcion && $("perfil-descripcion")) $("perfil-descripcion").textContent = perfil.descripcion;

  // Abre una pestaña (con su botón de la barra de pestañas)
  const abrirTab = (selectorBoton) => {
    const boton = document.querySelector(selectorBoton);
    if (!boton || !window.bootstrap) return;
    bootstrap.Tab.getOrCreateInstance(boton).show();
    document.getElementById("profileTabs").scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /* ---------- Seguir ---------- */
  const btnSeguir = $("btn-seguir-perfil");
  const datoSeguidores = [...document.querySelectorAll(".perfil small.description")].find((s) => s.textContent.trim() === "Seguidores");
  const numSeguidores = datoSeguidores ? datoSeguidores.previousElementSibling : null;
  const base = numSeguidores ? parseInt(numSeguidores.textContent, 10) : 0;
  const pintarSeguir = () => {
    const sigo = LG.leer("lg_sigo_perfil", false);
    btnSeguir.textContent = sigo ? "Siguiendo" : "Seguir";
    btnSeguir.setAttribute("aria-pressed", sigo ? "true" : "false");
    btnSeguir.classList.toggle("activo", sigo);
    if (numSeguidores) numSeguidores.textContent = base + (sigo ? 1 : 0);
  };
  if (btnSeguir) {
    btnSeguir.addEventListener("click", () => {
      const sigo = !LG.leer("lg_sigo_perfil", false);
      LG.guardar("lg_sigo_perfil", sigo);
      pintarSeguir();
      LG.toast(sigo ? "Ahora seguís a este perfil" : "Dejaste de seguir este perfil", sigo ? "bi-person-check" : "bi-person-dash");
    });
    pintarSeguir();
  }

  /* ---------- "más" ---------- */
  document.querySelectorAll("[data-ir-tab]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      abrirTab(a.dataset.irTab);
    })
  );

  // Abre una pestaña si viene en la URL: perfilusuario.html#tab-reviews
  if (location.hash.startsWith("#tab-")) {
    const boton = document.querySelector(`[data-bs-target="${location.hash}"]`);
    if (boton && window.bootstrap) bootstrap.Tab.getOrCreateInstance(boton).show();
  }

  /* ---------- Cargar actividad anterior ---------- */
  const ANTERIOR = [
    ["escuchó y valoró", "Story of My Life", "One Direction", 5, "lun. 13 jul. 2026"],
    ["agregó a su lista", "Adore You", "Harry Styles", 0, "sáb. 11 jul. 2026"],
    ["escuchó", "Kill My Mind", "Louis Tomlinson", 0, "jue. 9 jul. 2026"],
    ["valoró", "Espresso", "Sabrina Carpenter", 4, "mar. 7 jul. 2026"],
    ["escuchó, valoró y reseñó", "Night Changes", "One Direction", 5, "dom. 5 jul. 2026"],
    ["escuchó", "Slow Hands", "Niall Horan", 0, "vie. 3 jul. 2026"],
  ];
  const tarjetaActividad = ([accion, cancion, artista, estrellas, fecha]) => `
    <div class="activity-card d-flex align-items-center justify-content-between p-3 rounded-3">
      <div class="d-flex align-items-center gap-2 flex-wrap">
        <span class="user-name fw-semibold">${esc(LG.sesion().usuario)}</span>
        <span class="activity-text">${accion}</span>
        <span class="song-title fw-semibold">${cancion}</span>
        <span class="datos">${artista}</span>
        ${estrellas ? `<div class="d-inline">
          <span class="star-green">${'<i class="bi bi-star-fill"></i>'.repeat(estrellas)}</span>${
            estrellas < 5 ? `<span class="star-gray">${'<i class="bi bi-star-fill"></i>'.repeat(5 - estrellas)}</span>` : ""
          }
        </div>` : ""}
      </div>
      <span class="datos">${fecha}</span>
    </div>`;
  const btnCargar = $("cargar-actividad");
  if (btnCargar) {
    const lista = document.querySelector("#tab-actividad section .d-flex.flex-column");
    let cargadas = 0;
    btnCargar.addEventListener("click", () => {
      const tanda = ANTERIOR.slice(cargadas, cargadas + 3);
      lista.insertAdjacentHTML("beforeend", tanda.map(tarjetaActividad).join(""));
      cargadas += tanda.length;
      if (cargadas >= ANTERIOR.length) {
        btnCargar.disabled = true;
        btnCargar.textContent = "No hay más actividad";
      }
    });
  }

  /* ---------- Música: ordenar canciones ---------- */
  const grilla = document.querySelector("#tab-musica .grid-canciones");
  const botones = document.querySelectorAll("#tab-musica .btn-sort");
  if (grilla && botones.length) {
    const tarjetas = [...grilla.children];
    tarjetas.forEach((t, i) => (t.dataset.orden = i));
    const rating = (t) => t.querySelectorAll(".star-green").length;
    const nombre = (t) => (t.querySelector(".fw-semibold") || {}).textContent || "";
    botones.forEach((b) =>
      b.addEventListener("click", () => {
        botones.forEach((x) => x.classList.toggle("active", x === b));
        const criterio = b.textContent.trim().toLowerCase();
        const ordenadas = [...tarjetas].sort((a, c) => {
          if (criterio.startsWith("valor")) return rating(c) - rating(a);
          if (criterio.startsWith("nombre")) return nombre(a).localeCompare(nombre(c), "es");
          return a.dataset.orden - c.dataset.orden;
        });
        ordenadas.forEach((t) => grilla.appendChild(t));
      })
    );
  }

  /* ---------- Reviews: ordenar (el botón va alternando el criterio) ---------- */
  const tabReviews = $("tab-reviews");
  const btnOrdenReviews = tabReviews && tabReviews.querySelector(".btn-sort");
  if (btnOrdenReviews) {
    const resenias = [...tabReviews.children].filter((el) => el.querySelector(".descrip-review"));
    resenias.forEach((r, i) => {
      r.dataset.orden = i;
      r.dataset.estrellas = r.querySelectorAll(".star-green .bi-star-fill").length;
    });
    const CRITERIOS = ["Más reciente", "Mejor valoradas", "Más antiguas"];
    let actual = 0;
    btnOrdenReviews.addEventListener("click", () => {
      actual = (actual + 1) % CRITERIOS.length;
      btnOrdenReviews.textContent = CRITERIOS[actual];
      const ordenadas = [...resenias].sort((a, b) => {
        if (actual === 1) return b.dataset.estrellas - a.dataset.estrellas || a.dataset.orden - b.dataset.orden;
        if (actual === 2) return b.dataset.orden - a.dataset.orden;
        return a.dataset.orden - b.dataset.orden;
      });
      // Cada reseña va seguida de su separador
      ordenadas.forEach((r) => {
        const hr = r.nextElementSibling && r.nextElementSibling.tagName === "HR" ? r.nextElementSibling : null;
        tabReviews.appendChild(r);
        if (hr) tabReviews.appendChild(hr);
      });
    });
  }

  /* ---------- Me gusta / Comentar en reseñas ---------- */
  document.querySelectorAll(".btn-review-like").forEach((btn) => {
    const base = Number(btn.dataset.likes);
    btn.addEventListener("click", () => {
      const activo = !btn.classList.contains("activo");
      btn.classList.toggle("activo", activo);
      btn.setAttribute("aria-pressed", activo ? "true" : "false");
      btn.textContent = `${activo ? "♥" : "♡"} Me gusta · ${base + (activo ? 1 : 0)}`;
    });
  });

  document.querySelectorAll(".btn-review-comentar").forEach((btn) => {
    btn.addEventListener("click", () => {
      const contenedor = btn.parentElement.parentElement;
      let form = contenedor.querySelector(".form-comentario-review");
      if (form) {
        form.querySelector("input").focus();
        return;
      }
      btn.parentElement.insertAdjacentHTML(
        "afterend",
        `<form class="form-comentario-review">
          <input type="text" maxlength="200" placeholder="Escribí un comentario..." aria-label="Escribí un comentario" required />
          <button type="submit" class="btn btn-sort active">Publicar</button>
        </form>`
      );
      form = contenedor.querySelector(".form-comentario-review");
      const input = form.querySelector("input");
      input.focus();
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const texto = input.value.trim();
        if (!texto) return input.focus();
        form.insertAdjacentHTML(
          "beforebegin",
          `<p class="comentario-review"><strong>@${esc(LG.sesion().usuario)}</strong> ${esc(texto)}</p>`
        );
        input.value = "";
        LG.toast("Comentario publicado", "bi-chat");
      });
    });
  });

  /* ---------- Likes: quitar una canción ---------- */
  const contadorLikes = document.querySelector("#tab-likes .text-review");
  document.querySelectorAll(".btn-quitar-like").forEach((btn) =>
    btn.addEventListener("click", () => {
      const tarjeta = btn.closest(".item-card");
      const nombre = tarjeta.querySelector(".fw-semibold").textContent.trim();
      tarjeta.remove();
      if (contadorLikes) {
        const n = parseInt(contadorLikes.textContent, 10) - 1;
        contadorLikes.textContent = `${n} canciones que te gustaron`;
      }
      LG.toast(`Quitaste «${esc(nombre)}» de tus me gusta`, "bi-heart");
    })
  );

  /* ---------- Watchlist: agregar canción ---------- */
  const grillaWatch = document.querySelector("#tab-watchlist .grid-canciones");
  const contadorWatch = document.querySelector("#tab-watchlist .text-review");
  const formAgregar = $("form-agregar-cancion");
  if (grillaWatch && formAgregar) {
    const baseWatch = parseInt(contadorWatch.textContent, 10) || grillaWatch.children.length;
    const etiqueta = (c) => `${c.titulo} — ${LG.nombreArtista(c)}`;
    $("lista-canciones-watchlist").innerHTML = LG_DATA.canciones.map((c) => `<option value="${esc(etiqueta(c))}"></option>`).join("");

    const tarjetaWatch = (c) => {
      const q = encodeURIComponent(`${c.titulo} ${LG.nombreArtista(c)}`);
      return `<div class="item-card">
        <div class="img-wrapper position-relative overflow-hidden rounded">
          <img src="${LG.img(c.img)}" class="img-fluid" alt="Portada" />
          <div class="overlay overlay-center">
            <div class="music">
              <a href="https://open.spotify.com/search/${q}" target="_blank" rel="noopener" class="btn btn-outline-secondary" aria-label="Escuchar en Spotify">
                <i class="bi bi-spotify"></i>
              </a>
              <a href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener" class="btn btn-outline-secondary" aria-label="Ver en YouTube">
                <i class="bi bi-youtube"></i>
              </a>
            </div>
          </div>
        </div>
        <span class="fw-semibold d-block mt-2">${esc(c.titulo)}</span>
        <small class="datos d-block">${esc(LG.nombreArtista(c))}</small>
      </div>`;
    };

    const pintarWatch = () => {
      const ids = LG.leer("lg_watchlist_perfil", []);
      grillaWatch.querySelectorAll("[data-agregada]").forEach((el) => el.remove());
      ids.forEach((id) => {
        const c = LG.cancion(id);
        if (!c) return;
        grillaWatch.insertAdjacentHTML("afterbegin", tarjetaWatch(c));
        grillaWatch.firstElementChild.dataset.agregada = id;
      });
      contadorWatch.textContent = `${baseWatch + ids.length} canciones en tu lista`;
    };
    pintarWatch();

    const input = $("buscar-cancion-watchlist");
    formAgregar.addEventListener("submit", (e) => {
      e.preventDefault();
      const valor = input.value.trim().toLowerCase();
      const cancion = LG_DATA.canciones.find((c) => etiqueta(c).toLowerCase() === valor || c.titulo.toLowerCase() === valor);
      input.classList.toggle("is-invalid", !cancion);
      if (!cancion) return input.focus();
      const ids = LG.leer("lg_watchlist_perfil", []);
      if (ids.includes(cancion.id)) {
        LG.toast(`«${esc(cancion.titulo)}» ya está en tu watchlist`, "bi-info-circle");
      } else {
        ids.push(cancion.id);
        LG.guardar("lg_watchlist_perfil", ids);
        pintarWatch();
        LG.toast(`Agregaste «${esc(cancion.titulo)}» a tu watchlist`, "bi-bookmark-plus");
      }
      formAgregar.reset();
      input.classList.remove("is-invalid");
      bootstrap.Modal.getOrCreateInstance($("modal-agregar-cancion")).hide();
    });
    input.addEventListener("input", () => input.classList.remove("is-invalid"));
  }
})();
