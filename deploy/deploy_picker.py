#!/usr/bin/env python
"""Deploy app Boc tham may man (random-picker) len may chu STI.

App tinh (static SPA), tach rieng khoi PlayNest:
    https://random.dbivn.io.vn  ->  Caddy :5193  ->  C:\\RandomPicker\\web

Cach dung:
    pip install -r deploy/requirements.txt
    set STI_HOST=100.68.171.47
    set STI_USER=STI_HCM
    set STI_PASS=********
    python deploy/deploy_picker.py

Lan dau tien, tao site Caddy + ingress Cloudflared:
    python deploy/deploy_picker.py --setup-site

Tuy chon:
    --skip-build   khong build lai, dung dist hien co
    --only-apply   chi chay script apply tren may chu (khong build/upload)
    --setup-site   them site Caddy :5193 va ingress random.dbivn.io.vn

Bien moi truong:
    PICKER_DOMAIN      mac dinh random.dbivn.io.vn
    PICKER_PORT        mac dinh 5193
    PICKER_REMOTE_WEB  mac dinh C:\\RandomPicker\\web
"""
import argparse
import io
import os
import re
import subprocess
import sys
import time
import zipfile

import paramiko

# ---------------- cau hinh ----------------
HOST = os.environ.get('STI_HOST', '100.68.171.47')
USER = os.environ.get('STI_USER', 'STI_HCM')
PASSWORD = os.environ.get('STI_PASS', '')
SSH_PORT = int(os.environ.get('STI_SSH_PORT', '22'))

DOMAIN = os.environ.get('PICKER_DOMAIN', 'random.dbivn.io.vn')
SITE_PORT = int(os.environ.get('PICKER_PORT', '5193'))
REMOTE_WEB = os.environ.get('PICKER_REMOTE_WEB', r'C:\RandomPicker\web')

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRONTEND_DIR = os.path.join(ROOT_DIR, 'random-picker')
WORK_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.work-picker')
WEB_DIST = os.path.join(FRONTEND_DIR, 'dist')

REMOTE_HOME = f'C:\\Users\\{USER}'
REMOTE_ZIP = f'{REMOTE_HOME}\\picker-web.zip'
# -----------------------------------------

if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9.-]*', DOMAIN):
    sys.exit(f'PICKER_DOMAIN khong hop le: {DOMAIN!r}')
if not 1 <= SITE_PORT <= 65535:
    sys.exit(f'PICKER_PORT khong hop le: {SITE_PORT}')
if "'" in REMOTE_WEB or '\n' in REMOTE_WEB or '\r' in REMOTE_WEB:
    sys.exit('PICKER_REMOTE_WEB khong duoc chua dau nhay don hoac xuong dong')


def sh(cmd, cwd=None):
    print(f'>> {cmd}')
    rc = subprocess.call(cmd, cwd=cwd, shell=True)
    if rc != 0:
        sys.exit(f'FAILED ({rc}): {cmd}')


def zipdir(src, dst):
    if os.path.exists(dst):
        os.remove(dst)
    with zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for root, _, files in os.walk(src):
            for name in files:
                full = os.path.join(root, name)
                z.write(full, os.path.relpath(full, src))
    print(f'   {os.path.basename(dst)}: {os.path.getsize(dst) / 1024 / 1024:.1f} MB')


def connect():
    if not PASSWORD:
        sys.exit('Thieu bien moi truong STI_PASS')
    c = paramiko.SSHClient()
    c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    c.connect(HOST, port=SSH_PORT, username=USER, password=PASSWORD, timeout=15,
              banner_timeout=15, auth_timeout=15, allow_agent=False, look_for_keys=False)
    return c


def run(c, cmd, timeout=600):
    print(f'>>> {cmd}')
    chan = c.get_transport().open_session()
    chan.settimeout(timeout)
    chan.exec_command(cmd)
    out = b''
    while True:
        if chan.recv_ready():
            out += chan.recv(65536)
            continue
        if chan.recv_stderr_ready():
            out += chan.recv_stderr(65536)
            continue
        if chan.exit_status_ready():
            while chan.recv_ready():
                out += chan.recv(65536)
            break
        time.sleep(0.05)
    text = out.decode('utf-8', errors='ignore')
    if text.strip():
        print(text)
    chan.close()
    return text


APPLY_SCRIPT = r'''
$ErrorActionPreference = 'Stop'
$web = '__REMOTE_WEB__'
$zip = 'C:\Users\__USER__\picker-web.zip'

if (-not (Test-Path $zip)) { throw "Khong tim thay $zip" }

Write-Output '--- apply static files ---'
New-Item -ItemType Directory -Force -Path $web | Out-Null
Get-ChildItem -Path $web -Force -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force
Expand-Archive -Path $zip -DestinationPath $web -Force
Get-ChildItem -Path $web | Select-Object Name,Length | Format-Table -AutoSize | Out-String

Write-Output '--- done ---'
'''

SETUP_SCRIPT = r'''
$ErrorActionPreference = 'Stop'
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$domain = '__DOMAIN__'
$port = __PORT__
$webRoot = '__REMOTE_WEB__'
$caddyRoot = $webRoot.Replace('\', '/')

$caddyfile = 'C:\AirDesk\caddy\Caddyfile'
$caddyExe = 'C:\AirDesk\caddy\caddy.exe'
$cfConfig = 'C:\AirDesk\cloudflared\config.yml'

Write-Output '--- ensure web dir ---'
New-Item -ItemType Directory -Force -Path $webRoot | Out-Null

Write-Output '--- caddy site ---'
if (-not (Test-Path $caddyfile)) { throw "Khong tim thay $caddyfile" }

if (-not (Select-String -Path $caddyfile -Pattern ":$port {" -SimpleMatch -Quiet)) {
    $caddyBackup = "$caddyfile.bak-$stamp"
    Copy-Item $caddyfile $caddyBackup -Force

    $block = @"

:$port {
	log
	encode zstd gzip
	handle {
		root * "$caddyRoot"
		try_files {path} /index.html
		file_server
	}
}
"@
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::AppendAllText($caddyfile, "`r`n$block`r`n", $utf8NoBom)
    Write-Output "added Caddy site :$port (backup: $caddyBackup)"

    & $caddyExe validate --config $caddyfile --adapter caddyfile
    if ($LASTEXITCODE -ne 0) {
        Copy-Item $caddyBackup $caddyfile -Force
        throw 'Caddyfile khong hop le; da khoi phuc backup.'
    }
} else {
    Write-Output "Caddy site :$port da ton tai"
}

& $caddyExe validate --config $caddyfile --adapter caddyfile
if ($LASTEXITCODE -ne 0) { throw 'Caddyfile khong hop le.' }
& $caddyExe reload --config $caddyfile --adapter caddyfile
if ($LASTEXITCODE -ne 0) { throw 'Caddy reload that bai.' }

Write-Output '--- cloudflared ingress ---'
if (-not (Test-Path $cfConfig)) { throw "Khong tim thay $cfConfig" }

if (-not (Select-String -Path $cfConfig -Pattern "hostname: $domain" -SimpleMatch -Quiet)) {
    $cfBackup = "$cfConfig.bak-$stamp"
    Copy-Item $cfConfig $cfBackup -Force

    $lines = New-Object 'System.Collections.Generic.List[string]'
    Get-Content $cfConfig | ForEach-Object { $lines.Add($_) }

    $fallbackIndex = -1
    for ($i = $lines.Count - 1; $i -ge 0; $i--) {
        if ($lines[$i] -match '^\s*-\s*service:\s*http_status:404\s*$') {
            $fallbackIndex = $i
            break
        }
    }
    if ($fallbackIndex -lt 0) { throw 'Khong tim thay ingress fallback http_status:404.' }

    $lines.Insert($fallbackIndex, "  - hostname: $domain")
    $lines.Insert($fallbackIndex + 1, "    service: http://127.0.0.1:$port")
    [System.IO.File]::WriteAllLines($cfConfig, $lines.ToArray())
    Write-Output "added ingress $domain -> :$port (backup: $cfBackup)"

    try {
        Restart-Service AirDeskTunnel -ErrorAction Stop
    } catch {
        Copy-Item $cfBackup $cfConfig -Force
        Restart-Service AirDeskTunnel -ErrorAction SilentlyContinue
        throw "Restart AirDeskTunnel that bai; da khoi phuc config. $_"
    }
    Start-Sleep -Seconds 3
} else {
    Write-Output "Ingress $domain da ton tai"
}

Write-Output '--- setup done ---'
'''

HEALTH_SCRIPT = r'''
$ErrorActionPreference = 'Continue'
Write-Output '--- health check ---'
try {
    $r = Invoke-WebRequest 'http://127.0.0.1:__PORT__/' -UseBasicParsing -TimeoutSec 15
    "local: $($r.StatusCode) len=$($r.Content.Length)"
} catch {
    "local ERR: $($_.Exception.Message)"
}
try {
    $r = Invoke-WebRequest 'https://__DOMAIN__/' -UseBasicParsing -TimeoutSec 25
    "public: $($r.StatusCode) len=$($r.Content.Length)"
} catch {
    "public ERR: $($_.Exception.Message)"
}
'''


def put_script(sftp, name, content):
    sftp.putfo(io.BytesIO(content.encode('utf-8')), f'{REMOTE_HOME}\\{name}')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--skip-build', action='store_true')
    ap.add_argument('--only-apply', action='store_true',
                    help='chi chay apply tren may chu (khong build/upload)')
    ap.add_argument('--setup-site', action='store_true',
                    help='them Caddy site va Cloudflared ingress (mot lan)')
    args = ap.parse_args()

    web_zip = os.path.join(WORK_DIR, 'picker-web.zip')

    if not args.only_apply:
        if not args.skip_build:
            print('=== build random-picker ===')
            sh('npm run build', cwd=FRONTEND_DIR)

        if not os.path.isdir(WEB_DIST):
            sys.exit('Khong tim thay random-picker/dist. Chay lai khong co --skip-build.')

        os.makedirs(WORK_DIR, exist_ok=True)
        zipdir(WEB_DIST, web_zip)

    print('=== upload ===')
    c = connect()
    sftp = c.open_sftp()

    if not args.only_apply:
        started = time.time()
        sftp.put(web_zip, REMOTE_ZIP)
        print(f'   picker-web.zip uploaded in {time.time() - started:.1f}s')

    print('=== apply ===')
    put_script(
        sftp,
        'apply_picker.ps1',
        APPLY_SCRIPT.replace('__USER__', USER).replace('__REMOTE_WEB__', REMOTE_WEB),
    )
    run(c, f'powershell -NoProfile -ExecutionPolicy Bypass -File "{REMOTE_HOME}\\apply_picker.ps1"')

    if args.setup_site:
        print('=== setup site (Caddy + Cloudflared) ===')
        put_script(
            sftp,
            'setup_picker_site.ps1',
            SETUP_SCRIPT.replace('__DOMAIN__', DOMAIN)
            .replace('__PORT__', str(SITE_PORT))
            .replace('__REMOTE_WEB__', REMOTE_WEB),
        )
        run(c, f'powershell -NoProfile -ExecutionPolicy Bypass -File "{REMOTE_HOME}\\setup_picker_site.ps1"')

    print('=== health check ===')
    put_script(
        sftp,
        'health_picker.ps1',
        HEALTH_SCRIPT.replace('__DOMAIN__', DOMAIN).replace('__PORT__', str(SITE_PORT)),
    )
    run(c, f'powershell -NoProfile -ExecutionPolicy Bypass -File "{REMOTE_HOME}\\health_picker.ps1"')

    c.close()

    print('=== DONE ===')
    if not args.setup_site:
        print(f'Neu day la lan deploy dau, chay: python deploy\\deploy_picker.py --setup-site')
    print(f'URL: https://{DOMAIN}')
    print('Nho tao DNS CNAME tren Cloudflare tro toi tunnel neu chua co.')


if __name__ == '__main__':
    main()
