import React from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FolderSearch,
  Search,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { ChecklistState, FolderScanFinding, ServerConfig } from '../types';
import {
  analyzeERaporFiles,
  RECOMMENDED_HTACCESS,
  RECOMMENDED_LARAVEL_HTTPS_SNIPPET,
} from '../utils/folderRepair';
import { downloadTextFile } from '../utils/scriptGenerator';

interface ChecklistSolutionsViewProps {
  config: ServerConfig;
  checklist: ChecklistState;
  onToggleChecklist: (key: keyof ChecklistState) => void;
  onApplyConfigPatch: (patch: Partial<ServerConfig>, message: string) => void;
  onNotify: (msg: string) => void;
}

interface TroubleshootingItem {
  id: string;
  title: string;
  symptom: string;
  cause: string;
  solution: string;
  quickActionLabel?: string;
  patch?: Partial<ServerConfig>;
}

const TROUBLESHOOTING_ITEMS: TroubleshootingItem[] = [
  {
    id: 'http-500',
    title: 'HTTP ERROR 500 saat diakses lewat Tunnel HTTPS',
    symptom: 'Di komputer server normal, tetapi lewat link publik muncul layar putih HTTP ERROR 500.',
    cause:
      'VirtualHost Apache/Nginx lokal atau framework e-Rapor menolak header Host acak dari domain tunnel.',
    solution:
      'Aktifkan Smart TURBO Proxy Anti-500 (otomatis mengirim Host: localhost:port) atau centang Kirim Host Header lokal.',
    quickActionLabel: 'Aktifkan Smart TURBO Proxy',
    patch: { smartTurboProxy: true },
  },
  {
    id: 'bad-gateway-502',
    title: 'Error 502 Bad Gateway di Windows (Konflik IPv6 ::1)',
    symptom: 'Link tunnel terbuka tetapi langsung tampil halaman 502 Bad Gateway dari Cloudflare atau Ngrok.',
    cause:
      'Windows me-resolve localhost ke alamat IPv6 (::1), sedangkan server XAMPP/Laragon/e-Rapor hanya mendengarkan di IPv4 (127.0.0.1).',
    solution: 'Centang opsi Paksa alamat IPv4 (127.0.0.1) pada skrip tunnel Windows.',
    quickActionLabel: 'Aktifkan Paksa IPv4 (127.0.0.1)',
    patch: { forceIpv4: true },
  },
  {
    id: 'square-icons-mixed-content',
    title: 'Ikon berubah jadi kotak (□) dan tombol Masuk muter terus',
    symptom: 'Tampilan e-Rapor berantakan, ikon FontAwesome/Material jadi kotak, atau login tidak pernah selesai.',
    cause:
      'Browser memblokir aset CSS/Font/Form Action karena aplikasi masih mengeluarkan URL http:// di dalam halaman https:// (Mixed Content).',
    solution:
      'Aktifkan Smart TURBO Proxy (menulis ulang link http:// ke https:// di memori), matikan paksa Host Header jika memakai e-Rapor SD 2025.1, dan pasang .htaccess perbaikan.',
    quickActionLabel: 'Setel Mode Anti-Kotak & Anti-Macet',
    patch: { smartTurboProxy: true, sendHostHeader: false },
  },
  {
    id: 'indihome-slow',
    title: 'Halaman terasa sangat lambat atau tersendat di IndiHome / Telkomsel',
    symptom: 'Membuka nilai siswa butuh waktu lama atau sering putus saat memakai Cloudflare Tunnel.',
    cause: 'Beberapa ISP melakukan pembatasan (throttling) pada trafik UDP/QUIC yang dipakai default Cloudflare.',
    solution: 'Ubah Mode Protokol Cloudflare Tunnel ke Paksa HTTP/2 lalu unduh ulang skrip .BAT.',
    quickActionLabel: 'Ubah ke Paksa HTTP/2',
    patch: { cloudflareProtocol: 'http2' },
  },
];

export const ChecklistSolutionsView: React.FC<ChecklistSolutionsViewProps> = ({
  config,
  checklist,
  onToggleChecklist,
  onApplyConfigPatch,
  onNotify,
}) => {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [scanning, setScanning] = React.useState(false);
  const [scannedFolderName, setScannedFolderName] = React.useState<string>('');
  const [findings, setFindings] = React.useState<FolderScanFinding[] | null>(null);
  const [copiedSnippetId, setCopiedSnippetId] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const checklistItems: Array<{
    key: keyof ChecklistState;
    title: string;
    detail: string;
  }> = [
    {
      key: 'serverActive',
      title: '01. Server e-Rapor lokal aktif dan bisa dibuka di komputer server',
      detail: `Pastikan http://${config.localHost}:${config.port}${config.adminPath} merespons normal sebelum menjalankan tunnel.`,
    },
    {
      key: 'tunnelRunning',
      title: '02. Skrip Tunnel (.BAT / .SH) sudah diunduh dan dijalankan',
      detail: 'Biarkan jendela terminal tunnel tetap terbuka selama jam akses guru berlangsung.',
    },
    {
      key: 'connectionTested',
      title: '03. URL HTTPS publik sudah diuji di tab Portal & Uji Koneksi',
      detail: 'Pastikan status HTTP 200 OK tanpa Error 500 atau Mixed Content.',
    },
    {
      key: 'linkShared',
      title: '04. Link akses dan QR Code sudah dibagikan ke grup WhatsApp guru',
      detail: 'Sertakan informasi jam aktif server agar guru mengetahui jadwal operasional.',
    },
  ];

  const handleFolderPick = async () => {
    const picker = (
      window as unknown as {
        showDirectoryPicker?: () => Promise<FileSystemDirectoryHandle>;
      }
    ).showDirectoryPicker;

    if (typeof picker === 'function') {
      try {
        setScanning(true);
        const dirHandle = await picker();
        setScannedFolderName(dirHandle.name);
        const collected: Array<{ name: string; path: string; content: string }> = [];

        const readDirRecursive = async (
          handle: FileSystemDirectoryHandle,
          prefix: string,
          depth: number
        ) => {
          if (depth > 3) return;
          for await (const [name, entry] of (
            handle as unknown as AsyncIterable<[string, FileSystemHandle]>
          )) {
            if (name === 'node_modules' || name === 'vendor' || name === '.git') continue;
            const relPath = prefix ? `${prefix}/${name}` : name;
            if (entry.kind === 'file') {
              if (
                name === '.htaccess' ||
                name === '.env' ||
                name === 'AppServiceProvider.php' ||
                name === 'index.php'
              ) {
                const file = await (entry as FileSystemFileHandle).getFile();
                if (file.size <= 256 * 1024) {
                  const content = await file.text();
                  collected.push({ name, path: relPath, content });
                }
              }
            } else if (entry.kind === 'directory') {
              await readDirRecursive(entry as FileSystemDirectoryHandle, relPath, depth + 1);
            }
          }
        };

        await readDirRecursive(dirHandle, '', 0);
        const result = analyzeERaporFiles(collected);
        setFindings(result);
        onNotify(`Pemindaian folder "${dirHandle.name}" selesai.`);
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          fileInputRef.current?.click();
        }
      } finally {
        setScanning(false);
      }
      return;
    }

    fileInputRef.current?.click();
  };

  const handleFallbackInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setScanning(true);
    try {
      const firstRel = (fileList[0] as File & { webkitRelativePath?: string }).webkitRelativePath || '';
      const rootName = firstRel.split('/')[0] || 'Folder e-Rapor';
      setScannedFolderName(rootName);

      const collected: Array<{ name: string; path: string; content: string }> = [];
      for (const file of Array.from(fileList)) {
        if (
          file.name === '.htaccess' ||
          file.name === '.env' ||
          file.name === 'AppServiceProvider.php' ||
          file.name === 'index.php'
        ) {
          if (file.size <= 256 * 1024) {
            const content = await file.text();
            const relPath =
              (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
            collected.push({ name: file.name, path: relPath, content });
          }
        }
      }
      const result = analyzeERaporFiles(collected);
      setFindings(result);
      onNotify(`Pemindaian folder "${rootName}" selesai.`);
    } finally {
      setScanning(false);
      e.target.value = '';
    }
  };

  const handleCopySnippet = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSnippetId(id);
      onNotify('Kode perbaikan disalin ke clipboard.');
      setTimeout(() => setCopiedSnippetId(null), 1800);
    } catch {
      onNotify('Gagal menyalin kode perbaikan.');
    }
  };

  const filteredIssues = TROUBLESHOOTING_ITEMS.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.symptom.toLowerCase().includes(q) ||
      item.cause.toLowerCase().includes(q) ||
      item.solution.toLowerCase().includes(q)
    );
  });

  const completedCount = Object.values(checklist).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Checklist Kesiapan Server */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Checklist Kesiapan Server e-Rapor
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Centang setiap tahapan yang sudah selesai untuk memantau kesiapan akses guru.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
            {completedCount}/4 Selesai
          </span>
        </div>

        <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
          {checklistItems.map((item) => {
            const checked = checklist[item.key];
            return (
              <label
                key={item.key}
                className="flex cursor-pointer items-start gap-3 py-3.5 first:pt-2 last:pb-1"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleChecklist(item.key)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 dark:border-slate-600 dark:bg-slate-800"
                />
                <div className="space-y-0.5">
                  <span
                    className={`block text-xs font-semibold ${
                      checked
                        ? 'text-slate-500 line-through dark:text-slate-400'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {item.title}
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    {item.detail}
                  </span>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {/* Deteksi Otomatis Folder e-Rapor & Perbaikan Cepat HTTPS */}
      <section
        id="perbaikan-cepat"
        className="scroll-mt-20 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="flex items-start gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <FolderSearch className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Deteksi Otomatis Folder e-Rapor &amp; Perbaikan Cepat HTTPS
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Pindai file <code className="font-mono">.htaccess</code>,{' '}
                <code className="font-mono">.env</code>, dan{' '}
                <code className="font-mono">AppServiceProvider.php</code> langsung di browser tanpa
                mengunggah data ke internet.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              multiple
              webkitdirectory=""
              onChange={handleFallbackInput}
            />
            <button
              type="button"
              disabled={scanning}
              onClick={handleFolderPick}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <FolderSearch className="h-3.5 w-3.5" />
              <span>{scanning ? 'Memindai...' : 'Pilih Folder e-Rapor'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                downloadTextFile('.htaccess', RECOMMENDED_HTACCESS);
                onNotify('File .htaccess perbaikan berhasil diunduh.');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Unduh .htaccess Fix</span>
            </button>
          </div>
        </div>

        {findings ? (
          <div className="mt-4 space-y-3">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Hasil Pemindaian Folder: <span className="font-mono font-semibold">{scannedFolderName}</span>
            </p>
            {findings.map((finding) => (
              <div
                key={finding.id}
                className="rounded-lg border border-slate-200 p-4 dark:border-slate-800"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2">
                    {finding.severity === 'aman' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    ) : finding.severity === 'kritis' ? (
                      <ShieldAlert className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    )}
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">
                      {finding.title}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {finding.file}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {finding.description}
                </p>

                {finding.fixSnippet && (
                  <div className="mt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Kode Perbaikan Disarankan
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopySnippet(finding.id, finding.fixSnippet!)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline dark:text-blue-400"
                      >
                        {copiedSnippetId === finding.id ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        <span>{copiedSnippetId === finding.id ? 'Disalin' : 'Salin Kode'}</span>
                      </button>
                    </div>
                    <pre className="mt-1.5 max-h-48 overflow-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-slate-100">
                      <code>{finding.fixSnippet}</code>
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                  Template .htaccess Anti Ikon Kotak (□)
                </h3>
                <button
                  type="button"
                  onClick={() => handleCopySnippet('default-ht', RECOMMENDED_HTACCESS)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  <Copy className="h-3 w-3" />
                  <span>{copiedSnippetId === 'default-ht' ? 'Disalin' : 'Salin'}</span>
                </button>
              </div>
              <pre className="mt-2 max-h-44 overflow-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-slate-100">
                <code>{RECOMMENDED_HTACCESS}</code>
              </pre>
            </div>

            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                  Snippet AppServiceProvider.php (HTTPS Proxy)
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    handleCopySnippet('default-laravel', RECOMMENDED_LARAVEL_HTTPS_SNIPPET)
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  <Copy className="h-3 w-3" />
                  <span>{copiedSnippetId === 'default-laravel' ? 'Disalin' : 'Salin'}</span>
                </button>
              </div>
              <pre className="mt-2 max-h-44 overflow-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-slate-100">
                <code>{RECOMMENDED_LARAVEL_HTTPS_SNIPPET}</code>
              </pre>
            </div>
          </div>
        )}
      </section>

      {/* Troubleshooting Guide */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-slate-700 dark:text-slate-300" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Panduan Solusi Error Umum e-Rapor
            </h2>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-400" />
            <input
              type="search"
              placeholder="Cari kode error (500, 502, kotak)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-8 text-xs text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
          {filteredIssues.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              Tidak ada panduan yang cocok dengan kata kunci &ldquo;{searchQuery}&rdquo;.
            </p>
          ) : (
            filteredIssues.map((item) => (
              <div key={item.id} className="py-4 first:pt-2 last:pb-1">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Gejala:
                      </span>{' '}
                      {item.symptom}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Penyebab:
                      </span>{' '}
                      {item.cause}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        Solusi:
                      </span>{' '}
                      {item.solution}
                    </p>
                  </div>

                  {item.patch && item.quickActionLabel && (
                    <button
                      type="button"
                      onClick={() =>
                        onApplyConfigPatch(
                          item.patch!,
                          `Pengaturan "${item.quickActionLabel}" diterapkan ke Konfigurasi Server.`
                        )
                      }
                      className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-400 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
                    >
                      <span>{item.quickActionLabel}</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
