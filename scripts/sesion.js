/* Se carga en el <head> para marcar si hay una sesión iniciada
   antes de que se dibuje la página (evita parpadeos en el navbar). */
(function () {
  try {
    if (localStorage.getItem("lg_sesion")) {
      document.documentElement.classList.add("logueado");
    }
  } catch (e) {
    /* localStorage no disponible: se navega como invitado */
  }
})();
