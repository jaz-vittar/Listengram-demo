/* =========================================================
   INICIO: artistas destacados, canciones y álbumes populares,
   géneros, playlists, recomendaciones y próximos conciertos
   ========================================================= */
(() => {
  const D = LG_DATA;
  const $ = (id) => document.getElementById(id);

  /* ---------- Artistas destacados (carrusel) ---------- */
  const destacados = [
    { id: "billie-eilish", img: "billie-banner.png" },
    { id: "the-weeknd", img: "theweeknd-banner.png" },
    { id: "arctic-monkeys", img: "articmonkeys-banner.jpg" },
    { id: "bad-bunny", img: "proxconciertos/badbunny-proxconcierto.jpg" },
    { id: "sabrina-carpenter", img: "proxconciertos/sabrinacarpenter-concierto.avif" },
  ];
  $("hero-slides").innerHTML = destacados
    .map(({ id, img }, i) => {
      const a = LG.artista(id);
      const perfil = LG.pagina("artista.html?id=" + id);
      return `<div class="carousel-item ${i === 0 ? "active" : ""}">
        <img src="${LG.img(img)}" alt="${LG.escapar(a.nombre)} en vivo" ${i ? 'loading="lazy"' : ""} />
        <div class="hero-contenido">
          <span class="lg-badge">Destacado</span>
          <h3>${LG.escapar(a.nombre)}</h3>
          <div class="hero-rating">
            <span class="lg-estrellas">${LG.estrellas(a.rating)}</span>
            <strong>${a.rating.toFixed(1)}</strong>
            <span>${a.resenas} reseñas</span>
          </div>
          <div class="hero-botones">
            <a href="${perfil}" class="btn-hero">Ver perfil</a>
            <a href="${perfil}#resenas" class="btn-hero borde"><i class="bi bi-star"></i>Puntuar</a>
          </div>
        </div>
      </div>`;
    })
    .join("");
  $("hero-indicadores").innerHTML = destacados
    .map((d, i) => `<button type="button" data-bs-target="#carrusel-artistas" data-bs-slide-to="${i}" ${i === 0 ? 'class="active" aria-current="true"' : ""} aria-label="Ver ${LG.artista(d.id).nombre}"></button>`)
    .join("");

  /* ---------- Canciones y álbumes populares ---------- */
  const porPopularidad = (a, b) => b.popularidad - a.popularidad;
  $("fila-canciones").innerHTML = [...D.canciones].sort(porPopularidad).slice(0, 8).map(LGT.cancion).join("");
  $("fila-albumes").innerHTML = [...D.albumes].sort(porPopularidad).slice(0, 8).map(LGT.album).join("");

  /* ---------- Géneros destacados (mosaico de portadas) ---------- */
  // Portadas extra para completar el mosaico de cada género
  const EXTRA = {
    "Hip-Hop": ["changes-2pac.jpg", "n-y-state-of-mind-nas.jpg", "sicko-mode-travis-scott-ft-drake.jpg", "fe-n-travis-scott-ft-playboi-carti.jpg"],
    "R&B": ["untitled-how-does-it-feel-d-angelo.jpg", "no-scrubs-tlc.jpg", "what-s-going-onmarvin-gaye.jpg", "i-will-always-love-you-whitney-houston.jpg"],
    Jazz: ["my-favorite-thingsjohn-coltrane.jpg", "round-midnightthelonious-monk.jpg", "sing-sing-singbenny-goodman.jpg", "fly-me-to-the-moonfrank-sinatra-con-count-basie.jpg"],
    Electrónica: ["bangarang-skrillex-ft-sirah.jpg", "strobe-deadmau5.jpg", "titanium-david-guetta-ft-sia.jpg", "midnight-city-m83.jpg"],
    Metal: ["slipknot-psychosocial.jpg", "ironmaiden-edhunter.jpg", "judaspriest-painkiller.jpg"],
    Reggaetón: ["dile-don-omar.jpg", "salgo-pa-la-calle-daddy-yankee-ft-trebol-clan.jpg"],
    Indie: ["modern-leper-frightened-rabbit.jpg", "stolen-dance-milky-chance.jpg", "riptide-vance-joy.jpg"],
    Rock: ["sweetchildomine-gunroses.jpg", "thebeatles-abbeyroad.jpg", "slipperywhenwet-bonjovi.jpg"],
    Pop: ["thriller-michael-jackson.jpg"],
  };
  const ORDEN = ["Hip-Hop", "R&B", "Jazz", "Pop", "Rock", "Electrónica", "Reggaetón", "Indie", "Metal"];
  const portadas = (g) => {
    const imgs = [...D.canciones, ...D.albumes].filter((x) => x.genero === g).map((x) => x.img).concat(EXTRA[g] || []);
    return [...new Set(imgs)].slice(0, 6);
  };
  const tarjetaGenero = (g) => `<article class="tarjeta-genero">
      <h3><span class="punto"></span>${g}</h3>
      <a class="mosaico" href="${LG.pagina("explorar.html?genero=" + encodeURIComponent(g))}" aria-label="Explorar ${g}">
        ${portadas(g).map((src) => `<img src="${LG.img(src)}" alt="" loading="lazy" />`).join("")}
      </a>
      <a class="btn-genero" href="${LG.pagina("explorar.html?genero=" + encodeURIComponent(g))}">Explorar ${g}</a>
    </article>`;

  // Cantidad de géneros por diapositiva según el ancho de pantalla
  const porDiapositiva = () => (window.innerWidth < 768 ? 1 : window.innerWidth < 992 ? 2 : 3);
  let actualPorDiapositiva = 0;
  const pintarGeneros = () => {
    const n = porDiapositiva();
    if (n === actualPorDiapositiva) return;
    actualPorDiapositiva = n;
    const grupos = [];
    for (let i = 0; i < ORDEN.length; i += n) grupos.push(ORDEN.slice(i, i + n));
    const carrusel = $("carrusel-generos");
    if (window.bootstrap) {
      const instancia = bootstrap.Carousel.getInstance(carrusel);
      if (instancia) instancia.dispose();
    }
    $("generos-slides").innerHTML = grupos
      .map((g, i) => `<div class="carousel-item ${i === 0 ? "active" : ""}"><div class="generos-grilla" style="--columnas:${n}">${g.map(tarjetaGenero).join("")}</div></div>`)
      .join("");
    $("generos-indicadores").innerHTML = grupos
      .map((g, i) => `<button type="button" data-bs-target="#carrusel-generos" data-bs-slide-to="${i}" ${i === 0 ? 'class="active" aria-current="true"' : ""} aria-label="Géneros ${g.join(", ")}"></button>`)
      .join("");
    if (window.bootstrap) bootstrap.Carousel.getOrCreateInstance(carrusel, { interval: 30000, ride: "carousel" }).cycle();
  };
  pintarGeneros();
  window.addEventListener("resize", pintarGeneros);
  // Las rayitas de arriba siguen a la diapositiva activa
  $("carrusel-generos").addEventListener("slide.bs.carousel", (e) => {
    $("generos-indicadores").querySelectorAll("button").forEach((b, i) => {
      b.classList.toggle("active", i === e.to);
      if (i === e.to) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
  });

  /* ---------- Playlists ---------- */
  $("fila-playlists").innerHTML = D.playlists.map((p) => LGT.playlist(p)).join("");

  /* ---------- Recomendado para vos ---------- */
  const recomendados = [
    ["starboy-song", "Basado en tus puntuaciones"],
    ["bad-guy", "En tu lista de favoritos"],
    ["i-wanna-be-yours", "Tu comunidad lo valora alto"],
    ["levitating", "Tendencia en tu red"],
    ["n95", "Tus amigos lo puntuaron"],
    ["espresso", "Popular esta semana"],
    ["die-with-a-smile", "Porque te gusta Lady Gaga"],
    ["someday", "Similar a lo que escuchás"],
  ];
  $("fila-recomendados").innerHTML = recomendados.map(([id, razon]) => LGT.recomendado(LG.cancion(id), razon)).join("");

  /* ---------- Próximos conciertos ---------- */
  $("fila-conciertos").innerHTML = [...D.conciertos]
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .slice(0, 10)
    .map((c) => LGT.concierto(c))
    .join("");

  document.querySelectorAll("main [data-lista]").forEach(actualizarBotonLista);
})();
