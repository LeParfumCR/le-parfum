// Fuente única del catálogo.
// Cada perfume vive en su propio archivo: src/catalogo/<slug>.json
// El nombre del archivo ES el slug de la URL (/producto/<slug>), así que nunca
// hay que escribirlo a mano: el panel /admin lo genera al crear el perfume.

export type Categoria = 'hombre' | 'mujer' | 'unisex';

export interface Perfume {
  slug: string;
  nombre: string;
  marca: string;
  categoria: Categoria;
  precio: number;
  /** Precio antes del descuento. Si es mayor que `precio`, se muestra tachado. */
  precioAnterior?: number;
  moneda: string;
  imagen: string;
  /** true cuando el perfume todavía no tiene foto y se muestra la imagen genérica. */
  sinFoto: boolean;
  disponible: boolean;
  destacado: boolean;
  badge?: string | null;
  presentacion?: string;
  concentracion?: string;
  notas?: string;
  descripcion?: string;
  orden?: number;
}

export const IMAGEN_SIN_FOTO = '/images/sin-foto.svg';

type PerfumeArchivo = Partial<Omit<Perfume, 'slug'>>;

const archivos = import.meta.glob<PerfumeArchivo>('../catalogo/*.json', {
  eager: true,
  import: 'default',
});

const texto = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const numero = (v: unknown) => {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : undefined;
};

function normalizar(ruta: string, d: PerfumeArchivo): Perfume | null {
  const slug = ruta.split('/').pop()!.replace(/\.json$/, '');
  const nombre = texto(d.nombre);
  const precio = numero(d.precio);
  const imagenPropia = texto(d.imagen);

  // Un perfume a medio llenar no debe tumbar todo el sitio: se omite y se avisa en el build.
  // La foto es opcional: sin ella se muestra una imagen genérica de "Foto próximamente".
  if (!nombre || !precio) {
    console.warn(`[catálogo] Se omitió "${slug}": le falta nombre o precio.`);
    return null;
  }

  const categoria = (['hombre', 'mujer', 'unisex'] as const).includes(d.categoria as Categoria)
    ? (d.categoria as Categoria)
    : 'unisex';

  const precioAnterior = numero(d.precioAnterior);

  return {
    slug,
    nombre,
    marca: texto(d.marca) || 'Le Parfum',
    categoria,
    precio,
    precioAnterior: precioAnterior && precioAnterior > precio ? precioAnterior : undefined,
    moneda: texto(d.moneda) || 'CRC',
    imagen: imagenPropia || IMAGEN_SIN_FOTO,
    sinFoto: !imagenPropia,
    disponible: d.disponible !== false,
    destacado: d.destacado === true,
    badge: texto(d.badge) || null,
    presentacion: texto(d.presentacion) || undefined,
    concentracion: texto(d.concentracion) || undefined,
    notas: texto(d.notas) || undefined,
    descripcion: texto(d.descripcion) || undefined,
    orden: numero(d.orden),
  };
}

/** Catálogo completo: primero los disponibles y al final los agotados; dentro de cada grupo, por el campo "orden" (los que no lo tienen van al final, por nombre). */
export const perfumes: Perfume[] = Object.entries(archivos)
  .map(([ruta, datos]) => normalizar(ruta, datos))
  .filter((p): p is Perfume => p !== null)
  .sort((a, b) => {
    const oa = a.orden ?? Number.MAX_SAFE_INTEGER;
    const ob = b.orden ?? Number.MAX_SAFE_INTEGER;
    return Number(b.disponible) - Number(a.disponible) || oa - ob || a.nombre.localeCompare(b.nombre, 'es');
  });

export const marcas: string[] = [...new Set(perfumes.map((p) => p.marca))].sort((a, b) =>
  a.localeCompare(b, 'es')
);

export function formatearPrecio(precio: number, moneda = 'CRC') {
  return new Intl.NumberFormat('es-CR', {
    style: 'currency',
    currency: moneda,
    maximumFractionDigits: 0,
  }).format(precio);
}

export const badgeLabels: Record<string, string> = {
  'mas-vendido': 'Más vendido',
  nuevo: 'Nuevo',
  exclusivo: 'Exclusivo',
  oferta: 'Oferta',
};

/**
 * Imagen optimizada con el Image CDN gratuito de Netlify: convierte a WebP/AVIF
 * y redimensiona al vuelo, así una foto de 400 KB llega al celular en ~20 KB.
 * En desarrollo local (npm run dev) ese servicio no existe, así que se usa la original.
 */
export function imagenOptimizada(src: string, ancho: number) {
  if (!import.meta.env.PROD || !src.startsWith('/') || src.endsWith('.svg')) return src;
  return `/.netlify/images?url=${encodeURIComponent(src)}&w=${ancho}&q=75`;
}

export function srcsetOptimizado(src: string, anchos: number[]) {
  if (!import.meta.env.PROD || !src.startsWith('/') || src.endsWith('.svg')) return undefined;
  return anchos.map((w) => `${imagenOptimizada(src, w)} ${w}w`).join(', ');
}
