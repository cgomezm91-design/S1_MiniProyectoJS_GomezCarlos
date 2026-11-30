import { obtenerCatalogoInsumos, enviarSolicitudBodega } from "./async.js";
import { crearGestorSolicitud, calcularResumen, obtenerInsumosDisponiblesParaAgregar, validarSolicitud } from "./logic.js";
import { renderizarListaInsumos, renderizarResumen, renderizarOpcionesAgregar, mostrarAlerta, ocultarAlerta, establecerEstadoCargaBoton, renderizarFechaActual } from "./ui.js";

const gestor = crearGestorSolicitud();
let catalogoBodega = [];

// Referencias principales del DOM
const listaInsumosEl = document.getElementById("lista-insumos");
const formSolicitudEl = document.getElementById("form-solicitud");
const panelAgregarEl = document.getElementById("panel-agregar");
const selectNuevoInsumoEl = document.getElementById("select-nuevo-insumo");

/**
 * Sincroniza toda la interfaz gráfica (lista de insumos, resumen y opciones disponibles)
 * a partir del estado actual almacenado en el closure.
 */
function actualizarInterfaz() {
  const estado = gestor.obtenerEstado();
  const resumen = calcularResumen(estado.insumos);
  const disponibles = obtenerInsumosDisponiblesParaAgregar(catalogoBodega, estado.insumos);

  renderizarListaInsumos(listaInsumosEl, estado.insumos);
  renderizarResumen(estado, resumen);
  renderizarOpcionesAgregar(selectNuevoInsumoEl, disponibles);
}

/**
 * Inicializa la aplicación cargando de forma asíncrona el catálogo de bodega
 * y precargando el primer insumo (Stent coronario, 2 u.).
 */
async function inicializarAplicacion() {
  try {
    catalogoBodega = await obtenerCatalogoInsumos();
    // Precarga inicial: Stent coronario 3,0 x 18 mm con 2 unidades
    if (catalogoBodega.length > 0) {
      gestor.agregarInsumo(catalogoBodega[0], 2);
    }
    actualizarInterfaz();
  } catch (error) {
    mostrarAlerta(`Error al cargar el catálogo: ${error.message}`, "error");
  }
}

/**
 * Maneja los clics en los botones de suma (+) y resta (−) de cada insumo
 * mediante delegación de eventos.
 *
 * @param {MouseEvent} evento - Evento de clic capturado en la lista de insumos.
 */
function manejarCambioCantidad(evento) {
  const boton = evento.target.closest(".btn-qty");
  if (!boton) return;

  ocultarAlerta();
  const { id, action } = boton.dataset;
  const delta = action === "sumar" ? 1 : -1;

  try {
    gestor.cambiarCantidad(id, delta);
    actualizarInterfaz();
  } catch (error) {
    mostrarAlerta(error.message, "error");
  }
}

/**
 * Valida y envía la solicitud de forma asíncrona a la bodega central,
 * gestionando posibles errores con try/catch.
 *
 * @param {SubmitEvent} evento - Evento submit del formulario principal.
 */
async function manejarEnvioSolicitud(evento) {
  evento.preventDefault();
  ocultarAlerta();

  try {
    const estadoActual = gestor.obtenerEstado();
    validarSolicitud(estadoActual);

    establecerEstadoCargaBoton(true);

    const numeroSolicitud = gestor.generarNumeroSolicitud();
    const respuesta = await enviarSolicitudBodega({
      numeroSolicitud,
      ...estadoActual
    });

    mostrarAlerta(
      `Solicitud ${respuesta.numeroSolicitud} enviada correctamente (${respuesta.estado} · ${respuesta.fechaRegistro}).`,
      "exito"
    );
  } catch (error) {
    mostrarAlerta(error.message, "error");
  } finally {
    establecerEstadoCargaBoton(false);
  }
}

/**
 * Registra todos los escuchadores de eventos de la interfaz.
 */
function registrarEventos() {
  // Sincronización de campos de la primera sección
  document.getElementById("select-servicio").addEventListener("change", (e) => {
    gestor.actualizarCampo("servicio", e.target.value);
    actualizarInterfaz();
  });

  document.getElementById("select-sala").addEventListener("change", (e) => {
    gestor.actualizarCampo("sala", e.target.value);
    actualizarInterfaz();
  });

  document.getElementById("input-solicitante").addEventListener("input", (e) => {
    gestor.actualizarCampo("solicitante", e.target.value);
  });

  document.getElementById("select-prioridad").addEventListener("change", (e) => {
    gestor.actualizarCampo("prioridad", e.target.value);
  });

  // Delegación de eventos para botones + y -
  listaInsumosEl.addEventListener("click", manejarCambioCantidad);

  // Panel para añadir otro insumo
  document.getElementById("btn-mostrar-agregar").addEventListener("click", () => {
    panelAgregarEl.classList.remove("oculto");
  });

  document.getElementById("btn-cerrar-panel").addEventListener("click", () => {
    panelAgregarEl.classList.add("oculto");
  });

  document.getElementById("btn-confirmar-insumo").addEventListener("click", () => {
    ocultarAlerta();
    const idSeleccionado = selectNuevoInsumoEl.value;
    const insumo = catalogoBodega.find((item) => item.id === idSeleccionado);

    if (!insumo) {
      mostrarAlerta("No hay más insumos disponibles para agregar.", "error");
      return;
    }

    try {
      gestor.agregarInsumo(insumo, 1);
      panelAgregarEl.classList.add("oculto");
      actualizarInterfaz();
    } catch (error) {
      mostrarAlerta(error.message, "error");
    }
  });

  // Botón Cancelar (reinicia la solicitud)
  document.getElementById("btn-cancelar").addEventListener("click", () => {
    ocultarAlerta();
    gestor.reiniciar(catalogoBodega[0] || null);
    actualizarInterfaz();
    mostrarAlerta("La solicitud fue restablecida a sus valores iniciales.", "exito");
  });

  // Envío del formulario
  formSolicitudEl.addEventListener("submit", manejarEnvioSolicitud);
}

// Arranque de la aplicación
renderizarFechaActual();
registrarEventos();
inicializarAplicacion();