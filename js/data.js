/* Datos de obras. Las fotos son de ejemplo (Unsplash): reemplazar `img` por las fotos reales.
   cat:    particulares | desarrollos | industria | publica
   size:   l | m | s (tamaño de la tarjeta)
   status: 'planificada' | 'construccion' | 'finalizada'
           (las dos primeras muestran una etiqueta sobre la foto y su filtro aparece solo si hay alguna) */
window.MATTFRA = window.MATTFRA || {};

(function () {
  const u = (id, w) => `https://images.unsplash.com/photo-${id}?w=${w || 1200}&q=72&auto=format&fit=crop`;

  window.MATTFRA.projects = [
    {
      id: 'mattfra-1', name: 'MATTFRA I', cat: 'desarrollos', catLabel: 'Desarrollo inmobiliario', size: 'l',
      place: 'Zavalla', year: '2025–2026', area: '800 m² (dos plantas de 400 m²)', status: 'construccion',
      img: u('1545324418-cc1a3fa10c00'),
      desc: 'Complejo de departamentos para estudiantes a 700 metros de la Facultad de Ciencias Agrarias. Losa sobre planta alta hormigonada en una sola jornada: 40 m³ con bomba de arrastre.'
    },
    {
      id: 'mattfra-2', name: 'MATTFRA II', cat: 'desarrollos', catLabel: 'Desarrollo inmobiliario', size: 'm',
      place: 'Zavalla', year: '2026', area: 'En definición', status: 'construccion',
      img: u('1508450859948-4e04fabaa4ea'),
      desc: 'Segundo desarrollo propio en Zavalla. La obra está en etapa de fundaciones: la parte que no se ve y la que más importa.'
    },
    {
      id: 'playa-perez', name: 'Playa de camiones', cat: 'industria', catLabel: 'Obra industrial', size: 'm',
      place: 'Planta industrial, Pérez', year: '2025', area: '400 m²', status: 'finalizada',
      img: u('1517089596392-fb9a9033e05b'),
      desc: 'Ampliación de la playa de maniobras para camiones de una planta siderúrgica: replanteo topográfico, movimiento de suelos y pavimento de hormigón.'
    },
    {
      id: 'funes-hills', name: 'Casa Funes Hills', cat: 'particulares', catLabel: 'Vivienda premium', size: 'l',
      place: 'Funes Hills, Funes', year: '2020', area: '260 m²', status: 'finalizada',
      img: u('1600585154340-be6161a56a0c'),
      desc: 'Vivienda de dos plantas en barrio privado, con estructura de hormigón visto, grandes paños vidriados y galería integrada al jardín.'
    },
    {
      id: 'pampacom', name: 'Oficinas y depósito', cat: 'industria', catLabel: 'Obra comercial', size: 's',
      place: 'Gran Rosario', year: '2022', area: '1.100 m²', status: 'finalizada',
      img: u('1590579491624-f98f36d4c763'),
      desc: 'Edificio de oficinas con depósito anexo para una empresa de telecomunicaciones: nave de estructura metálica y bloque administrativo de dos niveles.'
    },
    {
      id: 'kentucky', name: 'Casa Kentucky', cat: 'particulares', catLabel: 'Vivienda premium', size: 's',
      place: 'Kentucky, Funes', year: '2020', area: '210 m²', status: 'finalizada',
      img: u('1600596542815-ffad4c1539a9'),
      desc: 'Casa de líneas puras con pileta y solárium. Ejecución completa: estructura, instalaciones y terminaciones.'
    },
    {
      id: 'roldan', name: 'Casa Roldán', cat: 'particulares', catLabel: 'Vivienda', size: 's',
      place: 'Roldán', year: '2020', area: '180 m²', status: 'finalizada',
      img: u('1600566753190-17f0baa2a6c3'),
      desc: 'Vivienda en una planta con fachada de hormigón y madera, pensada para un terreno con arboleda existente.'
    },
    {
      id: 'publica-zavalla', name: 'Edificio de servicios', cat: 'publica', catLabel: 'Obra pública (ejemplo)', size: 'm',
      place: 'Zavalla', year: '2024', area: '650 m²', status: 'finalizada',
      img: u('1531834685032-c34bf0d84c77'),
      desc: 'Ejemplo de obra pública: edificio de servicios municipales con estructura de hormigón armado. Reemplazar por una obra real de la empresa.'
    },
    {
      id: 'pueblo-esther', name: 'Casa con pileta', cat: 'particulares', catLabel: 'Vivienda premium', size: 'l',
      place: 'Pueblo Esther', year: '2021', area: '240 m²', status: 'finalizada',
      img: u('1613490493576-7fde63acd811'),
      desc: 'Vivienda de fin de semana con volúmenes blancos, aleros profundos y pileta integrada a la galería.'
    },
    {
      id: 'infra-cordon', name: 'Cordón cuneta y desagües', cat: 'publica', catLabel: 'Infraestructura (ejemplo)', size: 's',
      place: 'Gran Rosario', year: '2023', area: '1.200 m lineales', status: 'finalizada',
      img: u('1489514354504-1653aa90e34e'),
      desc: 'Ejemplo de infraestructura urbana: cordón cuneta, badenes y desagües pluviales. Reemplazar por una obra real de la empresa.'
    },
    {
      id: 'cocina', name: 'Remodelación de cocina', cat: 'particulares', catLabel: 'Remodelación', size: 's',
      place: 'Rosario', year: '2020', area: '24 m²', status: 'finalizada',
      img: u('1556911220-bff31c812dba'),
      desc: 'Cocina integrada al comedor: demolición de muros, nuevas instalaciones, muebles a medida y revestimientos.'
    },
    {
      id: 'bano', name: 'Remodelación de baño', cat: 'particulares', catLabel: 'Remodelación', size: 's',
      place: 'Coronel Arnold', year: '2020', area: '8 m²', status: 'finalizada',
      img: u('1604709177225-055f99402ea3'),
      desc: 'Baño completo con revestimiento porcelánico, receptáculo a nivel y griferías empotradas.'
    }
  ];
})();
