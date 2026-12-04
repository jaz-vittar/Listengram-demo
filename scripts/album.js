/* =========================================================
   DETALLE DEL ÁLBUM  (album.html?id=after-hours)
   ========================================================= */
(() => {
  const al = LG.album(LG.param("id") || "after-hours");
  if (!al) {
    location.replace("./error404.html");
    return;
  }
  const $ = (id) => document.getElementById(id);
  const artista = LG.artista(al.artistaId);
  document.title = `Listengram | ${al.titulo}`;

  $("album-portada").src = LG.img(al.img);
  $("album-portada").alt = `Portada de ${al.titulo}`;
  $("album-titulo").textContent = al.titulo;
  $("album-artista").textContent = LG.nombreArtista(al);
  $("album-artista").href = artista ? `./artista.html?id=${artista.id}` : "./explorar.html";
  $("album-estrellas").innerHTML = LG.estrellas(al.rating);
  $("album-anio").textContent = al.anio;
  $("album-cantidad").textContent = al.canciones.length;
  $("album-rating").textContent = al.rating.toFixed(1);
  $("album-genero").textContent = al.genero;

  ["btn-favorito-album", "btn-watchlist-album"].forEach((id) => {
    $(id).dataset.id = al.id;
    actualizarBotonLista($(id));
  });

  // Lista de temas: si la canción existe en el catálogo, se enlaza a su detalle
  $("album-temas").innerHTML = al.canciones
    .map((ref, i) => {
      const c = LG.cancion(ref);
      const titulo = c ? c.titulo : ref;
      const duracion = c ? c.duracion : `${3 + (i % 2)}:${String(10 + i * 7).slice(-2)}`;
      const nombre = c
        ? `<a class="titulo" href="./cancion.html?id=${c.id}">${LG.escapar(titulo)}</a>`
        : `<span class="titulo">${LG.escapar(titulo)}</span>`;
      return `<li><span class="numero">${i + 1}</span>${nombre}<span class="duracion">${duracion}</span></li>`;
    })
    .join("");

  // Otros álbumes del mismo artista
  const otros = LG_DATA.albumes.filter((x) => x.artistaId === al.artistaId && x.id !== al.id);
  $("mas-del-artista").innerHTML = otros.length
    ? otros
        .map(
          (x) => `<a class="mini-item" href="./album.html?id=${x.id}">
            <img src="${LG.img(x.img)}" alt="" />
            <span>${LG.escapar(x.titulo)}<small>${x.anio}</small></span></a>`
        )
        .join("")
    : `<p class="lg-subtitulo mb-0">No hay otros álbumes cargados.</p>`;

  montarResenas($("zona-resenas"), "album", al.id);
})();
