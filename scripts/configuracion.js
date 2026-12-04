/* =========================================================
   CONFIGURACIÓN: guardar cambios (simulado) y cuentas vinculadas
   ========================================================= */
(() => {
  const $ = (id) => document.getElementById(id);

  // Carga lo guardado anteriormente
  const guardado = LG.leer("lg_perfil", {});
  if (guardado.email) $("floatingEmail").value = guardado.email;
  if (guardado.pais) $("floatingPais").value = guardado.pais;
  if (guardado.provincia) $("floatingProvincia").value = guardado.provincia;
  if (guardado.descripcion) $("floatingTextarea").value = guardado.descripcion;
  if (guardado.idioma) $("floatingIdioma").value = guardado.idioma;
  const s = LG.sesion();
  if (s) document.querySelectorAll(".nombre, #floatingUser").forEach((el) => {
    if (el.tagName === "INPUT") el.value = s.usuario;
    else el.firstChild.textContent = s.usuario + " ";
  });

  const marcar = (el, ok) => {
    el.classList.toggle("is-invalid", !ok);
    return ok;
  };

  $("guardar-config").addEventListener("click", () => {
    const email = $("floatingEmail");
    const pass = $("floatingPassword");
    const prov = $("floatingProvincia");
    const desc = $("floatingTextarea");
    const ok = [
      marcar(email, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())),
      marcar(pass, pass.value.length >= 8),
      marcar(prov, prov.value.trim().length >= 2),
      marcar(desc, desc.value.trim().length <= 160),
    ].every(Boolean);
    if (!ok) {
      document.querySelector(".is-invalid").focus();
      LG.toast("Revisá los campos marcados", "bi-exclamation-circle");
      return;
    }
    LG.guardar("lg_perfil", {
      email: email.value.trim(),
      pais: $("floatingPais").value,
      provincia: prov.value.trim(),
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
