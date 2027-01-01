import type { CityGuide } from "@/lib/city/types";

export const chiba: CityGuide = {
  id: "chiba",
  prefecture: "chiba",
  ja: "千葉市",
  name: { vi: "Thành phố Chiba", ja: "千葉市" },
  lead: {
    vi: "Tư vấn tiếng Việt thứ 3, thứ 5, thứ 6. Có bảng phân loại rác và lịch rác tiếng Việt.",
    ja: "ベトナム語の相談は火・木・金曜日。ごみの分け方と収集日もベトナム語で読めます。",
  },
  help: [
    {
      name: { vi: "Hiệp hội giao lưu quốc tế Chiba (có tiếng Việt)", ja: "千葉市国際交流協会 外国人生活相談窓口" },
      number: "043-306-1034",
      hours: {
        vi: "Tiếng Việt: thứ 3, thứ 5, thứ 6, 9:00–15:30. Văn phòng mở thứ 2 đến thứ 6 9:00–20:00, thứ 7 9:00–17:00, nghỉ chủ nhật và ngày lễ.",
        ja: "ベトナム語は火・木・金 9:00〜15:30。事務所は月〜金 9:00〜20:00、土 9:00〜17:00（日曜日と祝日は休み）。",
      },
      place: {
        vi: "Chuo 3-3-1, quận Chuo, tòa Fujimoto Daiichi Seimei tầng 2",
        ja: "中央区中央3-3-1 フジモト第一生命ビルディング2階",
      },
    },
  ],
  links: [
    {
      name: { vi: "Hiệp hội giao lưu quốc tế (tiếng Việt, máy dịch)", ja: "国際交流協会（ベトナム語、機械翻訳）" },
      url: "https://ccia-chiba.or.jp/vi/",
    },
    {
      name: { vi: "Phân loại rác và lịch thu rác tiếng Việt", ja: "外国語のごみの分け方と収集日" },
      url: "https://www.city.chiba.jp/kankyo/junkan/shushugyomu/gaikokugogomidasiitiran.html",
    },
    {
      name: { vi: "Đặt bỏ đồ lớn", ja: "粗大ごみの申し込み" },
      url: "https://www.city.chiba.jp/kankyo/junkan/shushugyomu/sodaigomi.html",
    },
    {
      name: { vi: "Văn phòng quận mở sáng chủ nhật", ja: "日曜日に開く窓口" },
      url: "https://www.city.chiba.jp/faq/shimin/shimin/kusei/238.html",
    },
    {
      name: { vi: "Lớp tiếng Nhật cơ bản", ja: "日本語の初級クラス" },
      url: "https://ccia-chiba.or.jp/wards/class/class01",
    },
    {
      name: { vi: "Bản đồ nguy hiểm", ja: "ハザードマップ" },
      url: "https://www.city.chiba.jp/sogoseisaku/kikikanri/bosai/2019jisinfusuigaihazardmap.html",
    },
  ],
  tips: [
    {
      vi: "Quầy ở văn phòng quận mở thứ 2 đến thứ 6, 9:00–17:00. Chủ nhật tuần thứ 2 mở 9:00–12:30 nhưng chỉ làm một số việc, hãy gọi hỏi trước.",
      ja: "区役所の窓口は月〜金 9:00〜17:00。第2日曜日は9:00〜12:30に一部の手続きだけできます。先に電話で確かめてください。",
    },
    {
      vi: "Bỏ đồ lớn: gọi 043-302-5374, thứ 2 đến thứ 6 9:00–16:00, thứ 7 9:00–11:30.",
      ja: "粗大ごみは043-302-5374（月〜金 9:00〜16:00、土 9:00〜11:30）に電話します。",
    },
    {
      vi: "Lớp tiếng Nhật cơ bản 1: 30 buổi, 12.000 yên, đã gồm sách.",
      ja: "日本語の初級クラス1は30回で12,000円（教材代込み）です。",
    },
  ],
  events: [
    {
      name: { vi: "Hội thả diều đầu năm", ja: "新春市民凧あげ大会" },
      month: 1,
      note: {
        vi: "Thứ 7 ngày 9/1/2027, 10:00–12:00, bãi biển Inage. Mưa thì hủy.",
        ja: "2027年1月9日（土）10:00〜12:00、いなげの浜。雨天中止。",
      },
      url: "https://www.city.chiba.jp/shimin/shimin/jichi/bikai_event.html",
    },
    {
      name: { vi: "Lễ hội sen cổ Oga", ja: "大賀ハスまつり" },
      month: 6,
      note: { vi: "Công viên Chiba. Năm 2026 là 20 đến 28/6.", ja: "千葉公園。2026年は6月20〜28日でした。" },
      url: "https://www.city.chiba.jp/900th/project.html",
    },
    {
      name: { vi: "Pháo hoa bãi biển Makuhari", ja: "幕張ビーチ花火フェスタ" },
      month: 8,
      note: { vi: "Công viên biển Makuhari. Năm 2026 là 1/8.", ja: "幕張海浜公園。2026年は8月1日でした。" },
      url: "https://www.city.chiba.jp/keizainosei/keizai/kanko/2025_chiba_hanabi.html",
    },
    {
      name: { vi: "Lễ hội mùa hè ba thế hệ", ja: "千葉の親子三代夏祭り" },
      month: 8,
      note: {
        vi: "Quanh công viên Chuo. Năm 2026 bị hủy vì mưa lớn.",
        ja: "中央公園のまわり。2026年は大雨の被害で中止でした。",
      },
      url: "https://www.city.chiba.jp/shimin/shimin/jichi/bikai_event.html",
    },
  ],
  history: [
    {
      vi: "Thành phố bắt đầu từ ngày 1/6/1126, khi Chiba Tsuneshige dời về vùng Inohana.",
      ja: "1126年6月1日に千葉常重が亥鼻に移ったのが、まちの始まりです。",
    },
    {
      vi: "Gò vỏ sò Kasori (加曽利貝塚) là một trong những gò vỏ sò lớn nhất Nhật Bản, di tích lịch sử đặc biệt.",
      ja: "加曽利貝塚は日本最大級の貝塚で、国の特別史跡です。",
    },
  ],
  food: [
    {
      vi: "Sen Oga (オオガハス): nở từ hạt giống trên 2.000 năm tuổi tìm thấy năm 1951.",
      ja: "オオガハス。1951年に見つかった2,000年以上前の種から咲いたハスです。",
    },
    {
      vi: "Tàu treo một ray dài 15,2 km, loại tàu treo dài nhất thế giới.",
      ja: "千葉都市モノレール。15.2kmで、懸垂型では世界一長いです。",
    },
    {
      vi: "Cà rốt của thành phố, mùa từ tháng 5 đến tháng 7.",
      ja: "千葉市のにんじん。旬は5月から7月です。",
    },
  ],
  sources: [
    {
      name: { vi: "Hiệp hội giao lưu quốc tế: giờ và ngôn ngữ", ja: "千葉市国際交流協会: 時間と言語" },
      url: "https://ccia-chiba.or.jp/closingtime_supportedlanguage_location",
    },
    {
      name: { vi: "Chiba: giờ mở văn phòng quận", ja: "千葉市: 区役所の時間" },
      url: "https://www.city.chiba.jp/shimin/shimin/kusei/toiawaseichiran.html",
    },
    {
      name: { vi: "Chiba: 900 năm thành phố", ja: "千葉市: 千葉開府900年" },
      url: "https://www.city.chiba.jp/900th/concept.html",
    },
    {
      name: { vi: "Chiba: gò vỏ sò Kasori", ja: "千葉市: 加曽利貝塚" },
      url: "https://www.city.chiba.jp/identity/kasori/index.html",
    },
    {
      name: { vi: "Chiba: sen Oga", ja: "千葉市: オオガハス" },
      url: "https://www.city.chiba.jp/oogahasu/index.html",
    },
    {
      name: { vi: "Chiba: tàu treo", ja: "千葉市: モノレール" },
      url: "https://www.city.chiba.jp/keizainosei/keizai/promotion/sekaiichi.html",
    },
    {
      name: { vi: "Chiba: cà rốt", ja: "千葉市: にんじん" },
      url: "https://www.city.chiba.jp/sogoseisaku/shichokoshitsu/kohokocho/dayori26/0601-23.html",
    },
  ],
};
