const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const jsonDteItem = require('../dist/services/jsonDteItem.service').default;
const jsonDteTotales = require('../dist/services/jsonDteTotales.service').default;
const jsonDeMain = require('../dist/services/jsonDeMain.service').default;

const config = { test: true, sum0_000001SuffixBeforeToFixed: false, importesInformados: true };

function datos() {
  return {
    tipoDocumento: 1,
    tipoImpuesto: 1,
    moneda: 'PYG',
    cliente: { tipoOperacion: 1 },
    items: [
      {
        codigo: 'A-001',
        descripcion: 'Suscripción',
        unidadMedida: 77,
        cantidad: '3',
        precioUnitario: '330000.0000',
        ivaTipo: 1,
        iva: 10,
        ivaProporcion: '100',
        importes: {
          dTotBruOpeItem: '990000.0000',
          dDescItem: '0',
          dDescGloItem: '16666.66666667',
          dTotOpeItem: '939999.99999999',
          dBasGravIVA: '854545.45454545',
          dLiqIVAItem: '85454.54545455',
          dBasExe: '0',
        },
      },
    ],
    totales: {
      dSubExe: '0',
      dSubExo: '0',
      dSub5: '0',
      dSub10: '940000.0000',
      dTotOpe: '940000.0000',
      dTotDesc: '0',
      dTotDescGlotem: '50000.0000',
      dPorcDescTotal: '5.05050505',
      dDescTotal: '50000.0000',
      dRedon: '0',
      dTotGralOpe: '940000.0000',
      dIVA5: '0',
      dIVA10: '85454.5455',
      dLiqTotIVA5: '0',
      dLiqTotIVA10: '0',
      dTotIVA: '85454.5455',
      dBaseGrav5: '0',
      dBaseGrav10: '854545.4545',
      dTBasGraIVA: '854545.4545',
    },
  };
}

describe('config.importesInformados', () => {
  it('escribe los importes del ítem tal como fueron informados, en el orden del XSD', () => {
    const data = datos();
    const [item] = jsonDteItem.generateDatosItemsOperacion({}, data, config);

    assert.equal(item.dCantProSer, '3');
    assert.deepEqual(Object.keys(item.gValorItem), ['dPUniProSer', 'dTotBruOpeItem', 'gValorRestaItem']);
    assert.equal(item.gValorItem.dPUniProSer, '330000.0000');
    assert.equal(item.gValorItem.dTotBruOpeItem, '990000.0000');
    assert.deepEqual(item.gValorItem.gValorRestaItem, {
      dDescItem: '0',
      dDescGloItem: '16666.66666667',
      dAntPreUniIt: 0,
      dAntGloPreUniIt: 0,
      dTotOpeItem: '939999.99999999',
    });
    assert.deepEqual(Object.keys(item.gCamIVA), [
      'iAfecIVA',
      'dDesAfecIVA',
      'dPropIVA',
      'dTasaIVA',
      'dBasGravIVA',
      'dLiqIVAItem',
      'dBasExe',
    ]);
    assert.equal(item.gCamIVA.dPropIVA, '100');
    assert.equal(item.gCamIVA.dBasGravIVA, '854545.45454545');
    assert.equal(item.gCamIVA.dLiqIVAItem, '85454.54545455');
  });

  it('informa dPorcDesIt solo cuando hay descuento por ítem', () => {
    const data = datos();
    data.items[0].importes.dDescItem = '1000.0000';
    data.items[0].importes.dPorcDesIt = '0.3030303';
    const [item] = jsonDteItem.generateDatosItemsOperacion({}, data, config);

    assert.deepEqual(Object.keys(item.gValorItem.gValorRestaItem).slice(0, 3), [
      'dDescItem',
      'dPorcDesIt',
      'dDescGloItem',
    ]);
    assert.equal(item.gValorItem.gValorRestaItem.dPorcDesIt, '0.3030303');
  });

  it('escribe los totales tal como fueron informados, en el orden del XSD', () => {
    const data = datos();
    const items = jsonDteItem.generateDatosItemsOperacion({}, data, config);
    const totales = jsonDteTotales.generateDatosTotales({}, data, items, config);

    assert.deepEqual(Object.keys(totales), [
      'dSubExe',
      'dSubExo',
      'dSub5',
      'dSub10',
      'dTotOpe',
      'dTotDesc',
      'dTotDescGlotem',
      'dTotAntItem',
      'dTotAnt',
      'dPorcDescTotal',
      'dDescTotal',
      'dAnticipo',
      'dRedon',
      'dTotGralOpe',
      'dIVA5',
      'dIVA10',
      'dLiqTotIVA5',
      'dLiqTotIVA10',
      'dTotIVA',
      'dBaseGrav5',
      'dBaseGrav10',
      'dTBasGraIVA',
    ]);
    assert.equal(totales.dSub10, '940000.0000');
    assert.equal(totales.dIVA10, '85454.5455');
    assert.equal(totales.dTotGralOpe, '940000.0000');
  });

  it('rechaza importes ausentes, numéricos o con más decimales que los admitidos', () => {
    const sinImporte = datos();
    delete sinImporte.items[0].importes.dTotOpeItem;
    assert.throws(() => jsonDteItem.generateDatosItemsOperacion({}, sinImporte, config), /dTotOpeItem/);

    const numerico = datos();
    numerico.items[0].importes.dTotBruOpeItem = 990000;
    assert.throws(() => jsonDteItem.generateDatosItemsOperacion({}, numerico, config), /dTotBruOpeItem/);

    const conDecimales = datos();
    conDecimales.totales.dRedon = '0.00001';
    const items = jsonDteItem.generateDatosItemsOperacion({}, conDecimales, config);
    assert.throws(() => jsonDteTotales.generateDatosTotales({}, conDecimales, items, config), /dRedon/);
  });

  it('rechaza el descuento global calculado por la librería y los anticipos', () => {
    const conDescuentoGlobal = datos();
    conDescuentoGlobal.descuentoGlobal = 50000;
    assert.throws(() => jsonDteItem.generateDatosItemsOperacion({}, conDescuentoGlobal, config), /descuentoGlobal/);

    const conAnticipo = datos();
    conAnticipo.items[0].anticipo = '100';
    assert.throws(() => jsonDteItem.generateDatosItemsOperacion({}, conAnticipo, config), /anticipos/);
  });

  it('escribe la entrega inicial del crédito informada en condicion.credito.montoEntrega', () => {
    const data = datos();
    data.condicion = {
      tipo: 2,
      entregas: [{ tipo: 1, monto: '100000.5000', moneda: 'PYG' }],
      credito: { tipo: 1, plazo: '30 días', montoEntrega: '100000.5000' },
    };
    jsonDeMain.json = { rDE: { DE: { gDtipDE: {} } } };
    jsonDeMain.generateDatosCondicionOperacionDE({}, data, config);

    const condicion = jsonDeMain.json.rDE.DE.gDtipDE.gCamCond;
    assert.equal(condicion.gPaConEIni[0].dMonTiPag, '100000.5000');
    assert.equal(condicion.gPagCred.dMonEnt, '100000.5000');

    delete data.condicion.credito.montoEntrega;
    jsonDeMain.json = { rDE: { DE: { gDtipDE: {} } } };
    assert.throws(
      () => jsonDeMain.generateDatosCondicionOperacionDE({}, data, config),
      /data\.condicion\.credito\.montoEntrega/,
    );
  });
});
