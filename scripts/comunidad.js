/* =========================================================
   COMUNIDAD: publicaciones, me gusta, comentarios, guardar,
   compartir, filtro por hashtag y nuevas publicaciones
   ========================================================= */
(() => {
  const $ = (id) => document.getElementById(id);
  const feed = $("feed");
  const estado = { orden: "recientes", tag: LG.param("tag") || "" };
  const abiertos = new Set(); // publicaciones con los comentarios abiertos

  const yo = () => (LG.sesion() ? LG.sesion().usuario : "invitado");
  const propias = () => LG.leer("lg_posts", []);
  const comentariosExtra = (id) => LG.leer("lg_comentarios_" + id, []);

  // Publicaciones base + las del usuario (con fecha real)
  const todas = () => [
    ...propias().map((p) => ({ ...p, propia: true, minutos: (Date.now() - p.cuando) / 60000, hace: LG.hace(p.cuando) })),
    ...LG_DATA.publicaciones,
  ];

  /* ---------- Partes de una publicación ---------- */
  const adjunto = (a) => {
    if (a.tipo === "playlist") {
      const p = LG_DATA.playlists.find((x) => x.id === a.id);
      if (!p) return "";
      return `<button type="button" class="adjunto" data-playlist="${p.id}">
        <img src="${LG.img(p.img)}" alt="" />
        <span><strong>${LG.escapar(p.nombre)} ✨</strong><small>${p.total} canciones · Playlist</small></span>
        <i class="bi bi-music-note-list"></i>
      </button>`;
    }
    const item = a.tipo === "album" ? LG.album(a.id) : LG.cancion(a.id);
    if (!item) return "";
    return `<a class="adjunto" href="${LG.pagina(a.tipo + ".html?id=" + a.id)}">
      <img src="${LG.img(item.img)}" alt="" />
      <span><strong>${LG.escapar(a.titulo || item.titulo)}</strong><small>${LG.escapar(a.subtitulo || LG.nombreArtista(item))}</small></span>
      <i class="bi bi-music-note"></i>
    </a>`;
  };

  const comentarios = (p) => {
    const lista = [...p.comentarios, ...comentariosExtra(p.id)];
    return `<div class="post-comentarios" ${abiertos.has(String(p.id)) ? "" : "hidden"}>
      ${lista.map((c) => {
        const u = LG.usuario(c.usuarioId);
        return `<div class="comentario">
          <img src="${LG.img(u.avatar)}" alt="" />
          <div><strong>${LG.escapar(u.nombre)}</strong><p>${LG.escapar(c.texto)}</p></div>
        </div>`;
      }).join("") || '<p class="sin-comentarios">Todavía no hay comentarios. ¡Sé el primero!</p>'}
      <form class="form-comentario" data-post="${p.id}" novalidate>
        <input type="text" class="form-control lg-input" placeholder="Escribí un comentario..." maxlength="300" aria-label="Escribí un comentario" required minlength="2" />
        <button type="submit" class="btn-enviar-comentario" aria-label="Comentar"><i class="bi bi-send"></i></button>
      </form>
    </div>`;
  };

  const publicacion = (p) => {
    const u = LG.usuario(p.usuarioId === "yo" ? yo() : p.usuarioId);
    const nombre = p.propia ? (LG.sesion() ? LG.sesion().nombre || u.nombre : "Vos") : u.nombre;
    const avatar = p.propia ? LG.img("user.png") : LG.img(u.avatar);
    const megusta = LG.enLista("likes_posts", String(p.id));
    const totalComentarios = p.comentarios.length + comentariosExtra(p.id).length;
    const adjuntos = (p.adjuntos || []).map(adjunto).join("");
    return `<article class="post" id="post-${p.id}">
      <div class="post-cabecera">
        <img src="${avatar}" alt="" class="post-avatar" />
        <div>
          <strong>${LG.escapar(nombre)}</strong>
          <small>${p.hace}</small>
        </div>
        <div class="dropdown ms-auto">
          <button type="button" class="btn-post-menu" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Más opciones">
            <i class="bi bi-three-dots"></i>
          </button>
          <ul class="dropdown-menu dropdown-menu-end menu-post">
            <li><button type="button" class="dropdown-item" data-accion="copiar" data-post="${p.id}"><i class="bi bi-link-45deg"></i>Copiar enlace</button></li>
            ${p.propia
              ? `<li><button type="button" class="dropdown-item text-danger" data-accion="borrar" data-post="${p.id}"><i class="bi bi-trash"></i>Eliminar</button></li>`
              : `<li><button type="button" class="dropdown-item" data-accion="reportar" data-post="${p.id}"><i class="bi bi-flag"></i>Reportar</button></li>`}
          </ul>
        </div>
      </div>
      <p class="post-texto">${LG.escapar(p.texto)}</p>
      ${p.img ? `<img src="${p.img.startsWith("data:") ? p.img : LG.img(p.img)}" alt="Imagen de la publicación" class="post-imagen" />` : ""}
      ${p.tags && p.tags.length ? `<div class="post-tags">${p.tags.map((t) => `<button type="button" data-tag="${LG.escapar(t)}">#${LG.escapar(t)}</button>`).join("")}</div>` : ""}
      ${adjuntos ? `<div class="post-adjuntos ${p.adjuntos.length > 1 ? "dos" : ""}">${adjuntos}</div>` : ""}
      <div class="post-acciones">
        <button type="button" class="accion ${megusta ? "activo" : ""}" data-accion="like" data-post="${p.id}" aria-pressed="${megusta}" aria-label="Me gusta">
          <i class="bi ${megusta ? "bi-heart-fill" : "bi-heart"}"></i>${p.likes + (megusta ? 1 : 0)}
        </button>
        <button type="button" class="accion" data-accion="comentarios" data-post="${p.id}" aria-expanded="${abiertos.has(String(p.id))}">
          <i class="bi bi-chat-square"></i>${totalComentarios} comentario${totalComentarios === 1 ? "" : "s"}
        </button>
        <span class="ms-auto"></span>
        <button type="button" class="accion" data-lista="guardados" data-id="post-${p.id}" data-on="Guardado" data-off="Guardar"
          data-msg-on="Guardaste la publicación">
          <i class="bi bi-bookmark"></i><span data-texto>Guardar</span>
        </button>
        <button type="button" class="accion" data-accion="compartir" data-post="${p.id}" aria-label="Compartir"><i class="bi bi-share"></i></button>
        <button type="button" class="accion ver-publicacion" data-accion="comentarios" data-post="${p.id}">
          Ver publicación<i class="bi bi-chevron-right"></i>
        </button>
      </div>
      ${comentarios(p)}
    </article>`;
  };

  /* ---------- Pintar el feed ---------- */
  function pintar() {
    let lista = todas();
    if (estado.tag) lista = lista.filter((p) => (p.tags || []).some((t) => t.toLowerCase() === estado.tag.toLowerCase()));
    if (estado.orden === "populares") {
      const puntos = (p) => p.likes + (LG.enLista("likes_posts", String(p.id)) ? 1 : 0);
      lista.sort((a, b) => puntos(b) - puntos(a));
    } else {
      lista.sort((a, b) => a.minutos - b.minutos);
    }
    feed.innerHTML = lista.map(publicacion).join("") ||
      `<p class="fila-vacia">No hay publicaciones con #${LG.escapar(estado.tag)}.</p>`;
    feed.querySelectorAll("[data-lista]").forEach(actualizarBotonLista);
    $("filtro-tag").innerHTML = estado.tag
      ? `<button type="button" class="chip-tag" data-quitar-tag>#${LG.escapar(estado.tag)} <i class="bi bi-x"></i></button>`
      : "";
  }

  /* ---------- Orden y filtro por hashtag ---------- */
  document.querySelectorAll("#orden-publicaciones button").forEach((b) =>
    b.addEventListener("click", () => {
      document.querySelectorAll("#orden-publicaciones button").forEach((x) => {
        x.classList.toggle("activo", x === b);
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      estado.orden = b.dataset.orden;
      pintar();
    })
  );

  document.addEventListener("click", (e) => {
    const tag = e.target.closest("[data-tag]");
    if (tag) {
      estado.tag = tag.dataset.tag;
      pintar();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (e.target.closest("[data-quitar-tag]")) {
      estado.tag = "";
      pintar();
    }
  });

  /* ---------- Acciones de cada publicación ---------- */
  feed.addEventListener("click", (e) => {
    const b = e.target.closest("[data-accion]");
    if (!b) return;
    const id = b.dataset.post;
    const accion = b.dataset.accion;

    if (accion === "like") {
      const activo = LG.alternarLista("likes_posts", id);
      if (activo) {
        const p = todas().find((x) => String(x.id) === id);
        LG.registrarActividad({ tipo: "likes", titulo: `Te gustó la publicación de ${LG.usuario(p.usuarioId).nombre}` });
      }
      pintar();
    } else if (accion === "comentarios") {
      if (abiertos.has(id)) abiertos.delete(id);
      else abiertos.add(id);
      pintar();
      if (abiertos.has(id)) $("post-" + id).querySelector(".form-comentario input").focus({ preventScroll: true });
    } else if (accion === "compartir" || accion === "copiar") {
      const url = location.origin + location.pathname + "#post-" + id;
      if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
      LG.toast("Copiamos el enlace de la publicación", "bi-link-45deg");
    } else if (accion === "reportar") {
      LG.toast("Gracias, vamos a revisar la publicación", "bi-flag");
    } else if (accion === "borrar") {
      LG.guardar("lg_posts", propias().filter((p) => String(p.id) !== id));
      LG.toast("Eliminaste tu publicación", "bi-trash");
      pintar();
    }
  });

  // Nuevo comentario
  feed.addEventListener("submit", (e) => {
    const form = e.target.closest(".form-comentario");
    if (!form) return;
    e.preventDefault();
    const input = form.querySelector("input");
    const texto = input.value.trim();
    if (texto.length < 2) {
      input.classList.add("is-invalid");
      return;
    }
    const id = form.dataset.post;
    const lista = comentariosExtra(id);
    lista.push({ usuarioId: yo(), texto });
    LG.guardar("lg_comentarios_" + id, lista);
    abiertos.add(id);
    pintar();
    LG.toast("Publicaste tu comentario", "bi-chat-square-text");
  });

  /* ---------- Nueva publicación ---------- */
  const form = $("form-publicar");
  const texto = $("texto-publicacion");
  const tags = $("tags-publicacion");
  const imagen = $("imagen-publicacion");
  const vista = $("vista-imagen");
  let imagenDatos = "";

  $("adjunto-publicacion").innerHTML += [...LG_DATA.canciones]
    .sort((a, b) => a.titulo.localeCompare(b.titulo, "es"))
    .map((c) => `<option value="${c.id}">${LG.escapar(c.titulo)} — ${LG.escapar(LG.nombreArtista(c))}</option>`)
    .join("");

  texto.addEventListener("input", () => {
    $("contador-publicacion").textContent = `${texto.value.length}/500`;
    if (texto.classList.contains("is-invalid")) texto.classList.toggle("is-invalid", texto.value.trim().length < 5);
  });

  const leerTags = () => tags.value.split(/[\s,]+/).map((t) => t.replace(/^#/, "")).filter(Boolean);
  const tagsValidos = () => {
    const lista = leerTags();
    return lista.length <= 5 && lista.every((t) => /^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9_]{2,30}$/.test(t));
  };

  imagen.addEventListener("change", () => {
    const archivo = imagen.files[0];
    imagenDatos = "";
    vista.hidden = true;
    imagen.classList.remove("is-invalid");
    if (!archivo) return;
    if (!archivo.type.startsWith("image/") || archivo.size > 1024 * 1024) {
      imagen.classList.add("is-invalid");
      imagen.value = "";
      return;
    }
    const lector = new FileReader();
    lector.onload = () => {
      imagenDatos = lector.result;
      vista.src = imagenDatos;
      vista.hidden = false;
    };
    lector.readAsDataURL(archivo);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const okTexto = texto.value.trim().length >= 5;
    const okTags = tagsValidos();
    texto.classList.toggle("is-invalid", !okTexto);
    tags.classList.toggle("is-invalid", !okTags);
    if (!okTexto || !okTags) return;

    const cancion = $("adjunto-publicacion").value;
    const nueva = {
      id: "p" + Date.now(),
      usuarioId: "yo",
      cuando: Date.now(),
      texto: texto.value.trim(),
      tags: leerTags(),
      adjuntos: cancion ? [{ tipo: "cancion", id: cancion }] : [],
      img: imagenDatos,
      likes: 0,
      comentarios: [],
    };
    const lista = propias();
    lista.unshift(nueva);
    try {
      LG.guardar("lg_posts", lista);
    } catch (err) {
      nueva.img = "";
    }
    LG.registrarActividad({ tipo: "post", titulo: "Publicaste en la comunidad", detalle: nueva.texto.slice(0, 60) });
    bootstrap.Modal.getOrCreateInstance($("modal-publicar")).hide();
    form.reset();
    imagenDatos = "";
    vista.hidden = true;
    $("contador-publicacion").textContent = "0/500";
    estado.orden = "recientes";
    estado.tag = "";
    document.querySelectorAll("#orden-publicaciones button").forEach((x) => x.classList.toggle("activo", x.dataset.orden === "recientes"));
    pintar();
    LG.toast("¡Tu publicación ya está en la comunidad!", "bi-send-check");
  });

  pintar();

  // Si se llega con #post-3 se abre esa publicación
  if (location.hash.startsWith("#post-")) {
    const el = document.querySelector(location.hash);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }
})();
