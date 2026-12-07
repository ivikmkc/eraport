import React from 'react';
import { ArrowRight, BookOpen, ShieldCheck } from 'lucide-react';
import { NavTab, ServerConfig } from '../types';
import { buildLocalAdminUrl } from '../utils/scriptGenerator';

interface TutorialViewProps {
  config: ServerConfig;
  onNavigate: (tab: NavTab) => void;
}

export const TutorialView: React.FC<TutorialViewProps> = ({ config, onNavigate }) => {
  const localUrl = buildLocalAdminUrl(config);

  const steps = [
    {
      num: '01',
      title: 'Pastikan Layanan Server e-Rapor Lokal Aktif',
      body: `Nyalakan PC server sekolah dan buka aplikasi e-Rapor (atau XAMPP/Laragon/Service e-Rapor). Pastikan alamat lokal ${localUrl} bisa dibuka normal melalui browser di komputer server.`,
      actionLabel: 'Cek Parameter Server',
      targetTab: 'config' as NavTab,
    },
    {
      num: '02',
      title: 'Unduh & Jalankan Skrip Tunnel (.BAT) di PC Server',
      body: 'Pilih Localhost.run Turbo (.BAT) atau Cloudflare Turbo (.BAT). Klik dua kali file .BAT tersebut. Jika Windows SmartScreen muncul ("Windows protected your PC"), klik More info lalu Run anyway.',
      actionLabel: 'Buka Generator Skrip',
      targetTab: 'generator' as NavTab,
    },
    {
      num: '03',
      title: 'Salin Link HTTPS dari Terminal & Uji Koneksi',
      body: 'Setelah tunnel terhubung, terminal akan menampilkan link berawalan https:// (misalnya *.lhr.life atau *.trycloudflare.com). Salin link tersebut ke tab Portal & Uji Koneksi untuk membuat QR Code dan pesan WhatsApp guru.',
      actionLabel: 'Buka Portal & Uji',
      targetTab: 'portal' as NavTab,
    },
    {
      num: '04',
      title: 'Atasi Kendala & Jaga Jam Operasional Server',
      body: `Selama guru mengisi rapor (${config.activeHours}), pastikan PC server tidak masuk mode Sleep/Hibernate. Jika muncul error 500, 502, atau ikon kotak, gunakan menu Checklist & Solusi.`,
      actionLabel: 'Buka Checklist & Solusi',
      targetTab: 'checklist' as NavTab,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Tutorial Cara Pakai e-Rapor Online
            </h1>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Panduan ringkas langkah demi langkah untuk Operator Sekolah dalam mengonlinekan
              server e-Rapor lokal tanpa sewa VPS dan tanpa setting router Mikrotik/IndiHome.
            </p>
          </div>
        </div>

        <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
          {steps.map((step) => (
            <div
              key={step.num}
              className="flex flex-col gap-3 py-5 first:pt-3 last:pb-2 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="max-w-2xl space-y-1">
                <h2 className="text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
                  {step.num}. {step.title}
                </h2>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {step.body}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate(step.targetTab)}
                className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:self-center dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                <span>{step.actionLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Tips Keamanan &amp; Stabilitas Server Sekolah
            </h2>
            <ul className="space-y-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              <li>
                01. Tutup jendela terminal tunnel ketika jam akses guru selesai untuk memutus akses
                publik secara seketika.
              </li>
              <li>
                02. Lakukan backup database e-Rapor secara berkala sebelum periode pengisian nilai
                akhir semester.
              </li>
              <li>
                03. Atur Windows Power Options ke mode High Performance agar komputer server tidak
                otomatis tertidur (Sleep).
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
