/* esto es la funcion del reloj hasta la fiesta */
const fechaObjetivo = new Date('2026-12-12T18:00:00');

function actualizarTiempo() {
  const ahora = new Date();
  const diferencia = fechaObjetivo - ahora;

  if (diferencia <= 0) {
    document.getElementById('inicio_dias').textContent = '00';
    document.getElementById('inicio_horas').textContent = '00';
    document.getElementById('inicio_minutos').textContent = '00';
    return;
  }

  const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
  const horas = Math.floor((diferencia / (1000 * 60 * 60)) % 24);
  const minutos = Math.floor((diferencia / (1000 * 60)) % 60);

  document.getElementById('inicio_dias').textContent = String(dias).padStart(2, '0');
  document.getElementById('inicio_horas').textContent = String(horas).padStart(2, '0');
  document.getElementById('inicio_minutos').textContent = String(minutos).padStart(2, '0');
}

actualizarTiempo();
setInterval(actualizarTiempo, 1000 * 60);

/* selecciona un monto y habilita la donación solo con una cantidad válida */
const donacionInput = document.querySelector(".donacion_input");
const donacionOpciones = document.querySelectorAll(".donacion_boton");
const donacionBoton = document.querySelector(".donacion_boton-donar");
donacionBoton.disabled = true;
const donacionEstado = document.querySelector(".donacion_parra");
const donacionModal = document.querySelector(".donacion_modal");
const donacionModalCerrar = document.querySelector(".donacion_modal-cerrar");
const donacionModalMonto = document.querySelector("#donacion_modal_monto");
const donacionModalSinpe = document.querySelector("#donacion_modal_sinpe");
const donacionModalWhatsapp = document.querySelector("#donacion_modal_whatsapp");
const donacionModalMetodos = document.querySelectorAll(".donacion_modal-metodo");
const donacionModalDetalles = document.querySelectorAll(".donacion_modal-detalle");
const donacionModalCopiar = document.querySelectorAll(".donacion_modal-copiar");
let metodoPagoSeleccionado = "sinpe";

function actualizarEnlaceWhatsapp() {
    const numeroWhatsapp = donacionModalSinpe.dataset.phone;
    const monto = donacionModalMonto.textContent;
    const metodoPago = metodoPagoSeleccionado === "transferencia"
        ? "transferencia bancaria"
        : metodoPagoSeleccionado === "internacional"
            ? "transferencia internacional"
            : "SINPE";
    const mensaje = `Hola, realicé una donación de ${monto} por ${metodoPago}. Adjunto el comprobante.`;

    donacionModalWhatsapp.href = `https://wa.me/${numeroWhatsapp}?text=${encodeURIComponent(mensaje)}`;
}

function obtenerMontoSeleccionado() {
    const opcionSeleccionada = document.querySelector(".donacion_boton.is-selected");

    if (opcionSeleccionada) {
        return opcionSeleccionada.textContent.trim();
    }

    return `₡${Number(donacionInput.value).toLocaleString("es-CR")}`;
}

donacionBoton.addEventListener("click", () => {
    if (donacionBoton.disabled) {
        return;
    }

    const monto = obtenerMontoSeleccionado();
    donacionModalMonto.textContent = monto;
    metodoPagoSeleccionado = "sinpe";
    donacionModalMetodos.forEach((metodo) => {
        const seleccionado = metodo.dataset.paymentMethod === metodoPagoSeleccionado;
        metodo.classList.toggle("is-selected", seleccionado);
        metodo.setAttribute("aria-pressed", String(seleccionado));
    });
    donacionModalDetalles.forEach((detalle) => {
        detalle.hidden = detalle.dataset.paymentDetails !== metodoPagoSeleccionado;
    });
    document.querySelectorAll(".donacion_modal-copia-estado").forEach((estado) => {
        estado.textContent = "";
    });
    actualizarEnlaceWhatsapp();
    donacionModal.showModal();
});

donacionModalMetodos.forEach((metodo) => {
    metodo.addEventListener("click", () => {
        metodoPagoSeleccionado = metodo.dataset.paymentMethod;
        donacionModalMetodos.forEach((otroMetodo) => {
            const seleccionado = otroMetodo === metodo;
            otroMetodo.classList.toggle("is-selected", seleccionado);
            otroMetodo.setAttribute("aria-pressed", String(seleccionado));
        });
        donacionModalDetalles.forEach((detalle) => {
            detalle.hidden = detalle.dataset.paymentDetails !== metodoPagoSeleccionado;
        });
        actualizarEnlaceWhatsapp();
    });
});

donacionModalCopiar.forEach((boton) => {
    boton.addEventListener("click", async () => {
        const campo = document.getElementById(boton.dataset.copyTarget);
        const estado = boton.closest(".donacion_modal-detalle").querySelector(".donacion_modal-copia-estado");
        campo.select();

        try {
            await navigator.clipboard.writeText(campo.value);
            estado.textContent = "Dato copiado.";
        } catch (error) {
            estado.textContent = "No se pudo copiar automáticamente. Selecciona el dato y cópialo.";
        }
    });
});

donacionModalCerrar.addEventListener("click", () => {
    donacionModal.close();
});

donacionOpciones.forEach((opcion) => {
    opcion.addEventListener("click", () => {
        donacionOpciones.forEach((otraOpcion) => {
            otraOpcion.classList.remove("is-selected");
            otraOpcion.setAttribute("aria-pressed", "false");
        });

        opcion.classList.add("is-selected");
        opcion.setAttribute("aria-pressed", "true");
        donacionInput.value = "";
        donacionBoton.disabled = false;
        donacionEstado.textContent = `Seleccionaste ${opcion.textContent.trim()}.`;
    });
});

donacionInput.addEventListener("input", () => {
    donacionInput.value = donacionInput.value.replace(/\D/g, "");

    donacionOpciones.forEach((opcion) => {
        opcion.classList.remove("is-selected");
        opcion.setAttribute("aria-pressed", "false");
    });

    const montoValido = Number(donacionInput.value) > 0;
    donacionBoton.disabled = !montoValido;
    donacionEstado.textContent = montoValido
        ? "Monto personalizado seleccionado."
        : "Selecciona una cantidad o escribe un monto mayor que cero.";
});

const headerMenuToggle = document.querySelector(".header_menu-toggle");
const headerMenu = document.querySelector(".header_menu");
const headerMenuCerrar = document.querySelector(".header_menu-cerrar");

function cambiarMenuResponsive(abierto) {
    headerMenuToggle.classList.toggle("is-open", abierto);
    headerMenu.classList.toggle("is-open", abierto);
    headerMenuCerrar.classList.toggle("is-open", abierto);
    headerMenuToggle.setAttribute("aria-expanded", String(abierto));
    headerMenuToggle.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
}

headerMenuToggle.addEventListener("click", () => {
    const abierto = headerMenuToggle.getAttribute("aria-expanded") !== "true";
    cambiarMenuResponsive(abierto);
});

headerMenuCerrar.addEventListener("click", () => cambiarMenuResponsive(false));

headerMenu.querySelectorAll("a").forEach((enlace) => {
    enlace.addEventListener("click", () => cambiarMenuResponsive(false));
});

document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") {
        cambiarMenuResponsive(false);
    }
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 1024) {
        cambiarMenuResponsive(false);
    }
});
