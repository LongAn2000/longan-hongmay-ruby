# Thiệp cưới Long An & Hồng Mây (bản đỏ rượu vang)

Thiệp in hai màu (đỏ `#56222d`, trắng vỏ hàu `#e3dbd0`), khung ren oval và tranh nét.

## Chạy
- Bấm đúp `start.cmd`, hoặc `npm install` rồi `npm run dev` (http://localhost:5181).
- `?intro=0` bỏ màn mở đầu (rèm ren); `?name=Anh%20Nam` ghi tên khách lên thiệp và điền sẵn khi xác nhận.
- Kiểm tra: `npm run test:ui` (cần Google Chrome).

## Chỉnh nội dung
- `src/config.js`: tên, ngày giờ, địa chỉ, bản đồ, ảnh, album, nhạc, tài khoản mừng cưới.
- Lời kể "Chuyện hai đứa" và các tiêu đề: `src/main.js`.
- Màu và bố cục: `src/page.css` (các phần), `src/base.css` (màu, nút, hộp thoại), `src/intro.css`. Tranh: `public/art/`.
- `rsvpEndpoint` đang để trống: xác nhận và lời chúc chỉ lưu trên máy khách (bản dùng thử).
  Muốn nhận thật thì điền URL Apps Script (đuôi `/exec`).
- `public/share.jpg` là ảnh xem trước khi gửi link; đổi tên hoặc ngày thì làm lại ảnh này.

## Deploy
`npm run build` tạo thư mục `dist/` cho địa chỉ `/longan-hongmay-ruby/`.
Đẩy lên nhánh `main` của kho `longan2000/longan-hongmay-ruby` (bật GitHub Pages, nguồn GitHub Actions),
workflow `.github/workflows/deploy.yml` tự đăng. Đổi tên kho thì sửa `vite.config.js` và các link trong `index.html`.
