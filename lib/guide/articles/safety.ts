import type { Article } from "@/lib/guide/types";

export const safety: Article[] = [
  {
    id: "earthquake",
    topic: "safety",
    title: { vi: "Động đất", ja: "地震" },
    lead: {
      vi: "Khi rung: che đầu, chui xuống bàn. Chuẩn bị nước và đồ ăn từ hôm nay.",
      ja: "ゆれたら頭を守って机の下へ。水と食べ物は今日から準備。",
    },
    sections: [
      {
        title: { vi: "Khi đang rung", ja: "ゆれている間" },
        points: [
          {
            vi: "Che đầu, chui xuống bàn chắc. Đừng chạy vội ra ngoài, đừng cố tắt bếp khi đang rung.",
            ja: "頭を守り、丈夫な机の下に入ります。あわてて外に出ません。無理に火を消しに行きません。",
          },
          {
            vi: "Điện thoại kêu báo động đất (緊急地震速報) thì chỉ còn vài giây đến vài chục giây.",
            ja: "緊急地震速報が鳴ってからゆれるまでは、数秒から数十秒です。",
          },
        ],
      },
      {
        title: { vi: "Khi hết rung", ja: "ゆれが止まったら" },
        points: [
          {
            vi: "Tắt lửa, mở cửa giữ lối ra. Tránh xa tường gạch. Ở gần biển hoặc sông thì lên chỗ cao ngay.",
            ja: "火を消し、ドアを開けて出口を作ります。ブロック塀から離れます。海や川の近くにいたら、すぐ高い所へ行きます。",
          },
          {
            vi: "Trước khi rời nhà đi lánh nạn: ngắt cầu dao điện, khóa van gas.",
            ja: "避難で家を出る前に、ブレーカーを切り、ガスの元栓をしめます。",
          },
          {
            vi: "Nhắn cho gia đình: gọi 171 rồi làm theo hướng dẫn để ghi âm hoặc nghe lời nhắn. Gọi thử được vào ngày 1 và 15 hằng tháng.",
            ja: "家族への連絡は171。案内のとおりに伝言を録音、再生できます。毎月1日と15日に練習できます。",
          },
        ],
      },
      {
        title: { vi: "Chuẩn bị trước", ja: "ふだんの準備" },
        points: [
          {
            vi: "Nước và đồ ăn cho ít nhất 3 ngày, tốt nhất là 1 tuần. Nước: 3 lít mỗi người mỗi ngày. Thêm nhà vệ sinh dùng một lần, pin sạc, thuốc đang uống.",
            ja: "水と食べ物を最低3日分、できれば1週間分。水は1人1日3リットルです。携帯トイレ、充電器、いつもの薬も用意します。",
          },
          {
            vi: "Tìm trước nơi lánh nạn gần nhà. Chạy thoát thân thì đến 指定緊急避難場所, ở tạm nhiều ngày thì đến 指定避難所.",
            ja: "近くの避難先を調べておきます。命を守るために逃げるのが指定緊急避難場所、しばらく過ごすのが指定避難所です。",
          },
          {
            vi: "Cài app Safety tips của Tổng cục Du lịch để nhận cảnh báo bằng 15 ngôn ngữ.",
            ja: "観光庁のアプリ「Safety tips」は、15言語で警報を知らせます。",
          },
        ],
      },
    ],
    sources: [
      {
        name: { vi: "Cục Khí tượng: làm gì khi có báo động đất", ja: "気象庁: 緊急地震速報のときの行動" },
        url: "https://www.jma.go.jp/jma/kishou/know/jishin/eew/koudou/koudou.html",
      },
      {
        name: { vi: "Cứu hỏa Tokyo: 10 điều khi động đất", ja: "東京消防庁: 地震 その時10のポイント" },
        url: "https://www.tfd.metro.tokyo.lg.jp/lfe/bou_topic/jisin/point10.html",
      },
      {
        name: { vi: "Chính phủ: chuẩn bị nước và đồ ăn", ja: "内閣府防災: 備蓄のお願い" },
        url: "https://www.bousai.go.jp/common2026/pdf/Urgent_Request_for_Stronger_Pre_Disaster_Preparedness_Public.pdf",
      },
      {
        name: { vi: "Viện Địa lý: nơi lánh nạn", ja: "国土地理院: 避難場所" },
        url: "https://www.gsi.go.jp/bousaichiri/hinanbasho.html",
      },
      {
        name: { vi: "NTT East: cách dùng 171", ja: "NTT東日本: 171の使い方" },
        url: "https://www.ntt-east.co.jp/saigai/voice171s/howto.html",
      },
      {
        name: { vi: "Tổng cục Du lịch: app Safety tips", ja: "観光庁: Safety tips" },
        url: "https://www.mlit.go.jp/kankocho/seisaku_seido/kihonkeikaku/jizoku_kankochi/anzenkakuho/inbound/tool.html",
      },
    ],
    more: [
      {
        name: { vi: "Bản đồ nguy hiểm (ハザードマップ)", ja: "ハザードマップポータルサイト" },
        url: "https://disaportal.gsi.go.jp/",
      },
    ],
  },
  {
    id: "heavy-rain",
    topic: "safety",
    title: { vi: "Bão và mưa lớn", ja: "台風と大雨" },
    lead: {
      vi: "Cảnh báo có 5 cấp. Phải rời nơi nguy hiểm trước khi lên cấp 5.",
      ja: "警戒レベルは5段階。レベル4までに必ず避難。",
    },
    sections: [
      {
        title: { vi: "Các cấp, theo cách gọi mới từ 29/5/2026", ja: "警戒レベル（2026年5月29日からの新しい名前）" },
        points: [
          {
            vi: "Cấp 3 (レベル3警報, 高齢者等避難): người già và người cần nhiều thời gian rời nơi nguy hiểm. Người khác chuẩn bị hoặc đi luôn.",
            ja: "レベル3警報（高齢者等避難）: お年寄りなど時間がかかる人は、危ない所から避難します。ほかの人も準備をします。",
          },
          {
            vi: "Cấp 4 (レベル4危険警報, 避難指示): mọi người ở nơi nguy hiểm phải đi lánh nạn hết. Thấy nguy hiểm thì đi, không cần chờ lệnh.",
            ja: "レベル4危険警報（避難指示）: 危ない所にいる人は全員避難します。指示がなくても、危ないと思ったら避難します。",
          },
          {
            vi: "Cấp 5 (レベル5特別警報, 緊急安全確保): thiên tai đã hoặc sắp xảy ra. Bảo vệ tính mạng ngay tại chỗ, ví dụ lên tầng cao, tránh xa phía vách núi.",
            ja: "レベル5特別警報（緊急安全確保）: 災害が起きているか、すぐ起きる状態です。高い階や、がけから離れた部屋に移るなど、すぐに命を守ります。",
          },
        ],
      },
      {
        title: { vi: "Việc nên làm", ja: "しておくこと" },
        points: [
          {
            vi: "Xem bản đồ nguy hiểm để biết nhà mình có bị ngập hoặc sạt lở không.",
            ja: "ハザードマップで、家が水につかる所か、がけくずれの危険がある所かを見ておきます。",
          },
          {
            vi: "Mục Khu vực của app hiện cảnh báo đang có ở thành phố bạn.",
            ja: "このアプリの「地域」に、今出ている警報が表示されます。",
          },
        ],
      },
    ],
    sources: [
      {
        name: { vi: "Cục Khí tượng: các cấp cảnh báo", ja: "気象庁: 警戒レベルととるべき行動" },
        url: "https://www.jma.go.jp/jma/kishou/know/bosai/alertlevel.html",
      },
    ],
    more: [
      {
        name: { vi: "Bản đồ nguy hiểm (ハザードマップ)", ja: "ハザードマップポータルサイト" },
        url: "https://disaportal.gsi.go.jp/",
      },
    ],
  },
  {
    id: "consumer",
    topic: "safety",
    title: { vi: "Mua hàng, hợp đồng, lừa đảo", ja: "買い物や契約のトラブル、詐欺" },
    lead: {
      vi: "Gọi 188 khi bị lừa hoặc muốn hủy hợp đồng.",
      ja: "だまされた、契約をやめたいときは188へ。",
    },
    sections: [
      {
        title: { vi: "Hủy hợp đồng", ja: "契約をやめる" },
        points: [
          {
            vi: "Người bán đến tận nhà hoặc gọi điện mời mua: hủy được trong 8 ngày kể từ khi nhận giấy hợp đồng, không cần lý do (クーリング・オフ).",
            ja: "訪問販売や電話の勧誘で契約したときは、契約書面を受け取ってから8日以内なら理由なしでやめられます（クーリング・オフ）。",
          },
          {
            vi: "Mua trên mạng thì không có quyền này. Đọc điều kiện đổi trả trước khi mua.",
            ja: "ネット通販にはこの制度がありません。買う前に返品の条件を読みます。",
          },
        ],
      },
      {
        title: { vi: "Khi nghi bị lừa", ja: "あやしいと思ったら" },
        points: [
          {
            vi: "Đừng trả tiền, đừng gửi ảnh thẻ cư trú hay số My Number. Giữ lại tin nhắn, giấy tờ rồi gọi 188. Đã mất tiền hoặc bị đe dọa thì báo cảnh sát.",
            ja: "お金を払わず、在留カードの写真やマイナンバーを送らないでください。メッセージや書類を残して188へ。お金を取られた、おどされたときは警察へ。",
          },
          {
            vi: "Thư khó hiểu thì dùng \"Chụp là hiểu\" trong app để đọc trước.",
            ja: "わからない手紙は、このアプリの「撮ってわかる」で読めます。",
          },
        ],
      },
    ],
    phones: [
      {
        name: { vi: "Đường dây người tiêu dùng", ja: "消費者ホットライン" },
        number: "188",
        hours: {
          vi: "Nối tới trung tâm gần bạn. Tư vấn miễn phí, có cước gọi. Nên nhờ người biết tiếng Nhật gọi cùng.",
          ja: "近くの消費生活センターにつながります。相談は無料、通話料がかかります。",
        },
      },
    ],
    sources: [
      {
        name: { vi: "Cơ quan Người tiêu dùng: 188", ja: "消費者庁: 消費者ホットライン" },
        url: "https://www.caa.go.jp/policies/policy/local_cooperation/local_consumer_administration/hotline/",
      },
      {
        name: { vi: "Trung tâm Đời sống Quốc dân: hủy hợp đồng", ja: "国民生活センター: クーリング・オフ" },
        url: "https://www.kokusen.go.jp/soudan_now/data/coolingoff.html",
      },
    ],
  },
];
