# Le Parfum — Proyecto web

Perfumería online construida con Astro. Sitio 100% estático, catálogo en archivos JSON (uno por perfume),
administrable sin código a través de un panel visual (Decap CMS).

## Estructura del proyecto

```
le-parfum/
├── src/
│   ├── pages/          → cada archivo aquí es una página del sitio
│   ├── components/     → piezas reutilizables (ej. ProductCard)
│   ├── layouts/         → plantilla base compartida (SEO, tipografía)
│   ├── styles/           → tokens.css = sistema de diseño (colores, tipografía)
│   ├── catalogo/       → EL CATÁLOGO: un archivo .json por perfume.
│   │                      El nombre del archivo es la URL: light-blue-mujer.json → /producto/light-blue-mujer
│   ├── data/
│   │   └── config.json    → WhatsApp, redes y datos de contacto (editable desde /admin → Ajustes)
│   ├── scripts/           → lógica JS (buscador, favoritos — próximas fases)
│   └── utils/catalog.ts    → lee el catálogo, ordena, formatea precios y optimiza imágenes
├── public/
│   ├── images/perfumes/    → fotos de productos (subidas por el CMS o manual)
│   └── admin/                → panel de Decap CMS
```

## Cómo correr el proyecto en tu computadora

```bash
npm install
npm run dev
```

Abre `http://localhost:4321` en el navegador. Cada vez que guardes un archivo,
la página se actualiza sola.

## Cómo agregar/editar perfumes SIN tocar código

Una vez publicado el sitio en Netlify (ver abajo), entra a:

```
tudominio.com/admin
```

Ahí vas a ver la lista de perfumes con buscador, filtros (Mujer / Hombre / Unisex /
Agotados / Top ventas) y orden por precio o marca. Para agregar uno:

1. Clic en **Nuevo Perfume**.
2. Llena nombre, marca, categoría, precio y sube la foto (se achica y convierte a WebP sola).
3. Opcional: precio anterior (para ofertas), presentación, concentración, notas y descripción.
4. **Publicar**. En 1–2 minutos aparece en el sitio. La URL se arma sola a partir del nombre y la categoría.

Para marcar algo como agotado basta con apagar **Disponible**; no hace falta borrarlo.
El campo **Orden** decide la posición en el catálogo (número menor = más arriba).

**Importante:** el panel de administración (`/admin`) solo funciona una vez
el sitio está en Netlify con "Identity" y "Git Gateway" activados — se
configura en 2 clics desde el panel de Netlify. Te guío en ese paso cuando
lleguemos a publicar.

## Próximas fases (aún no implementadas, arquitectura ya preparada para esto)

- Favoritos (guardado local en el navegador)
- Diseño final del Home (esta versión es funcional, no la versión visual definitiva)
- Panel administrativo avanzado, carrito, pagos — cuando exista backend
