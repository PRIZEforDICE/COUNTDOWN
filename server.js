import { execFileSync } from 'child_process';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const distDir = path.join(__dirname, 'dist');
const indexFile = path.join(distDir, 'index.html');

// Synchronous build fallback (no top-level await, compatible with lsnode.js require())
if (!fs.existsSync(indexFile)) {
  const viteBin = path.join(__dirname, 'node_modules', 'vite', 'bin', 'vite.js');
  if (fs.existsSync(viteBin)) {
    execFileSync(process.execPath, [viteBin, 'build'], {
      cwd: __dirname,
      stdio: 'inherit',
    });
  }
}

const app = express();

app.use(express.static(distDir));

app.get('/', (_req, res) => {
  res.sendFile(indexFile);
});

app.use((_req, res) => {
  res.sendFile(indexFile);
});

const rawPort = process.env.PORT || 3000;
const isNamedPipe =
  typeof rawPort === 'string' && Number.isNaN(Number(rawPort));

if (isNamedPipe) {
  app.listen(rawPort, () => {
    console.log(`Prize For Dice server listening on socket ${rawPort}`);
  });
} else {
  app.listen(Number(rawPort), '0.0.0.0', () => {
    console.log(`Prize For Dice server listening on port ${rawPort}`);
  });
}
