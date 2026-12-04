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
    if (LG.sesion()) {
      LG.toast(`Ya iniciaste sesión como @${LG.sesion().usuario}`, "bi-person-check");
    }

    formLogin.addEventListener("submit", (e) => {
      e.preventDefault();
      const usuario = $("usuario");
      const pass = $("password");
      $("error-login").classList.add("d-none");
      const ok1 = marcar(usuario, usuario.value.trim().length > 0);
      const ok2 = marcar(pass, pass.value.length >= 8);
      if (!ok1 || !ok2) return;

      const dato = usuario.value.trim().toLowerCase().replace(/^@/, "");
      const cuenta = usuarios().find(
        (u) => (u.usuario.toLowerCase() === dato || u.email.toLowerCase() === dato) && u.password === pass.value
      );
      if (!cuenta) {
        $("error-login").classList.remove("d-none");
        usuario.classList.remove("is-valid");
        pass.classList.remove("is-valid");
        return;
      }
      LG.iniciarSesion({ usuario: cuenta.usuario, nombre: cuenta.nombre });
      LG.guardar("lg_pais", cuenta.pais || "Argentina");
      LG.toast(`¡Hola, ${cuenta.nombre}! Iniciaste sesión`, "bi-person-check");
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

    const reglas = {
      nombre: (v) => /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü' ]{2,40}$/.test(v.trim()),
      apellido: (v) => /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü' ]{2,40}$/.test(v.trim()),
      "usuario-registro": (v) =>
        /^[A-Za-z0-9._]{3,20}$/.test(sinArroba(v)) &&
        !usuarios().some((u) => u.usuario.toLowerCase() === sinArroba(v).toLowerCase()),
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
      nacimiento: (v) => {
        if (!v) return false;
        const nac = new Date(v);
        const hoy = new Date();
        let edad = hoy.getFullYear() - nac.getFullYear();
        const m = hoy.getMonth() - nac.getMonth();
        if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--;
        return edad >= 13 && edad <= 120;
      },
      pais: (v) => !!v,
      provincia: (v) => !!v,
      "password-registro": (v) => v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v),
      confirmar: (v) => v.length > 0 && v === $("password-registro").value,
    };

    const validarCampo = (id) => marcar($(id), reglas[id]($(id).value));

    // Validación en vivo una vez que el usuario tocó el campo
    Object.keys(reglas).forEach((id) => {
      const el = $(id);
      const evento = el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(evento, () => {
        if (el.classList.contains("is-invalid") || el.classList.contains("is-valid")) validarCampo(id);
        if (id === "password-registro" && $("confirmar").value) validarCampo("confirmar");
      });
      el.addEventListener("blur", () => el.value && validarCampo(id));
    });

    formRegistro.addEventListener("submit", (e) => {
      e.preventDefault();
      const resultados = Object.keys(reglas).map(validarCampo);
      if (resultados.includes(false)) {
        formRegistro.querySelector(".is-invalid").focus();
        return;
      }
      const nuevo = {
        usuario: sinArroba($("usuario-registro").value),
        email: $("email").value.trim(),
        password: $("password-registro").value,
        nombre: $("nombre").value.trim(),
        pais: pais.value,
        provincia: provincia.value,
        registro: new Date().toISOString().split("T")[0],
      };
      const lista = LG.leer("lg_usuarios", []);
      lista.push(nuevo);
      LG.guardar("lg_usuarios", lista);
      LG.guardar("lg_pais", nuevo.pais);
      LG.iniciarSesion({ usuario: nuevo.usuario, nombre: nuevo.nombre });
      LG.toast(`¡Bienvenido/a a Listengram, ${LG.escapar(nuevo.nombre)}!`, "bi-stars");
      irAlInicio();
    });
  }
})();
