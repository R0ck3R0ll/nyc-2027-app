# NYC 2027 — app del viaje

Web app instalable (PWA) para el viaje a Nueva York del 1 al 7 de enero de 2027: 7 personas, 2 familias.
Funciona sin conexión y sincroniza el programa entre todos los móviles con Firebase.

## Pestañas

| Pestaña | Qué hace |
|---|---|
| Programa | Días 1–7 (la familia que se queda, también el viernes 8), vacíos hasta confirmar una sugerencia o añadir lugares. Avisos de tiempos, horarios, excluyentes y reservas; carga del día; «Ir» y «Ruta del día» abren Google Maps; «Cambiar» sustituye un bloque por una alternativa cercana de duración parecida (restaurantes: solo cercanía). Si un día combina un plan común de media jornada con uno de familia, sale entre las dos partes cómo enlazarlos (dónde os separáis o el punto de encuentro, y el trayecto de cada familia; `PLANES_ENLACES` en `app/js/planes.js`) |
| Sugerencias | Planes conjuntos (días 2–6: día completo; el 6, también mañana y tarde), planes de familia (cada móvil ve los de la suya) e itinerarios en tres niveles; quitan lo ya visitado o programado y respetan lo que ya hay en el día |
| Lugares | Banco de las 96 fichas con filtros (imprescindibles de tu familia / otras opciones, estado, categoría, abierto tal día) |
| Ahora | Qué se puede hacer desde donde estáis con el tiempo libre hasta el siguiente compromiso |
| Viaje | Hotel, vuelos, TKTS (descuentos de Broadway), checklist y reservas del programa, grupo e invitación, fotos sin conexión. Carlo y María ven los de su reserva; Santi y Pilar, los que lee la app del documento de viaje que cargue cualquiera de los dos |
| Documentos | PDF guardados en el móvil (Carlo, Santi y Pilar). Los de Carlo no salen de su móvil; los de Santi y Pilar pasan de uno a otro cifrados de extremo a extremo y se borran del servidor al recibirlos (`app/js/docsync.js`). Al añadir Santi o Pilar el documento de viaje de Voyage Privé, se rellena su pestaña Viaje (`app/js/viajedoc.js`, con PDF.js en `app/lib/`) y se añade su salida al aeropuerto al programa |

## Sincronización en dos niveles

Cada bloque del programa es para **Todos**, **Familia A** o **Familia B**. Cada móvil se configura con nombre y familia.
Un lugar visitado cuenta como hecho solo para quien lo tenía asignado.

## Imprescindibles

Cada familia tiene su propia lista (`IMP` en `tools/meta.py`); cada móvil ve marcados los de su familia. El dato `imp` de cada ficha (`A`, `B`, `AB` o vacío) se genera con `tools/build_data.py`.

## Estructura

- `app/` — la web que se publica (sin compilación)
  - `data/fichas.js` — generado desde la Fase 3 (`tools/build_data.py`)
  - `js/core.js` — tiempos, traslados, horarios, avisos, sugerencias (probado con `node tools/test_core.js`)
  - `js/sugerencias.js` — plantillas de itinerario
  - `js/store.js`, `js/sync.js` — estado local y Firestore · `js/app.js` — interfaz · `sw.js` — sin conexión
  - `js/config.js` — `firebaseConfig` del proyecto
- `tools/` — `meta.py` (duración, horarios por día, funciones, comidas), `build_data.py`, JSON de la Fase 3
- `tools/test_viajedoc.js` — prueba del lector del documento de viaje, con datos inventados
- `firestore.rules`, `firebase.json`, `.github/workflows/deploy.yml` — publicación automática al hacer push a `main`

## Regenerar los datos

    python3 tools/build_data.py --fotos   # necesita tools/fotos_src/ (fotos de la Fase 3, no van al repositorio)
