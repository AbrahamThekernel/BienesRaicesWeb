# HOMES by Guiomar — demo

Sitio demostrativo inspirado en HOMES by Guiomar (San Miguel de Allende), construido con JavaScript puro (sin frameworks), Vite y un router propio basado en History API.

## Desarrollo

```bash
npm install
npm run dev
```

Abre `http://127.0.0.1:5173/`.

## Build local

```bash
npm run build
npm run preview
```

## GitHub Pages

El repositorio ya está preparado para publicar en:

```
https://abrahamthekernel.github.io/BienesRaicesWeb/
```

### Pasos

1. En GitHub, entra a **Settings → Pages**.
2. En **Build and deployment → Source**, selecciona **GitHub Actions**.
3. Haz push a la rama `master`.

El workflow `.github/workflows/deploy.yml` compila el sitio con `npm run build:pages`, detecta automáticamente el nombre del repositorio y publica `dist/`.

### Qué hace la configuración

- `vite.config.js` calcula el `base` de GitHub Pages a partir de `GITHUB_REPOSITORY`. Para un repositorio de usuario (`usuario.github.io`) usa `/`; para un repositorio normal usa `/<repo>/`.
- El router propio (`src/lib/router.js`) usa el mismo `base` y añade el prefijo a los enlaces internos.
- Las rutas de imágenes, fuentes y logos respetan el `base` con el helper `src/lib/asset.js`.
- `npm run build:pages` genera `dist/404.html` para que las rutas internas funcionen al recargar o compartir enlaces.
- Se añade `.nojekyll` para que GitHub Pages no procese el build como Jekyll.

### Dominio propio

Si conectas un dominio propio, compila con:

```bash
VITE_BASE_PATH=/ npm run build:pages
```

Y ajusta el workflow o el dominio en **Settings → Pages**.

## Notas

- Los formularios son demostrativos: validan en el navegador y muestran un estado de éxito, pero no envían datos a un servidor.
- El inventario de propiedades y los artículos del Journal son datos de demostración.
- El editor visual guarda cambios en `localStorage`; no hay backend.
