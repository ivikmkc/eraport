import React from 'react';
import QRCode from 'qrcode';
import {
  Activity,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  MessageSquare,
  QrCode,
  XCircle,
} from 'lucide-react';
import { ServerConfig, UrlCheckResult } from '../types';
import {
  buildPublicUrls,
  generateWhatsAppMessage,
} from '../utils/scriptGenerator';

interface PortalTestViewProps {
  config: ServerConfig;
  onChange: (next: ServerConfig) => void;
  onConnectionSuccess: () => void;
  onMessageShared: () => void;
  onNotify: (msg: string) => void;
}

export const PortalTestView: React.FC<PortalTestViewProps> = ({
  config,
  onChange,
  onConnectionSuccess,
  onMessageShared,
  onNotify,
}) => {
  const [checking, setChecking] = React.useState(false);
  const [checkResult, setCheckResult] = React.useState<UrlCheckResult | null>(null);
  const [teacherQrDataUrl, setTeacherQrDataUrl] = React.useState<string>('');
  const [adminQrDataUrl, setAdminQrDataUrl] = React.useState<string>('');
  const [copiedTarget, setCopiedTarget] = React.useState<'teacher' | 'admin' | 'wa' | null>(null);

  const { baseUrl, teacherUrl, adminUrl } = buildPublicUrls(config);
  const waMessage = generateWhatsAppMessage(config);

  React.useEffect(() => {
    let active = true;
    if (!teacherUrl) {
      setTeacherQrDataUrl('');
      setAdminQrDataUrl('');
      return;
    }

    Promise.all([
      QRCode.toDataURL(teacherUrl, {
        width: 240,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' },
      }),
      QRCode.toDataURL(adminUrl, {
        width: 240,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' },
      }),
    ])
      .then(([tQr, aQr]) => {
        if (!active) return;
        setTeacherQrDataUrl(tQr);
        setAdminQrDataUrl(aQr);
      })
      .catch(() => {
        if (!active) return;
        setTeacherQrDataUrl('');
        setAdminQrDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [teacherUrl, adminUrl]);

  const handleTestConnection = async () => {
    const urlToTest = config.publicUrl.trim();
    if (!urlToTest) {
      onNotify('Masukkan URL publik HTTPS dari terminal tunnel terlebih dahulu.');
      return;
    }

    setChecking(true);
    try {
      const response = await fetch('/api/check-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlToTest }),
      });
      const data = await response.json();
      const result: UrlCheckResult = {
        ok: Boolean(data.ok),
        status: Number(data.status || 0),
        statusText: data.statusText,
        latencyMs: Number(data.latencyMs || 0),
        https: Boolean(data.https),
        finalUrl: data.finalUrl,
        serverHeader: data.serverHeader,
        warning: data.warning,
        error: data.error,
        checkedAt: new Date().toLocaleTimeString('id-ID'),
      };
      setCheckResult(result);
      if (result.ok) {
        onConnectionSuccess();
        onNotify(`Server merespons HTTP ${result.status} dalam ${result.latencyMs} ms.`);
      } else {
        onNotify(result.error || result.warning || 'Server belum dapat dijangkau.');
      }
    } catch {
      setCheckResult({
        ok: false,
        status: 0,
        latencyMs: 0,
        https: urlToTest.startsWith('https://'),
        error: 'Gagal menghubungi layanan pemeriksa koneksi. Coba beberapa saat lagi.',
        checkedAt: new Date().toLocaleTimeString('id-ID'),
      });
    } finally {
      setChecking(false);
    }
  };

  const handleCopy = async (kind: 'teacher' | 'admin' | 'wa', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(kind);
      if (kind === 'wa') {
        onMessageShared();
        onNotify('Pesan pengumuman WhatsApp disalin ke clipboard.');
      } else {
        onNotify('Link berhasil disalin.');
      }
      setTimeout(() => setCopiedTarget(null), 1800);
    } catch {
      onNotify('Gagal menyalin ke clipboard.');
    }
  };

  const handleDownloadQr = (dataUrl: string, filename: string) => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* URL Input & Live Connectivity Test */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
          Portal Akses Publik &amp; Uji Koneksi Langsung
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Tempel alamat HTTPS yang muncul di jendela terminal tunnel (misalnya{' '}
          <code className="font-mono">https://abc-school.trycloudflare.com</code> atau{' '}
          <code className="font-mono">https://xxxx.lhr.life</code>) untuk menguji keterjangkauan
          server serta membuat QR Code dan pesan WhatsApp guru secara otomatis.
        </p>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <input
            type="url"
            placeholder="https://contoh-tunnel.trycloudflare.com"
            value={config.publicUrl}
            onChange={(e) => onChange({ ...config, publicUrl: e.target.value })}
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs text-slate-900 outline-none transition-colors focus:border-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-500"
          />
          <button
            type="button"
            disabled={checking}
            onClick={handleTestConnection}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {checking ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Activity className="h-3.5 w-3.5" />
            )}
            <span>{checking ? 'Menguji Koneksi...' : 'Uji Koneksi Server'}</span>
          </button>
        </div>

        {/* Connectivity Check Result */}
        {checkResult && (
          <div
            className={`mt-4 rounded-lg border p-4 ${
              checkResult.ok
                ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/30'
                : checkResult.warning
                ? 'border-amber-200 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/30'
                : 'border-rose-200 bg-rose-50/70 dark:border-rose-900/60 dark:bg-rose-950/30'
            }`}
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                {checkResult.ok ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                ) : checkResult.warning ? (
                  <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                ) : (
                  <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                )}
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  {checkResult.ok
                    ? `Terhubung Normal · HTTP ${checkResult.status} ${checkResult.statusText || ''}`
                    : checkResult.warning
                    ? `Terhubung dengan Peringatan · HTTP ${checkResult.status}`
                    : 'Server Tidak Dapat Dijangkau'}
                </span>
              </div>

              <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                <span>Latensi: {checkResult.latencyMs} ms</span>
                <span aria-hidden="true">·</span>
                <span>SSL/HTTPS: {checkResult.https ? 'Aktif' : 'Nonaktif'}</span>
                <span aria-hidden="true">·</span>
                <span>Dicek: {checkResult.checkedAt}</span>
              </div>
            </div>

            {(checkResult.error || checkResult.warning) && (
              <p className="mt-2 text-xs text-slate-700 dark:text-slate-300">
                {checkResult.error || checkResult.warning}
              </p>
            )}
          </div>
        )}
      </section>

      {/* QR Code Cards */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <QrCode className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            QR Code &amp; Tautan Akses Guru / Admin
          </h2>
        </div>

        {!baseUrl ? (
          <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center dark:border-slate-700 dark:bg-slate-950/50">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Alamat Publik Tunnel Belum Diisi
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Jalankan skrip tunnel terlebih dahulu, lalu tempel URL HTTPS di kolom atas untuk
              membuat QR Code yang bisa langsung dipindai oleh guru.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Teacher QR */}
            <div className="flex flex-col items-center rounded-lg border border-slate-200 p-5 text-center dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                Login Guru &amp; Wali Kelas
              </p>
              <p className="mt-1 break-all font-mono text-[11px] text-blue-600 dark:text-blue-400">
                {teacherUrl}
              </p>

              <div className="mt-4 rounded-lg border border-slate-200 bg-white p-2">
                {teacherQrDataUrl ? (
                  <img
                    src={teacherQrDataUrl}
                    alt={`QR Code Login Guru ${config.schoolName}`}
                    className="h-40 w-40"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex h-40 w-40 items-center justify-center text-xs text-slate-400">
                    Menyiapkan QR...
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy('teacher', teacherUrl)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
                >
                  {copiedTarget === 'teacher' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>Salin Link</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadQr(teacherQrDataUrl, 'qr-erapor-guru.png')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Unduh QR</span>
                </button>
                <a
                  href={teacherUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
                >
                  <span>Buka</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Admin QR */}
            <div className="flex flex-col items-center rounded-lg border border-slate-200 p-5 text-center dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                Dashboard Admin &amp; Operator
              </p>
              <p className="mt-1 break-all font-mono text-[11px] text-blue-600 dark:text-blue-400">
                {adminUrl}
              </p>

              <div className="mt-4 rounded-lg border border-slate-200 bg-white p-2">
                {adminQrDataUrl ? (
                  <img
                    src={adminQrDataUrl}
                    alt={`QR Code Dashboard Admin ${config.schoolName}`}
                    className="h-40 w-40"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex h-40 w-40 items-center justify-center text-xs text-slate-400">
                    Menyiapkan QR...
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy('admin', adminUrl)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
                >
                  {copiedTarget === 'admin' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>Salin Link</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadQr(adminQrDataUrl, 'qr-erapor-admin.png')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Unduh QR</span>
                </button>
                <a
                  href={adminUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
                >
                  <span>Buka</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* WhatsApp Announcement Composer */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Pengumuman WhatsApp Grup Guru
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Otomatis menyertakan nama sekolah, jam aktif server, dan tautan akses terbaru.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopy('wa', waMessage)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              {copiedTarget === 'wa' ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedTarget === 'wa' ? 'Pesan Disalin' : 'Salin Pesan WhatsApp'}</span>
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(waMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onMessageShared}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0"
            >
              <span>Kirim via WhatsApp</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <pre className="mt-4 whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-4 font-sans text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
          {waMessage}
        </pre>
      </section>
    </div>
  );
};
