# Tiến độ クスリ飲み手帳

Cập nhật: 2027-01-01. Đọc file này trước khi làm tiếp.

## Nơi làm việc

- Thư mục: `~/Projects/kusuritechou`, nhánh `main`. Bản cũ trong `~/Documents` bị iCloud đẩy file lên mây nên git ở đó hay lỗi; không làm việc ở đó nữa.
- App tổng くらしノート do phiên khác làm ở `~/Projects/kurashi-note` (nhật ký riêng: `docs/NHAT-KY.md` bên đó).
- Web: https://kusuritechou.vercel.app (Vercel tự deploy khi push `main`).

## Đã xong, đã lên `main`

- Nhắc thuốc theo từng cữ, thông báo trên điện thoại, lịch uống linh hoạt, nhắc lại sau, bỏ qua cữ.
- Đếm thuốc còn lại, lịch sử theo tháng, bản tóm tắt để in.
- Tài khoản do quản trị viên cấp: 設定 → ユーザー管理 (cần `ADMIN_EMAILS` trên Vercel). Đăng ký công khai đã đóng.
- Giao diện mới, trang chủ vẽ cữ thuốc như vỉ thuốc.
- 近くの病院: dữ liệu mở của Bộ Y tế Nhật, có số điện thoại cho khoảng 79% cơ sở ở 10 tỉnh Kantō, Kōshin'etsu.
- 緊急の電話番号: mở không cần đăng nhập và khi mất mạng.

## Đang lỗi, làm đầu tiên

- [ ] Web không kết nối được database (đăng nhập báo `Configuration`, mọi API đọc database trả 500). Nghi `DATABASE_URL` trên Vercel sai; chưa xác nhận. Cách sửa: copy chuỗi từ Neon → Connect, dán vào Vercel (Production), Redeploy. Nếu vẫn lỗi, xem Vercel → Logs.
- [ ] Sau khi kết nối lại: đăng nhập thử, mở ホーム và 服薬. Nếu báo 読み込めませんでした thì kiểm tra Neon đủ 22 bảng (`users` 11 cột, `medications` 16, `med_logs` 7, `dose_snoozes` 5).

## Việc trên Vercel

- [ ] `ADMIN_EMAILS`: email quản trị, viết y hệt lúc đăng ký.
- [ ] `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `CRON_SECRET` để nhắc thuốc chạy (cách tạo: `docs/DEPLOY.md`).

## Làm tiếp

- [ ] Phụ app tổng: bản Việt/Nhật cho các trang thuốc, nước, ăn uống, bệnh viện, số khẩn cấp, cài đặt. Đã đề nghị chia việc, chờ phiên kia trả lời. Chưa viết code.
- [ ] Thử trên iPhone thật: thông báo, vị trí, gọi điện.
- [ ] Số điện thoại bệnh viện ngoài 10 tỉnh trên (cơ quan vùng khác, nhiều nơi chỉ có PDF).
- [ ] Số khẩn cấp của Đại sứ quán Việt Nam và JNTO: chưa xác nhận được trên trang chính thức nên chưa đưa vào.
- [ ] Cập nhật các gói có cảnh báo bảo mật (`npm audit`); xin đồng ý trước khi gửi dữ liệu sức khỏe cho AI.

## Lưu ý

- `npm run db:push` chạy trơn sẽ vào database trên máy, không phải Neon. Khi đổi cấu trúc: cập nhật Neon trước, rồi mới đưa code lên `main`.
