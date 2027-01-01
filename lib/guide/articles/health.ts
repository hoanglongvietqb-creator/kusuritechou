import type { Article } from "@/lib/guide/types";

export const health: Article[] = [
  {
    id: "health-insurance",
    topic: "health",
    title: { vi: "Bảo hiểm y tế", ja: "健康保険" },
    lead: {
      vi: "Ai cũng phải có. Thẻ bảo hiểm cũ không còn dùng được.",
      ja: "全員が入ります。昔の健康保険証はもう使えません。",
    },
    sections: [
      {
        title: { vi: "Loại nào", ja: "どの保険に入るか" },
        points: [
          {
            vi: "Nhân viên công ty tham gia bảo hiểm của công ty. Làm thêm cũng được vào nếu giờ và ngày làm từ 3/4 của nhân viên toàn thời gian.",
            ja: "会社員は会社の健康保険に入ります。パートでも、働く時間と日数が正社員の4分の3以上なら入ります。",
          },
          {
            vi: "Chưa tới 3/4 vẫn được vào nếu làm từ 20 giờ mỗi tuần, công ty có từ 51 người, và không phải học sinh, sinh viên.",
            ja: "4分の3未満でも、週20時間以上、従業員51人以上の会社で、学生でなければ入ります。",
          },
          {
            vi: "Người không có bảo hiểm công ty và ở Nhật trên 3 tháng: tham gia bảo hiểm y tế quốc dân (国民健康保険) ở tòa thị chính.",
            ja: "会社の保険に入らず、3か月を超えて日本に住む人は、市区町村で国民健康保険に入ります。",
          },
          {
            vi: "Làm thủ tục trong 14 ngày sau khi đến Nhật, chuyển đến hoặc mất bảo hiểm công ty. Làm trễ vẫn phải đóng bù từ đầu.",
            ja: "来日、転入、会社の保険をやめた日から14日以内に手続きします。遅れても、さかのぼって保険料を払います。",
          },
        ],
      },
      {
        title: { vi: "Khi đi khám", ja: "病院で" },
        points: [
          {
            vi: "Đưa thẻ My Number đã đăng ký làm thẻ bảo hiểm (マイナ保険証) hoặc giấy xác nhận tư cách (資格確認書). Ai chưa đăng ký thẻ My Number thì được gửi 資格確認書.",
            ja: "マイナ保険証か資格確認書を見せます。マイナ保険証がない人には資格確認書が届きます。",
          },
          {
            vi: "Người dưới 70 tuổi trả 30% chi phí. Trẻ chưa vào tiểu học trả 20%, nhiều thành phố còn hỗ trợ thêm cho trẻ em.",
            ja: "70歳未満の人が自分で払うのは3割です。小学校に入る前の子どもは2割で、市区町村の助成がある場合もあります。",
          },
          {
            vi: "Viện phí một tháng quá cao thì có mức trần theo thu nhập (高額療養費), phần vượt được trả lại. Dùng マイナ保険証 thì không cần xin trước.",
            ja: "1か月の医療費が高くなったときは、収入に応じた上限があり、超えた分が戻ります（高額療養費）。マイナ保険証なら事前の手続きはいりません。",
          },
        ],
      },
    ],
    sources: [
      {
        name: { vi: "Cơ quan Lương hưu: ai vào bảo hiểm công ty", ja: "日本年金機構: 社会保険に入る人" },
        url: "https://www.nenkin.go.jp/service/kounen/tekiyo/jigyosho/20150518.html",
      },
      {
        name: { vi: "Cơ quan Lương hưu: thay đổi tháng 10/2026", ja: "日本年金機構: 2026年10月の変更" },
        url: "https://www.nenkin.go.jp/oshirase/taisetu/jigyosho/2026/202610/100104.html",
      },
      {
        name: { vi: "Thành phố Saitama: bảo hiểm y tế quốc dân", ja: "さいたま市: 国民健康保険" },
        url: "https://www.city.saitama.lg.jp/001/153/002/002/p064501.html",
      },
      {
        name: { vi: "Bộ Y tế: thẻ bảo hiểm My Number", ja: "厚生労働省: マイナ保険証" },
        url: "https://www.mhlw.go.jp/stf/web_magazine/closeup/50.html",
      },
      {
        name: { vi: "Bộ Y tế: 資格確認書", ja: "厚生労働省: 資格確認書" },
        url: "https://www.mhlw.go.jp/stf/newpage_45470.html",
      },
      {
        name: { vi: "Bộ Y tế: mức trần viện phí từ 8/2026", ja: "厚生労働省: 高額療養費（2026年8月から）" },
        url: "https://www.mhlw.go.jp/content/001725284.pdf",
      },
    ],
  },
  {
    id: "doctor",
    topic: "health",
    title: { vi: "Đi khám bệnh", ja: "病院にかかる" },
    lead: {
      vi: "Khám ở phòng khám gần nhà trước. Đến thẳng bệnh viện lớn phải trả thêm.",
      ja: "まず近くのクリニックへ。紹介状なしで大病院に行くと追加料金がかかります。",
    },
    sections: [
      {
        title: { vi: "Chọn nơi khám", ja: "どこへ行くか" },
        points: [
          {
            vi: "Cảm, đau bụng, đau lưng...: đến phòng khám (クリニック, 医院) gần nhà. Nếu cần, bác sĩ viết giấy giới thiệu (紹介状) lên bệnh viện lớn.",
            ja: "かぜや腹痛などは、近くのクリニックや医院へ行きます。必要なら、医師が大きな病院への紹介状を書きます。",
          },
          {
            vi: "Đến một số bệnh viện lớn mà không có giấy giới thiệu: trả thêm từ 7.000 yên cho lần khám đầu, ngoài tiền khám. Cấp cứu thật sự thì không bị thu.",
            ja: "紹介状なしで一部の大きな病院に行くと、初診で7,000円以上を別に払います。緊急の患者からは取らない決まりです。",
          },
          {
            vi: "Cấp cứu thì gọi 119. Phân vân có nên gọi xe cấp cứu không thì gọi #7119 (có nơi chưa có). Xem màn hình Số khẩn cấp.",
            ja: "急な重い症状は119へ。救急車を呼ぶか迷ったら#7119（使えない地域もあります）。「緊急の電話番号」の画面も見てください。",
          },
        ],
      },
      {
        title: { vi: "Mang theo", ja: "持っていくもの" },
        points: [
          {
            vi: "マイナ保険証 hoặc 資格確認書, sổ thuốc hoặc danh sách thuốc đang uống, và tiền mặt vì có nơi không nhận thẻ.",
            ja: "マイナ保険証か資格確認書、お薬手帳か飲んでいる薬のメモ、現金（カードが使えない所もあります）。",
          },
          {
            vi: "Ghi sẵn: đau ở đâu, từ khi nào, sốt bao nhiêu độ, dị ứng thuốc gì, có đang mang thai không.",
            ja: "どこが、いつから痛いか、熱、薬のアレルギー、妊娠しているかを書いていくと伝わりやすいです。",
          },
        ],
      },
      {
        title: { vi: "Khi không rành tiếng Nhật", ja: "日本語が不安なとき" },
        points: [
          {
            vi: "Bộ Y tế có danh sách bệnh viện nhận bệnh nhân nước ngoài và mẫu phiếu khám tiếng Việt. Liên kết ở cuối bài.",
            ja: "厚生労働省のサイトに、外国人患者を受け入れる病院の一覧と、外国語の問診票があります。",
          },
        ],
      },
    ],
    sources: [
      {
        name: { vi: "Bộ Y tế: tiền trả thêm khi không có giấy giới thiệu", ja: "厚生労働省: 紹介状なしの受診の負担" },
        url: "https://www.mhlw.go.jp/content/12400000/001681336.pdf",
      },
      {
        name: { vi: "Bộ Y tế: khi nào không bị thu thêm", ja: "厚生労働省: 特別の料金がかからない場合" },
        url: "https://www.mhlw.go.jp/content/12400000/000963828.pdf",
      },
      {
        name: { vi: "Bộ Y tế: bệnh viện nhận người nước ngoài", ja: "厚生労働省: 外国人患者を受け入れる医療機関" },
        url: "https://www.mhlw.go.jp/stf/newpage_05774.html",
      },
      {
        name: { vi: "Bộ Y tế: phiếu khám nhiều ngôn ngữ", ja: "厚生労働省: 外国語の問診票・説明資料" },
        url: "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryou/kokusai/setsumei-ml.html",
      },
    ],
  },
];
