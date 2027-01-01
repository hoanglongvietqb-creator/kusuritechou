import type { CityGuide } from "@/lib/city/types";

const city = "https://www.city.tsukuba.lg.jp";

export const tsukuba: CityGuide = {
  id: "tsukuba",
  prefecture: "ibaraki",
  ja: "つくば市",
  name: { vi: "Thành phố Tsukuba", ja: "つくば市" },
  lead: {
    vi: "Tư vấn 21 ngôn ngữ ở tòa thị chính. Muốn nói tiếng Việt thì đến tận nơi.",
    ja: "市役所で21言語の相談。ベトナム語は窓口で通訳を使います。",
  },
  help: [
    {
      name: { vi: "Quầy tư vấn người nước ngoài", ja: "つくば市外国人相談窓口" },
      number: "029-883-1313",
      hours: {
        vi: "Thứ 2 đến thứ 6, 8:45–16:30. Điện thoại chỉ có tiếng Nhật, Anh, Trung. Tiếng Việt: đến quầy để nói qua thông dịch trực tuyến.",
        ja: "月〜金 8:45〜16:30。電話は日本語、英語、中国語だけ。ベトナム語などは窓口でオンライン通訳を使います。",
      },
      place: { vi: "Tòa thị chính tầng 2", ja: "市役所2階 国際都市推進課" },
    },
  ],
  links: [
    {
      name: { vi: "Sổ tay cuộc sống (có tiếng Việt)", ja: "生活ガイド（外国語）" },
      url: `${city}/plainjapanese/1016184/index.html`,
    },
    {
      name: { vi: "Lịch thu rác", ja: "ごみカレンダー" },
      url: `${city}/kurashi/recycle/gomi/1004431.html`,
    },
    {
      name: { vi: "Đặt bỏ đồ lớn", ja: "粗大ごみの申し込み" },
      url: `${city}/kurashi/recycle/gomi/katei/sodai/1000839.html`,
    },
    {
      name: { vi: "Giờ mở quầy thủ tục", ja: "窓口の時間" },
      url: `${city}/soshikikarasagasu/shimimbushimimmadoguchika/gyomuannai/5/9/1000735.html`,
    },
    {
      name: { vi: "Lớp tiếng Nhật", ja: "日本語教室" },
      url: "https://www.inter.or.jp/japaneseclass.html",
    },
    {
      name: { vi: "Bản đồ nguy hiểm (Nhật, Anh)", ja: "ハザードマップ（日本語、英語）" },
      url: `${city}/kurashi/anshin/bousai/1000602.html`,
    },
  ],
  tips: [
    {
      vi: "Người nước ngoài đổi địa chỉ chỉ làm được ở tòa thị chính chính, ban ngày ngày thường (8:45–16:30). Buổi tối thứ 5 và thứ 7 không nhận.",
      ja: "外国人の住所変更は、市役所の本庁舎で平日の昼（8:45〜16:30）だけです。木曜日の夜と土曜日はできません。",
    },
    {
      vi: "Bỏ đồ lớn: gọi 029-860-2984, thứ 2 đến thứ 6, 8:45–16:30. Mỗi tem 400 yên.",
      ja: "粗大ごみは029-860-2984（月〜金 8:45〜16:30）に電話します。処理券は1枚400円です。",
    },
    {
      vi: "Lớp tiếng Nhật: 2.000 yên mỗi kỳ, sách 2.640 yên. Kỳ học từ tháng 4 đến 7 và từ tháng 10 đến 2.",
      ja: "日本語教室は1期2,000円、テキスト2,640円。4〜7月と10〜2月です。",
    },
  ],
  events: [
    {
      name: { vi: "Lễ hội hoa mơ núi Tsukuba", ja: "筑波山梅まつり" },
      month: 2,
      note: {
        vi: "Từ 6/2 đến 7/3/2027, vườn mơ núi Tsukuba.",
        ja: "2027年2月6日から3月7日まで、筑波山梅林。",
      },
      url: "https://ttca.jp/%e7%ad%91%e6%b3%a2%e5%b1%b1%e6%a2%85%e6%9e%97%e3%81%ae%e3%83%ad%e3%82%a6%e3%83%90%e3%82%a4%e3%80%8e%e8%a6%8b%e9%a0%83%ef%bc%8812%e6%9c%8828%e6%97%a5%ef%bc%89%e3%80%8f/",
    },
    {
      name: { vi: "Lễ hội Matsuri Tsukuba", ja: "まつりつくば" },
      month: 9,
      note: { vi: "Dự định 25 và 26/9/2027.", ja: "2027年は9月25・26日の予定です。" },
      url: `${city}/matsuritsukuba/index.html`,
    },
    {
      name: { vi: "Lá đỏ núi Tsukuba", ja: "筑波山もみじまつり" },
      month: 11,
      note: {
        vi: "Cuối tháng 10 đến tháng 11. Năm 2026 đến 29/11.",
        ja: "10月下旬から11月。2026年は11月29日まででした。",
      },
      url: "https://ttca.jp/autumnmttsukuba/",
    },
  ],
  history: [
    {
      vi: "Thành phố khoa học, được nhà nước duyệt xây từ năm 1963. Năm 1985 tổ chức triển lãm khoa học thế giới.",
      ja: "1963年に研究学園都市の建設が決まり、1985年に科学万博が開かれました。",
    },
    {
      vi: "Thành phố ra đời ngày 30/11/1987 khi 4 thị trấn và làng nhập lại.",
      ja: "1987年11月30日に、4つの町と村が一つになってできました。",
    },
  ],
  food: [
    {
      vi: "Việt quất (ブルーベリー), hái tại vườn từ tháng 6 đến tháng 8.",
      ja: "ブルーベリー。6月から8月に摘み取りができます。",
    },
    {
      vi: "Quýt nhỏ Fukure (福来みかん), đặc sản vùng núi Tsukuba.",
      ja: "福来みかん。筑波山のまわりの小さなみかんです。",
    },
    {
      vi: "Di tích thành Oda (小田城跡), di tích lịch sử quốc gia.",
      ja: "小田城跡。国の史跡です。",
    },
  ],
  sources: [
    {
      name: { vi: "Tsukuba: quầy tư vấn", ja: "つくば市: 外国人相談窓口" },
      url: `${city}/soshikikarasagasu/shichokoshitsukokusiteshisuishinka/gyomuannai/31/1016928.html`,
    },
    {
      name: { vi: "Tsukuba: quầy mở tối thứ 5 và thứ 7", ja: "つくば市: 木曜夜間・土曜窓口" },
      url: `${city}/soshikikarasagasu/shimimbushimimmadoguchika/gyomuannai/5/10/1000762.html`,
    },
    {
      name: { vi: "Tsukuba: lịch sử", ja: "つくば市: 市の歴史" },
      url: `${city}/shisei/joho/profile/rekishi/index.html`,
    },
    {
      name: { vi: "Tsukuba: di tích", ja: "つくば市: 史跡" },
      url: `${city}/soshikikarasagasu/kyoikukyokubunkazaika/gyomuannai/2/1/1001641.html`,
    },
    {
      name: { vi: "Tsukuba: nông sản", ja: "つくば市: 農産物" },
      url: `${city}/soshikikarasagasu/keizaibunogyoseisakuka/gyomuannai/6/2/1001445.html`,
    },
    {
      name: { vi: "Du lịch Tsukuba: quýt Fukure", ja: "つくば観光: 福来みかん" },
      url: "https://ttca.jp/fukurekikou2027/",
    },
  ],
};
