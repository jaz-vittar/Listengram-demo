/* =========================================================
   AJUSTES DE PRIVACIDAD: opciones, bloqueados, premium y
   guardado (simulado con localStorage)
   ========================================================= */
(() => {
  const main = document.querySelector("main");
  const radios = [...main.querySelectorAll('.btn-pill-radio input[type="radio"]')];
  const switches = [...main.querySelectorAll(".custom-switch")];
  const guardado = LG.leer("lg_privacidad", null);

  // Las "pastillas" se marcan según el radio elegido
  const pintarPastillas = () =>
    radios.forEach((r) => r.closest(".btn-pill-radio").classList.toggle("active", r.checked));

  // Restaura lo guardado
  if (guardado) {
    Object.entries(guardado.radios || {}).forEach(([grupo, i]) => {
      const op = radios.filter((r) => r.name === grupo)[i];
      if (op) op.checked = true;
    });
    (guardado.switches || []).forEach((v, i) => switches[i] && (switches[i].checked = v));
  }
  pintarPastillas();
  radios.forEach((r) => r.addEventListener("change", pintarPastillas));

  // Usuarios bloqueados
  const desbloqueados = guardado ? guardado.desbloqueados || [] : [];
  const listaBloqueados = main.querySelectorAll(".usuario-row");
  const contenedorBloqueados = listaBloqueados.length ? listaBloqueados[0].parentElement : null;
  const revisarVacio = () => {
    if (contenedorBloqueados && !contenedorBloqueados.querySelector(".usuario-row") && !contenedorBloqueados.querySelector(".sin-bloqueados")) {
      contenedorBloqueados.insertAdjacentHTML("beforeend", '<p class="texto sin-bloqueados m-0">No tenés usuarios bloqueados.</p>');
    }
  };
  listaBloqueados.forEach((fila) => {
    const nombre = fila.querySelector("h4").textContent.trim();
    if (desbloqueados.includes(nombre)) fila.remove();
    fila.querySelector(".btn-desbloquear").addEventListener("click", () => {
      desbloqueados.push(nombre);
      LG.guardar("lg_privacidad", { ...LG.leer("lg_privacidad", {}), desbloqueados });
      fila.remove();
      revisarVacio();
      LG.toast(`Desbloqueaste a ${LG.escapar(nombre)}`, "bi-unlock");
    });
  });
  revisarVacio();

  // Premium (simulado)
  const btnPremium = main.querySelector(".btn-subscribe");
  const pintarPremium = () => {
    if (LG.leer("lg_premium", false)) {
      btnPremium.textContent = "✨ Ya sos Premium";
      btnPremium.disabled = true;
    }
  };
  btnPremium.addEventListener("click", () => {
    LG.guardar("lg_premium", true);
    pintarPremium();
    LG.toast("¡Gracias por suscribirte a Listengram Premium! (simulado)", "bi-star-fill");
  });
  pintarPremium();

  // Guardar cambios
  const btnGuardar = main.querySelector(".btn-primary");
  btnGuardar.type = "button";
  btnGuardar.addEventListener("click", () => {
    const grupos = {};
    radios.forEach((r) => {
      if (r.checked) grupos[r.name] = radios.filter((x) => x.name === r.name).indexOf(r);
    });
    LG.guardar("lg_privacidad", {
      radios: grupos,
      switches: switches.map((s) => s.checked),
      desbloqueados,
    });
    LG.toast("Ajustes de privacidad guardados");
  });
})();
