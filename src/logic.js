/**
 * Crea un gestor de estado encapsulado mediante un CLOSURE
 * Mantiene privadas las variables de la soliciutd (destino, insumos y contador
 * correlativo) y explone unicamente metodos controlados para consultarlas o modificarlas
 * 
 * @returns {Object} API publica para gestionar el estado de la solicitud 
 */
export function crearGestorSolicitud() {
    let contadorSolicitudes = 100;

    let estado = {
        servicio: "Cardiología",
        sala: "Hemodinamia 1",
        solicitante: "Dr. Andrés Rojas",
        prioridad: "Alta",
        insumos : []
    };

    /**
     * Devuelve una copia inmutable del estado actual de la solicitud
     * 
     * @returns {Object} Copia del estado interno
     */
    function obtenerEstado() {
        return {
            ...estado,
            insumos:estado.insumos.map((item) => ({ ...item }))
        };
    }

    /**
     * Actualiza un campo de metadatos del formulario (servicio, sala, solicitante o prioridad)
     * 
     * @param {string} campo - Nombre de la propiedad a actualizar
     * @param {string} valor - Nuevo valor asiganado por el usuario
     */
    function actualizarCampo(campo, valor) {
        if (campo in estado && campo !== "insumos") {
            estado[campo] = valor.trim();
        }
    }

    /**
     * Agrega un insumo a la solicitud. Si ya existe, incrementa su cantidad
     * siempre que no supere el stock disponible.
     * 
     * @param {Object} insumoCatalogo - Objeto del insumo proveniente del catalogo
     * @param {number} [cantidadInicial=1] - Cantidad inicial a solicitar
     * @throws {Error} Si la cantidad solicitada supera el stock disponible
     */
    function agregarInsumo(insumoCatalogo, cantidadInicial = 1) {
        const existente = estado.insumos.find((item) => item.id === insumoCatalogo.id);

        if (existente) {
            if (existente.cantidad + 1 > existente.stock) {
                throw new Error (`No puedes superar el stock disponible (${existente.stock} u.) para ${existente.nombre}.`);
            }
            estado.insumos = estado.insumos.map((item) => item.id === insumoCatalogo.id ? { ...item, cantidad: item.cantidad + 1} : item);
            return;
        }

        estado.insumos = [
            ...estado.insumos,
            {
                id: insumoCatalogo.id,
                nombre: insumoCatalogo.nombre,
                unidad: insumoCatalogo.unidad,
                stock: insumoCatalogo.stock,
                cantidad: cantidadInicial
            }
        ];
    }

    /**
     * Modifica la cantidad de un insumo especifico (+-1)
     * Usa 'map' para actualizar la cantidad y 'filter' para eliminar el item si llega a 0
     * 
     * @param {string} id - Codigo indentificador del insumo
     * @param {number} delta - Cambio a aplicar (+1 o -1)
     * @throws {Error} Si al incrementar se excede el stock disponible
     */
    function cambiarCantidad (id, delta) {
        const objetivo = estado.insumos.find((item) => item.id === id);
        if (!objetivo) return;

        const nuevaCantidad = objetivo.cantidad + delta;

        if (nuevaCantidad > objetivo.stock) {
            throw new Error (`Stock máximo alcanzado (${objetivo.stock} u.) para ${objetivo.nombre}.`);
        }

        //uso de map + filter
        estado.insumos = estado.insumos
        .map((item) => (item.id === id ? { ...item, cantidad: nuevaCantidad } : item))
        .filter((item) => item.cantidad > 0);
    }

    /**
     * Genera un numero correlativo unico incrementando el contador privado del closure
     * 
     * @returns {string} Codigo de solicitud con formato
     */
    function generarNumeroSolicitud() {
        contadorSolicitudes += 1;
        return `SOL-${contadorSolicitudes}`;
    }

    /**
     * Reinicia la lista de insumos y restablece el formulario a un estado limpio
     * 
     * @param {Object|null} insumoPorDefecto - Insumo opcional para precargar tras reiniciar
     */
    function reiniciar(insumoPorDefecto = null){
        estado.insumos = insumoPorDefecto ? [{ ...insumoPorDefecto, cantidad: 2}] : [];
    }

    return {
        obtenerEstado,
        actualizarCampo,
        agregarInsumo,
        cambiarCantidad,
        generarNumeroSolicitud,
        reiniciar
    };
}

/**
 * Calcula las metricas del resumen lateral utilizando 'reduce'
 * 
 * @param {Array<Object>} insumos - Lista actual de insumos en la solicitud
 * @returns {{ totalReferencias: number, totalUnidades: number }} Totales calculados
 */
export function calcularResumen(insumos) {
    const totalUnidades = insumos.reduce((acumulador, item) => acumulador + item.cantidad, 0);
    return {
        totalReferencias: insumos.length,
        totalUnidades
    };
}

/**
 * Filtra el catalogo completo para devolver unicamente los insumos que aun 
 * no han sido agregados a la solicitud actual, utilizando 'filter'
 * 
 * @param {Array<Object>} catalogo - Catalogo completo de bodega
 * @param {Array<Object>} insumosActuales - Insumos ya presentes en la solicitud
 * @returns {Array<Object>} Insumos disponibles para añadir
 */
export function obtenerInsumosDisponiblesParaAgregar (catalogo, insumosActuales) {
    const idsActuales = insumosActuales.map((item) => item.id);
    return catalogo.filter((item) => !idsActuales.includes(item.id));
}

/**
 * Valida las reglas de negocio antes de enviar la solicitud a bodega.
 * 
 * @param {Object} estado -Estado actual de la solciitud
 * @throws {Error} Lanza un error descriptivo si falta aun campo obligatorio o no hay insumos 
 */
export function validarSolicitud (estado){
    if (!estado.servicio){
        throw new Error ("Debes seleccionar un servicio solicitante")
    }
    if (!estado.sala){
        throw new Error ("Debes seleccionar una sala de destino")
    }
    if (!estado.prioridad){
        throw new Error ("Debes indicar la prioridad de la solicitud")
    }
    if (!estado.insumos || estado.insumos.length === 0){
        throw new Error ("Debes incluir al menos un insumo antes de enviar la solicitud.")
    }
}