import React from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { NavTab, ServerConfig, TunnelAppId } from '../types';
import {
  buildLocalAdminUrl,
  buildTargetAddress,
  DEFAULT_CONFIG,
  normalizePath,
  PORT_PRESETS,
} from '../utils/scriptGenerator';

interface ServerConfigViewProps {
  config: ServerConfig;
  onChange: (next: ServerConfig) => void;
  onDownloadScript: (appId: TunnelAppId) => void;
  onNavigate: (tab: NavTab, anchor?: string) => void;
  onSelectTunnel: (appId: TunnelAppId) => void;
  onNotify: (msg: string) => void;
}

export const ServerConfigView: React.FC<ServerConfigViewProps> = ({
  config,
  onChange,
  onDownloadScript,
  onNavigate,
  onSelectTunnel,
  onNotify,
}) => {
  const [copiedLocal, setCopiedLocal] = React.useState(false);

  const localAdminUrl = buildLocalAdminUrl(config);
  const targetAddress = buildTargetAddress(config);
  const cleanPort = config.port.trim() || '8535';
  const cleanHost = config.localHost.trim() || 'localhost';

  const handleCopyLocal = async () => {
    try {
      await navigator.clipboard.writeText(localAdminUrl);
      setCopiedLocal(true);
      onNotify('URL lokal berhasil disalin ke clipboard.');
      setTimeout(() => setCopiedLocal(false), 1800);
    } catch {
      onNotify('Gagal menyalin otomatis. Silakan salin URL secara manual.');
    }
  };

  const handleReset = () => {
    onChange({
      ...DEFAULT_CONFIG,
      publicUrl: config.publicUrl,
    });
    onNotify('Parameter server dikembalikan ke setelan default (Port 8535).');
  };

  return (
    <div className="space-y-6">
      {/* Card 1: Hero & Alur Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-xl space-y-2.5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Server Lokal</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="tabular-nums">Port {cleanPort}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>Mode Tunnel HTTPS</span>
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 text-balance dark:text-white">
              Onlinekan e-Rapor Lokal ke Internet dengan Aman
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Karena alamat{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                {localAdminUrl}
              </code>{' '}
              hanya bisa diakses di komputer server sekolah, gunakan skrip tunnel terenkripsi agar
              admin dan guru dapat mengakses e-Rapor lewat HTTPS dari rumah atau ponsel tanpa perlu
              IP Publik statis.
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onDownloadScript('localhost-run')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Localhost.run Turbo (.BAT)</span>
              </button>
              <button
                type="button"
                onClick={() => onDownloadScript('cloudflare')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Cloudflare Turbo (.BAT)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectTunnel('localhost-run');
                  onNavigate('generator');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                <span>8 Aplikasi Tunnel</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Jika Windows menampilkan &ldquo;Windows protected your PC&rdquo;, klik{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-300">More info</span>{' '}
              lalu{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-300">Run anyway</span>.
            </p>
          </div>
        </div>

        {/* 3-Column Flow Summary */}
        <div className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-200 pt-5 md:grid-cols-3 dark:border-slate-800">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              01. Asal Server Lokal
            </p>
            <p className="break-all font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
              {localAdminUrl}
            </p>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Berjalan di PC server sekolah. Tunnel akan menghubungi{' '}
              <span className="font-mono">{targetAddress}</span>.
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              02. Jalur Tunnel Terenkripsi
            </p>
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Localhost.run / Cloudflare / Pinggy / Tailscale / Ngrok
            </p>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Koneksi keluar (outbound) dari PC server menuju internet dengan sertifikat SSL/HTTPS
              otomatis tanpa membuka port router.
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              03. Alamat Online Guru &amp; Admin
            </p>
            {config.publicUrl.trim() ? (
              <button
                type="button"
                onClick={() => onNavigate('portal')}
                className="break-all text-left font-mono text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                {config.publicUrl.trim()}
              </button>
            ) : (
              <p className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                Belum diisi — jalankan skrip tunnel
              </p>
            )}
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Setelah skrip berjalan, tempel URL publik di tab{' '}
              <button
                type="button"
                onClick={() => onNavigate('portal')}
                className="font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Portal &amp; Uji Koneksi
              </button>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Card 2: Parameter Server e-Rapor Lokal */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Parameter Server e-Rapor Lokal
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Semua perubahan otomatis memperbarui skrip tunnel, link admin, QR Code, dan pesan
              WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Default (8535)</span>
          </button>
        </div>

        {/* Preset Port Umum e-Rapor */}
        <div className="mt-5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Preset Port Umum e-Rapor
          </label>
          <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PORT_PRESETS.map((preset) => {
              const isActive = config.port === preset.port;
              return (
                <button
                  key={preset.port}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...config,
                      port: preset.port,
                      adminPath: preset.adminPath,
                      teacherPath: preset.teacherPath,
                    })
                  }
                  className={`rounded-lg border p-3 text-left transition-colors ${
                    isActive
                      ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <div
                    className={`text-xs font-semibold tabular-nums ${
                      isActive
                        ? 'text-blue-700 dark:text-blue-300'
                        : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {preset.title}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {preset.subtitle}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Parameter Inputs */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="schoolName"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Nama Sekolah (untuk pengumuman guru)
            </label>
            <input
              id="schoolName"
              type="text"
              value={config.schoolName}
              onChange={(e) => onChange({ ...config, schoolName: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none transition-colors focus:border-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="activeHours"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Jam Aktif Server e-Rapor
            </label>
            <input
              id="activeHours"
              type="text"
              value={config.activeHours}
              onChange={(e) => onChange({ ...config, activeHours: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none transition-colors focus:border-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="localHost"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Host Lokal Server
            </label>
            <input
              id="localHost"
              type="text"
              value={config.localHost}
              onChange={(e) => onChange({ ...config, localHost: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 outline-none transition-colors focus:border-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="port"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Port Server e-Rapor
            </label>
            <input
              id="port"
              type="text"
              inputMode="numeric"
              value={config.port}
              onChange={(e) =>
                onChange({ ...config, port: e.target.value.replace(/[^0-9]/g, '') })
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs tabular-nums text-slate-900 outline-none transition-colors focus:border-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="adminPath"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Path Dashboard Admin
            </label>
            <input
              id="adminPath"
              type="text"
              value={config.adminPath}
              onChange={(e) => onChange({ ...config, adminPath: e.target.value })}
              onBlur={() =>
                onChange({ ...config, adminPath: normalizePath(config.adminPath) })
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 outline-none transition-colors focus:border-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="teacherPath"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Path Login Guru / Wali Kelas
            </label>
            <input
              id="teacherPath"
              type="text"
              value={config.teacherPath}
              onChange={(e) => onChange({ ...config, teacherPath: e.target.value })}
              onBlur={() =>
                onChange({ ...config, teacherPath: normalizePath(config.teacherPath) })
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 outline-none transition-colors focus:border-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-500"
            />
          </div>
        </div>

        {/* Checkboxes & Local URL actions */}
        <div className="mt-6 space-y-4 border-t border-slate-200 pt-5 dark:border-slate-800">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                checked={config.forceIpv4}
                onChange={(e) => onChange({ ...config, forceIpv4: e.target.checked })}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 dark:border-slate-600 dark:bg-slate-800"
              />
              <div>
                <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Paksa alamat IPv4 (127.0.0.1) pada skrip tunnel Windows
                </span>
                <span className="mt-0.5 block text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  Direkomendasikan agar Cloudflare Tunnel &amp; Ngrok di Windows tidak mengalami
                  error 502 Bad Gateway akibat konflik IPv6 (::1).
                </span>
              </div>
            </label>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLocal}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                {copiedLocal ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedLocal ? 'Tersalin' : 'Salin URL Lokal'}</span>
              </button>
              <a
                href={localAdminUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                <span>Buka Lokal</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={config.sendHostHeader}
              onChange={(e) => onChange({ ...config, sendHostHeader: e.target.checked })}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 dark:border-slate-600 dark:bg-slate-800"
            />
            <div>
              <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                Kirim Host Header lokal (
                <code className="font-mono text-[11px]">
                  --http-host-header={cleanHost}:{cleanPort}
                </code>
                )
              </span>
              <span className="mt-0.5 block text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                Hanya aktifkan jika muncul HTTP ERROR 500. Biarkan tidak dicentang untuk e-Rapor SD
                2025.1 agar ikon tidak berubah menjadi kotak (□) dan tombol Masuk tidak macet
                loading terus.
              </span>
            </div>
          </label>

          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={config.smartTurboProxy}
              onChange={(e) => onChange({ ...config, smartTurboProxy: e.target.checked })}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 dark:border-slate-600 dark:bg-slate-800"
            />
            <div>
              <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                Aktifkan Smart TURBO Proxy Anti-500 &amp; Anti-Loading (0 MB Download · 3x–8x Lebih
                Cepat)
              </span>
              <span className="mt-0.5 block text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                Menjalankan proxy lokal bawaan Windows yang otomatis mengirim{' '}
                <code className="font-mono">
                  Host: {cleanHost}:{cleanPort}
                </code>{' '}
                (menghilangkan HTTP ERROR 500 di Serveo/Localhost.run/Cloudflare), menulis ulang
                semua link <code className="font-mono">http://</code> ke{' '}
                <code className="font-mono">https://</code> (menghilangkan tombol Masuk muter
                terus &amp; ikon kotak), plus Gzip &amp; RAM Cache tanpa mengubah .htaccess.
              </span>
            </div>
          </label>

          {/* Cloudflare Protocol Mode */}
          <div className="pt-1">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Mode Protokol Cloudflare Tunnel (Kecepatan &amp; Stabilitas ISP)
            </p>
            <div className="mt-2 inline-flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onChange({ ...config, cloudflareProtocol: 'auto' })}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  config.cloudflareProtocol === 'auto'
                    ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                Otomatis / QUIC (Cepat di Fiber/Biznet)
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...config, cloudflareProtocol: 'http2' })}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  config.cloudflareProtocol === 'http2'
                    ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                Paksa HTTP/2 (Lebih Cepat di IndiHome/Telkomsel)
              </button>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              Jika pakai IndiHome/Telkomsel dan halaman masih terasa tersendat/lelet, ubah ke{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Paksa HTTP/2
              </span>{' '}
              agar tidak terkena pembatasan (throttle) UDP/QUIC lalu unduh ulang file .BAT.
            </p>
          </div>
        </div>
      </section>

      {/* Card 3: Langkah Cepat Mengonlinekan e-Rapor */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Langkah Cepat Mengonlinekan e-Rapor
        </h2>

        <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
          <div className="flex flex-col gap-3 py-4 first:pt-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                01. Unduh &amp; Jalankan Skrip Tunnel di Komputer Server
              </h3>
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Pastikan e-Rapor lokal sedang aktif di port{' '}
                <span className="font-mono font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                  {cleanPort}
                </span>
                , lalu jalankan skrip Cloudflare Quick Tunnel (.bat) yang langsung menyediakan link
                HTTPS gratis.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('generator')}
              className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:self-center dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <span>Buka Generator Skrip</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                02. Uji Koneksi Publik &amp; Buat QR Code Akses Guru
              </h3>
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Salin URL HTTPS yang muncul di terminal, tempel di halaman Portal, uji
                keterjangkauan server secara langsung, lalu bagikan link + QR Code ke grup WhatsApp
                guru.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('portal')}
              className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:self-center dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <span>Buka Portal &amp; Uji</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-col gap-3 py-4 last:pb-1 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                03. Deteksi Otomatis Folder e-Rapor &amp; Perbaikan Cepat HTTPS
              </h3>
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Pilih folder instalasi e-Rapor untuk memindai dan memperbaiki{' '}
                <code className="font-mono text-[11px]">.htaccess</code> / konfigurasi server
                secara otomatis agar bebas ikon kotak (□), login macet, dan loading lambat.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('checklist', 'perbaikan-cepat')}
              className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:self-center dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <span>Buka Perbaikan Cepat</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
