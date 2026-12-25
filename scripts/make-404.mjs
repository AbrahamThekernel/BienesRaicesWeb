// Prepara el deploy en GitHub Pages: copia la SPA a 404.html y añade .nojekyll.
import { copyFile, writeFile } from 'node:fs/promises';

await copyFile('dist/index.html', 'dist/404.html');
await writeFile('dist/.nojekyll', '');
console.log('GitHub Pages: creados dist/404.html y dist/.nojekyll');
