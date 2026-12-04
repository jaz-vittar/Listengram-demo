/* =========================================================
   DETALLE DE LA CANCIÓN  (cancion.html?id=blinding-lights)
   ========================================================= */
(() => {
  const c = LG.cancion(LG.param("id") || "blinding-lights");
  if (!c) {
    location.replace("./error404.html");
    return;
  }
  const $ = (id) => document.getElementById(id);
  const artista = LG.artista(c.artistaId);
  const album = c.albumId ? LG.album(c.albumId) : null;
  document.title = `Listengram | ${c.titulo}`;

  $("cancion-portada").src = LG.img(c.img);
  $("cancion-portada").alt = `Portada de ${c.titulo}`;
  $("cancion-titulo").textContent = c.titulo;
  $("cancion-artista").textContent = LG.nombreArtista(c);
  if (artista) $("cancion-artista").href = `./artista.html?id=${artista.id}`;
  else $("cancion-artista").removeAttribute("href");
  $("cancion-estrellas").innerHTML = LG.estrellas(c.rating);
  $("cancion-duracion").textContent = c.duracion;
  $("cancion-genero").textContent = c.genero;
  $("cancion-rating").textContent = c.rating.toFixed(1);
  $("cancion-votos").textContent = c.votos;

  ["btn-escuchar-luego", "btn-like-cancion"].forEach((id) => {
    $(id).dataset.id = c.id;
    actualizarBotonLista($(id));
  });

  // Letra simulada (texto genérico, no es la letra real)
  const versos = [
    `[Verso 1]\nLas luces de la ciudad se encienden otra vez\nY en cada esquina escucho tu canción\nEl ritmo me lleva sin saber a dónde ir\nY el tiempo se detiene en esta habitación`,
    `[Estribillo]\n${c.titulo}, suena en mi cabeza\n${c.titulo}, no quiero que termine\nSubo el volumen, cierro los ojos\nY bailo hasta que salga el sol`,
    `[Verso 2]\nGuardé este momento en una melodía\nPara volver a él cuando te extrañe\nCada nota es un recuerdo que se queda\nY cada acorde, un lugar donde encontrarte`,
    `[Estribillo]\n${c.titulo}, suena en mi cabeza\n${c.titulo}, no quiero que termine\nSubo el volumen, cierro los ojos\nY bailo hasta que salga el sol`,
  ];
  $("cancion-letra").textContent = versos.join("\n\n");

  // Álbum
  if (album) {
    $("cancion-album").innerHTML = `<a class="mini-item" href="./album.html?id=${album.id}">
      <img src="${LG.img(album.img)}" alt="" />
      <span>${LG.escapar(album.titulo)}<small>${album.anio} · ${LG.nombreArtista(album)}</small></span></a>`;
  } else {
    $("tarjeta-album").remove();
  }

  // Canciones similares (mismo género)
  const similares = LG_DATA.canciones
    .filter((x) => x.genero === c.genero && x.id !== c.id)
    .sort((a, b) => b.popularidad - a.popularidad)
    .slice(0, 5);
  $("canciones-similares").innerHTML = similares
    .map(
      (x) => `<a class="mini-item" href="./cancion.html?id=${x.id}">
        <img src="${LG.img(x.img)}" alt="" />
        <span>${LG.escapar(x.titulo)}<small>${LG.escapar(LG.nombreArtista(x))}</small></span></a>`
    )
    .join("");

  montarResenas($("zona-resenas"), "cancion", c.id, "comentario");
})();
