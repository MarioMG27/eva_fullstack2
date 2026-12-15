/// <reference types="vitest" />
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'upload-product-image-middleware',
      configureServer(server) {
        server.middlewares.use('/api/upload-producto', (req, res) => {
          if (req.method !== 'POST') {
            res.statusCode = 405;
            res.end(JSON.stringify({ error: 'Método no permitido' }));
            return;
          }

          let body = '';
          req.on('data', (chunk) => {
            body += chunk.toString();
          });

          req.on('end', () => {
            try {
              const { fileName, base64Data } = JSON.parse(body);

              // Limpiar nombre de archivo (sin espacios ni tildes raras)
              const cleanName = fileName
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/[^a-zA-Z0-9._-]/g, '_');

              const targetDir = path.resolve(import.meta.dirname, 'public/img/productos');
              if (!fs.existsSync(targetDir)) {
                fs.mkdirSync(targetDir, { recursive: true });
              }

              // Quitar el encabezado "data:image/...;base64,"
              const base64Clean = base64Data.replace(/^data:image\/\w+;base64,/, '');
              const buffer = Buffer.from(base64Clean, 'base64');

              const filePath = path.join(targetDir, cleanName);
              fs.writeFileSync(filePath, buffer);

              res.setHeader('Content-Type', 'application/json');
              res.statusCode = 200;
              res.end(
                JSON.stringify({
                  ruta: `/img/productos/${cleanName}`,
                })
              );
            } catch (error) {
              res.statusCode = 500;
              res.end(JSON.stringify({ error: 'Error al guardar la imagen en disco' }));
            }
          });
        });
      },
    },
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/tests/setup.ts',
  },
});