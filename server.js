import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import createVpsHandler from './api/create-vps.js';
import vpsUserHandler from './api/vpsuser.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5000;

app.use(express.json());

app.use(express.static(path.join(__dirname, 'public'), {
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  }
}));

function vercelToExpress(handler) {
  return async (req, res) => {
    try {
      await handler(req, res);
    } catch (error) {
      console.error('API Error:', error);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Internal server error', details: error.message });
      }
    }
  };
}

app.all('/api/create-vps', vercelToExpress(createVpsHandler));
app.all('/api/vpsuser', vercelToExpress(vpsUserHandler));

app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`VPS Manager running on http://0.0.0.0:${PORT}`);
});
