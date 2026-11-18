interface XmlgenConfig {
  defaultValues?: boolean;
  arrayValuesSeparator?: string;
  errorSeparator?: string;
  errorLimit?: number;
  redondeoSedeco?: boolean;
  decimals?: number;
  taxDecimals?: number;
  pygDecimals?: number;
  pygTaxDecimals?: number;
  /**
   * Cantidad de decimales para resultados parciales de base de impuestos (dBasExe, dBasGravIva, dLiqIVAItem)
   */
  partialTaxDecimals?: number;
  userObjectRemove?: boolean;
  test: boolean; //Indica si se debe generar XML en formato de TEST, por default false, a partir del 21/04/2023
  sum0_000001SuffixBeforeToFixed: boolean;
  /**
   * Con true la librería no calcula importes: los toma como texto de `data.items[].importes`,
   * `data.totales` y de los montos de pago, y los escribe en el XML sin modificarlos.
   * Ver src/services/importesInformados.service.ts.
   */
  importesInformados?: boolean;
  //debug?: boolean
}

export { XmlgenConfig };
