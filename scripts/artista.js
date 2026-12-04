/* =========================================================
   DETALLE DEL ARTISTA  (artista.html?id=the-weeknd)
   ========================================================= */
(() => {
  const a = LG.artista(LG.param("id") || "the-weeknd");
  if (!a) {
    location.replace("./error404.html");
    return;
  }

  document.title = `Listengram | ${a.nombre}`;
  const $ = (id) => document.getElementById(id);

  $("artista-img").src = LG.img(a.img);
  $("artista-img").alt = a.nombre;
  $("artista-nombre").textContent = a.nombre;
  $("artista-generos").innerHTML = a.generos
    .map((g) => `<a class="genero-link" href="./explorar.html?genero=${encodeURIComponent(g)}"><span>${g}</span></a>`)
    .join("");
  $("artista-bio").textContent = a.bio;
  $("artista-rating").textContent = a.rating.toFixed(1);
  $("artista-resenas").textContent = `${"★".repeat(Math.round(a.rating))} ${a.resenas} reseñas`;
  $("artista-seguidores").textContent = LG.numero(a.seguidores);
  $("artista-inicio").textContent = a.inicio;
  $("artista-estrellas").textContent =
    "★".repeat(Math.round(a.rating)) + "☆".repeat(5 - Math.round(a.rating));

  // Seguir artista
  const seguir = $("btn-seguir");
  seguir.dataset.id = a.id;
  seguir.dataset.msgOn = `Ahora seguís a ${a.nombre}`;
  seguir.dataset.msgOff = `Dejaste de seguir a ${a.nombre}`;
  actualizarBotonLista(seguir);
  // Suma/resta el seguidor nuevo en el contador
  const contarSeguidores = () => {
    const extra = LG.enLista("seguidos", a.id) ? 1 : 0;
    $("artista-seguidores").textContent = LG.numero(a.seguidores + extra);
  };
  document.addEventListener("lg:lista", contarSeguidores);
  contarSeguidores();

  // Canciones populares
  let porRating = false;
  const canciones = LG_DATA.canciones.filter((c) => c.artistaId === a.id);
  const pintarCanciones = () => {
    const lista = [...canciones].sort((x, y) =>
      porRating ? y.rating - x.rating : y.popularidad - x.popularidad
    );
    $("artista-canciones").innerHTML = lista.length
      ? lista
          .map(
            (c) => `<a class="item-card" href="./cancion.html?id=${c.id}">
              <img src="${LG.img(c.img)}" alt="Portada ${LG.escapar(c.titulo)}" class="card-thumb" />
              <h3>${LG.escapar(c.titulo)}</h3>
              <p class="card-year">${c.duracion} · ${c.genero}</p>
              <p class="card-meta">${"★".repeat(Math.round(c.rating))} ${c.votos}</p>
            </a>`
          )
          .join("")
      : `<p class="biography">Todavía no hay canciones cargadas.</p>`;
  };
  $("ordenar-canciones").addEventListener("click", (e) => {
    porRating = !porRating;
    e.currentTarget.textContent = porRating ? "Ordenar por populares" : "Ordenar por rating";
    pintarCanciones();
  });
  pintarCanciones();

  // Álbumes
  const albumes = LG_DATA.albumes.filter((al) => al.artistaId === a.id);
  $("artista-albumes").innerHTML = albumes.length
    ? albumes
        .map(
          (al) => `<a class="item-card" href="./album.html?id=${al.id}">
            <img src="${LG.img(al.img)}" alt="Álbum ${LG.escapar(al.titulo)}" class="card-thumb" />
            <h3>${LG.escapar(al.titulo)}</h3>
            <p class="card-year">${al.anio}</p>
            <p class="card-meta">${"★".repeat(Math.round(al.rating))} ${al.rating.toFixed(1)}</p>
          </a>`
        )
        .join("")
    : `<p class="biography">Todavía no hay álbumes cargados.</p>`;

  // Conciertos próximos
  const conciertos = LG_DATA.conciertos.filter((c) => c.artistaId === a.id);
  $("artista-conciertos").innerHTML = conciertos.length
    ? conciertos
        .map(
          (c) => `<article class="concert-card">
            <a href="./concierto.html?id=${c.id}">
              <img src="${LG.img(c.img)}" alt="Concierto en ${c.ciudad}" class="concert-thumb" />
            </a>
            <div class="concert-details">
              <p class="concert-location">${c.ciudad}, ${c.pais}</p>
              <p class="concert-date">${LG.fecha(c.fecha)} · ${c.lugar}</p>
              <a href="./concierto.html?id=${c.id}" class="ver-concierto">Ver detalle <i class="bi bi-chevron-right"></i></a>
              <button type="button" class="interest-btn" data-lista="asistencias" data-id="${c.id}"
                data-on="✓ Asistencia confirmada" data-off="Confirmar asistencia"
                data-msg-on="¡Asistencia confirmada! Nos vemos en ${c.ciudad}" data-msg-off="Cancelaste tu asistencia">Confirmar asistencia</button>
            </div>
          </article>`
        )
        .join("")
    : `<p class="biography">No hay conciertos anunciados por ahora.</p>`;
  document.querySelectorAll("#artista-conciertos [data-lista]").forEach(actualizarBotonLista);

  montarResenas($("zona-resenas"), "artista", a.id);
})();
