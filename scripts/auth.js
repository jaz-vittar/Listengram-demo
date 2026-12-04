/* =========================================================
   LOGIN Y REGISTRO (simulados con localStorage)
   ========================================================= */
(() => {
  const $ = (id) => document.getElementById(id);

  const PROVINCIAS = {
    Argentina: ["Buenos Aires", "CABA", "Catamarca", "Chaco", "Chubut", "Córdoba", "Corrientes", "Entre Ríos", "Formosa", "Jujuy", "La Pampa", "La Rioja", "Mendoza", "Misiones", "Neuquén", "Río Negro", "Salta", "San Juan", "San Luis", "Santa Cruz", "Santa Fe", "Santiago del Estero", "Tierra del Fuego", "Tucumán"],
    Bolivia: ["La Paz", "Santa Cruz", "Cochabamba", "Chuquisaca", "Potosí", "Oruro", "Tarija", "Beni", "Pando"],
    Chile: ["Región Metropolitana", "Valparaíso", "Biobío", "Antofagasta", "Coquimbo", "Araucanía", "Los Lagos", "Maule"],
    Colombia: ["Bogotá D.C.", "Antioquia", "Valle del Cauca", "Atlántico", "Santander", "Bolívar", "Cundinamarca"],
    España: ["Madrid", "Cataluña", "Andalucía", "Comunidad Valenciana", "País Vasco", "Galicia", "Castilla y León"],
    México: ["Ciudad de México", "Jalisco", "Nuevo León", "Puebla", "Estado de México", "Yucatán", "Querétaro"],
    Paraguay: ["Asunción", "Central", "Alto Paraná", "Itapúa", "Caaguazú"],
    Perú: ["Lima", "Arequipa", "Cusco", "La Libertad", "Piura", "Lambayeque"],
    Uruguay: ["Montevideo", "Canelones", "Maldonado", "Colonia", "Salto", "Paysandú"],
    Venezuela: ["Distrito Capital", "Miranda", "Zulia", "Carabobo", "Lara", "Aragua"],
  };

  // Usuarios registrados (simulado) + cuenta demo
  const usuarios = () => {
    const lista = LG.leer("lg_usuarios", []);
    if (!lista.some((u) => u.usuario === "jazy_ts.28")) {
      lista.push({ usuario: "jazy_ts.28", email: "jazy@listengram.com", password: "listengram", nombre: "Jazmín", pais: "Argentina", provincia: "Tucumán" });
    }
    return lista;
  };

  // Botones de "ver contraseña"
  document.querySelectorAll("[data-ver]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = $(btn.dataset.ver);
      const ver = input.type === "password";
      input.type = ver ? "text" : "password";
      btn.querySelector("i").className = ver ? "bi bi-eye" : "bi bi-eye-slash";
      btn.setAttribute("aria-label", ver ? "Ocultar contraseña" : "Mostrar contraseña");
    });
  });

  const sinArroba = (v) => v.trim().replace(/^@/, "");

  const marcar = (input, valido) => {
    input.classList.toggle("is-invalid", !valido);
    input.classList.toggle("is-valid", valido);
    return valido;
  };

  const irAlInicio = () => setTimeout(() => (location.href = "../index.html"), 900);

  /* ===================== LOGIN ===================== */
  const formLogin = $("form-login");
  if (formLogin) {
    // Demo: no se validan los campos, se entra directo al inicio
    formLogin.addEventListener("submit", (e) => {
      e.preventDefault();
      const dato = sinArroba($("usuario").value);
      const cuenta = dato && usuarios().find((u) => u.usuario.toLowerCase() === dato.toLowerCase() || u.email.toLowerCase() === dato.toLowerCase());
      const datos = cuenta
        ? { usuario: cuenta.usuario, nombre: cuenta.nombre }
        : dato && !dato.includes("@")
        ? { usuario: dato, nombre: dato }
        : { usuario: "jazy_ts.28", nombre: "Jazmín" };
      LG.iniciarSesion(datos);
      LG.toast(`¡Hola, ${LG.escapar(datos.nombre)}! Iniciaste sesión`, "bi-person-check");
      irAlInicio();
    });

    $("login-google").addEventListener("click", () => {
      LG.iniciarSesion({ usuario: "usuario.google", nombre: "Usuario de Google" });
      LG.toast("Iniciaste sesión con Google (simulado)", "bi-google");
      irAlInicio();
    });

    const formRecuperar = $("form-recuperar");
    formRecuperar.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = $("email-recuperar");
      if (!marcar(email, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim()))) return;
      bootstrap.Modal.getOrCreateInstance($("modal-recuperar")).hide();
      LG.toast(`Te enviamos un enlace a ${LG.escapar(email.value.trim())}`, "bi-envelope-check");
      formRecuperar.reset();
      email.classList.remove("is-valid");
    });
  }

  /* ===================== REGISTRO ===================== */
  const formRegistro = $("form-registro");
  if (formRegistro) {
    const pais = $("pais");
    const provincia = $("provincia");
    pais.innerHTML += Object.keys(PROVINCIAS).map((p) => `<option>${p}</option>`).join("");
    pais.addEventListener("change", () => {
      provincia.disabled = false;
      provincia.innerHTML =
        `<option value="" selected disabled>Seleccioná tu provincia</option>` +
        PROVINCIAS[pais.value].map((p) => `<option>${p}</option>`).join("");
    });

    // No se puede elegir una fecha futura
    $("nacimiento").max = new Date().toISOString().split("T")[0];

    // Demo: no se validan los campos, se crea la cuenta y se entra directo al inicio
    formRegistro.addEventListener("submit", (e) => {
      e.preventDefault();
      const usuario = sinArroba($("usuario-registro").value) || "jazy_ts.28";
      const nombre = $("nombre").value.trim() || (usuario === "jazy_ts.28" ? "Jazmín" : usuario);
      if (usuario !== "jazy_ts.28" && !usuarios().some((u) => u.usuario.toLowerCase() === usuario.toLowerCase())) {
        const lista = LG.leer("lg_usuarios", []);
        lista.push({
          usuario,
          email: $("email").value.trim(),
          password: $("password-registro").value,
          nombre,
          pais: pais.value,
          provincia: provincia.value,
          registro: new Date().toISOString().split("T")[0],
        });
        LG.guardar("lg_usuarios", lista);
      }
      if (pais.value) LG.guardar("lg_pais", pais.value);
      LG.iniciarSesion({ usuario, nombre });
      LG.toast(`¡Bienvenido/a a Listengram, ${LG.escapar(nombre)}!`, "bi-stars");
      irAlInicio();
    });
  }
})();
