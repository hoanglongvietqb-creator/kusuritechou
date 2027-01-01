import type { Article } from "@/lib/guide/types";

export const daily: Article[] = [
  {
    id: "trains",
    topic: "daily",
    title: { vi: "Đi tàu", ja: "電車の乗り方とマナー" },
    lead: {
      vi: "Phép lịch sự trên tàu, giấy báo trễ tàu, tìm đồ để quên.",
      ja: "車内のマナー、遅延証明書、忘れ物。",
    },
    sections: [
      {
        title: { vi: "Trên tàu", ja: "車内で" },
        points: [
          {
            vi: "Xếp hàng theo vạch trên sân ga, chờ người trong tàu xuống hết rồi mới lên.",
            ja: "ホームの印に並び、降りる人が先です。",
          },
          {
            vi: "Để điện thoại im lặng và không gọi điện trên tàu. Ba lô thì đeo trước ngực hoặc để lên giá.",
            ja: "電話はマナーモードにし、通話はしません。リュックは前に持つか、棚に置きます。",
          },
          {
            vi: "Ghế ưu tiên (優先席) dành cho người già, người khuyết tật, người mang thai, người có em bé.",
            ja: "優先席は、お年寄り、障害のある人、妊娠中の人、赤ちゃんを連れた人の席です。",
          },
          {
            vi: "Toa dành cho nữ (女性専用車) thường có vào giờ cao điểm ngày thường, tùy tuyến. Xem biển trên sân ga và trên cửa tàu.",
            ja: "女性専用車は、主に平日の混む時間にあります。路線で違うので、ホームやドアの表示を見ます。",
          },
        ],
      },
      {
        title: { vi: "Tàu trễ", ja: "電車が遅れたとき" },
        points: [
          {
            vi: "Lấy giấy báo trễ (遅延証明書) để nộp công ty hoặc trường. JR East đăng trên mạng khi trễ từ khoảng 5 phút, xem lại được 45 ngày.",
            ja: "会社や学校に出す遅延証明書をもらえます。JR東日本は約5分以上の遅れをサイトにのせ、45日分見られます。",
          },
        ],
      },
      {
        title: { vi: "Để quên đồ", ja: "忘れ物をしたとき" },
        points: [
          {
            vi: "Hỏi ga hoặc công ty tàu sớm nhất có thể. Sau vài ngày đồ được chuyển cho cảnh sát, cảnh sát giữ 3 tháng (ô, quần áo có thể chỉ 2 tuần).",
            ja: "早めに駅や鉄道会社に聞きます。数日後に警察へ送られ、警察は3か月保管します（傘や服は2週間のことがあります）。",
          },
        ],
      },
    ],
    sources: [
      {
        name: { vi: "Keio: phép lịch sự trên tàu", ja: "京王電鉄: 乗車マナー" },
        url: "https://www.keio.co.jp/global/howto/manners/",
      },
      {
        name: { vi: "Tobu: toa dành cho nữ", ja: "東武鉄道: 女性専用車" },
        url: "https://www.tobu.co.jp/railway/women/tojo_line/",
      },
      {
        name: { vi: "JR East: giấy báo trễ tàu", ja: "JR東日本: 遅延証明書" },
        url: "https://traininfo.jreast.co.jp/delay_certificate/",
      },
      {
        name: { vi: "Cảnh sát: đồ thất lạc", ja: "警察庁: 落とし物" },
        url: "https://www.npa.go.jp/bureau/soumu/ishitsubutsu/otoshimono/lost-institution.html",
      },
    ],
  },
  {
    id: "bicycle",
    topic: "daily",
    title: { vi: "Xe đạp và bằng lái xe", ja: "自転車と運転免許" },
    lead: {
      vi: "Từ tháng 4/2026 đi xe đạp sai luật bị phạt tiền. Cách đổi bằng lái nước ngoài.",
      ja: "2026年4月から自転車にも青切符。外国の免許の切り替え。",
    },
    sections: [
      {
        title: { vi: "Xe đạp", ja: "自転車" },
        points: [
          {
            vi: "Từ 16 tuổi trở lên có thể bị phạt tại chỗ bằng vé xanh (青切符).",
            ja: "16歳以上の人は、違反をすると青切符を切られることがあります。",
          },
          {
            vi: "Cầm điện thoại khi chạy: 12.000 yên. Vượt rào chắn tàu đang hạ: 7.000 yên. Vượt đèn đỏ hoặc chạy bên phải đường: 6.000 yên. Chở hai người hoặc chạy hàng ngang: 3.000 yên.",
            ja: "スマホを持って運転12,000円、閉まった踏切に入る7,000円、信号無視と右側通行6,000円、二人乗りや並んで走る3,000円です。",
          },
          {
            vi: "Uống rượu rồi đi xe đạp là tội hình sự, không chỉ là vé phạt.",
            ja: "お酒を飲んで乗ると、青切符ではなく刑事事件になります。",
          },
        ],
      },
      {
        title: { vi: "Đổi bằng lái nước ngoài (外免切替)", ja: "外国の免許の切り替え" },
        points: [
          {
            vi: "Phải có đăng ký địa chỉ ở Nhật, và đã ở nước cấp bằng tổng cộng từ 3 tháng trở lên sau khi lấy bằng.",
            ja: "日本の住民票が必要です。免許をとった後、その国に通算3か月以上いたことも条件です。",
          },
          {
            vi: "Bằng Việt Nam phải thi cả lý thuyết (đúng từ 45 trên 50 câu) và thực hành.",
            ja: "ベトナムの免許の人は、知識（50問中45問以上）と技能の両方の確認を受けます。",
          },
          {
            vi: "Xem giấy tờ và cách đặt lịch trên trang cảnh sát của tỉnh bạn sống.",
            ja: "必要な書類と予約の方法は、住んでいる都県の警察のサイトで確かめます。",
          },
        ],
      },
    ],
    sources: [
      {
        name: { vi: "Cảnh sát: vé xanh cho xe đạp", ja: "警察庁: 自転車の青切符" },
        url: "https://www.npa.go.jp/bureau/traffic/bicycle/info.html",
      },
      {
        name: { vi: "Cảnh sát: bảng tiền phạt", ja: "警察庁: 自転車の反則金" },
        url: "https://www.npa.go.jp/bureau/traffic/bicycle/pdf/jitensyahansokukoui.pdf",
      },
      {
        name: { vi: "Cảnh sát Chiba: luật xe đạp", ja: "千葉県警: 自転車のルール" },
        url: "https://www.police.pref.chiba.jp/content/common/000071000.pdf",
      },
      {
        name: { vi: "Cảnh sát Tokyo: đổi bằng lái nước ngoài", ja: "警視庁: 外国免許の切り替え" },
        url: "https://www.keishicho.metro.tokyo.lg.jp/menkyo/menkyo/kokugai/kokugai05.html",
      },
      {
        name: { vi: "Cảnh sát Tokyo: bài thi mới", ja: "警視庁: 知識確認・技能確認の変更" },
        url: "https://www.keishicho.metro.tokyo.lg.jp/menkyo/oshirase/low.html",
      },
    ],
  },
];
