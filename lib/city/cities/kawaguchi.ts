import type { CityGuide } from "@/lib/city/types";

export const kawaguchi: CityGuide = {
  id: "kawaguchi",
  prefecture: "saitama",
  ja: "川口市",
  name: { vi: "Thành phố Kawaguchi", ja: "川口市" },
  lead: {
    vi: "Có nhân viên nói tiếng Việt vào thứ 7 tuần thứ 2 và thứ 4, nhiều lớp tiếng Nhật miễn phí.",
    ja: "第2・第4土曜日はベトナム語の相談員がいます。無料の日本語教室も多いです。",
  },
  help: [
    {
      name: { vi: "Quầy tư vấn người nước ngoài", ja: "外国人相談窓口" },
      number: "048-227-7607",
      hours: {
        vi: "Thứ 3 đến thứ 7, 9:00–12:00 và 13:00–17:15, nghỉ ngày lễ. Nhân viên nói tiếng Việt: thứ 7 tuần thứ 2 và thứ 4, 10:00–12:00 và 13:00–17:00.",
        ja: "火〜土 9:00〜12:00、13:00〜17:15（祝日は休み）。ベトナム語の相談員は第2・第4土曜日の10:00〜12:00、13:00〜17:00です。",
      },
      place: {
        vi: "Cupola tầng M4, Kawaguchi 1-1-1",
        ja: "川口1-1-1 キュポ・ラ本館棟M4階 かわぐち市民パートナーステーション",
      },
    },
    {
      name: { vi: "Quầy tư vấn của thành phố và cục xuất nhập cảnh", ja: "市と入管の職員による相談窓口" },
      number: "048-242-6352",
      hours: {
        vi: "Thứ 2 đến thứ 6, 9:00–16:00, phải đặt hẹn trước. Trang của thành phố không ghi có tiếng Việt hay không.",
        ja: "月〜金 9:00〜16:00、予約制。対応する言語はページに書いてありません。",
      },
      place: { vi: "Tòa thị chính, nhà số 1, tầng 5", ja: "市役所 第一本庁舎5階" },
    },
  ],
  links: [
    {
      name: { vi: "Sổ tay cuộc sống nhiều ngôn ngữ (có tiếng Việt)", ja: "外国語の生活ガイド" },
      url: "https://www.city.kawaguchi.lg.jp/soshiki/01060/020/4/45390.html",
    },
    {
      name: { vi: "Cách phân loại rác, bản tiếng Việt (PDF)", ja: "ごみの分け方（ベトナム語PDF）" },
      url: "https://www.city.kawaguchi.lg.jp/material/files/group/94/vi.pdf",
    },
    {
      name: { vi: "Bỏ đồ lớn", ja: "粗大ごみ" },
      url: "https://www.city.kawaguchi.lg.jp/soshiki/01100/060/1/1/13399.html",
    },
    {
      name: { vi: "Giờ mở của tòa thị chính và các chi nhánh", ja: "市役所と支所の受付時間" },
      url: "https://www.city.kawaguchi.lg.jp/homepage/2828.html",
    },
    {
      name: { vi: "Danh sách lớp tiếng Nhật", ja: "日本語教室の一覧" },
      url: "https://www.city.kawaguchi.lg.jp/soshiki/01060/020/4/4970.html",
    },
    {
      name: { vi: "Bản đồ nguy hiểm", ja: "ハザードマップ" },
      url: "https://www.city.kawaguchi.lg.jp/soshiki/01040/010/7/1/index.html",
    },
  ],
  tips: [
    {
      vi: "Tòa thị chính nhận thủ tục ngày thường 9:00–16:30. Trung tâm ở ga Kawaguchi và ga Higashi-Kawaguchi mở đến 20:00 ngày thường, và đến 16:30 thứ 7, chủ nhật (nghỉ ngày lễ).",
      ja: "市役所の受付は平日9:00〜16:30。川口駅前と東川口駅前のセンターは、平日20:00まで、土日は16:30まで開いています（祝日は休み）。",
    },
    {
      vi: "Chuyển từ nước ngoài đến thì chỉ làm thủ tục được vào ngày thường, 9:00–16:30.",
      ja: "海外からの転入の手続きは、平日9:00〜16:30だけです。",
    },
    {
      vi: "Bỏ đồ lớn: gọi 048-251-1111, thứ 2 đến thứ 6, 9:00–17:00. Giá từ 310 yên mỗi món.",
      ja: "粗大ごみは048-251-1111（月〜金 9:00〜17:00）に電話します。1点310円からです。",
    },
  ],
  events: [
    {
      name: { vi: "Lễ hội Tatara", ja: "たたら祭り" },
      month: 9,
      note: {
        vi: "Năm 2026 là 26 và 27/9.",
        ja: "2026年は9月26・27日でした。",
      },
      url: "https://www.city.kawaguchi.lg.jp/soshiki/01060/010/26040.html",
    },
    {
      name: { vi: "Hội hoa và cây cảnh mùa thu Angyo", ja: "秋の安行花植木まつり" },
      month: 10,
      note: { vi: "Khu Angyo. Năm 2026 là 10 đến 12/10.", ja: "安行。2026年は10月10〜12日でした。" },
      url: "https://www.pref.saitama.lg.jp/hana-midori/hanamidori-mimiyori/events/202610_akianngyouhanauekimaturi.html",
    },
    {
      name: { vi: "Pháo hoa Kawaguchi", ja: "川口花火大会" },
      month: 11,
      note: {
        vi: "Công viên thể thao Arakawa. Lịch năm 2026 là 14/11, mưa bão thì hủy.",
        ja: "荒川運動公園。2026年の予定は11月14日（荒天中止）でした。",
      },
      url: "https://www.city.kawaguchi.lg.jp/material/files/group/3/2026_08-29.pdf",
    },
  ],
  history: [
    {
      vi: "Đúc gang và trồng cây cảnh là nghề của vùng này từ thời Edo. Kawaguchi thành thành phố ngày 1/4/1933.",
      ja: "江戸時代から鋳物と植木の産地です。1933年4月1日に市になりました。",
    },
    {
      vi: "Nghề trồng cây ở Angyo được cho là do ông Yoshida Gonnojo mở đầu vào những năm 1650.",
      ja: "安行の植木は、1650年代に吉田権之丞が始めたと言われています。",
    },
  ],
  food: [
    {
      vi: "Trạm nghỉ Kawaguchi Angyo (道の駅 川口・あんぎょう): cây cảnh, hoa và đồ làm vườn.",
      ja: "道の駅「川口・あんぎょう」。植木や花、園芸用品があります。",
    },
    {
      vi: "Green Center (グリーンセンター): vườn hoa, vé 310 yên, trẻ từ 4 tuổi đến cấp hai 100 yên, nghỉ thứ 3.",
      ja: "グリーンセンター。一般310円、4歳から中学生は100円。火曜日は休みです。",
    },
    {
      vi: "Con quay sắt beigoma (ベーゴマ), đồ chơi từ nghề đúc gang.",
      ja: "ベーゴマ。鋳物のまちのおもちゃです。",
    },
  ],
  sources: [
    {
      name: { vi: "Kawaguchi: quầy tư vấn", ja: "川口市: 外国人相談窓口" },
      url: "https://www.city.kawaguchi.lg.jp/soshiki/01060/020/4/3584.html",
    },
    {
      name: { vi: "Kawaguchi: quầy mở từ 7/2026", ja: "川口市: 2026年7月からの相談窓口" },
      url: "https://www.city.kawaguchi.lg.jp/soshiki/01040/020/oshirase/52059.html",
    },
    {
      name: { vi: "Kawaguchi: chuyển từ nước ngoài đến", ja: "川口市: 海外からの転入" },
      url: "https://www.city.kawaguchi.lg.jp/soshiki/01060/060/faq/6132.html",
    },
    {
      name: { vi: "Kawaguchi: lịch sử", ja: "川口市: 市の概要" },
      url: "https://www.city.kawaguchi.lg.jp/soshiki/01010/020/6/2570.html",
    },
    {
      name: { vi: "Trạm nghỉ Kawaguchi Angyo", ja: "道の駅 川口・あんぎょう" },
      url: "https://jurian.or.jp/info/index.php",
    },
    {
      name: { vi: "Green Center", ja: "グリーンセンター" },
      url: "https://greencenter.1110city.com/info.html",
    },
    {
      name: { vi: "Kawaguchi: đồ lưu niệm beigoma", ja: "川口市: ベーゴマの商品" },
      url: "https://www.city.kawaguchi.lg.jp/soshiki/01110/030/kougyousisaku/7640.html",
    },
  ],
};
