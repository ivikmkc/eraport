import { FolderScanFinding } from '../types';

export const RECOMMENDED_HTACCESS = `# Perbaikan Otomatis e-Rapor Online (HTTPS Reverse Proxy Ready)
<IfModule mod_rewrite.c>
    <IfModule mod_negotiation.c>
        Options -MultiViews -Indexes
    </IfModule>

    RewriteEngine On

    # Teruskan Header Authorization & Proxy HTTPS agar Login tidak macet
    RewriteCond %{HTTP:Authorization} .
    RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]

    RewriteCond %{HTTP:X-Forwarded-Proto} =https
    RewriteRule .* - [E=HTTPS:on]

    # Redirect Trailing Slashes jika bukan folder
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteCond %{REQUEST_URI} (.+)/$
    RewriteRule ^ %1 [L,R=301]

    # Arahkan semua request ke Front Controller index.php
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteRule ^ index.php [L]
</IfModule>

# Header Font & Ikon (Bebas ikon kotak □ akibat CORS saat lewat Tunnel HTTPS)
<IfModule mod_headers.c>
    <FilesMatch "\\.(ttf|ttc|otf|eot|woff|woff2|font\\.css|css|svg)$">
        Header set Access-Control-Allow-Origin "*"
    </FilesMatch>
</IfModule>
`;

export const RECOMMENDED_LARAVEL_HTTPS_SNIPPET = `// Tambahkan di app/Providers/AppServiceProvider.php dalam method boot():
if (
    isset($_SERVER['HTTP_X_FORWARDED_PROTO']) &&
    $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https'
) {
    \\Illuminate\\Support\\Facades\\URL::forceScheme('https');
}
`;

export function analyzeERaporFiles(
  files: Array<{ name: string; path: string; content: string }>
): FolderScanFinding[] {
  const findings: FolderScanFinding[] = [];

  const envFile = files.find(
    (f) => f.name === '.env' || f.path.endsWith('/.env')
  );
  const htaccessFile = files.find(
    (f) => f.name === '.htaccess' || f.path.endsWith('/.htaccess')
  );
  const appServiceProvider = files.find((f) =>
    f.path.replace(/\\/g, '/').endsWith('AppServiceProvider.php')
  );

  if (!htaccessFile) {
    findings.push({
      id: 'missing-htaccess',
      file: 'public/.htaccess',
      severity: 'peringatan',
      title: 'File .htaccess tidak terdeteksi di folder yang dipilih',
      description:
        'Jika folder ini adalah folder public/htdocs e-Rapor, Anda dapat mengunduh file .htaccess yang sudah mendukung header X-Forwarded-Proto dan CORS font agar ikon tidak berubah menjadi kotak (□).',
      fixSnippet: RECOMMENDED_HTACCESS,
    });
  } else {
    const hasHttpsEnv = htaccessFile.content.includes('X-Forwarded-Proto');
    const hasFontCors = htaccessFile.content.includes('Access-Control-Allow-Origin');
    if (!hasHttpsEnv || !hasFontCors) {
      findings.push({
        id: 'htaccess-needs-patch',
        file: htaccessFile.path,
        severity: 'kritis',
        title: '.htaccess belum mendukung header Proxy HTTPS & CORS Font',
        description:
          'Kondisi ini sering menyebabkan ikon menjadi kotak (□) dan tombol Masuk terus berputar saat e-Rapor dibuka lewat tunnel HTTPS.',
        fixSnippet: RECOMMENDED_HTACCESS,
      });
    } else {
      findings.push({
        id: 'htaccess-ok',
        file: htaccessFile.path,
        severity: 'aman',
        title: '.htaccess sudah kompatibel dengan Tunnel HTTPS',
        description: 'Aturan X-Forwarded-Proto dan Access-Control-Allow-Origin untuk aset font sudah terpasang.',
      });
    }
  }

  if (envFile) {
    const appUrlMatch = envFile.content.match(/^APP_URL=(.*)$/m);
    const currentAppUrl = appUrlMatch ? appUrlMatch[1].trim() : '';
    if (currentAppUrl.startsWith('http://localhost') || currentAppUrl.startsWith('http://127.0.0.1')) {
      findings.push({
        id: 'env-local-url',
        file: envFile.path,
        severity: 'peringatan',
        title: `APP_URL masih diset ke ${currentAppUrl}`,
        description:
          'Smart TURBO Proxy sudah menangani penulisan ulang link secara otomatis di memori, namun jika tidak memakai Smart TURBO Proxy, pastikan forceScheme(\'https\') aktif di AppServiceProvider.',
        fixSnippet: RECOMMENDED_LARAVEL_HTTPS_SNIPPET,
      });
    } else {
      findings.push({
        id: 'env-ok',
        file: envFile.path,
        severity: 'aman',
        title: 'Konfigurasi .env terdeteksi sehat',
        description: 'Variabel lingkungan dasar e-Rapor siap digunakan.',
      });
    }
  }

  if (appServiceProvider) {
    if (!appServiceProvider.content.includes('forceScheme')) {
      findings.push({
        id: 'provider-no-forcescheme',
        file: appServiceProvider.path,
        severity: 'peringatan',
        title: 'AppServiceProvider.php belum mendeteksi header X-Forwarded-Proto',
        description:
          'Tambahkan deteksi X-Forwarded-Proto atau tetap aktifkan Smart TURBO Proxy di halaman Konfigurasi Server agar aset CSS/JS dimuat lewat HTTPS.',
        fixSnippet: RECOMMENDED_LARAVEL_HTTPS_SNIPPET,
      });
    } else {
      findings.push({
        id: 'provider-ok',
        file: appServiceProvider.path,
        severity: 'aman',
        title: 'AppServiceProvider.php sudah mendukung HTTPS forceScheme',
        description: 'Aplikasi e-Rapor sudah siap merender aset melalui HTTPS.',
      });
    }
  }

  if (findings.length === 0) {
    findings.push({
      id: 'generic-check',
      file: 'Folder Instalasi e-Rapor',
      severity: 'peringatan',
      title: 'Struktur file e-Rapor belum terdeteksi lengkap',
      description:
        'Pastikan Anda memilih folder root atau folder public instalasi e-Rapor (yang berisi .env, public/.htaccess, atau index.php). Anda tetap dapat mengunduh template .htaccess siap pakai di bawah ini.',
      fixSnippet: RECOMMENDED_HTACCESS,
    });
  }

  return findings;
}
