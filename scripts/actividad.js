/* =========================================================
   ACTIVIDAD: notificaciones de la comunidad + lo que el
   usuario hizo en el sitio (guardado en lg_actividad)
   ========================================================= */
(() => {
  const lista = document.getElementById("lista-actividad");

  // Ícono y color según el tipo de actividad
  const ICONOS = {
    seguidor: ["bi-person-plus", ""],
    seguidos: ["bi-person-plus", ""],
    like: ["bi-heart-fill", "rosa"],
    likes: ["bi-heart", ""],
    post: ["bi-pencil", ""],
    resena: ["bi-pencil", ""],
    aprobacion: ["bi-hand-thumbs-up", ""],
    puntuacion: ["bi-star-fill", "amarillo"],
    asistencias: ["bi-person-raised-hand", "rosa"],
    watchlist: ["bi-bookmark", ""],
    playlists: ["bi-music-note-list", ""],
  };

  // Notificaciones simuladas (como en el mockup)
  const notificaciones = [
    { tipo: "seguidor", avatar: "valentinamusic", titulo: "¡Tienes un nuevo seguidor!", detalle: "valentinamusic te empezó a seguir", hace: "hace 5 min" },
    { tipo: "like", avatar: "franco", titulo: 'A Franco le gustó "Blinding Lights"', detalle: "The Weeknd · After Hours", hace: "hace 12 min", link: "cancion.html?id=blinding-lights" },
    { tipo: "post", avatar: "personahumilde3", titulo: "PersonaHumilde3 publicó un nuevo post", detalle: 'Reseña de "Blinding Lights" — The Weeknd', hace: "hace 28 min", link: "comunidad.html#post-3" },
    { tipo: "aprobacion", avatar: "rockero99", titulo: "A 43 usuarios les gustó tu reseña", detalle: '"After Hours es una obra maestra..."', hace: "hace 1 h", link: "album.html?id=after-hours" },
    { tipo: "likes", titulo: 'Le diste me gusta a "Die For You" de The Weeknd', hace: "hace 2 h", link: "cancion.html?id=die-for-you" },
    { tipo: "puntuacion", titulo: 'Puntuaste "Bad Guy" de Billie Eilish', valor: 3, hace: "hace 2 h", link: "cancion.html?id=bad-guy" },
    { tipo: "like", avatarImg: "avatar/photo-1438761681033-6461ffad8d80.avif", titulo: 'A Los mas capitos les gustó "I Wanna Be Yours"', detalle: "Arctic Monkeys · AM", hace: "hace 3 h", link: "cancion.html?id=i-wanna-be-yours" },
    { tipo: "seguidor", avatar: "rockero99", titulo: "¡Tienes 2 nuevos seguidores!", detalle: "rockero99 y luna_sounds te siguieron", hace: "hace 5 h" },
    { tipo: "puntuacion", titulo: 'Puntuaste "After Hours" de The Weeknd', valor: 5, hace: "ayer", link: "album.html?id=after-hours" },
    { tipo: "resena", avatar: "sofiasounds", titulo: "sofiasounds publicó una nueva reseña", detalle: '"Happier Than Ever" — Billie Eilish', hace: "ayer", link: "comunidad.html#post-4" },
  ];

  const item = (n) => {
    const [icono, color] = ICONOS[n.tipo] || ["bi-bell", ""];
    const avatar = n.avatarImg ? LG.img(n.avatarImg) : n.avatar ? LG.img(LG.usuario(n.avatar).avatar) : "";
    const etiqueta = n.link ? "a" : "div";
    const estrellasTexto = n.valor
      ? `<span class="estrellas-texto">${n.valor} de 5 estrellas ${"⭐".repeat(n.valor)}</span>
         <span class="lg-estrellas">${LG.estrellas(n.valor)}</span>`
      : "";
    return `<li>
      <${etiqueta} class="item-actividad ${n.nueva ? "nueva" : ""}" ${n.link ? `href="./${n.link}"` : ""}>
        <span class="icono-actividad ${color}"><i class="bi ${icono}"></i></span>
        ${avatar ? `<img src="${avatar}" alt="" class="avatar-actividad" />` : ""}
        <span class="texto-actividad">
          <strong>${LG.escapar(n.titulo)}</strong>
          ${n.detalle ? `<small>${LG.escapar(n.detalle)}</small>` : ""}
          ${estrellasTexto}
        </span>
        <time>${n.hace}</time>
      </${etiqueta}>
    </li>`;
  };

  // Lo que hizo el usuario en el sitio aparece primero
  const propias = LG.leer("lg_actividad", []).map((a) => ({ ...a, hace: LG.hace(a.cuando), nueva: true }));
  lista.innerHTML = [...propias, ...notificaciones].map(item).join("");
})();
