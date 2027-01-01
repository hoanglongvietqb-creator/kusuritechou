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
- [x] **Bước 4a – Khu vực:** lịch đổ rác có nhắc, cảnh báo thời tiết
- [ ] **Bước 4b – Giờ tàu tự động (LÀM TIẾP Ở ĐÂY):** chọn nguồn giờ tàu Kantō, cần đăng ký key
- [x] **Gộp phần thuốc và dịch:** đã gộp `main` bbcc0a4 và bản dịch `feat/i18n-pages` 5473b09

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

- 2027-01-01: Gộp bản dịch các trang thuốc, nước, ăn, bệnh viện, khẩn cấp, cài đặt (phiên kia làm).
  - Các trang này giữ chữ Nhật trong code: client `useTr()`, server `getTr(userId)`, bản dịch ở `lib/i18n/vi.ts`. Trang mới trong `components/life`, `components/profile` dùng `messages.ts`.
  - `lib/i18n/translate.test.ts` báo lỗi khi có chữ Nhật chưa dịch.
  - Đã mở 20 trang ở cả hai ngôn ngữ, và `/emergency` khi mất mạng.

- 2027-01-01: Xong bước 4a (phiên kia làm, nhánh `feat/area`).
  - `/life/area`: lịch đổ rác tự nhập (bảng mới `garbage_days`), hằng tuần hoặc "thứ X lần 1, 3 trong tháng". Nhắc sau 20:00 tối hôm trước, từ cron đang có, gộp thành một thông báo mỗi người. Đã thử với thiết bị nhận giả, chưa thử trên điện thoại thật.
  - Cảnh báo thời tiết: `https://www.jma.go.jp/bosai/warning/data/r8/map.json`, file mà trang chính thức của 気象庁 đang dùng (file cũ `data/warning/130000.json` đã ngừng cập nhật). Đây không phải API được cam kết ổn định: khi dữ liệu lạ hoặc cũ hơn 24 giờ, app ghi "chưa kiểm tra được" kèm link chính thức, không ghi "không có cảnh báo". Mã cảnh báo ở `lib/warning-labels.ts`.
  - Từ mức 警報 trở lên thì hiện thanh đỏ ở đầu trang Hôm nay. Chưa gửi thông báo đẩy cho cảnh báo. Không gồm thông tin ngập từng con sông.
  - Tên thành phố được so với danh sách chính thức (`lib/kanto-cities.json`, nhận chữ Nhật, romaji, "Quận Shinjuku"). Không chắc thì hiện theo vùng.
  - Email (nhắc thuốc, sắp hết thuốc, đặt lại mật khẩu) theo ngôn ngữ của tài khoản.
  - Trợ lý đọc được lịch đổ rác.
  - Đã diễn tập nâng cấp: tạo database theo `main`, chạy SQL cuối file hai lần, không lỗi, không mất dữ liệu.

- 2027-01-01: Đã gộp `feat/area` (20eb6c8) vào `feat/kurashi-note`. Mở lại trang tàu, khu vực, Hôm nay bằng trình duyệt đều ổn; cảnh báo khớp dữ liệu gốc của 気象庁 ở cả 7 tỉnh. Bảng `garbage_days` đã tạo ở database `kurashi_note`.

- 2027-01-01: Đã đưa くらしノート lên `main` (f856013, phiên kia push theo yêu cầu người dùng). **Push lên `main` là lên trang thật ngay**, chỉ push khi người dùng yêu cầu.
  - Bảng mới tự tạo khi deploy: `scripts/tables.sql`, chạy bởi `scripts/create-tables.ts` (`npm run db:tables`, trong `vercel.json`). Thêm bảng thì thêm `CREATE TABLE IF NOT EXISTS` vào `tables.sql` và tên bảng vào `NEWER_TABLES` ở `app/api/health/route.ts`. `tables.sql` chỉ được thêm, không sửa hay xóa.
  - `/api/health` trả `database`, `missing` (bảng thiếu), `push`, `cron`.

- 2027-01-02: Xong phần 1 của kế hoạch, **Chụp là hiểu** (`/snap`). Đã lên trang thật (ba801fe). Trang thật đang đặt `GEMINI_MODEL=gemini-2.5-flash`, đã thử với model này, chạy được.
  - Ảnh thu nhỏ trên máy (`lib/shrink-photo.ts`, bỏ luôn vị trí chụp), gửi Gemini, không lưu. Quy tắc AI: `lib/snap-ai.ts` (bản vi và ja).
  - Code kiểm tra lại AI ở `lib/snap.ts`: ngày hạn phải khớp ngày in trên giấy, không khớp thì người dùng tự điền; món kiêng dò thêm theo tên món; giấy nghi lừa đảo không hiện số tiền và hạn, chỉ tới 188 và #9110.
  - Việc có hạn: bảng `reminders` (đã thêm vào `scripts/tables.sql`), hiện ở Hôm nay, nhắc 9 giờ sáng trước 3 ngày, 1 ngày và đúng ngày (`lib/reminder-push.ts`, chạy chung cron).
  - Giới hạn 30 lượt đọc/giờ mỗi người. Khuôn JSON của Gemini không nhận `maxItems` (lỗi "too many states").
  - Đã thử bằng ảnh mẫu tự tạo; **chưa thử ảnh chụp thật** bằng điện thoại.

- 2027-01-02: Xong phần 2, **Sổ tay sống ở Nhật** (`/life/guide`, phiên kia làm, bfc8444), đã lên trang thật.
  - 18 bài, 6 danh sách việc theo tình huống. Nội dung ở `lib/guide/`, mỗi bài có link nguồn; ngày kiểm tra là `CHECKED_ON`.
  - Đừng đổi id việc cần làm: id được lưu trong bảng `guide_checks`.
  - **Cần xem lại:** bài `address` ghi nộp đơn qua Mynaportal đang tạm ngừng (ngày 1/1/2027); sửa khi dịch vụ mở lại.
  - moj.go.jp chặn đọc tự động, nên phần xuất nhập cảnh lấy từ luật trên e-Gov và trang của Tokyo, các đại học. Đã tra lại lệ phí visa mới và mức phạt bán tài khoản, đều khớp.
- 2027-01-02: **Trợ lý đọc sổ tay**, trên máy, **chưa push**. AI thấy danh sách tên bài và tự mở bài bằng `read_guide` (`lib/guide/assistant.ts`); app gắn link bài dưới câu trả lời (`lib/guide/links.ts`), AI không tự viết link.
  - Câu hỏi có đọc sổ tay tốn 2 yêu cầu Gemini.
  - `npm test` trước đây bỏ sót `lib/guide/*.test.ts`; giờ chạy mọi `lib/*/*.test.ts` (82 bài).
  - Còn tồn tại: gửi nguyên câu tiếng Nhật để sửa thì 2/8 lần AI vẫn giải thích bằng tiếng Nhật.
- 2027-01-02: Xong phần 5, **Thành phố của tôi** (`/life/city`, phiên kia làm, dcc1c87), đã gộp, **chưa push**.
  - 8 nơi: Shinjuku, Edogawa, Yokohama, Kawaguchi, Chiba, Tsukuba, Utsunomiya, Isesaki. Dữ liệu ở `lib/city/cities/`, ngày kiểm tra `CITY_CHECKED_ON`. Nơi chưa có trang thì hiện link tìm nơi tư vấn.
  - Mọi số điện thoại đã đối chiếu tự động với trang chính thức, mọi link đều mở được.
  - Trợ lý đọc được trang của thành phố trong hồ sơ (bài `city` trong `read_guide`).
  - Chưa chắc: Isesaki không công bố ngày có người nói tiếng Việt, và cách bỏ đồ lớn.
  - Cần cập nhật ngày lễ hội khi các nơi công bố lịch 2027.

## Dừng ở đây

Bước 1, 2, 3, 4a và phần dịch đã xong, đã lên `main`. Kế hoạch tiếp theo ở `docs/KE-HOACH.md`, đã duyệt; phần 1, 2 đã xong. Phần 3 cần bật trả phí Gemini.

Mở lại để xem: `cd ~/Projects/kurashi-note && npm run build && AUTH_URL=http://localhost:3100 npx next start -p 3100`, rồi vào http://localhost:3100.

Việc tiếp theo:

1. Bước 4b: giờ tàu tự động.
2. Còn tiếng Nhật: chuyên khoa hiếm của bệnh viện, hai thông báo lỗi trong `public/sw.js`.
3. Trang web thật: `DATABASE_URL` đã sửa ngày 2027-01-01, đăng nhập chạy lại. Kiểm tra nhanh: `/api/health` phải trả `{"database":"ok"}`.

## Cần bạn làm

- [x] Key Gemini đã điền vào `.env` trên máy. Model: `gemini-3.5-flash-lite` (1–4 giây). Ngày 2027-01-01 các bản `3.8-flash`, `3.7-flash`, `3.5-flash` mất 27–45 giây hoặc treo.
- [ ] Trên Vercel: cập nhật `GEMINI_API_KEY` và `GEMINI_MODEL=gemini-3.5-flash-lite`. `gemini-2.0-flash` đã bị tắt từ 01/06/2026.
- [x] Thử trợ lý với Gemini thật (2027-01-01):
  - Bỏ trắc nghiệm vì model hay ra câu không có hoặc có hai đáp án đúng. Giờ dạy từng mẫu câu rồi sửa câu người dùng tự đặt.
  - Tài khoản tiếng Việt dùng bộ quy tắc AI viết bằng tiếng Việt (`promptVi` trong `lib/assistant.ts`). Đổi quy tắc thì sửa cả `promptVi` và `promptJa`.
  - Gemini quá tải (503) thì tự thử lại 2 lần; vẫn lỗi hoặc hết lượt (429) thì báo "Trợ lý đang bận. Hãy đợi khoảng 1 phút".
  - Giới hạn gói miễn phí: 15 yêu cầu/phút cho cả app; tin nhắn có ghi nhớ tốn 2 yêu cầu.
  - Còn tồn tại: khi người dùng gửi nguyên một câu tiếng Nhật để sửa, lời giải thích đôi khi vẫn là tiếng Nhật (lần thử cuối: 1/5 cả câu trả lời, 1/5 một phần).
  - Gói miễn phí của Gemini cho Google dùng nội dung gửi lên để cải thiện sản phẩm; trợ lý có gửi kèm thông tin thuốc và sức khỏe.
- [x] Trên Vercel: `VAPID_*` và `CRON_SECRET` đã đặt (theo phiên kia).
- [x] Các bảng mới trên Neon: tự tạo khi deploy, không cần chạy SQL bằng tay.
- [ ] Đăng ký key HotPepper cho bước 2.

## Ghi chú

- Thẻ Đi lại, Ăn uống, Khu vực hiện mở Google Maps hoặc Google tìm kiếm, chưa có dữ liệu riêng.
- Chạy thử: `npm run dev`. Kiểm tra: `npm test`, `npx tsc --noEmit`, `npm run build`.
- Tài khoản thử trên máy (database `kurashi_note`): `demo@example.com` / `kurashi-demo`.

## SQL cho Neon

Đã chuyển vào `scripts/tables.sql`, tự chạy khi deploy.
