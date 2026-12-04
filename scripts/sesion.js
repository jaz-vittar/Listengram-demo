/* Se carga en el <head>, antes de que se dibuje la página.
   Por ahora es una demo: se navega con una sesión de ejemplo ya iniciada,
   sin necesidad de loguearse. */
(function () {
  document.documentElement.classList.add("logueado");
  try {
    if (!localStorage.getItem("lg_sesion")) {
      localStorage.setItem("lg_sesion", JSON.stringify({ usuario: "jazy_ts.28", nombre: "Jazmín" }));
    }
  } catch (e) {
    /* localStorage no disponible: igual se usa la sesión de ejemplo */
  }
})();
