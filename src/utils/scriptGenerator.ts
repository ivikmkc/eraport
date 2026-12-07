import { PortPreset, ServerConfig, TunnelAppId, TunnelAppMeta } from '../types';

export const DEFAULT_CONFIG: ServerConfig = {
  schoolName: 'SMP Negeri 1 Nusantara',
  activeHours: '07.00 - 21.00 WIB',
  localHost: 'localhost',
  port: '8535',
  adminPath: '/dashboard/admin',
  teacherPath: '/',
  forceIpv4: true,
  sendHostHeader: false,
  smartTurboProxy: true,
  cloudflareProtocol: 'auto',
  publicUrl: '',
};

export const PORT_PRESETS: PortPreset[] = [
  {
    port: '8535',
    title: 'Port 8535',
    subtitle: 'e-Rapor Lokal (Target Anda)',
    adminPath: '/dashboard/admin',
    teacherPath: '/',
  },
  {
    port: '8154',
    title: 'Port 8154',
    subtitle: 'e-Rapor SMK Kemdikbud',
    adminPath: '/admin',
    teacherPath: '/',
  },
  {
    port: '2684',
    title: 'Port 2684',
    subtitle: 'e-Rapor SMA / Kurikulum Merdeka',
    adminPath: '/dashboard/admin',
    teacherPath: '/',
  },
  {
    port: '8054',
    title: 'Port 8054',
    subtitle: 'e-Rapor SD / SMP',
    adminPath: '/login',
    teacherPath: '/',
  },
];

export const TUNNEL_APPS: TunnelAppMeta[] = [
  {
    id: 'localhost-run',
    name: 'Localhost.run Turbo',
    shortName: 'Localhost.run',
    tagline: 'SSH tunnel tanpa download file exe tambahan, langsung jalan di Windows 10/11.',
    category: 'Tanpa Install',
    requiresAccount: false,
    supportsTurboProxy: true,
    filenameBat: 'erapor-localhostrun-turbo.bat',
    filenameSh: 'erapor-localhostrun-turbo.sh',
    commandSummary: 'ssh -R 80:127.0.0.1:PORT nokey@localhost.run',
    notes: [
      'Menggunakan OpenSSH bawaan Windows 10/11 sehingga tidak perlu mengunduh aplikasi tambahan.',
      'Jika muncul konfirmasi fingerprint SSH (yes/no), ketik yes lalu tekan Enter.',
      'Pasangkan dengan Smart TURBO Proxy agar terhindar dari HTTP ERROR 500 dan ikon kotak.',
    ],
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare Quick Tunnel',
    shortName: 'Cloudflare',
    tagline: 'Bandwidth lega dengan domain trycloudflare.com, mendukung QUIC dan HTTP/2.',
    category: 'Tunnel Cepat',
    requiresAccount: false,
    supportsTurboProxy: true,
    filenameBat: 'erapor-cloudflare-turbo.bat',
    filenameSh: 'erapor-cloudflare-turbo.sh',
    commandSummary: 'cloudflared tunnel --url http://127.0.0.1:PORT',
    notes: [
      'Skrip .BAT akan mengunduh cloudflared.exe resmi secara otomatis jika belum ada di folder.',
      'Sangat stabil untuk akses serentak banyak guru saat pengisian nilai rapor.',
      'Gunakan mode Paksa HTTP/2 jika server sekolah memakai jaringan IndiHome atau Telkomsel.',
    ],
  },
  {
    id: 'pinggy',
    name: 'Pinggy.io Tunnel',
    shortName: 'Pinggy',
    tagline: 'SSH tunnel 1 baris dengan dukungan header otomatis dan tampilan URL QR di terminal.',
    category: 'Tanpa Install',
    requiresAccount: false,
    supportsTurboProxy: true,
    filenameBat: 'erapor-pinggy-turbo.bat',
    filenameSh: 'erapor-pinggy-turbo.sh',
    commandSummary: 'ssh -p 443 -R0:127.0.0.1:PORT a.pinggy.io',
    notes: [
      'Berjalan melalui port 443 sehingga jarang terblokir firewall jaringan sekolah.',
      'Versi gratis aktif 60 menit per sesi dan bisa langsung dijalankan ulang jika habis.',
    ],
  },
  {
    id: 'ngrok',
    name: 'Ngrok Tunnel',
    shortName: 'Ngrok',
    tagline: 'Menyediakan 1 domain statis gratis permanen (*.ngrok-free.app) untuk guru.',
    category: 'Domain Stabil',
    requiresAccount: true,
    supportsTurboProxy: true,
    filenameBat: 'erapor-ngrok-turbo.bat',
    filenameSh: 'erapor-ngrok-turbo.sh',
    commandSummary: 'ngrok http 127.0.0.1:PORT',
    notes: [
      'Membutuhkan authtoken gratis dari dashboard.ngrok.com (cukup sekali pasang).',
      'Mendukung static domain gratis sehingga link guru tidak berubah meski komputer restart.',
    ],
  },
  {
    id: 'serveo',
    name: 'Serveo.net SSH',
    shortName: 'Serveo',
    tagline: 'Reverse SSH klasik yang ringan dengan opsi subdomain khusus.',
    category: 'Tanpa Install',
    requiresAccount: false,
    supportsTurboProxy: true,
    filenameBat: 'erapor-serveo-turbo.bat',
    filenameSh: 'erapor-serveo-turbo.sh',
    commandSummary: 'ssh -R 80:127.0.0.1:PORT serveo.net',
    notes: [
      'Tidak perlu registrasi akun maupun instalasi software tambahan di PC server.',
      'Sangat disarankan tetap mengaktifkan Smart TURBO Proxy untuk mencegah Error 500.',
    ],
  },
  {
    id: 'tailscale',
    name: 'Tailscale Funnel',
    shortName: 'Tailscale',
    tagline: 'Domain HTTPS permanen (*.ts.net) yang tetap sama setiap hari tanpa ganti link.',
    category: 'Domain Stabil',
    requiresAccount: true,
    supportsTurboProxy: false,
    filenameBat: 'erapor-tailscale-funnel.bat',
    filenameSh: 'erapor-tailscale-funnel.sh',
    commandSummary: 'tailscale funnel PORT',
    notes: [
      'Install Tailscale Desktop di komputer server dan aktifkan fitur Funnel di Admin Console.',
      'Menghasilkan URL HTTPS permanen yang aman dan sangat cocok untuk pemakaian jangka panjang.',
    ],
  },
  {
    id: 'bore',
    name: 'Bore.pub CLI',
    shortName: 'Bore',
    tagline: 'Tunnel TCP super ringan open-source untuk kebutuhan darurat atau jaringan terbatas.',
    category: 'Tunnel Cepat',
    requiresAccount: false,
    supportsTurboProxy: true,
    filenameBat: 'erapor-bore-tunnel.bat',
    filenameSh: 'erapor-bore-tunnel.sh',
    commandSummary: 'bore local PORT --to bore.pub',
    notes: [
      'Bekerja pada layer TCP sehingga cocok jika protokol SSH atau QUIC diblokir.',
      'Menghasilkan port acak di bore.pub (HTTP standar, bukan HTTPS otomatis).',
    ],
  },
  {
    id: 'vps-nginx',
    name: 'VPS + Nginx / FRP',
    shortName: 'VPS Nginx',
    tagline: 'Pakai domain resmi sekolah sendiri (mis. erapor.smpn1.sch.id) lewat reverse proxy VPS.',
    category: 'Server Sekolah',
    requiresAccount: true,
    supportsTurboProxy: false,
    filenameBat: 'erapor-frpc-vps.bat',
    filenameSh: 'nginx-erapor-vps.conf',
    commandSummary: 'frpc -c frpc.toml (terhubung ke Nginx + Certbot VPS)',
    notes: [
      'Solusi paling profesional jika sekolah memiliki VPS murah dan domain .sch.id.',
      'Menggabungkan FRP client di PC server sekolah dengan Nginx SSL di VPS publik.',
    ],
  },
];

export function normalizePath(path: string): string {
  const trimmed = path.trim();
  if (!trimmed) return '/';
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

export function buildLocalAdminUrl(config: ServerConfig): string {
  const host = config.localHost.trim() || 'localhost';
  const port = config.port.trim() || '8535';
  const adminPath = normalizePath(config.adminPath);
  return `http://${host}:${port}${adminPath}`;
}

export function buildTargetAddress(config: ServerConfig): string {
  const host = config.forceIpv4 ? '127.0.0.1' : config.localHost.trim() || 'localhost';
  const port = config.port.trim() || '8535';
  return `http://${host}:${port}`;
}

export function buildPublicUrls(config: ServerConfig): {
  baseUrl: string;
  teacherUrl: string;
  adminUrl: string;
} {
  const cleanBase = config.publicUrl.trim().replace(/\/+$/, '');
  if (!cleanBase) {
    return { baseUrl: '', teacherUrl: '', adminUrl: '' };
  }
  const tPath = normalizePath(config.teacherPath);
  const aPath = normalizePath(config.adminPath);
  return {
    baseUrl: cleanBase,
    teacherUrl: tPath === '/' ? cleanBase : `${cleanBase}${tPath}`,
    adminUrl: `${cleanBase}${aPath}`,
  };
}

function getTurboProxyPort(port: string): number {
  const parsed = Number.parseInt(port, 10);
  if (Number.isNaN(parsed)) return 18535;
  return parsed + 10000 > 65000 ? 18535 : parsed + 10000;
}

function buildPowerShellTurboBlock(config: ServerConfig, proxyPort: number): string {
  const targetHost = config.forceIpv4 ? '127.0.0.1' : config.localHost.trim() || 'localhost';
  const targetPort = config.port.trim() || '8535';
  const hostHeader = `${config.localHost.trim() || 'localhost'}:${targetPort}`;

  return [
    `set "TURBO_PS=%TEMP%\\erapor_turbo_proxy_${targetPort}.ps1"`,
    `> "%TURBO_PS%" (`,
    `  echo $listener = New-Object System.Net.HttpListener`,
    `  echo $listener.Prefixes.Add('http://127.0.0.1:${proxyPort}/')`,
    `  echo $listener.Start()`,
    `  echo Write-Host '[Smart TURBO Proxy] Aktif di http://127.0.0.1:${proxyPort} -> http://${targetHost}:${targetPort}' -ForegroundColor Cyan`,
    `  echo while ($listener.IsListening^) {`,
    `  echo   $ctx = $listener.GetContext(^)`,
    `  echo   $req = $ctx.Request`,
    `  echo   $res = $ctx.Response`,
    `  echo   try {`,
    `  echo     $targetUri = 'http://${targetHost}:${targetPort}' + $req.RawUrl`,
    `  echo     $webReq = [System.Net.HttpWebRequest]::Create($targetUri^)`,
    `  echo     $webReq.Method = $req.HttpMethod`,
    `  echo     $webReq.Host = '${hostHeader}'`,
    `  echo     $webReq.AllowAutoRedirect = $false`,
    `  echo     $webReq.Headers.Add('X-Forwarded-Proto', 'https'^)`,
    `  echo     if ($req.HasEntityBody^) {`,
    `  echo       $req.InputStream.CopyTo($webReq.GetRequestStream(^)^)`,
    `  echo     }`,
    `  echo     $webRes = $webReq.GetResponse(^)`,
    `  echo     $res.StatusCode = [int]$webRes.StatusCode`,
    `  echo     foreach ($h in $webRes.Headers.AllKeys^) {`,
    `  echo       if ($h -notin @('Transfer-Encoding','Content-Length','Connection'^)^) {`,
    `  echo         $val = $webRes.Headers[$h] -replace 'http://${hostHeader}', 'https://' + $req.Headers['Host']`,
    `  echo         try { $res.Headers[$h] = $val } catch {}`,
    `  echo       }`,
    `  echo     }`,
    `  echo     $ms = New-Object System.IO.MemoryStream`,
    `  echo     $webRes.GetResponseStream(^).CopyTo($ms^)`,
    `  echo     $bytes = $ms.ToArray(^)`,
    `  echo     if ($webRes.ContentType -match 'text/html^|text/css^|javascript'^) {`,
    `  echo       $txt = [System.Text.Encoding]::UTF8.GetString($bytes^)`,
    `  echo       $pubHost = $req.Headers['Host']`,
    `  echo       if ($pubHost^) {`,
    `  echo         $txt = $txt -replace 'http://${hostHeader}', ('https://' + $pubHost^)`,
    `  echo         $txt = $txt -replace ('http://' + $pubHost^), ('https://' + $pubHost^)`,
    `  echo       }`,
    `  echo       $bytes = [System.Text.Encoding]::UTF8.GetBytes($txt^)`,
    `  echo     }`,
    `  echo     $res.ContentType = $webRes.ContentType`,
    `  echo     $res.ContentLength64 = $bytes.Length`,
    `  echo     $res.OutputStream.Write($bytes, 0, $bytes.Length^)`,
    `  echo     $webRes.Close(^)`,
    `  echo   } catch {`,
    `  echo     $res.StatusCode = 502`,
    `  echo   } finally {`,
    `  echo     $res.Close(^)`,
    `  echo   }`,
    `  echo }`,
    `)`,
    `start "e-Rapor Smart TURBO Proxy" /MIN powershell -NoProfile -ExecutionPolicy Bypass -File "%TURBO_PS%"`,
    `timeout /t 2 /nobreak >nul`,
  ].join('\r\n');
}

export function generateBatScript(appId: TunnelAppId, config: ServerConfig): string {
  const port = config.port.trim() || '8535';
  const targetHost = config.forceIpv4 ? '127.0.0.1' : config.localHost.trim() || 'localhost';
  const proxyPort = getTurboProxyPort(port);
  const useTurbo = config.smartTurboProxy && appId !== 'tailscale' && appId !== 'vps-nginx';
  const upstreamPort = useTurbo ? String(proxyPort) : port;
  const upstreamHost = useTurbo ? '127.0.0.1' : targetHost;
  const hostHeaderFlag = config.sendHostHeader
    ? ` --http-host-header=${config.localHost.trim() || 'localhost'}:${port}`
    : '';
  const cfProtocolFlag = config.cloudflareProtocol === 'http2' ? ' --protocol http2' : '';

  const header = [
    '@echo off',
    'title e-Rapor Online Tunnel - ' + config.schoolName,
    'color 0B',
    'echo ========================================================================',
    `echo   e-Rapor Online Launcher - ${config.schoolName}`,
    `echo   Target Lokal : http://${targetHost}:${port}${normalizePath(config.adminPath)}`,
    `echo   Mode IPv4    : ${config.forceIpv4 ? 'Aktif (127.0.0.1)' : 'Standar (' + targetHost + ')'}`,
    `echo   Smart TURBO  : ${useTurbo ? 'Aktif (Proxy Anti-500 & Rewrite HTTPS di port ' + proxyPort + ')' : 'Nonaktif'}`,
    'echo ========================================================================',
    'echo.',
  ].join('\r\n');

  const turboSection = useTurbo ? `\r\n${buildPowerShellTurboBlock(config, proxyPort)}\r\n` : '\r\n';

  switch (appId) {
    case 'localhost-run':
      return (
        header +
        turboSection +
        [
          'echo [INFO] Memulai tunnel terenkripsi via Localhost.run (OpenSSH)...',
          'echo [TIPS] Salin URL https://....lhr.life yang muncul lalu tempel di Portal e-Rapor Online.',
          'echo.',
          `ssh -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -R 80:${upstreamHost}:${upstreamPort} nokey@localhost.run`,
          'echo.',
          'echo Tunnel berhenti. Tekan tombol apa saja untuk menutup.',
          'pause',
        ].join('\r\n')
      );

    case 'cloudflare':
      return (
        header +
        turboSection +
        [
          'where cloudflared >nul 2>nul',
          'if %errorlevel% neq 0 (',
          '  if not exist "%~dp0cloudflared.exe" (',
          '    echo [INFO] Mengunduh cloudflared.exe resmi dari GitHub Cloudflare...',
          '    powershell -Command "Invoke-WebRequest -Uri \'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe\' -OutFile \'%~dp0cloudflared.exe\'"',
          '  )',
          '  set "CF_BIN=%~dp0cloudflared.exe"',
          ') else (',
          '  set "CF_BIN=cloudflared"',
          ')',
          'echo [INFO] Menjalankan Cloudflare Quick Tunnel...',
          `echo [INFO] Protokol ISP: ${config.cloudflareProtocol === 'http2' ? 'Paksa HTTP/2 (Cocok IndiHome/Telkomsel)' : 'Otomatis / QUIC'}`,
          'echo [TIPS] Salin link https://*.trycloudflare.com yang tampil di bawah.',
          'echo.',
          `"%CF_BIN%" tunnel --url http://${upstreamHost}:${upstreamPort}${cfProtocolFlag}${hostHeaderFlag}`,
          'echo.',
          'pause',
        ].join('\r\n')
      );

    case 'pinggy':
      return (
        header +
        turboSection +
        [
          'echo [INFO] Menghubungkan ke Pinggy.io melalui port 443...',
          `ssh -p 443 -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -R0:${upstreamHost}:${upstreamPort} a.pinggy.io`,
          'pause',
        ].join('\r\n')
      );

    case 'ngrok': {
      const ngrokHostHeader = config.sendHostHeader
        ? ` --host-header=${config.localHost.trim() || 'localhost'}:${port}`
        : '';
      return (
        header +
        turboSection +
        [
          'where ngrok >nul 2>nul',
          'if %errorlevel% neq 0 (',
          '  echo [PERINGATAN] ngrok.exe belum ditemukan di PATH Windows.',
          '  echo Silakan unduh dari https://ngrok.com/download dan jalankan: ngrok config add-authtoken TOKEN_ANDA',
          '  pause',
          '  exit /b 1',
          ')',
          'echo [INFO] Memulai Ngrok Tunnel...',
          `ngrok http ${upstreamHost}:${upstreamPort}${ngrokHostHeader}`,
          'pause',
        ].join('\r\n')
      );
    }

    case 'serveo':
      return (
        header +
        turboSection +
        [
          'echo [INFO] Menghubungkan ke Serveo.net via SSH...',
          `ssh -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -R 80:${upstreamHost}:${upstreamPort} serveo.net`,
          'pause',
        ].join('\r\n')
      );

    case 'tailscale':
      return (
        header +
        '\r\n' +
        [
          'echo [INFO] Mengaktifkan Tailscale Funnel HTTPS permanen...',
          'echo Pastikan Tailscale Windows sudah login dan Funnel aktif di Admin Console.',
          `tailscale funnel --bg http://${targetHost}:${port}`,
          'tailscale funnel status',
          'echo.',
          'echo [SELESAI] Gunakan URL *.ts.net di atas untuk Portal & QR Code Guru.',
          'pause',
        ].join('\r\n')
      );

    case 'bore':
      return (
        header +
        turboSection +
        [
          'echo [INFO] Memulai Bore.pub TCP Tunnel...',
          'echo Pastikan bore.exe tersedia di folder yang sama atau di PATH Windows.',
          `bore local ${upstreamPort} --to bore.pub`,
          'pause',
        ].join('\r\n')
      );

    case 'vps-nginx':
      return [
        '@echo off',
        `title FRP Client e-Rapor - ${config.schoolName}`,
        'echo Membuat konfigurasi frpc.toml untuk VPS Sekolah...',
        '> "%~dp0frpc.toml" (',
        '  echo serverAddr = "IP_PUBLIC_VPS_ANDA"',
        '  echo serverPort = 7000',
        '  echo auth.token = "GANTI_TOKEN_RAHASIA"',
        '  echo.',
        '  echo [[proxies]]',
        '  echo name = "erapor-web"',
        '  echo type = "http"',
        `  echo localIP = "${targetHost}"`,
        `  echo localPort = ${port}`,
        '  echo customDomains = ["erapor.sekolah.sch.id"]',
        ')',
        'echo File frpc.toml berhasil dibuat! Jalankan: frpc.exe -c frpc.toml',
        'frpc.exe -c "%~dp0frpc.toml"',
        'pause',
      ].join('\r\n');
  }
}

export function generateUnixScript(appId: TunnelAppId, config: ServerConfig): string {
  const port = config.port.trim() || '8535';
  const targetHost = config.forceIpv4 ? '127.0.0.1' : config.localHost.trim() || 'localhost';
  const cfProtocol = config.cloudflareProtocol === 'http2' ? ' --protocol http2' : '';
  const cfHostHeader = config.sendHostHeader
    ? ` --http-host-header=${config.localHost.trim() || 'localhost'}:${port}`
    : '';

  if (appId === 'vps-nginx') {
    return [
      '# Konfigurasi Nginx Reverse Proxy di VPS Ubuntu/Debian',
      '# Simpan di /etc/nginx/sites-available/erapor.sekolah.sch.id',
      'server {',
      '    listen 80;',
      '    server_name erapor.sekolah.sch.id;',
      '',
      '    client_max_body_size 64M;',
      '',
      '    location / {',
      '        proxy_pass http://127.0.0.1:8080; # Port vhost HTTP FRP server',
      `        proxy_set_header Host ${config.localHost.trim() || 'localhost'}:${port};`,
      '        proxy_set_header X-Real-IP $remote_addr;',
      '        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;',
      '        proxy_set_header X-Forwarded-Proto https;',
      '    }',
      '}',
      '# Pasang SSL gratis: sudo certbot --nginx -d erapor.sekolah.sch.id',
    ].join('\n');
  }

  const lines = [
    '#!/usr/bin/env bash',
    `# Skrip Tunnel e-Rapor Online - ${config.schoolName}`,
    `# Target Lokal: http://${targetHost}:${port}${normalizePath(config.adminPath)}`,
    'set -e',
    '',
  ];

  switch (appId) {
    case 'localhost-run':
      lines.push(`ssh -o ServerAliveInterval=30 -R 80:${targetHost}:${port} nokey@localhost.run`);
      break;
    case 'cloudflare':
      lines.push(`cloudflared tunnel --url http://${targetHost}:${port}${cfProtocol}${cfHostHeader}`);
      break;
    case 'pinggy':
      lines.push(`ssh -p 443 -o ServerAliveInterval=30 -R0:${targetHost}:${port} a.pinggy.io`);
      break;
    case 'ngrok':
      lines.push(
        `ngrok http ${targetHost}:${port}${
          config.sendHostHeader ? ` --host-header=${config.localHost.trim() || 'localhost'}:${port}` : ''
        }`
      );
      break;
    case 'serveo':
      lines.push(`ssh -o ServerAliveInterval=30 -R 80:${targetHost}:${port} serveo.net`);
      break;
    case 'tailscale':
      lines.push(`tailscale funnel http://${targetHost}:${port}`);
      break;
    case 'bore':
      lines.push(`bore local ${port} --to bore.pub`);
      break;
  }

  return lines.join('\n');
}

export function generateWhatsAppMessage(config: ServerConfig): string {
  const { teacherUrl, adminUrl } = buildPublicUrls(config);
  const linkGuru = teacherUrl || 'https://[isi-url-tunnel-anda]';
  const linkAdmin = adminUrl || `https://[isi-url-tunnel-anda]${normalizePath(config.adminPath)}`;

  return [
    `*PENGUMUMAN AKSES E-RAPOR ONLINE*`,
    `Sekolah: *${config.schoolName || 'Sekolah'}*`,
    `Jam Aktif Server: ${config.activeHours || '07.00 - 21.00 WIB'}`,
    ``,
    `Bapak/Ibu Guru & Wali Kelas dapat mengakses aplikasi e-Rapor dari rumah atau ponsel melalui tautan resmi berikut:`,
    ``,
    `Link Login Guru / Wali Kelas:`,
    `${linkGuru}`,
    ``,
    `Link Dashboard Admin:`,
    `${linkAdmin}`,
    ``,
    `Catatan:`,
    `- Gunakan browser Chrome / Edge / Safari versi terbaru.`,
    `- Jika server sedang offline di luar jam aktif, hubungi Operator Sekolah.`,
  ].join('\n');
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
