#!/usr/bin/env python
"""Deploy PlayNest (TinyArcade) len may chu STI.

Cach dung:
    pip install -r deploy/requirements.txt
    set STI_HOST=100.68.171.47
    set STI_USER=STI_HCM
    set STI_PASS=********
    python deploy/deploy.py

Tuy chon:
    --skip-build   khong build lai, chi lay ban build da co trong deploy/.work
    --no-frontend  chi deploy backend
    --no-backend   chi deploy frontend
"""
import argparse
import io
import os
import subprocess
import sys
import time
import zipfile

import paramiko

# ---------------- cau hinh ----------------
HOST = os.environ.get('STI_HOST', '100.68.171.47')
USER = os.environ.get('STI_USER', 'STI_HCM')
PASSWORD = os.environ.get('STI_PASS', '')
PORT = int(os.environ.get('STI_SSH_PORT', '22'))

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BACKEND_CSPROJ = os.path.join(ROOT_DIR, 'backend', 'TinyArcade.Api', 'TinyArcade.Api.csproj')
FRONTEND_DIR = os.path.join(ROOT_DIR, 'frontend')

WORK_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.work')
API_OUT = os.path.join(WORK_DIR, 'api')
WEB_DIST = os.path.join(FRONTEND_DIR, 'dist')

REMOTE_HOME = f'C:\\Users\\{USER}'
REMOTE_APP = 'C:\\PlayNest'
# -----------------------------------------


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
    c.connect(HOST, port=PORT, username=USER, password=PASSWORD, timeout=15,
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
$ErrorActionPreference = 'Continue'
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'

Write-Output '--- backup db ---'
Copy-Item 'C:\PlayNest\api\tinyarcade.db*' 'C:\PlayNest\backup\' -Force -ErrorAction SilentlyContinue

Write-Output '--- stop service ---'
Stop-Service PlayNestApi -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

Write-Output '--- apply files ---'
Expand-Archive -Path 'C:\Users\{user}\api.zip' -DestinationPath 'C:\PlayNest\api' -Force
Remove-Item 'C:\PlayNest\web\*' -Recurse -Force -ErrorAction SilentlyContinue
Expand-Archive -Path 'C:\Users\{user}\web.zip' -DestinationPath 'C:\PlayNest\web' -Force

Write-Output '--- start service ---'
Start-Service PlayNestApi
Start-Sleep -Seconds 6
Get-Service PlayNestApi | Select-Object Name,Status | Format-Table -AutoSize | Out-String

Write-Output '--- health check ---'
try { $r = Invoke-WebRequest 'http://127.0.0.1:5192/' -UseBasicParsing -TimeoutSec 15; "web: $($r.StatusCode) len=$($r.Content.Length)" } catch { "web ERR: $($_.Exception.Message)" }
try { $r = Invoke-WebRequest 'http://127.0.0.1:5192/api/profiles' -UseBasicParsing -TimeoutSec 20; "api: $($r.StatusCode) len=$($r.Content.Length)" } catch { "api ERR: $($_.Exception.Message)" }
try { $r = Invoke-WebRequest 'https://playnest.dbivn.io.vn/api/profiles' -UseBasicParsing -TimeoutSec 25; "public: $($r.StatusCode) len=$($r.Content.Length)" } catch { "public ERR: $($_.Exception.Message)" }

Write-Output '--- api errors (tail) ---'
Get-Content 'C:\PlayNest\logs\api-err.log' -Tail 10 -ErrorAction SilentlyContinue
'''


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--skip-build', action='store_true')
    ap.add_argument('--no-frontend', action='store_true')
    ap.add_argument('--no-backend', action='store_true')
    ap.add_argument('--only-apply', action='store_true',
                    help='chi chay script apply tren may chu (khong build/upload)')
    args = ap.parse_args()

    do_backend = not args.no_backend
    do_frontend = not args.no_frontend

    if args.only_apply:
        print('=== apply only ===')
        c = connect()
        sftp = c.open_sftp()
        sftp.putfo(io.BytesIO(APPLY_SCRIPT.replace('{user}', USER).encode('utf-8')),
                   f'{REMOTE_HOME}\\apply.ps1')
        run(c, f'powershell -NoProfile -ExecutionPolicy Bypass -File "{REMOTE_HOME}\\apply.ps1"')
        c.close()
        print('=== DONE ===')
        return

    if not args.skip_build:
        if do_backend:
            print('=== build backend (self-contained win-x64) ===')
            sh(f'dotnet publish "{BACKEND_CSPROJ}" -c Release -r win-x64 '
               f'--self-contained true -o "{API_OUT}" --nologo -v q')
        if do_frontend:
            print('=== build frontend ===')
            sh('npm run build', cwd=FRONTEND_DIR)

    os.makedirs(WORK_DIR, exist_ok=True)
    api_zip = os.path.join(WORK_DIR, 'api.zip')
    web_zip = os.path.join(WORK_DIR, 'web.zip')

    if do_backend:
        if not os.path.isdir(API_OUT):
            sys.exit('Khong tim thay ban build backend. Chay lai khong co --skip-build.')
        zipdir(API_OUT, api_zip)
    if do_frontend:
        if not os.path.isdir(WEB_DIST):
            sys.exit('Khong tim thay frontend/dist. Chay lai khong co --skip-build.')
        zipdir(WEB_DIST, web_zip)

    print('=== upload ===')
    c = connect()
    sftp = c.open_sftp()
    for local, name in ((api_zip, 'api.zip'), (web_zip, 'web.zip')):
        if (name == 'api.zip' and not do_backend) or (name == 'web.zip' and not do_frontend):
            continue
        t = time.time()
        sftp.put(local, f'{REMOTE_HOME}\\{name}')
        print(f'   {name} uploaded in {time.time() - t:.1f}s')

    print('=== apply ===')
    script = APPLY_SCRIPT.replace('{user}', USER)
    sftp.putfo(io.BytesIO(script.encode('utf-8')), f'{REMOTE_HOME}\\apply.ps1')
    run(c, f'powershell -NoProfile -ExecutionPolicy Bypass -File "{REMOTE_HOME}\\apply.ps1"')
    c.close()
    print('=== DONE ===')


if __name__ == '__main__':
    main()
