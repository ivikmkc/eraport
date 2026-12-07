import React from 'react';
import {
  BookOpen,
  CheckSquare,
  Download,
  Globe,
  Menu,
  Moon,
  Server,
  Sun,
  Terminal,
  X,
} from 'lucide-react';
import { ChecklistSolutionsView } from './components/ChecklistSolutionsView';
import { PortalTestView } from './components/PortalTestView';
import { ScriptGeneratorView } from './components/ScriptGeneratorView';
import { ServerConfigView } from './components/ServerConfigView';
import { TutorialView } from './components/TutorialView';
import { ChecklistState, NavTab, ServerConfig, TunnelAppId } from './types';
import {
  buildLocalAdminUrl,
  DEFAULT_CONFIG,
  downloadTextFile,
  generateBatScript,
  TUNNEL_APPS,
} from './utils/scriptGenerator';

const CONFIG_STORAGE_KEY = 'erapor_online_config_v1';
const CHECKLIST_STORAGE_KEY = 'erapor_online_checklist_v1';
const THEME_STORAGE_KEY = 'erapor_online_theme_v1';

const DEFAULT_CHECKLIST: ChecklistState = {
  serverActive: true,
  tunnelRunning: false,
  connectionTested: false,
  linkShared: false,
};

interface NavItem {
  id: NavTab;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'config',
    label: 'Konfigurasi Server',
    subtitle: 'Target lokal & alur',
    icon: Server,
  },
  {
    id: 'generator',
    label: 'Generator Skrip',
    subtitle: 'Cloudflare, Ngrok, VPS',
    icon: Terminal,
  },
  {
    id: 'portal',
    label: 'Portal & Uji Koneksi',
    subtitle: 'Cek live, QR & WA',
    icon: Globe,
  },
  {
    id: 'checklist',
    label: 'Checklist & Solusi',
    subtitle: 'Panduan error e-Rapor',
    icon: CheckSquare,
  },
  {
    id: 'tutorial',
    label: 'Tutorial Cara Pakai',
    subtitle: 'Langkah demi langkah',
    icon: BookOpen,
  },
];

export default function App() {
  const [activeTab, setActiveTab] = React.useState<NavTab>('config');
  const [selectedTunnel, setSelectedTunnel] = React.useState<TunnelAppId>('localhost-run');
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const toastTimerRef = React.useRef<number | null>(null);

  const [darkMode, setDarkMode] = React.useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [config, setConfig] = React.useState<ServerConfig>(() => {
    try {
      const saved = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_CONFIG;
  });

  const [checklist, setChecklist] = React.useState<ChecklistState>(() => {
    try {
      const saved = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_CHECKLIST, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_CHECKLIST;
  });

  React.useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  React.useEffect(() => {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore
    }
  }, [config]);

  React.useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checklist));
    } catch {
      // ignore
    }
  }, [checklist]);

  const showToast = React.useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  const handleDownloadBat = (appId: TunnelAppId) => {
    const meta = TUNNEL_APPS.find((t) => t.id === appId) ?? TUNNEL_APPS[0];
    const script = generateBatScript(appId, config);
    downloadTextFile(meta.filenameBat, script);
    setChecklist((prev) => ({ ...prev, tunnelRunning: true }));
    showToast(`Mengunduh ${meta.filenameBat} untuk port ${config.port || '8535'}.`);
  };

  const handleNavigate = (tab: NavTab, anchor?: string) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    if (anchor) {
      setTimeout(() => {
        const el = document.getElementById(anchor);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleChecklist = (key: keyof ChecklistState) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const activeNav = NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0];
  const localAdminUrl = buildLocalAdminUrl(config);
  const completedCount = Object.values(checklist).filter(Boolean).length;
  const readinessPct = Math.round((completedCount / 4) * 100);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-slate-900">
      <div>
        {/* Brand Header */}
        <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
          <button
            type="button"
            onClick={() => handleNavigate('config')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-blue-600 text-white">
              <Server className="h-3.5 w-3.5" />
            </div>
            <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
              e-Rapor Online
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Tutup menu"
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1 p-3" aria-label="Menu Utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'text-slate-700 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-slate-800/70'
                }`}
              >
                <Icon
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    isActive
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold">{item.label}</div>
                  <div
                    className={`truncate text-[11px] ${
                      isActive
                        ? 'text-blue-600/80 dark:text-blue-300/80'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {item.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Target & Readiness Summary */}
      <div className="border-t border-slate-200 p-4 dark:border-slate-800">
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/50">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Target Server Lokal
          </p>
          <p className="mt-0.5 break-all font-mono text-[11px] font-semibold text-slate-800 dark:text-slate-200">
            {localAdminUrl}
          </p>

          <div className="mt-3 flex items-center justify-between text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">Kesiapan Server</span>
            <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
              {completedCount}/4
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-200"
              style={{ width: `${readinessPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-slate-200 lg:block dark:border-slate-800">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 border-r border-slate-200 dark:border-slate-800">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-h-screen flex-col lg:pl-60">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka navigasi"
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 truncate text-xs">
              <span className="hidden text-slate-500 sm:inline dark:text-slate-400">
                e-Rapor Online
              </span>
              <span className="truncate font-semibold text-slate-900 dark:text-white">
                {activeNav.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{darkMode ? 'Mode Terang' : 'Mode Gelap'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleDownloadBat(selectedTunnel)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Unduh Skrip Turbo .BAT</span>
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
          {activeTab === 'config' && (
            <ServerConfigView
              config={config}
              onChange={setConfig}
              onDownloadScript={handleDownloadBat}
              onNavigate={handleNavigate}
              onSelectTunnel={setSelectedTunnel}
              onNotify={showToast}
            />
          )}

          {activeTab === 'generator' && (
            <ScriptGeneratorView
              config={config}
              selectedTunnel={selectedTunnel}
              onSelectTunnel={setSelectedTunnel}
              onMarkTunnelDownloaded={() =>
                setChecklist((prev) => ({ ...prev, tunnelRunning: true }))
              }
              onNotify={showToast}
            />
          )}

          {activeTab === 'portal' && (
            <PortalTestView
              config={config}
              onChange={setConfig}
              onConnectionSuccess={() =>
                setChecklist((prev) => ({ ...prev, connectionTested: true }))
              }
              onMessageShared={() =>
                setChecklist((prev) => ({ ...prev, linkShared: true }))
              }
              onNotify={showToast}
            />
          )}

          {activeTab === 'checklist' && (
            <ChecklistSolutionsView
              config={config}
              checklist={checklist}
              onToggleChecklist={handleToggleChecklist}
              onApplyConfigPatch={(patch, msg) => {
                setConfig((prev) => ({ ...prev, ...patch }));
                showToast(msg);
              }}
              onNotify={showToast}
            />
          )}

          {activeTab === 'tutorial' && (
            <TutorialView config={config} onNavigate={(tab) => handleNavigate(tab)} />
          )}
        </main>

        <footer className="mx-auto w-full max-w-4xl border-t border-slate-200 px-4 py-4 text-center text-xs text-slate-500 sm:px-6 dark:border-slate-800 dark:text-slate-400">
          © Fikrul MKC
        </footer>
      </div>

      {/* Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 max-w-sm rounded-lg border border-slate-200 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg dark:border-slate-700 dark:bg-slate-800"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
