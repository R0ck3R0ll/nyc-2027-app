/* Planes conjuntos: propuestas para que las dos familias vayan juntas.
   Tipo 'completo', 'manana' o 'tarde'. Días 2–5: un único plan de día completo,
   aprobado por las dos familias (17/12/2026); si cambia algo, se modifica ese plan.
   Día 6: plan completo común (P6), mañana y tarde comunes (M6, T6) y mañana y tarde
   de cada familia (fam: 'A' o 'B'; salen en la pestaña «Planes de familia»).
   Día 7: P7-B, único plan común, y P7-A como plan de familia para cualquiera de las dos
   (fam: 'AB'); los dos terminan hacia las 17:00 en el hotel (la familia A sale al aeropuerto
   a las 18:00; el check-out se hace al salir por la mañana).
   Las paradas tienen el mismo formato que las sugerencias (sugerencias.js):
     n    número de ficha            t  hora más temprana de inicio
     d    duración (si no, la de la ficha)
     alt  fichas alternativas: se usan si la parada ya está hecha, programada o cerrada,
          y después, en el programa, para sustituir la parada
     nota texto breve para la parada
     pronto true: respeta t aunque sea antes de las 9:00 (TRIP.sugMin)
     tkts aviso «aquí puedes pasar por la taquilla» (ficha 96): sale en la propuesta y también en los
          bloques ya cargados en el programa (no se guarda en el bloque; ver tktsDe en app.js)
     opc  parada opcional junto a esta { n: ficha, txt }: se avisa como tkts, no ocupa tiempo ni se carga
     (en el plan) final  nota al final del día { titulo, txt }: sale en la propuesta y en el programa si el plan está cargado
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
      { n: 81, t: '11:55', d: 75, alt: [56, 89],
        opc: { n: 86, txt: 'Después de Target, de 12:45 a 13:15: a unos 5 min a pie (31st St con la 6th Ave), marcas con descuento. Para que quepa, salir de Target hacia las 12:40; la comida pasa a las 13:30.' } },
      { n: 65, t: '13:20', d: 40, alt: [64, 74], nota: 'Comida',
        tkts: 'Al salir de comer, hacia las 14:00: queda de camino a Central Park, subiendo por Broadway hasta la 47. Abre de 11:00 a 20:00. Para esta noche (choca con el final del plan) o para la matiné del domingo.' },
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
    id: 'P3', dia: 3, tipo: 'completo', titulo: 'MoMA, Grand Central, Ghostbusters y el Village', zona: 'Midtown · calle 42 · Tribeca · Greenwich Village',
    resumen: 'Brunch, el MoMA sin prisas, perrito al vuelo, la Biblioteca y Grand Central, el parque de bomberos de Ghostbusters con luz de día y el Village al anochecer.',
    paradas: [
      { n: 67, t: '09:00', d: 60, alt: [73], nota: 'Desayuno abundante, casi brunch' },
      { n: 19, t: '10:30', d: 165, nota: 'Abre a las 10:30' },
      { libre: 'comida', t: '13:15', d: 20, titulo: 'Perrito al vuelo', nota: 'Dónde comprar el perrito: carritos de la 5th y la 6th Ave (los clásicos de Sabrett; preguntar el precio antes, cerca de sitios turísticos piden $13–15). The Halal Guys, 6th Ave con la 53, a una manzana del MoMA: el carrito más famoso (pollo con arroz y salsa blanca). Grand Central, planta inferior (Dining Concourse): Shake Shack y Frankie\'s Dogs on the Go. Gray\'s Papaya (Broadway con la 72) queda fuera de la ruta.' },
      { n: 8, t: '13:35', d: 90, nota: 'Biblioteca el domingo de 13:00 a 17:00, y Grand Central' },
      { n: 97, t: '15:40', d: 20, nota: 'Solo la fachada, aún con luz (anochece ~16:40). Metro 6 de Grand Central a Canal St y unos 10 min a pie' },
      { n: 49, t: '16:20', d: 120, nota: 'Metro 1 de Franklin St (al lado del parque de bomberos) a Christopher St, 3 paradas. Edificio de Friends, Bleecker St y el arco de Washington Square iluminado',
        opc: { n: 71, txt: 'Si preferís cenar en el Village en vez de volver a Junior\'s: pizza de horno de carbón en Bleecker St. No reserva y suele haber cola.' } },
      { n: 74, t: '19:15', d: 50, alt: [79, 73], nota: 'Cena. Vuelta en metro hasta Times Sq–42 St' }
    ]
  },

  /* ---------- Día 4 · lunes 4 de enero ---------- */
  {
    id: 'P4', dia: 4, tipo: 'completo', titulo: 'Summit, Downtown y Dyker Heights', zona: 'Midtown · Chinatown · SoHo · Dyker Heights (Brooklyn)',
    resumen: 'Desayuno americano, el Summit a primera hora, Chinatown y Little Italy, comida en SoHo, las casas de Navidad de Dyker Heights y cena en Katz\'s.',
    paradas: [
      { n: 74, t: '09:00', d: 45, alt: [73], nota: 'Desayuno americano completo' },
      { n: 3, t: '10:30', d: 105, nota: 'Entrada con hora: 10:30' },
      { n: 50, t: '12:45', d: 60, alt: [47] },
      { n: 87, t: '14:05', d: 90, alt: [66], nota: 'Comida (reserva por email: 6 o más)' },
      { n: 48, t: '15:45', d: 90, alt: [49] },
      { n: 30, t: '18:00', d: 90, nota: 'Calles 83–86 entre las avenidas 11 y 13. Desde SoHo: metro D (Broadway–Lafayette St) hasta 79 St y 15 min a pie, o R (Prince St) hasta 86 St' },
      { n: 69, t: '20:15', d: 60, alt: [72], nota: 'Cena (no reserva). Desde Dyker: metro D hasta Broadway–Lafayette St y F hasta 2 Av' }
    ]
  },

  /* ---------- Día 5 · martes 5 de enero ---------- */
  {
    id: 'P5', dia: 5, tipo: 'completo', titulo: 'Estatua, Wall Street y luces del West Side', zona: 'Downtown · Hudson Yards · Meatpacking · West Village',
    resumen: 'Bagels junto al ferry, la Estatua y Ellis Island, Wall Street al anochecer, Century 21, las luces de Hudson Yards, la High Line de noche, Meatpacking y cena libre, sin restaurante fijado.',
    final: { titulo: 'Si no llegáis a la High Line', txt: 'Cierra a las 20:00, pero no pasa nada si os retrasáis: solo se pierde el paseo elevado. Desde Hudson Yards se baja a pie por la 10th Ave, casi paralela, y en unos 20–25 min se llega a Meatpacking. Si estáis cansados, la línea 7 va directa de 34 St–Hudson Yards a Times Square, cerca del hotel. La cena es libre, así que no hay prisa.' },
    paradas: [
      { n: 90, t: '08:45', d: 30, pronto: true, nota: 'Desayuno rápido junto al ferry, mejor para llevar (pocas mesas). Salida del hotel hacia las 8:10 (metro 2/3 hasta Wall St)' },
      { n: 9, t: '09:30', d: 390, nota: 'Control de seguridad a las 9:30 en Castle Clinton (Battery Park), con acceso al pedestal; conviene llegar con antelación. Comida en la cafetería de Ellis Island. Vuelta en el ferry de Ellis de las 15:50' },
      { libre: 'foto', t: '16:05', d: 10, titulo: 'Foto con el Toro (Bowling Green)', nota: 'De camino del ferry a Wall Street' },
      { n: 13, t: '16:15', d: 35, nota: 'Ya al anochecer; terminar en el Oculus' },
      { n: 85, t: '17:05', d: 75, nota: 'A unos minutos a pie del Oculus (22 Cortlandt St); abre hasta las 21:00. Si el ferry de vuelta se retrasa, acortar Hudson Yards o la High Line, no la tienda' },
      { n: 31, t: '18:45', d: 30, nota: 'El Vessel se ilumina cada 30 min desde las 16:00: pase de las 19:00' },
      { n: 15, t: '19:20', d: 30, nota: 'Hacia el sur, de noche; cierra a las 20:00, no llegar más tarde de las 19:30; entrar por la calle 30 y bajar en Gansevoort St, ya en Meatpacking' },
      { n: 32, t: '20:05', d: 25 },
      { libre: 'comida', t: '20:30', d: 45, titulo: 'Cena libre', nota: 'Sin restaurante fijado: un bocadillo o algo de camino, a decidir sobre la marcha. Si apetece sentarse, John\'s of Bleecker Street queda a unos 25–35 min a pie por el West Village (hasta las 22:00, no reserva)' }
    ]
  },

  /* ---------- Día 6 · miércoles 6 de enero ---------- */
  {
    id: 'P6', dia: 6, tipo: 'completo', titulo: 'Puente de Brooklyn, Historia Natural y teleférico de noche', zona: 'Lower East Side · DUMBO · Upper West Side · Roosevelt Island · Koreatown',
    resumen: 'Desayuno en Russ & Daughters, el puente de Brooklyn hasta DUMBO, perrito en Gray\'s Papaya y galleta de Levain, el Museo de Historia Natural, el teleférico de noche y cena coreana.',
    paradas: [
      { n: 70, t: '09:00', d: 50, nota: 'Desayuno en la cafetería (127 Orchard St). Salida del hotel hacia las 8:25 (metro F hasta Delancey St–Essex St). Sin reserva' },
      { n: 11, t: '10:10', d: 135, nota: 'De Manhattan a Brooklyn (metro J de Essex St a Chambers St); foto en Washington St y Brooklyn Bridge Park' },
      { n: 91, t: '13:00', d: 20, nota: 'Comida al vuelo (metro 2/3 de Clark St a 72 St; el puesto está a la salida)',
        tkts: 'Antes de comer, hacia las 12:45: el metro 2/3 para en Times Sq–42 St, a 5 min a pie. La parada retrasa el plan una media hora. Para esta noche (sustituiría al teleférico y la cena). Horario de este día sin publicar: mirarlo en la web.' },
      { n: 68, t: '13:25', d: 15, nota: 'Galleta de postre, a dos manzanas' },
      { n: 18, t: '13:50', d: 210, nota: 'Entrada con fecha, por el Gilder Center (Columbus Ave). Cierra a las 17:30' },
      { n: 16, t: '17:45', d: 90, nota: 'De noche: metro hasta Roosevelt Island, paseo por la orilla oeste y vuelta en teleférico a la calle 59 (tarifa de metro, OMNY)' },
      { n: 92, t: '20:00', d: 75, alt: [88], nota: 'Cena (reservar para 7 por teléfono). Metro N/R/W de Lexington Av/59 St a 34 St–Herald Sq; paseo por la calle 32 con el Empire iluminado' }
    ]
  },
  {
    id: 'M6', dia: 6, tipo: 'manana', titulo: 'Chelsea y Union Square', zona: 'Chelsea · Union Square · Nolita',
    resumen: 'Desayuno en Chelsea Market, Little Island y las galerías de Chelsea, la librería Strand, Flight Club y porción de pizza en Prince Street.',
    paradas: [
      { n: 77, t: '09:00', d: 45, nota: 'Desayuno en el mercado (panaderías y café)' },
      { n: 51, t: '09:50', d: 90, nota: 'Little Island y galerías de las calles 22–24 (abren a las 10:00)' },
      { n: 58, t: '11:40', nota: 'Metro L de 8 Av a Union Sq' },
      { n: 59, t: '12:30', nota: 'Zapatillas de colección, al lado' },
      { n: 66, t: '13:15', nota: 'Comida al vuelo: porción cuadrada de pepperoni (metro R/W hasta Prince St)' }
    ]
  },
  {
    id: 'T6', dia: 6, tipo: 'tarde', titulo: 'Williamsburg y DUMBO de noche', zona: 'Williamsburg · DUMBO',
    resumen: 'Bedford Ave y sus murales, Domino Park al atardecer con el skyline, tiendas vintage, el ferry hasta DUMBO y cena en Time Out Market con el puente iluminado.',
    paradas: [
      { n: 53, t: '15:00', d: 120, nota: 'Bedford Ave, murales y Domino Park al atardecer (16:44) con el skyline y el puente de Williamsburg' },
      { n: 62, t: '17:05', d: 100, nota: 'Tiendas abiertas hasta las 19:00–20:00 (Artists & Fleas, solo fin de semana)' },
      { n: 78, t: '19:30', d: 75, alt: [72], nota: 'Cena. NYC Ferry de North Williamsburg a DUMBO (~10 min; desde las 19:00, cada 35–40 min); azotea con el puente iluminado. Vuelta: metro F desde York St' }
    ]
  },
  {
    id: 'M6-A', fam: 'A', dia: 6, tipo: 'manana', titulo: 'DUMBO y el puente hacia Manhattan', zona: 'Lower East Side · DUMBO · World Trade Center · Bowery',
    resumen: 'Desayuno en Russ & Daughters, DUMBO y el puente de Brooklyn hacia Manhattan con el skyline de frente, el Memorial del 11-S, Century 21 y comida en Bao Noodle House.',
    paradas: [
      { n: 70, t: '09:00', d: 50, nota: 'Desayuno en la cafetería (127 Orchard St)' },
      { n: 11, t: '10:10', d: 105, nota: 'Metro F de Delancey St a York St (2 paradas): DUMBO primero y el puente hacia Manhattan con el skyline de frente' },
      { n: 12, t: '12:10', d: 30, nota: 'Solo el Memorial exterior (las dos piscinas): gratis y sin reserva. A unos 15 min a pie del final del puente' },
      { n: 85, t: '12:45', d: 45, nota: 'Enfrente del Memorial, en Cortlandt St' },
      { n: 72, t: '13:45', nota: 'Comida (metro J de Fulton St a Bowery, 3 paradas)' }
    ]
  },
  {
    id: 'T6-A', fam: 'A', dia: 6, tipo: 'tarde', titulo: 'Historia Natural y teleférico', zona: 'Upper West Side · Roosevelt Island · Koreatown',
    resumen: 'El Museo de Historia Natural hasta el cierre, el teleférico de Roosevelt Island de noche y cena coreana.',
    paradas: [
      { n: 18, t: '14:15', d: 185, nota: 'Entrada con fecha, por el Gilder Center (Columbus Ave). Cierra a las 17:30' },
      { n: 16, t: '17:45', d: 90, nota: 'De noche: metro hasta Roosevelt Island y vuelta en teleférico a la calle 59 (tarifa de metro, OMNY)' },
      { n: 92, t: '20:00', d: 75, alt: [88], nota: 'Cena (reservar por teléfono)' }
    ]
  },
  {
    id: 'M6-B', fam: 'B', dia: 6, tipo: 'manana', titulo: 'ONU y The Morgan', zona: 'Midtown East · Murray Hill · Koreatown',
    resumen: 'Desayuno de camino, visita guiada a la ONU, la biblioteca de J. P. Morgan y comida coreana.',
    paradas: [
      { libre: 'comida', t: '09:00', d: 40, titulo: 'Desayuno de camino', nota: 'Grand Central, planta inferior' },
      { n: 45, t: '09:45', nota: 'Visita guiada; control de seguridad 30 min antes. Registro previo con foto de cada visitante' },
      { n: 80, t: '11:30', d: 85, nota: '20 min a pie' },
      { n: 92, t: '13:10', d: 60, alt: [76], nota: 'Comida (lunes a jueves, servicio de mediodía hasta las 14:30)' }
    ]
  },
  {
    id: 'T6-B', fam: 'B', dia: 6, tipo: 'tarde', titulo: 'Intrepid, Edge y Memorial del 11-S', zona: 'Hell\'s Kitchen · Hudson Yards · World Trade Center · Bowery',
    resumen: 'El portaaviones Intrepid con el transbordador espacial, el mirador Edge al atardecer, el Memorial del 11-S de noche y cena en Bao Noodle House.',
    paradas: [
      { n: 21, t: '14:30', d: 110, nota: 'Última entrada a las 16:00',
        tkts: 'Antes del Intrepid, hacia las 14:20: queda de camino, tanto desde Koreatown como desde el metro de la calle 50. Llegaríais al museo hacia las 15:15 y la visita se quedaría en algo más de una hora. Para esta noche (sustituiría al Memorial y la cena). Horario de este día sin publicar: mirarlo en la web.' },
      { n: 4, t: '16:40', d: 80, nota: 'Atardecer a las 16:44' },
      { n: 12, t: '18:30', d: 30, nota: 'Solo el Memorial exterior, de noche e iluminado: gratis y sin reserva (abre hasta las 20:00). Metro E de 34 St–Penn Station a World Trade Center' },
      { n: 72, t: '19:30', nota: 'Cena (metro J de Fulton St a Bowery, 3 paradas)' }
    ]
  },

  /* ---------- Día 7 · jueves 7 de enero ---------- */
  {
    id: 'P7-A', fam: 'AB', dia: 7, tipo: 'completo', titulo: 'The Met, Harlem y la 5th Avenue', zona: 'Central Park South · Upper East Side · Harlem · 5th Ave',
    resumen: 'Desayuno en Sarabeth\'s junto a Central Park, The Met por la mañana, comida soul food en Sylvia\'s, paseo por la calle 125 de Harlem y últimas compras en la 5th Avenue. Vuelta al hotel hacia las 17:00.',
    paradas: [
      { n: 93, t: '09:00', d: 50, nota: 'Desayuno frente a Central Park (a 15 min a pie del hotel): tortitas de limón y ricotta, French toast o huevos. Reservar para 7' },
      { n: 17, t: '10:15', d: 165, nota: 'Entrada con fecha. Bus M1–M4 por Madison Ave hasta la calle 82, o a pie por Central Park (unos 25 min)' },
      { n: 95, t: '13:30', d: 60, nota: 'Comida soul food (reservar para 7). Desde The Met: metro 4/5/6 de 86 St a 125 St y 10 min a pie hasta Lenox Ave' },
      { n: 52, t: '14:40', d: 50, nota: 'Calle 125: el Apollo Theater y el ambiente de la avenida' },
      { libre: 'paseo', t: '15:55', d: 45, titulo: 'Compras por la 5th Avenue', nota: 'Metro B/D de 125 St a 47–50 Sts–Rockefeller Center (unos 15 min). De la calle 49 a la 57 por la 5th Ave; el hotel queda a 15 min a pie',
        tkts: 'De vuelta al hotel, hacia las 16:45: queda de camino. Solo para quien se queda esta noche en Nueva York. Horario de este día sin publicar (los jueves podría cerrar): mirarlo en la web.' }
    ]
  },
  {
    id: 'P7-B', dia: 7, tipo: 'completo', titulo: 'Empire State, Herald Square y patinaje en Bryant Park', zona: 'Rockefeller Center · Herald Square · Bryant Park · Times Square',
    resumen: 'Desayuno en Magnolia Bakery, el mirador del Empire State, Macy\'s y Nordstrom Rack, comida en el carrito halal Kwik Meal, patinaje en Bryant Park y M&M\'s en Times Square. Vuelta al hotel hacia las 16:45.',
    paradas: [
      { n: 94, t: '09:00', d: 30, nota: 'Desayuno: banana pudding, cupcakes, muffins y café, sobre todo para llevar. A 10 min a pie del hotel, en el Rockefeller Center' },
      { n: 2, t: '09:55', d: 90, nota: 'Entrada con fecha y hora (planta 86). Metro B/D/F/M de 47–50 Sts a 34 St–Herald Sq y 5 min a pie (20 W 34th St), o 20 min a pie por la 5th Ave. Sin bultos grandes' },
      { n: 56, t: '11:35', d: 65, nota: 'A dos manzanas del Empire State, por la calle 34' },
      { n: 86, t: '12:50', d: 40, nota: '31st St con la 6th Ave, al lado de Macy\'s' },
      { n: 64, t: '13:50', nota: 'Comida al vuelo: carrito halal de la calle 45 con la 6th Ave (metro B/D/F/M a 42 St–Bryant Park)' },
      { n: 29, t: '14:20', d: 70, alt: [22], nota: 'Patinaje: reservar turno hacia las 14:20 (se entra al hielo unos 20 min después; ~50 min de pista). A unos 5 min a pie de Kwik Meal' },
      { n: 55, t: '15:45', d: 45, nota: 'Por Times Square de día; el hotel queda a 7 min a pie',
        tkts: 'A una manzana, antes o después de M&M\'s. Solo para quien se queda esta noche en Nueva York. Horario de este día sin publicar (los jueves podría cerrar): mirarlo en la web.' }
    ]
  }
];

/* Enlaces entre un plan común de media jornada y el plan de cada familia del mismo día.
   Salen en el programa, entre las dos partes del día, cuando una familia tiene cargados
   el plan común y uno suyo. texto: para las dos familias; fam: para la familia que tiene
   ese plan cargado (también se le enseña a la otra familia si ella lo tiene cargado).
   Sin enlace escrito, la app calcula uno con el traslado estimado. */
window.PLANES_ENLACES = [
  {
    dia: 6, comun: 'M6', titulo: 'Os separáis después de comer',
    texto: 'Cada familia sale por su cuenta desde Prince Street Pizza (Nolita), hacia las 13:45.',
    fam: {
      'T6-A': 'A pie hasta Broadway–Lafayette St (3 min) y metro B hasta 81 St–Museum of Natural History (8 paradas; el D no para en la 81). Unos 30 min en total: entrada al museo a las 14:15.',
      'T6-B': 'A pie hasta Spring St (13 min), metro C o E hasta 50 St (6 paradas) y 15 min a pie hasta el muelle 86 (calle 46 con la 12th Ave). Unos 45 min: llegada al Intrepid hacia las 14:30 (última entrada a las 16:00). En taxi, unos 25 min.'
    }
  },
  {
    dia: 6, comun: 'T6', titulo: 'Os juntáis para la tarde',
    texto: 'Punto de encuentro: estación Marcy Av (metro J/M, Williamsburg), a las 15:00. Las líneas de las dos familias paran ahí; Domino Park queda a 10 min a pie.',
    fam: {
      'M6-A': 'Al salir de Bao Noodle House (14:35): a pie hasta Bowery (4 min) y metro J dirección Jamaica Center hasta Marcy Av (2 paradas). Llegada hacia las 14:55, con poco margen; si la comida empieza a las 13:30, sobra tiempo.',
      'M6-B': 'Al salir de Cho Dang Gol (14:10): a pie hasta 34 St–Herald Sq (2 min) y metro M dirección Middle Village–Metropolitan Av hasta Marcy Av (6 paradas). Llegada hacia las 14:40.'
    }
  }
];
