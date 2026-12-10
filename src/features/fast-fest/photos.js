// Fotos de la galería Fast Fest.
// Se cargan automáticamente desde src/assets/fast-fest (y sus miniaturas en /thumbs).
// Para sumar una foto: copia el archivo como fast-fest-15.webp en ambas carpetas.
// Para personalizar textos, edita el mapa `copy` usando el id de archivo de la foto.
const files = import.meta.glob('../../assets/fast-fest/*.webp', { eager: true, import: 'default' });
const thumbs = import.meta.glob('../../assets/fast-fest/thumbs/*.webp', { eager: true, import: 'default' });

const copy = {};

// Orden de la galería. Las seis primeras son las que aparecen en el mosaico
// de la portada; se eligieron por encuadre y proporción dentro de los cuadros.
const displayOrder = ['01', '02', '07', '08', '11', '14', '03', '04', '05', '06', '09', '10', '12', '13'];
const PREVIEW_COUNT = 6;

// Encuadre vertical de cada foto dentro de los cuadros del mosaico (porcentaje).
// Valores calculados para dejar el auto completo dentro del recorte.
const focus = {
  '01': 63,
  '02': 21,
  '03': 15,
  '04': 53,
  '05': 0,
  '06': 69,
  '07': 32,
  '08': 32,
  '09': 62,
  '10': 22,
  '11': 66,
  '12': 0,
  '13': 28,
  '14': 36
};

const entries = Object.entries(files)
  .map(([path, src]) => {
    const file = path.split('/').pop();
    const id = file.match(/(\d+)\./)?.[1] ?? file;
    return { id, file, src };
  })
  .sort((a, b) => {
    const aIndex = displayOrder.indexOf(a.id);
    const bIndex = displayOrder.indexOf(b.id);
    const aOrder = aIndex === -1 ? displayOrder.length : aIndex;
    const bOrder = bIndex === -1 ? displayOrder.length : bIndex;
    return aOrder - bOrder || a.id.localeCompare(b.id);
  });

export const fastFestPhotos = entries.map(({ id, file, src }, index) => {
  const number = String(index + 1).padStart(2, '0');
  const custom = copy[id] ?? {};

  return {
    id,
    label: custom.label ?? `Postal ${number}`,
    caption: custom.caption ?? 'Fast Fest · registro de la jornada.',
    theme: custom.theme ?? 'track',
    src,
    thumb: thumbs[`../../assets/fast-fest/thumbs/${file}`] ?? src,
    alt: custom.alt ?? `Fast Fest, foto ${index + 1} de ${entries.length}`,
    position: `50% ${focus[id] ?? 50}%`
  };
});

// Postales visibles en el mosaico de la portada.
export const fastFestPreview = fastFestPhotos.slice(0, PREVIEW_COUNT);
