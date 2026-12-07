export type NavTab =
  | 'config'
  | 'generator'
  | 'portal'
  | 'checklist'
  | 'tutorial';

export type CloudflareProtocol = 'auto' | 'http2';

export type TunnelAppId =
  | 'localhost-run'
  | 'cloudflare'
  | 'pinggy'
  | 'ngrok'
  | 'serveo'
  | 'tailscale'
  | 'bore'
  | 'vps-nginx';

export interface ServerConfig {
  schoolName: string;
  activeHours: string;
  localHost: string;
  port: string;
  adminPath: string;
  teacherPath: string;
  forceIpv4: boolean;
  sendHostHeader: boolean;
  smartTurboProxy: boolean;
  cloudflareProtocol: CloudflareProtocol;
  publicUrl: string;
}

export interface ChecklistState {
  serverActive: boolean;
  tunnelRunning: boolean;
  connectionTested: boolean;
  linkShared: boolean;
}

export interface PortPreset {
  port: string;
  title: string;
  subtitle: string;
  adminPath: string;
  teacherPath: string;
}

export interface TunnelAppMeta {
  id: TunnelAppId;
  name: string;
  shortName: string;
  tagline: string;
  category: 'Tanpa Install' | 'Tunnel Cepat' | 'Domain Stabil' | 'Server Sekolah';
  requiresAccount: boolean;
  supportsTurboProxy: boolean;
  filenameBat: string;
  filenameSh: string;
  commandSummary: string;
  notes: string[];
}

export interface UrlCheckResult {
  ok: boolean;
  status: number;
  statusText?: string;
  latencyMs: number;
  https: boolean;
  finalUrl?: string;
  serverHeader?: string | null;
  warning?: string;
  error?: string;
  checkedAt: string;
}

export interface FolderScanFinding {
  id: string;
  file: string;
  severity: 'kritis' | 'peringatan' | 'aman';
  title: string;
  description: string;
  fixSnippet?: string;
}
