# Kế hoạch くらしノート: app vạn năng cho người nước ngoài ở Nhật

Trạng thái: **đã duyệt** (2027-01-02). Phần 1 và 2 đã lên trang thật. Phần 5 đã xong trên máy (8 thành phố). Duyệt xong làm lần lượt, mỗi phần xong thì ghi vào `NHAT-KY.md`.

Ý chính: không hiểu thì chụp, muốn tìm thì hỏi. App biết sẵn thành phố, ngôn ngữ, món không ăn được của từng người.

1. **Chụp là hiểu** (chạy được với key miễn phí)
   - Giấy tờ, thư: là gì, có phải trả tiền hay trả lời không, hạn ngày nào, bấm để đặt nhắc.
   - Thực đơn, nhãn hàng: dịch, đánh dấu món có thể chứa thứ không ăn được, luôn nhắc hỏi lại quán.
   - Rác: loại nào, ngày đổ lấy từ lịch rác đã lưu; nhắc kiểm tra quy định của thành phố.
   - Biển báo, máy móc, bảng điều khiển: nghĩa và cách dùng.
   - Ảnh không lưu lại. Kết quả hỏi tiếp được trong Trợ lý.
2. **Sổ tay sống ở Nhật**: rác, tiếng ồn, tàu, thuê nhà, chuyển nhà, 在留カード, bảo hiểm, thuế, ngân hàng, khám bệnh, động đất. Viết ngắn, có link nguồn chính thức và ngày kiểm tra. Việc cần làm theo tình huống (mới sang, chuyển nhà, sinh con).
3. **Hỏi gì cũng tìm**: trợ lý tìm trên web, luôn kèm link nguồn. Cần bật trả phí Gemini.
4. **Quán ăn quanh đây**: theo vị trí, món thích, món tránh; lưu vào sổ quán. Nguồn: HotPepper (cần key và đọc điều khoản) hoặc Google Maps qua Gemini (trả phí).
5. **Thành phố của tôi**: lễ hội, sự kiện, lịch sử, món đặc sản, thủ tục ở 市役所. Làm trước vài thành phố. Dữ liệu mở của thành phố có nhưng nhiều bộ đã cũ (Machida 2019, Itabashi 2021), nên cần tìm web và ghi rõ ngày kiểm tra.
6. **Mở cho mọi người**: thêm tiếng Anh và やさしい日本語, trang giới thiệu, đăng ký, giới hạn lượt AI mỗi người, chính sách riêng tư.

## Đã kiểm tra ngày 2027-01-01

- Key hiện tại đọc ảnh được (khoảng 5 giây). Tìm Google và Google Maps qua Gemini trả lỗi 429.
- Giá (https://aistudio.google.com/docs/pricing, đọc qua kết quả tìm kiếm): tìm Google không có ở gói miễn phí; gói trả phí có 5.000 lượt tìm/tháng miễn phí, sau đó 14 USD/1.000 lượt. Model flash-lite: 0,30 USD/1 triệu token vào, 2,50 USD/1 triệu token ra.
- Chưa xác nhận: điều khoản dùng HotPepper, điều kiện đăng lại nội dung sổ tay của 出入国在留管理庁.
