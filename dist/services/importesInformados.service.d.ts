/**
 * Importes informados por el emisor (config.importesInformados).
 *
 * Con esta opción la librería no calcula ningún importe: escribe en el XML el texto
 * recibido, sin convertirlo a número. Así el XML conserva exactamente los valores
 * que el emisor guardó o calculó con aritmética decimal exacta, sin los errores de
 * redondeo de los números de punto flotante.
 */
/**
 * Devuelve el importe informado tal como fue recibido.
 *
 * @param contenedor Objeto que contiene el importe.
 * @param campo Nombre del importe dentro del contenedor.
 * @param ruta Ruta del contenedor en `data`, para el mensaje de error.
 * @param decimales Máximo de decimales que admite el campo en el XSD (4 u 8).
 */
export declare function importeInformado(contenedor: any, campo: string, ruta: string, decimales?: 4 | 8): string;
/** Devuelve la cantidad informada tal como fue recibida. */
export declare function cantidadInformada(contenedor: any, campo: string, ruta: string): string;
/** Devuelve el porcentaje informado tal como fue recibido. */
export declare function porcentajeInformado(contenedor: any, campo: string, ruta: string): string;
/** Indica si un importe informado es mayor que cero, sin convertirlo a número. */
export declare function esImporteMayorQueCero(importe: string): boolean;
