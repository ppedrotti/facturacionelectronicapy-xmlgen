"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const importesInformados_service_1 = require("./importesInformados.service");
class JSonDteTotalesService {
    /**
     * F con config.importesInformados: escribe los importes de data.totales tal como fueron
     * recibidos, con el mismo orden y las mismas condiciones de presencia que generateDatosTotales.
     * No admite anticipos ni comisión.
     */
    generateDatosTotalesInformados(data, items) {
        const totales = data['totales'];
        const ruta = 'data.totales';
        if (!totales || typeof totales !== 'object') {
            throw new Error('Con config.importesInformados, debe informar ' + ruta);
        }
        if (data['comision']) {
            throw new Error('Con config.importesInformados no se admite data.comision');
        }
        let moneda = data['moneda'] || 'PYG';
        //Mismo criterio que generateDatosTotales para informar dSub5, dSub10 y los totales de IVA
        const agregarDSub = (data['tipoImpuesto'] == 1 || data['tipoImpuesto'] == 5) &&
            items.some((item) => item['gCamIVA'] && (item['gCamIVA']['iAfecIVA'] == 1 || item['gCamIVA']['iAfecIVA'] == 4));
        const leer = (campo) => importesInformados_service_1.importeInformado(totales, campo, ruta);
        let jsonResult = {
            dSubExe: leer('dSubExe'),
            dSubExo: leer('dSubExo'),
        };
        if (agregarDSub) {
            jsonResult['dSub5'] = leer('dSub5');
            jsonResult['dSub10'] = leer('dSub10');
        }
        jsonResult['dTotOpe'] = leer('dTotOpe');
        jsonResult['dTotDesc'] = leer('dTotDesc');
        jsonResult['dTotDescGlotem'] = leer('dTotDescGlotem');
        jsonResult['dTotAntItem'] = 0;
        jsonResult['dTotAnt'] = 0;
        jsonResult['dPorcDescTotal'] = importesInformados_service_1.porcentajeInformado(totales, 'dPorcDescTotal', ruta);
        jsonResult['dDescTotal'] = leer('dDescTotal');
        jsonResult['dAnticipo'] = 0;
        jsonResult['dRedon'] = importesInformados_service_1.importeInformado(totales, 'dRedon', ruta, 4);
        jsonResult['dTotGralOpe'] = leer('dTotGralOpe');
        if (agregarDSub) {
            jsonResult['dIVA5'] = leer('dIVA5');
            jsonResult['dIVA10'] = leer('dIVA10');
            jsonResult['dLiqTotIVA5'] = leer('dLiqTotIVA5');
            jsonResult['dLiqTotIVA10'] = leer('dLiqTotIVA10');
            jsonResult['dTotIVA'] = leer('dTotIVA');
            jsonResult['dBaseGrav5'] = leer('dBaseGrav5');
            jsonResult['dBaseGrav10'] = leer('dBaseGrav10');
            jsonResult['dTBasGraIVA'] = leer('dTBasGraIVA');
        }
        if (moneda != 'PYG') {
            jsonResult['dTotalGs'] = leer('dTotalGs');
        }
        return jsonResult;
    }
    /**
     * F. Campos que describen los subtotales y totales de la transacción documentada (F001-F099)
     *
     * @param params
     * @param data
     * @param options
     */
    generateDatosTotales(params, data, items, config) {
        if (config.importesInformados === true) {
            return this.generateDatosTotalesInformados(data, items);
        }
        let moneda = data['moneda'];
        if (!moneda && config.defaultValues === true) {
            moneda = 'PYG';
        }
        let dSubExe = 0, dSubExo = 0, dSub5 = 0, dSub10 = 0, dTotOpeSinDescuento = 0, dTotOpe = 0, dTotDesc = 0, dTotDescGlotem = 0, dTotAntItem = 0, dTotAnt = 0, dDescTotal = 0, dAnticipo = 0, dTotOpeGs = 0, dIVA5 = 0, dIVA10 = 0, dLiqTotIVA5 = 0, dLiqTotIVA10 = 0, dBaseGrav5 = 0, dBaseGrav10 = 0;
        let agregarDSub = false;
        //Crear las variables
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            if (item['gCamIVA']) {
                //gCamIVA puede ser null (MT150=No informar si D013=2 y C002= 4 o 7)
                //Subtotal (exenta o iva parcial)
                if (item['gCamIVA']['iAfecIVA'] == 3 || item['gCamIVA']['iAfecIVA'] == 4) {
                    //E731==3
                    let sumaExenta = 0;
                    if (item['gCamIVA']['iAfecIVA'] == 3) {
                        sumaExenta += item['gValorItem']['gValorRestaItem']['dTotOpeItem']; //Suma de EA008
                    }
                    if (item['gCamIVA']['iAfecIVA'] == 4) {
                        sumaExenta += item['gCamIVA']['dBasExe']; //Suma de E737
                    }
                    dSubExe += sumaExenta; //Suma de EA008
                }
                //Exenta
                if (item['gCamIVA']['iAfecIVA'] == 2) {
                    //E731==2
                    dSubExo += item['gValorItem']['gValorRestaItem']['dTotOpeItem']; //Suma de EA008
                }
                //Gravadas 5 o 10
                if (item['gCamIVA']['iAfecIVA'] == 1 || item['gCamIVA']['iAfecIVA'] == 4) {
                    //if (!(data['tipoImpuesto'] != 1)) {
                    if (data['tipoImpuesto'] == 1 || data['tipoImpuesto'] == 5) {
                        //Esta condicion se repite en linea 219
                        //No debe existir si D013 != 1
                        if (item['gCamIVA']['dTasaIVA'] == 5) {
                            //E734
                            let sumaGrav5 = 0;
                            if (item['gCamIVA']['iAfecIVA'] == 1) {
                                sumaGrav5 += item['gValorItem']['gValorRestaItem']['dTotOpeItem']; //EA008
                            }
                            if (item['gCamIVA']['iAfecIVA'] == 4) {
                                sumaGrav5 += item['gCamIVA']['dBasGravIVA'] + item['gCamIVA']['dLiqIVAItem']; //E735 + E736. NT 13
                            }
                            dSub5 += sumaGrav5;
                        }
                        if (item['gCamIVA']['dTasaIVA'] == 10) {
                            let sumaGrav10 = 0;
                            if (item['gCamIVA']['iAfecIVA'] == 1) {
                                sumaGrav10 += item['gValorItem']['gValorRestaItem']['dTotOpeItem']; //EA008
                            }
                            if (item['gCamIVA']['iAfecIVA'] == 4) {
                                sumaGrav10 += item['gCamIVA']['dBasGravIVA'] + item['gCamIVA']['dLiqIVAItem']; //E735 + E736. NT 13
                            }
                            dSub10 += sumaGrav10;
                            //dSub10 += item['gValorItem']['gValorRestaItem']['dTotOpeItem'];
                        }
                        agregarDSub = true;
                    }
                }
                //---
                if (!(data['tipoImpuesto'] != 1 && data['tipoImpuesto'] != 5)) {
                    //No debe existir si D013 != 1 o D013 != 5
                    if (item['gCamIVA']['dTasaIVA'] == 5) {
                        //E734
                        dIVA5 += item['gCamIVA']['dLiqIVAItem'];
                        //dLiqTotIVA5 = 0;    //se hace mas adelante, despues de obtener el redondeo
                        dBaseGrav5 += item['gCamIVA']['dBasGravIVA'];
                    }
                    if (item['gCamIVA']['dTasaIVA'] == 10) {
                        dIVA10 += item['gCamIVA']['dLiqIVAItem'];
                        //dLiqTotIVA10 = 0;   //se hace mas adelante, despues de obtener el redondeo
                        dBaseGrav10 += item['gCamIVA']['dBasGravIVA'];
                    }
                }
            }
            //---
            if (data['tipoDocumento'] == 4) {
                dTotOpe += item['gValorItem']['gValorRestaItem']['dTotOpeItem'];
            }
            //Ahora mismo dTotOpeSinDescuento solo es el precio por la cantidad y se usa para calcular mas adelante
            //dPorcDescTotal (OJO: Si dPorcDescTotal solo debe estar relacionado al total, entonces al dPUniProSer
            //hay que restarle el dDescItem antes de multiplicar por la cantidad)
            dTotOpeSinDescuento += item['gValorItem']['dPUniProSer'] * item['dCantProSer'];
            dTotDesc += (item['gValorItem']['gValorRestaItem']['dDescItem'] || 0) * item['dCantProSer'];
            //Este calculo no sale exactamente igual por la diferencia de decimales, entonces usa directo en enviado por el usuario.
            //Ya no suma el descuento global calculado
            //dTotDescGlotem += (item.gValorItem?.gValorRestaItem?.dDescGloItem || 0) * item['dCantProSer'];
            dTotAntItem += (item['gValorItem']['gValorRestaItem']['dAntPreUniIt'] || 0) * item['dCantProSer'];
            dTotAnt += (item['gValorItem']['gValorRestaItem']['dAntGloPreUniIt'] || 0) * item['dCantProSer'];
            //Ya no suma el descuento global calculado
            //dDescTotal = dTotDesc + dTotDescGlotem;
            dAnticipo = dTotAntItem + dTotAnt;
            dTotOpeGs += item['gValorItem']['gValorRestaItem']['dTotOpeGs']; //Suma del monto total en Gs.
        } //end-for
        //Finalmente sobreescribe de vuelta con el que paso el usuario.
        dTotDescGlotem = +data.descuentoGlobal || 0;
        dDescTotal = dTotDesc + dTotDescGlotem;
        if (data['tipoImpuesto'] == 1 ||
            data['tipoImpuesto'] == 3 ||
            data['tipoImpuesto'] == 4 ||
            data['tipoImpuesto'] == 5) {
            if (data['tipoDocumento'] != 4) {
                dTotOpe = dSubExe + dSubExo + dSub5 + dSub10; // Suma (F002, F003, F004 y F005)
            }
        }
        if (data.moneda != 'PYG') {
            dTotOpe = parseFloat(dTotOpe.toFixed(config.decimals));
        }
        let dRedon = 0;
        if (config.redondeoSedeco) {
            if (data.moneda === 'PYG') {
                dRedon = this.redondeoSedeco(dTotOpe);
            }
            else {
                //Observación: Para monedas extranjeras o cualquier otro cálculo que contenga decimales, las reglas de validación
                //aceptarán redondeos de 50 céntimos (por encima o por debajo)
                if (dTotOpe % 1 != 0) {
                    //Es moneda extranjera, en decimal
                    //console.log('Moneda extranjera decimal ' + dTotOpe);
                }
            }
        }
        if (!(data['tipoImpuesto'] != 1 && data['tipoImpuesto'] != 5)) {
            //No debe existir si D013 != 1 o D013 != 5
            if (dIVA5 > 0) {
                /*dLiqTotIVA5 = dRedon / 1.05; //Consultar
                dLiqTotIVA5 = Math.round(dLiqTotIVA5);*/
                dLiqTotIVA5 = dRedon / 1.05; //Consultar
                dLiqTotIVA5 = Math.round(dLiqTotIVA5);
                dLiqTotIVA5 = 0;
            }
            if (dIVA10 > 0) {
                /*dLiqTotIVA10 = dRedon / 1.1;
                dLiqTotIVA10 = Math.round(dLiqTotIVA10);*/
                dLiqTotIVA10 = dRedon / 1.1;
                dLiqTotIVA10 = Math.round(dLiqTotIVA10);
                dLiqTotIVA10 = 0;
            }
        }
        let comisionLiquid = ((data['comision'] || 0) * 10) / 100;
        //---
        //Corresponde al cálculo aritmético F008 - F013 + F025
        let dTotGralOpe = dTotOpe - dRedon + (data['comision'] || 0);
        if (data.moneda != 'PYG') {
            dTotGralOpe = parseFloat(dTotGralOpe.toFixed(config.decimals));
        }
        else {
            dTotGralOpe = parseFloat(dTotGralOpe.toFixed(config.pygDecimals));
        }
        //dTotOpe + dRedon + dComi;
        //Si C002 = 1, 5 o 6, entonces dTotGralOpe(F014) = F008 - F011 - F012 - F013
        /*if (data['tipoDocumento'] == 1 || data['tipoDocumento'] == 5 || data['tipoDocumento'] == 6) {
          dTotGralOpe = dTotOpe - dDescTotal - dAnticipo - dRedon;
        }*/
        //---
        //Asignar al JSON DATA
        if (data.moneda != 'PYG') {
            dSubExe = parseFloat(dSubExe.toFixed(config.taxDecimals));
            dSubExo = parseFloat(dSubExo.toFixed(config.taxDecimals));
        }
        else {
            dSubExe = parseFloat(dSubExe.toFixed(config.pygTaxDecimals));
            dSubExo = parseFloat(dSubExo.toFixed(config.pygTaxDecimals));
        }
        let jsonResult = {
            dSubExe: dSubExe,
            dSubExo: dSubExo,
        };
        if (agregarDSub) {
            //if (!(data['tipoImpuesto'] != 1)) {
            if (data['tipoImpuesto'] == 1 || data['tipoImpuesto'] == 5) {
                //Esta condicion se repite en linea 64
                //No debe existir si D013 != 1        if (dSub5 > 0) {
                if (dSub5 > 0) {
                    jsonResult['dSub5'] = dSub5;
                    if (data.moneda !== 'PYG') {
                        jsonResult['dSub5'] = parseFloat(dSub5.toFixed(config.taxDecimals));
                    }
                    else {
                        jsonResult['dSub5'] = parseFloat(dSub5.toFixed(config.pygTaxDecimals));
                    }
                }
                else {
                    jsonResult['dSub5'] = 0;
                }
                if (dSub10 > 0) {
                    jsonResult['dSub10'] = dSub10;
                    if (data.moneda !== 'PYG') {
                        //Redondea el tax, independiente a la moneda
                        jsonResult['dSub10'] = parseFloat(dSub10.toFixed(config.taxDecimals));
                    }
                    else {
                        jsonResult['dSub10'] = parseFloat(dSub10.toFixed(config.pygTaxDecimals));
                    }
                }
                else {
                    jsonResult['dSub10'] = 0;
                }
            }
        }
        if (data.moneda != 'PYG') {
            dTotOpe = parseFloat(dTotOpe.toFixed(config.decimals));
        }
        else {
            dTotOpe = parseFloat(dTotOpe.toFixed(config.pygDecimals));
        }
        if (data.moneda != 'PYG') {
            dTotDesc = parseFloat(dTotDesc.toFixed(config.decimals));
        }
        else {
            dTotDesc = parseFloat(dTotDesc.toFixed(config.pygDecimals));
        }
        if (data.moneda != 'PYG') {
            dTotDescGlotem = parseFloat(dTotDescGlotem.toFixed(config.decimals));
        }
        else {
            dTotDescGlotem = parseFloat(dTotDescGlotem.toFixed(config.pygDecimals));
        }
        if (data.moneda != 'PYG') {
            dDescTotal = parseFloat(dDescTotal.toFixed(config.decimals));
        }
        else {
            dDescTotal = parseFloat(dDescTotal.toFixed(config.pygDecimals));
        }
        if (data.moneda != 'PYG') {
            dTotOpe = parseFloat(dTotOpe.toFixed(config.decimals)); //Este esta repetido en la linea 218, verificar
        }
        else {
            dTotOpe = parseFloat(dTotOpe.toFixed(config.pygDecimals));
        }
        //---
        if (data.moneda != 'PYG') {
            dTotAntItem = parseFloat(dTotAntItem.toFixed(config.decimals));
        }
        else {
            dTotAntItem = parseFloat(dTotAntItem.toFixed(config.pygDecimals));
        }
        if (data.moneda != 'PYG') {
            dTotAnt = parseFloat(dTotAnt.toFixed(config.decimals));
        }
        else {
            dTotAnt = parseFloat(dTotAnt.toFixed(config.pygDecimals));
        }
        if (data.moneda != 'PYG') {
            dAnticipo = parseFloat(dAnticipo.toFixed(config.decimals));
        }
        else {
            dAnticipo = parseFloat(dAnticipo.toFixed(config.pygDecimals));
        }
        jsonResult = Object.assign(jsonResult, {
            dTotOpe: dTotOpe,
            dTotDesc: dTotDesc,
            dTotDescGlotem: dTotDescGlotem,
            dTotAntItem: dTotAntItem,
            dTotAnt: dTotAnt,
            dPorcDescTotal: 0,
            dDescTotal: dDescTotal,
            dAnticipo: dAnticipo,
            dRedon: dRedon,
        });
        if (data['comision'] > 0) {
            jsonResult['dComi'] = data['comision'];
        }
        jsonResult = Object.assign(jsonResult, {
            dTotGralOpe: dTotGralOpe,
        });
        //Redondeo
        //No se por que se puso este pero genera error en los redondeos al calcular, HB
        //Deshabilitado 05 05 23
        //Redondeo
        if (data.moneda !== 'PYG') {
            dIVA5 = parseFloat(dIVA5.toFixed(config.taxDecimals));
            dIVA10 = parseFloat(dIVA10.toFixed(config.taxDecimals));
            dLiqTotIVA5 = parseFloat(dLiqTotIVA5.toFixed(config.taxDecimals));
            dLiqTotIVA10 = parseFloat(dLiqTotIVA10.toFixed(config.taxDecimals));
        }
        else {
            //Si la moneda es PYG, no asignar decimales en los impuestos previos de iva.
            dIVA5 = parseFloat(dIVA5.toFixed(config.pygTaxDecimals));
            dIVA10 = parseFloat(dIVA10.toFixed(config.pygTaxDecimals));
            dLiqTotIVA5 = parseFloat(dLiqTotIVA5.toFixed(config.pygTaxDecimals));
            dLiqTotIVA10 = parseFloat(dLiqTotIVA10.toFixed(config.pygTaxDecimals));
        }
        if (agregarDSub) {
            if (data.tipoImpuesto == 1 || data.tipoImpuesto == 5) {
                //D013
                jsonResult['dIVA5'] = dIVA5;
                jsonResult['dIVA10'] = dIVA10;
                jsonResult['dLiqTotIVA5'] = dLiqTotIVA5;
                jsonResult['dLiqTotIVA10'] = dLiqTotIVA10;
            }
        }
        if (comisionLiquid > 0) {
            jsonResult = Object.assign(jsonResult, {
                dIVAComi: comisionLiquid,
            });
        }
        if (agregarDSub) {
            if (data.tipoImpuesto == 1 || data.tipoImpuesto == 5) {
                //D013
                //dTotIva: No debe existir el campo si D013 ≠ 1 o D013≠5
                if (dIVA5 > 0 || dIVA10 > 0 || dLiqTotIVA5 > 0 || dLiqTotIVA10 > 0 || comisionLiquid > 0) {
                    jsonResult['dTotIVA'] = dIVA5 + dIVA10 - dLiqTotIVA5 - dLiqTotIVA10 + comisionLiquid;
                    //Redondeo
                    if (data.moneda !== 'PYG') {
                        jsonResult['dTotIVA'] = parseFloat(jsonResult['dTotIVA'].toFixed(config.taxDecimals));
                    }
                    else {
                        jsonResult['dTotIVA'] = parseFloat(jsonResult['dTotIVA'].toFixed(config.pygTaxDecimals));
                    }
                }
                else {
                    jsonResult['dTotIVA'] = 0;
                }
                if (dBaseGrav5 > 0) {
                    //Redondeo
                    if (data.moneda !== 'PYG') {
                        dBaseGrav5 = parseFloat(dBaseGrav5.toFixed(config.taxDecimals));
                    }
                    else {
                        dBaseGrav5 = parseFloat(dBaseGrav5.toFixed(config.pygTaxDecimals));
                    }
                    jsonResult['dBaseGrav5'] = dBaseGrav5;
                }
                else {
                    jsonResult['dBaseGrav5'] = 0;
                }
                if (dBaseGrav10 > 0) {
                    //Redondeo
                    if (data.moneda !== 'PYG') {
                        dBaseGrav10 = parseFloat(dBaseGrav10.toFixed(config.taxDecimals));
                    }
                    else {
                        dBaseGrav10 = parseFloat(dBaseGrav10.toFixed(config.pygTaxDecimals));
                    }
                    jsonResult['dBaseGrav10'] = dBaseGrav10;
                }
                else {
                    jsonResult['dBaseGrav10'] = 0;
                }
                if (dBaseGrav5 > 0 || dBaseGrav10 > 0) {
                    let toFixed = config.taxDecimals;
                    if (moneda == 'PYG') {
                        toFixed = config.pygTaxDecimals;
                    }
                    jsonResult['dTBasGraIVA'] = parseFloat(((dBaseGrav5 > 0 ? dBaseGrav5 : 0) + (dBaseGrav10 > 0 ? dBaseGrav10 : 0)).toFixed(toFixed));
                }
                else {
                    jsonResult['dTBasGraIVA'] = 0;
                }
            }
        }
        if (moneda != 'PYG') {
            //Si es en otra moneda que no sea PYG
            //Utiliza el Decimales en Guaranies pygDecimals
            if (data['condicionTipoCambio'] == 1) {
                //Por el Global
                jsonResult['dTotalGs'] = parseFloat((dTotGralOpe * data['cambio']).toFixed(config.pygDecimals));
            }
            else {
                //TODO Este hay que ver la forma de que el totalGS sea por la multiplicacion con el cambio de cada item, al final
                // o ver como seria, hacer pruebas
                jsonResult['dTotalGs'] = parseFloat((dTotGralOpe * data['cambio']).toFixed(config.pygDecimals));
            }
        }
        else {
            //No informar si D015 = PYG
        }
        //Calculo del % de descuento Global
        if (jsonResult['dTotDescGlotem'] > 0) {
            jsonResult['dPorcDescTotal'] = ((dTotDescGlotem * 100) / dTotOpeSinDescuento).toFixed(8); //Maximo permitido
        }
        return jsonResult;
    }
    /**
     * En consideración a la Resolución 347 del 2014 (Secretaría de Defensa del Consumidor-
     * SEDECO). Las reglas de redondeo aplican a múltiplos de 50 guaraníes
     *
     * Obtiene solo la parte del valor de redondeo, para obtener el monto del reondeo hay
     * que restar el valor de éste calculo
     *
     * @param numero
     * @returns
     */
    redondeoSedeco(numero) {
        let parteDecimal = parseFloat((numero / 100).toFixed(2));
        let parteEntera = (numero / 100.0) | 0;
        let resta = parseFloat((parteDecimal - parteEntera).toFixed(2));
        let aComparar = parseFloat((resta * 100).toFixed(2));
        if (aComparar == 50) {
            return 0;
        }
        else if (aComparar > 50) {
            var diferencia = aComparar - 50;
            return diferencia;
        }
        else {
            //Redondear a 000
            var diferencia = 50 - (50 - aComparar);
            return diferencia;
        }
    }
}
exports.default = new JSonDteTotalesService();
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoianNvbkR0ZVRvdGFsZXMuc2VydmljZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9zZXJ2aWNlcy9qc29uRHRlVG90YWxlcy5zZXJ2aWNlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7O0FBQ0EsNkVBQXFGO0FBRXJGLE1BQU0scUJBQXFCO0lBQ3pCOzs7O09BSUc7SUFDSyw4QkFBOEIsQ0FBQyxJQUFTLEVBQUUsS0FBWTtRQUM1RCxNQUFNLE9BQU8sR0FBRyxJQUFJLENBQUMsU0FBUyxDQUFDLENBQUM7UUFDaEMsTUFBTSxJQUFJLEdBQUcsY0FBYyxDQUFDO1FBRTVCLElBQUksQ0FBQyxPQUFPLElBQUksT0FBTyxPQUFPLEtBQUssUUFBUSxFQUFFO1lBQzNDLE1BQU0sSUFBSSxLQUFLLENBQUMsK0NBQStDLEdBQUcsSUFBSSxDQUFDLENBQUM7U0FDekU7UUFDRCxJQUFJLElBQUksQ0FBQyxVQUFVLENBQUMsRUFBRTtZQUNwQixNQUFNLElBQUksS0FBSyxDQUFDLDBEQUEwRCxDQUFDLENBQUM7U0FDN0U7UUFFRCxJQUFJLE1BQU0sR0FBRyxJQUFJLENBQUMsUUFBUSxDQUFDLElBQUksS0FBSyxDQUFDO1FBRXJDLDBGQUEwRjtRQUMxRixNQUFNLFdBQVcsR0FDZixDQUFDLElBQUksQ0FBQyxjQUFjLENBQUMsSUFBSSxDQUFDLElBQUksSUFBSSxDQUFDLGNBQWMsQ0FBQyxJQUFJLENBQUMsQ0FBQztZQUN4RCxLQUFLLENBQUMsSUFBSSxDQUFDLENBQUMsSUFBSSxFQUFFLEVBQUUsQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLENBQUMsVUFBVSxDQUFDLElBQUksQ0FBQyxJQUFJLElBQUksQ0FBQyxTQUFTLENBQUMsQ0FBQyxVQUFVLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBRWxILE1BQU0sSUFBSSxHQUFHLENBQUMsS0FBYSxFQUFFLEVBQUUsQ0FBQyw2Q0FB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