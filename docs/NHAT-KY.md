# Nhật ký dự án くらしノート

Đọc file này trước khi làm tiếp. Mỗi lần làm xong một phần thì cập nhật lại.

## Mục tiêu (đã duyệt 2027-01-01)

App lớn: trợ lý sống ở Nhật, cá nhân hóa theo từng account. Uống thuốc chỉ là một phần nhỏ trong mục Sức khỏe.

- Tên app: **くらしノート**
- Ngôn ngữ: mỗi account chọn Việt hoặc Nhật
- Khu vực: vùng Kantō (Tokyo, Kanagawa, Saitama, Chiba, Ibaraki, Tochigi, Gunma)
- Agent hỏi ban đầu để cá nhân hóa, dùng Gemini

## Nơi làm việc

- Thư mục: `~/Projects/kurashi-note` (clone riêng, KHÔNG để trong `~/Documents` vì iCloud làm chậm và gây lỗi đọc file), nhánh `feat/kurashi-note`, tách từ `main` 59b7b89
- Database local riêng: `kurashi_note`
- Phần thuốc do phiên khác làm ở `~/Documents/クスリ飲み手帳`. Khi cần thì merge `main` vào nhánh này. Không sửa thư mục bên đó.

## Các bước

- [x] **Bước 1 – Khung app:** hồ sơ cá nhân, agent hỏi ban đầu, trang Hôm nay, menu mới, chuyển thuốc vào Sức khỏe
- [ ] **Bước 2 – Ăn uống và Kỹ năng (LÀM TIẾP Ở ĐÂY):** quán ăn (HotPepper, cần đăng ký key và đọc điều khoản), bài học 10 phút/ngày, chuỗi ngày học
- [ ] **Bước 3 – Đi lại và thời tiết:** nhập chuyến hay đi, nhắc giờ ra khỏi nhà
- [ ] **Bước 4 – Khu vực và giờ tàu tự động:** ngày đổ rác, cảnh báo thời tiết, chọn nguồn giờ tàu Kantō
- [ ] **Gộp phần thuốc:** merge bản mới nhất từ `main`, dịch các trang thuốc, nước, ăn sang tiếng Việt

## Đã làm

- 2027-01-01: Lên ý tưởng, duyệt, tạo nhánh và thư mục riêng ở `~/Projects/kurashi-note`.
- 2027-01-01: Xong bước 1.
  - `user_profiles` (bảng mới), logic ở `lib/profile.ts`, có test.
  - `/welcome`: viết tự do, Gemini điền form, người dùng kiểm tra rồi lưu.
  - Menu: Hôm nay `/`, Cuộc sống `/life`, Sức khỏe `/health`, Trợ lý `/ai/chat`, Tôi `/me`.
  - Trợ lý biết hồ sơ, nhớ 12 tin gần nhất, tự lưu điều được dặn qua `update_profile` (`lib/assistant.ts`).
  - Còn cữ thuốc chưa ghi thì thẻ Sức khỏe luôn lên đầu trang Hôm nay, kể cả khi đã tắt.
  - Chữ hai ngôn ngữ nằm ở `lib/i18n/messages.ts`.
  - Đã kiểm tra bằng trình duyệt với AI **giả**; chưa thử với Gemini thật vì `.env` chưa có key.

## Cần bạn làm

- [ ] Điền `GEMINI_API_KEY` vào `.env` để trợ lý hoạt động.
- [ ] Trên Vercel: thêm `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `CRON_SECRET` rồi Redeploy. Thiếu chúng sẽ báo 「プッシュ通知はサーバーで未設定です」. Cách tạo: `docs/DEPLOY.md`.
- [ ] Trước khi đưa nhánh này lên production: chạy `npm run db:push` trên Neon (có bảng mới `user_profiles`).
- [ ] Đăng ký key HotPepper cho bước 2.

## Ghi chú

- Các trang con thuốc, nước, ăn, cài đặt vẫn là tiếng Nhật; dịch khi gộp phần thuốc.
- Thẻ Đi lại, Ăn uống, Khu vực hiện mở Google Maps hoặc Google tìm kiếm, chưa có dữ liệu riêng.
- Chạy thử: `npm run dev`. Kiểm tra: `npm test`, `npx tsc --noEmit`, `npm run build`.
