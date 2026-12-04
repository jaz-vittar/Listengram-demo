/* =========================================================
   CONTACTO: validación del formulario
   ========================================================= */
(() => {
  const form = document.getElementById("form-contacto");
  if (!form) return;
  const $ = (id) => document.getElementById(id);

  // Número de verificación aleatorio (anti-spam simple)
  const numero = Math.floor(Math.random() * 90) + 10;
  document.querySelector(".verificacion-numero").textContent = numero;

  const emailValido = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

  const reglas = {
    nombre: (v) => v.trim() === "" || /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü' ]{2,40}$/.test(v.trim()),
    // El correo es obligatorio solo si se pide respuesta
    email: (v) => (v.trim() === "" ? $("respuesta").value !== "si" : emailValido(v)),
    asunto: (v) => v.trim().length >= 3 && v.trim().length <= 80,
    "tipo-consulta": (v) => v !== "",
    respuesta: (v) => v !== "",
    mensaje: (v) => v.trim().length >= 20 && v.trim().length <= 1000,
    verificacion: (v) => Number(v) === numero,
  };

  const validar = (id) => {
    const el = $(id);
    const ok = reglas[id](el.value);
    el.classList.toggle("is-invalid", !ok);
    el.classList.toggle("is-valid", ok && el.value.trim() !== "");
    return ok;
  };

  Object.keys(reglas).forEach((id) => {
    const el = $(id);
    el.addEventListener(el.tagName === "SELECT" ? "change" : "input", () => {
      if (el.classList.contains("is-invalid") || el.classList.contains("is-valid")) validar(id);
      if (id === "respuesta" && ($("email").classList.contains("is-invalid") || $("email").value)) validar("email");
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = Object.keys(reglas).map(validar).every(Boolean);
    if (!ok) {
      form.querySelector(".is-invalid").focus();
      return;
    }
    const pideRespuesta = $("respuesta").value === "si";
    form.outerHTML = `<div class="mensaje-enviado">
        <i class="bi bi-check-circle-fill"></i>
        <h2 class="h4 mt-3">¡Mensaje enviado!</h2>
        <p>${pideRespuesta ? `Te responderemos a <strong>${LG.escapar($("email").value.trim())}</strong> dentro de las próximas 48 h.` : "Gracias por escribirnos, lo vamos a leer con atención."}</p>
        <a href="./contacto.html" class="btn-volver">Enviar otro mensaje</a>
      </div>`;
    LG.toast("Mensaje enviado correctamente", "bi-send-check");
  });
})();
