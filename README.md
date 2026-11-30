
1. Descripción general

Esta aplicación web implementa la pantalla "Solicitar insumos" de una plataforma de gestión de inventario hospitalario (Bodega central / Servicios clínicos). Permite al personal médico seleccionar el servicio solicitante, la sala de destino y la prioridad, gestionar dinámicamente los insumos requeridos y sus cantidades frente al stock disponible, visualizar un resumen actualizado en tiempo real y enviar la solicitud para validación asíncrona en bodega.


2. Problema que resuelve

En entornos clínicos de alta demanda (como salas de hemodinamia o quirófanos endovasculares), la solicitud manual de insumos suele generar errores de cálculo, pedidos que superan el stock disponible o falta de trazabilidad antes del despacho.

Esta interfaz resuelve el problema mediante:
* Validación inmediata de campos obligatorios y límites de stock antes del envío.
* Cálculo automático de referencias y total de unidades solicitadas.
* Simulación de una revalidación asíncrona contra la bodega central, informando claramente al usuario el éxito o el motivo exacto de cualquier error sin descontar existencias prematuramente.

3. Instrucciones para ejecutar la aplicación

Debido a que el proyecto utiliza Módulos de ES6 (`<script type="module">`), el navegador requiere servir los archivos mediante un servidor local (abrir `index.html` con doble clic puede ser bloqueado por políticas CORS).

Usando Visual Studio Code
1. Clona o descarga este repositorio:
   git clone https://github.com/cgomezm91-design/S1_MiniProyectoJS_GomezCarlos.git
2. Abre la carpeta del proyecto en Visual Studio Code.
3. Instala la extensión Live Server (en caso de no estar instalada).
4. Haz clic derecho sobre `index.html` y selecciona "Open with Live Server".

4. Estructura del proyecto

El código está modularizado con separación clara de responsabilidades por archivo:

S1_MiniProyectoJS_GómezCarlos/
├── index.html               # Estructura semántica HTML5 de la pantalla
├── README.md                # Documentación técnica del proyecto
├── assets/
│   ├── css/
│   │   └── style.css        # Estilos CSS3 puro (Grid, Flexbox, variables CSS y responsive)
│   └── img/                 # Capturas de pantalla para documentación
└── src/
    ├── main.js              # Punto de entrada: inicialización y coordinación de eventos
    ├── ui.js                # Manipulación del DOM, renderizado y alertas visuales
    ├── logic.js             # Reglas de negocio, closure, validaciones y funciones de orden superior
    └── async.js             # Simulación de API de bodega (Promesas y async/await)

5. Aplicación de JavaScript avanzado

5.1. Uso de Closures
* Ubicación: `src/logic.js` → función `crearGestorSolicitud()`.
* Cómo funciona: Encapsula dos variables privadas en su ámbito léxico: `estado` (servicio, sala, solicitante, prioridad e insumos seleccionados) y `contadorSolicitudes` (correlativo interno para generar códigos `SOL-101`, `SOL-102`, etc.).
* Justificación técnica: Evita el uso de variables globales mutables y garantiza que el estado de la solicitud solo pueda leerse (como copia inmutable) o modificarse mediante los métodos expuestos (`obtenerEstado`, `actualizarCampo`, `agregarInsumo`, `cambiarCantidad`, `generarNumeroSolicitud`, `reiniciar`).

5.2. Uso de Funciones de Orden Superior (`map`, `filter`, `reduce`)
* `map`:
  * En `src/logic.js` (`obtenerEstado`, `agregarInsumo`, `cambiarCantidad`) para devolver copias inmutables y actualizar cantidades sin mutar directamente los objetos originales.
  * En `src/ui.js` (`renderizarListaInsumos`, `renderizarOpcionesAgregar`) para transformar arreglos de objetos en plantillas HTML dinámicas.
* `filter`:
  * En `src/logic.js` (`cambiarCantidad`) encadenado después de `map` para eliminar automáticamente cualquier insumo cuya cantidad llegue a `0`.
  * En `src/logic.js` (`obtenerInsumosDisponiblesParaAgregar`) para filtrar el catálogo de bodega y mostrar en el selector únicamente los insumos que aún no están en la solicitud.
* `reduce`:
  * En `src/logic.js` (`calcularResumen`) para acumular la sumatoria total de unidades solicitadas (`totalUnidades`) que se refleja en la tarjeta Resumen de solicitud.

5.3. Implementación de Asincronía (Promesas y `async/await`)
* Ubicación: `src/async.js` y consumido desde `src/main.js`.
* Promesa explícita: `obtenerCatalogoInsumos()` retorna `new Promise((resolve, reject) => ...)` con un retardo simulado (`setTimeout`) para cargar el catálogo inicial de bodega y rechazar la promesa si el catálogo está vacío.
* `async/await`:
  * `enviarSolicitudBodega(payloadSolicitud)` en `src/async.js` es una función `async` que espera una promesa de latencia de red y revalida el stock contra el catálogo de bodega antes de devolver el comprobante.
  * `inicializarAplicacion()` y `manejarEnvioSolicitud()` en `src/main.js` consumen estas operaciones con `await` y gestionan el estado de carga del botón de envío.

5.4. Manejo de errores y validaciones
* Validaciones de negocio (`src/logic.js`):
  * `validarSolicitud(estado)` verifica que existan servicio, sala, prioridad y al menos un insumo en la solicitud antes de enviar.
  * `agregarInsumo()` y `cambiarCantidad()` impiden superar el stock disponible de cada referencia lanzando excepciones (`throw new Error(...)`).
* Bloques `try / catch / finally` (`src/main.js`):
  * Todas las operaciones críticas (carga inicial del catálogo, cambio de cantidades, adición de insumos y envío asíncrono) están protegidas con `try/catch`.
  * En `manejarEnvioSolicitud()`, el bloque `finally` asegura que el botón Enviar solicitud vuelva a habilitarse tanto si la promesa se resuelve como si falla.
* Retroalimentación visual (`src/ui.js`):
  * `mostrarAlerta(mensaje, tipo)` despliega banners visibles de éxito o error en la parte superior de la interfaz con atributo `role="alert"` para accesibilidad.

6. Reflexión y decisiones técnicas

1. Inmutabilidad del estado: Al devolver copias en `obtenerEstado()` y usar `map`/`filter` en lugar de mutar arreglos con `push` o `splice`, se previenen efectos secundarios difíciles de depurar en la interfaz.
2. Delegación de eventos: En `src/main.js`, los botones `+` y `−` de los insumos se manejan con un único listener en el contenedor padre (`listaInsumosEl`) en lugar de asignar eventos individuales tras cada renderizado, mejorando el rendimiento y la limpieza del código.
3. Separación de responsabilidades: Ninguna función de `logic.js` o `async.js` accede al `document`. Esto permite reutilizar la lógica de negocio en otro contexto o probarla de forma independiente.

7. Capturas de pantalla

1. Interfaz principal: `![Interfaz principal](./assets/img/01-interfaz-principal.png)`
2. Operación relevante (añadir insumos y envío exitoso): `![Operación relevante](./assets/img/02-operacion-exitosa.png)`
3. Manejo de errores (validación o límite de stock): `![Manejo de errores](./assets/img/03-manejo-errores.png)`

8. Autor

* Estudiante: Carlos Gómez Marín
* Curso: JavaScript Avanzado y Frameworks Frontend — Universidad Fidélitas