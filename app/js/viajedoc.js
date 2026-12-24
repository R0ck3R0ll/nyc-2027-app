/* Lectura del documento de viaje de Voyage Privé (PDF) para rellenar la pestaña Viaje.
   Todo ocurre en el móvil: el PDF y los datos leídos no se suben a ningún sitio.
   Solo se extraen vuelos, localizador y hotel; nunca nombres, pasaportes ni fechas de nacimiento.
   parse() funciona también en Node (module.exports) para las pruebas. */
(function (root) {
  'use strict';
  var PDFJS = './lib/pdf.min.js', WORKER = './lib/pdf.worker.min.js';

  /* ---------- PDF → líneas [{ y, c: [[x, texto], ...] }] por página ---------- */
  function toLines(items) {
    var L = [];
    items.forEach(function (i) {
      var s = (i.str || '').trim();
      if (!s) return;
      var x = i.transform[4], y = i.transform[5], l = null;
      for (var k = 0; k < L.length && !l; k++) if (Math.abs(L[k].y - y) < 3) l = L[k];
      if (!l) L.push(l = { y: y, c: [] });
      l.c.push([x, s]);
    });
    L.sort(function (a, b) { return b.y - a.y; });
    L.forEach(function (l) { l.c.sort(function (a, b) { return a[0] - b[0]; }); });
    return L;
  }
  function readPdf(file) {
    var abs = function (u) { return new URL(u, document.baseURI).href; };
    return Promise.all([import(abs(PDFJS)), file.arrayBuffer()]).then(function (r) {
      var lib = r[0];
      lib.GlobalWorkerOptions.workerSrc = abs(WORKER);
      var task = lib.getDocument({ data: new Uint8Array(r[1]), isEvalSupported: false, verbosity: 0 });
      return task.promise.then(function (doc) {
        var pages = [], p = Promise.resolve();
        // los vuelos y el hotel van al principio; el resto son condiciones y anexos
        for (var n = 1; n <= Math.min(doc.numPages, 20); n++) (function (n) {
          p = p.then(function () { return doc.getPage(n); }).then(function (pg) { return pg.getTextContent(); })
            .then(function (t) { pages.push(toLines(t.items)); });
        })(n);
        return p.then(function () { task.destroy(); return pages; });
      });
    });
  }

  /* ---------- nombres ---------- */
  var CIUDAD = { 'MUNICH': 'Múnich', 'ZURICH': 'Zúrich', 'FRANKFURT': 'Fráncfort', 'LONDON': 'Londres', 'PARIS': 'París', 'LISBON': 'Lisboa', 'MALAGA': 'Málaga' };
  function sinTildes(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function titulo(s) { return s.toLowerCase().replace(/(^|[\s\-\/(])([^\s\-\/(])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function ciudad(s, aeropuerto) {
    var k = sinTildes(s).toUpperCase().trim();
    if (/^(NUEVA YORK|NEW YORK|NEWARK)/.test(k)) {
      if (/newark/i.test(aeropuerto) || k === 'NEWARK') return 'Newark';
      if (/kennedy|jfk/i.test(aeropuerto)) return 'JFK';
      if (/guardia/i.test(aeropuerto)) return 'LaGuardia';
      return 'Nueva York';
    }
    return CIUDAD[k] || titulo(s);
  }

  /* ---------- líneas → datos ---------- */
  var SECCION = /^(vuelo de ida|vuelo de vuelta|hotel|billetaje|asistencia|formalidades|información útil|anexos)$/i;
  var FECHA = /^(\d\d)\/(\d\d)\/(\d{4}) ?- ?(\d\d:\d\d)$/;
  var RANGO = /^(\d\d)\/(\d\d)\/(\d{4}) ?- ?(\d\d)\/(\d\d)\/(\d{4})$/;
  function fecha(s) { var m = FECHA.exec(s); return m ? { d: m[3] + '-' + m[2] + '-' + m[1], h: m[4] } : null; }
  function has(l, re) { return l.c.some(function (x) { return re.test(x[1]); }); }
  function colX(l, re) { var c = l.c.filter(function (x) { return re.test(x[1]); })[0]; return c ? c[0] : null; }
  function enCol(ls, x) {
    if (x == null) return '';
    return ls.map(function (l) { return l.c.filter(function (c) { return Math.abs(c[0] - x) < 12; }).map(function (c) { return c[1]; }).join(' '); }).filter(Boolean).join(' ');
  }
  // Tramo cuya línea de cabecera («N° VUELO») es ls[h]
  function tramo(ls, h) {
    var fin = h + 1;
    while (fin < ls.length && !ls[fin].c.some(function (x) { return FECHA.test(x[1]); })) {
      if (has(ls[fin], /^N[°ºo.]* ?VUELO$/i)) return null;
      fin++;
    }
    if (fin >= ls.length) return null;
    var fs = ls[fin].c.map(function (x) { return fecha(x[1]); }).filter(Boolean);
    if (fs.length < 2) return null;
    var cuerpo = [];
    for (var i = h + 1; i < fin; i++) { if (has(ls[i], /^(CONVOCATORIA|SALIDA)$/i)) break; cuerpo.push(ls[i]); }
    var num = (/\b([A-Z0-9]{2}) ?(\d{1,4})\b/.exec(enCol(cuerpo, colX(ls[h], /^N[°ºo.]* ?VUELO$/i))) || []);
    var loc = (/\b([A-Z0-9]{6})\b/.exec(enCol(cuerpo, colX(ls[h], /^REFERENCIA/i))) || [])[1] || '';
    // ciudades (línea en mayúsculas) y aeropuertos, encima de la cabecera
    var arriba = ls.slice(0, h).filter(function (l) { return l.y - ls[h].y < 60 && l.c.length >= 2; });
    if (!arriba.length) return null;
    var ciu = arriba[0].c, aer = (arriba[1] || { c: [] }).c;
    var de = ciu[0][1], a = ciu[ciu.length - 1][1];
    return { de: ciudad(de, aer.length ? aer[0][1] : ''), a: ciudad(a, aer.length ? aer[aer.length - 1][1] : ''),
      num: num[1] ? num[1] + num[2] : '', sal: fs[0], lle: fs[1], loc: loc };
  }
  function hotel(ls) {
    var i = 0;
    while (i < ls.length && !has(ls[i], /^Información hotel$/i)) i++;
    var r = i + 1;
    while (r < ls.length && !RANGO.test(ls[r].c[0][1])) r++;
    if (r >= ls.length || r - i < 2) return null;
    var m = RANGO.exec(ls[r].c[0][1]), dir = [];
    for (var k = r + 1; k < ls.length && !has(ls[k], /^(PROVEEDOR|Participantes)$/i); k++) dir.push(ls[k].c.map(function (c) { return c[1]; }).join(' '));
    return { nombre: titulo(ls.slice(i + 1, r).map(function (l) { return l.c[0][1]; }).join(' ')),
      dir: dir.filter(function (d) { return !/^[+(\d][\d ()+.-]{6,}$/.test(d); }).join(' '),
      ent: m[3] + '-' + m[2] + '-' + m[1], sal: m[6] + '-' + m[5] + '-' + m[4] };
  }
  // Devuelve { ida: [tramos], vuelta: [tramos], loc, hotel } o null si no es un documento de viaje
  function parse(pages) {
    var out = { ida: [], vuelta: [], loc: '', hotel: null }, sec = '';
    pages.forEach(function (ls) {
      ls.forEach(function (l, i) {
        var t = l.c[0][1];
        if (l.c.length === 1 && SECCION.test(t)) sec = t.toLowerCase();
        if ((sec === 'vuelo de ida' || sec === 'vuelo de vuelta') && has(l, /^N[°ºo.]* ?VUELO$/i)) {
          var tr = tramo(ls, i);
          if (tr) { if (tr.loc && !out.loc) out.loc = tr.loc; delete tr.loc; out[sec === 'vuelo de ida' ? 'ida' : 'vuelta'].push(tr); }
        }
        if (/^Información hotel$/i.test(t) && !out.hotel) out.hotel = hotel(ls);
      });
    });
    return out.ida.length || out.vuelta.length || out.hotel ? out : null;
  }

  var API = { parse: parse, toLines: toLines, read: function (file) { return readPdf(file).then(parse); } };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.VIAJEDOC = API;
})(typeof window !== 'undefined' ? window : this);
