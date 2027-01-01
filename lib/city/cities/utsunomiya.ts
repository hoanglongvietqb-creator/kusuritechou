import type { CityGuide } from "@/lib/city/types";

const city = "https://www.city.utsunomiya.lg.jp";
const tourism = "https://www.utsunomiya-cvb.org";

export const utsunomiya: CityGuide = {
  id: "utsunomiya",
  prefecture: "tochigi",
  ja: "宇都宮市",
  name: { vi: "Thành phố Utsunomiya", ja: "宇都宮市" },
  lead: {
    vi: "Có hai nơi tư vấn tiếng Việt và trang tiếng Việt của thành phố.",
    ja: "ベトナム語の相談は2か所。市のベトナム語ページもあります。",
  },
  help: [
    {
      name: { vi: "International Plaza (có tiếng Việt)", ja: "国際交流プラザ" },
      number: "028-616-1564",
      hours: {
        vi: "Tiếng Việt: thứ 2 tuần thứ 1 và thứ 3, chủ nhật tuần thứ 4 (phải đặt hẹn), 15:00–18:00. Đến trước giờ đóng ít nhất 30 phút.",
        ja: "ベトナム語は第1・第3月曜日と第4日曜日（予約制）の15:00〜18:00。受付は終わる30分前まで。",
      },
      place: { vi: "Baba-dori 4-chome", ja: "馬場通り4丁目" },
    },
    {
      name: { vi: "Góc tư vấn ở tòa thị chính (có tiếng Việt)", ja: "市役所 外国人市民相談コーナー" },
      number: "028-632-2834",
      hours: {
        vi: "Tiếng Việt: thứ 5 tuần thứ 2, 14:00–17:00. Trúng ngày lễ thì dời sang tuần sau.",
        ja: "ベトナム語は第2木曜日の14:00〜17:00。祝日のときは次の週です。",
      },
      place: { vi: "Tòa thị chính tầng 2", ja: "市役所2階" },
    },
  ],
  links: [
    {
      name: { vi: "Trang tiếng Việt của thành phố", ja: "市のベトナム語ページ" },
      url: `${city}/foreigin_language/vietnamese/index.html`,
    },
    {
      name: { vi: "Cách phân loại rác (có tiếng Việt)", ja: "ごみの分け方（外国語）" },
      url: `${city}/kurashi/gomi/kateigomi/dashikata/chirashi/1004982.html`,
    },
    {
      name: { vi: "Đặt bỏ đồ lớn", ja: "粗大ごみの申し込み" },
      url: `${city}/kurashi/gomi/kateigomi/dashikata/1017157/1004986.html`,
    },
    {
      name: { vi: "Thủ tục chuyển đến, giờ mở quầy", ja: "転入の手続きと窓口の時間" },
      url: `${city}/faq/kurashi/tennyu/1000524.html`,
    },
    {
      name: { vi: "Lớp tiếng Nhật", ja: "日本語教室" },
      url: "https://www.ucia.or.jp/ja_class.html",
    },
    {
      name: { vi: "Bản đồ nguy hiểm", ja: "ハザードマップ" },
      url: `${city}/kurashi/anshin/bosai/1035864.html`,
    },
  ],
  tips: [
    {
      vi: "Quầy cư dân ở tòa thị chính: thứ 2 mở 8:30–19:00, thứ 3 đến thứ 6 mở 8:30–17:15.",
      ja: "市役所の市民課は、月曜日8:30〜19:00、火〜金 8:30〜17:15です。",
    },
    {
      vi: "Bỏ đồ lớn: gọi 028-643-5371, ngày thường 9:00–17:00. Mỗi món 840 yên.",
      ja: "粗大ごみは028-643-5371（平日9:00〜17:00）に電話します。1個840円です。",
    },
    {
      vi: "Lớp tiếng Nhật 1.000 yên mỗi tháng, sách tính riêng.",
      ja: "日本語教室は1か月1,000円、テキスト代は別です。",
    },
  ],
  events: [
    {
      name: { vi: "Chợ đầu năm, bán búp bê daruma", ja: "初市" },
      month: 1,
      note: { vi: "11/1/2027, phố Kamigawara.", ja: "2027年1月11日、上河原通り。" },
      url: `${tourism}/event/detail_20011.html`,
    },
    {
      name: { vi: "Lễ Otariya ở đền Futaarayama", ja: "春渡祭（おたりや）" },
      month: 1,
      note: { vi: "15/1/2027.", ja: "2027年1月15日、二荒山神社。" },
      url: `${tourism}/event/detail_20012.html`,
    },
    {
      name: { vi: "Lễ hội Furusato Miya", ja: "ふるさと宮まつり" },
      month: 8,
      note: {
        vi: "Thứ 7 và chủ nhật đầu tiên của tháng 8, phố Odori.",
        ja: "8月の最初の土曜日と日曜日、大通り。",
      },
      url: `${tourism}/event/detail_20002.html`,
    },
    {
      name: { vi: "Lễ hội há cảo gyoza", ja: "宇都宮餃子祭り" },
      month: 11,
      note: {
        vi: "Thứ 7 và chủ nhật đầu tiên của tháng 11, công viên thành Utsunomiya.",
        ja: "11月の最初の土曜日と日曜日、宇都宮城址公園。",
      },
      url: `${tourism}/event/detail_20003.html`,
    },
  ],
  history: [
    {
      vi: "Phố lớn lên quanh đền Futaarayama, sau đó là phố quanh thành. Thành thành phố năm 1896.",
      ja: "二荒山神社の門前町、その後は城下町として栄えました。1896年に市になりました。",
    },
    {
      vi: "Trận không kích năm 1945 thiêu hủy phần lớn trung tâm thành phố.",
      ja: "1945年の空襲で、中心部のほとんどが焼けました。",
    },
  ],
  food: [
    {
      vi: "Há cảo gyoza (餃子), được cho là do người trở về từ Mãn Châu sau chiến tranh phổ biến.",
      ja: "餃子。戦後に満州から帰った人たちが広めたと言われています。",
    },
    {
      vi: "Bảo tàng Oya (大谷資料館): mỏ đá ngầm dưới đất. Người lớn 1.000 yên, học sinh tiểu học và cấp hai 400 yên. Tháng 12 đến tháng 3 nghỉ thứ 3.",
      ja: "大谷資料館。地下の石切り場の跡です。大人1,000円、小・中学生400円。12〜3月は火曜日が休みです。",
    },
    {
      vi: "Dâu tây, mùa từ tháng 12 đến tháng 5.",
      ja: "いちご。12月から5月までです。",
    },
  ],
  sources: [
    {
      name: { vi: "Utsunomiya: tư vấn người nước ngoài", ja: "宇都宮市: 外国人相談" },
      url: `${city}/kurashi/soudan/1004932.html`,
    },
    {
      name: { vi: "Hiệp hội giao lưu quốc tế Utsunomiya", ja: "宇都宮市国際交流協会: 相談" },
      url: "https://www.ucia.or.jp/general_advice.html",
    },
    {
      name: { vi: "Utsunomiya: lịch sử", ja: "宇都宮市: 市のあらまし" },
      url: `${city}/shisei/gaiyo/aramashi/1007463.html`,
    },
    {
      name: { vi: "Du lịch Utsunomiya: gyoza", ja: "宇都宮観光ナビ: 餃子" },
      url: `${tourism}/feature/gyoza`,
    },
    {
      name: { vi: "Du lịch Utsunomiya: bảo tàng Oya", ja: "宇都宮観光ナビ: 大谷資料館" },
      url: `${tourism}/spot/detail_10001.html`,
    },
    {
      name: { vi: "Du lịch Utsunomiya: dâu tây", ja: "宇都宮観光ナビ: いちご" },
      url: `${tourism}/feature/strawberry`,
    },
  ],
};
