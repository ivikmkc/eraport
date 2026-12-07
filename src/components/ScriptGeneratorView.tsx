import React from 'react';
import { Check, Copy, Download, Terminal } from 'lucide-react';
import { ServerConfig, TunnelAppId } from '../types';
import {
  downloadTextFile,
  generateBatScript,
  generateUnixScript,
  TUNNEL_APPS,
} from '../utils/scriptGenerator';

interface ScriptGeneratorViewProps {
  config: ServerConfig;
  selectedTunnel: TunnelAppId;
  onSelectTunnel: (id: TunnelAppId) => void;
  onMarkTunnelDownloaded: () => void;
  onNotify: (msg: string) => void;
}

export const ScriptGeneratorView: React.FC<ScriptGeneratorViewProps> = ({
  config,
  selectedTunnel,
  onSelectTunnel,
  onMarkTunnelDownloaded,
  onNotify,
}) => {
  const [platform, setPlatform] = React.useState<'windows' | 'unix'>('windows');
  const [copied, setCopied] = React.useState(false);

  const activeMeta = TUNNEL_APPS.find((t) => t.id === selectedTunnel) ?? TUNNEL_APPS[0];
  const scriptContent =
    platform === 'windows'
      ? generateBatScript(selectedTunnel, config)
      : generateUnixScript(selectedTunnel, config);
  const filename = platform === 'windows' ? activeMeta.filenameBat : activeMeta.filenameSh;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(scriptContent);
      setCopied(true);
      onNotify(`Skrip ${activeMeta.shortName} berhasil disalin.`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Gagal menyalin otomatis. Silakan blok dan salin skrip secara manual.');
    }
  };

  const handleDownload = () => {
    downloadTextFile(filename, scriptContent);
    onMarkTunnelDownloaded();
    onNotify(`Mengunduh ${filename} (Port ${config.port || '8535'}).`);
  };

  return (
    <div className="space-y-6">
      {/* Tunnel Selector Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Generator Skrip 8 Aplikasi Tunnel
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              <span>Port Target {config.port || '8535'}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{config.forceIpv4 ? 'IPv4 127.0.0.1' : config.localHost}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>
                {config.smartTurboProxy ? 'Smart TURBO Proxy Aktif' : 'Direct Tunnel'}
              </span>
            </p>
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setPlatform('windows')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                platform === 'windows'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Windows (.BAT)
            </button>
            <button
              type="button"
              onClick={() => setPlatform('unix')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                platform === 'unix'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Linux / macOS / VPS
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TUNNEL_APPS.map((app) => {
            const selected = app.id === selectedTunnel;
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => onSelectTunnel(app.id)}
                className={`flex flex-col justify-between rounded-lg border p-3.5 text-left transition-colors ${
                  selected
                    ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800/80'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        selected
                          ? 'text-blue-700 dark:text-blue-300'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {app.name}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    {app.tagline}
                  </p>
                </div>
                <p className="mt-2.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <span>{app.category}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{app.requiresAccount ? 'Butuh Akun' : 'Gratis Tanpa Akun'}</span>
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Generated Script Preview Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <Terminal className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {activeMeta.name} — <span className="font-mono text-xs">{filename}</span>
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Perintah utama: <code className="font-mono">{activeMeta.commandSummary}</code>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copied ? 'Skrip Disalin' : 'Salin Skrip'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Unduh {filename}</span>
            </button>
          </div>
        </div>

        <pre className="mt-4 max-h-96 overflow-auto rounded-lg border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 dark:border-slate-800">
          <code>{scriptContent}</code>
        </pre>

        <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
          <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Catatan Penggunaan {activeMeta.shortName}
          </h3>
          <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
            {activeMeta.notes.map((note, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-mono text-[11px] font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                  0{idx + 1}.
                </span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};
