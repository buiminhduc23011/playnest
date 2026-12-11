# Vòng Quay May Mắn

App vòng quay may mắn cho bé, chạy hoàn toàn phía trình duyệt (static SPA). Tách riêng khỏi PlayNest, không cần backend, không dùng SQLite/API.

- **URL production:** https://wheel.dbivn.io.vn
- **Cổng nội bộ:** `5196` (Caddy → `C:\LuckyWheel\web`)
- **Cài đặt:** lưu trong `localStorage` của **từng trình duyệt**. Không gửi lên máy chủ, deploy lại không làm mất dữ liệu người dùng.

## Chạy local

```powershell
cd lucky-wheel
npm install
npm run dev
```

Mặc định Vite chạy ở `http://localhost:5175`.

```powershell
npm run build     # kiểm tra TypeScript + build production vào dist/
npm run preview   # xem bản build
npm run lint      # oxlint
```

## Tính năng

- 3 vòng quay mặc định: **Phần Thưởng**, **Thử Thách**, **Việc Nhà Vui**.
- Vẽ vòng quay bằng Canvas, tự co giãn theo màn hình và nét mịn trên màn hình Retina.
- Quay bằng nút **Quay ngay** hoặc phím `Space`.
- Chọn kết quả bằng `crypto.getRandomValues` (không lệch modulo), animation dừng đúng ô đã chọn.
- Hiệu ứng kim quay, đèn vành, pháo giấy và âm thanh tổng hợp bằng Web Audio API.
- **Cài đặt vòng quay** ngay trên trình duyệt:
  - thêm / xóa / đổi tên vòng quay;
  - thêm / xóa / sắp xếp các ô;
  - sửa nội dung, emoji và màu từng ô;
  - bật / tắt âm thanh;
  - khôi phục 3 vòng quay mặc định.
- Toàn bộ thay đổi được lưu vào `localStorage` khi bấm **Lưu thay đổi**.
- Hỗ trợ bàn phím, `aria-label`, `prefers-reduced-motion`.

## Dữ liệu trên trình duyệt

| Key | Nội dung |
|---|---|
| `lucky-wheel.state.v1` | danh sách vòng quay, vòng đang chọn, trạng thái âm thanh |

Muốn xóa toàn bộ dữ liệu của app: DevTools → Application → Local Storage → xóa key trên.

## Cấu trúc

```
lucky-wheel/
├─ src/
│  ├─ components/
│  │  ├─ WheelCanvas.tsx      # vẽ vòng quay + nhãn, emoji, vành đèn
│  │  ├─ SettingsModal.tsx    # sửa vòng quay, ô, màu, âm thanh
│  │  └─ ResultModal.tsx      # kết quả sau khi quay
│  ├─ utils/
│  │  ├─ random.ts            # random an toàn, không lệch modulo
│  │  ├─ storage.ts           # đọc/ghi localStorage + kiểm tra dữ liệu
│  │  ├─ audio.ts             # Web Audio (tick, click, fanfare)
│  │  └─ celebrate.ts         # pháo giấy
│  ├─ App.tsx
│  ├─ constants.ts            # 3 vòng quay mặc định, bảng màu
│  ├─ types.ts
│  └─ index.css
├─ public/favicon.svg
├─ index.html
└─ vite.config.ts
```

## Deploy

Xem hướng dẫn tại [`../DEPLOY.md`](../DEPLOY.md), mục **9. App Vòng Quay May Mắn**.

```powershell
$env:STI_PASS = "<mật khẩu SSH>"
python deploy\deploy_wheel.py

# Lần đầu: tạo site Caddy :5196 + ingress Cloudflared
python deploy\deploy_wheel.py --setup-site
```

Có thể override bằng biến môi trường: `WHEEL_DOMAIN`, `WHEEL_PORT`, `WHEEL_REMOTE_WEB`.

> Sau khi `--setup-site`, cần tạo DNS CNAME `wheel` trỏ tới tunnel trên Cloudflare dashboard (xem DEPLOY.md).
