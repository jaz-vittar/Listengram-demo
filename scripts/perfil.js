/* =========================================================
   PERFIL DE USUARIO
   - Estadísticas semanales simuladas (pestaña "Estadísticas")
   - Muestra la descripción y ubicación guardadas en Configuración
   - Los botones "Ordenar por" de la pestaña Música funcionan
   ========================================================= */
(() => {
  const $ = (id) => document.getElementById(id);

  // Datos guardados desde la página de configuración
  const perfil = LG.leer("lg_perfil", null);
  if (perfil) {
    if (perfil.descripcion) $("perfil-descripcion").textContent = perfil.descripcion;
    if (perfil.pais) {
      $("perfil-ubicacion").textContent = perfil.provincia ? `${perfil.provincia}, ${perfil.pais}` : perfil.pais;
    }
  }

  // Estadísticas semanales
  graficoBarras($("perfil-grafico-semana"), [
    { etiqueta: "Lun", valor: 2.4 }, { etiqueta: "Mar", valor: 3.1 }, { etiqueta: "Mié", valor: 2.0 },
    { etiqueta: "Jue", valor: 3.6 }, { etiqueta: "Vie", valor: 4.2 }, { etiqueta: "Sáb", valor: 5.1 },
    { etiqueta: "Dom", valor: 3.3 },
  ], "h");
  graficoHorizontal($("perfil-grafico-generos"), [
    { etiqueta: "Pop", valor: 48 }, { etiqueta: "Indie", valor: 19 }, { etiqueta: "R&B", valor: 14 },
    { etiqueta: "Rock", valor: 12 }, { etiqueta: "Otros", valor: 7 },
  ]);

  // Pestaña Música: ordenar canciones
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

  // Abre una pestaña si viene en la URL: perfilusuario.html#tab-estadisticas
  if (location.hash.startsWith("#tab-")) {
    const boton = document.querySelector(`[data-bs-target="${location.hash}"]`);
    if (boton && window.bootstrap) bootstrap.Tab.getOrCreateInstance(boton).show();
  }
})();
