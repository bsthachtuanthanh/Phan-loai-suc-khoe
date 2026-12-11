# Phân loại sức khoẻ – Khoa Khám Bệnh, BV đa khoa Tân Bình

Website tĩnh (không cần máy chủ): tra cứu ICD-10, phân loại sức khoẻ I–V theo QĐ 1613/BYT-QĐ, chấm thể lực, lập phiếu khám.

## Cấu trúc thư mục và việc cần làm khi thay đổi

| File | Nội dung | Khi nào sửa |
|---|---|---|
| `index.html` | Khung trang (chữ, nút, tab) | Đổi chữ trên trang |
| `config.js` | Tên bác sĩ, đơn vị, phiên bản, ngày dữ liệu, email báo lỗi | Đổi tên, cập nhật phiên bản |
| `data/icd10.js` | 15.843 mã ICD-10 (TT 06/2026/TT-BYT) | Khi Bộ Y tế đổi bảng mã |
| `data/qd1613.js` | Phân loại I–V theo QĐ 1613 | Khi sửa số liệu phân loại |
| `data/synonyms.js` | Từ đồng nghĩa (tiểu đường, THA…) | Khi muốn gõ từ nào đó ra đúng bệnh |
| `assets/css/style.css` | Màu sắc, bố cục | Đổi giao diện |
| `assets/js/*.js` | Mã chạy: tìm kiếm, phiếu khám, thể lực | Khi thêm chức năng |
| `assets/img/*` | Logo, biểu tượng | Khi đổi logo |
| `manifest.webmanifest`, `sw.js` | Cài lên điện thoại, chạy khi mất mạng | Thường không cần sửa |

Mỗi lần cập nhật chỉ cần tải lên **đúng file đã sửa**, các file còn lại giữ nguyên.

## Đưa lên GitHub Pages (lần đầu, không cần dùng dòng lệnh)

1. Đăng nhập github.com, bấm dấu **+** góc phải trên, chọn **New repository**.
2. Đặt tên, ví dụ `phan-loai-suc-khoe`. Chọn **Public**. Bấm **Create repository**.
3. Ở trang repository trống, bấm liên kết **uploading an existing file**.
4. Mở thư mục `phan-loai-suc-khoe` trên máy, chọn **toàn bộ nội dung bên trong** (index.html, config.js, sw.js, manifest.webmanifest, thư mục assets, thư mục data) rồi kéo thả vào trang GitHub. Kéo thả thư mục sẽ giữ nguyên cấu trúc.
   Lưu ý: file `data/icd10.js` nặng khoảng 2 MB, vẫn nằm trong giới hạn tải lên của GitHub (25 MB mỗi file khi tải qua trình duyệt).
5. Chờ danh sách file tải xong, kéo xuống bấm **Commit changes**.
6. Vào **Settings** → **Pages**. Ở mục **Branch** chọn `main` và thư mục `/ (root)`, bấm **Save**.
7. Sau 1–2 phút, trang hiện đường link dạng `https://tenban.github.io/phan-loai-suc-khoe/`.

## Cập nhật sau này (chỉ tải phần đã thay đổi)

1. Vào repository, bấm vào thư mục chứa file cần sửa (ví dụ `data`).
2. Bấm **Add file** → **Upload files**, kéo file mới vào. Tên file và thư mục phải trùng file cũ, GitHub sẽ ghi đè.
3. Bấm **Commit changes**. Đợi 1–2 phút rồi tải lại trang (Ctrl+F5).
4. Nên đổi `version` và `dataDate` trong `config.js` để biết bản nào đang chạy.

Sửa nhỏ: bấm vào file → biểu tượng bút chì → sửa trực tiếp → **Commit changes**.

## Dùng trên điện thoại và khi mất mạng

Mở trang bằng Chrome hoặc Safari, chọn **Thêm vào màn hình chính**. Trang tự lưu bản gần nhất, mất mạng vẫn mở được. Khi có mạng, trang luôn tải bản mới nhất.

## Chạy thử trên máy

Mở thẳng `index.html` bằng trình duyệt là dùng được (chế độ ngoại tuyến chỉ hoạt động khi trang được đưa lên mạng).

## Nguồn dữ liệu

- Phân loại sức khoẻ: Quyết định 1613/BYT-QĐ ngày 15/08/1997.
- Mã ICD-10: Thông tư 06/2026/TT-BYT.
- Mã ICD gắn với từng nhóm phân loại của QĐ 1613 (trong `data/qd1613.js`, trường `icd`) là mã gợi ý, văn bản gốc không có.
