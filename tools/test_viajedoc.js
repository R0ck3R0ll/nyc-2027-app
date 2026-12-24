// Prueba de app/js/viajedoc.js con un documento inventado (nunca datos reales: el repositorio es público).
const assert = require('assert');
const V = require('../app/js/viajedoc.js');
const L = (y, ...c) => ({ y, c });
function tramo(y, de, a, aDe, aA, num, sal, lle) {
  return [L(y, [43, de], [489, a]), L(y - 13, [43, aDe], [477, aA]),
    L(y - 39, [43, 'REFERENCIA DE LA COMPAÑÍA'], [153, 'COMPAÑÍA'], [273, 'N° VUELO'], [370, 'CLASE'], [466, 'TERMINAL']),
    L(y - 53, [43, 'ABC123'], [153, 'AEROLÍNEA'], [273, num], [370, 'Economy class']),
    L(y - 70, [43, 'CONVOCATORIA']), L(y - 73, [153, 'SALIDA'], [273, 'LLEGADA'], [370, 'EQUIPAJE']),
    L(y - 91, [43, '01/01/2027 00:01'], [153, sal], [273, lle], [370, '1 equipaje'])];
}
const doc = [
  [L(332, [59, 'Vuelo de ida']), L(307, [59, 'Vuelo de vuelta']), L(282, [59, 'Hotel']), L(158, [59, 'Anexos'])],
  [L(787, [25, 'Vuelo de ida']), L(500, [28, 'Adulto 1'], [72, 'Sr. PRUEBA(ES) Pepe'], [278, 'Pasaporte n° X0000000']),
    ...tramo(366, 'MÁLAGA', 'NUEVA YORK', 'Malaga', 'John F. Kennedy', 'XX100', '01/01/2027 - 12:00', '01/01/2027 - 15:00')],
  [L(787, [25, 'Vuelo de vuelta']),
    ...tramo(366, 'NUEVA YORK', 'MADRID', 'New York - Newark Liberty International …', 'Barajas', 'XX201', '08/01/2027 - 21:30', '09/01/2027 - 10:40'),
    ...tramo(205, 'MADRID', 'MÁLAGA', 'Barajas', 'Malaga', 'XX3005', '09/01/2027 - 12:00', '09/01/2027 - 13:10')],
  [L(787, [26, 'Hotel']), L(679, [26, 'Información hotel']), L(646, [26, 'HOTEL DE PRUEBA']), L(630, [39, '01/01/2027 - 08/01/2027']),
    L(615, [39, '1 Calle Falsa, New']), L(605, [39, 'York']), L(584, [39, 'PROVEEDOR'])]
];
const r = V.parse(doc);
assert.deepStrictEqual(r.ida.map(t => [t.de, t.a, t.num]), [['Málaga', 'JFK', 'XX100']]);
assert.deepStrictEqual(r.vuelta.map(t => [t.de, t.a, t.num]), [['Newark', 'Madrid', 'XX201'], ['Madrid', 'Málaga', 'XX3005']]);
assert.deepStrictEqual(r.vuelta[0].sal, { d: '2027-01-08', h: '21:30' });
assert.deepStrictEqual(r.vuelta[0].lle, { d: '2027-01-09', h: '10:40' });
assert.strictEqual(r.loc, 'ABC123');
assert.deepStrictEqual(r.hotel, { nombre: 'Hotel De Prueba', dir: '1 Calle Falsa, New York', ent: '2027-01-01', sal: '2027-01-08' });
assert.ok(!/PRUEBA\(|Pepe|X0000000/.test(JSON.stringify(r)), 'no debe extraer datos personales');
assert.strictEqual(V.parse([[L(700, [30, 'Otra cosa'])]]), null);
console.log('viajedoc: ok');
