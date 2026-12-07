import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import net from 'net';
import dns from 'dns/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '64kb' }));

function isPrivateOrReservedIp(ip: string): boolean {
  const version = net.isIP(ip);
  if (version === 4) {
    const parts = ip.split('.').map(Number);
    const [a, b] = parts;
    if (a === 10) return true;
    if (a === 127) return true;
    if (a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a >= 224) return true;
    return false;
  }
  if (version === 6) {
    const normalized = ip.toLowerCase();
    if (normalized === '::1' || normalized === '::') return true;
    if (normalized.startsWith('fe80:')) return true;
    if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true;
    return false;
  }
  return true;
}

app.post('/api/check-url', async (req, res) => {
  const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
  if (!rawUrl) {
    res.status(400).json({ ok: false, error: 'URL publik belum diisi.' });
    return;
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    res.status(400).json({ ok: false, error: 'Format URL tidak valid. Sertakan https:// di depan domain.' });
    return;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    res.status(400).json({ ok: false, error: 'Protokol harus http:// atau https://.' });
    return;
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '::1' ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal')
  ) {
    res.status(400).json({
      ok: false,
      error: 'URL yang diuji harus berupa alamat publik tunnel (HTTPS), bukan alamat localhost/LAN sekolah.',
    });
    return;
  }

  if (net.isIP(hostname) && isPrivateOrReservedIp(hostname)) {
    res.status(400).json({
      ok: false,
      error: 'Alamat IP privat tidak dapat diakses dari internet publik.',
    });
    return;
  }

  try {
    const records = await dns.lookup(hostname, { all: true });
    if (records.some((r) => isPrivateOrReservedIp(r.address))) {
      res.status(400).json({
        ok: false,
        error: 'Domain mengarah ke alamat jaringan privat.',
      });
      return;
    }
  } catch {
    res.json({
      ok: false,
      status: 0,
      latencyMs: 0,
      https: parsed.protocol === 'https:',
      error: 'Domain tunnel tidak ditemukan (DNS gagal resolve). Pastikan skrip tunnel masih berjalan.',
    });
    return;
  }

  const startedAt = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const response = await fetch(parsed.toString(), {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'eRapor-Online-Checker/1.0',
      },
    });
    const latencyMs = Date.now() - startedAt;
    clearTimeout(timeout);

    const isHttp500 = response.status >= 500;
    const isReachable = response.status >= 200 && response.status < 500;

    res.json({
      ok: isReachable,
      status: response.status,
      statusText: response.statusText,
      latencyMs,
      https: parsed.protocol === 'https:',
      finalUrl: response.url,
      serverHeader: response.headers.get('server') || null,
      warning: isHttp500
        ? 'Server merespons error 5xx. Aktifkan Smart TURBO Proxy atau opsi Host Header di Konfigurasi Server.'
        : undefined,
    });
  } catch (err) {
    clearTimeout(timeout);
    const latencyMs = Date.now() - startedAt;
    const isAbort = err instanceof Error && err.name === 'AbortError';
    res.json({
      ok: false,
      status: 0,
      latencyMs,
      https: parsed.protocol === 'https:',
      error: isAbort
        ? 'Koneksi timeout (>7 detik). Periksa apakah komputer server e-Rapor menyala dan tunnel aktif.'
        : 'Gagal terhubung ke URL tunnel. Pastikan skrip tunnel aktif dan tidak diblokir firewall.',
    });
  }
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`e-Rapor Online server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
