import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const distDir = path.join(__dirname, 'dist');
const indexFile = path.join(distDir, 'index.html');

// Serve compiled Vite static assets from dist/
app.use(express.static(distDir));

// Explicit root route for GET /
app.get('/', (_req, res) => {
  if (fs.existsSync(indexFile)) {
    return res.sendFile(indexFile);
  }
  return res.status(503).send('Build output not found. Run "npm run build" first.');
});

// Fallback for any other paths (e.g. old main-site links)
app.use((_req, res) => {
  if (fs.existsSync(indexFile)) {
    return res.sendFile(indexFile);
  }
  return res.status(503).send('Build output not found. Run "npm run build" first.');
});

const rawPort = process.env.PORT || 3000;
const isNamedPipe =
  typeof rawPort === 'string' && Number.isNaN(Number(rawPort));

if (isNamedPipe) {
  app.listen(rawPort, () => {
    console.log(`Server listening on socket ${rawPort}`);
  });
} else {
  const port = Number(rawPort);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on port ${port}`);
  });
}
