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
- Phần thuốc do phiên khác làm ở `~/Projects/kusuritechou`. Khi cần thì merge `main` vào nhánh này. Không sửa thư mục bên đó.

## Các bước

- [x] **Bước 1 – Khung app:** hồ sơ cá nhân, agent hỏi ban đầu, trang Hôm nay, menu mới, chuyển thuốc vào Sức khỏe
- [x] **Bước 2 – Ăn uống và Kỹ năng:** sổ quán ăn, luyện 10 phút/ngày, chuỗi ngày học
- [ ] **Bước 2b – Tìm quán bằng HotPepper:** chờ key, cần đọc điều khoản
- [x] **Bước 3 – Đi lại và thời tiết:** nhập chuyến hay đi, nhắc giờ ra khỏi nhà, thời tiết
- [ ] **Bước 4 – Khu vực và giờ tàu tự động (LÀM TIẾP Ở ĐÂY):** ngày đổ rác, cảnh báo thời tiết, chọn nguồn giờ tàu Kantō
- [ ] **Gộp phần thuốc:** đã merge `main` a097ebf. Phiên "Kế hoạch tính năng app クスリ飲み手帳" dịch các trang thuốc, nước, ăn, bệnh viện, khẩn cấp, cài đặt rồi gửi patch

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
- 2027-01-01: Xong bước 2.
  - `/life/dining`: sổ quán ăn (bảng `saved_places`), chấm sao, mở bản đồ. `/life/skills`: đánh dấu đã luyện, chuỗi ngày (bảng `skill_practices`).
  - Trợ lý đọc được sổ quán ăn và tiến độ học để gợi ý.

- 2027-01-01: Xong bước 3.
  - `/life/transit`: chuyến tàu hay đi (bảng `saved_trips`), tính giờ ra khỏi nhà. Giờ tàu do người dùng tự nhập.
  - Thông báo trước 10 phút, gửi từ cron nhắc thuốc đang có (`/api/cron/med-reminders`), mỗi chuyến một lần mỗi ngày, tôn trọng giờ yên lặng. Đã thử với thiết bị nhận giả, chưa thử trên điện thoại thật.
  - Thời tiết từ Open-Meteo theo tỉnh (`lib/weather.ts`), nhắc mang ô khi khả năng mưa từ 50%. Gói miễn phí chỉ cho dùng **phi thương mại**; nếu kinh doanh app thì phải đổi.
  - Lưu ý bước 4: `jma.go.jp/bosai/warning/data/warning/130000.json` trả dữ liệu cũ (05/2026), không dùng được cho cảnh báo.

## Dừng ở đây

Bước 1, 2, 3 đã xong, đã commit, chưa push.

Mở lại để xem: `cd ~/Projects/kurashi-note && npm run build && AUTH_URL=http://localhost:3100 npx next start -p 3100`, rồi vào http://localhost:3100.

Việc tiếp theo:

1. Bước 4: khu vực và giờ tàu tự động.
2. Dịch các trang còn tiếng Nhật. Đã thống nhất giao cho phiên "Kế hoạch tính năng app クスリ飲み手帳", **chưa bắt đầu**, chờ người dùng giao việc:
   - Cần dịch: thuốc và lịch sử, nước, ăn, dinh dưỡng, bệnh viện, `/emergency` (phải giữ chạy được khi mất mạng và chưa đăng nhập), cài đặt, `PushSetup`, nhãn trong `BlisterSheet`, đổi/quên/đặt lại mật khẩu, `ai-report`, `ReportTabs`, nhãn giờ ăn trong API dashboard.
   - Đã có hai ngôn ngữ, không sửa: `health`, `login`, `components/life`, `components/profile`, `ChatThread`, `BottomNav`, `AccountGuard`.
   - Chữ mới để ở file riêng trong `lib/i18n/`, bàn giao bằng tên nhánh.
3. Trang web thật: phiên kia báo không kết nối được database, nghi do `DATABASE_URL` trên Vercel (chưa xác nhận). Các bước xử lý ở `docs/TIEN-DO.md` trên `main`.

## Cần bạn làm

- [ ] Điền `GEMINI_API_KEY` vào `.env` để trợ lý hoạt động.
- [ ] Trên Vercel: thêm `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `CRON_SECRET` rồi Redeploy. Thiếu chúng sẽ báo 「プッシュ通知はサーバーで未設定です」. Cách tạo: `docs/DEPLOY.md`.
- [ ] Trước khi đưa nhánh này lên production: tạo các bảng mới trên Neon bằng SQL (xem cuối file này). `.env` trên máy trỏ vào database local nên `db:push` không tới Neon.
- [ ] Đăng ký key HotPepper cho bước 2.

## Ghi chú

- Các trang con thuốc, nước, ăn, cài đặt vẫn là tiếng Nhật; dịch khi gộp phần thuốc.
- Thẻ Đi lại, Ăn uống, Khu vực hiện mở Google Maps hoặc Google tìm kiếm, chưa có dữ liệu riêng.
- Chạy thử: `npm run dev`. Kiểm tra: `npm test`, `npx tsc --noEmit`, `npm run build`.
- Tài khoản thử trên máy (database `kurashi_note`): `demo@example.com` / `kurashi-demo`.

## SQL cho Neon

Dán vào Neon SQL Editor **trước khi** merge nhánh này vào `main`. Chạy lại nhiều lần không sao.

```sql
CREATE TABLE IF NOT EXISTS user_profiles (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  locale text NOT NULL DEFAULT 'ja',
  prefecture text,
  city text,
  home_station text,
  work_station text,
  leave_home_at text,
  likes jsonb NOT NULL DEFAULT '[]',
  avoids jsonb NOT NULL DEFAULT '[]',
  skills jsonb NOT NULL DEFAULT '[]',
  modules jsonb NOT NULL DEFAULT '[]',
  notes jsonb NOT NULL DEFAULT '[]',
  onboarded_at timestamp,
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS skill_practices (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  skill text NOT NULL,
  day date NOT NULL,
  PRIMARY KEY (user_id, skill, day)
);

CREATE TABLE IF NOT EXISTS saved_trips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  from_station text NOT NULL,
  to_station text NOT NULL,
  train_at text NOT NULL,
  walk_minutes integer NOT NULL,
  weekdays jsonb NOT NULL,
  remind boolean NOT NULL DEFAULT true,
  reminded_for date,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS saved_places (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  area text,
  note text,
  rating integer,
  created_at timestamp NOT NULL DEFAULT now()
);
```
