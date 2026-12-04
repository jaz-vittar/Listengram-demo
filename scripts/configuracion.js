/* =========================================================
   CONFIGURACIÓN: guardar cambios (simulado), foto, correo
   oculto y cuentas vinculadas
   ========================================================= */
(() => {
  const $ = (id) => document.getElementById(id);
  const email = $("floatingEmail");
  const pass = $("floatingPassword");
  const desc = $("floatingTextarea");

  // Carga lo guardado anteriormente
  const guardado = LG.leer("lg_perfil", {});
  let correo = guardado.email || "jazy@listengram.com";
  if (guardado.pais) $("floatingPais").value = guardado.pais;
  if (guardado.descripcion) desc.value = guardado.descripcion;
  if (guardado.idioma) $("floatingIdioma").value = guardado.idioma;
  if (guardado.foto) document.querySelectorAll(".foto").forEach((img) => (img.src = guardado.foto));

  const s = LG.sesion();
  document.querySelectorAll(".nombre, #floatingUser").forEach((el) => {
    if (el.tagName === "INPUT") el.value = s.usuario;
    else el.firstChild.textContent = s.usuario + " ";
  });

  // El correo se muestra oculto (ja********@gmail.com) y se ve completo al editarlo
  const ocultar = (c) => {
    const [u, d] = c.split("@");
    return d ? u.slice(0, 2) + "*".repeat(Math.max(u.length - 2, 6)) + "@" + d : c;
  };
  email.value = ocultar(correo);
  email.addEventListener("focus", () => (email.value = correo));
  email.addEventListener("blur", () => {
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
      correo = email.value.trim();
      email.value = ocultar(correo);
    }
  });

  // Los lápices ponen el campo en edición
  document.querySelectorAll(".contenedor-hover-field .icono-editar").forEach((icono) => {
    icono.setAttribute("role", "button");
    icono.setAttribute("tabindex", "0");
    icono.setAttribute("aria-label", "Editar campo");
    const campo = icono.parentElement.querySelector("input, textarea");
    const editar = () => {
      campo.focus();
      if (campo.type === "password") campo.select();
    };
    icono.addEventListener("click", editar);
    icono.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), editar()));
  });

  // Lápiz del nombre: el nombre de usuario no se puede cambiar
  const lapizNombre = document.querySelector(".contenedor-hover-inline .icono-editar");
  if (lapizNombre) {
    lapizNombre.setAttribute("role", "button");
    lapizNombre.setAttribute("tabindex", "0");
    lapizNombre.addEventListener("click", () =>
      LG.toast("El nombre de usuario no se puede modificar por ahora", "bi-info-circle")
    );
  }

  // Cambiar foto (se previsualiza y se guarda en el navegador)
  const contFoto = document.querySelector(".contenedor-foto");
  const inputFoto = $("input-foto");
  if (contFoto && inputFoto) {
    contFoto.addEventListener("click", () => inputFoto.click());
    contFoto.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), inputFoto.click()));
    inputFoto.addEventListener("change", () => {
      const archivo = inputFoto.files[0];
      if (!archivo) return;
      if (!archivo.type.startsWith("image/")) return LG.toast("Elegí un archivo de imagen", "bi-exclamation-circle");
      if (archivo.size > 1.5 * 1024 * 1024) return LG.toast("La imagen no puede pesar más de 1,5 MB", "bi-exclamation-circle");
      const lector = new FileReader();
      lector.onload = () => {
        document.querySelectorAll(".foto").forEach((img) => (img.src = lector.result));
        try {
          LG.guardar("lg_perfil", { ...LG.leer("lg_perfil", {}), foto: lector.result });
        } catch (e) {
          /* sin espacio en localStorage: solo se previsualiza */
        }
        LG.toast("Foto de perfil actualizada", "bi-camera");
      };
      lector.readAsDataURL(archivo);
    });
  }

  const marcar = (el, ok) => {
    el.classList.toggle("is-invalid", !ok);
    return ok;
  };

  $("guardar-config").addEventListener("click", () => {
    if (document.activeElement === email) email.blur();
    const ok = [
      marcar(email, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)),
      marcar(pass, pass.value.length >= 8),
      marcar(desc, desc.value.trim().length <= 160),
    ].every(Boolean);
    if (!ok) {
      document.querySelector(".is-invalid").focus();
      LG.toast("Revisá los campos marcados", "bi-exclamation-circle");
      return;
    }
    LG.guardar("lg_perfil", {
      ...LG.leer("lg_perfil", {}),
      email: correo,
      pais: $("floatingPais").value,
      descripcion: desc.value.trim(),
      idioma: $("floatingIdioma").value,
    });
    LG.guardar("lg_pais", $("floatingPais").value);
    LG.toast("Cambios guardados correctamente");
  });

  // Conectar / desconectar servicios
  const conexiones = LG.leer("lg_conexiones", { Spotify: true });
  document.querySelectorAll(".btn-conexion").forEach((btn) => {
    const tarjeta = btn.closest(".cuentas");
    const servicio = tarjeta.querySelector("h3").textContent.trim();
    const estado = tarjeta.querySelector(".estado-cuenta");
    const pintar = () => {
      const on = !!conexiones[servicio];
      btn.textContent = on ? "Desconectar" : "Conectar";
      btn.className = `btn ${on ? "btn-outline-danger" : "btn-outline-morado"} btn-sm rounded-3 px-3 btn-conexion`;
      estado.className = `estado-cuenta ${on ? "conectado" : "desconectado"}`;
      estado.innerHTML = on
        ? '<i class="bi bi-circle-fill circulos"></i> Conectado'
        : '<i class="bi bi-circle circulos"></i> No conectado';
    };
    btn.addEventListener("click", () => {
      conexiones[servicio] = !conexiones[servicio];
      LG.guardar("lg_conexiones", conexiones);
      pintar();
      LG.toast(`${servicio} ${conexiones[servicio] ? "conectado" : "desconectado"}`, "bi-link-45deg");
    });
    pintar();
  });

  // Menú lateral: marca la sección activa al hacer clic
  document.querySelectorAll(".menu-lateral .link-config").forEach((a) =>
    a.addEventListener("click", () => {
      document.querySelectorAll(".menu-lateral .link-config").forEach((x) => x.classList.toggle("active", x === a));
    })
  );
})();
