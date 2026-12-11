# Deploy PlayNest lên máy chủ STI

Tài liệu vận hành cho bản production tại **https://playnest.dbivn.io.vn**.
App **Bốc thăm thẻ** được tách riêng tại **https://random.dbivn.io.vn** — xem mục 8.
App **Vòng Quay May Mắn** được tách riêng tại **https://wheel.dbivn.io.vn** — xem mục 9.

## 1. Tổng quan kiến trúc

```
Internet
  │  HTTPS (Cloudflare proxy + TLS)
  ▼
Cloudflare Tunnel  (tunnel d4a2c57b-83e2-49bc-80c1-ff4cc4426e41)
  │  ingress: playnest.dbivn.io.vn → http://127.0.0.1:5192
  ▼
Caddy  (:5192)  ── /api/*  ──►  Kestrel  (127.0.0.1:5191, Windows service PlayNestApi)
  └── còn lại ──►  file_server  C:\PlayNest\web  (React SPA, fallback index.html)
```

| Thành phần | Vị trí trên máy chủ |
|---|---|
| Backend (.NET 8, self-contained win-x64) | `C:\PlayNest\api` |
| Frontend (Vite build) | `C:\PlayNest\web` |
| SQLite DB | `C:\PlayNest\api\tinyarcade.db` |
| Log service | `C:\PlayNest\logs\api-out.log`, `api-err.log` |
| Backup DB + config | `C:\PlayNest\backup` |
| Service backend | `PlayNestApi` (nssm, Automatic, auto-restart) |
| Caddy | `C:\AirDesk\caddy\caddy.exe`, config `C:\AirDesk\caddy\Caddyfile`, admin API `127.0.0.1:2019` |
| Cloudflared | service `AirDeskTunnel`, config `C:\AirDesk\cloudflared\config.yml` |

Máy chủ: Tailscale host `sti` = `100.68.171.47`, Windows 11, user SSH `STI_HCM`.

## 2. Deploy thường ngày

Từ máy dev (Windows), tại thư mục gốc repo:

```powershell
pip install -r deploy\requirements.txt

$env:STI_HOST = "100.68.171.47"
$env:STI_USER = "STI_HCM"
$env:STI_PASS = "<mật khẩu SSH>"

python deploy\deploy.py
```

Script sẽ: build backend self-contained → `npm run build` frontend → zip → upload →
backup DB → stop/start service → health check (`/` và `/api/profiles`, cả nội bộ và public).

Tuỳ chọn:

```powershell
python deploy\deploy.py --no-frontend    # chỉ backend
python deploy\deploy.py --no-backend     # chỉ frontend
python deploy\deploy.py --skip-build     # dùng lại bản build trong deploy\.work
```

Deploy thủ công không cần script:

```powershell
# build
dotnet publish backend\TinyArcade.Api\TinyArcade.Api.csproj -c Release -r win-x64 --self-contained true -o deploy\.work\api
npm run build --prefix frontend

# copy deploy\.work\api\* -> C:\PlayNest\api\   (giữ nguyên tinyarcade.db)
# copy frontend\dist\*   -> C:\PlayNest\web\
Restart-Service PlayNestApi
```

> Backend publish **self-contained win-x64** vì máy chủ chỉ cài .NET runtime 10, còn project target `net8.0`.
> Frontend production dùng `frontend/.env.production` với `VITE_API_URL=/api` (gọi API qua Caddy, cùng origin).

## 3. Các thao tác vận hành trên máy chủ

```powershell
# xem service
Get-Service PlayNestApi, AirDeskWeb, AirDeskTunnel

# log
Get-Content C:\PlayNest\logs\api-out.log -Tail 50 -Wait
Get-Content C:\PlayNest\logs\api-err.log -Tail 50

# sửa cấu hình Caddy rồi reload (validate trước)
C:\AirDesk\caddy\caddy.exe validate --config C:\AirDesk\caddy\Caddyfile --adapter caddyfile
C:\AirDesk\caddy\caddy.exe reload   --config C:\AirDesk\caddy\Caddyfile --adapter caddyfile

# sau khi sửa cloudflared config
Restart-Service AirDeskTunnel

# kiểm tra nội bộ
Invoke-WebRequest http://127.0.0.1:5192/api/profiles -UseBasicParsing

# backup DB thủ công
Copy-Item C:\PlayNest\api\tinyarcade.db* C:\PlayNest\backup\ -Force
```

## 4. Caddyfile (phần PlayNest)

`C:\AirDesk\caddy\Caddyfile` chứa các site: `:5190` (AirDesk), `:5192` (PlayNest), `:5193` (random-picker), `:5194` (diagram-sti) và `:5196` (lucky-wheel).

```
:5192 {
	log
	encode zstd gzip
	handle /api/* {
		reverse_proxy 127.0.0.1:5191
	}
	handle {
		root * C:/PlayNest/web
		try_files {path} /index.html
		file_server
	}
}
```

**Quan trọng:** địa chỉ site phải là `:5192` (không phải `127.0.0.1:5192`).
Caddy khớp route theo `Host`; nếu ghi `127.0.0.1:5192` thì request có
`Host: playnest.dbivn.io.vn` sẽ không match và bị trả về **200 rỗng (NOP)**.

## 5. Cloudflare (một lần)

DNS record (dashboard → DNS → Records):

| Type | Name | Target | Proxy |
|---|---|---|---|
| CNAME | `playnest` | `d4a2c57b-83e2-49bc-80c1-ff4cc4426e41.cfargotunnel.com` | Proxied |

Ingress trong `C:\AirDesk\cloudflared\config.yml`:

```yaml
ingress:
  - hostname: air-compressor-sti.dbivn.io.vn
    service: http://localhost:5190
  - hostname: kanban-sti.dbivn.io.vn
    service: http://localhost:5288
  - hostname: playnest.dbivn.io.vn
    service: http://127.0.0.1:5192
  - service: http_status:404
```

Máy chủ không có `cert.pem` của Cloudflare nên **không** dùng được
`cloudflared tunnel route dns`; DNS phải tạo qua dashboard hoặc Cloudflare API token.

## 6. Xử lý sự cố

| Triệu chứng | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| Public trả 200 nhưng body rỗng, không `Content-Type` | Site Caddy ghi `127.0.0.1:5192` → không match Host | Đổi thành `:5192`, reload Caddy |
| 502 / 1033 | `PlayNestApi` chết hoặc sai port | `Get-Service PlayNestApi`; xem `api-err.log`; kiểm tra `netstat -ano | findstr 5191` |
| 404 toàn bộ | Thiếu hostname trong ingress cloudflared | Thêm vào `config.yml`, `Restart-Service AirDeskTunnel` |
| API 500 | Lỗi runtime .NET | Xem `api-err.log` (EF Core query log nằm ở `api-out.log`) |
| Trang trắng, JS 404 | Upload thiếu `web/assets` | Deploy lại frontend |
| API gọi sai `http://<host>:5000` | Build thiếu `VITE_API_URL` | Đảm bảo có `frontend/.env.production` rồi build lại |

Đo xem request có vào tunnel không (metric cloudflared):

```powershell
(Invoke-WebRequest http://127.0.0.1:20242/metrics -UseBasicParsing).Content -split "`n" |
  Select-String 'cloudflared_tunnel_total_requests'
```

## 7. Ghi chú

- CORS backend đang `SetIsOriginAllowed(_ => true)` — nên siết lại theo domain thật khi public rộng rãi.
- Port nội bộ: `5191` (Kestrel), `5192` (Caddy PlayNest), `5193` (random-picker), `5194` (diagram-sti), `5196` (lucky-wheel). Chỉ cloudflared truy cập.
- Mật khẩu SSH không lưu trong repo; script đọc từ biến môi trường `STI_PASS`.

## 8. App Bốc thăm thẻ (random.dbivn.io.vn)

App **Bốc thăm may mắn** là một SPA tĩnh, tách hoàn toàn khỏi PlayNest, không cần backend và không đụng tới SQLite/service `PlayNestApi`.

```
Internet
  │  HTTPS (Cloudflare proxy + TLS)
  ▼
Cloudflare Tunnel (AirDeskTunnel)
  │  ingress: random.dbivn.io.vn → http://127.0.0.1:5193
  ▼
Caddy (:5193)
  └── file_server  C:\RandomPicker\web  (React SPA, fallback index.html)
```

| Thành phần | Vị trí |
|---|---|
| Source | `random-picker/` |
| Build | `random-picker/dist` |
| Frontend production | `C:\RandomPicker\web` |
| Cổng nội bộ | `5193` (chỉ Caddy/cloudflared) |
| Tên miền | `https://random.dbivn.io.vn` |
| Script deploy | `deploy/deploy_picker.py` |

### Deploy thường ngày

```powershell
$env:STI_HOST = "100.68.171.47"
$env:STI_USER = "STI_HCM"
$env:STI_PASS = "<mật khẩu SSH>"

python deploy\deploy_picker.py
```

Script sẽ: `npm run build` trong `random-picker/` → zip `dist` → upload → xóa/thay nội dung `C:\RandomPicker\web` → health check nội bộ và public. Không restart service PlayNest.

Tùy chọn:

```powershell
python deploy\deploy_picker.py --skip-build    # dùng dist hiện có
python deploy\deploy_picker.py --only-apply    # không build/upload, chỉ apply
python deploy\deploy_picker.py --setup-site    # cấu hình Caddy + Cloudflared (một lần)
```

Có thể override cấu hình bằng biến môi trường: `PICKER_DOMAIN`, `PICKER_PORT`, `PICKER_REMOTE_WEB`.

### Cấu hình một lần

Cách nhanh (script tự backup `Caddyfile` và `config.yml`, thêm site/ingress, validate, reload/restart):

```powershell
python deploy\deploy_picker.py --setup-site
```

Hoặc thêm thủ công.

**Caddyfile** (`C:\AirDesk\caddy\Caddyfile`):

```
:5193 {
	log
	encode zstd gzip
	handle {
		root * C:/RandomPicker/web
		try_files {path} /index.html
		file_server
	}
}
```

Reload:

```powershell
C:\AirDesk\caddy\caddy.exe validate --config C:\AirDesk\caddy\Caddyfile --adapter caddyfile
C:\AirDesk\caddy\caddy.exe reload   --config C:\AirDesk\caddy\Caddyfile --adapter caddyfile
```

**Cloudflared ingress** (`C:\AirDesk\cloudflared\config.yml`), thêm trước fallback `http_status:404`:

```yaml
  - hostname: random.dbivn.io.vn
    service: http://127.0.0.1:5193
```

```powershell
Restart-Service AirDeskTunnel
```

**Cloudflare DNS** (dashboard → DNS → Records) — tạo thủ công nếu chưa có:

| Type | Name | Target | Proxy |
|---|---|---|---|
| CNAME | `random` | `d4a2c57b-83e2-49bc-80c1-ff4cc4426e41.cfargotunnel.com` | Proxied |

Máy chủ không có `cert.pem` của Cloudflare nên không dùng `cloudflared tunnel route dns`; DNS phải tạo qua dashboard hoặc Cloudflare API token.

### Kiểm tra

```powershell
Invoke-WebRequest http://127.0.0.1:5193/ -UseBasicParsing
Invoke-WebRequest https://random.dbivn.io.vn/ -UseBasicParsing

# nếu public lỗi 404: kiểm tra hostname trong ingress + DNS CNAME
Get-Content C:\AirDesk\cloudflared\config.yml
Get-Service AirDeskTunnel
```

> App lưu danh sách/lịch sử trong `localStorage` của từng trình duyệt, không lưu trên máy chủ. Deploy lại không làm mất dữ liệu người dùng.

## 9. App Vòng Quay May Mắn (wheel.dbivn.io.vn)

App **Vòng Quay May Mắn** là một SPA tĩnh, tách hoàn toàn khỏi PlayNest, không cần backend và không đụng tới SQLite/service `PlayNestApi`. Cài đặt vòng quay (tên vòng, các ô, màu, âm thanh) được lưu trong `localStorage` của từng trình duyệt.

```
Internet
  │  HTTPS (Cloudflare proxy + TLS)
  ▼
Cloudflare Tunnel (AirDeskTunnel)
  │  ingress: wheel.dbivn.io.vn → http://127.0.0.1:5196
  ▼
Caddy (:5196)
  └── file_server  C:\LuckyWheel\web  (React SPA, fallback index.html)
```

| Thành phần | Vị trí |
|---|---|
| Source | `lucky-wheel/` |
| Build | `lucky-wheel/dist` |
| Frontend production | `C:\LuckyWheel\web` |
| Cổng nội bộ | `5196` (chỉ Caddy/cloudflared) |
| Tên miền | `https://wheel.dbivn.io.vn` |
| Script deploy | `deploy/deploy_wheel.py` |

### Deploy thường ngày

```powershell
$env:STI_HOST = "100.68.171.47"
$env:STI_USER = "STI_HCM"
$env:STI_PASS = "<mật khẩu SSH>"

python deploy\deploy_wheel.py
```

Script sẽ: `npm run build` trong `lucky-wheel/` → zip `dist` → upload → xóa/thay nội dung `C:\LuckyWheel\web` → health check nội bộ và public. Không restart service PlayNest.

Tùy chọn:

```powershell
python deploy\deploy_wheel.py --skip-build    # dùng dist hiện có
python deploy\deploy_wheel.py --only-apply    # không build/upload, chỉ apply
python deploy\deploy_wheel.py --setup-site    # cấu hình Caddy + Cloudflared (một lần)
```

Có thể override cấu hình bằng biến môi trường: `WHEEL_DOMAIN`, `WHEEL_PORT`, `WHEEL_REMOTE_WEB`.

### Cấu hình một lần

Cách nhanh (script tự backup `Caddyfile` và `config.yml`, thêm site/ingress, validate, reload/restart):

```powershell
python deploy\deploy_wheel.py --setup-site
```

Hoặc thêm thủ công.

**Caddyfile** (`C:\AirDesk\caddy\Caddyfile`):

```
:5196 {
	log
	encode zstd gzip
	handle {
		root * C:/LuckyWheel/web
		try_files {path} /index.html
		file_server
	}
}
```

Reload:

```powershell
C:\AirDesk\caddy\caddy.exe validate --config C:\AirDesk\caddy\Caddyfile --adapter caddyfile
C:\AirDesk\caddy\caddy.exe reload   --config C:\AirDesk\caddy\Caddyfile --adapter caddyfile
```

**Cloudflared ingress** (`C:\AirDesk\cloudflared\config.yml`), thêm trước fallback `http_status:404`:

```yaml
  - hostname: wheel.dbivn.io.vn
    service: http://127.0.0.1:5196
```

```powershell
Restart-Service AirDeskTunnel
```

**Cloudflare DNS** (dashboard → DNS → Records) — tạo thủ công nếu chưa có:

| Type | Name | Target | Proxy |
|---|---|---|---|
| CNAME | `wheel` | `d4a2c57b-83e2-49bc-80c1-ff4cc4426e41.cfargotunnel.com` | Proxied |

Máy chủ không có `cert.pem` của Cloudflare nên không dùng `cloudflared tunnel route dns`; DNS phải tạo qua dashboard hoặc Cloudflare API token.

### Kiểm tra

```powershell
Invoke-WebRequest http://127.0.0.1:5196/ -UseBasicParsing
Invoke-WebRequest https://wheel.dbivn.io.vn/ -UseBasicParsing

# nếu public lỗi 404: kiểm tra hostname trong ingress + DNS CNAME
Get-Content C:\AirDesk\cloudflared\config.yml
Get-Service AirDeskTunnel
```

> App lưu danh sách vòng quay, các ô và trạng thái âm thanh trong `localStorage` của từng trình duyệt, không lưu trên máy chủ. Deploy lại không làm mất dữ liệu người dùng.
