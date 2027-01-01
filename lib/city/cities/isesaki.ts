import type { CityGuide } from "@/lib/city/types";

const city = "https://www.city.isesaki.lg.jp";

export const isesaki: CityGuide = {
  id: "isesaki",
  prefecture: "gunma",
  ja: "伊勢崎市",
  name: { vi: "Thành phố Isesaki", ja: "伊勢崎市" },
  lead: {
    vi: "Hai nơi tư vấn có tiếng Việt, lịch rác và bản đồ nguy hiểm bằng tiếng Việt.",
    ja: "ベトナム語に対応する相談窓口が2か所。ごみカレンダーとハザードマップもベトナム語があります。",
  },
  help: [
    {
      name: { vi: "Trung tâm đa văn hóa (có tiếng Việt)", ja: "多文化共生センター" },
      number: "0270-61-7345",
      hours: {
        vi: "Thứ 2 đến thứ 6, 8:30–12:00 và 13:00–17:00. Nghỉ thứ 4 tuần thứ 1 và thứ 3, ngày lễ. Gọi hỏi trước hôm nào có người nói tiếng Việt.",
        ja: "月〜金 8:30〜12:00、13:00〜17:00。第1・第3水曜日と祝日は休み。ベトナム語の人がいる日は先に聞いてください。",
      },
      place: { vi: "Kasuri no Sato tầng 1, Showa-cho 1712-2", ja: "昭和町1712-2 絣の郷1階" },
    },
    {
      name: { vi: "Tòa thị chính, quầy số 2", ja: "市役所 2番窓口（多文化共生課）" },
      number: "0270-27-2731",
      hours: {
        vi: "Thứ 2 đến thứ 6, 8:30–17:00. Ngôn ngữ thay đổi theo ngày và giờ, hãy gọi hỏi trước.",
        ja: "月〜金 8:30〜17:00。話せる言葉は曜日や時間で変わるので、先に聞いてください。",
      },
      place: { vi: "Tòa nhà chính tầng 1", ja: "市役所本館1階" },
    },
  ],
  links: [
    {
      name: { vi: "Trang cho người nước ngoài (Nhật dễ)", ja: "外国人向けページ（やさしい日本語）" },
      url: `${city}/for_foreigners/index.html`,
    },
    {
      name: { vi: "Lịch rác theo khu, bản tiếng Việt", ja: "外国語のごみカレンダー" },
      url: `${city}/soshiki/kankyobu/sigen/sigen/gomi/gomikarenda_bunbetu/bunbetu_karenda_gaikokugo/1544.html`,
    },
    {
      name: { vi: "Tự chở rác đến trung tâm xử lý", ja: "ごみを自分で持ち込む" },
      url: `${city}/soshiki/kankyobu/risai/motikomi/20848.html`,
    },
    {
      name: { vi: "Thủ tục chuyển nhà", ja: "引っ越しの手続き" },
      url: `${city}/soshiki/siminbu/shiminka/koseki/hikkoshi/2718.html`,
    },
    {
      name: { vi: "Lớp tiếng Nhật", ja: "日本語教室" },
      url: `${city}/soshiki/siminbu/tabunka/kouryusuishin/6825.html`,
    },
    {
      name: { vi: "Bản đồ nguy hiểm (có tiếng Việt)", ja: "ハザードマップ（外国語）" },
      url: `${city}/bousai_info/hinanjo/map/18014.html`,
    },
  ],
  tips: [
    {
      vi: "Quầy thủ tục mở thứ 2 đến thứ 6, 8:30–17:15. Quầy trong trung tâm mua sắm Isesaki Gardens và Smark mở mỗi ngày 10:00–19:00, trừ 29/12 đến 3/1.",
      ja: "市民課は月〜金 8:30〜17:15。いせさきガーデンズとスマークの行政センターは、12/29〜1/3のほかは毎日10:00〜19:00です。",
    },
    {
      vi: "Chuyển từ nước ngoài đến thì không làm được ở quầy trong trung tâm mua sắm.",
      ja: "海外からの転入は、行政センターではできません。",
    },
    {
      vi: "Lớp tiếng Nhật kỳ 3: 10 buổi, 1.500 yên, bắt đầu 6/1/2027 (thứ 4) và 17/1/2027 (chủ nhật). Đăng ký ngay tại lớp buổi đầu.",
      ja: "日本語教室の第3期は10回で1,500円。2027年1月6日（水）と1月17日（日）に始まり、初日に会場で申し込めます。",
    },
  ],
  events: [
    {
      name: { vi: "Chợ đầu năm Isesaki", ja: "いせさき初市" },
      month: 1,
      note: {
        vi: "11/1/2027, 13:00–20:00, phố Honmachi. Có lễ nướng bánh manju.",
        ja: "2027年1月11日 13:00〜20:00、本町通り。上州焼き饅祭もあります。",
      },
      url: `${city}/soshiki/keizai/bunka/kankou/gyoji/1436.html`,
    },
    {
      name: { vi: "Lễ hội Isesaki", ja: "いせさきまつり" },
      month: 9,
      note: { vi: "Phố Honmachi. Năm 2026 là 26 và 27/9.", ja: "本町通り。2026年は9月26・27日でした。" },
      url: `${city}/soshiki/keizai/bunka/kankou/gyoji/1427.html`,
    },
    {
      name: { vi: "Pháo hoa sông Tone", ja: "利根川坂東大橋花火大会" },
      month: 10,
      note: { vi: "Gần cầu Bando. Năm 2026 là 10/10.", ja: "坂東大橋の近く。2026年は10月10日でした。" },
      url: `${city}/soshiki/keizai/bunka/kankou/gyoji/1429.html`,
    },
  ],
  history: [
    {
      vi: "Nổi tiếng với lụa Isesaki meisen (伊勢崎銘仙), từng chiếm khoảng một nửa sản lượng cả nước.",
      ja: "絹織物「伊勢崎銘仙」の産地です。全国の生産の約半分を占めた時代もありました。",
    },
    {
      vi: "Nhà cũ của Tajima Yahei (田島弥平旧宅), nơi nuôi tằm, là di sản thế giới từ năm 2014.",
      ja: "養蚕農家の田島弥平旧宅は、2014年に世界遺産の一部になりました。",
    },
  ],
  food: [
    {
      vi: "Bánh bao nướng phết tương (焼きまんじゅう), monja kiểu Isesaki, mì okkirikomi, bánh khoai chiên của đền (神社コロッケ).",
      ja: "焼きまんじゅう、いせさきもんじゃ、おっきりこみ、神社コロッケ。",
    },
  ],
  sources: [
    {
      name: { vi: "Isesaki: trung tâm đa văn hóa", ja: "伊勢崎市: 多文化共生センター" },
      url: `${city}/soshiki/siminbu/tabunka/tabunkakyosei_center/22269.html`,
    },
    {
      name: { vi: "Isesaki: quầy tư vấn ở tòa thị chính", ja: "伊勢崎市: 市役所の相談窓口" },
      url: `${city}/soshiki/siminbu/tabunka/kyoseisuishin/13681.html`,
    },
    {
      name: { vi: "Isesaki: lụa meisen", ja: "伊勢崎市: 伊勢崎銘仙" },
      url: `${city}/soshiki/keizai/shoko/syoukousinkou/8043.html`,
    },
    {
      name: { vi: "Isesaki: di sản thế giới", ja: "伊勢崎市: 田島弥平旧宅" },
      url: `${city}/kanko_bunka_sports/rekishi_bunkazai/sekaiisan/20386.html`,
    },
    {
      name: { vi: "Du lịch Isesaki: món ngon", ja: "伊勢崎市観光物産協会: 食べる" },
      url: "https://isesaki-kankou.com/eat/",
    },
  ],
};
