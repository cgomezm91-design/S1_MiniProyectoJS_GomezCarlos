/**
 * Catalogo simulado de bodega central para procedimientos endovasculares
 */

const CATALOGO_BODEGA = [
    {
        id: "ST-001",
        nombre: "Stent coronario 3,0 x 18 mm",
        unidad: "Unidad",
        stock: 24,
        servicio: "Cardiología"
    },
    {
        id: "CT-014",
        nombre: "Catéter guía 6F Judkins Left",
        unidad: "Unidad",
        stock: 15,
        servicio: "Cardiología"
    },
    {
        id: "BL-022",
        nombre: "Balón de angioplastia 2,5 x 15 mm",
        unidad: "Unidad",
        stock: 10,
        servicio: "Cardiología"
    },
    {
        id: "MC-009",
        nombre: "Microcatéter neurovascular 1,7F",
        unidad: "Unidad",
        stock: 8,
        servicio: "Neurocirugía"
    },
    {
        id: "GW-031",
        nombre: "Guía hidrofílica 0,035\" x 180 cm",
        unidad: "Unidad",
        stock: 19,
        servicio: "Vascular periférico"
    }
];

/**
 * Simula una peticion HTTP GET para obtener el catálogo de insumos disponibles
 * en bodega central mediante una Promesa con retardo controlado.
 * 
 * @returns {Promise<Array<Object>>} Promesa que resuelve con una copia del catalogo de insumos 
 */

export function obtenerCatalogoInsumos() {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (!CATALOGO_BODEGA.length) {
                reject(new Error("No se encontraron los insumos registrados en la bodega central."));
                return;
            }
            //Se devuelve una copia superficial para no mutar el catalogo original 
            resolve(CATALOGO_BODEGA.map((item) => ({ ...item })));
        }, 450);
    });
}

/**
 * Simula la revalidacion de stock y el registro de una solicitud en el servidor
 * de bodega usando async/await y manejo de Promesas
 * 
 * @param {Object} payloadSolicitud - Objeto con los datos de destino y la lista de insumos solicitados
 * @returns {Promise<Object>} Promesa que resulve con el comprobante de la solicitud registrada 
 * @throws {Error} Lanza un error si algun insumo supera el stock real o si falla la validacion
 */

export async function enviarSolicitudBodega(payloadSolicitud) {
    //Espera simulada de red envuelta en una Promesa
    await new Promise((resolve) => setTimeout(resolve, 700));

    //Revalidacion de stock contra el catalogo de la bodega
    for(const item of payloadSolicitud.insumos){
        const registroBodega = CATALOGO_BODEGA.find((b) => b.id === item.id);
        if(!registroBodega) {
            throw new Error (`El insumo ${item.id} ya no existe en el catálogo de bodega.`);
        }
        if(item.cantidad > registroBodega.stock) {
            throw new Error (`Stock insuficiente para "${item.nombre}". Disponible: ${registroBodega.stock} u.`);
        }
    }

    return {
        numeroSolicitud: payloadSolicitud.numeroSolicitud,
        fechaRegistro: new Date().toLocaleTimeString("es-CR"),
        estado: "Pendiente de validación en bodega"
    };
}