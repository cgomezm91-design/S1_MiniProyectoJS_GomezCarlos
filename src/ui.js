/**
 * Renderiza la lista de insumos seleccionados dentro de la segunda seccion
 * transformando cada objeto en marcado HTML mediante map
 * 
 * @param {HTMLElement} contenedor - Elemento del DOM donde se insertaran las filas
 * @param {Array<Object>} insumos - Arreglo de insumos activos en la solicitud
 */

export function renderizarListaInsumos (contenedor, insumos) {
    if (insumos.length === 0) {
        contenedor.innerHTML = '<p class="texto-vacio"> No hay insumos en la solicitud. Usa "+ Añadir otro insumo" para agregar.</p>';
        return;
    }

    contenedor.innerHTML = insumos
    .map(
      (item) => `
      <div class="insumo-fila" data-id="${item.id}">
        <div>
          <div class="insumo-nombre">${item.nombre}</div>
          <div class="insumo-meta">${item.id} · ${item.unidad}</div>
        </div>
        <div>
          <span class="stock-pill">${item.stock} u.</span>
        </div>
        <div class="stepper">
          <button type="button" class="btn-qty" data-action="restar" data-id="${item.id}" aria-label="Disminuir cantidad">−</button>
          <span>${item.cantidad}</span>
          <button type="button" class="btn-qty" data-action="sumar" data-id="${item.id}" aria-label="Aumentar cantidad">+</button>
        </div>
      </div>
    `
    )
    .join("");
}

/**
 * Actualiza los valores visibles de la tarjeta "Resumen de solicitud"
 * y el badge de servicio en la barra superior 
 * 
 * @param {Object} estado - Estado actual de la solicitud
 * @param {{ totalReferencias: number, totalUnidades: number}} resumen - Totales calculados
 */
export function renderizarResumen(estado, resumen) {
    document.getElementById("resumen-servicio").textContent = estado.servicio || "-";
    document.getElementById("resumen-destino").textContent = estado.sala || "-";
    document.getElementById("resumen-referencias").textContent = resumen.totalReferencias;
    document.getElementById("resumen-total-unidades").textContent = `${resumen.totalUnidades} u.`;
    document.getElementById("badge-servicio").textContent = `Servicio - ${estado.servicio}`;
}

/**
 * LLena el selector desplegable con los insumos disponibles para agregar usando `map`.
 * 
 * @param {HTMLSelectElement} selectEl - Elemento `<select>` destino.
 * @param {Array<Object>} disponibles - Lista filtrada de insumos que aun no estan en la solicitud
 */
export function renderizarOpcionesAgregar (selectEl, disponibles){
    if (disponibles.length === 0){
        selectEl.innerHTML = '<option value="">Todos los insumos del catálogo ya fueron añadidos</option>';
        return;
    }

    selectEl.innerHTML = disponibles
    .map ((item) => `<option value="${item.id}">${item.nombre} (${item.id} - Disp: ${item.stock} u.)</option>`)
    .join("");
}

/**
 * Muestra un mensaje visible de exito o error en la parte superior de la interfez
 * 
 * @param {string} mensaje - Texto explicativo para el usuario
 * @param {"exito" | "error"} tipo - Estilo visual de la alerta
 */
export function mostrarAlerta(mensaje, tipo = "error"){
    const alertaEl = document.getElementById("alerta-estado");
    alertaEl.textContent = mensaje;
    alertaEl.className = `alerta ${tipo === "exito" ? "alerta-exito" : "alerta-error"}`;
}

/**
 * Oculta el contenedor de alertas en la interfaz
 */
export function ocultarAlerta() {
    const alertaEl = document.getElementById("alerta-estado");
    alertaEl.className = "alerta oculto";
    alertaEl.textContent = "";
}

/**
 * Cambia el estado visual del boton de envio mientras se ejecuta una operacion asincrona
 * 
 * @param {boolean} cargando - Indica si la solicitud esta en proceso de envio 
 */
export function establecerEstadoCargaBoton(cargando) {
    const btnEnviar = document.getElementById ("btn-enviar");
    btnEnviar.disabled = cargando;
    btnEnviar.textContent = cargando ? "Validando en bodega..." : "Enviar solicitud";
}

/**
 * Obtiene la fecha actual del sistema, la formatea en español (ej. "29 nov 2026")
 * y la renderiza en la barra superior actualizando también el atributo datetime.
 */
export function renderizarFechaActual() {
  const fechaEl = document.getElementById("fecha-actual");
  const hoy = new Date();

  const formateador = new Intl.DateTimeFormat("es-CR", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

  // Asigna formato ISO (YYYY-MM-DD) para accesibilidad y semántica HTML5
  fechaEl.setAttribute("datetime", hoy.toISOString().split("T")[0]);
  fechaEl.textContent = formateador.format(hoy).replace(".", "");
}