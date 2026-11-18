/**
 * Importes informados por el emisor (config.importesInformados).
 *
 * Con esta opción la librería no calcula ningún importe: escribe en el XML el texto
 * recibido, sin convertirlo a número. Así el XML conserva exactamente los valores
 * que el emisor guardó o calculó con aritmética decimal exacta, sin los errores de
 * redondeo de los números de punto flotante.
 */

/** Decimal no negativo, sin exponente, con hasta 15 enteros (tMontoBase y tMontoBase4 del XSD). */
const PATRONES_POR_DECIMALES: { [decimales: number]: RegExp } = {
  4: /^\d{1,15}(\.\d{1,4})?$/,
  8: /^\d{1,15}(\.\d{1,8})?$/,
};

/** Cantidad del ítem: tdCantProSer del XSD, hasta 10 enteros y 4 decimales. */
const PATRON_CANTIDAD = /^\d{1,10}(\.\d{1,4})?$/;

/** Porcentaje: tPorcDesc8 del XSD, de 0 a 100 con hasta 8 decimales. */
const PATRON_PORCENTAJE = /^(100(\.0{1,8})?|\d{1,2}(\.\d{1,8})?)$/;

function leerTexto(contenedor: any, campo: string, ruta: string, patron: RegExp, descripcion: string): string {
  const valor = contenedor ? contenedor[campo] : undefined;
  if (typeof valor !== 'string' || !patron.test(valor)) {
    throw new Error(
      `Con config.importesInformados, ${ruta}.${campo} debe ser un texto con ${descripcion}. Valor recibido: ${valor}`,
    );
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
export function importeInformado(contenedor: any, campo: string, ruta: string, decimales: 4 | 8 = 8): string {
  return leerTexto(
    contenedor,
    campo,
    ruta,
    PATRONES_POR_DECIMALES[decimales],
    `un decimal no negativo, sin exponente, de hasta 15 enteros y ${decimales} decimales`,
  );
}

/** Devuelve la cantidad informada tal como fue recibida. */
export function cantidadInformada(contenedor: any, campo: string, ruta: string): string {
  return leerTexto(contenedor, campo, ruta, PATRON_CANTIDAD, 'un decimal no negativo de hasta 10 enteros y 4 decimales');
}

/** Devuelve el porcentaje informado tal como fue recibido. */
export function porcentajeInformado(contenedor: any, campo: string, ruta: string): string {
  return leerTexto(contenedor, campo, ruta, PATRON_PORCENTAJE, 'un porcentaje de 0 a 100 con hasta 8 decimales');
}

/** Indica si un importe informado es mayor que cero, sin convertirlo a número. */
export function esImporteMayorQueCero(importe: string): boolean {
  return /[1-9]/.test(importe);
}
