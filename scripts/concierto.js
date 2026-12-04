/* =========================================================
   DETALLE DEL CONCIERTO  (concierto.html?id=the-weeknd-bsas)
   ========================================================= */
(() => {
  const c = LG.concierto(LG.param("id") || "the-weeknd-bsas");
  if (!c) {
    location.replace("./error404.html");
    return;
  }
  const $ = (id) => document.getElementById(id);
  const a = LG.artista(c.artistaId);
  document.title = `Listengram | ${a.nombre} en ${c.ciudad}`;

  $("concierto-img").src = LG.img(c.img);
  $("concierto-img").alt = `${a.nombre} en concierto`;
  $("concierto-artista").textContent = a.nombre;
  $("concierto-subtitulo").textContent = `${c.lugar} · ${c.ciudad}, ${c.pais}`;
  $("concierto-link-artista").href = `./artista.html?id=${a.id}`;
  $("concierto-fecha").textContent = LG.fecha(c.fecha);
  $("concierto-hora").textContent = `${c.hora} h`;
  $("concierto-precio").textContent = c.precio;
  $("concierto-lugar").textContent = c.lugar;
  $("concierto-direccion").textContent = c.direccion;
  $("concierto-mapa").src =
    "https://maps.google.com/maps?q=" + encodeURIComponent(`${c.lugar}, ${c.ciudad}`) + "&z=14&output=embed";

  const btn = $("btn-asistencia");
  btn.dataset.id = c.id;
  actualizarBotonLista(btn);

  // Setlist: canciones del artista + temas extra
  const propias = LG_DATA.canciones.filter((s) => s.artistaId === a.id).map((s) => s.titulo);
  const deAlbumes = LG_DATA.albumes
    .filter((al) => al.artistaId === a.id)
    .flatMap((al) => al.canciones.map((ref) => (LG.cancion(ref) ? LG.cancion(ref).titulo : ref)));
  const setlist = [...new Set(["Intro", ...propias, ...deAlbumes])];
  while (setlist.length < 10) setlist.push(`Tema sorpresa ${setlist.length}`);
  $("concierto-setlist").innerHTML = setlist
    .slice(0, 14)
    .map((t) => `<li>${LG.escapar(t)}</li>`)
    .join("");

  // Asistentes (simulado): usuarios de ejemplo + vos si confirmaste
  const pintarAsistentes = () => {
    const voy = LG.enLista("asistencias", c.id);
    const s = LG.sesion();
    const gente = LG_DATA.usuarios.slice(1, 9);
    let html = "";
    if (voy) {
      html += `<div class="asistente"><img src="${LG.img("usuario.png")}" alt="" />${s ? "@" + LG.escapar(s.usuario) : "Vos"}<small>¡Vas!</small></div>`;
    }
    html += gente
      .map((u) => `<div class="asistente"><img src="${LG.img(u.avatar)}" alt="" />@${u.id}</div>`)
      .join("");
    $("concierto-asistentes").innerHTML = html;
    $("concierto-cantidad").textContent = (c.asistentes + (voy ? 1 : 0)).toLocaleString("es-AR");
  };
  document.addEventListener("lg:lista", pintarAsistentes);
  pintarAsistentes();

  // Fotos de conciertos anteriores
  const fotos = [
    "theweeknd-conciertoarg.jpg",
    "theweeknd-conciertobr.jpg",
    "theweeknd-conciertomx.jpg",
    "proxconciertos/divididos-proxconciertos.jpg",
    "proxconciertos/arcticmonkeys-proxconcierto.jpg",
    "proxconciertos/taylorswift-proxconcierto.jpg",
  ];
  // El artista primero, luego el resto
  const propiasFotos = LG_DATA.conciertos.filter((x) => x.artistaId === a.id).map((x) => x.img);
  const galeria = [...new Set([...propiasFotos, ...fotos])].filter((f) => f !== c.img).slice(0, 6);
  $("concierto-galeria").innerHTML = galeria
    .map((f, i) => `<img src="${LG.img(f)}" alt="Foto de un concierto anterior ${i + 1}" loading="lazy" />`)
    .join("");

  // Otros conciertos
  $("otros-conciertos").innerHTML = LG_DATA.conciertos
    .filter((x) => x.id !== c.id)
    .slice(0, 4)
    .map((x) => {
      const ar = LG.artista(x.artistaId);
      return `<a class="mini-item" href="./concierto.html?id=${x.id}">
        <img src="${LG.img(x.img)}" alt="" />
        <span>${ar.nombre}<small>${x.ciudad} · ${LG.fecha(x.fecha)}</small></span></a>`;
    })
    .join("");
})();
