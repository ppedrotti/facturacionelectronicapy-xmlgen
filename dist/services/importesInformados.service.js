"use strict";
/**
 * Importes informados por el emisor (config.importesInformados).
 *
 * Con esta opción la librería no calcula ningún importe: escribe en el XML el texto
 * recibido, sin convertirlo a número. Así el XML conserva exactamente los valores
 * que el emisor guardó o calculó con aritmética decimal exacta, sin los errores de
 * redondeo de los números de punto flotante.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.esImporteMayorQueCero = exports.porcentajeInformado = exports.cantidadInformada = exports.importeInformado = void 0;
/** Decimal no negativo, sin exponente, con hasta 15 enteros (tMontoBase y tMontoBase4 del XSD). */
const PATRONES_POR_DECIMALES = {
    4: /^\d{1,15}(\.\d{1,4})?$/,
    8: /^\d{1,15}(\.\d{1,8})?$/,
};
/** Cantidad del ítem: tdCantProSer del XSD, hasta 10 enteros y 4 decimales. */
const PATRON_CANTIDAD = /^\d{1,10}(\.\d{1,4})?$/;
/** Porcentaje: tPorcDesc8 del XSD, de 0 a 100 con hasta 8 decimales. */
const PATRON_PORCENTAJE = /^(100(\.0{1,8})?|\d{1,2}(\.\d{1,8})?)$/;
function leerTexto(contenedor, campo, ruta, patron, descripcion) {
    const valor = contenedor ? contenedor[campo] : undefined;
    if (typeof valor !== 'string' || !patron.test(valor)) {
        throw new Error(`Con config.importesInformados, ${ruta}.${campo} debe ser un texto con ${descripcion}. Valor recibido: ${valor}`);
    }
    return valor;
}
/**
 * Devuelve el importe informado tal como fue recibido.
 *
 * @param contenedor Objeto que contiene el importe.
 * @param campo Nombre del importe dentro del contenedor.
 * @param ruta Ruta del contenedor en `data`, para el mensaje de error.
 * @param decimales Máximo de decimales que admite el campo en el XSD (4 u 8).
 */
function importeInformado(contenedor, campo, ruta, decimales = 8) {
    return leerTexto(contenedor, campo, ruta, PATRONES_POR_DECIMALES[decimales], `un decimal no negativo, sin exponente, de hasta 15 enteros y ${decimales} decimales`);
}
exports.importeInformado = importeInformado;
/** Devuelve la cantidad informada tal como fue recibida. */
function cantidadInformada(contenedor, campo, ruta) {
    return leerTexto(contenedor, campo, ruta, PATRON_CANTIDAD, 'un decimal no negativo de hasta 10 enteros y 4 decimales');
}
exports.cantidadInformada = cantidadInformada;
/** Devuelve el porcentaje informado tal como fue recibido. */
function porcentajeInformado(contenedor, campo, ruta) {
    return leerTexto(contenedor, campo, ruta, PATRON_PORCENTAJE, 'un porcentaje de 0 a 100 con hasta 8 decimales');
}
exports.porcentajeInformado = porcentajeInformado;
/** Indica si un importe informado es mayor que cero, sin convertirlo a número. */
function esImporteMayorQueCero(importe) {
    return /[1-9]/.test(importe);
}
exports.esImporteMayorQueCero = esImporteMayorQueCero;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW1wb3J0ZXNJbmZvcm1hZG9zLnNlcnZpY2UuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi9zcmMvc2VydmljZXMvaW1wb3J0ZXNJbmZvcm1hZG9zLnNlcnZpY2UudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IjtBQUFBOzs7Ozs7O0dBT0c7OztBQUVILG1HQUFtRztBQUNuRyxNQUFNLHNCQUFzQixHQUFvQztJQUM5RCxDQUFDLEVBQUUsd0JBQXdCO0lBQzNCLENBQUMsRUFBRSx3QkFBd0I7Q0FDNUIsQ0FBQztBQUVGLCtFQUErRTtBQUMvRSxNQUFNLGVBQWUsR0FBRyx3QkFBd0IsQ0FBQztBQUVqRCx3RUFBd0U7QUFDeEUsTUFBTSxpQkFBaUIsR0FBRyx3Q0FBd0MsQ0FBQztBQUVuRSxTQUFTLFNBQVMsQ0FBQyxVQUFlLEVBQUUsS0FBYSxFQUFFLElBQVksRUFBRSxNQUFjLEVBQUUsV0FBbUI7SUFDbEcsTUFBTSxLQUFLLEdBQUcsVUFBVSxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsS0FBSyxDQUFDLENBQUMsQ0FBQyxDQUFDLFNBQVMsQ0FBQztJQUN6RCxJQUFJLE9BQU8sS0FBSyxLQUFLLFFBQVEsSUFBSSxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEVBQUU7UUFDcEQsTUFBTSxJQUFJLEtBQUssQ0FDYixrQ0FBa0MsSUFBSSxJQUFJLEtBQUssMEJBQTBCLFdBQVcscUJBQXFCLEtBQUssRUFBRSxDQUNqSCxDQUFDO0tBQ0g7SUFDRCxPQUFPLEtBQUssQ0FBQztBQUNmLENBQUM7QUFFRDs7Ozs7OztHQU9HO0FBQ0gsU0FBZ0IsZ0JBQWdCLENBQUMsVUFBZSxFQUFFLEtBQWEsRUFBRSxJQUFZLEVBQUUsWUFBbUIsQ0FBQztJQUNqRyxPQUFPLFNBQVMsQ0FDZCxVQUFVLEVBQ1YsS0FBSyxFQUNMLElBQUksRUFDSixzQkFBc0IsQ0FBQyxTQUFTLENBQUMsRUFDakMsZ0VBQWdFLFNBQVMsWUFBWSxDQUN0RixDQUFDO0FBQ0osQ0FBQztBQVJELDRDQVFDO0FBRUQsNERBQTREO0FBQzVELFNBQWdCLGlCQUFpQixDQUFDLFVBQWUsRUFBRSxLQUFhLEVBQUUsSUFBWTtJQUM1RSxPQUFPLFNBQVMsQ0FBQyxVQUFVLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxlQUFlLEVBQUUsMERBQTBELENBQUMsQ0FBQztBQUN6SCxDQUFDO0FBRkQsOENBRUM7QUFFRCw4REFBOEQ7QUFDOUQsU0FBZ0IsbUJBQW1CLENBQUMsVUFBZSxFQUFFLEtBQWEsRUFBRSxJQUFZO0lBQzlFLE9BQU8sU0FBUyxDQUFDLFVBQVUsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLGlCQUFpQixFQUFFLGdEQUFnRCxDQUFDLENBQUM7QUFDakgsQ0FBQztBQUZELGtEQUVDO0FBRUQsa0ZBQWtGO0FBQ2xGLFNBQWdCLHFCQUFxQixDQUFDLE9BQWU7SUFDbkQsT0FBTyxPQUFPLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxDQUFDO0FBQy9CLENBQUM7QUFGRCxzREFFQyJ9