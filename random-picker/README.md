# Bốc thăm may mắn

Ứng dụng bốc thăm ngẫu nhiên dạng lật thẻ, chạy hoàn toàn client-side. Thiết kế tối giản, tương phản cao, tối ưu cho trình chiếu lớp học, minigame và sự kiện.

App này **tách riêng** khỏi PlayNest và được deploy tại **https://random.dbivn.io.vn**.

## Chạy local

```powershell
cd random-picker
npm install
npm run dev
```

Mặc định Vite chạy ở `http://localhost:5174`.

```powershell
npm run build     # kiểm tra TypeScript + build production vào dist/
npm run preview   # xem bản build
npm run lint      # oxlint
```

## Tính năng

- Lật 1–5 thẻ cùng lúc, hiệu ứng 3D `rotateY(180deg)` với stagger 150ms.
- Hiệu ứng hồi hộp khi quay: aura, shimmer, thẻ bay nhẹ, confetti khi hoàn tất.
- Âm thanh tổng hợp bằng Web Audio (tick/thump tăng dần + hợp âm chiến thắng), có nút tắt và ghi nhớ trạng thái.
- Mobile: thẻ tự thu gọn, thanh điều khiển cố định ở đáy để không phải cuộn.
- Fisher-Yates Shuffle + `crypto.getRandomValues`, không lệch modulo.
- Danh sách 50 tên tiếng Việt mẫu ở lần mở đầu tiên.
- Sửa danh sách: dán từ Excel/Sheets/Zalo, tách theo xuống dòng, dấu phẩy, chấm phẩy, tab.
- Live-preview tổng số tên, cảnh báo trùng, lọc trùng giữ nguyên chữ hoa/thường lần đầu.
- Nhập file `.txt` / `.csv`, kéo thả trực tiếp vào textarea.
- Presets lưu trong `localStorage`.
- Giữ nguyên người đã chọn khi sửa danh sách giữa chừng; tùy chọn reset sau khi lưu.
- Lịch sử theo từng lượt trong Drawer, copy toàn bộ và xuất CSV (UTF-8 BOM cho Excel).
- Tự xử lý thiếu người, hết danh sách và khóa thao tác trong lúc animation chạy.
- Tự động lưu danh sách, kết quả lượt hiện tại, lịch sử, preset vào `localStorage`.

## Cấu trúc

```
random-picker/
├─ src/
│  ├─ components/
│  │  ├─ TopBar.tsx
│  │  ├─ CardStage.tsx
│  │  ├─ FlipCard.tsx
│  │  ├─ BottomControls.tsx
│  │  ├─ EditListModal.tsx
│  │  └─ HistoryDrawer.tsx
│  ├─ utils/
│  │  ├─ parser.ts       # tách tên, chuẩn hóa, phát hiện & lọc trùng
│  │  ├─ random.ts       # Fisher-Yates + Web Crypto
│  │  ├─ storage.ts      # load/save localStorage
│  │  ├─ export.ts       # copy, CSV, download
│  │  ├─ audio.ts        # Web Audio tổng hợp tiếng lật thẻ
│  │  ├─ celebrate.ts    # confetti
│  │  └─ id.ts
│  ├─ App.tsx
│  ├─ constants.ts
│  ├─ types.ts
│  └─ index.css
├─ public/favicon.svg
├─ index.html
└─ vite.config.ts
```

## Dữ liệu trên trình duyệt

| Key | Nội dung |
|---|---|
| `random-picker.state.v1` | danh sách hiện tại, người đã chọn, lịch sử, lượt đang hiển thị, số thẻ, toggle |
| `random-picker.presets.v1` | các bộ danh sách đã lưu |

Đặt lại lượt chỉ xóa trạng thái chọn/lịch sử. Muốn xóa toàn bộ dữ liệu của app, xóa 2 key trên trong DevTools → Application → Local Storage.

## Deploy

Xem hướng dẫn tại [`../DEPLOY.md`](../DEPLOY.md), mục **8. App Bốc thăm thẻ**.

```powershell
$env:STI_PASS = "<mật khẩu SSH>"
python deploy\deploy_picker.py

# Lần đầu: tạo site Caddy :5193 + ingress Cloudflared
python deploy\deploy_picker.py --setup-site
```

Máy chủ đích: `C:\RandomPicker\web`, cổng nội bộ `5193`, tên miền `random.dbivn.io.vn`.
