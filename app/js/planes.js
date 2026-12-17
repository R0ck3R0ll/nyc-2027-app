/* Planes conjuntos: propuestas para que las dos familias vayan juntas.
   Tipo 'completo', 'manana' o 'tarde'. Días 2–5: un único plan de día completo,
   aprobado por las dos familias (17/12/2026); si cambia algo, se modifica ese plan.
   Las paradas tienen el mismo formato que las sugerencias (sugerencias.js):
     n    número de ficha            t  hora más temprana de inicio
     d    duración (si no, la de la ficha)
     alt  fichas alternativas: se usan si la parada ya está hecha, programada o cerrada,
          y después, en el programa, para sustituir la parada
     nota texto breve para la parada
     libre bloque sin ficha (con titulo); su nota pasa al bloque del programa
   Criterios y planes redactados: claude/Planes_conjuntos_NYC.md (proyecto). */
window.PLANES_TIPOS = [
  { id: 'completo', nombre: 'Día completo' },
  { id: 'manana', nombre: 'Mañana' },
  { id: 'tarde', nombre: 'Tarde' }
];

window.PLANES = [
  /* ---------- Día 2 · sábado 2 de enero ---------- */
  {
    id: 'P2', dia: 2, tipo: 'completo', titulo: '5th Avenue navideña', zona: 'Midtown · Herald Square · Central Park · 5th Ave',
    resumen: 'Desayuno con espectáculo, Rockefeller a primera hora, Target, Central Park y, al anochecer, Tiffany, los escaparates de la 5th Avenue, las luces de Saks y el árbol de noche.',
    paradas: [
      { n: 73, t: '09:00', d: 75, alt: [67], nota: 'Desayuno con espectáculo' },
      { n: 7, t: '10:30', nota: 'Antes de que se llene la plaza' },
      { n: 81, t: '11:55', d: 75, alt: [56, 89] },
      { n: 65, t: '13:20', d: 40, alt: [64, 74], nota: 'Comida' },
      { n: 23, t: '14:15', d: 150, nota: 'Entrada por Columbus Circle; salida por Grand Army Plaza (5th Ave). Anochece ~16:40' },
      { n: 57, t: '17:05', d: 40, nota: '5th Ave con la 57, junto a Bergdorf' },
      { n: 27, t: '17:50', d: 75, nota: 'De Bergdorf (calle 58) hacia el sur hasta Saks; Trump Tower queda en el recorrido' },
      { n: 26, t: '19:20', d: 15, nota: 'Pase cada 10 min' },
      { n: 25, t: '19:40', d: 30, nota: 'De noche' },
      { n: 79, t: '20:25', d: 90, alt: [74, 75], nota: 'Cena (reservar para 7)' }
    ]
  },

  /* ---------- Día 3 · domingo 3 de enero ---------- */
  {
    id: 'P3', dia: 3, tipo: 'completo', titulo: 'MoMA, calle 42 y Bryant Park', zona: 'Midtown · calle 42 · Times Square',
    resumen: 'Brunch, el MoMA sin prisas, perrito al vuelo, la Biblioteca y Grand Central, el último día del mercadillo de Bryant Park y Times Square de noche.',
    paradas: [
      { n: 67, t: '09:00', d: 60, alt: [73], nota: 'Desayuno abundante, casi brunch' },
      { n: 19, t: '10:30', d: 165, nota: 'Abre a las 10:30' },
      { libre: 'comida', t: '13:15', d: 20, titulo: 'Perrito al vuelo', nota: 'Dónde comprar el perrito: carritos de la 5th y la 6th Ave (los clásicos de Sabrett; preguntar el precio antes, cerca de sitios turísticos piden $13–15). The Halal Guys, 6th Ave con la 53, a una manzana del MoMA: el carrito más famoso (pollo con arroz y salsa blanca). Grand Central, planta inferior (Dining Concourse): Shake Shack y Frankie\'s Dogs on the Go. Gray\'s Papaya (Broadway con la 72) queda fuera de la ruta.' },
      { n: 8, t: '13:35', d: 90, nota: 'Biblioteca el domingo de 13:00 a 17:00, y Grand Central' },
      { n: 29, t: '15:15', d: 195, nota: 'Patinaje con luz de día y mercadillo al anochecer (último día)' },
      { n: 6, t: '18:45', d: 45, nota: 'De noche, con todas las pantallas' },
      { n: 74, t: '20:00', d: 50, alt: [79, 73], nota: 'Cena' }
    ]
  },

  /* ---------- Día 4 · lunes 4 de enero ---------- */
  {
    id: 'P4', dia: 4, tipo: 'completo', titulo: 'Summit y Downtown', zona: 'Midtown · Chinatown · SoHo · World Trade Center',
    resumen: 'Desayuno americano, el Summit a primera hora, Chinatown y Little Italy, comida en SoHo, el museo del 9/11 gratis y cena en Katz\'s.',
    paradas: [
      { n: 74, t: '09:00', d: 45, alt: [73], nota: 'Desayuno americano completo' },
      { n: 3, t: '10:15', d: 105, nota: 'A primera hora, con menos cola (entrada con hora)' },
      { n: 50, t: '12:30', d: 75, alt: [47] },
      { n: 87, t: '14:05', d: 90, alt: [66], nota: 'Comida (reserva por email: 6 o más)' },
      { n: 48, t: '15:45', d: 90, alt: [49] },
      { n: 12, t: '17:30', d: 90, nota: 'Lunes: museo gratis de 17:30 a 19:00 (entradas online ese día desde las 7:00)' },
      { n: 69, t: '20:00', d: 60, alt: [72], nota: 'Cena (no reserva)' }
    ]
  },

  /* ---------- Día 5 · martes 5 de enero ---------- */
  {
    id: 'P5', dia: 5, tipo: 'completo', titulo: 'Estatua, Wall Street y luces del West Side', zona: 'Downtown · Hudson Yards · Meatpacking · West Village',
    resumen: 'Bagels junto al ferry, la Estatua y Ellis Island, Wall Street al anochecer, las luces de Hudson Yards, la High Line de noche, Meatpacking y cena en el West Village.',
    paradas: [
      { n: 90, t: '09:00', d: 45, nota: 'Desayuno junto al ferry. Salida del hotel hacia las 8:30 (metro 2/3 hasta Wall St). Pocas mesas: quizá para llevar' },
      { libre: 'foto', t: '09:50', d: 10, titulo: 'Foto con el Toro (Bowling Green)', nota: 'A 5 min del ferry' },
      { n: 9, t: '10:00', d: 360, nota: 'Control a las 10:00 y ferry de las 10:15. Comida en la cafetería de Ellis Island. Vuelta en el ferry de Ellis de las 15:50' },
      { n: 13, t: '16:10', d: 50, nota: 'Ya al anochecer' },
      { n: 31, t: '17:25', d: 40, nota: 'El Vessel se ilumina cada 30 min desde las 16:00' },
      { n: 15, t: '18:10', d: 25, nota: 'Hacia el sur, de noche (abre hasta las 20:00); entrar por la calle 30 y bajar en Gansevoort St, ya en Meatpacking' },
      { n: 32, t: '18:50', d: 30 },
      { libre: 'paseo', t: '19:20', d: 40, titulo: 'A pie por el West Village hasta John\'s', nota: 'Por Bleecker St (ficha «Greenwich Village y West Village»)' },
      { n: 71, t: '20:00', d: 60, nota: 'Cena (no reserva)' }
    ]
  }
];
