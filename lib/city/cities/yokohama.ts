import type { CityGuide } from "@/lib/city/types";

export const yokohama: CityGuide = {
  id: "yokohama",
  prefecture: "kanagawa",
  ja: "横浜市",
  name: { vi: "Thành phố Yokohama", ja: "横浜市" },
  lead: {
    vi: "Tư vấn miễn phí bằng 12 ngôn ngữ, có tiếng Việt. Các quận mở cửa hai sáng thứ 7 mỗi tháng.",
    ja: "ベトナム語など12言語で無料相談。区役所は月に2回、土曜日の午前も開きます。",
  },
  help: [
    {
      name: { vi: "Trung tâm tư vấn đa văn hóa Yokohama (có tiếng Việt)", ja: "横浜市多文化共生総合相談センター" },
      number: "045-222-1209",
      hours: { vi: "Thứ 2 đến thứ 6, 10:00–16:00. Miễn phí.", ja: "月〜金 10:00〜16:00。無料です。" },
      place: { vi: "Gọi điện trước để hỏi cách đến", ja: "場所は電話で聞いてください" },
    },
  ],
  links: [
    {
      name: { vi: "Trang cho cư dân nước ngoài", ja: "外国人住民向けページ" },
      url: "https://www.city.yokohama.lg.jp/lang/residents/",
    },
    {
      name: { vi: "Cách phân loại rác (có bản tiếng Việt)", ja: "ごみの分け方（ベトナム語版もあり）" },
      url: "https://www.city.yokohama.lg.jp/kurashi/sumai-kurashi/gomi-recycle/ongen/pamphlet/wakedashi.html",
    },
    {
      name: { vi: "Đặt bỏ đồ lớn", ja: "粗大ごみの申し込み" },
      url: "https://www.city.yokohama.lg.jp/kurashi/sumai-kurashi/gomi-recycle/gomi/shushu/sodaigomi/dashikata/sodaigomi.html",
    },
    {
      name: { vi: "Quận mở cửa sáng thứ 7", ja: "土曜日に開く窓口" },
      url: "https://www.city.yokohama.lg.jp/doyou-open/doyou-open.html",
    },
    {
      name: { vi: "Tìm lớp tiếng Nhật", ja: "日本語教室を探す" },
      url: "https://yokohama-nihongo.com/",
    },
    {
      name: { vi: "Bản đồ nguy hiểm", ja: "ハザードマップ" },
      url: "https://www.city.yokohama.lg.jp/bousai-kyukyu-bohan/bousai-saigai/map/map.html",
    },
  ],
  tips: [
    {
      vi: "Trung tâm tư vấn còn có buổi hỏi về visa và giấy tờ với chuyên viên hành chính: thứ 5 tuần đầu mỗi tháng, 13:00–16:00, miễn phí.",
      ja: "相談センターでは、毎月第1木曜日13:00〜16:00に、行政書士に在留資格などを無料で相談できます。",
    },
    {
      vi: "Thủ tục địa chỉ làm ở văn phòng quận nơi bạn sống, thứ 2 đến thứ 6, 8:45–17:00. Thứ 7 tuần thứ 2 và thứ 4 mở 9:00–12:00.",
      ja: "住所の手続きは住んでいる区の区役所です。月〜金 8:45〜17:00、第2・第4土曜日は9:00〜12:00も開きます。",
    },
    {
      vi: "Bỏ đồ lớn: gọi 0570-200-530, điện thoại di động gọi 045-330-3953, thứ 2 đến thứ 7, 8:30–17:00. Chưa có tiếng Việt.",
      ja: "粗大ごみは0570-200-530、携帯電話からは045-330-3953（月〜土 8:30〜17:00）。ベトナム語はありません。",
    },
  ],
  events: [
    {
      name: { vi: "Tết ở phố người Hoa", ja: "横浜中華街の春節" },
      month: 2,
      note: {
        vi: "Theo âm lịch, vào tháng 1 hoặc tháng 2.",
        ja: "中国の暦に合わせて1月か2月に行います。",
      },
      url: "https://www.welcome.city.yokohama.jp/eventinfo/ev_year.php",
    },
    {
      name: { vi: "Triển lãm hoa quốc tế GREEN×EXPO 2027", ja: "GREEN×EXPO 2027（国際園芸博覧会）" },
      month: 3,
      note: {
        vi: "Từ 19/3 đến 26/9/2027 ở khu Kamiseya. Chỉ có một lần.",
        ja: "2027年3月19日から9月26日まで、旧上瀬谷通信施設で。今回だけの行事です。",
      },
      url: "https://www.pref.kanagawa.jp/osirase/0520/2027_kokusaiengeihaku/index.html",
    },
    {
      name: { vi: "Diễu hành Yokohama", ja: "ザ よこはまパレード" },
      month: 5,
      note: { vi: "Quanh công viên Yamashita. Năm 2026 là 3/5.", ja: "山下公園のまわり。2026年は5月3日でした。" },
      url: "https://www.welcome.city.yokohama.jp/spring_special/event/ev_detail.php?bid=yw5298",
    },
    {
      name: { vi: "Lễ hội mở cảng", ja: "横浜開港祭" },
      month: 6,
      note: { vi: "Thường vào đầu tháng 6, khu kho gạch đỏ.", ja: "例年6月上旬、赤レンガパークのあたり。" },
      url: "https://www.welcome.city.yokohama.jp/eventinfo/ev_year.php",
    },
  ],
  history: [
    {
      vi: "Cảng Yokohama mở cửa cho nước ngoài năm 1859.",
      ja: "1859年に横浜港が開かれ、外国との貿易が始まりました。",
    },
    {
      vi: "Yokohama thành thành phố tháng 4/1889.",
      ja: "1889年4月に市になりました。",
    },
  ],
  food: [
    {
      vi: "Mì sanmamen (サンマーメン), cơm hộp há cảo Shiumai bento (シウマイ弁当), lẩu bò gyunabe (牛鍋).",
      ja: "サンマーメン、シウマイ弁当、牛鍋。",
    },
    {
      vi: "Kho gạch đỏ (赤レンガ倉庫), xây từ cuối thời Minh Trị đến đầu thời Đại Chính.",
      ja: "赤レンガ倉庫。明治の終わりから大正の初めに建てられました。",
    },
    {
      vi: "Vườn Sankeien (三溪園), mở từ năm 1906. Vé người lớn 900 yên, học sinh tiểu học và cấp hai 200 yên.",
      ja: "三溪園。1906年に開園しました。大人900円、小・中学生200円です。",
    },
  ],
  sources: [
    {
      name: { vi: "Yokohama: trung tâm tư vấn", ja: "横浜市: 多文化共生総合相談センター" },
      url: "https://www.city.yokohama.lg.jp/lang/residents/living-guide/support/soudan1.html",
    },
    {
      name: { vi: "Yokohama: giờ mở văn phòng quận", ja: "横浜市: 区役所の時間" },
      url: "https://www.city.yokohama.lg.jp/kurashi/koseki-zei-hoken/todokede/koseki-juminhyo/todokede-touroku/jyumin/tennyuu_kokugai.html",
    },
    {
      name: { vi: "Yokohama: bảng niên đại", ja: "横浜市: 年表" },
      url: "https://www.city.yokohama.lg.jp/city-info/yokohamashi/gaiyo/ayumi/chronological-table.html",
    },
    {
      name: { vi: "Du lịch Yokohama: món ngon", ja: "横浜観光情報: グルメ" },
      url: "https://www.welcome.city.yokohama.jp/gourmet/reco.php",
    },
    {
      name: { vi: "Du lịch Yokohama: kho gạch đỏ", ja: "横浜観光情報: 赤レンガ倉庫" },
      url: "https://www.welcome.city.yokohama.jp/spot/details.php?bbid=184",
    },
    {
      name: { vi: "Vườn Sankeien", ja: "三溪園" },
      url: "https://gardennecklace.city.yokohama.lg.jp/venue/sankeien.html",
    },
  ],
};
